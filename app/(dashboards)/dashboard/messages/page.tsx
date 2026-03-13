"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import {
  Send,
  Loader2,
  ArrowLeft,
  MessageCircle,
  Package,
  CheckCheck,
  Clock,
  ShoppingBag,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

// ── Types ──────────────────────────────────────────────────────
interface Msg {
  _id: string;
  senderId: string;
  content: string;
  readAt: string | null;
  createdAt: string;
}

interface Thread {
  _id: string;
  winnerId: string;
  sellerId: string;
  winnerName: string;
  sellerName: string;
  itemId: string;
  itemTitle: string;
  itemImage: string | null;
  itemPrice: number;
  messages: Msg[];
  lastMessage: string;
  lastMessageAt: string;
  unreadByWinner: number;
  unreadBySeller: number;
  status: "open" | "closed";
}

// ── Helpers ────────────────────────────────────────────────────
function timeLabel(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "maintenant";
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h`;
  return formatDistanceToNow(new Date(d), { addSuffix: true, locale: fr });
}

// ── Thread list item ───────────────────────────────────────────
function ThreadRow({
  thread,
  isActive,
  myId,
  onClick,
}: {
  thread: Thread;
  isActive: boolean;
  myId: string;
  onClick: () => void;
}) {
  const isWinner = thread.winnerId === myId;
  const otherName = isWinner ? thread.sellerName : thread.winnerName;
  const unread = isWinner ? thread.unreadByWinner : thread.unreadBySeller;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors border-b border-border/40 last:border-0",
        isActive ? "bg-primary/8 border-r-2 border-r-primary" : "hover:bg-muted/40"
      )}
    >
      {/* Item image */}
      <div className="h-11 w-11 shrink-0 rounded-xl overflow-hidden bg-muted border border-border mt-0.5">
        {thread.itemImage ? (
          <Image
            src={thread.itemImage}
            alt={thread.itemTitle}
            width={44}
            height={44}
            className="object-cover w-full h-full"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Package className="h-5 w-5 text-muted-foreground/40" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-1">
          <p
            className={cn(
              "text-sm truncate",
              unread > 0 ? "font-bold text-foreground" : "font-medium text-foreground/80"
            )}
          >
            {otherName}
          </p>
          <span className="text-[10px] text-muted-foreground shrink-0 mt-0.5">
            {timeLabel(thread.lastMessageAt)}
          </span>
        </div>
        <p className="text-[11px] text-muted-foreground truncate mt-0.5">{thread.itemTitle}</p>
        <p
          className={cn(
            "text-xs mt-0.5 truncate",
            unread > 0 ? "text-foreground font-medium" : "text-muted-foreground"
          )}
        >
          {thread.lastMessage || "Conversation ouverte"}
        </p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <span
            className={cn(
              "text-[9px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1",
              isWinner ? "bg-blue-500/10 text-blue-600" : "bg-orange-500/10 text-orange-600"
            )}
          >
            {isWinner ? (
              <>
                <ShoppingBag className="h-2.5 w-2.5" />
                Acheteur
              </>
            ) : (
              <>
                <Tag className="h-2.5 w-2.5" />
                Vendeur
              </>
            )}
          </span>
          {unread > 0 && (
            <span className="h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
              {unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

// ── Chat thread ────────────────────────────────────────────────
function ChatThread({
  thread,
  myId,
  onUpdate,
  onBack,
}: {
  thread: Thread;
  myId: string;
  onUpdate: (t: Thread) => void;
  onBack?: () => void;
}) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const otherName = thread.winnerId === myId ? thread.sellerName : thread.winnerName;
  const isWinner = thread.winnerId === myId;

  const poll = useCallback(async () => {
    const res = await fetch(`/api/messages/${thread._id}`);
    if (res.ok) {
      const d = await res.json();
      onUpdate(d.thread);
    }
  }, [thread._id, onUpdate]);

  useEffect(() => {
    pollRef.current = setInterval(poll, 5000);
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
      }
    };
  }, [poll]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.messages?.length]);

  async function send() {
    if (!content.trim() || sending) return;
    const text = content.trim();
    setContent("");
    setSending(true);

    // Optimistic
    const temp: Msg = {
      _id: `temp-${Date.now()}`,
      senderId: myId,
      content: text,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    onUpdate({ ...thread, messages: [...thread.messages, temp] });

    try {
      const res = await fetch(`/api/messages/${thread._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      if (res.ok) {
        const d = await res.json();
        onUpdate(d.thread);
      }
    } finally {
      setSending(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-background shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        {/* Item image */}
        <div className="h-10 w-10 shrink-0 rounded-xl overflow-hidden bg-muted border border-border">
          {thread.itemImage ? (
            <Image
              src={thread.itemImage}
              alt={thread.itemTitle}
              width={40}
              height={40}
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package className="h-4 w-4 text-muted-foreground/40" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{otherName}</p>
          <p className="text-[11px] text-muted-foreground truncate">
            {thread.itemTitle} · CHF {thread.itemPrice.toLocaleString("fr-CH")}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 text-[10px] font-bold px-2 py-1 rounded-full",
            isWinner ? "bg-blue-500/10 text-blue-600" : "bg-orange-500/10 text-orange-600"
          )}
        >
          {isWinner ? "Vous avez remporté" : "Votre vente"}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2 bg-muted/5">
        {/* Context banner */}
        <div className="flex items-center gap-2 bg-primary/5 border border-primary/10 rounded-xl p-3 mb-4">
          <Package className="h-4 w-4 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground">
            Cette conversation concerne l&apos;enchère remportée par{" "}
            <strong className="text-foreground">{thread.winnerName}</strong> pour l&apos;article{" "}
            <strong className="text-foreground">« {thread.itemTitle} »</strong> à{" "}
            <strong className="text-foreground">
              CHF {thread.itemPrice.toLocaleString("fr-CH")}
            </strong>
            .
          </p>
        </div>

        {thread.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
            <MessageCircle className="h-8 w-8 opacity-20" />
            <p className="text-sm">Démarrez la conversation</p>
          </div>
        )}

        {thread.messages.map((msg) => {
          const isOwn = msg.senderId === myId;
          const isTemp = msg._id.startsWith("temp-");
          return (
            <div
              key={msg._id}
              className={cn("flex items-end gap-2", isOwn ? "justify-end" : "justify-start")}
            >
              {/* Other avatar */}
              {!isOwn && (
                <div className="h-7 w-7 rounded-full bg-muted border border-border flex items-center justify-center shrink-0 mb-1 text-[11px] font-bold text-muted-foreground">
                  {otherName[0]?.toUpperCase()}
                </div>
              )}
              <div className="max-w-[72%] space-y-1">
                <div
                  className={cn(
                    "px-4 py-2.5 rounded-2xl text-sm leading-relaxed wrap-break-word",
                    isOwn
                      ? cn(
                          "bg-primary text-primary-foreground rounded-br-sm",
                          isTemp && "opacity-60"
                        )
                      : "bg-background text-foreground rounded-bl-sm border border-border/60 shadow-sm"
                  )}
                >
                  {msg.content}
                </div>
                <div
                  className={cn("flex items-center gap-1", isOwn ? "justify-end" : "justify-start")}
                >
                  <span className="text-[10px] text-muted-foreground">
                    {timeLabel(msg.createdAt)}
                  </span>
                  {isOwn &&
                    !isTemp &&
                    (msg.readAt ? (
                      <CheckCheck className="h-3 w-3 text-primary" />
                    ) : (
                      <Clock className="h-3 w-3 text-muted-foreground/40" />
                    ))}
                  {isTemp && <Loader2 className="h-3 w-3 text-muted-foreground/40 animate-spin" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t bg-background px-4 py-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <Input
            ref={inputRef}
            placeholder={`Message à ${otherName}…`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            disabled={sending || thread.status === "closed"}
            className="flex-1 rounded-full bg-muted border-0 h-11 text-sm px-4 focus-visible:ring-1"
          />
          <Button
            size="icon"
            onClick={send}
            disabled={!content.trim() || sending || thread.status === "closed"}
            className="h-11 w-11 rounded-full shrink-0"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────
export default function MessagesPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [active, setActive] = useState<Thread | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [panel, setPanel] = useState<"list" | "thread">("list"); // mobile

  const myId = (session?.user as any)?.id ?? "";

  const loadThreads = useCallback(async () => {
    const res = await fetch("/api/messages");
    if (res.ok) {
      const d = await res.json();
      setThreads(d.threads ?? []);
    }
    setIsLoading(false);
  }, []);

  const openThread = useCallback(async (thread: Thread) => {
    const res = await fetch(`/api/messages/${thread._id}`);
    if (res.ok) {
      const d = await res.json();
      setActive(d.thread);
      setThreads((prev) =>
        prev.map((t) =>
          t._id === d.thread._id
            ? {
                ...t,
                unreadByWinner: myId === t.winnerId ? 0 : t.unreadByWinner,
                unreadBySeller: myId === t.sellerId ? 0 : t.unreadBySeller,
              }
            : t
        )
      );
    } else {
      setActive(thread);
    }
    setPanel("thread");
  }, [myId]);

  useEffect(() => {
    // Defer loadThreads to avoid synchronous setState in effect
    setTimeout(() => {
      loadThreads();
    }, 0);
    const t = setInterval(loadThreads, 15000);
    return () => clearInterval(t);
  }, [loadThreads]);

  // Auto-open thread from URL param ?thread=id
  useEffect(() => {
    const threadId = searchParams.get("thread");
    if (threadId && threads.length > 0 && !active) {
      const found = threads.find((t) => t._id === threadId);
      if (found) {
        setTimeout(() => openThread(found), 0);
      }
    }
  }, [threads, searchParams, active, openThread]);

  function handleUpdate(updated: Thread) {
    setActive(updated);
    setThreads((prev) =>
      prev.map((t) =>
        t._id === updated._id
          ? { ...t, lastMessage: updated.lastMessage, lastMessageAt: updated.lastMessageAt }
          : t
      )
    );
  }

  const totalUnread = threads.reduce(
    (n, t) => n + (t.winnerId === myId ? t.unreadByWinner : t.unreadBySeller),
    0
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-background rounded-2xl border border-border overflow-hidden shadow-sm">
      {/* ── Left: thread list ─────────────────────────── */}
      <div
        className={cn(
          "flex-col border-r border-border bg-background",
          "hidden md:flex w-xs shrink-0",
          panel === "list" ? "flex w-full" : "hidden"
        )}
      >
        {/* Header */}
        <div className="px-4 py-4 border-b border-border shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-foreground">Messages</h1>
              <p className="text-xs text-muted-foreground">
                {threads.length} conversation{threads.length !== 1 ? "s" : ""}
                {totalUnread > 0 && (
                  <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold">
                    {totalUnread}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : threads.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
              <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
                <MessageCircle className="h-7 w-7 text-muted-foreground/30" />
              </div>
              <div>
                <p className="font-semibold text-sm">Aucune conversation</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  Les conversations s&apos;ouvrent automatiquement quand vous remportez ou vendez une
                  enchère.
                </p>
              </div>
            </div>
          ) : (
            threads.map((t) => (
              <ThreadRow
                key={t._id}
                thread={t}
                isActive={active?._id === t._id}
                myId={myId}
                onClick={() => openThread(t)}
              />
            ))
          )}
        </div>
      </div>

      {/* ── Right: active thread ──────────────────────── */}
      <div
        className={cn(
          "flex-1 flex-col min-w-0",
          "hidden md:flex",
          panel === "thread" ? "flex" : "hidden"
        )}
      >
        {active ? (
          <ChatThread
            thread={active}
            myId={myId}
            onUpdate={handleUpdate}
            onBack={() => setPanel("list")}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground p-8">
            <div className="h-20 w-20 rounded-3xl bg-muted flex items-center justify-center">
              <MessageCircle className="h-10 w-10 opacity-20" />
            </div>
            <div className="text-center max-w-xs">
              <p className="font-bold text-foreground">Sélectionnez une conversation</p>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Les chats s&apos;ouvrent automatiquement entre le vendeur et l&apos;acheteur après la clôture
                d&apos;une enchère.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
