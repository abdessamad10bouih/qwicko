"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { TopItem } from "@/types";


const RANK_COLOR: Record<number, string> = {
  0: "text-amber-500",
  1: "text-zinc-400",
  2: "text-orange-600",
};

export function TopSales({ items }: { items: TopItem[] }) {
  return (
    <Card className="rounded-2xl overflow-hidden">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">
          Top 10 ventes
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border/50">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground px-6 py-8 text-center">
              Aucune vente pour le moment.
            </p>
          ) : (
            items.map((item, idx) => (
              <div
                key={item._id}
                className="flex items-center gap-4 px-6 py-3.5 hover:bg-muted/30 transition-colors"
              >
                {/* Rank */}
                <span className={cn(
                  "text-sm font-black w-5 text-center tabular-nums shrink-0",
                  RANK_COLOR[idx] ?? "text-muted-foreground"
                )}>
                  {idx + 1}
                </span>

                {/* Image */}
                <div className="h-11 w-11 shrink-0 rounded-xl overflow-hidden bg-muted border border-border">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl} alt={item.title}
                      width={44} height={44}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg">🏷️</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.category && <span>{item.category} · </span>}
                    {item.bidCount} enchère{item.bidCount !== 1 ? "s" : ""} ·{" "}
                    {formatDistanceToNow(new Date(item.soldAt), { addSuffix: true, locale: fr })}
                  </p>
                </div>

                {/* Price */}
                <p className="text-sm font-black text-foreground tabular-nums shrink-0">
                  CHF {item.price.toLocaleString("fr-CH")}
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}