"use client";

import { useState } from "react";
import { Clock, TrendingUp, Pencil, Users, Trash2, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ProductInterface } from "@/types";
import { useCountdown } from "@/hooks/useCountdown";
import { AddauctionModal } from "@/components/modals/AddAuctionModal";
import Link from "next/link";

interface ProductCardProps {
  item: ProductInterface;
  onEditSuccess?: () => void;
  onDeleteSuccess?: () => void;
}

function ProductCard({ item, onEditSuccess, onDeleteSuccess }: ProductCardProps) {
  const { formatted, percentage, isExpired } = useCountdown(item.expirationDate);
  const isUrgent = percentage < 10 && !isExpired;
  const isSold   = item.status === "sold";
  
  const image    = item.imageUrls?.[0] ?? "/placeholder.png";
  const bidCount = item.bidHistory?.length ?? 0;
  const hasBids  = bidCount > 0;

  const [isDeleting, setIsDeleting]   = useState(false);
  const [isDeleted, setIsDeleted]     = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/items/${item._id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Erreur lors de la suppression.");
      setIsDeleted(true);
      setTimeout(() => onDeleteSuccess?.(), 350);
    } catch (err: any) {
      setDeleteError(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    
    <div className={""}>
    <Card className="group w-full py-0 overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-card gap-0">

      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Sold / expired overlay */}
        {(isSold || isExpired) && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-black/70 text-white text-sm font-bold px-3 py-1 rounded-full uppercase">
              {isSold ? "Vendu" : "Terminé"}
            </span>
          </div>
        )}

        {/* Countdown badge */}
        <div className="absolute top-3 right-3">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold backdrop-blur-md ${
            isExpired ? "bg-black/70 text-white"
            : isUrgent ? "bg-red-500/90 text-white"
            : "bg-black/50 text-white"
          }`}>
            <Clock className="w-3 h-3" />
            {formatted}
          </div>
        </div>

        {/* Edit + Delete — visible on hover */}
        <div className="absolute top-3 left-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <AddauctionModal
            editItem={item}
            onSuccess={onEditSuccess}
            trigger={
              <Button size="sm" variant="secondary" className="h-8 gap-1.5 shadow-md">
                <Pencil className="h-3.5 w-3.5" />
                Modifier
              </Button>
            }
          />

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="sm"
                variant="destructive"
                className="h-8 w-8 p-0 shadow-md"
                disabled={isDeleting}
              >
                {isDeleting
                  ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  : <Trash2 className="h-3.5 w-3.5" />
                }
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer cet article ?</AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div>
                    {hasBids ? (
                      <span className="text-destructive font-medium">
                        Impossible — des enchères ont déjà été placées sur cet article.
                      </span>
                    ) : (
                      <span>
                        <span className="font-medium text-foreground">{item.title}</span> sera
                        définitivement supprimé. Cette action est irréversible.
                      </span>
                    )}
                    {deleteError && (
                      <p className="mt-2 text-sm text-destructive">{deleteError}</p>
                    )}
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                {!hasBids && (
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isDeleting
                      ? <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Suppression...</>
                      : "Supprimer définitivement"
                    }
                  </AlertDialogAction>
                )}
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
          <div
            className={`h-full transition-all duration-1000 ${isUrgent ? "bg-red-500" : "bg-yellow-400"}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-base text-foreground leading-tight line-clamp-1">
            {item.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{item.description}</p>
        </div>

        <div className="flex items-center justify-between bg-background rounded-lg px-3 py-2.5">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              Enchère actuelle
            </p>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xs font-medium text-muted-foreground">CHF</span>
              <span className="text-xl font-bold text-foreground tabular-nums">
                {item.currentPrice?.toLocaleString("fr-CH") ?? item.startingPrice?.toLocaleString("fr-CH")}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 text-yellow-700 bg-yellow-100 px-2 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold">Live</span>
            </div>
            {bidCount > 0 && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Users className="w-3 h-3" />
                <span className="text-[10px]">{bidCount} enchère{bidCount > 1 ? "s" : ""}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
    </div>
  );
}

export default ProductCard;