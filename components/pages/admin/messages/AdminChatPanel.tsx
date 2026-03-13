"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  Send,
  Loader2,
  CheckCheck,
  Clock,
  Search,
  MailOpen,
  Circle,
  CheckCircle2,
  Headphones,
  Users,
  MessageSquare,
  RefreshCw,
  X,
  ArrowLeft,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

interface Message {
  _id: string;
  senderId: string;
  senderRole: "user" | "admin";
  content: string;
  readAt: string | null;
  createdAt: string;
}

interface Conversation {
  _id: string;
  userId: string;
  userEmail: string;
  userName: string;
  subject: string;
  status: "open" | "closed";
  messages: Message[];
  lastMessage: string;
  lastMessageAt: string;
  unreadByAdmin: number;
  createdAt: string;
}

type Panel = "list" | "thread";

function timeLabel(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "maintenant";
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h`;
  if (mins < 10080) return `${Math.floor(mins / 1440)}j`;
  return d.toLocaleDateString("fr-CH", { day: "numeric", month: "short" });
}

function getInitials(name: string) {
  return (name ?? "?")
    .split(/[\s@]/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// ── Sidebar list ───────────────────────────────────────────────
interface SidebarProps {
  conversations: Conversation[];
  filtered: Conversation[];
  activeId: string | null;
  isLoading: boolean;
  search: string;
  statusFilter: "all" | "open" | "closed";
  totalUnread: number;
  openCount: number;
  onSelect: (c: Conversation) => void;
  onSearch: (v: string) => void;
  onFilter: (f: "all" | "open" | "closed") => void;
  onRefresh: () => void;
}

function AdminSidebar({
  conversations,
  filtered,
  activeId,
  isLoading,
  search,
  statusFilter,
  totalUnread,
  openCount,
  onSelect,
  onSearch,
  onFilter,
  onRefresh,
}: SidebarProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b space-y-3 bg-background shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Headphones className="h-5 w-5 text-primary" />
            <h2 className="font-bold text-base">Support</h2>
          </div>
          <div className="flex items-center gap-2">
            {totalUnread > 0 && (
              <Badge variant="destructive" className="h-5 text-[10px] px-1.5 rounded-full">
                {totalUnread}
              </Badge>
            )}
            <button
              onClick={onRefresh}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-muted px-3 py-2 text-center">
            <p className="text-lg font-bold">{openCount}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Ouvertes</p>
          </div>
          <div className="rounded-lg bg-muted px-3 py-2 text-center">
            <p className="text-lg font-bold">{conversations.length}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Total</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-8 h-8 text-xs rounded-lg"
          />
          {search && (
            <button
              onClick={() => onSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          {(["all", "open", "closed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => onFilter(f)}
              className={`flex-1 text-[11px] font-medium py-1 rounded-md transition-colors ${
                statusFilter === f
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "all" ? "Tout" : f === "open" ? "Ouverts" : "Fermés"}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center px-4">
            <MessageSquare className="h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">Aucune conversation</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map((convo) => {
              const isActive = activeId === convo._id;
              const hasUnread = convo.unreadByAdmin > 0;
              return (
                <button
                  key={convo._id}
                  onClick={() => onSelect(convo)}
                  className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                    isActive ? "bg-primary/10 md:border-r-2 border-primary" : "hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      hasUnread
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {getInitials(convo.userName ?? convo.userEmail)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-sm truncate ${hasUnread ? "font-bold" : "font-medium"}`}>
                        {convo.userName ?? convo.userEmail}
                      </p>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {timeLabel(convo.lastMessageAt)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{convo.subject}</p>
                    <p
                      className={`text-xs truncate mt-0.5 ${hasUnread ? "text-foreground font-medium" : "text-muted-foreground/70"}`}
                    >
                      {convo.lastMessage}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
                          convo.status === "open"
                            ? "bg-green-500/15 text-green-700"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {convo.status === "open" ? "Ouvert" : "Fermé"}
                      </span>
                      {hasUnread && (
                        <span className="h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                          {convo.unreadByAdmin}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Thread panel ───────────────────────────────────────────────
interface ThreadProps {
  convo: Conversation;
  message: string;
  isSending: boolean;
  isLoadingConvo: boolean;
  totalUnread: number;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onBack?: () => void;
  onMessageChange: (v: string) => void;
  onSend: () => void;
  onToggleStatus: () => void;
}

function AdminThread({
  convo,
  message,
  isSending,
  isLoadingConvo,
  messagesEndRef,
  textareaRef,
  onBack,
  onMessageChange,
  onSend,
  onToggleStatus,
}: ThreadProps) {
  return (
    <div className="flex flex-col h-full min-w-0">
      {/* Header */}
      <div className="px-4 py-3.5 border-b flex items-center justify-between gap-3 bg-background shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="text-muted-foreground hover:text-foreground transition-colors shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0">
            {getInitials(convo.userName ?? convo.userEmail)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{convo.userName ?? convo.userEmail}</p>
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-xs text-muted-foreground truncate">{convo.subject}</p>
              <span className="text-muted-foreground/30 text-xs hidden sm:inline">·</span>
              <p className="text-xs text-muted-foreground truncate hidden sm:block">
                {convo.userEmail}
              </p>
            </div>
          </div>
        </div>
        <Button
          variant={convo.status === "open" ? "outline" : "default"}
          size="sm"
          onClick={onToggleStatus}
          className="gap-1.5 shrink-0 rounded-full text-xs h-8 px-3"
        >
          {convo.status === "open" ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Fermer</span>
            </>
          ) : (
            <>
              <Circle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Rouvrir</span>
            </>
          )}
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/10">
        {isLoadingConvo ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 py-1">
              <div className="flex-1 h-px bg-border" />
              <span className="text-[10px] text-muted-foreground px-2 flex items-center gap-1 shrink-0">
                <Users className="h-3 w-3" />
                {convo.userName ?? convo.userEmail} ·{" "}
                {new Date(convo.createdAt).toLocaleDateString("fr-CH")}
              </span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {convo.messages.map((msg, i) => {
              const isAdmin = msg.senderRole === "admin";
              return (
                <div
                  key={msg._id ?? i}
                  className={`flex items-end gap-2 ${isAdmin ? "justify-end" : "justify-start"}`}
                >
                  {!isAdmin && (
                    <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold shrink-0 mb-0.5">
                      {getInitials(convo.userName ?? convo.userEmail)}
                    </div>
                  )}
                  <div className="max-w-[75%] space-y-1">
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                        isAdmin
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-background border border-border/60 text-foreground rounded-bl-sm shadow-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                    <div
                      className={`flex items-center gap-1 ${isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <span className="text-[10px] text-muted-foreground">
                        {timeLabel(msg.createdAt)}
                      </span>
                      {isAdmin &&
                        (msg.readAt ? (
                          <CheckCheck className="h-3 w-3 text-primary" />
                        ) : (
                          <Clock className="h-3 w-3 text-muted-foreground/50" />
                        ))}
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center shrink-0 mb-0.5">
                      <Headphones className="h-3.5 w-3.5 text-primary-foreground" />
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Reply box */}
      {convo.status === "open" ? (
        <div className="border-t p-4 bg-background shrink-0">
          <div className="flex items-start gap-3">
            <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1 hidden sm:flex">
              <Headphones className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <div className="flex-1 space-y-2">
              <Textarea
                ref={textareaRef}
                placeholder="Répondre à l'utilisateur..."
                value={message}
                onChange={(e) => onMessageChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    onSend();
                  }
                }}
                disabled={isSending}
                className="min-h-[72px] resize-none rounded-xl text-sm border-muted"
              />
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] text-muted-foreground hidden sm:block">
                  ↵ Entrée · Shift+Entrée pour nouvelle ligne
                </p>
                <Button
                  onClick={onSend}
                  disabled={!message.trim() || isSending}
                  size="sm"
                  className="gap-2 rounded-full px-4 ml-auto"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Envoi...
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Envoyer
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-t p-4 bg-muted/30 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Cette conversation est fermée.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleStatus}
              className="rounded-full gap-1.5 text-xs shrink-0"
            >
              <Circle className="h-3 w-3" /> Rouvrir
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────
export function AdminChatPanel() {
  const { data: session } = useSession();
  const user = session?.user as any;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvo, setActiveConvo] = useState<Conversation | null>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed">("open");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingConvo, setIsLoadingConvo] = useState(false);
  const [panel, setPanel] = useState<Panel>("list"); // mobile nav
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = useCallback(
    () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
    []
  );

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (!res.ok) return;
      const data = await res.json();
      setConversations(data.conversations ?? []);
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  const loadConvo = useCallback(async (id: string, silent = false) => {
    if (!silent) setIsLoadingConvo(true);
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setActiveConvo(data.conversation);
      setConversations((prev) => prev.map((c) => (c._id === id ? { ...c, unreadByAdmin: 0 } : c)));
    } finally {
      setIsLoadingConvo(false);
    }
  }, []);

  // Poll active convo every 4s
  useEffect(() => {
    if (activeConvo) {
      pollRef.current = setInterval(() => loadConvo(activeConvo._id, true), 4000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [activeConvo?._id, loadConvo]);

  // Poll list every 10s
  useEffect(() => {
    loadConversations();
    const t = setInterval(loadConversations, 10000);
    return () => clearInterval(t);
  }, [loadConversations]);

  useEffect(() => {
    scrollToBottom();
  }, [activeConvo?.messages?.length, scrollToBottom]);

  const selectConvo = async (convo: Conversation) => {
    setActiveConvo(convo);
    setPanel("thread");
    await loadConvo(convo._id);
  };

  const goBack = () => {
    setPanel("list");
    if (pollRef.current) clearInterval(pollRef.current);
    loadConversations();
  };

  const sendMessage = async () => {
    if (!message.trim() || !activeConvo || isSending) return;
    const text = message.trim();
    setMessage("");
    setIsSending(true);

    // Optimistic
    const tempMsg: Message = {
      _id: `temp-${Date.now()}`,
      senderId: "admin",
      senderRole: "admin",
      content: text,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    setActiveConvo((prev) => (prev ? { ...prev, messages: [...prev.messages, tempMsg] } : prev));

    try {
      const res = await fetch(`/api/conversations/${activeConvo._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveConvo(data.conversation);
        setConversations((prev) =>
          prev.map((c) =>
            c._id === activeConvo._id
              ? { ...c, lastMessage: text.slice(0, 80), lastMessageAt: new Date().toISOString() }
              : c
          )
        );
      }
    } finally {
      setIsSending(false);
      setTimeout(() => textareaRef.current?.focus(), 50);
    }
  };

  const toggleStatus = async () => {
    if (!activeConvo) return;
    const newStatus = activeConvo.status === "open" ? "closed" : "open";
    const res = await fetch(`/api/conversations/${activeConvo._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      setActiveConvo((prev) => (prev ? { ...prev, status: newStatus } : prev));
      setConversations((prev) =>
        prev.map((c) => (c._id === activeConvo._id ? { ...c, status: newStatus } : c))
      );
    }
  };

  if (!user?.isAdmin) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
        Accès réservé aux administrateurs.
      </div>
    );
  }

  const filtered = conversations
    .filter((c) => statusFilter === "all" || c.status === statusFilter)
    .filter(
      (c) =>
        !search ||
        c.userName?.toLowerCase().includes(search.toLowerCase()) ||
        c.userEmail?.toLowerCase().includes(search.toLowerCase()) ||
        c.subject?.toLowerCase().includes(search.toLowerCase())
    );

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadByAdmin ?? 0), 0);
  const openCount = conversations.filter((c) => c.status === "open").length;

  const sidebarProps = {
    conversations,
    filtered,
    isLoading: isLoadingList,
    activeId: activeConvo?._id ?? null,
    search,
    statusFilter,
    totalUnread,
    openCount,
    onSelect: selectConvo,
    onSearch: setSearch,
    onFilter: setStatusFilter,
    onRefresh: loadConversations,
  };

  const threadProps = activeConvo
    ? {
        convo: activeConvo,
        message,
        isSending,
        isLoadingConvo,
        totalUnread,
        messagesEndRef,
        textareaRef,
        onMessageChange: setMessage,
        onSend: sendMessage,
        onToggleStatus: toggleStatus,
      }
    : null;

  return (
    <div className="flex h-full bg-background rounded-2xl border overflow-hidden shadow-sm">
      {/* ── DESKTOP: side-by-side ── */}
      <div className="hidden md:flex w-[320px] shrink-0 flex-col border-r bg-muted/20">
        <AdminSidebar {...sidebarProps} />
      </div>

      <div className="hidden md:flex flex-1 flex-col min-w-0">
        {threadProps ? (
          <AdminThread {...threadProps} />
        ) : (
          /* Desktop empty state */
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
            <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center">
              <MailOpen className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <div>
              <p className="font-semibold">Sélectionnez une conversation</p>
              <p className="text-sm text-muted-foreground mt-1">
                Choisissez une conversation dans la liste pour répondre.
              </p>
            </div>
            {totalUnread > 0 && (
              <Badge variant="destructive" className="gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {totalUnread} message{totalUnread > 1 ? "s" : ""} non lu{totalUnread > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* ── MOBILE: stacked panels ── */}
      <div className="flex md:hidden flex-1 flex-col min-w-0">
        {panel === "list" && <AdminSidebar {...sidebarProps} />}
        {panel === "thread" && threadProps && <AdminThread {...threadProps} onBack={goBack} />}
      </div>
    </div>
  );
}
