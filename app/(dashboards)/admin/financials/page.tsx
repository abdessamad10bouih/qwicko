"use client";

import { useEffect, useState } from "react";
import { BadgeDollarSign, Loader2 } from "lucide-react";
import { FinancialStatCards } from "@/components/pages/admin/financials/FinancialsStatsCards";
import { RevenueChart } from "@/components/pages/admin/financials/RevenueChart";
import { CategoryBreakdown } from "@/components/pages/admin/financials/CategoryBreakdown";
import { TopSales } from "@/components/pages/admin/financials/TopSales";
import { FinancialData } from "@/types";

export default function AdminFinancialsPage() {
  const [data, setData] = useState<FinancialData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/financials")
      .then((r) => r.json())
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading)
    return (
      <div className="flex items-center justify-center h-96 gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" /> Chargement…
      </div>
    );

  if (error || !data)
    return (
      <div className="p-6 text-sm text-destructive bg-destructive/10 rounded-xl mx-6 mt-6">
        {error ?? "Erreur inattendue"}
      </div>
    );

  return (
    <div className="p-6 space-y-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
          <BadgeDollarSign className="h-5 w-5 text-emerald-500" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Finances</h1>
          <p className="text-sm text-muted-foreground">
            Volume transactionnel de la plateforme Qwicko
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <FinancialStatCards data={data} />

      {/* Chart + category breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        <RevenueChart months={data.months} />
        <CategoryBreakdown categories={data.byCategory} />
      </div>

      {/* Top 10 sales */}
      <TopSales items={data.topItems} />
    </div>
  );
}
