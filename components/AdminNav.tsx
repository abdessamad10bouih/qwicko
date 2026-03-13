"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import { cn } from "@/lib/utils";
import { ModeToggle } from "./toggle";
import { useSession } from "next-auth/react";
import { NotificationBell } from "./NotificationBell";

function AdminNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const user = session?.user as any;

  const isAdmin = user?.isAdmin === true && user?.adminIsValidated === true;

  const adminLinks = [
    { label: "Aperçu", url: "/admin/overview" },
    { label: "Enchères", url: "/admin/auctions" },
    { label: "Finances", url: "/admin/financials" },
    { label: "Utilisateurs", url: "/admin/users" },
    { label: "Messages", url: "/admin/messages" },
  ];

  const userLinks = [
    { label: "Profil", url: "/dashboard/profile" },
    { label: "Mes Enchères", url: "/dashboard/my-auctions" },
    { label: "Enchères Gagnées", url: "/dashboard/won-auctions" },
    { label: "Mes Ventes", url: "/dashboard/my-sellings" },
    { label: "Messages", url: "/dashboard/messages" },
    { label: "Paramètres", url: "/dashboard/settings" },
    { label: "Assistance", url: "/dashboard/assistance" },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const avatarUrl = user?.profile?.avatar ?? user?.image ?? null;
  const initials = (user?.profile?.name ?? user?.username ?? user?.email ?? "?")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <nav className="sticky top-0 z-50 w-full h-16 border-b border-border bg-background/80 backdrop-blur-sm flex items-center px-4 md:px-6">
      <Link href="/" className="flex items-center gap-2 mr-8 shrink-0">
        <img src="/logo.png" className="w-28 object-cover" alt="Qwicko" />
      </Link>

      {/* Desktop links */}
      <div className="hidden md:flex items-center gap-1 flex-1">
        {links.map((link) => {
          const isActive = pathname === link.url || pathname.startsWith(link.url + "/");
          return (
            <Link
              key={link.url}
              href={link.url}
              className={cn(
                "text-sm font-medium transition-all duration-200 rounded-full px-4 py-2",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 ml-auto">
        <NotificationBell />
        <ModeToggle />

        <Avatar className="h-9 w-9">
          <AvatarImage src={avatarUrl ?? undefined} />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        {/* Mobile hamburger */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon-sm" className="md:hidden h-9 w-9">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-64 pt-10">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="flex flex-col gap-1">
              {links.map((link) => {
                const isActive = pathname === link.url || pathname.startsWith(link.url + "/");
                return (
                  <Link
                    key={link.url}
                    href={link.url}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "text-sm font-medium rounded-lg px-4 py-3 transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}

export default AdminNav;
