"use client";

import { FinancialData } from "@/types";
import {
  TrendingUp,
  BadgeDollarSign,
  ShoppingBag,
  BarChart3,
  ArrowUpRight,
  Trophy,
} from "lucide-react";


function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-3 hover:border-border/60 transition-colors">
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-black text-foreground tabular-nums">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
        {sub && <p className="text-xs text-muted-foreground/60 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function FinancialStatCards({ data }: { data: FinancialData }) {
  const { summary, byCategory, topItems } = data;

  const avgPrice =
    summary.totalSales > 0
      ? `CHF ${Math.round(summary.totalVolume / summary.totalSales).toLocaleString("fr-CH")}`
      : "—";

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <StatCard
        icon={BadgeDollarSign}
        label="Volume total"
        color="bg-emerald-500/10 text-emerald-500"
        value={`CHF ${summary.totalVolume.toLocaleString("fr-CH")}`}
        sub={`${summary.totalSales} ventes`}
      />
      <StatCard
        icon={TrendingUp}
        label="30 derniers jours"
        color="bg-blue-500/10 text-blue-500"
        value={`CHF ${summary.last30Volume.toLocaleString("fr-CH")}`}
        sub={`${summary.last30Sales} ventes`}
      />
      <StatCard
        icon={ArrowUpRight}
        label="7 derniers jours"
        color="bg-purple-500/10 text-purple-500"
        value={`CHF ${summary.last7Volume.toLocaleString("fr-CH")}`}
        sub={`${summary.last7Sales} ventes`}
      />
      <StatCard
        icon={ShoppingBag}
        label="Prix moyen"
        color="bg-orange-500/10 text-orange-500"
        value={avgPrice}
      />
      <StatCard
        icon={BarChart3}
        label="Catégories actives"
        color="bg-amber-500/10 text-amber-500"
        value={String(byCategory.length)}
      />
      <StatCard
        icon={Trophy}
        label="Meilleure vente"
        color="bg-rose-500/10 text-rose-500"
        value={topItems[0] ? `CHF ${topItems[0].price.toLocaleString("fr-CH")}` : "—"}
        sub={topItems[0]?.title.slice(0, 24)}
      />
    </div>
  );
}
