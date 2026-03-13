"use client";

import { useState } from "react";
import { Search, Bell, Menu, X, User, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ModeToggle } from "./toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { signOut, useSession } from "next-auth/react";
import { GiSettingsKnobs } from "react-icons/gi";
import { MdDashboard, MdLogout } from "react-icons/md";
import { NotificationBell } from "./NotificationBell";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const user = session?.user;
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        {/* Logo */}
        <div className="flex items-center shrink-0">
          <Link href="/" className="text-xl font-bold tracking-tight text-foreground">
            <img src="/logo.png" alt="qwicko_logo" width={120} height={120} />
          </Link>
        </div>

        {/* Desktop search */}
        <div className="hidden flex-1 md:flex md:max-w-md lg:max-w-xl mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Rechercher montres, art, sneakers…"
              className="h-10 w-full rounded-full border border-border bg-secondary/60 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/25"
            />
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Notification bell */}
          {user && <NotificationBell />}

          <ModeToggle />

          {user ? (
            <UserDropDown />
          ) : (
            <>
              <Link href="/login">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex">
                  Se connecter
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="default" size="sm" className="hidden sm:inline-flex">
                  S&apos;inscrire
                </Button>
              </Link>
            </>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* ── Mobile menu ─────────────────────────────────────── */}
      {mobileOpen && (
        <div className="border-t border-border bg-background/95 backdrop-blur-xl md:hidden">
          <div className="space-y-4 px-4 py-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Rechercher…"
                className="h-10 w-full rounded-full border border-border bg-secondary/60 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              />
            </div>

            {/* Auth or user actions */}
            {user ? (
              <MobileUserMenu user={user} onClose={() => setMobileOpen(false)} />
            ) : (
              <div className="flex gap-2 pt-1">
                <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">
                    Se connecter
                  </Button>
                </Link>
                <Link href="/signup" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="default" size="sm" className="w-full">
                    S&apos;inscrire
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

// ── Avatar helper ──────────────────────────────────────────────
function UserAvatar({
  avatarUrl,
  username,
  size = "md",
}: {
  avatarUrl?: string | null;
  username?: string | null;
  size?: "sm" | "md";
}) {
  const initials = username?.charAt(0).toUpperCase() ?? "?";
  const sizeClass = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return (
    <Avatar className={`${sizeClass} ring-2 ring-primary/20`}>
      <AvatarImage
        src={avatarUrl ?? undefined}
        alt={username ?? "avatar"}
        className="object-cover"
      />
      <AvatarFallback className="bg-primary text-white font-bold">{initials}</AvatarFallback>
    </Avatar>
  );
}

// ── Desktop dropdown ───────────────────────────────────────────
const UserDropDown = () => {
  const { data: session } = useSession();
  const user = session?.user as any;

  const avatarUrl = user?.profile?.avatar ?? user?.image ?? null;
  const displayName = user?.profile?.name ?? user?.username ?? user?.name ?? "Utilisateur";
  const username = user?.username ?? user?.name ?? "";

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className="cursor-pointer outline-none" asChild>
        <div>
          <UserAvatar avatarUrl={avatarUrl} username={username} />
        </div>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-52" align="end">
        {/* User identity header */}
        <div className="flex items-center gap-3 px-3 py-2.5">
          <UserAvatar avatarUrl={avatarUrl} username={username} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email ?? ""}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href={user?.adminIsValidated ? "/admin/overview" : "/dashboard/profile"}
            className="flex items-center gap-2 cursor-pointer"
          >
            {user?.adminIsValidated ? (
              <>
                <MdDashboard className="h-4 w-4" /> Admin Panel
              </>
            ) : (
              <>
                <User className="h-4 w-4" /> Profil
              </>
            )}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/dashboard/my-auctions" className="flex items-center gap-2 cursor-pointer">
            <Plus className="h-4 w-4" /> Nouvelle annonce
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/dashboard/settings" className="flex items-center gap-2 cursor-pointer">
            <GiSettingsKnobs className="h-4 w-4" /> Paramètres
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="text-destructive focus:text-destructive cursor-pointer"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <MdLogout className="h-4 w-4 mr-2" /> Déconnexion
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ── Mobile user menu ───────────────────────────────────────────
const MobileUserMenu = ({ user, onClose }: { user: any; onClose: () => void }) => {
  const avatarUrl = user?.profile?.avatar ?? user?.image ?? null;
  const displayName = user?.profile?.name ?? user?.username ?? user?.name ?? "Utilisateur";
  const username = user?.username ?? user?.name ?? "";

  const links = user?.adminIsValidated
    ? [{ href: "/admin/overview", icon: MdDashboard, label: "Admin Panel" }]
    : [{ href: "/dashboard/profile", icon: User, label: "Profil" }];

  const commonLinks = [
    { href: "/dashboard/my-auctions", icon: Plus, label: "Nouvelle annonce" },
    { href: "/dashboard/settings", icon: GiSettingsKnobs, label: "Paramètres" },
  ];

  return (
    <div className="space-y-3">
      {/* Identity row */}
      <div className="flex items-center gap-3 px-1 py-1">
        <UserAvatar avatarUrl={avatarUrl} username={username} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email ?? ""}</p>
        </div>
      </div>

      <div className="border-t border-border pt-3 space-y-1">
        {[...links, ...commonLinks].map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium
                       text-foreground hover:bg-accent/20 transition-colors"
          >
            <Icon className="h-4 w-4 text-muted-foreground" />
            {label}
          </Link>
        ))}

        <button
          onClick={() => {
            onClose();
            signOut({ callbackUrl: "/" });
          }}
          className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium
                     text-destructive hover:bg-destructive/10 transition-colors"
        >
          <MdLogout className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </div>
  );
};
