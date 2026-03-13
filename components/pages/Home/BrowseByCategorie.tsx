"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MdWatch } from "react-icons/md";
import { IoIosColorPalette } from "react-icons/io";
import { FaBook, FaCamera, FaCar, FaCouch } from "react-icons/fa6";
import {
  GiEmerald, GiWineBottle, GiGuitar, GiPocketWatch,
  GiStoneStack, GiPaintBrush, GiPorcelainVase, GiDeskLamp, GiCeremonialMask,
} from "react-icons/gi";
import { RiArmchairFill } from "react-icons/ri";
import { PiRugDuotone } from "react-icons/pi";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";

const CATEGORY_META = [
  { title: "Montres", icon: MdWatch, key: "Montres" },
  { title: "Art", icon: IoIosColorPalette, key: "Art" },
  { title: "Meubles", icon: FaCouch, key: "Meubles" },
  { title: "Bijoux", icon: GiEmerald, key: "Bijoux" },
  { title: "Voitures", icon: FaCar, key: "Voitures" },
  { title: "Livres", icon: FaBook, key: "Livres" },
  { title: "Vins", icon: GiWineBottle, key: "Vins & Spiritueux" },
  { title: "Instruments", icon: GiGuitar, key: "Instruments de musique" },
  { title: "Montres poche", icon: GiPocketWatch, key: "Montres de poche" },
  { title: "Sculptures", icon: GiStoneStack, key: "Sculptures" },
  { title: "Céramiques", icon: GiPorcelainVase, key: "Céramiques" },
  { title: "Photos", icon: FaCamera, key: "Photographies" },
  { title: "Dessins", icon: GiPaintBrush, key: "Dessins" },
  { title: "Mobilier", icon: RiArmchairFill, key: "Mobilier design" },
  { title: "Lampes", icon: GiDeskLamp, key: "Lampes" },
  { title: "Tapis", icon: PiRugDuotone, key: "Tapis" },
  { title: "Masques", icon: GiCeremonialMask, key: "Arts précolombiens" },
];

const FEATURED = [
  {
    title: "Montres de Luxe",
    key: "Montres",
    href: "/auctions?category=Montres",
    image: "https://barringtonwatchwinders.com/cdn/shop/articles/Rolex_Prices_Falling.jpg?v=1721762101",
    tall: true,
  },
  {
    title: "Électronique",
    key: "Électronique",
    href: "/auctions?category=Electronique",
    image: "https://c4.wallpaperflare.com/wallpaper/651/727/590/gaming-setup-steelseries-keyboards-headphones-mouse-pad-hd-wallpaper-preview.jpg",
    tall: false,
  },
  {
    title: "Art & Sculptures",
    key: "Art",
    href: "/auctions?category=Art",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&auto=format&fit=crop",
    tall: false,
  },
];

export default function BrowseByCategorie() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/api/home/stats")
      .then(r => r.json())
      .then(d => setCounts(d.countMap ?? {}))
      .catch(() => { });
  }, []);

  const getCount = (key: string) => counts[key] ?? null;

  return (
    <section className="w-full py-16 md:py-24 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-10">

        <div className="flex items-end justify-between">
          <div>
            <p className="text-muted-foreground text-xs font-bold uppercase tracking-[0.2em] mb-2">Parcourir</p>
            <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight">Par catégorie</h2>
          </div>
          <Link href="/auctions"
            className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group">
            Voir tout
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3" style={{ gridTemplateRows: "1fr " }}>
          <Link
            href={FEATURED[0].href}
            className="group relative overflow-hidden rounded-2xl row-span-2 lg:row-span-1 min-h-[280px] md:min-h-[420px]"
          >
            <img src={FEATURED[0].image} alt={FEATURED[0].title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 p-5 md:p-6">
              <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">
                {getCount(FEATURED[0].key) != null ? `${getCount(FEATURED[0].key)} articles` : ""}
              </p>
              <h3 className="text-white text-xl md:text-2xl font-black leading-tight">{FEATURED[0].title}</h3>
              <div className="flex items-center gap-1 mt-2 text-amber-400 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-y-1 group-hover:translate-y-0">
                Explorer <ArrowRight className="h-3 w-3" />
              </div>
            </div>
          </Link>

          {FEATURED.slice(1).map(f => (
            <Link key={f.title} href={f.href}
              className="group relative overflow-hidden rounded-2xl min-h-[135px] md:min-h-[200px]">
              <img src={f.image} alt={f.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4 md:p-5">
                <p className="text-white/50 text-[10px] uppercase tracking-widest mb-0.5">
                  {getCount(f.key) != null ? `${getCount(f.key)} articles` : ""}
                </p>
                <h3 className="text-white text-base md:text-lg font-black leading-tight">{f.title}</h3>
                <div className="flex items-center gap-1 mt-1.5 text-amber-400 text-xs font-bold opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-y-1 group-hover:translate-y-0">
                  Explorer <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="hidden md:flex flex-wrap justify-center gap-2">
          {CATEGORY_META.map(cat => {
            const count = getCount(cat.key);
            return (
              <Link
                key={cat.title}
                href={`/auctions?category=${encodeURIComponent(cat.key)}`}
                className="group flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl border border-border
                           hover:border-amber-400/50 hover:bg-amber-400/5 transition-all duration-200 min-w-[90px]"
              >
                <cat.icon size={22} className="text-muted-foreground group-hover:text-amber-500 transition-colors" />
                <span className="text-[11px] font-semibold text-center text-muted-foreground group-hover:text-foreground transition-colors">
                  {cat.title}
                </span>
                {count != null && (
                  <span className="text-[10px] text-muted-foreground/50 tabular-nums">{count}</span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="md:hidden">
          <Carousel opts={{ align: "start", dragFree: true }}>
            <CarouselContent className="-ml-2">
              {CATEGORY_META.map(cat => {
                const count = getCount(cat.key);
                return (
                  <CarouselItem key={cat.title} className="pl-2 basis-[28%] sm:basis-[20%]">
                    <Link
                      href={`/auctions?category=${encodeURIComponent(cat.key)}`}
                      className="group flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border hover:border-amber-400/50 transition-all"
                    >
                      <cat.icon size={20} className="text-muted-foreground" />
                      <span className="text-[10px] font-semibold text-center text-muted-foreground line-clamp-1">
                        {cat.title}
                      </span>
                      {count != null && (
                        <span className="text-[9px] text-muted-foreground/50">{count}</span>
                      )}
                    </Link>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
          </Carousel>
        </div>

      </div>
    </section>
  );
}