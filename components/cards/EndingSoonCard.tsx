"use client";

import { useState } from "react";
import { MdGavel } from "react-icons/md";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { ProductInterface } from "@/types";
import { useCountdown } from "@/hooks/useCountdown";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

function EndingSoonCard({
  imageUrls,
  description,
  title,
  expirationDate,
  currentPrice,
  status,
  minIncrement,
  _id,
}: ProductInterface) {
  const [displayInput, setDisplayInput] = useState(false);
  const [bidValue, setBidValue] = useState("");
  const { formatted, isExpired } = useCountdown(expirationDate);
  const router = useRouter();
  const image = imageUrls?.[0] ?? "/placeholder.png";
  const isSold = status === "sold";
  const isUnavailable = isExpired || isSold || status === "cancelled";
  const minBid = (currentPrice ?? 0) + (minIncrement ?? 1);
  const isUrgent = !isUnavailable && (formatted.startsWith("00:") || formatted.startsWith("0:"));

  function handleCardClick(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest("[data-bid-zone]")) return;
    router.push(`/auctions/${_id}`);
  }

  return (
    <Card
      onClick={handleCardClick}
      className="group p-0 overflow-hidden border-border/60 bg-card hover:border-border cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-black/5 hover:-translate-y-0.5"
    >
      <CardContent className="p-0 flex flex-col">
        {/* ── Image ─────────────────────────────────────── */}
        <div className="relative w-full h-52 overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Dark gradient at bottom */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          {/* Sold badge */}
          {isSold && (
            <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">
              Vendu
            </div>
          )}

          {/* Countdown — sits INSIDE image, above the gradient, never clipped */}
          <div
            className={cn(
              "absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-2 rounded-xl backdrop-blur-md border",
              isUrgent ? "bg-red-950/80 border-red-500/40" : "bg-black/55 border-white/10"
            )}
          >
            <div className="flex items-center gap-1.5">
              <Clock
                className={cn("h-3.5 w-3.5 shrink-0", isUrgent ? "text-red-400" : "text-white/50")}
              />
              <span className="text-white/60 text-[10px] uppercase tracking-widest font-semibold">
                {isUnavailable ? "Terminé" : "Clôture"}
              </span>
            </div>
            <span
              className={cn(
                "text-sm font-black tabular-nums",
                isUnavailable ? "text-white/30" : isUrgent ? "text-red-400" : "text-primary"
              )}
            >
              {isUnavailable ? "—" : formatted}
            </span>
          </div>
        </div>

        {/* ── Text info ─────────────────────────────────── */}
        <div className="px-4 pt-4 pb-3 space-y-1.5">
          <h3 className="font-bold text-sm text-foreground line-clamp-1 leading-snug">{title}</h3>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* ── Divider + price ───────────────────────────── */}
        <div className="mx-4 border-t border-border/50" />
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
            Prix actuel
          </span>
          <span className="text-lg font-black text-foreground tabular-nums">
            CHF {currentPrice?.toLocaleString("fr-CH")}
          </span>
        </div>

        {/* ── Bid zone ──────────────────────────────────── */}
        <div data-bid-zone className="px-3 pb-3" onClick={(e) => e.stopPropagation()}>
          {isUnavailable ? (
            <Button className="w-full h-9 text-xs" variant="secondary" disabled>
              {isSold ? "Article vendu" : "Enchères terminées"}
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              {displayInput && (
                <Input
                  type="number"
                  placeholder={`CHF ${minBid}+`}
                  min={minBid}
                  value={bidValue}
                  onChange={(e) => setBidValue(e.target.value)}
                  className="h-9 text-sm flex-1"
                  autoFocus
                />
              )}
              <Button
                onClick={() => setDisplayInput((v) => !v)}
                className={cn(
                  "h-9 text-xs gap-1.5 group/btn transition-all",
                  displayInput ? "shrink-0" : "w-full"
                )}
              >
                {displayInput ? (
                  "Confirmer"
                ) : (
                  <>
                    Enchérir{" "}
                    <MdGavel className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-12" />
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default EndingSoonCard;
