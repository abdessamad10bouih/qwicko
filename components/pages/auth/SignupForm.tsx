"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";

const COUNTRIES = [
  { value: "CH", label: "Suisse" },
  { value: "FR", label: "France" },
  { value: "BE", label: "Belgique" },
  { value: "LU", label: "Luxembourg" },
  { value: "DE", label: "Allemagne" },
  { value: "IT", label: "Italie" },
  { value: "ES", label: "Espagne" },
  { value: "PT", label: "Portugal" },
  { value: "AT", label: "Autriche" },
  { value: "GB", label: "Royaume-Uni" },
  { value: "OTHER", label: "Autre pays" },
];

// ── Standalone "check your email" screen ───────────────────────
function VerifyEmailPrompt({ email }: { email: string }) {
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [cooldown, setCooldown] = useState(0);

  async function handleResend() {
    setResendState("sending");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Pass the email explicitly — no session exists yet after registration
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setResendState("error");
        // Extract wait seconds from error message if present
        const match = data.error?.match(/\d+/);
        setCooldown(match ? parseInt(match[0]) : 60);
        return;
      }
      if (!res.ok) throw new Error(data.error);
      setResendState("sent");
      // Reset to idle after 5s so user can resend again after cooldown
      let secs = 60;
      setCooldown(secs);
      const tick = setInterval(() => {
        secs -= 1;
        setCooldown(secs);
        if (secs <= 0) {
          clearInterval(tick);
          setResendState("idle");
        }
      }, 1000);
    } catch {
      setResendState("error");
    }
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5 text-center px-4">
      {/* Icon */}
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/10 border border-amber-400/30 text-3xl">
        ✉️
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Vérifiez votre email</h1>
        <p className="text-muted-foreground text-sm max-w-sm">
          Un lien de vérification a été envoyé à{" "}
          <strong className="text-foreground">{email}</strong>. Cliquez sur ce lien pour activer
          votre compte.
        </p>
      </div>

      <div className="rounded-lg bg-muted/40 border border-border px-4 py-3 text-sm text-muted-foreground max-w-sm w-full text-left space-y-1">
        <p className="font-semibold text-foreground text-xs uppercase tracking-wider">À faire :</p>
        <p>1. Ouvrez votre boîte mail</p>
        <p>
          2. Cherchez un email de <span className="text-amber-500 font-medium">Qwicko</span>
        </p>
        <p>3. Vérifiez aussi les spams / courrier indésirable</p>
      </div>

      {/* Resend section */}
      <div className="text-sm text-muted-foreground">
        {resendState === "sent" ? (
          <p className="text-green-500 font-medium">
            ✓ Email renvoyé ! Vérifiez votre boîte.
            {cooldown > 0 && (
              <span className="text-muted-foreground font-normal">
                {" "}
                (nouveau renvoi dans {cooldown}s)
              </span>
            )}
          </p>
        ) : resendState === "error" ? (
          <p className="text-destructive">
            Erreur lors de l&apos;envoi.{" "}
            <button
              type="button"
              onClick={handleResend}
              className="underline hover:text-foreground"
            >
              Réessayer
            </button>
          </p>
        ) : (
          <p>
            Pas reçu ?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={resendState === "sending" || cooldown > 0}
              className="underline underline-offset-4 hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {resendState === "sending"
                ? "Envoi..."
                : cooldown > 0
                  ? `Renvoyer dans ${cooldown}s`
                  : "Renvoyer l'email"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

export function SignupForm({ className, ...props }: React.ComponentProps<"div">) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isAcceptedTerms, setIsAcceptedTerms] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!country) {
      setError("Veuillez sélectionner un pays.");
      return;
    }
    if (!isAcceptedTerms) {
      setError("Vous devez accepter les conditions générales d'utilisation.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          isAcceptedTerms,
          profile: { name, phone, address, postalCode, city, country },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue. Veuillez réessayer.");
        return;
      }
      setSuccess(true);
    } catch (err) {
      setError("Une erreur réseau est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  }

  // ── Success screen ─────────────────────────────────────────
  if (success) {
    return <VerifyEmailPrompt email={email} />;
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
        <FieldGroup>
          {/* ── Header ──────────────────────────────────── */}
          <div className="flex flex-col items-center gap-1 text-center mb-1">
            <h1 className="text-2xl font-bold">Créez votre compte</h1>
            <p className="text-muted-foreground text-sm">
              Remplissez le formulaire ci-dessous pour créer votre compte
            </p>
          </div>

          {/* ── Error banner ─────────────────────────────── */}
          {error && (
            <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* ── Row 1 : Nom + Email ──────────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="name">Nom complet</FieldLabel>
              <Input
                id="name"
                type="text"
                placeholder="Jean Dupont"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="m@exemple.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </Field>
          </div>

          {/* ── Row 2 : Téléphone + Adresse ─────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="phone">Téléphone</FieldLabel>
              <Input
                id="phone"
                type="tel"
                placeholder="+41 79 123 45 67"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isLoading}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="address">Adresse</FieldLabel>
              <Input
                id="address"
                type="text"
                placeholder="12 rue de la Paix"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={isLoading}
              />
            </Field>
          </div>

          {/* ── Row 3 : Code postal + Ville + Pays ──────── */}
          <div className="grid grid-cols-3 gap-3">
            <Field>
              <FieldLabel htmlFor="postalCode">Code postal</FieldLabel>
              <Input
                id="postalCode"
                type="text"
                placeholder="1200"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                disabled={isLoading}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="city">Ville</FieldLabel>
              <Input
                id="city"
                type="text"
                placeholder="Genève"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={isLoading}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="country">Pays</FieldLabel>
              <Select value={country} onValueChange={setCountry} disabled={isLoading}>
                <SelectTrigger id="country" className="w-full">
                  <SelectValue placeholder="Pays" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          {/* ── Row 4 : Mot de passe + Confirmation ─────── */}
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <FieldDescription>Min. 8 caractères.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm-password">Confirmer</FieldLabel>
              <Input
                id="confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
              />
            </Field>
          </div>

          {/* ── Terms & Conditions ───────────────────────── */}
          <div className="flex items-start gap-3 pt-1">
            <Checkbox
              id="terms"
              checked={isAcceptedTerms}
              onCheckedChange={(checked) => setIsAcceptedTerms(checked === true)}
              disabled={isLoading}
              className="mt-0.5"
            />
            <label
              htmlFor="terms"
              className="text-sm text-muted-foreground leading-snug cursor-pointer"
            >
              J&apos;accepte les{" "}
              <Link
                href="/terms"
                target="_blank"
                className="underline underline-offset-4 hover:text-foreground text-foreground"
              >
                conditions générales d&apos;utilisation
              </Link>{" "}
              et la{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="underline underline-offset-4 hover:text-foreground text-foreground"
              >
                politique de confidentialité
              </Link>
            </label>
          </div>

          {/* ── Submit ──────────────────────────────────── */}
          <Button type="submit" className="w-full" disabled={isLoading || !isAcceptedTerms}>
            {isLoading ? "Création en cours..." : "Créer un compte"}
          </Button>

          <FieldSeparator>Ou continuer avec</FieldSeparator>

          <FieldDescription className="text-center text-sm">
            Vous avez déjà un compte ?{" "}
            <Link
              href="/login"
              className="underline underline-offset-4 hover:text-foreground font-medium"
            >
              Se connecter
            </Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </div>
  );
}
