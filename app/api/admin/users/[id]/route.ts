// app/api/admin/users/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Item from "@/models/Item";

// PATCH — toggle isAdmin, adminIsValidated, or verified
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId, error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  if (id === userId) {
    return NextResponse.json(
      { error: "Vous ne pouvez pas modifier votre propre compte." },
      { status: 400 }
    );
  }

  const body    = await req.json().catch(() => ({}));
  const allowed = ["isAdmin", "adminIsValidated", "verified"] as const;

  const updates: Record<string, any> = {};
  for (const key of allowed) {
    if (key in body && typeof body[key] === "boolean") {
      updates[key] = body[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Aucune mise à jour valide." }, { status: 400 });
  }

  await connectDB();

  const updated = await User.findByIdAndUpdate(
    id,
    { $set: updates },
    {
      returnDocument: "after",
      select: "-password -verificationToken -verificationTokenExpires",
    }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
  }

  return NextResponse.json({ success: true, user: updated });
}

// DELETE — remove user + all their items
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId, error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  if (id === userId) {
    return NextResponse.json(
      { error: "Vous ne pouvez pas supprimer votre propre compte." },
      { status: 400 }
    );
  }

  await connectDB();

  const user = await User.findById(id);
  if (!user) {
    return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
  }

  await Item.deleteMany({ userId: id });
  await User.findByIdAndDelete(id);

  return NextResponse.json({ success: true });
}