"use client";

import { useEffect, useState } from "react";
import EndingSoonCard from "@/components/cards/EndingSoonCard";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { ArrowRight, Timer } from "lucide-react";
import Link from "next/link";
import { ProductInterface } from "@/types";

export default function EndingSoon() {
  const [items, setItems] = useState<ProductInterface[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/items?status=active&limit=10&sort=expirationDate&order=asc")
      .then(r => r.json())
      .then(d => setItems(d.items ?? []))
      .catch(e => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section className="w-full py-16 md:py-24 px-4 md:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Timer className="h-4 w-4 text-destructive" />
              <span className="text-destructive text-xs font-bold uppercase tracking-[0.2em]">
                Dernière chance
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight">
              Se termine bientôt
            </h2>
          </div>
          <Link href="/auctions?sort=expirationDate&order=asc"
            className="hidden md:flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group">
            Voir tout
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Loading skeletons */}
        {isLoading && (
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="min-w-[220px] h-80 rounded-2xl bg-muted animate-pulse" style={{ animationDelay: `${i * 80}ms` }} />
            ))}
          </div>
        )}

        {error && <p className="text-center text-muted-foreground py-12 text-sm">{error}</p>}

        {!isLoading && items.length === 0 && !error && (
          <p className="text-center text-muted-foreground py-12 text-sm">
            Aucun article ne se termine bientôt.
          </p>
        )}

        {!isLoading && items.length > 0 && (
          <Carousel opts={{ align: "start", loop: true }}>
            <CarouselContent className="-ml-3">
              {items.map(item => (
                <CarouselItem key={item._id} className="pl-3 basis-[85%] sm:basis-[45%] md:basis-[30%] lg:basis-[22%]">
                  <EndingSoonCard {...item} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        )}

        <div className="mt-6 flex justify-center md:hidden">
          <Link href="/auctions" className="flex items-center gap-2 text-sm font-semibold text-primary">
            Voir toutes les enchères <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}