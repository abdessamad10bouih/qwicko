// app/api/admin/auctions/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import User from "@/models/User";

export async function GET(req: NextRequest) {
    const { error } = await requireAdmin();
    if (error) return error;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "20"));
    const skip = (page - 1) * limit;
    const search = searchParams.get("search")?.trim() ?? "";
    const status = searchParams.get("status") ?? "all";   // all | active | sold | expired
    const sort = searchParams.get("sort") ?? "createdAt"; // createdAt | currentPrice | expirationDate | bids

    const query: any = {};
    if (status !== "all") query.status = status;
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } },
        ];
    }

    const sortMap: Record<string, any> = {
        createdAt: { createdAt: -1 },
        currentPrice: { currentPrice: -1 },
        expirationDate: { expirationDate: 1 },
        bids: { "bidHistory.length": -1 },
    };

    const [items, total] = await Promise.all([
        Item.find(query).sort(sortMap[sort] ?? { createdAt: -1 }).skip(skip).limit(limit).lean(),
        Item.countDocuments(query),
    ]);

    // Enrich with seller info
    // userId on Item is stored as a plain string (NextAuth session id),
    // so we match on both _id (ObjectId) and a string comparison.
    const sellerIds = [...new Set(items.map((i: any) => i.userId).filter(Boolean))];
    const mongoose = (await import("mongoose")).default;
    const validObjectIds = sellerIds.filter((id: string) => mongoose.Types.ObjectId.isValid(id));
    const sellers = await User.find({ _id: { $in: validObjectIds } })
        .select("_id username email profile.name profile.avatar")
        .lean() as any[];
    const sellerMap = Object.fromEntries(sellers.map(s => [String(s._id), s]));

    const enriched = items.map((item: any) => {
        const seller = sellerMap[item.userId];
        return {
            _id: String(item._id),
            title: item.title,
            category: item.category ?? null,
            condition: item.condition ?? null,
            imageUrl: item.imageUrls?.[0] ?? null,
            status: item.status,
            currentPrice: item.currentPrice ?? item.startingPrice ?? 0,
            startingPrice: item.startingPrice ?? 0,
            bidCount: item.bidHistory?.length ?? 0,
            expirationDate: item.expirationDate,
            createdAt: item.createdAt,
            winnerId: item.winnerId ?? null,
            city: item.city ?? null,
            seller: seller ? {
                id: String(seller._id),
                name: seller.profile?.name ?? seller.username ?? seller.email,
                email: seller.email,
                avatar: seller.profile?.avatar ?? null,
            } : null,
        };
    });

    return NextResponse.json({
        items: enriched,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
}