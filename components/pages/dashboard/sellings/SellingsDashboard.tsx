"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp, Package, Gavel, Trophy,
  ArrowRight, Loader2, MapPin,
  ShoppingBag, Star, BarChart3, Mail,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// ── Types ──────────────────────────────────────────────────────
interface Summary {
  totalEarned:  number;
  totalSold:    number;
  totalActive:  number;
  totalExpired: number;
  totalItems:   number;
  avgSalePrice: number;
  bestSale: { title: string; finalPrice: number; imageUrl: string | null } | null;
}

interface BuyerInfo {
  id:          string;
  displayName: string;
  city:        string | null;
  email:       string;
}

interface SoldItem {
  _id:          string;
  title:        string;
  imageUrl:     string | null;
  category:     string | null;
  condition:    string | null;
  startingPrice: number;
  finalPrice:   number;
  soldAt:       string;
  totalBids:    number;
  buyer:        BuyerInfo | null;
}

// ── Helpers ────────────────────────────────────────────────────
function fmt(n: number) {
  return n.toLocaleString("fr-CH");
}

function dateFmt(s: string) {
  return new Date(s).toLocaleDateString("fr-CH", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function getInitials(name: string) {
  return name.split(/[\s@]/).map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

// ── Stat card ──────────────────────────────────────────────────
function StatCard({
  label, value, sub, icon: Icon, accent,
}: {
  label: string; value: string; sub?: string;
  icon: React.ElementType; accent: string;
}) {
  return (
    <Card className="rounded-2xl border-0 shadow-md py-0">
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground tabular-nums leading-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

// ── Sold item row ──────────────────────────────────────────────
function SoldItemRow({ item }: { item: SoldItem }) {
  const gain = item.finalPrice - item.startingPrice;
  const gainPct = item.startingPrice > 0
    ? Math.round((gain / item.startingPrice) * 100)
    : 0;

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl hover:bg-muted/30 transition-colors">

      {/* Image */}
      <Link href={`/auctions/${item._id}`} className="shrink-0">
        <div className="h-20 w-20 rounded-xl overflow-hidden bg-muted">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-7 w-7 text-muted-foreground/30" />
            </div>
          )}
        </div>
      </Link>

      {/* Item info */}
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <Link href={`/auctions/${item._id}`}
            className="font-semibold text-sm text-foreground hover:text-primary transition-colors line-clamp-1">
            {item.title}
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            {gainPct > 0 && (
              <span className="text-[10px] font-bold text-green-700 bg-green-500/15 px-1.5 py-0.5 rounded-full">
                +{gainPct}%
              </span>
            )}
            <span className="text-base font-bold text-primary tabular-nums">
              CHF {fmt(item.finalPrice)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-muted-foreground">
            Départ : CHF {fmt(item.startingPrice)}
          </span>
          <span className="text-muted-foreground/40 text-xs">·</span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Gavel className="h-3 w-3" /> {item.totalBids} enchère{item.totalBids !== 1 ? "s" : ""}
          </span>
          <span className="text-muted-foreground/40 text-xs">·</span>
          <span className="text-xs text-muted-foreground">{dateFmt(item.soldAt)}</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {item.category && (
            <Badge variant="secondary" className="text-[10px] px-2 py-0 rounded-full h-4">
              {item.category}
            </Badge>
          )}
          {item.condition && (
            <Badge variant="outline" className="text-[10px] px-2 py-0 rounded-full h-4">
              {item.condition}
            </Badge>
          )}
        </div>
      </div>

      {/* Buyer */}
      {item.buyer ? (
        <>
          <Separator orientation="vertical" className="hidden sm:block h-auto" />
          <div className="flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 sm:w-44 shrink-0">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                  {getInitials(item.buyer.displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground truncate">
                  {item.buyer.displayName}
                </p>
                {item.buyer.city && (
                  <p className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                    <MapPin className="h-2.5 w-2.5" />{item.buyer.city}
                  </p>
                )}
              </div>
            </div>
            <a href={`mailto:${item.buyer.email}`}
              className="flex items-center gap-1 text-[10px] text-primary hover:underline">
              <Mail className="h-3 w-3" /> Contacter
            </a>
          </div>
        </>
      ) : (
        <div className="sm:w-44 shrink-0 flex items-center">
          <p className="text-xs text-muted-foreground italic">Acheteur inconnu</p>
        </div>
      )}
    </div>
  );
}

export default function SellingsDashboard() {
  const [summary,   setSummary]   = useState<Summary | null>(null);
  const [soldItems, setSoldItems] = useState<SoldItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/sellings");
        if (!res.ok) throw new Error("Erreur lors du chargement.");
        const data = await res.json();
        setSummary(data.summary);
        setSoldItems(data.soldItems);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Chargement de vos ventes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 py-8 space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Mes ventes</h1>
              <p className="text-sm text-muted-foreground">
                Récapitulatif de vos enchères vendues
              </p>
            </div>
          </div>
        </div>
        <Link href="/dashboard/my-auctions"
          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          Gérer mes articles <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats grid */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total gagné"
            value={`CHF ${fmt(summary.totalEarned)}`}
            sub={`${summary.totalSold} vente${summary.totalSold !== 1 ? "s" : ""}`}
            icon={TrendingUp}
            accent="bg-green-500/15 text-green-600"
          />
          <StatCard
            label="Articles vendus"
            value={String(summary.totalSold)}
            sub={`sur ${summary.totalItems} mis en vente`}
            icon={Trophy}
            accent="bg-yellow-500/15 text-yellow-600"
          />
          <StatCard
            label="Prix moyen de vente"
            value={summary.avgSalePrice > 0 ? `CHF ${fmt(summary.avgSalePrice)}` : "—"}
            icon={BarChart3}
            accent="bg-blue-500/15 text-blue-600"
          />
          <StatCard
            label="Enchères actives"
            value={String(summary.totalActive)}
            sub={summary.totalExpired > 0 ? `${summary.totalExpired} expirée${summary.totalExpired > 1 ? "s" : ""}` : undefined}
            icon={Gavel}
            accent="bg-primary/10 text-primary"
          />
        </div>
      )}

      {summary?.bestSale && (
        <Card className="rounded-2xl border-0 shadow-md py-0 bg-gradient-to-r from-yellow-500/5 to-orange-500/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-8 w-8 rounded-full bg-yellow-500/20 flex items-center justify-center shrink-0">
              <Star className="h-4 w-4 text-yellow-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Meilleure vente
              </p>
              <p className="text-sm font-bold text-foreground truncate">{summary.bestSale.title}</p>
            </div>
            <p className="text-xl font-bold text-primary shrink-0">
              CHF {fmt(summary.bestSale.finalPrice)}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Sold items list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Articles vendus</h2>
          <span className="text-sm text-muted-foreground">
            {soldItems.length} article{soldItems.length !== 1 ? "s" : ""}
          </span>
        </div>

        {soldItems.length === 0 ? (
          <Card className="rounded-2xl border-0 shadow-sm py-0">
            <CardContent className="flex flex-col items-center justify-center py-16 gap-4 text-center">
              <div className="h-20 w-20 rounded-3xl bg-muted flex items-center justify-center">
                <Package className="h-10 w-10 text-muted-foreground/30" />
              </div>
              <div className="max-w-xs">
                <h3 className="font-semibold text-foreground">Aucune vente pour l&apos;instant</h3>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  Vos articles vendus apparaîtront ici avec les informations de l&apos;acheteur.
                </p>
              </div>
              <Link href="/dashboard/mes-encheres"
                className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                Mettre un article en vente <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-2xl border-0 shadow-md py-0">
            <CardContent className="p-2 divide-y divide-border/60">
              {soldItems.map((item) => (
                <SoldItemRow key={item._id} item={item} />
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}