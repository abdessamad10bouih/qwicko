"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Truck, MapPin, Package, CalendarDays } from "lucide-react";
import AuctionBidCard from "./AuctionBid";
import { useLiveBids } from "@/hooks/useLiveBids";
import { ProductInterface } from "@/types";
import { ItemOwner } from "@/app/(public)/auctions/[id]/page";


function maskBidder(userId: string) {
  if (userId.length <= 2) return userId;
  return `${userId[0]}***${userId[userId.length - 1]}`;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}j`;
}

function memberSinceYear(dateStr: string) {
  return new Date(dateStr).getFullYear();
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-500/20 border-green-500 text-green-600",
  sold: "bg-gray-500/20 border-gray-500 text-gray-600",
  expired: "bg-red-500/20 border-red-500 text-red-600",
  draft: "bg-yellow-500/20 border-yellow-500 text-yellow-600",
  cancelled: "bg-red-500/20 border-red-500 text-red-600",
};

const STATUS_LABELS: Record<string, string> = {
  active: "● ACTIF",
  sold: "VENDU",
  expired: "TERMINÉ",
  draft: "BROUILLON",
  cancelled: "ANNULÉ",
};

interface Props {
  item: ProductInterface;
  owner: ItemOwner | null;
}

const ProductInformations = ({ item, owner }: Props) => {
  // Live bid state shared with AuctionBidCard via the same hook instance
  const { bidHistory, status, newBidFlash } = useLiveBids(item._id, {
    currentPrice: item.currentPrice ?? item.startingPrice,
    bidHistory: item.bidHistory ?? [],
    status: item.status,
  });

  // Show 4 most recent bids
  const recentBids = bidHistory.slice(0, 4);

  const ownerLocation = [owner?.city, owner?.country?.label].filter(Boolean).join(", ");

  return (
    <div className="w-full space-y-4">
      {/* Status + badges */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge
            className={`border font-semibold text-xs rounded-full px-3 py-1 ${STATUS_STYLES[status] ?? STATUS_STYLES.active}`}
          >
            {STATUS_LABELS[status] ?? status.toUpperCase()}
          </Badge>
          {item.condition && (
            <Badge variant="outline" className="text-xs rounded-full px-3 py-1">
              {item.condition}
            </Badge>
          )}
          {item.category && (
            <Badge variant="secondary" className="text-xs rounded-full px-3 py-1">
              {item.category}
            </Badge>
          )}
        </div>
        <h1 className="text-2xl font-bold text-foreground leading-tight">{item.title}</h1>
      </div>

      {/* Bid card */}
      <AuctionBidCard item={item} />

      {/* Owner card */}
      <Card className="rounded-2xl shadow-sm border-0 py-0">
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="h-11 w-11 shrink-0">
              <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                {owner ? getInitials(owner.displayName) : "?"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-foreground truncate">
                {owner?.displayName ?? "Membre Qwicko"}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                {ownerLocation && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {ownerLocation}
                  </p>
                )}
                {owner?.memberSince && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <CalendarDays className="h-3 w-3 shrink-0" />
                    Membre depuis {memberSinceYear(owner.memberSince)}
                  </p>
                )}
              </div>
            </div>
          </div>
          <a
            href={owner ? `/profile/${owner.id}` : "#"}
            className="text-xs font-bold text-primary hover:underline shrink-0 hidden sm:inline"
          >
            VOIR PROFIL
          </a>
        </CardContent>
      </Card>

      {/* Delivery + location */}
      <Card className="rounded-2xl shadow-sm border-0 py-0">
        <CardContent className="p-4 flex items-center">
          <div className="flex-1 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
              <Truck className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Livraison
              </p>
              <p className="text-sm font-semibold text-foreground">
                {item.deliveryOptions?.shipByMail && item.deliveryOptions?.pickupOnSite
                  ? "Envoi & retrait"
                  : item.deliveryOptions?.shipByMail
                    ? "Envoi postal"
                    : item.deliveryOptions?.pickupOnSite
                      ? "Retrait sur place"
                      : "Non précisé"}
              </p>
            </div>
          </div>
          {(item.city || item.postalCode) && (
            <>
              <Separator orientation="vertical" className="h-10 mx-4" />
              <div className="flex-1 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                    Localisation
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {[item.city, item.postalCode].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Live bid feed */}
      <Card className="rounded-2xl shadow-sm border-0 py-0">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${status === "active" ? "bg-green-500 animate-pulse" : "bg-muted-foreground"}`}
              />
              <span className="text-xs font-bold tracking-widest text-foreground uppercase">
                Enchères en direct
              </span>
              {newBidFlash && (
                <span className="text-[10px] font-bold text-green-600 animate-in fade-in duration-300">
                  +1 nouvelle
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              {bidHistory.length} enchère{bidHistory.length !== 1 ? "s" : ""}
            </span>
          </div>
          <Separator />

          {recentBids.length === 0 ? (
            <div className="flex flex-col items-center py-6 gap-2 text-center">
              <Package className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Aucune enchère pour l&apos;instant.</p>
              <p className="text-xs text-muted-foreground/70">Soyez le premier à enchérir !</p>
            </div>
          ) : (
            <div className="space-y-1">
              {recentBids.map((bid, i) => (
                <div
                  key={`${bid.userId}-${bid.placedAt}`}
                  className={`flex items-center gap-3 py-2.5 px-2 rounded-xl transition-all duration-500 ${
                    i === 0 && newBidFlash ? "bg-green-500/10 scale-[1.01]" : "hover:bg-muted/50"
                  }`}
                >
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className="bg-muted text-muted-foreground text-xs font-semibold">
                      {bid.userId.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {maskBidder(bid.userId)}
                    </p>
                    {i === 0 && <p className="text-xs text-green-600 font-medium">En tête</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold ${i === 0 ? "text-primary" : "text-foreground"}`}
                    >
                      CHF {bid.amount.toLocaleString("fr-CH")}
                    </p>
                    <p className="text-xs text-muted-foreground">{timeAgo(bid.placedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductInformations;
