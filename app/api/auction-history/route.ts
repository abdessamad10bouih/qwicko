// app/api/auction-history/route.ts
// Returns all items the authenticated user has placed a bid on,
// enriched with their bid status relative to the current state.
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

    const userId = (session.user as any).id;
    await connectDB();

    // All items where this user placed at least one bid
    const items = await Item.find({ "bidHistory.userId": userId })
        .select("_id title category imageUrls currentPrice startingPrice bidHistory status winnerId expirationDate lastStatusUpdate createdAt")
        .sort({ "bidHistory.placedAt": -1 })
        .lean() as any[];

    const now = new Date();

    const rows = items.map((item: any) => {
        // User's highest bid on this item
        const userBids = (item.bidHistory ?? []).filter((b: any) => b.userId === userId);
        const myBest = Math.max(...userBids.map((b: any) => b.amount ?? 0));

        // Current top bid overall
        const allBids = item.bidHistory ?? [];
        const topBid = allBids.length > 0
            ? Math.max(...allBids.map((b: any) => b.amount ?? 0))
            : (item.startingPrice ?? 0);

        const isExpired = new Date(item.expirationDate) < now;
        const isWon = item.winnerId === userId;
        const isTopBidder = allBids.at(-1)?.userId === userId ||
            allBids.filter((b: any) => b.amount === topBid).at(-1)?.userId === userId;

        // Derive status
        let status: "winning" | "outbid" | "won" | "lost" | "expired";
        if (item.status === "sold") {
            status = isWon ? "won" : "lost";
        } else if (isExpired) {
            status = isWon ? "won" : "lost";
        } else {
            status = isTopBidder ? "winning" : "outbid";
        }

        return {
            _id: String(item._id),
            title: item.title,
            category: item.category ?? null,
            imageUrl: item.imageUrls?.[0] ?? null,
            currentPrice: item.currentPrice ?? item.startingPrice ?? 0,
            myBestBid: myBest,
            status,
            itemStatus: item.status,
            expirationDate: item.expirationDate,
            lastStatusUpdate: item.lastStatusUpdate,
        };
    });

    return NextResponse.json({ rows });
}