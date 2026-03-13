// app/api/profile/password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

  const { currentPassword, newPassword } = await req.json();
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: "Tous les champs sont requis." }, { status: 400 });
  }
  if (newPassword.length < 8) {
    return NextResponse.json({ error: "8 caractères minimum." }, { status: 400 });
  }

  await connectDB();
  const user = await User.findById((session.user as any).id).select("password").lean() as any;
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });

  const valid = await bcrypt.compare(currentPassword, user.password ?? "");
  if (!valid) return NextResponse.json({ error: "Mot de passe actuel incorrect." }, { status: 400 });

  const hashed = await bcrypt.hash(newPassword, 10);
  await User.findByIdAndUpdate((session.user as any).id, { $set: { password: hashed } });

  return NextResponse.json({ success: true });
}