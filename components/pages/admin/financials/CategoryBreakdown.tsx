"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryStat } from "@/types";


function CategoryRow({ category, volume, count, max }: CategoryStat & { max: number }) {
  const pct = Math.max(2, (volume / max) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground truncate max-w-[160px]">{category}</span>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-muted-foreground">{count} vente{count !== 1 ? "s" : ""}</span>
          <span className="font-bold text-foreground tabular-nums w-24 text-right">
            CHF {volume.toLocaleString("fr-CH")}
          </span>
        </div>
      </div>
      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function CategoryBreakdown({ categories }: { categories: CategoryStat[] }) {
  const max = Math.max(...categories.map(c => c.volume), 1);

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">
          Par catégorie
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune donnée disponible.</p>
        ) : (
          categories.map(c => (
            <CategoryRow key={c.category} {...c} max={max} />
          ))
        )}
      </CardContent>
    </Card>
  );
}