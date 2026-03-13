"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  MessageCircle,
  X,
  Send,
  Plus,
  ChevronLeft,
  Loader2,
  CheckCheck,
  Clock,
  Headphones,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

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
  subject: string;
  status: "open" | "closed";
  messages: Message[];
  lastMessage: string;
  lastMessageAt: string;
  unreadByUser: number;
}

function timeLabel(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "maintenant";
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h`;
  return d.toLocaleDateString("fr-CH", { day: "numeric", month: "short" });
}

export function ChatWidget() {
  const { data: session } = useSession();
  const user = session?.user as any;

  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<"list" | "chat" | "new">("list");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvo, setActiveConvo] = useState<Conversation | null>(null);
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [firstMessage, setFirstMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [totalUnread, setTotalUnread] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const loadConversations = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch("/api/conversations");
      if (!res.ok) return;
      const data = await res.json();
      const convos: Conversation[] = data.conversations ?? [];
      setConversations(convos);
      setTotalUnread(convos.reduce((sum, c) => sum + (c.unreadByUser ?? 0), 0));
    } catch (_) {}
  }, [user?.id]);

  const loadConvo = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/conversations/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setActiveConvo(data.conversation);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Poll active chat every 5s for new admin messages
  useEffect(() => {
    if (view === "chat" && activeConvo) {
      pollRef.current = setInterval(() => loadConvo(activeConvo._id), 5000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [view, activeConvo?._id, loadConvo]);

  // Scroll when messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [activeConvo?.messages?.length, scrollToBottom]);

  // Load list on open
  useEffect(() => {
    if (isOpen && user?.id) loadConversations();
  }, [isOpen, user?.id, loadConversations]);

  // Poll list for unread badge (background)
  useEffect(() => {
    if (!user?.id) return;
    loadConversations();
    const t = setInterval(loadConversations, 20000);
    return () => clearInterval(t);
  }, [user?.id, loadConversations]);

  const openConvo = async (convo: Conversation) => {
    setActiveConvo(convo);
    setView("chat");
    await loadConvo(convo._id);
  };

  const goBack = () => {
    setView("list");
    setActiveConvo(null);
    if (pollRef.current) clearInterval(pollRef.current);
    loadConversations();
  };

  const sendMessage = async () => {
    if (!message.trim() || !activeConvo || isSending) return;
    const text = message.trim();
    setMessage("");
    setIsSending(true);

    // Optimistic update
    const tempMsg: Message = {
      _id: `temp-${Date.now()}`,
      senderId: user.id,
      senderRole: "user",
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
      }
    } finally {
      setIsSending(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const createConversation = async () => {
    if (!firstMessage.trim() || isSending) return;
    setIsSending(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim() || "Assistance générale",
          firstMessage: firstMessage.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setConversations((prev) => [data.conversation, ...prev]);
        setActiveConvo(data.conversation);
        setView("chat");
        setSubject("");
        setFirstMessage("");
      }
    } finally {
      setIsSending(false);
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Floating trigger */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Ouvrir l'assistance"
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-2xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
      >
        <span
          className={`absolute inset-0 rounded-full transition-opacity duration-200 ${isOpen ? "opacity-0 rotate-90" : "opacity-100"} flex items-center justify-center`}
        >
          <MessageCircle className="h-6 w-6" />
        </span>
        <span
          className={`absolute inset-0 rounded-full transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"} flex items-center justify-center`}
        >
          <X className="h-6 w-6" />
        </span>
        {!isOpen && totalUnread > 0 && (
          <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
            {totalUnread > 9 ? "9+" : totalUnread}
          </span>
        )}
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[360px] max-h-[580px] rounded-2xl bg-background border border-border shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200">
          {/* Header */}
          <div className="bg-primary px-4 py-3.5 flex items-center gap-3 shrink-0">
            {view !== "list" ? (
              <button
                onClick={goBack}
                className="text-primary-foreground/70 hover:text-primary-foreground transition-colors shrink-0"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary-foreground/20 flex items-center justify-center shrink-0">
                <Headphones className="h-4 w-4 text-primary-foreground" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-primary-foreground leading-tight">
                {view === "list"
                  ? "Support Qwicko"
                  : view === "new"
                    ? "Nouvelle demande"
                    : (activeConvo?.subject ?? "Conversation")}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                <p className="text-[11px] text-primary-foreground/70">
                  {view === "chat" && activeConvo?.status === "closed"
                    ? "Conversation fermée"
                    : "En ligne · répond en quelques minutes"}
                </p>
              </div>
            </div>
            {view === "list" && (
              <button
                onClick={() => setView("new")}
                className="h-8 w-8 rounded-full bg-primary-foreground/20 hover:bg-primary-foreground/30 flex items-center justify-center transition-colors shrink-0"
              >
                <Plus className="h-4 w-4 text-primary-foreground" />
              </button>
            )}
          </div>

          {/* ── LIST ── */}
          {view === "list" && (
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 py-12 px-6 text-center">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <MessageCircle className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Bienvenue sur le support</p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Notre équipe est disponible pour répondre à toutes vos questions.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setView("new")}
                    className="gap-2 rounded-full px-5"
                  >
                    <Plus className="h-3.5 w-3.5" /> Démarrer une conversation
                  </Button>
                </div>
              ) : (
                <>
                  <div className="px-4 pt-3 pb-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Vos conversations
                    </p>
                  </div>
                  <div className="divide-y divide-border/60">
                    {conversations.map((convo) => (
                      <button
                        key={convo._id}
                        onClick={() => openConvo(convo)}
                        className="w-full flex items-start gap-3 px-4 py-3.5 hover:bg-muted/50 transition-colors text-left group"
                      >
                        <div
                          className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${convo.unreadByUser > 0 ? "bg-primary" : "bg-muted"}`}
                        >
                          <MessageCircle
                            className={`h-4 w-4 ${convo.unreadByUser > 0 ? "text-primary-foreground" : "text-muted-foreground"}`}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-sm truncate ${convo.unreadByUser > 0 ? "font-bold" : "font-medium"}`}
                            >
                              {convo.subject}
                            </p>
                            <span className="text-[10px] text-muted-foreground shrink-0">
                              {timeLabel(convo.lastMessageAt)}
                            </span>
                          </div>
                          <p
                            className={`text-xs truncate mt-0.5 ${convo.unreadByUser > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}
                          >
                            {convo.lastMessage || "Aucun message"}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span
                              className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${convo.status === "open" ? "bg-green-500/15 text-green-700" : "bg-muted text-muted-foreground"}`}
                            >
                              {convo.status === "open" ? "Ouvert" : "Fermé"}
                            </span>
                            {convo.unreadByUser > 0 && (
                              <span className="h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                                {convo.unreadByUser}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="px-4 py-3 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setView("new")}
                      className="w-full gap-2 rounded-full"
                    >
                      <Plus className="h-3.5 w-3.5" /> Nouvelle conversation
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── NEW ── */}
          {view === "new" && (
            <div className="flex-1 flex flex-col gap-4 p-4 overflow-y-auto">
              <div className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground leading-relaxed">
                💬 Décrivez votre problème et nous vous répondrons dans les plus brefs délais.
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Sujet</label>
                <Input
                  placeholder="Ex: Problème avec une enchère, remboursement..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1.5 flex-1">
                <label className="text-xs font-semibold text-foreground">Votre message</label>
                <Textarea
                  placeholder="Décrivez votre situation en détail. Plus vous donnez d'informations, plus nous pourrons vous aider rapidement."
                  value={firstMessage}
                  onChange={(e) => setFirstMessage(e.target.value)}
                  className="min-h-[130px] resize-none rounded-xl text-sm"
                />
              </div>
              <Button
                onClick={createConversation}
                disabled={!firstMessage.trim() || isSending}
                className="w-full gap-2 rounded-xl h-11"
              >
                {isSending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Envoyer le message
                  </>
                )}
              </Button>
            </div>
          )}

          {/* ── CHAT ── */}
          {view === "chat" && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-muted/20">
                {isLoading && !activeConvo?.messages?.length ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    {/* Date separator */}
                    <div className="flex items-center gap-2 py-1">
                      <div className="flex-1 h-px bg-border" />
                      <span className="text-[10px] text-muted-foreground px-2">Conversation</span>
                      <div className="flex-1 h-px bg-border" />
                    </div>

                    {activeConvo?.messages?.map((msg, i) => {
                      const isOwn = msg.senderRole === "user";
                      return (
                        <div
                          key={msg._id ?? i}
                          className={`flex items-end gap-2 ${isOwn ? "justify-end" : "justify-start"}`}
                        >
                          {!isOwn && (
                            <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center shrink-0 mb-0.5">
                              <Headphones className="h-3.5 w-3.5 text-primary-foreground" />
                            </div>
                          )}
                          <div className="max-w-[78%] space-y-1">
                            {!isOwn && i === 0 && (
                              <p className="text-[10px] text-muted-foreground ml-1">
                                Support Qwicko
                              </p>
                            )}
                            <div
                              className={`px-3 py-2 rounded-2xl text-sm leading-relaxed break-words ${
                                isOwn
                                  ? "bg-primary text-primary-foreground rounded-br-sm"
                                  : "bg-background text-foreground rounded-bl-sm border border-border/60 shadow-sm"
                              }`}
                            >
                              {msg.content}
                            </div>
                            <div
                              className={`flex items-center gap-1 ${isOwn ? "justify-end" : "justify-start"}`}
                            >
                              <span className="text-[10px] text-muted-foreground">
                                {timeLabel(msg.createdAt)}
                              </span>
                              {isOwn &&
                                (msg.readAt ? (
                                  <CheckCheck className="h-3 w-3 text-primary" />
                                ) : (
                                  <Clock className="h-3 w-3 text-muted-foreground/60" />
                                ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input bar */}
              {activeConvo?.status === "open" ? (
                <div className="border-t bg-background p-3 flex items-center gap-2 shrink-0">
                  <Input
                    ref={inputRef}
                    placeholder="Votre message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    disabled={isSending}
                    className="flex-1 rounded-full bg-muted border-0 text-sm h-10 focus-visible:ring-1"
                  />
                  <Button
                    size="icon"
                    onClick={sendMessage}
                    disabled={!message.trim() || isSending}
                    className="h-10 w-10 rounded-full shrink-0"
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ) : (
                <div className="border-t px-4 py-3 text-center shrink-0">
                  <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
                    Cette conversation a été fermée. Ouvrez-en une nouvelle si besoin.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
