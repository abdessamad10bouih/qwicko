import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { v2 as cloudinary } from "cloudinary";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  // ── Check Cloudinary config before doing anything ──────
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    const missing = [
      !CLOUDINARY_CLOUD_NAME && "CLOUDINARY_CLOUD_NAME",
      !CLOUDINARY_API_KEY    && "CLOUDINARY_API_KEY",
      !CLOUDINARY_API_SECRET && "CLOUDINARY_API_SECRET",
    ].filter(Boolean).join(", ");
    console.error(`[upload] Missing Cloudinary env vars: ${missing}`);
    return NextResponse.json(
      { error: `Configuration Cloudinary manquante: ${missing}. Ajoutez ces variables dans .env.local.` },
      { status: 500 }
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key:    CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });

  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
    }
    if (files.length > 5) {
      return NextResponse.json({ error: "Maximum 5 images." }, { status: 400 });
    }

    const uploadPromises = files.map(async (file) => {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

      const result = await cloudinary.uploader.upload(base64, {
        folder:          "qwicko/items",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation:  [{ width: 1200, height: 1200, crop: "limit", quality: "auto" }],
      });

      return result.secure_url;
    });

    const urls = await Promise.all(uploadPromises);
    return NextResponse.json({ urls });
  } catch (error: any) {
    console.error("[POST /api/upload] Error:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de l'upload des images." },
      { status: 500 }
    );
  }
}