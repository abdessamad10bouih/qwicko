"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Avatar, AvatarBadge, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User } from "@/types";
import { MapPin, BadgeCheck, Pencil, Mail, Send, Loader2, CheckCircle } from "lucide-react";
import { LuBadgeX } from "react-icons/lu";
import { GoDotFill } from "react-icons/go";
import { RiSmartphoneLine } from "react-icons/ri";

type DashboardHeaderProps = {
  user?: User;
};

function DashboardHeader({ user }: DashboardHeaderProps) {
  const { update } = useSession();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [forceVerified, setForceVerified] = useState(false);

  async function handleResend() {
    if (sending || sent || cooldown > 0) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user?.email }),
      });
      const data = await res.json();

      // Already verified in DB but session is stale → refresh + hide banner
      if (!res.ok && data.error === "Cet email est déjà vérifié.") {
        await update({ verified: true });
        setForceVerified(true);
        return;
      }

      if (!res.ok) throw new Error(data.error ?? "Erreur lors de l'envoi.");

      setSent(true);
      let s = 60;
      setCooldown(s);
      const t = setInterval(() => {
        s -= 1;
        setCooldown(s);
        if (s <= 0) {
          clearInterval(t);
          setSent(false);
        }
      }, 1000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }

  const initials = user?.profile?.name
    ? user.profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
    : user?.username
      ? user.username
          .split(" ")
          .map((n) => n[0])
          .join("")
          .slice(0, 2)
      : "JD";

  return (
    <Card className="w-full border-none shadow-lg bg-gradient-to-r from-primary/5 via-background to-accent/10">
      <CardContent className="p-6 md:p-8 space-y-4">
        {/* ── Main row ────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <Avatar className="h-20 w-20 md:h-24 md:w-24 ring-4 ring-primary/20 shadow-md shrink-0">
            <AvatarBadge
              className={`h-4 w-4 ring-2 ring-background ${user?.verified || forceVerified ? "bg-green-500" : "bg-yellow-500"}`}
            />
            <AvatarFallback className="text-2xl md:text-3xl font-bold bg-primary text-primary-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 text-center sm:text-left space-y-2">
            {/* Name + badge */}
            <div className="flex flex-col sm:flex-row items-center sm:items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
                {user?.profile?.name || user?.username || "John Doe"}
              </h1>
              {user?.verified || forceVerified ? (
                <Badge variant="secondary" className="gap-1 text-xs font-medium">
                  <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                  Vérifié
                </Badge>
              ) : (
                <Badge
                  variant="secondary"
                  className="gap-1 text-xs font-medium text-yellow-600 bg-yellow-500/10 border-yellow-500/20"
                >
                  <LuBadgeX className="h-3.5 w-3.5" />
                  Non vérifié
                </Badge>
              )}
            </div>

            {/* Location */}
            {(user?.profile?.city || user?.profile?.country?.label) && (
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="text-sm">
                  {[user?.profile?.city, user?.profile?.country?.label].filter(Boolean).join(", ")}
                </span>
              </div>
            )}

            {/* Email + phone */}
            <div className="flex items-center flex-col md:flex-row w-fit justify-center md:gap-3 sm:justify-start gap-1.5 text-muted-foreground">
              {user?.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="text-sm">{user.email}</span>
                </div>
              )}
              {user?.profile?.phone && (
                <>
                  <GoDotFill className="h-4 w-4 hidden md:flex" />
                  <div className="flex items-center gap-2">
                    <RiSmartphoneLine className="h-4 w-4 shrink-0" />
                    <span className="text-sm">{user.profile.phone}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Edit profile button */}
          <Link href="/dashboard/settings" className="shrink-0 mt-2 sm:mt-0">
            <Button variant="outline" size="sm" className="gap-2">
              <Pencil className="h-4 w-4" />
              Modifier le profil
            </Button>
          </Link>
        </div>

        {/* ── Verification banner (only when not verified) ── */}
        {!user?.verified && !forceVerified && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-foreground">Vérifiez votre adresse e-mail</p>
              <p className="text-xs text-muted-foreground">
                Un e-mail de vérification a été envoyé à{" "}
                <span className="font-medium text-foreground">{user?.email}</span>. Vérifiez vos
                spams si vous ne le trouvez pas.
              </p>
              {error && <p className="text-xs text-destructive mt-1">{error}</p>}
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={handleResend}
              disabled={sending || sent || cooldown > 0}
              className="shrink-0 gap-2 border-yellow-500/30 hover:bg-yellow-500/10"
            >
              {sending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Envoi…
                </>
              ) : sent ? (
                <>
                  <CheckCircle className="h-3.5 w-3.5 text-green-500" /> Envoyé !
                </>
              ) : cooldown > 0 ? (
                <>Renvoyer ({cooldown}s)</>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" /> Renvoyer l&apos;e-mail
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default DashboardHeader;
