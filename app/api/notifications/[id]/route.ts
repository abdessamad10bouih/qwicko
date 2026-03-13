// app/api/notifications/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Notification from "@/models/Notification";

// PATCH /api/notifications/[id]  — mark one as read
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const userId = (session.user as any).id;

    await Notification.findOneAndUpdate(
        { _id: params.id, userId },  // userId guard — can't mark others' notifications
        { $set: { read: true } }
    );

    return NextResponse.json({ success: true });
}

// DELETE /api/notifications/[id]
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const userId = (session.user as any).id;

    await Notification.findOneAndDelete({ _id: params.id, userId });
    return NextResponse.json({ success: true });
}