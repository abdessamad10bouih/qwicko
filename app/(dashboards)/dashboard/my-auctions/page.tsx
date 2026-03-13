"use client";

import { useEffect, useState, useCallback } from "react";
import ProductCard from "@/components/cards/user dashboard/ProductCard";
import { AddauctionModal } from "@/components/modals/AddAuctionModal";
import { ProductInterface } from "@/types";
import { Package } from "lucide-react";

function Page() {
  const [items, setItems] = useState<ProductInterface[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/items/mine");
      if (!res.ok) throw new Error("Erreur lors du chargement de vos articles.");
      const data = await res.json();
      setItems(data.items);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item._id !== id));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="min-h-screen bg-background flex">
      <main className="flex-1">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Mes enchères</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading
                ? "Chargement..."
                : `${items.length} article${items.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          {/* onSuccess reloads the list after creating a new item */}
          <AddauctionModal onSuccess={load} />
        </header>

        {/* Loading skeletons */}
        {isLoading && (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {/* Error */}
        {error && <div className="p-8 text-center text-muted-foreground text-sm">{error}</div>}

        {/* Empty state */}
        {!isLoading && !error && items.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Aucun article pour l&apos;instant</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Créez votre première enchère pour commencer.
              </p>
            </div>
            <AddauctionModal onSuccess={load} />
          </div>
        )}

        {/* Grid */}
        {!isLoading && items.length > 0 && (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <ProductCard
                key={item._id}
                item={item}
                onEditSuccess={load}
                onDeleteSuccess={() => removeItem(item._id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Page;
