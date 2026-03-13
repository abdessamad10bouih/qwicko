// app/api/admin/financials/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

export async function GET(req: NextRequest) {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();

    const now = new Date();
    const d30 = new Date(now.getTime() - 30 * 86400_000);
    const d7 = new Date(now.getTime() - 7 * 86400_000);

    // Run all aggregations in parallel
    const [
        totalVolume,
        last30Volume,
        last7Volume,
        byCategory,
        byMonth,
        topItems,
    ] = await Promise.all([
        // All-time sold volume
        Item.aggregate([
            { $match: { status: "sold" } },
            { $group: { _id: null, volume: { $sum: "$currentPrice" }, count: { $sum: 1 } } },
        ]),

        // Last 30 days
        Item.aggregate([
            { $match: { status: "sold", lastStatusUpdate: { $gte: d30 } } },
            { $group: { _id: null, volume: { $sum: "$currentPrice" }, count: { $sum: 1 } } },
        ]),

        // Last 7 days
        Item.aggregate([
            { $match: { status: "sold", lastStatusUpdate: { $gte: d7 } } },
            { $group: { _id: null, volume: { $sum: "$currentPrice" }, count: { $sum: 1 } } },
        ]),

        // Volume by category
        Item.aggregate([
            { $match: { status: "sold", category: { $ne: null } } },
            { $group: { _id: "$category", volume: { $sum: "$currentPrice" }, count: { $sum: 1 } } },
            { $sort: { volume: -1 } },
            { $limit: 8 },
        ]),

        // Monthly breakdown (last 12 months)
        Item.aggregate([
            { $match: { status: "sold", lastStatusUpdate: { $gte: new Date(now.getFullYear() - 1, now.getMonth(), 1) } } },
            {
                $group: {
                    _id: { year: { $year: "$lastStatusUpdate" }, month: { $month: "$lastStatusUpdate" } },
                    volume: { $sum: "$currentPrice" },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]),

        // Top 10 highest value sales ever
        Item.find({ status: "sold" })
            .select("_id title imageUrls currentPrice category lastStatusUpdate bidHistory")
            .sort({ currentPrice: -1 })
            .limit(10)
            .lean(),
    ]);

    // Format monthly data filling gaps
    const monthlyMap: Record<string, { volume: number; count: number }> = {};
    byMonth.forEach((m: any) => {
        monthlyMap[`${m._id.year}-${String(m._id.month).padStart(2, "0")}`] = {
            volume: m.volume,
            count: m.count,
        };
    });
    const months = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const label = d.toLocaleString("fr-CH", { month: "short", year: "2-digit" });
        return { key, label, ...(monthlyMap[key] ?? { volume: 0, count: 0 }) };
    });

    return NextResponse.json({
        summary: {
            totalVolume: totalVolume[0]?.volume ?? 0,
            totalSales: totalVolume[0]?.count ?? 0,
            last30Volume: last30Volume[0]?.volume ?? 0,
            last30Sales: last30Volume[0]?.count ?? 0,
            last7Volume: last7Volume[0]?.volume ?? 0,
            last7Sales: last7Volume[0]?.count ?? 0,
        },
        byCategory: byCategory.map((c: any) => ({ category: c._id, volume: c.volume, count: c.count })),
        months,
        topItems: topItems.map((i: any) => ({
            _id: String(i._id),
            title: i.title,
            imageUrl: i.imageUrls?.[0] ?? null,
            price: i.currentPrice,
            category: i.category ?? null,
            soldAt: i.lastStatusUpdate,
            bidCount: i.bidHistory?.length ?? 0,
        })),
    });
}