import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const pathname = req.nextUrl.pathname;
  const loginUrl = new URL("/login", req.url);

  // ── Not authenticated → always redirect to login ──────────
  if (!token) {
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const isFullAdmin =
    token?.isAdmin === true && token?.adminIsValidated === true;

  // ── /admin → only full admins ─────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (!isFullAdmin) {
      return NextResponse.redirect(new URL("/dashboard/profile", req.url));
    }
  }

  // ── /dashboard → redirect admins to their panel ───────────
  if (pathname.startsWith("/dashboard")) {
    if (isFullAdmin) {
      return NextResponse.redirect(new URL("/admin/overview", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
  ],
};