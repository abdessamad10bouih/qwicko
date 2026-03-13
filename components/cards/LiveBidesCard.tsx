"use client";

import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { MdGavel } from "react-icons/md";
import { ProductInterface } from "@/types";
import { getColor, useCountdown } from "@/hooks/useCountdown";
import { MapPin, Flame } from "lucide-react";

function LiveBidesCard({
  imageUrls,
  title,
  description,
  expirationDate,
  currentPrice,
  status,
  city,
  postalCode,
  bidHistory,
}: ProductInterface) {
  const { formatted, percentage, isExpired } = useCountdown(expirationDate);
  const image = imageUrls?.[0] ?? "/placeholder.png";
  const isSold = status === "sold";
  const isUnavailable = isExpired || isSold || status === "cancelled";
  const totalBids = bidHistory?.length ?? 0;
  const isHot = totalBids >= 5;

  return (
    <Card className="group p-0 overflow-hidden border-border/60 bg-card hover:border-border transition-all duration-300 hover:shadow-xl hover:shadow-black/5 hover:-translate-y-0.5">
      {/* ── Image ─────────────────────────────────────── */}
      <div className="relative w-full h-52 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          {isSold ? (
            <span className="bg-black/80 backdrop-blur-sm text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">
              Vendu
            </span>
          ) : isHot ? (
            <span className="flex items-center gap-1 bg-orange-500/90 backdrop-blur-sm text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">
              <Flame className="h-2.5 w-2.5" /> Hot
            </span>
          ) : (
            <span />
          )}

          {/* Bid count pill */}
          <span className="bg-black/50 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
            {totalBids} enchère{totalBids !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Bottom — location + timer */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
          {(city || postalCode) && (
            <div className="flex items-center gap-1 text-white/80 text-[11px]">
              <MapPin className="h-3 w-3" />
              {[postalCode, city].filter(Boolean).join(" ")}
            </div>
          )}
          {!isUnavailable && (
            <div
              className={`text-xs font-bold tabular-nums ${isExpired ? "text-red-400" : "text-primary"}`}
            >
              ⏱ {formatted}
            </div>
          )}
        </div>
      </div>

      {/* ── Body ──────────────────────────────────────── */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-base text-foreground line-clamp-1 leading-tight">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Price + progress */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
              Enchère actuelle
            </span>
            <span className="text-xl font-black text-foreground tabular-nums">
              CHF {currentPrice?.toLocaleString("fr-CH")}
            </span>
          </div>

          {/* Time progress bar */}
          {!isUnavailable && (
            <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
              <div
                style={{ width: `${percentage}%` }}
                className={`h-full rounded-full transition-all duration-1000 ${getColor(percentage)}`}
              />
            </div>
          )}
        </div>

        {/* CTA */}
        {isUnavailable ? (
          <Button className="w-full h-9 text-sm" variant="secondary" disabled>
            {isSold ? "Article vendu" : "Enchères terminées"}
          </Button>
        ) : (
          <Button className="w-full h-9 text-sm gap-2 group/btn">
            Placer une enchère
            <MdGavel className="h-4 w-4 transition-transform group-hover/btn:rotate-12" />
          </Button>
        )}
      </div>
    </Card>
  );
}

export default LiveBidesCard;
