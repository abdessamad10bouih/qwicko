// app/api/items/[id]/live/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import mongoose from "mongoose";
import { finalizeItem } from "../finalize/route";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  await connectDB();

  const item = await Item.findById(id)
    .select("currentPrice startingPrice bidHistory status expirationDate displayStartTime winnerId")
    .lean() as any;

  if (!item) {
    return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  }

  // Finalize if time is up and not already sold
  if (
    item.status !== "sold" &&
    item.status !== "__finalizing__" &&
    item.expirationDate &&
    new Date(item.expirationDate) <= new Date()
  ) {
    const result = await finalizeItem(id);
    if (result !== "already_done") {
      // Re-fetch to get updated status/winnerId
      const fresh = await Item.findById(id)
        .select("currentPrice status winnerId")
        .lean() as any;
      if (fresh) {
        item.status = fresh.status;
        item.winnerId = fresh.winnerId;
        item.currentPrice = fresh.currentPrice;
      }
    }
  }

  // Re-activate if admin extended time on an expired (no winner) item
  if (
    item.status === "expired" &&
    !item.winnerId &&
    item.expirationDate &&
    new Date(item.expirationDate) > new Date()
  ) {
    await Item.findByIdAndUpdate(id, { status: "active", active: true });
    item.status = "active";
  }

  return NextResponse.json({
    currentPrice: item.currentPrice ?? item.startingPrice,
    bidHistory: item.bidHistory ?? [],
    status: item.status,
    winnerId: item.winnerId ?? null,
    expirationDate: item.expirationDate
      ? new Date(item.expirationDate).toISOString() : null,
    displayStartTime: item.displayStartTime
      ? new Date(item.displayStartTime).toISOString() : null,
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}