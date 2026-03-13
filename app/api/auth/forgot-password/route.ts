// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { generateVerificationToken } from "@/lib/auth/tokens";
import { sendPasswordResetEmail } from "@/lib/auth/email";

const lastSent = new Map<string, number>();
const COOLDOWN_MS = 60_000;

export async function POST(req: NextRequest) {
    const { email } = await req.json().catch(() => ({}));

    if (!email || typeof email !== "string") {
        return NextResponse.json({ error: "Email requis." }, { status: 400 });
    }

    const normalized = email.toLowerCase().trim();

    // Rate limit
    const last = lastSent.get(normalized);
    if (last && Date.now() - last < COOLDOWN_MS) {
        const wait = Math.ceil((COOLDOWN_MS - (Date.now() - last)) / 1000);
        return NextResponse.json({ error: `Attendez ${wait}s avant de réessayer.` }, { status: 429 });
    }

    await connectDB();
    const user = await User.findOne({ email: normalized });

    // Always return success — never reveal whether email exists
    if (!user) {
        return NextResponse.json({ success: true });
    }

    const { token, expires } = generateVerificationToken(1); // 1 hour
    user.verificationToken = token;
    user.verificationTokenExpires = expires;
    await user.save();

    await sendPasswordResetEmail(user.email, token);
    lastSent.set(normalized, Date.now());

    console.log(`[forgot-password] Reset email sent to: ${user.email}`);
    return NextResponse.json({ success: true });
}