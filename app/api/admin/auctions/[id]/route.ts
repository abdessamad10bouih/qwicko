// app/api/admin/auctions/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { connectDB } from "@/lib/db";
import Item from "@/models/Item";

// PATCH — admin can force-expire or reactivate an item
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const allowed = ["status", "active", "expirationDate"] as const;

    const updates: Record<string, any> = {};
    for (const key of allowed) {
        if (key in body) updates[key] = body[key];
    }

    await connectDB();
    const updated = await Item.findByIdAndUpdate(id, { $set: updates }, { returnDocument: "after" }).lean();
    if (!updated) return NextResponse.json({ error: "Article introuvable." }, { status: 404 });

    return NextResponse.json({ success: true });
}

// DELETE — permanently remove item
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    await connectDB();

    const item = await Item.findByIdAndDelete(id);
    if (!item) return NextResponse.json({ error: "Article introuvable." }, { status: 404 });

    return NextResponse.json({ success: true });
}