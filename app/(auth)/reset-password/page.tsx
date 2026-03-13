"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, Eye, EyeOff, Loader2, CheckCircle, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// ── Password strength indicator ────────────────────────────────
function StrengthBar({ password }: { password: string }) {
  if (!password) return null;
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length; // 0-4
  const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500"];
  const labels = ["Très faible", "Faible", "Moyen", "Fort"];

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : "bg-muted"}`}
          />
        ))}
      </div>
      <p
        className={`text-xs font-medium ${
          score === 0
            ? "text-muted-foreground"
            : score <= 1
              ? "text-red-500"
              : score === 2
                ? "text-orange-500"
                : score === 3
                  ? "text-yellow-500"
                  : "text-green-500"
        }`}
      >
        {score > 0 ? labels[score - 1] : ""}
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "done" | "invalid">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) setState("invalid");
  }, [token]);

  const passwordsMatch = confirm.length > 0 && password === confirm;
  const canSubmit = password.length >= 8 && passwordsMatch && state === "idle" && !!token;

  async function handleSubmit() {
    if (!canSubmit) return;
    setState("loading");
    setError(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState("done");
      setTimeout(() => router.push("/login?reset=true"), 3000);
    } catch (err: any) {
      setError(err.message ?? "Erreur serveur.");
      setState("idle");
    }
  }

  // ── Invalid token ──────────────────────────────────────────
  if (state === "invalid") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm space-y-5 text-center">
          <div className="h-16 w-16 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center mx-auto">
            <X className="h-8 w-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black">Lien invalide</h1>
            <p className="text-muted-foreground text-sm">Ce lien est invalide ou a expiré.</p>
          </div>
          <Link href="/forgot-password">
            <Button className="w-full">Demander un nouveau lien</Button>
          </Link>
        </div>
      </div>
    );
  }

  // ── Success ────────────────────────────────────────────────
  if (state === "done") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm space-y-5 text-center">
          <div className="h-16 w-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black">Mot de passe mis à jour !</h1>
            <p className="text-muted-foreground text-sm">
              Vous allez être redirigé vers la connexion…
            </p>
          </div>
          <Link href="/login">
            <Button variant="outline" className="w-full">
              Se connecter maintenant
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ── Form ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-8">
        <Link
          href="/login"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
        >
          <ArrowLeft className="h-4 w-4" /> Retour à la connexion
        </Link>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-foreground">Nouveau mot de passe</h1>
          <p className="text-muted-foreground text-sm">
            Choisissez un mot de passe sécurisé d&apos;au moins 8 caractères.
          </p>
        </div>

        <div className="space-y-4">
          {/* New password */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
            >
              Nouveau mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                id="password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="••••••••"
                className="pl-9 pr-10"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <StrengthBar password={password} />
          </div>

          {/* Confirm password */}
          <div className="space-y-1.5">
            <label
              htmlFor="confirm"
              className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
            >
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                id="confirm"
                type={showPw ? "text" : "password"}
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="••••••••"
                className={`pl-9 pr-10 transition-colors ${
                  confirm.length > 0
                    ? passwordsMatch
                      ? "border-green-500 focus-visible:ring-green-500"
                      : "border-destructive focus-visible:ring-destructive"
                    : ""
                }`}
              />
              {confirm.length > 0 && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {passwordsMatch ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <X className="h-4 w-4 text-destructive" />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 border border-destructive/20 px-3 py-2.5 rounded-lg flex items-center gap-2">
              <X className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}

          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || (state as string) === "loading"}
            className="w-full h-11 font-bold"
          >
            {state === "loading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Mise à jour…
              </>
            ) : (
              "Réinitialiser le mot de passe"
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Lien expiré ?{" "}
            <Link
              href="/forgot-password"
              className="text-foreground font-semibold hover:underline underline-offset-4"
            >
              Demander un nouveau lien
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
