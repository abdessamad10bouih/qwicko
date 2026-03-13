"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  HeadphonesIcon,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Send,
  X,
  Loader2,
  Clock,
  CheckCircle,
  AlertCircle,
  Circle,
  ChevronDown,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

// ── Types ──────────────────────────────────────────────────────
type TicketStatus = "open" | "in_progress" | "resolved" | "closed";
type TicketPriority = "low" | "normal" | "high" | "urgent";

interface Message {
  _id: string;
  authorId: string;
  authorName: string;
  body: string;
  isAdmin: boolean;
  createdAt: string;
}

interface Ticket {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  subject: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  messages?: Message[];
  createdAt: string;
  resolvedAt: string | null;
}

// ── Meta maps ──────────────────────────────────────────────────
const STATUS_META: Record<
  TicketStatus,
  { label: string; icon: React.ElementType; className: string }
> = {
  open: {
    label: "Ouvert",
    icon: Circle,
    className: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  in_progress: {
    label: "En cours",
    icon: Clock,
    className: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  },
  resolved: {
    label: "Résolu",
    icon: CheckCircle,
    className: "bg-green-500/10 text-green-600 border-green-500/20",
  },
  closed: { label: "Fermé", icon: X, className: "bg-muted text-muted-foreground border-border" },
};

const PRIORITY_META: Record<TicketPriority, { label: string; className: string }> = {
  low: { label: "Bas", className: "text-muted-foreground" },
  normal: { label: "Normal", className: "text-blue-500" },
  high: { label: "Élevé", className: "text-orange-500" },
  urgent: { label: "Urgent", className: "text-red-500 font-bold" },
};

function StatusBadge({ status }: { status: TicketStatus }) {
  const { label, icon: Icon, className } = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

// ── Ticket detail panel ────────────────────────────────────────
function TicketPanel({
  ticket: initial,
  onClose,
  onUpdate,
}: {
  ticket: Ticket;
  onClose: () => void;
  onUpdate: (t: Ticket) => void;
}) {
  const [ticket, setTicket] = useState<Ticket>(initial);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(!initial.messages);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load full ticket with messages
  useEffect(() => {
    if (initial.messages) {
      return;
    }
    fetch(`/api/admin/tickets/${initial._id}`)
      .then((r) => r.json())
      .then((d) => {
        setTicket(d.ticket);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [initial._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket.messages?.length]);

  async function sendReply() {
    if (!reply.trim()) return;
    setSending(true);
    const res = await fetch(`/api/admin/tickets/${ticket._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: reply.trim() }),
    });
    const data = await res.json();
    if (data.ticket) {
      setTicket(data.ticket);
      onUpdate(data.ticket);
    }
    setReply("");
    setSending(false);
  }

  async function changeStatus(status: TicketStatus) {
    const res = await fetch(`/api/admin/tickets/${ticket._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.ticket) {
      setTicket(data.ticket);
      onUpdate(data.ticket);
    }
  }

  return (
    <div className="flex flex-col h-full border-l border-border bg-background">
      {/* Panel header */}
      <div className="flex items-start justify-between gap-3 p-4 border-b border-border">
        <div className="min-w-0">
          <p className="font-bold text-sm text-foreground truncate">{ticket.subject}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {ticket.userEmail} · {ticket.category}
          </p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <StatusBadge status={ticket.status} />
            <span className={cn("text-xs font-semibold", PRIORITY_META[ticket.priority].className)}>
              {PRIORITY_META[ticket.priority].label}
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Status actions */}
      <div className="flex items-center gap-1.5 px-4 py-2 border-b border-border bg-muted/20 flex-wrap">
        {(Object.keys(STATUS_META) as TicketStatus[]).map((s) => (
          <button
            key={s}
            onClick={() => changeStatus(s)}
            className={cn(
              "px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors",
              ticket.status === s
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {STATUS_META[s].label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-12 gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Chargement…
          </div>
        ) : (ticket.messages ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Aucun message.</p>
        ) : (
          (ticket.messages ?? []).map((msg) => (
            <div
              key={msg._id}
              className={cn("flex gap-2.5", msg.isAdmin ? "flex-row-reverse" : "flex-row")}
            >
              <div
                className={cn(
                  "h-7 w-7 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold",
                  msg.isAdmin
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {msg.isAdmin ? "AD" : (msg.authorName?.[0] ?? "U").toUpperCase()}
              </div>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-3.5 py-2.5 space-y-1",
                  msg.isAdmin
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-muted text-foreground rounded-tl-sm"
                )}
              >
                <p className="text-xs font-semibold opacity-70">{msg.authorName}</p>
                <p className="text-sm leading-relaxed">{msg.body}</p>
                <p className={cn("text-[10px] opacity-50", msg.isAdmin ? "text-right" : "")}>
                  {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true, locale: fr })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Reply input */}
      <div className="p-3 border-t border-border bg-muted/10">
        <div className="flex items-end gap-2">
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendReply();
              }
            }}
            placeholder="Votre réponse… (Entrée pour envoyer)"
            rows={2}
            className="flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground"
          />
          <Button
            onClick={sendReply}
            disabled={!reply.trim() || sending}
            size="icon"
            className="h-9 w-9 shrink-0"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────
const STATUSES = ["all", "open", "in_progress", "resolved", "closed"] as const;
const PER_PAGE = 15;

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(null);

  const fetchTickets = useCallback(
    async (page = 1) => {
      setIsLoading(true);
      try {
        const p = new URLSearchParams({ page: String(page), status: statusFilter });
        const res = await fetch(`/api/admin/tickets?${p}`);
        const data = await res.json();
        setTickets(data.tickets ?? []);
        setPagination(data.pagination);
        setStatusCounts(data.statusCounts ?? {});
      } catch {
      } finally {
        setIsLoading(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    fetchTickets(1);
  }, [fetchTickets]);

  function handleUpdate(updated: Ticket) {
    setTickets((prev) => prev.map((t) => (t._id === updated._id ? { ...t, ...updated } : t)));
    if (selected?._id === updated._id) setSelected(updated);
  }

  const totalOpen = (statusCounts["open"] ?? 0) + (statusCounts["in_progress"] ?? 0);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
            <HeadphonesIcon className="h-5 w-5 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground tracking-tight">Support</h1>
            <p className="text-sm text-muted-foreground">
              {totalOpen} ticket{totalOpen !== 1 ? "s" : ""} en attente
            </p>
          </div>
        </div>
        <button
          onClick={() => fetchTickets(pagination.page)}
          className="h-9 w-9 flex items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
        </button>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Left — ticket list */}
        <div
          className={cn(
            "flex flex-col border-r border-border bg-background transition-all",
            selected ? "w-[380px] shrink-0" : "flex-1"
          )}
        >
          {/* Controls */}
          <div className="p-3 space-y-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher…"
                className="pl-8 h-8 text-sm"
              />
            </div>
            <div className="flex gap-1 flex-wrap">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    "px-2.5 py-0.5 rounded-lg text-[11px] font-semibold transition-colors",
                    statusFilter === s
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {s === "all" ? "Tous" : (STATUS_META[s as TicketStatus]?.label ?? s)}
                  {s !== "all" && statusCounts[s] ? ` (${statusCounts[s]})` : ""}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-border/50">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-4 animate-pulse space-y-2">
                  <div className="h-3 w-3/4 bg-muted rounded" />
                  <div className="h-2.5 w-1/2 bg-muted rounded" />
                </div>
              ))
            ) : tickets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <MessageSquare className="h-8 w-8 opacity-30 mb-2" />
                <p className="text-sm">Aucun ticket</p>
              </div>
            ) : (
              tickets
                .filter(
                  (t) =>
                    !search ||
                    t.subject.toLowerCase().includes(search.toLowerCase()) ||
                    t.userEmail.toLowerCase().includes(search.toLowerCase())
                )
                .map((ticket) => (
                  <button
                    key={ticket._id}
                    onClick={() => setSelected(ticket)}
                    className={cn(
                      "w-full text-left p-4 hover:bg-muted/30 transition-colors",
                      selected?._id === ticket._id && "bg-primary/5 border-r-2 border-r-primary"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {ticket.subject}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {ticket.userEmail}
                        </p>
                      </div>
                      <StatusBadge status={ticket.status} />
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={cn(
                          "text-[10px] font-semibold",
                          PRIORITY_META[ticket.priority].className
                        )}
                      >
                        {PRIORITY_META[ticket.priority].label}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(ticket.createdAt), {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </span>
                    </div>
                  </button>
                ))
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-1 p-2 border-t border-border">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => fetchTickets(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs text-muted-foreground px-2">
                {pagination.page} / {pagination.totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => fetchTickets(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Right — ticket detail */}
        {selected ? (
          <div className="flex-1 min-w-0">
            <TicketPanel
              ticket={selected}
              onClose={() => setSelected(null)}
              onUpdate={handleUpdate}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground bg-muted/10">
            <MessageSquare className="h-12 w-12 opacity-20" />
            <p className="text-sm font-medium">Sélectionnez un ticket pour répondre</p>
          </div>
        )}
      </div>
    </div>
  );
}
