// app/api/admin/stats/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Item from "@/models/Item";

export async function GET(req: NextRequest) {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();

    const [
        totalUsers,
        verifiedUsers,
        adminUsers,
        totalItems,
        activeItems,
        soldItems,
        volumeResult,
    ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ verified: true }),
        User.countDocuments({ isAdmin: true }),
        Item.countDocuments(),
        Item.countDocuments({ status: "active" }),
        Item.countDocuments({ status: "sold" }),
        Item.aggregate([
            { $match: { status: "sold" } },
            { $group: { _id: null, total: { $sum: "$currentPrice" } } },
        ]),
    ]);

    return NextResponse.json({
        totalUsers,
        verifiedUsers,
        adminUsers,
        totalItems,
        activeItems,
        soldItems,
        totalVolume: volumeResult[0]?.total ?? 0,
    });
}