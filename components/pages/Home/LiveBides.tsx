"use client";

import { useEffect, useState } from "react";
import LiveBidesCard from "@/components/cards/LiveBidesCard";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductInterface } from "@/types";

export default function LiveBides() {
  const [items, setItems] = useState<ProductInterface[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/items?status=active&limit=8&sort=createdAt&order=desc")
      .then(r => r.json())
      .then(d => setItems(d.items ?? []))
      .catch(e => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section className="w-full py-16 md:py-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-500 text-xs font-bold uppercase tracking-[0.2em]">En direct</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight">
              Enchères en cours
            </h2>
          </div>
          <Link href="/auctions" className="hidden md:flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group">
            Voir tout
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {error && <p className="text-center text-muted-foreground py-12 text-sm">{error}</p>}

        {!isLoading && items.length === 0 && !error && (
          <p className="text-center text-muted-foreground py-12 text-sm">Aucun article en cours.</p>
        )}

        {/* Desktop grid */}
        {!isLoading && items.length > 0 && (
          <>
            <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4">
              {items.slice(0, 4).map(item => <LiveBidesCard key={item._id} {...item} />)}
            </div>

            {/* Mobile carousel */}
            <div className="md:hidden">
              <Carousel opts={{ align: "start" }}>
                <CarouselContent>
                  {items.map(item => (
                    <CarouselItem key={item._id} className="basis-[85%]">
                      <LiveBidesCard {...item} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>

            {/* Mobile see all */}
            <div className="mt-6 flex justify-center md:hidden">
              <Link href="/auctions" className="flex items-center gap-2 text-sm font-semibold text-primary">
                Voir toutes les enchères <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}