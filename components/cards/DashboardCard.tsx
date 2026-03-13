import React from "react";
import { Card, CardContent } from "../ui/card";
import { LucideIcon } from "lucide-react";

interface DashboardCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon?: LucideIcon;
}

function DashboardCard({ label, value, subtitle, icon: Icon }: DashboardCardProps) {
  return (
    <Card className="overflow-hidden relative duration-150 shadow-sm hover:shadow-md group hover:border-primary/50 transition-all w-full">
      <CardContent className="p-6">
        <div className="w-full flex flex-col relative gap-3">
          <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full" /> {label}
          </h2>
          <p className="text-4xl font-bold text-card-foreground">{value}</p>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
          {Icon && (
            <Icon className="absolute -right-4 -top-4 text-primary/15 group-hover:text-primary duration-100" size={72} strokeWidth={1.5} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default DashboardCard;
