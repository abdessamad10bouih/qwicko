// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
    const { token, password } = await req.json().catch(() => ({}));

    if (!token || !password) {
        return NextResponse.json({ error: "Token et mot de passe requis." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8) {
        return NextResponse.json({ error: "Le mot de passe doit faire au moins 8 caractères." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({
        verificationToken: token,
        verificationTokenExpires: { $gt: new Date() },
    });

    if (!user) {
        return NextResponse.json(
            { error: "Lien invalide ou expiré. Demandez un nouveau lien." },
            { status: 400 }
        );
    }

    user.password = await bcrypt.hash(password, 10);
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    // Mark verified in case they hadn't confirmed email yet
    user.verified = true;
    if (user.emails?.length > 0) user.emails[0].verified = true;

    await user.save();

    console.log(`[reset-password] Password reset for: ${user.email}`);
    return NextResponse.json({ success: true });
}