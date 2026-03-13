import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import Conversation from "@/models/Conversation";

// GET /api/conversations — user gets their own, admin gets all
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const user = session.user as any;
  await connectDB();

  const filter = user.isAdmin ? {} : { userId: user.id };
  const conversations = await Conversation.find(filter)
    .sort({ lastMessageAt: -1 })
    .lean();

  return NextResponse.json({ conversations });
}

// POST /api/conversations — user opens a new conversation
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const user = session.user as any;
  const { subject, firstMessage } = await req.json();

  if (!firstMessage?.trim()) {
    return NextResponse.json({ error: "Le message est requis." }, { status: 400 });
  }

  await connectDB();

  const conversation = await Conversation.create({
    userId:    user.id,
    userEmail: user.email,
    userName:  user.name ?? user.email,
    subject:   subject?.trim() || "Assistance générale",
    status:    "open",
    messages: [{
      senderId:   user.id,
      senderRole: "user",
      content:    firstMessage.trim(),
    }],
    lastMessage:    firstMessage.trim().slice(0, 80),
    lastMessageAt:  new Date(),
    unreadByAdmin:  1,
    unreadByUser:   0,
  });

  return NextResponse.json({ conversation }, { status: 201 });
}