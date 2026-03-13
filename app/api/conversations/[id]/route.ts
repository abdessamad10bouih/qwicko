import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";

async function authorize(session: any, convo: any) {
  const user = session.user as any;
  if (user.isAdmin) return true;
  return convo.userId === user.id;
}

// GET /api/conversations/[id] — fetch full conversation with messages
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const { id } = await context.params;
  await connectDB();

  const conversation = await Conversation.findById(id).lean();
  if (!conversation) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  if (!await authorize(session, conversation)) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  // Mark messages as read depending on who's reading
  const user = session.user as any;
  if (user.isAdmin) {
    await Conversation.findByIdAndUpdate(id, { unreadByAdmin: 0 });
  } else {
    await Conversation.findByIdAndUpdate(id, { unreadByUser: 0 });
  }

  return NextResponse.json({ conversation });
}

// POST /api/conversations/[id] — send a message
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const { id } = await context.params;
  const { content } = await req.json();

  if (!content?.trim()) return NextResponse.json({ error: "Message vide." }, { status: 400 });

  await connectDB();

  const conversation = await Conversation.findById(id);
  if (!conversation) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  if (!await authorize(session, conversation)) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  if (conversation.status === "closed") return NextResponse.json({ error: "Cette conversation est fermée." }, { status: 400 });

  const user = session.user as any;
  const isAdmin = user.isAdmin;

  const message = {
    senderId:   isAdmin ? "admin" : user.id,
    senderRole: isAdmin ? "admin" : "user",
    content:    content.trim(),
    readAt:     null,
  };

  await Conversation.findByIdAndUpdate(id, {
    $push: { messages: message },
    $set: {
      lastMessage:   content.trim().slice(0, 80),
      lastMessageAt: new Date(),
    },
    $inc: isAdmin ? { unreadByUser: 1 } : { unreadByAdmin: 1 },
  });

  const updated = await Conversation.findById(id).lean();
  return NextResponse.json({ conversation: updated });
}

// PATCH /api/conversations/[id] — close or reopen (admin only)
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const user = session.user as any;
  if (!user.isAdmin) return NextResponse.json({ error: "Réservé aux admins." }, { status: 403 });

  const { id } = await context.params;
  const { status } = await req.json();

  if (!["open", "closed"].includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  await connectDB();
  const updated = await Conversation.findByIdAndUpdate(id, { status }, { new: true }).lean();
  if (!updated) return NextResponse.json({ error: "Introuvable." }, { status: 404 });

  return NextResponse.json({ conversation: updated });
}