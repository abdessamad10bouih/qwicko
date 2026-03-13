import { ShieldCheck, Zap, Users, Award } from "lucide-react";

const items = [
  { icon: Users,       value: "12 400+",  label: "Membres actifs"         },
  { icon: Zap,         value: "< 4s",     label: "Mises à jour en direct" },
  { icon: ShieldCheck, value: "100%",     label: "Paiements sécurisés"    },
  { icon: Award,       value: "CHF 2M+",  label: "Transactions réalisées" },
];

export default function TrustBar() {
  return (
    <div className="w-full border-y border-border bg-muted/20 py-6 px-4 md:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-border">
        {items.map(item => (
          <div key={item.label} className="flex items-center gap-3 md:justify-center md:px-8">
            <div className="h-9 w-9 rounded-xl bg-amber-400/10 flex items-center justify-center shrink-0">
              <item.icon className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <p className="text-xl font-black text-foreground tabular-nums leading-tight">{item.value}</p>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}