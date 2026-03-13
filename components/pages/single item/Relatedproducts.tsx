"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductInterface } from "@/types";
import { useCountdown } from "@/hooks/useCountdown";

// ── Single related card ────────────────────────────────────────
function RelatedCard({ item }: { item: ProductInterface }) {
  const { formatted, percentage, isExpired } = useCountdown(item.expirationDate);
  const isUrgent = percentage < 10 && !isExpired;
  const image = item.imageUrls?.[0] ?? null;

  return (
    <Link href={`/auctions/${item._id}`} className="group block">
      <Card className="w-full py-0 overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-card gap-0">
        {/* Image */}
        <div className="relative overflow-hidden aspect-[4/3]">
          {image ? (
            <img
              src={image}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-muted/40 flex items-center justify-center text-muted-foreground text-xs">
              Aucune image
            </div>
          )}

          {/* Countdown badge */}
          <div className="absolute top-2 right-2">
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-mono font-bold backdrop-blur-md ${
                isExpired
                  ? "bg-black/70 text-white"
                  : isUrgent
                    ? "bg-red-500/90 text-white"
                    : "bg-black/50 text-white"
              }`}
            >
              <Clock className="w-2.5 h-2.5" />
              {formatted}
            </div>
          </div>

          {/* Progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/20">
            <div
              className={`h-full transition-all duration-1000 ${isUrgent ? "bg-red-500" : "bg-yellow-400"}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <CardContent className="p-3 space-y-2">
          <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-1 group-hover:text-primary transition-colors">
            {item.title}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-[10px] text-muted-foreground font-medium">CHF</span>
              <span className="text-base font-bold text-foreground tabular-nums">
                {(item.currentPrice ?? item.startingPrice).toLocaleString("fr-CH")}
              </span>
            </div>
            {item.condition && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 rounded-full">
                {item.condition}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

// ── Section ────────────────────────────────────────────────────
interface RelatedProductsProps {
  items: ProductInterface[];
  currentCategory?: string | null;
}

function RelatedProducts({ items, currentCategory }: RelatedProductsProps) {
  const sameCategory = items.filter((i) => i.category === currentCategory);
  const isSameCat = sameCategory.length > 0 && currentCategory;

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {isSameCat ? `Autres articles en ${currentCategory}` : "Articles similaires"}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {items.length} article{items.length !== 1 ? "s" : ""} disponible
            {items.length !== 1 ? "s" : ""}
          </p>
        </div>
        {isSameCat && (
          <Link
            href={`/auctions?category=${encodeURIComponent(currentCategory!)}`}
            className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {items.map((item) => (
          <RelatedCard key={item._id} item={item} />
        ))}
      </div>
    </section>
  );
}

export default RelatedProducts;
