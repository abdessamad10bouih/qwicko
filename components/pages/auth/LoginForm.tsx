"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function LoginForm({ className, ...props }: React.ComponentProps<"form">) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Show a success message if redirected here after email verification
  const justVerified = searchParams.get("verified") === "true";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false, 
      });

      if (result?.error) {
        // NextAuth forwards the message thrown in authorize()
        setError("Email ou mot de passe incorrect.");
        return;
      }

      // ── Success: redirect to dashboard (or wherever) ───
      router.push("/");
      router.refresh(); // force server components to re-render with new session
    } catch (err) {
      setError("Une erreur réseau est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form
      className={cn("flex flex-col gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Connexion à votre compte</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Saisissez votre email ci-dessous pour vous connecter à votre compte
          </p>
        </div>

        {/* ── Email verified success banner ─────────────── */}
        {justVerified && (
          <div className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700 border border-green-200">
            ✓ Votre email a été vérifié avec succès. Vous pouvez maintenant vous connecter.
          </div>
        )}

        {/* ── Error banner ──────────────────────────────── */}
        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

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

        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
            <Link
              href="/forgot-password"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
          />
        </Field>

        <Field>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Connexion en cours..." : "Se connecter"}
          </Button>
        </Field>

        <FieldSeparator />

        <Field>
          <FieldDescription className="text-center">
            Vous n&apos;avez pas de compte ?{" "}
            <Link href="/signup" className="underline underline-offset-4 hover:text-foreground">
              S&apos;inscrire
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}