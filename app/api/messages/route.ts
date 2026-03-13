// app/api/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import DirectMessage from "@/models/DirectMessage";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

    const userId = (session.user as any).id;
    await connectDB();

    // User sees threads where they are either winner or seller
    const threads = await DirectMessage.find({
        $or: [{ winnerId: userId }, { sellerId: userId }],
    })
        .sort({ lastMessageAt: -1 })
        .lean();

    return NextResponse.json({ threads });
}