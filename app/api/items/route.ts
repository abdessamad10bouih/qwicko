import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

// condition filter values → DB values mapping
const CONDITION_MAP: Record<string, string[]> = {
  new:       ["Neuf", "Comme neuf"],
  excellent: ["Excellent état"],
  good:      ["Très bon état", "Bon état", "État correct"],
};

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);

    const page  = Math.max(1, Number(searchParams.get("page"))  || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 12));
    const skip  = (page - 1) * limit;

    const filter: Record<string, any> = {};

    const status    = searchParams.get("status");
    const category  = searchParams.get("category");
    const userId    = searchParams.get("userId");
    const search    = searchParams.get("search");
    const condition = searchParams.get("condition"); // "new" | "excellent" | "good"

    if (status)   filter.status   = status;
    if (category) filter.category = category;
    if (userId)   filter.userId   = userId;

    // Map condition filter key → actual DB values
    if (condition && condition !== "all" && CONDITION_MAP[condition]) {
      filter.condition = { $in: CONDITION_MAP[condition] };
    }

    if (search) {
      filter.$or = [
        { title:       { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const sortField = searchParams.get("sort")  || "createdAt";
    const sortOrder = searchParams.get("order") === "asc" ? 1 : -1;

    const [items, total] = await Promise.all([
      Item.find(filter).sort({ [sortField]: sortOrder }).skip(skip).limit(limit).lean(),
      Item.countDocuments(filter),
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
    console.error("[GET /api/items] Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des articles." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { getServerSession } = await import("next-auth");
    const { authOptions } = await import("@/app/api/auth/[...nextauth]/route");

    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
    }

    const body = await req.json();
    const {
      title, category, description, condition,
      deliveryOptions, postalCode, startingPrice,
      minIncrement, expirationDate, imageUrls,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: "Le titre est requis." }, { status: 400 });
    }
    if (!startingPrice || startingPrice < 1) {
      return NextResponse.json({ error: "Le prix de départ est requis." }, { status: 400 });
    }
    if (!imageUrls || imageUrls.length === 0) {
      return NextResponse.json({ error: "Au moins une image est requise." }, { status: 400 });
    }

    await connectDB();

    const now = new Date();
    const item = await Item.create({
      userId:       (session.user as any).id,
      updatedBy:    (session.user as any).id,
      title:        title.trim(),
      category:     category     || null,
      description:  description?.trim() || null,
      condition:    condition    || null,
      startingPrice,
      minIncrement: minIncrement || 1,
      currentPrice: startingPrice,
      imageUrls,
      deliveryOptions: {
        shipByMail:   deliveryOptions?.shipByMail   ?? false,
        pickupOnSite: deliveryOptions?.pickupOnSite ?? false,
      },
      postalCode:       postalCode || null,
      status:           "active",
      active:           true,
      bidHistory:       [],
      displayStartTime: now,
      lastStatusUpdate: now,
      expirationDate:   expirationDate || null,
    });

    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (error: any) {
    console.error("[POST /api/items] Error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la création de l'article." },
      { status: 500 }
    );
  }
}

