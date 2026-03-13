import Link from "next/link";
import { ArrowRight, Gavel } from "lucide-react";

const stats = [
  { value: "12 400+", label: "Enchérisseurs actifs" },
  { value: "CHF 2M+", label: "Transactions réalisées" },
  { value: "98%", label: "Satisfaction vendeurs" },
];

export default function CtaBanner() {
  return (
    <section className="w-full px-4 md:px-8 pb-20 md:pb-28">
      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-zinc-950 px-8 md:px-16 py-16 md:py-20">

          {/* Background texture */}
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 50%, #f59e0b33 0%, transparent 60%),
                                radial-gradient(circle at 80% 20%, #f59e0b22 0%, transparent 50%)`,
            }}
          />

          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
            }}
          />

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-end justify-between gap-10">

            {/* Left text */}
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-400/20 rounded-full px-4 py-1.5 mb-6">
                <Gavel className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">Rejoignez Qwicko</span>
              </div>

              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight mb-5">
                Prêt à ressentir<br />
                <span className="text-amber-400">l&apos;adrénaline ?</span>
              </h2>

              <p className="text-white/50 text-sm md:text-base leading-relaxed mb-8 max-w-md">
                Rejoignez des milliers d&apos;enchérisseurs et vendeurs sur la plateforme d&apos;enchères la plus excitante au monde.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/signup"
                  className="inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-black font-black text-sm uppercase tracking-widest px-8 py-4 rounded-full transition-all duration-200 group">
                  Créer un compte gratuit
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link href="/auctions"
                  className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-sm px-8 py-4 rounded-full transition-all duration-200">
                  Explorer les enchères
                </Link>
              </div>
            </div>

            {/* Right stats */}
            <div className="flex flex-row md:flex-col gap-6 md:gap-4 shrink-0">
              {stats.map(stat => (
                <div key={stat.label} className="text-center md:text-right">
                  <p className="text-3xl md:text-4xl font-black text-white tabular-nums">{stat.value}</p>
                  <p className="text-white/40 text-xs uppercase tracking-wider mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}