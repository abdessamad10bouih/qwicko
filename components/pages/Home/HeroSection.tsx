"use client";

import { useEffect, useState } from "react";
import { MdGavel } from "react-icons/md";
import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { useCountdown, getColor } from "@/hooks/useCountdown";

const auctionItems = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=1600&auto=format&fit=crop",
    tag: "Horlogerie",
    title: "Rolex Submariner\nVintage 1680",
    description: "Montre de plongée légendaire de 1978, en parfait état avec boîte d'origine",
    expirationDate: new Date(
      Date.now() + 12 * 3600 * 1000 + 5 * 60 * 1000 + 55 * 1000
    ).toISOString(),
    latestBid: 12400,
    bids: 34,
    currency: "CHF",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1600&auto=format&fit=crop",
    tag: "Art",
    title: "Esquisse Picasso\nTête de taureau",
    description:
      "Dessin original au fusain signé, provenant de la collection personnelle de l'artiste",
    expirationDate: new Date(
      Date.now() + 3 * 3600 * 1000 + 15 * 60 * 1000 + 22 * 1000
    ).toISOString(),
    latestBid: 28500,
    bids: 67,
    currency: "CHF",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1600&auto=format&fit=crop",
    tag: "Automobile",
    title: "Ferrari 308 GTS\n1983",
    description: "Superbe exemplaire rouge, intérieur cuir noir, seulement 45 000 km",
    expirationDate: new Date(
      Date.now() + 5 * 3600 * 1000 + 2 * 60 * 1000 + 45 * 1000
    ).toISOString(),
    latestBid: 78500,
    bids: 112,
    currency: "CHF",
  },
];

function HeroSlide({ item, active }: { item: (typeof auctionItems)[0]; active: boolean }) {
  const { formatted, percentage } = useCountdown(item.expirationDate);
  const barColor = getColor(percentage);

  return (
    <div
      className={`absolute inset-0 transition-all duration-1000 ${active ? "opacity-100 scale-100" : "opacity-0 scale-105 pointer-events-none"}`}
    >
      <img
        src={item.image}
        alt={item.title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

      <div className="relative h-full flex items-end md:items-center">
        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 pb-20 md:pb-0">
          <div
            className={`max-w-xl transition-all duration-700 delay-200 ${active ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}
          >
            <div className="flex items-center gap-2 mb-5">
              <span className="h-px w-8 bg-amber-400" />
              <span className="text-amber-400 text-xs font-bold uppercase tracking-[0.25em]">
                {item.tag}
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-none tracking-tight mb-5 whitespace-pre-line">
              {item.title}
            </h1>
            <p className="text-white/50 text-sm md:text-base mb-8 max-w-sm leading-relaxed">
              {item.description}
            </p>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 mb-7 max-w-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/40 text-[11px] uppercase tracking-widest">
                  Enchère actuelle
                </span>
                <div className="flex items-center gap-1 text-xs">
                  <Clock className="h-3 w-3 text-white/40" />
                  <span
                    className={
                      percentage > 80
                        ? "text-red-400"
                        : percentage > 60
                          ? "text-amber-400"
                          : "text-emerald-400"
                    }
                  >
                    {formatted}
                  </span>
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-white/30 text-base">{item.currency}</span>
                <span className="text-4xl font-black text-white tabular-nums">
                  {item.latestBid.toLocaleString("fr-CH")}
                </span>
                <span className="text-white/30 text-xs ml-auto">{item.bids} enchères</span>
              </div>
              <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>

            <Link
              href="/auctions"
              className="inline-flex items-center gap-3 bg-amber-400 hover:bg-amber-300 text-black font-black text-xs uppercase tracking-[0.2em] px-8 py-4 rounded-full transition-all duration-200 group hover:gap-5"
            >
              <MdGavel className="h-4 w-4" />
              Placer une enchère
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCurrent((p) => (p + 1) % auctionItems.length), 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-[88vh] overflow-hidden bg-black">
      {auctionItems.map((item, i) => (
        <HeroSlide key={item.id} item={item} active={i === current} />
      ))}
      <div className="absolute bottom-8 right-8 md:right-12 flex items-center gap-2 z-10">
        {auctionItems.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all duration-300 ${i === current ? "w-8 h-2 bg-amber-400" : "w-2 h-2 bg-white/30 hover:bg-white/50"}`}
          />
        ))}
      </div>
      <div className="absolute top-8 right-8 md:right-12 z-10 text-white/25 text-xs font-mono tabular-nums">
        {String(current + 1).padStart(2, "0")} / {String(auctionItems.length).padStart(2, "0")}
      </div>
    </div>
  );
}
