"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Gavel, Timer, Loader2, TrendingUp, Trophy } from "lucide-react";
import Link from "next/link";
import { useCountdown } from "@/hooks/useCountdown";
import { useLiveBids } from "@/hooks/useLiveBids";
import { ProductInterface } from "@/types";

interface Props {
  item: ProductInterface;
}

const AuctionBidCard = ({ item }: Props) => {
  const { currentPrice, bidHistory, status, expirationDate, winnerId, newBidFlash, refetch } =
    useLiveBids(item._id, {
      currentPrice: item.currentPrice ?? item.startingPrice,
      bidHistory: item.bidHistory ?? [],
      status: item.status,
      expirationDate: item.expirationDate,
      displayStartTime: item.displayStartTime,
    });

  const { formatted, percentage, isExpired } = useCountdown(expirationDate, item.displayStartTime);
  const { data: session } = useSession();
  const currentUserId = (session?.user as any)?.id ?? null;
  const iWon = status === "sold" && winnerId && currentUserId && winnerId === currentUserId;

  const minBid = currentPrice + item.minIncrement;
  const [bidAmount, setBidAmount] = useState(String(minBid));
  const [isPlacing, setIsPlacing] = useState(false);
  const [bidError, setBidError] = useState<string | null>(null);
  const [bidSuccess, setBidSuccess] = useState(false);

  // Trust the live countdown over the DB status — if there's still time on the
  // clock the item is effectively active regardless of a stale "expired" status.
  const isActive = !isExpired && (status === "active" || status === "expired");

  const isUrgent = percentage < 10 && !isExpired;

  const handleBid = async () => {
    const amount = Number(bidAmount.replace(/[^0-9.]/g, ""));
    if (isNaN(amount) || amount < minBid) {
      setBidError(`L'enchère minimum est CHF ${minBid.toLocaleString("fr-CH")}`);
      return;
    }
    setIsPlacing(true);
    setBidError(null);
    try {
      const res = await fetch(`/api/items/${item._id}/bid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de l'enchère.");

      setBidSuccess(true);
      setBidAmount(String(amount + item.minIncrement));
      await refetch(); // immediate refresh after own bid
      setTimeout(() => setBidSuccess(false), 3000);
    } catch (err: any) {
      setBidError(err.message);
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <Card className="w-full rounded-2xl shadow-lg border-0 bg-card py-0">
      <CardContent className="p-4 md:p-6 space-y-4">
        {/* Current price — flashes green when a new bid arrives */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
              Enchère actuelle
            </p>
            <div className="flex items-center gap-2">
              <p
                className={`text-2xl md:text-3xl font-bold transition-colors duration-700 ${
                  newBidFlash ? "text-green-500" : "text-primary"
                }`}
              >
                CHF {currentPrice.toLocaleString("fr-CH")}
              </p>
              {newBidFlash && (
                <span className="flex items-center gap-1 text-xs font-semibold text-green-600 animate-in fade-in slide-in-from-left-2 duration-300">
                  <TrendingUp className="h-3.5 w-3.5" /> Nouvelle enchère !
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {bidHistory.length} enchère{bidHistory.length !== 1 ? "s" : ""} placée
              {bidHistory.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Prix de départ</p>
            <p className="text-base md:text-lg font-bold text-foreground">
              CHF {item.startingPrice.toLocaleString("fr-CH")}
            </p>
          </div>
        </div>

        {/* Countdown bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground font-medium">
              <Timer className={`h-4 w-4 ${isUrgent ? "text-destructive" : "text-primary"}`} />
              {isExpired ? "Enchère terminée" : "Se termine dans :"}
            </span>
            <span
              className={`font-semibold tabular-nums ${isUrgent ? "text-destructive" : "text-foreground"}`}
            >
              {formatted}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-primary/20">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${isUrgent ? "bg-destructive" : "bg-primary"}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Bid input */}
        {isActive && (
          <>
            <div className="space-y-1.5">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                  CHF
                </span>
                <Input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => {
                    setBidAmount(e.target.value);
                    setBidError(null);
                  }}
                  className="pl-14 h-12 md:h-14 text-lg md:text-xl font-semibold rounded-xl bg-muted border-0"
                  disabled={isPlacing}
                  min={minBid}
                  step={item.minIncrement}
                />
              </div>
              <p className="text-xs text-muted-foreground tracking-wide uppercase">
                Enchère min. : CHF {minBid.toLocaleString("fr-CH")}
              </p>
              {bidError && <p className="text-xs text-destructive">{bidError}</p>}
              {bidSuccess && (
                <p className="text-xs text-green-600 font-medium">✓ Enchère placée avec succès !</p>
              )}
            </div>

            <Button
              onClick={handleBid}
              disabled={isPlacing}
              className="w-full h-12 md:h-14 rounded-xl text-base font-bold gap-2"
            >
              {isPlacing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  En cours...
                </>
              ) : (
                <>
                  <Gavel className="h-5 w-5" />
                  Placer une enchère
                </>
              )}
            </Button>
          </>
        )}

        {/* Ended state */}
        {!isActive && !iWon && (
          <div className="rounded-xl bg-muted px-4 py-3 text-center text-sm text-muted-foreground font-medium">
            {status === "sold" ? "Article vendu" : "Enchère terminée"}
          </div>
        )}

        {/* Winner banner */}
        {iWon && (
          <div className="rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border border-amber-500/30 px-4 py-4 space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-black text-foreground">
                  Félicitations, vous avez remporté cette enchère !
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Prix final :{" "}
                  <span className="font-bold text-foreground">
                    CHF {currentPrice.toLocaleString("fr-CH")}
                  </span>
                </p>
              </div>
            </div>
            <Link href="/dashboard/messages">
              <button className="w-full h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-white text-xs font-bold transition-colors">
                Voir mon message · Contacter le vendeur →
              </button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AuctionBidCard;
