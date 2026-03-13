"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Dot } from "lucide-react";

const FALLBACK_FEED = [
  "Nouvelle vente : Collection Banksy",
  "Guerre d'enchères : Carte Michael Jordan rookie",
  "Fender Stratocaster 1968 — Offre à 22k CHF",
  "Patek Philippe — Prix de réserve atteint à 65k CHF",
  "Banksy 'Fille au ballon' — Enchère à 125k CHF",
  "Ferrari 308 GTS — 15 500 CHF",
];

export default function LiveEvents() {
  const barRef = useRef<HTMLDivElement>(null);
  const [feed, setFeed] = useState<string[]>(FALLBACK_FEED);

  // Fetch real bid activity
  useEffect(() => {
    fetch("/api/home/stats")
      .then(r => r.json())
      .then(d => { if (d.feed?.length) setFeed(d.feed); })
      .catch(() => { });

    // Refresh every 30s so ticker stays current
    const id = setInterval(() => {
      fetch("/api/home/stats")
        .then(r => r.json())
        .then(d => { if (d.feed?.length) setFeed(d.feed); })
        .catch(() => { });
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  // Run GSAP marquee whenever feed changes
  useEffect(() => {
    if (!barRef.current || feed.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.killTweensOf(".marquee-inner");
      gsap.to(".marquee-inner", {
        xPercent: -50,
        ease: "linear",
        duration: Math.max(30, feed.length * 5),
        repeat: -1,
      });
    }, barRef);
    return () => ctx.revert();
  }, [feed]);

  const doubled = [...feed, ...feed];

  return (
    <div ref={barRef} className="relative w-full h-9 flex items-center overflow-hidden bg-amber-400 z-20">
      {/* LIVE pill */}
      <div className="absolute left-0 z-10 flex items-center gap-1.5 bg-black text-amber-400 px-4 h-full text-[10px] font-black uppercase tracking-[0.2em] shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
        Live
      </div>

      <div className="flex w-max marquee-inner pl-24">
        {doubled.map((item, idx) => (
          <div key={idx} className="flex items-center shrink-0">
            <span className="px-6 text-[11px] font-bold uppercase tracking-widest text-black whitespace-nowrap">
              {item}
            </span>
            <Dot className="h-4 w-4 text-black/40 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}