"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Shield,
  ShieldOff,
  Trash2,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  RefreshCw,
  UserX,
  Crown,
  Users,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

// ── Types ──────────────────────────────────────────────────────
export interface AdminUser {
  _id: string;
  email: string;
  username: string | null;
  name: string | null;
  avatar: string | null;
  isAdmin: boolean;
  adminIsValidated: boolean;
  verified: boolean;
  city: string | null;
  country: string | null;
  createdAt: string;
  stats: {
    listed: number;
    active: number;
    sold: number;
    totalEarned: number;
    won: number;
    totalSpent: number;
  };
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface Props {
  /** max rows to show — pass undefined for full paginated table */
  maxRows?: number;
  /** show the search bar and filter tabs */
  showControls?: boolean;
  /** compact mode: fewer columns */
  compact?: boolean;
}

// ── Avatar ─────────────────────────────────────────────────────
function UserAvatar({ user }: { user: AdminUser }) {
  const initials = (user.name ?? user.username ?? user.email).slice(0, 2).toUpperCase();
  return (
    <div className="relative h-9 w-9 shrink-0 rounded-full overflow-hidden bg-muted border border-border">
      {user.avatar ? (
        <Image src={user.avatar} alt={initials} fill className="object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs font-bold text-muted-foreground">
          {initials}
        </div>
      )}
    </div>
  );
}

// ── Action menu ────────────────────────────────────────────────
function ActionMenu({
  user,
  onUpdate,
  onDelete,
  currentAdminId,
}: {
  user: AdminUser;
  onUpdate: (id: string, patch: Partial<AdminUser>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  currentAdminId: string;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isSelf = user._id === currentAdminId;

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  async function run(fn: () => Promise<void>) {
    setLoading(true);
    try {
      await fn();
    } finally {
      setLoading(false);
      setOpen(false);
    }
  }

  const actions = [
    {
      label: user.isAdmin ? "Retirer admin" : "Promouvoir admin",
      icon: user.isAdmin ? ShieldOff : Crown,
      color: user.isAdmin ? "text-orange-500" : "text-blue-500",
      onClick: () => run(() => onUpdate(user._id, { isAdmin: !user.isAdmin })),
    },
    {
      label: user.verified ? "Marquer non vérifié" : "Marquer vérifié",
      icon: user.verified ? XCircle : CheckCircle,
      color: user.verified ? "text-muted-foreground" : "text-green-500",
      onClick: () => run(() => onUpdate(user._id, { verified: !user.verified })),
    },
    { divider: true },
    {
      label: "Supprimer l'utilisateur",
      icon: Trash2,
      color: "text-destructive",
      onClick: () => {
        if (
          !confirm(`Supprimer ${user.email} et tous ses articles ? Cette action est irréversible.`)
        )
          return Promise.resolve();
        return run(() => onDelete(user._id));
      },
    },
  ] as const;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={isSelf || loading}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-30"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <MoreHorizontal className="h-4 w-4" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-8 z-50 w-52 rounded-xl border border-border bg-popover shadow-xl overflow-hidden">
          {actions.map((a, i) =>
            "divider" in a ? (
              <div key={i} className="h-px bg-border mx-2 my-1" />
            ) : (
              <button
                key={a.label}
                onClick={a.onClick}
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-muted",
                  a.color
                )}
              >
                <a.icon className="h-4 w-4 shrink-0" />
                {a.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

// ── Main table ─────────────────────────────────────────────────
export default function AdminUsersTable({ maxRows, showControls = true, compact = false }: Props) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: maxRows ?? 10,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "admin" | "unverified">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // We get the current admin id from the session — passed as a data attr on the page
  const [adminId, setAdminId] = useState("");

  useEffect(() => {
    // Read admin id from a meta tag set in the parent page
    const meta = document.querySelector<HTMLMetaElement>('meta[name="admin-id"]');
    if (meta) setAdminId(meta.content);
  }, []);

  const fetchUsers = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(maxRows ?? 20),
          search,
          filter,
        });
        const res = await fetch(`/api/admin/users?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setUsers(data.users);
        setPagination(data.pagination);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setIsLoading(false);
      }
    },
    [search, filter, maxRows]
  );

  useEffect(() => {
    fetchUsers(1);
  }, [fetchUsers]);

  // Debounced search
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();
  const handleSearch = (v: string) => {
    setSearch(v);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchUsers(1), 400);
  };

  async function handleUpdate(id: string, patch: Partial<AdminUser>) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, ...patch } : u)));
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json();
      throw new Error(d.error);
    }
    setUsers((prev) => prev.filter((u) => u._id !== id));
    setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
  }

  const FILTERS = [
    { key: "all", label: "Tous" },
    { key: "admin", label: "Admins" },
    { key: "unverified", label: "Non vérifiés" },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Controls */}
      {showControls && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Rechercher par nom, email…"
              className="pl-9 h-9"
            />
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-semibold transition-colors",
                  filter === f.key
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchUsers(pagination.page)}
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-sm text-destructive bg-destructive/10 px-4 py-2.5 rounded-xl">{error}</p>
      )}

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Utilisateur
                </th>
                {!compact && (
                  <th className="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    Statut
                  </th>
                )}
                <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Articles
                </th>
                {!compact && (
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    Gains vendeur
                  </th>
                )}
                <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Enchères gagnées
                </th>
                {!compact && (
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    Inscrit
                  </th>
                )}
                <th className="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-muted" />
                        <div className="space-y-1.5">
                          <div className="h-3 w-32 bg-muted rounded" />
                          <div className="h-2.5 w-24 bg-muted rounded" />
                        </div>
                      </div>
                    </td>
                    {!compact && (
                      <td className="px-4 py-3">
                        <div className="h-5 w-16 bg-muted rounded-full mx-auto" />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <div className="h-3 w-8 bg-muted rounded ml-auto" />
                    </td>
                    {!compact && (
                      <td className="px-4 py-3">
                        <div className="h-3 w-16 bg-muted rounded ml-auto" />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <div className="h-3 w-8 bg-muted rounded ml-auto" />
                    </td>
                    {!compact && (
                      <td className="px-4 py-3">
                        <div className="h-3 w-20 bg-muted rounded ml-auto" />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <div className="h-7 w-7 bg-muted rounded-lg mx-auto" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={compact ? 4 : 7} className="px-4 py-16 text-center">
                    <UserX className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Aucun utilisateur trouvé</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="group hover:bg-muted/30 transition-colors">
                    {/* User info */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold text-foreground truncate max-w-[160px]">
                              {user.name ?? user.username ?? "—"}
                            </p>
                            {user.isAdmin && (
                              <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                            {user.email}
                          </p>
                          {user.city && (
                            <p className="text-[10px] text-muted-foreground/60">
                              {user.city}
                              {user.country ? `, ${user.country}` : ""}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Status badges */}
                    {!compact && (
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              user.verified
                                ? "bg-green-500/10 text-green-600"
                                : "bg-yellow-500/10 text-yellow-600"
                            )}
                          >
                            {user.verified ? (
                              <CheckCircle className="h-3 w-3" />
                            ) : (
                              <XCircle className="h-3 w-3" />
                            )}
                            {user.verified ? "Vérifié" : "Non vérifié"}
                          </span>
                          {user.isAdmin && (
                            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-amber-500/10 text-amber-600">
                              <Shield className="h-3 w-3" /> Admin
                            </span>
                          )}
                        </div>
                      </td>
                    )}

                    {/* Articles listed */}
                    <td className="px-4 py-3 text-right">
                      <p className="text-sm font-semibold text-foreground">{user.stats.listed}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {user.stats.active} actifs
                      </p>
                    </td>

                    {/* Seller earnings */}
                    {!compact && (
                      <td className="px-4 py-3 text-right">
                        <p className="text-sm font-semibold text-foreground">
                          CHF {user.stats.totalEarned.toLocaleString("fr-CH")}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {user.stats.sold} ventes
                        </p>
                      </td>
                    )}

                    {/* Won auctions */}
                    <td className="px-4 py-3 text-right">
                      <p className="text-sm font-semibold text-foreground">{user.stats.won}</p>
                      <p className="text-[10px] text-muted-foreground">
                        CHF {user.stats.totalSpent.toLocaleString("fr-CH")}
                      </p>
                    </td>

                    {/* Joined */}
                    {!compact && (
                      <td className="px-4 py-3 text-right">
                        <p className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(new Date(user.createdAt), {
                            addSuffix: true,
                            locale: fr,
                          })}
                        </p>
                      </td>
                    )}

                    {/* Actions */}
                    <td className="px-4 py-3 text-center">
                      <ActionMenu
                        user={user}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                        currentAdminId={adminId}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!maxRows && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 bg-muted/10">
            <p className="text-xs text-muted-foreground">
              {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} sur{" "}
              {pagination.total} utilisateurs
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => fetchUsers(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                // Show pages around current
                const half = 2;
                const start = Math.max(
                  1,
                  Math.min(pagination.page - half, pagination.totalPages - 4)
                );
                return start + i;
              }).map((p) => (
                <button
                  key={p}
                  onClick={() => fetchUsers(p)}
                  className={cn(
                    "h-7 w-7 rounded-lg text-xs font-semibold transition-colors",
                    p === pagination.page
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  {p}
                </button>
              ))}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => fetchUsers(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Summary line for compact mode */}
      {maxRows && pagination.total > maxRows && (
        <p className="text-xs text-muted-foreground text-center">
          {pagination.total - maxRows} utilisateurs supplémentaires —{" "}
          <a href="/admin/users" className="text-primary hover:underline font-semibold">
            Voir tous
          </a>
        </p>
      )}
    </div>
  );
}
