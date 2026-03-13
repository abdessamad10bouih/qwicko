"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Trophy,
  Timer,
  X,
} from "lucide-react";
import { useCountdown } from "@/hooks/useCountdown";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────
type BidStatus = "winning" | "outbid" | "won" | "lost" | "expired";

interface AuctionRow {
  _id:              string;
  title:            string;
  category:         string | null;
  imageUrl:         string | null;
  currentPrice:     number;
  myBestBid:        number;
  status:           BidStatus;
  itemStatus:       string;
  expirationDate:   string;
  lastStatusUpdate: string;
}

// ── Status badge ──────────────────────────────────────────────
const STATUS_META: Record<BidStatus, { label: string; className: string }> = {
  winning: { label: "En tête",    className: "bg-green-500/15 text-green-600 border border-green-500/30"  },
  outbid:  { label: "Surenchéri", className: "bg-red-500/15 text-red-600 border border-red-500/30"        },
  won:     { label: "Remporté",   className: "bg-amber-500/15 text-amber-600 border border-amber-500/30"  },
  lost:    { label: "Perdu",      className: "bg-muted text-muted-foreground border border-border"         },
  expired: { label: "Expiré",     className: "bg-muted text-muted-foreground border border-border"         },
};

function StatusBadge({ status }: { status: BidStatus }) {
  const { label, className } = STATUS_META[status];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", className)}>
      {label}
    </span>
  );
}

// ── Countdown cell ────────────────────────────────────────────
function CountdownCell({ expirationDate, status }: { expirationDate: string; status: BidStatus }) {
  const { formatted } = useCountdown(expirationDate);
  if (status === "won" || status === "lost" || status === "expired") {
    return <span className="text-muted-foreground">—</span>;
  }
  return <span className="font-mono text-sm font-semibold text-foreground">{formatted}</span>;
}

// ── Table ─────────────────────────────────────────────────────
const PER_PAGE = 5;

function AuctionTable({ rows, emptyLabel }: { rows: AuctionRow[]; emptyLabel: string }) {
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [rows.length]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const paged      = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-4xl mb-3">📭</span>
        <p className="text-lg font-semibold text-foreground">{emptyLabel}</p>
        <p className="text-sm text-muted-foreground mt-1">Les enchères apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[700px]">
        <thead>
          <tr className="border-b border-border">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Article</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Enchère actuelle</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ma mise</th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Statut</th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Temps restant</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {paged.map(row => (
            <tr key={row._id} className="group transition-colors hover:bg-muted/50">

              {/* Item */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    {row.imageUrl ? (
                      <img src={row.imageUrl} alt={row.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-lg">🏷️</div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground max-w-[220px]">{row.title}</p>
                    {row.category && (
                      <p className="text-xs text-muted-foreground mt-0.5">{row.category}</p>
                    )}
                  </div>
                  {/* External link — visible on row hover */}
                  <Link href={`/auctions/${row._id}`}
                    className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground shrink-0">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </td>

              {/* Current price */}
              <td className="px-4 py-3 text-right">
                <span className="text-sm font-semibold text-foreground">
                  CHF {row.currentPrice.toLocaleString("fr-CH")}
                </span>
              </td>

              {/* My best bid */}
              <td className="px-4 py-3 text-right">
                <span className={cn(
                  "text-sm font-medium",
                  row.status === "winning" || row.status === "won"
                    ? "text-green-600"
                    : "text-muted-foreground"
                )}>
                  CHF {row.myBestBid.toLocaleString("fr-CH")}
                </span>
              </td>

              {/* Status */}
              <td className="px-4 py-3 text-center">
                <StatusBadge status={row.status} />
              </td>

              {/* Countdown / action */}
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                  <CountdownCell expirationDate={row.expirationDate} status={row.status} />
                  {row.status === "outbid" && (
                    <Link href={`/auctions/${row._id}`}>
                      <Button size="sm" variant="outline" className="h-7 text-xs">
                        Enchérir
                      </Button>
                    </Link>
                  )}
                  {row.status === "won" && (
                    <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <span className="text-xs text-muted-foreground">
            {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, rows.length)} sur {rows.length}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7"
              onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={cn(
                  "h-7 w-7 rounded-lg text-xs font-semibold transition-colors",
                  p === page
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}>
                {p}
              </button>
            ))}
            <Button variant="ghost" size="icon" className="h-7 w-7"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────
export default function AuctionHistory() {
  const [rows,      setRows]      = useState<AuctionRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auction-history")
      .then(r => r.json())
      .then(d => setRows(d.rows ?? []))
      .catch(e => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  const active    = rows.filter(r => r.status === "winning" || r.status === "outbid");
  const finalised = rows.filter(r => r.status === "won" || r.status === "lost" || r.status === "expired");
  const won       = rows.filter(r => r.status === "won");

  function Count({ n }: { n: number }) {
    if (n === 0) return null;
    return (
      <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/10 px-1.5 text-[10px] font-bold text-primary">
        {n}
      </span>
    );
  }

  return (
    <Card className="w-full border-border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg font-bold text-foreground">Historique des enchères</CardTitle>
        <Link href="/auctions">
          <Button variant="outline" size="sm">Voir les enchères</Button>
        </Link>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Chargement…
          </div>
        ) : error ? (
          <div className="flex items-center justify-center gap-2 py-16 text-destructive">
            <X className="h-4 w-4" /> {error}
          </div>
        ) : (
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="mx-4 mb-2 h-9 bg-muted/50">
              {(["active", "finalised", "won"] as const).map(tab => (
                <TabsTrigger key={tab} value={tab}
                  className="text-xs data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  {tab === "active" && (
                    <span className="flex items-center gap-1.5">
                      <Timer className="h-3.5 w-3.5" />
                      Actives <Count n={active.length} />
                    </span>
                  )}
                  {tab === "finalised" && (
                    <span className="flex items-center gap-1.5">
                      Finalisées <Count n={finalised.length} />
                    </span>
                  )}
                  {tab === "won" && (
                    <span className="flex items-center gap-1.5">
                      <Trophy className="h-3.5 w-3.5" />
                      Remportées <Count n={won.length} />
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="active"    className="mt-0">
              <AuctionTable rows={active}    emptyLabel="Aucune enchère active" />
            </TabsContent>
            <TabsContent value="finalised"  className="mt-0">
              <AuctionTable rows={finalised} emptyLabel="Aucune enchère finalisée" />
            </TabsContent>
            <TabsContent value="won"        className="mt-0">
              <AuctionTable rows={won}       emptyLabel="Aucune enchère remportée" />
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}