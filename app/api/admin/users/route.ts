// app/api/admin/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Item from "@/models/Item";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  await connectDB();

  const { searchParams } = new URL(req.url);
  const search  = searchParams.get("search")?.trim() ?? "";
  const page    = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
  const limit   = Math.min(50, parseInt(searchParams.get("limit") ?? "20"));
  const skip    = (page - 1) * limit;
  const filter  = searchParams.get("filter") ?? "all"; // all | admin | unverified

  // Build query
  const query: any = {};
  if (search) {
    query.$or = [
      { email:            { $regex: search, $options: "i" } },
      { username:         { $regex: search, $options: "i" } },
      { "profile.name":   { $regex: search, $options: "i" } },
    ];
  }
  if (filter === "admin")      query.isAdmin   = true;
  if (filter === "unverified") query.verified  = false;

  const [users, total] = await Promise.all([
    User.find(query)
      .select("-password -verificationToken -verificationTokenExpires")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(query),
  ]);

  // Per-user item stats in one aggregate
  const userIds = users.map((u: any) => u._id.toString());

  const itemStats: { _id: string; listed: number; sold: number; active: number; totalEarned: number }[] =
    await Item.aggregate([
      { $match: { userId: { $in: userIds } } },
      {
        $group: {
          _id:         "$userId",
          listed:      { $sum: 1 },
          sold:        { $sum: { $cond: [{ $eq: ["$status", "sold"] }, 1, 0] } },
          active:      { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } },
          totalEarned: { $sum: { $cond: [{ $eq: ["$status", "sold"] }, "$currentPrice", 0] } },
        },
      },
    ]);

  // Won auctions per user
  const wonStats: { _id: string; won: number; totalSpent: number }[] =
    await Item.aggregate([
      { $match: { winnerId: { $in: userIds }, status: "sold" } },
      {
        $group: {
          _id:        "$winnerId",
          won:        { $sum: 1 },
          totalSpent: { $sum: "$currentPrice" },
        },
      },
    ]);

  const itemMap = Object.fromEntries(itemStats.map(s => [s._id, s]));
  const wonMap  = Object.fromEntries(wonStats.map(s  => [s._id, s]));

  const enriched = users.map((u: any) => {
    const id   = u._id.toString();
    const item = itemMap[id];
    const won  = wonMap[id];
    return {
      _id:             id,
      email:           u.email,
      username:        u.username ?? null,
      name:            u.profile?.name ?? null,
      avatar:          u.profile?.avatar ?? null,
      isAdmin:         u.isAdmin ?? false,
      adminIsValidated: u.adminIsValidated ?? false,
      verified:        u.verified ?? false,
      isAcceptedTerms: u.isAcceptedTerms ?? false,
      city:            u.profile?.city ?? null,
      country:         u.profile?.country?.label ?? null,
      createdAt:       u.createdAt,
      // Stats
      stats: {
        listed:      item?.listed      ?? 0,
        active:      item?.active      ?? 0,
        sold:        item?.sold        ?? 0,
        totalEarned: item?.totalEarned ?? 0,
        won:         won?.won          ?? 0,
        totalSpent:  won?.totalSpent   ?? 0,
      },
    };
  });

  return NextResponse.json({
    users: enriched,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
}