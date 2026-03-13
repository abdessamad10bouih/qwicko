"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  async function handleSubmit() {
    if (!email.trim()) {
      setError("Veuillez entrer votre adresse email.");
      return;
    }
    setState("loading");
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setError(data.error);
        setState("error");
        return;
      }
      if (!res.ok) throw new Error(data.error);

      setState("sent");
      // 60s cooldown before user can request again
      let secs = 60;
      setCooldown(secs);
      const tick = setInterval(() => {
        secs -= 1;
        setCooldown(secs);
        if (secs <= 0) {
          clearInterval(tick);
          setState("idle");
          setCooldown(0);
        }
      }, 1000);
    } catch (err: any) {
      setError(err.message ?? "Erreur serveur.");
      setState("error");
    }
  }

  // ── Sent state ─────────────────────────────────────────────
  if (state === "sent") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm space-y-6 text-center">
          <div className="h-16 w-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto">
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black">Email envoyé !</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Si un compte existe pour <strong className="text-foreground">{email}</strong>, vous
              recevrez un lien de réinitialisation dans quelques minutes.
            </p>
            <p className="text-xs text-muted-foreground">
              Vérifiez aussi vos <strong>spams</strong>. Le lien expire dans{" "}
              <strong>1 heure</strong>.
            </p>
          </div>

          <div className="space-y-3">
            {cooldown > 0 ? (
              <Button variant="outline" className="w-full" disabled>
                Renvoyer dans {cooldown}s
              </Button>
            ) : (
              <Button variant="outline" className="w-full" onClick={() => setState("idle")}>
                Renvoyer un email
              </Button>
            )}
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Retour à la connexion
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Form state ─────────────────────────────────────────────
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
          <h1 className="text-2xl font-black text-foreground">Mot de passe oublié ?</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Entrez votre adresse email. Si un compte existe, vous recevrez un lien pour
            réinitialiser votre mot de passe.
          </p>
        </div>

        <div className="space-y-4">
          {/* Email field */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
            >
              Adresse email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                  setState("idle");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="votre@email.com"
                className="pl-9"
                autoFocus
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg border border-destructive/20">
              {error}
            </p>
          )}

          <Button
            onClick={handleSubmit}
            disabled={state === "loading" || !email.trim()}
            className="w-full h-11 font-bold"
          >
            {state === "loading" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Envoi en cours…
              </>
            ) : (
              "Envoyer le lien de réinitialisation"
            )}
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Vous vous souvenez de votre mot de passe ?{" "}
          <Link
            href="/login"
            className="text-foreground font-semibold hover:underline underline-offset-4"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
