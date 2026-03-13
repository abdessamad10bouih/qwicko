// app/api/sellings/route.ts
// Returns the authenticated user's sold items enriched with buyer info,
// plus an earnings summary.
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import User from "@/models/User";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const userId = (session.user as any).id;
    await connectDB();

    // All items by this user
    const allItems = await Item.find({ userId })
        .select("_id title imageUrls status currentPrice startingPrice bidHistory winnerId category condition expirationDate lastStatusUpdate createdAt")
        .sort({ createdAt: -1 })
        .lean() as any[];

    const soldItems = allItems.filter(i => i.status === "sold");
    const activeItems = allItems.filter(i => i.status === "active");
    const expiredItems = allItems.filter(i => i.status === "expired");

    // Fetch buyer info for all sold items in one query
    const winnerIds = [...new Set(soldItems.map(i => i.winnerId).filter(Boolean))];
    const buyers = await User.find({ _id: { $in: winnerIds } })
        .select("_id username profile.name profile.city email")
        .lean() as any[];

    const buyerMap = new Map(buyers.map(b => [String(b._id), b]));

    const enrichedSold = soldItems.map(item => {
        const buyer = item.winnerId ? buyerMap.get(String(item.winnerId)) : null;
        return {
            _id: String(item._id),
            title: item.title,
            imageUrl: item.imageUrls?.[0] ?? null,
            category: item.category ?? null,
            condition: item.condition ?? null,
            startingPrice: item.startingPrice,
            finalPrice: item.currentPrice,
            soldAt: item.lastStatusUpdate ?? item.createdAt,
            totalBids: item.bidHistory?.length ?? 0,
            buyer: buyer ? {
                id: String(buyer._id),
                displayName: buyer.profile?.name ?? buyer.username ?? "Acheteur",
                city: buyer.profile?.city ?? null,
                email: buyer.email,
            } : null,
        };
    });

    // Earnings summary
    const totalEarned = soldItems.reduce((sum, i) => sum + (i.currentPrice ?? 0), 0);
    const totalItems = allItems.length;
    const avgSalePrice = soldItems.length > 0
        ? Math.round(totalEarned / soldItems.length)
        : 0;
    const bestSale = soldItems.reduce((best, i) =>
        (i.currentPrice ?? 0) > (best?.currentPrice ?? 0) ? i : best, null as any);

    return NextResponse.json({
        summary: {
            totalEarned,
            totalSold: soldItems.length,
            totalActive: activeItems.length,
            totalExpired: expiredItems.length,
            totalItems,
            avgSalePrice,
            bestSale: bestSale ? {
                title: bestSale.title,
                finalPrice: bestSale.currentPrice,
                imageUrl: bestSale.imageUrls?.[0] ?? null,
            } : null,
        },
        soldItems: enrichedSold,
    });
}