// app/api/items/[id]/bid/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import mongoose from "mongoose";
import { notifyAuctionEnding, notifyOutbid } from "@/lib/Notifications";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Vous devez être connecté pour enchérir." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  const { amount } = await req.json();
  const userId = (session.user as any).id;

  if (!amount || typeof amount !== "number" || amount <= 0) {
    return NextResponse.json({ error: "Montant invalide." }, { status: 400 });
  }

  await connectDB();

  const item = await Item.findById(id);
  if (!item) {
    return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
  }

  // Check expiration
  const now = new Date();
  const expiration = item.expirationDate ? new Date(item.expirationDate.toString()) : null;
  if (!expiration) return NextResponse.json({ error: "Date d'expiration manquante." }, { status: 400 });
  if (expiration < now) {
    await Item.findByIdAndUpdate(id, { status: "expired", active: false });
    return NextResponse.json({ error: "Cette enchère est expirée." }, { status: 400 });
  }

  if (item.status === "expired") {
    await Item.findByIdAndUpdate(id, { status: "active", active: true, winnerId: null });
  } else if (item.status !== "active") {
    return NextResponse.json({ error: "Cette enchère n'est plus active." }, { status: 400 });
  }

  if (item.userId === userId) {
    return NextResponse.json({ error: "Vous ne pouvez pas enchérir sur votre propre article." }, { status: 400 });
  }

  const currentPrice = (item.currentPrice ?? item.startingPrice ?? 0) as number;
  const minBid = currentPrice + (item.minIncrement as number);

  if (amount < minBid) {
    return NextResponse.json({
      error: `L'enchère minimum est CHF ${minBid.toLocaleString("fr-CH")}.`,
    }, { status: 400 });
  }

  // Capture previous top bidder BEFORE updating
  const sorted = [...(item.bidHistory ?? [])].sort(
    (a, b) => ((b.amount ?? 0) as number) - ((a.amount ?? 0) as number)
  );
  const previousTopBidder: string | null = sorted[0]?.userId ?? null;

  if (previousTopBidder === userId) {
    return NextResponse.json({ error: "Vous êtes déjà le meilleur enchérisseur." }, { status: 400 });
  }

  const newBid = { userId, amount, placedAt: new Date() };

  const updated = await Item.findByIdAndUpdate(
    id,
    {
      $push: { bidHistory: newBid },
      $set: { currentPrice: amount },
    },
    { new: true }
  ).lean();

  // ── Fire notifications (non-blocking — don't fail the bid if these error) ──
  try {
    // 1. Notify previous top bidder they've been outbid
    if (previousTopBidder && previousTopBidder !== userId) {
      await notifyOutbid(previousTopBidder, amount, item);
    }
    // 2. Notify all previous bidders if < 1h left
    await notifyAuctionEnding(item);
  } catch (notifErr) {
    console.error("[bid] Notification error (non-fatal):", notifErr);
  }

  return NextResponse.json({
    success: true,
    currentPrice: amount,
    bidHistory: (updated as any).bidHistory,
  });
}