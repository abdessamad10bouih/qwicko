import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";
import User from "@/models/User";
import mongoose from "mongoose";

// ── GET /api/items/[id] ────────────────────────────────────────
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  try {
    await connectDB();

    const item = await Item.findById(id).lean();
    if (!item) {
      return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
    }

    // Fetch owner — only expose safe public fields, never password/tokens
    let owner: Record<string, any> | null = null;
    if ((item as any).userId) {
      const user = await User.findById((item as any).userId)
        .select("username profile.name profile.city profile.country createdAt")
        .lean();

      if (user) {
        const u = user as any;
        owner = {
          id:          String(u._id),
          username:    u.username     ?? null,
          displayName: u.profile?.name ?? u.username ?? "Membre",
          city:        u.profile?.city    ?? null,
          country:     u.profile?.country ?? null, // { code, label }
          memberSince: u.createdAt ?? null,
        };
      }
    }

    // Fetch related items — same category, exclude current, active only
    let related: any[] = [];
    if ((item as any).category) {
      related = await Item.find({
        _id:      { $ne: (item as any)._id },
        status:   "active",
        category: (item as any).category,
      })
        .sort({ createdAt: -1 })
        .limit(4)
        .lean();

      // If not enough in same category, fill with latest active items
      if (related.length < 4) {
        const toObjectId = (v: any) =>
          mongoose.Types.ObjectId.isValid(String(v)) ? new mongoose.Types.ObjectId(String(v)) : null;
        const exclude = [(item as any)._id, ...related.map((r: any) => r._id)]
          .map(toObjectId)
          .filter(Boolean);
        const extras = await Item.find({
          _id:    { $nin: exclude },
          status: "active",
        })
          .sort({ createdAt: -1 })
          .limit(4 - related.length)
          .lean();
        related = [...related, ...extras];
      }
    } else {
      related = await Item.find({
        _id:    { $ne: (item as any)._id },
        status: "active",
      })
        .sort({ createdAt: -1 })
        .limit(4)
        .lean();
    }

    return NextResponse.json({ item, owner, related });
  } catch (error: any) {
    console.error(`[GET /api/items/${id}]`, error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// ── PATCH /api/items/[id] ──────────────────────────────────────
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  try {
    await connectDB();

    const item = await Item.findById(id);
    if (!item) {
      return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
    }

    if (item.userId !== (session.user as any).id) {
      return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    }

    const body = await req.json();
    const {
      title, category, description, condition, deliveryOptions,
      postalCode, startingPrice, minIncrement,
      expirationDate, imageUrls, status,
    } = body;

    const updates: Record<string, any> = { updatedBy: (session.user as any).id };

    if (title          !== undefined) updates.title          = title;
    if (category       !== undefined) updates.category       = category;
    if (description    !== undefined) updates.description    = description;
    if (condition      !== undefined) updates.condition      = condition;
    if (postalCode     !== undefined) updates.postalCode     = postalCode;
    if (minIncrement   !== undefined) updates.minIncrement   = minIncrement;
    if (imageUrls      !== undefined) updates.imageUrls      = imageUrls;
    if (expirationDate !== undefined) updates.expirationDate = new Date(expirationDate);

    if (deliveryOptions !== undefined) {
      updates["deliveryOptions.shipByMail"]   = deliveryOptions.shipByMail   ?? item.deliveryOptions?.shipByMail;
      updates["deliveryOptions.pickupOnSite"] = deliveryOptions.pickupOnSite ?? item.deliveryOptions?.pickupOnSite;
    }

    if (startingPrice !== undefined) {
      if (item.bidHistory?.length > 0) {
        return NextResponse.json(
          { error: "Impossible de modifier le prix une fois des enchères placées." },
          { status: 400 }
        );
      }
      updates.startingPrice = startingPrice;
      updates.currentPrice  = startingPrice;
    }

    if (status !== undefined) {
      if (!["draft", "active", "cancelled"].includes(status)) {
        return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
      }
      updates.status = status;
      updates.lastStatusUpdate = new Date();
    }

    const updated = await Item.findByIdAndUpdate(
      id, { $set: updates }, { new: true }
    ).lean();

    return NextResponse.json({ success: true, item: updated });
  } catch (error: any) {
    console.error(`[PATCH /api/items/${id}]`, error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// ── DELETE /api/items/[id] ─────────────────────────────────────
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "ID invalide." }, { status: 400 });
  }

  try {
    await connectDB();

    const item = await Item.findById(id);
    if (!item) {
      return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
    }

    if (item.userId !== (session.user as any).id) {
      return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
    }

    if (item.bidHistory?.length > 0) {
      return NextResponse.json(
        { error: "Impossible de supprimer un article avec des enchères actives." },
        { status: 400 }
      );
    }

    await Item.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error(`[DELETE /api/items/${id}]`, error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}