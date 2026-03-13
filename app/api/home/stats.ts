// app/api/home/stats/route.ts
// Returns: category counts + recent bid activity feed
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

export const revalidate = 60; // ISR — revalidate every 60s

export async function GET() {
    await connectDB();

    // ── Category counts (active items only) ──────────────────
    const categoryCounts: { _id: string; count: number }[] = await Item.aggregate([
        { $match: { status: "active" } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
    ]);

    const countMap = new Map(categoryCounts.map(c => [c._id, c.count]));

    // ── Recent bid activity (last 40 bids across all active items) ─
    const recentItems = await Item.find(
        { status: "active", "bidHistory.0": { $exists: true } },
        { title: 1, currentPrice: 1, bidHistory: { $slice: -1 }, category: 1, expirationDate: 1 }
    )
        .sort({ "bidHistory.placedAt": -1 })
        .limit(20)
        .lean() as any[];

    const feed = recentItems
        .map(item => {
            const lastBid = item.bidHistory?.[0];
            if (!lastBid) return null;
            const mins = Math.floor((Date.now() - new Date(lastBid.placedAt).getTime()) / 60000);
            const timeLabel = mins < 1 ? "À l'instant" : mins < 60 ? `Il y a ${mins} min` : `Il y a ${Math.floor(mins / 60)}h`;
            return `${timeLabel} — ${item.currentPrice?.toLocaleString("fr-CH")} CHF sur « ${item.title} »`;
        })
        .filter(Boolean);

    // Pad with fallback messages if not enough real data
    const fallbacks = [
        "Nouvelle vente : Collection Banksy",
        "Guerre d'enchères : Carte Michael Jordan rookie",
        "Fender Stratocaster 1968 — Offre à 22k CHF",
        "Patek Philippe — Prix de réserve atteint à 65k CHF",
    ];
    const finalFeed = feed.length >= 6 ? feed : [...feed, ...fallbacks].slice(0, 12);

    return NextResponse.json({ countMap: Object.fromEntries(countMap), feed: finalFeed });
}