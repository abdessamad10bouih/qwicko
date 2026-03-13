"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Gavel, Package, Calendar, Tag, ArrowRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface WonItem {
  itemId: string;
  title: string;
  imageUrl: string | null;
  finalPrice: number;
  wonAt: string;
  category: string | null;
  condition: string | null;
  status: string;
}

function timeAgo(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return "Hier";
  if (days < 30) return `Il y a ${days} jour${days > 1 ? "s" : ""}`;
  return d.toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" });
}

function WonItemCard({ item }: { item: WonItem }) {
  return (
    <Link href={`/auctions/${item.itemId}`} className="group block">
      <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 py-0 gap-0">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-10 w-10 text-muted-foreground/30" />
            </div>
          )}

          {/* Winner badge */}
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-yellow-500 text-yellow-950 text-[10px] font-bold px-2 py-1 rounded-full shadow-md">
            <Trophy className="h-3 w-3" /> Gagné
          </div>
        </div>

        {/* Content */}
        <CardContent className="p-4 space-y-3">
          <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {item.title}
          </h3>

          {/* Price */}
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-muted-foreground">CHF</span>
            <span className="text-xl font-bold text-primary tabular-nums">
              {item.finalPrice.toLocaleString("fr-CH")}
            </span>
          </div>

          {/* Meta */}
          <div className="flex items-center justify-between flex-wrap gap-1.5">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              {timeAgo(item.wonAt)}
            </div>
            {item.category && (
              <Badge variant="secondary" className="text-[10px] px-2 py-0.5 rounded-full">
                {item.category}
              </Badge>
            )}
          </div>

          {item.condition && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Tag className="h-3 w-3" />
              {item.condition}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export default function WonAuctionsPage() {
  const [wonItems, setWonItems] = useState<WonItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/won-auctions");
        if (!res.ok) throw new Error("Erreur lors du chargement.");
        const data = await res.json();
        setWonItems(data.wonItems ?? []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const totalSpent = wonItems.reduce((sum, w) => sum + w.finalPrice, 0);

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-yellow-500/15 flex items-center justify-center">
              <Trophy className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Mes enchères gagnées</h1>
              <p className="text-sm text-muted-foreground">Articles remportés aux enchères</p>
            </div>
          </div>
        </div>

        {/* Stats summary */}
        {wonItems.length > 0 && (
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{wonItems.length}</p>
              <p className="text-xs text-muted-foreground">
                Lot{wonItems.length > 1 ? "s" : ""} gagné{wonItems.length > 1 ? "s" : ""}
              </p>
            </div>
            <div className="w-px bg-border" />
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                CHF {totalSpent.toLocaleString("fr-CH")}
              </p>
              <p className="text-xs text-muted-foreground">Total dépensé</p>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Chargement...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : wonItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
          <div className="h-24 w-24 rounded-3xl bg-muted flex items-center justify-center">
            <Gavel className="h-12 w-12 text-muted-foreground/30" />
          </div>
          <div className="max-w-sm">
            <h2 className="text-lg font-semibold">Aucune enchère gagnée</h2>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Vous n&apos;avez encore remporté aucune enchère. Parcourez les articles disponibles et
              tentez votre chance !
            </p>
          </div>
          <Link
            href="/auctions"
            className="flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Parcourir les enchères <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wonItems.map((item) => (
            <WonItemCard key={item.itemId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
