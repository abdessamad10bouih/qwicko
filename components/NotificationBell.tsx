"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Trophy,
  TrendingUp,
  Timer,
  Tag,
  Sparkles,
  X,
  MessageCircle,
} from "lucide-react";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

// ── Icon + color per notification type ────────────────────────
const TYPE_META = {
  AUCTION_WON: { icon: Trophy, color: "text-amber-500", bg: "bg-amber-500/10" },
  OUTBID: { icon: TrendingUp, color: "text-red-500", bg: "bg-red-500/10" },
  AUCTION_ENDING: { icon: Timer, color: "text-orange-500", bg: "bg-orange-500/10" },
  AUCTION_SOLD: { icon: Tag, color: "text-green-500", bg: "bg-green-500/10" },
  SUGGESTION: { icon: Sparkles, color: "text-blue-500", bg: "bg-blue-500/10" },
  NEW_MESSAGE: { icon: MessageCircle, color: "text-violet-500", bg: "bg-violet-500/10" },
} as const;

// ── Single notification row ───────────────────────────────────
function NotifRow({
  notif,
  onRead,
  onRemove,
}: {
  notif: AppNotification;
  onRead: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const meta = TYPE_META[notif.type] ?? TYPE_META.SUGGESTION;
  const Icon = meta.icon;

  const timeAgo = formatDistanceToNow(new Date(notif.createdAt), {
    addSuffix: true,
    locale: fr,
  });

  const inner = (
    <div
      className={`flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50 group relative
        ${!notif.read ? "bg-primary/5" : ""}`}
      onClick={() => !notif.read && onRead(notif._id)}
    >
      {/* Unread dot */}
      {!notif.read && (
        <span className="absolute right-3 top-3.5 w-1.5 h-1.5 rounded-full bg-primary" />
      )}

      {/* Icon */}
      <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${meta.bg}`}>
        <Icon className={`h-4 w-4 ${meta.color}`} />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0 pr-4">
        <p
          className={`text-sm leading-tight ${!notif.read ? "font-semibold text-foreground" : "font-medium text-foreground"}`}
        >
          {notif.title}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-2">
          {notif.message}
        </p>
        <p className="text-[10px] text-muted-foreground/60 mt-1">{timeAgo}</p>
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRemove(notif._id);
        }}
        className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/50 hover:text-destructive"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return notif.href ? (
    <Link href={notif.href} className="block">
      {inner}
    </Link>
  ) : (
    <div>{inner}</div>
  );
}

// ── Main bell component ───────────────────────────────────────
export function NotificationBell() {
  const { notifications, unreadCount, isLoading, markRead, markAllRead, remove } =
    useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Mark all read when opening (with a small delay so user sees the badge vanish)
  const handleOpen = () => {
    setOpen((o) => !o);
  };

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={handleOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5 text-foreground" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-black flex items-center justify-center px-1 leading-none">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-11 w-[360px] bg-background border border-border rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <span className="bg-primary/10 text-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCount} nouvelle{unreadCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Tout lire
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[420px] overflow-y-auto divide-y divide-border/50">
            {isLoading && notifications.length === 0 ? (
              <div className="flex flex-col gap-3 p-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-9 h-9 rounded-xl bg-muted shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 bg-muted rounded w-3/4" />
                      <div className="h-2.5 bg-muted rounded w-full" />
                      <div className="h-2 bg-muted rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 px-4 text-center">
                <Bell className="h-8 w-8 text-muted-foreground/30" />
                <p className="text-sm font-medium text-muted-foreground">Aucune notification</p>
                <p className="text-xs text-muted-foreground/60">
                  Vous serez notifié lorsque vous recevrez des offres ou remporterez des enchères.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <NotifRow key={n._id} notif={n} onRead={markRead} onRemove={remove} />
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-3 border-t border-border">
              <button
                onClick={() => setOpen(false)}
                className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Fermer
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
