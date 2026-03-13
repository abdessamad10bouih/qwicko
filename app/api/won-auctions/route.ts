// app/api/won-auctions/route.ts
// Source of truth: Item.winnerId — no User.wonItems needed
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const userId = (session.user as any).id;
  await connectDB();

  const items = await Item.find({ winnerId: userId })
    .select("_id title imageUrls currentPrice status category condition expirationDate lastStatusUpdate createdAt")
    .sort({ lastStatusUpdate: -1 })
    .lean();

  const wonItems = items.map((i: any) => ({
    itemId:     String(i._id),
    title:      i.title,
    imageUrl:   i.imageUrls?.[0] ?? null,
    finalPrice: i.currentPrice,
    wonAt:      i.lastStatusUpdate ?? i.createdAt,
    category:   i.category  ?? null,
    condition:  i.condition ?? null,
    status:     i.status,
  }));

  return NextResponse.json({ wonItems });
}