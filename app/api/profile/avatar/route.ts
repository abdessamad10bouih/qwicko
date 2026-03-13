// app/api/profile/avatar/route.ts — upload + save avatar to Cloudinary
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { v2 as cloudinary } from "cloudinary";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });

    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
        return NextResponse.json({ error: "Configuration Cloudinary manquante." }, { status: 500 });
    }

    cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
    });

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: "Le fichier doit être une image." }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: "L'image ne doit pas dépasser 5 Mo." }, { status: 400 });
    }

    const userId = (session.user as any).id;

    if (!userId) {
        console.error("[avatar] session.user.id is missing:", session.user);
        return NextResponse.json({ error: "ID utilisateur manquant dans la session." }, { status: 401 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(base64, {
        folder: "qwicko/avatars",
        public_id: `avatar_${userId}`,  // deterministic — overwrites old avatar
        overwrite: true,
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face", quality: "auto" }],
    });

    await connectDB();

    // Use dot-notation $set so it merges into the existing profile subdoc
    // rather than replacing the whole thing. The {strict: false} on ProfileSchema
    // ensures the avatar path is accepted even on older documents.
    const updateResult = await User.findByIdAndUpdate(
        userId,
        { $set: { "profile.avatar": result.secure_url } },
        { new: true, runValidators: false }
    ).lean();

    if (!updateResult) {
        console.error("[avatar] User not found for id:", userId);
        return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    console.log("[avatar] Updated profile.avatar for user:", userId, "→", result.secure_url);

    return NextResponse.json({ avatarUrl: result.secure_url });
}