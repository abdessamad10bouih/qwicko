"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { MonthStat } from "@/types";

const chartConfig = {
  volume: {
    label: "Volume (CHF)",
    color: "hsl(var(--primary))",
  },
  count: {
    label: "Ventes",
    color: "hsl(var(--muted-foreground))",
  },
} satisfies ChartConfig;

export function RevenueChart({ months }: { months: MonthStat[] }) {
  const total = months.reduce((s, m) => s + m.volume, 0);

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-sm font-black uppercase tracking-widest text-muted-foreground">
          Volume mensuel
        </CardTitle>
        <CardDescription>
          12 derniers mois ·{" "}
          <span className="font-bold text-foreground">CHF {total.toLocaleString("fr-CH")}</span> au
          total
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[260px] w-full">
          <BarChart data={months} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={(v) => (v === 0 ? "0" : `${(v / 1000).toFixed(0)}k`)}
            />
            <ChartTooltip
              cursor={{ fill: "hsl(var(--muted))", radius: 6 }}
              content={
                <ChartTooltipContent
                  formatter={(value, name) =>
                    name === "volume"
                      ? [`CHF ${Number(value).toLocaleString("fr-CH")}`, "Volume"]
                      : [value, "Ventes"]
                  }
                />
              }
            />
            <Bar
              dataKey="volume"
              fill="hsl(var(--primary))"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
