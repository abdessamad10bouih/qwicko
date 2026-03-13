import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { generateVerificationToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/auth/email";
import { authOptions } from "../login/route";


/**
 * POST /api/auth/resend-verification
 *
 * Body (optional): { email: string }
 *   - If no email is provided → resends to the logged-in user's current email
 *     (mirrors accounts.resendVerificationEmailForMe)
 *   - If email is provided → updates the user's email and resends
 *     (mirrors accounts.resendVerificationEmailForEmail)
 *
 * Requires the user to be authenticated.
 */
export async function POST(req: NextRequest) {
  // ── Auth guard ─────────────────────────────────────────────
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "You must be logged in" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    const body = await req.json().catch(() => ({}));
    const newEmail: string | undefined =
      typeof body.email === "string" ? body.email.toLowerCase().trim() : undefined;

    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // ── Branch: change email + resend ──────────────────────
    if (newEmail && newEmail !== user.email) {
      // Make sure the new email isn't already taken by someone else
      const conflict = await User.findOne({
        email: newEmail,
        _id: { $ne: user._id },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "This email address is already used by another account" },
          { status: 409 }
        );
      }

      user.email = newEmail;
      user.verified = false;
    } else {
      // ── Branch: resend to existing email ─────────────────
      if (user.verified) {
        return NextResponse.json(
          { error: "This email is already verified" },
          { status: 400 }
        );
      }
    }

    // ── Generate fresh token ───────────────────────────────
    const { token, expires } = generateVerificationToken(24);
    user.verificationToken = token;
    user.verificationTokenExpires = expires;
    await user.save();

    // ── Send email ─────────────────────────────────────────
    await sendVerificationEmail(user.email, token);
    console.log(`Verification email sent to: ${user.email}`);

    return NextResponse.json({
      success: true,
      message: newEmail
        ? "Email address updated. Verification email sent successfully."
        : "Verification email sent successfully.",
    });
  } catch (error: any) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { error: "Failed to send verification email" },
      { status: 500 }
    );
  }
}