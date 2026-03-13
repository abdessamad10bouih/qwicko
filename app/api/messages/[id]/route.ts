// app/api/messages/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import DirectMessage from "@/models/DirectMessage";
import { sendNewMessageEmail } from "@/lib/auth/email";
import User from "@/models/User";
import { notifyNewDirectMessage } from "@/lib/Notifications";

async function getThread(id: string, userId: string) {
    const thread = await DirectMessage.findById(id).lean() as any;
    if (!thread) return { thread: null, error: "Introuvable.", status: 404 };
    if (thread.winnerId !== userId && thread.sellerId !== userId)
        return { thread: null, error: "Accès refusé.", status: 403 };
    return { thread, error: null, status: 200 };
}

// GET /api/messages/[id] — full thread, marks messages as read
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

    const userId = (session.user as any).id;
    const { id } = await params;
    await connectDB();

    const { thread, error, status } = await getThread(id, userId);
    if (error) return NextResponse.json({ error }, { status });

    // Mark read for this user
    const isWinner = thread.winnerId === userId;
    await DirectMessage.findByIdAndUpdate(id, {
        $set: isWinner ? { unreadByWinner: 0 } : { unreadBySeller: 0 },
    });

    return NextResponse.json({ thread });
}

// POST /api/messages/[id] — send a message
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

    const userId = (session.user as any).id;
    const { id } = await params;
    const { content } = await req.json();

    if (!content?.trim())
        return NextResponse.json({ error: "Message vide." }, { status: 400 });

    await connectDB();

    const { thread, error, status } = await getThread(id, userId);
    if (error) return NextResponse.json({ error }, { status });
    if (thread.status === "closed")
        return NextResponse.json({ error: "Conversation fermée." }, { status: 400 });

    const isWinner = thread.winnerId === userId;
    const recipientId = isWinner ? thread.sellerId : thread.winnerId;

    const message = {
        senderId: userId,
        content: content.trim(),
        readAt: null,
    };

    const updated = await DirectMessage.findByIdAndUpdate(
        id,
        {
            $push: { messages: message },
            $set: {
                lastMessage: content.trim().slice(0, 80),
                lastMessageAt: new Date(),
            },
            $inc: isWinner ? { unreadBySeller: 1 } : { unreadByWinner: 1 },
        },
        { new: true }
    ).lean() as any;

    // Fire notification + email (non-blocking)
    try {
        const senderName = isWinner ? thread.winnerName : thread.sellerName;
        const recipientEmail = isWinner ? thread.sellerEmail : thread.winnerEmail;

        await Promise.all([
            notifyNewDirectMessage(recipientId, {
                threadId: id,
                senderName,
                itemTitle: thread.itemTitle,
                itemImage: thread.itemImage,
                itemPrice: thread.itemPrice,
                preview: content.trim().slice(0, 100),
            }),
            recipientEmail
                ? sendNewMessageEmail(recipientEmail, {
                    senderName,
                    itemTitle: thread.itemTitle,
                    preview: content.trim().slice(0, 200),
                    threadUrl: `/dashboard/messages?thread=${id}`,
                })
                : Promise.resolve(),
        ]);
    } catch (e) {
        console.error("[messages] Notification error (non-fatal):", e);
    }

    return NextResponse.json({ thread: updated });
}