// lib/adminGuard.ts
// Call at the top of every admin API route.
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";

export async function requireAdmin(): Promise<
  | { userId: string; error: null }
  | { userId: null;   error: NextResponse }
> {
  const session = await getServerSession(authOptions);
  const user    = session?.user as any;

  if (!user?.id) {
    return { userId: null, error: NextResponse.json({ error: "Non autorisé." }, { status: 401 }) };
  }
  if (!user.isAdmin) {
    return { userId: null, error: NextResponse.json({ error: "Accès refusé." }, { status: 403 }) };
  }
  return { userId: user.id, error: null };
}