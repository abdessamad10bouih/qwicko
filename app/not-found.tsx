"use client";

import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

function NotFound() {
  const [pathname, setPathname] = useState(typeof window !== "undefined" ? window.location.pathname : "");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="relative mb-8">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary/10">
          <img src="/logo.png" alt="" />
        </div>
      </div>

      <h1 className="mb-2 text-8xl font-extrabold tracking-tighter text-primary">404</h1>

      <h2 className="mb-3 text-2xl font-semibold text-foreground">Adjugé, Vendu… Emporté !</h2>
      <p className="mb-2 max-w-md text-center text-muted-foreground">
        Ce lot semble avoir été attribué à un autre enchérisseur. La page que vous recherchez
        n&apos;existe pas ou a été déplacée.
      </p>
      <p className="mb-8 text-sm text-muted-foreground/70">
        Recherche :{" "}
        <code className="rounded bg-muted px-2 py-0.5 text-xs font-mono text-secondary-foreground">
          {pathname}
        </code>
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/">
            <Home className="mr-2 h-4 w-4" />
            Retour à l&apos;Hôtel des Ventes
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">
            <Search className="mr-2 h-4 w-4" />
            Parcourir les Lots
          </Link>
        </Button>
      </div>

      <p className="mt-12 text-xs text-muted-foreground/50">
        Besoin d&apos;aide ? Contactez notre équipe support.
      </p>
    </div>
  );
}

export default NotFound;
