import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { generateVerificationToken } from "@/lib/auth/tokens";
import { sendVerificationEmail } from "@/lib/auth/email";

const VALID_COUNTRIES: Record<string, string> = {
  CH: "Suisse",
  FR: "France",
  BE: "Belgique",
  LU: "Luxembourg",
  DE: "Allemagne",
  IT: "Italie",
  ES: "Espagne",
  PT: "Portugal",
  AT: "Autriche",
  GB: "Royaume-Uni",
  OTHER: "Autre pays",
};

const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + 1000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count++;
  return false;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Trop de tentatives. Veuillez réessayer plus tard." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const { email, password, profile, isAcceptedTerms } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "L'email est requis." }, { status: 400 });
    }
    if (!password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { error: "Le mot de passe doit contenir au moins 8 caractères." },
        { status: 400 }
      );
    }
    if (!isAcceptedTerms) {
      return NextResponse.json(
        { error: "Vous devez accepter les conditions générales d'utilisation." },
        { status: 400 }
      );
    }
    if (!profile?.name?.trim()) {
      return NextResponse.json({ error: "Le nom complet est requis." }, { status: 400 });
    }
    if (!profile?.phone?.trim()) {
      return NextResponse.json({ error: "Le téléphone est requis." }, { status: 400 });
    }
    if (!profile?.address?.trim()) {
      return NextResponse.json({ error: "L'adresse est requise." }, { status: 400 });
    }
    if (!profile?.postalCode?.trim()) {
      return NextResponse.json({ error: "Le code postal est requis." }, { status: 400 });
    }
    if (!profile?.city?.trim()) {
      return NextResponse.json({ error: "La ville est requise." }, { status: 400 });
    }
    if (!profile?.country || !VALID_COUNTRIES[profile.country]) {
      return NextResponse.json(
        { error: "Veuillez sélectionner un pays valide." },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json(
        { error: "Un compte avec cet email existe déjà." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const { token, expires } = generateVerificationToken(24);
    const username = email.toLowerCase().split("@")[0];
    const countryCode = profile.country as string;

    const user = await User.create({
      email: email.toLowerCase(),
      emails: [{ address: email.toLowerCase(), verified: false }],
      username,
      password: hashedPassword,
      profile: {
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        postalCode: profile.postalCode.trim(),
        city: profile.city.trim(),
        country: { code: countryCode, label: VALID_COUNTRIES[countryCode] },
      },
      isAdmin: false,
      adminIsValidated: false,
      isAcceptedTerms: true,
      verified: false,
      verificationToken: token,
      verificationTokenExpires: expires,
    });

    console.log(`[register] User created: ${user.email} (id: ${user._id})`);

    // ── Send verification email ────────────────────────────
    // Awaited so errors surface in the response instead of being swallowed
    try {
      await sendVerificationEmail(user.email, token);
      console.log(`[register] Verification email sent to: ${user.email}`);
    } catch (emailError: any) {
      // User is already created — don't fail the whole request,
      // but return the verification URL so they can click it directly
      // (useful during development when SMTP is not yet configured)
      console.error("[register] Failed to send verification email:", emailError.message);

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const verificationUrl = `${baseUrl}/api/auth/verify-email?token=${token}`;

      return NextResponse.json(
        {
          success: true,
          message: "Compte créé. L'envoi de l'email a échoué.",
          emailError: emailError.message,
          // Only expose the URL in development so you can test without SMTP
          ...(process.env.NODE_ENV === "development" && { verificationUrl }),
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Compte créé avec succès. Veuillez vérifier votre email.",
        userId: user._id,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[register] Error:", error);
    return NextResponse.json(
      { error: "Une erreur est survenue lors de la création du compte." },
      { status: 500 }
    );
  }
}