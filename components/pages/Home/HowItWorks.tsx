import { Gavel, Trophy, Handshake } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Gavel,
    title: "Placez votre enchère",
    description: "Parcourez les enchères en direct et placez votre offre. Regardez le prix évoluer en temps réel.",
  },
  {
    number: "02",
    icon: Trophy,
    title: "Remportez l'enchère",
    description: "Soyez le plus offrant quand le chrono atteint zéro. La montée d'adrénaline est offerte.",
  },
  {
    number: "03",
    icon: Handshake,
    title: "Contact direct",
    description: "Le gagnant reçoit instantanément les coordonnées du vendeur. Organisez paiement et livraison directement.",
  },
];

export default function HowItWorks() {
  return (
    <section className="w-full py-20 md:py-28 px-4 md:px-8 flex items-center justify-center lg:inline-block text-center lg:text-start">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="max-w-xl mb-16">
          <p className="text-muted-foreground text-xs font-bold uppercase tracking-[0.2em] mb-3">Simple & transparent</p>
          <h2 className="text-3xl md:text-5xl font-black text-foreground tracking-tight leading-tight">
            Comment fonctionne<br />
            <span className="text-amber-500">Qwicko</span>
          </h2>
          <p className="text-muted-foreground mt-4 text-sm md:text-base leading-relaxed max-w-sm">
            Pas d&apos;intermédiaires, pas de frais cachés. Enchérissez, gagnez et traitez directement avec le vendeur.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-0 relative">

          <div className="hidden md:block absolute top-12 left-[16.5%] right-[16.5%] h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          {steps.map((step, i) => (
            <div key={step.number} className="relative flex flex-col items-center md:items-center md:text-center p-6 md:p-8 group">
              <span className="absolute top-4 left-11 md:left-1/2 md:-translate-x-1/2 text-8xl font-black text-foreground/5 select-none leading-none">
                {step.number}
              </span>

              <div className="relative z-10 w-16 h-16 rounded-2xl bg-background border-2 border-border group-hover:border-amber-400 transition-colors duration-300 flex items-center justify-center mb-6 shadow-sm">
                <step.icon className="w-7 h-7 text-foreground group-hover:text-amber-500 transition-colors duration-300" />
              </div>

              <h3 className="text-lg font-black text-foreground mb-2 relative z-10">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-[240px] relative z-10">{step.description}</p>

              {i < steps.length - 1 && (
                <div className="md:hidden w-px h-8 bg-border mx-auto mt-6" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}