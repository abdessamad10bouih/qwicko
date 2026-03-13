"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search, RefreshCw, ChevronLeft, ChevronRight,
  MoreHorizontal, Trash2, XCircle, CheckCircle,
  ExternalLink, Loader2, Gavel, Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useCountdown } from "@/hooks/useCountdown";

// ── Types ──────────────────────────────────────────────────────
interface AuctionItem {
  _id:           string;
  title:         string;
  category:      string | null;
  condition:     string | null;
  imageUrl:      string | null;
  status:        string;
  currentPrice:  number;
  startingPrice: number;
  bidCount:      number;
  expirationDate: string;
  createdAt:     string;
  city:          string | null;
  seller: { id: string; name: string; email: string; avatar: string | null } | null;
}

// ── Status pill ────────────────────────────────────────────────
const STATUS_STYLE: Record<string, string> = {
  active:  "bg-green-500/10 text-green-600 border border-green-500/20",
  sold:    "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  expired: "bg-muted text-muted-foreground border border-border",
  draft:   "bg-yellow-500/10 text-yellow-600 border border-yellow-500/20",
};
const STATUS_LABEL: Record<string, string> = {
  active: "Actif", sold: "Vendu", expired: "Expiré", draft: "Brouillon",
};

function StatusPill({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold", STATUS_STYLE[status] ?? STATUS_STYLE.expired)}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

// ── Countdown (only for active) ────────────────────────────────
function TimeLeft({ expirationDate, status }: { expirationDate: string; status: string }) {
  const { formatted } = useCountdown(expirationDate);
  if (status !== "active") return <span className="text-xs text-muted-foreground">—</span>;
  return <span className="text-xs font-mono font-semibold text-foreground">{formatted}</span>;
}

// ── Row action menu ────────────────────────────────────────────
function RowActions({ item, onDelete, onStatusChange }: {
  item:           AuctionItem;
  onDelete:       (id: string) => Promise<void>;
  onStatusChange: (id: string, status: string) => Promise<void>;
}) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  async function run(fn: () => Promise<void>) {
    setLoading(true);
    try { await fn(); } finally { setLoading(false); setOpen(false); }
  }

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} disabled={loading}
        className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-30">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-50 w-52 rounded-xl border border-border bg-popover shadow-xl overflow-hidden">
          <Link href={`/auctions/${item._id}`} target="_blank"
            className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors">
            <ExternalLink className="h-4 w-4" /> Voir l&apos;enchère
          </Link>
          {item.status === "active" && (
            <button onClick={() => run(() => onStatusChange(item._id, "expired"))}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-orange-500 hover:bg-muted transition-colors">
              <XCircle className="h-4 w-4" /> Forcer l&apos;expiration
            </button>
          )}
          {item.status === "expired" && (
            <button onClick={() => run(() => onStatusChange(item._id, "active"))}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-green-500 hover:bg-muted transition-colors">
              <CheckCircle className="h-4 w-4" /> Réactiver
            </button>
          )}
          <div className="h-px bg-border mx-2 my-1" />
          <button onClick={() => {
            if (!confirm(`Supprimer définitivement « ${item.title} » ?`)) return Promise.resolve();
            return run(() => onDelete(item._id));
          }}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-destructive hover:bg-muted transition-colors">
            <Trash2 className="h-4 w-4" /> Supprimer
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────
const STATUSES = ["all", "active", "sold", "expired"] as const;
const SORTS    = [
  { value: "createdAt",      label: "Plus récents"  },
  { value: "currentPrice",   label: "Prix élevé"    },
  { value: "expirationDate", label: "Expire bientôt"},
] as const;
const PER_PAGE = 20;

export default function AdminAuctionsPage() {
  const [items,      setItems]      = useState<AuctionItem[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search,     setSearch]     = useState("");
  const [status,     setStatus]     = useState<string>("all");
  const [sort,       setSort]       = useState("createdAt");
  const [isLoading,  setIsLoading]  = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(null);

  const fetch_ = useCallback(async (page = 1) => {
    setIsLoading(true); setError(null);
    try {
      const p = new URLSearchParams({ page: String(page), limit: String(PER_PAGE), search, status, sort });
      const res  = await fetch(`/api/admin/auctions?${p}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems(data.items);
      setPagination(data.pagination);
    } catch (e: any) { setError(e.message); }
    finally { setIsLoading(false); }
  }, [search, status, sort]);

  useEffect(() => { fetch_(1); }, [fetch_]);

  const handleSearch = (v: string) => {
    setSearch(v);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetch_(1), 400);
  };

  async function handleDelete(id: string) {
    await fetch(`/api/admin/auctions/${id}`, { method: "DELETE" });
    setItems(prev => prev.filter(i => i._id !== id));
    setPagination(prev => ({ ...prev, total: prev.total - 1 }));
  }

  async function handleStatusChange(id: string, newStatus: string) {
    await fetch(`/api/admin/auctions/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, active: newStatus === "active" }),
    });
    setItems(prev => prev.map(i => i._id === id ? { ...i, status: newStatus } : i));
  }

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Gavel className="h-5 w-5 text-purple-500" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">Enchères</h1>
            <p className="text-sm text-muted-foreground">
              {pagination.total} article{pagination.total !== 1 ? "s" : ""} au total
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input value={search} onChange={e => handleSearch(e.target.value)}
            placeholder="Rechercher un article…" className="pl-9 h-9" />
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={cn("px-3 py-1 rounded-md text-xs font-semibold transition-colors",
                status === s ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {STATUS_LABEL[s] ?? "Tous"}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground">
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>

        <button onClick={() => fetch_(pagination.page)}
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
        </button>
      </div>

      {error && <p className="text-sm text-destructive bg-destructive/10 px-4 py-2.5 rounded-xl">{error}</p>}

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Article", "Vendeur", "Prix actuel", "Enchères", "Statut", "Expire dans", "Créé", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-muted-foreground first:text-left last:text-center">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3"><div className="flex gap-3"><div className="h-10 w-10 bg-muted rounded-lg" /><div className="space-y-1.5"><div className="h-3 w-36 bg-muted rounded" /><div className="h-2.5 w-20 bg-muted rounded" /></div></div></td>
                    <td className="px-4 py-3"><div className="h-3 w-24 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-16 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-8 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-5 w-16 bg-muted rounded-full" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-20 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-3 w-20 bg-muted rounded" /></td>
                    <td className="px-4 py-3"><div className="h-7 w-7 bg-muted rounded-lg mx-auto" /></td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-16 text-center">
                  <Gavel className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Aucun article trouvé</p>
                </td></tr>
              ) : items.map(item => (
                <tr key={item._id} className="group hover:bg-muted/30 transition-colors">
                  {/* Item */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 rounded-lg overflow-hidden bg-muted border border-border">
                        {item.imageUrl
                          ? <Image src={item.imageUrl} alt={item.title} width={40} height={40} className="object-cover w-full h-full" />
                          : <div className="flex h-full w-full items-center justify-center text-base">🏷️</div>}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate max-w-[200px]">{item.title}</p>
                        {item.category && <p className="text-[11px] text-muted-foreground">{item.category}</p>}
                      </div>
                    </div>
                  </td>
                  {/* Seller */}
                  <td className="px-4 py-3">
                    {item.seller ? (
                      <div>
                        <p className="text-xs font-semibold text-foreground">{item.seller.name}</p>
                        <p className="text-[11px] text-muted-foreground">{item.seller.email}</p>
                      </div>
                    ) : <span className="text-xs text-muted-foreground">—</span>}
                  </td>
                  {/* Price */}
                  <td className="px-4 py-3">
                    <p className="text-sm font-bold text-foreground">CHF {item.currentPrice.toLocaleString("fr-CH")}</p>
                    {item.currentPrice !== item.startingPrice && (
                      <p className="text-[11px] text-muted-foreground">Départ: CHF {item.startingPrice.toLocaleString("fr-CH")}</p>
                    )}
                  </td>
                  {/* Bids */}
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-foreground">{item.bidCount}</span>
                  </td>
                  {/* Status */}
                  <td className="px-4 py-3"><StatusPill status={item.status} /></td>
                  {/* Time left */}
                  <td className="px-4 py-3"><TimeLeft expirationDate={item.expirationDate} status={item.status} /></td>
                  {/* Created */}
                  <td className="px-4 py-3">
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true, locale: fr })}
                    </span>
                  </td>
                  {/* Actions */}
                  <td className="px-4 py-3 text-center">
                    <RowActions item={item} onDelete={handleDelete} onStatusChange={handleStatusChange} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 bg-muted/10">
            <p className="text-xs text-muted-foreground">
              {(pagination.page - 1) * PER_PAGE + 1}–{Math.min(pagination.page * PER_PAGE, pagination.total)} sur {pagination.total}
            </p>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => fetch_(pagination.page - 1)} disabled={pagination.page === 1}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(pagination.page - 2, pagination.totalPages - 4));
                return start + i;
              }).map(p => (
                <button key={p} onClick={() => fetch_(p)}
                  className={cn("h-7 w-7 rounded-lg text-xs font-semibold transition-colors",
                    p === pagination.page ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}>
                  {p}
                </button>
              ))}
              <Button variant="ghost" size="icon" className="h-7 w-7"
                onClick={() => fetch_(pagination.page + 1)} disabled={pagination.page === pagination.totalPages}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}