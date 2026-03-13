import { NextRequest, NextResponse } from "next/server";
import { sendVerificationEmail } from "@/lib/auth/email";

/**
 * GET /api/debug-email?to=your@email.com
 *
 * Sends a test verification email. Only works in development.
 * Remove this file before deploying to production.
 */
export async function GET(req: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const to = searchParams.get("to");

  if (!to) {
    return NextResponse.json(
      { error: "Missing ?to= param. Usage: /api/debug-email?to=your@email.com" },
      { status: 400 }
    );
  }

  // Log env vars so you can see exactly what's configured
  console.log("[debug-email] SMTP config:", {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS ? `${process.env.SMTP_PASS.slice(0, 8)}...` : "MISSING",
    SMTP_FROM: process.env.SMTP_FROM,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  });

  try {
    await sendVerificationEmail(to, "debug-test-token-123");
    return NextResponse.json({
      success: true,
      message: `Test email sent to ${to}. Check your inbox (and spam folder).`,
    });
  } catch (error: any) {
    console.error("[debug-email] Failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        hint: getHint(error.message),
      },
      { status: 500 }
    );
  }
}

function getHint(message: string): string {
  if (message.includes("SMTP not configured") || message.includes("MISSING")) {
    return "Your .env.local is missing SMTP_HOST, SMTP_USER, or SMTP_PASS. Make sure the file exists at the root of your project and restart the dev server after editing it.";
  }
  if (message.includes("535") || message.includes("Authentication")) {
    return "SMTP authentication failed. Double-check your SMTP_USER and SMTP_PASS. For Resend, SMTP_USER must be literally 'resend' and SMTP_PASS is your API key starting with re_.";
  }
  if (message.includes("550") || message.includes("not allowed") || message.includes("sender")) {
    return "The FROM address is not verified. On Resend's free tier, go to resend.com/domains and verify qwicko.ch, or temporarily change SMTP_FROM to 'onboarding@resend.dev' for testing.";
  }
  if (message.includes("ECONNREFUSED") || message.includes("ENOTFOUND")) {
    return "Cannot connect to SMTP server. Check SMTP_HOST and SMTP_PORT. Make sure you're not behind a firewall blocking port 587.";
  }
  return "Check your terminal logs for the full error trace.";
}