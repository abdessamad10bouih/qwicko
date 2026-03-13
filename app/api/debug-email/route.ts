// app/api/debug-email/route.ts  — TEMPORARY TEST ROUTE
// Visit: GET /api/debug-email?to=your@email.com
import { NextRequest, NextResponse } from "next/server";
import { sendVerificationEmail } from "@/lib/auth/email";

export async function GET(req: NextRequest) {
  const to = new URL(req.url).searchParams.get("to");
  if (!to) return NextResponse.json({ error: "Pass ?to=your@email.com" }, { status: 400 });

  try {
    await sendVerificationEmail(to, "test-token-123");
    return NextResponse.json({ success: true, to });
  } catch (err: any) {
    console.error("[debug-email] FULL ERROR:", err);
    return NextResponse.json({
      success: false,
      error:   err.message,
      code:    err.code,
      command: err.command,
      response: err.response,
    }, { status: 500 });
  }
}