import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

/**
 * GET /api/items/mine
 * Returns all items belonging to the authenticated user.
 */
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page  = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Number(searchParams.get("limit")) || 20);
    const skip  = (page - 1) * limit;

    const userId = (session.user as any).id;

    const [items, total] = await Promise.all([
      Item.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Item.countDocuments({ userId }),
    ]);

    return NextResponse.json({
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error: any) {
    console.error("[GET /api/items/mine]", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}