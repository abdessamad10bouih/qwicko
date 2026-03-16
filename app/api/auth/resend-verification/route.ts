// app/api/auth/resend-verification/route.ts
// Works both authenticated (session) and unauthenticated (email in body)
// so users who just registered can resend without being logged in.
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { generateVerificationToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/auth/email";

// Rate-limit: max 1 resend per 60s per email (in-memory, resets on redeploy)
const lastSent = new Map<string, number>();
const COOLDOWN_MS = 60_000;

export async function POST(req: NextRequest) {
  await connectDB();

  const body = await req.json().catch(() => ({}));

  // Resolve the target email — session takes priority, then body.email
  let targetEmail: string | null = null;

  const session = await getServerSession(authOptions);
  if (session?.user) {
    targetEmail = (session.user as any).email ?? null;
  }
  if (!targetEmail && typeof body.email === "string") {
    targetEmail = body.email.toLowerCase().trim();
  }

  if (!targetEmail) {
    return NextResponse.json(
      { error: "Email requis." },
      { status: 400 }
    );
  }

  // Rate limit
  const last = lastSent.get(targetEmail);
  if (last && Date.now() - last < COOLDOWN_MS) {
    const waitSec = Math.ceil((COOLDOWN_MS - (Date.now() - last)) / 1000);
    return NextResponse.json(
      { error: `Veuillez attendre ${waitSec}s avant de réessayer.` },
      { status: 429 }
    );
  }

  const user = await User.findOne({ email: targetEmail });
  if (!user) {
    // Return success anyway to avoid email enumeration
    return NextResponse.json({ success: true });
  }

  if (user.verified) {
    return NextResponse.json(
      { error: "Cet email est déjà vérifié." },
      { status: 400 }
    );
  }

  const { token, expires } = generateVerificationToken(24);
  user.verificationToken = token;
  user.verificationTokenExpires = expires;
  await user.save();

  await sendVerificationEmail(user.email, token);
  lastSent.set(targetEmail, Date.now());

  console.log(`[resend] Verification sent to: ${user.email}`);
  return NextResponse.json({ success: true });
}