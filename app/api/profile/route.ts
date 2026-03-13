// app/api/profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// GET /api/profile — return current user's profile
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  await connectDB();
  const user = (await User.findById((session.user as any).id)
    .select("-password -verificationToken -verificationTokenExpires -wonItems")
    .lean()) as any;

  if (!user) return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });

  return NextResponse.json({ user: JSON.parse(JSON.stringify(user)) });
}

// PATCH /api/profile — update profile fields
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const body = await req.json();
  const { username, name, address, postalCode, city, country, phone } = body;

  const updates: Record<string, any> = {};

  if (username !== undefined) {
    if (typeof username !== "string" || username.trim().length < 2) {
      return NextResponse.json(
        { error: "Le nom d'utilisateur doit faire au moins 2 caractères." },
        { status: 400 }
      );
    }
    updates.username = username.trim();
  }
  if (name !== undefined) updates["profile.name"] = name?.trim() ?? null;
  if (address !== undefined) updates["profile.address"] = address?.trim() ?? null;
  if (postalCode !== undefined) updates["profile.postalCode"] = postalCode?.trim() ?? null;
  if (city !== undefined) updates["profile.city"] = city?.trim() ?? null;
  if (phone !== undefined) updates["profile.phone"] = phone?.trim() ?? null;
  if (country !== undefined) updates["profile.country"] = country ?? null;

  await connectDB();
  const updated = await User.findByIdAndUpdate(
    (session.user as any).id,
    { $set: updates },
    { new: true }
  )
    .select("-password -verificationToken -verificationTokenExpires -wonItems")
    .lean();

  return NextResponse.json({ user: JSON.parse(JSON.stringify(updated)) });
}
