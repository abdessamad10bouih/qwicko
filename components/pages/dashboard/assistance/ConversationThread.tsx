"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Loader2, CheckCheck, Clock, Headphones,
  ArrowLeft, CheckCircle2, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

interface Props {
  conversation: Conversation;
  onUpdate: (c: Conversation) => void;
  onBack?: () => void;        // mobile: go back to list
}

function timeLabel(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "maintenant";
  if (mins < 60) return `${mins}m`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h`;
  return d.toLocaleDateString("fr-CH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function groupByDate(messages: Message[]) {
  const groups: { label: string; messages: Message[] }[] = [];
  messages.forEach((msg) => {
    const d = new Date(msg.createdAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    let label: string;
    if (d.toDateString() === today.toDateString()) label = "Aujourd'hui";
    else if (d.toDateString() === yesterday.toDateString()) label = "Hier";
    else label = d.toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" });

    const last = groups[groups.length - 1];
    if (last?.label === label) last.messages.push(msg);
    else groups.push({ label, messages: [msg] });
  });
  return groups;
}

export function ConversationThread({ conversation, onUpdate, onBack }: Props) {
  const [message, setMessage]   = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLInputElement>(null);
  const pollRef        = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = useCallback(() =>
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), []);

  // Poll for new messages every 5s
  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/conversations/${conversation._id}`);
      if (res.ok) {
        const data = await res.json();
        onUpdate(data.conversation);
      }
    } catch (_) {}
  }, [conversation._id, onUpdate]);

  useEffect(() => {
    pollRef.current = setInterval(poll, 5000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [poll]);

  useEffect(() => { scrollToBottom(); }, [conversation.messages?.length, scrollToBottom]);

  const sendMessage = async () => {
    if (!message.trim() || isSending || conversation.status === "closed") return;
    const text = message.trim();
    setMessage("");
    setIsSending(true);

    // Optimistic message
    const tempMsg: Message = {
      _id: `temp-${Date.now()}`,
      senderId: "me",
      senderRole: "user",
      content: text,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    onUpdate({ ...conversation, messages: [...conversation.messages, tempMsg] });

    try {
      const res = await fetch(`/api/conversations/${conversation._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdate(data.conversation);
      }
    } finally {
      setIsSending(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const groups = groupByDate(conversation.messages ?? []);

  return (
    <div className="flex flex-col h-full">

      {/* Thread header */}
      <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-background shrink-0">
        {onBack && (
          <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors shrink-0 mr-1">
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <Headphones className="h-4.5 w-4.5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{conversation.subject}</p>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 text-[10px] font-medium ${
              conversation.status === "open" ? "text-green-600" : "text-muted-foreground"
            }`}>
              {conversation.status === "open"
                ? <><span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />Support en ligne</>
                : "Conversation fermée"
              }
            </span>
          </div>
        </div>
        <Badge
          variant={conversation.status === "open" ? "default" : "secondary"}
          className="text-[10px] px-2 py-0.5 rounded-full shrink-0"
        >
          {conversation.status === "open" ? "Ouvert" : "Fermé"}
        </Badge>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-muted/10">
        {/* Intro banner */}
        <div className="flex items-start gap-2.5 bg-primary/5 border border-primary/10 rounded-xl p-3.5">
          <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Bienvenue dans votre conversation avec le support Qwicko.
            Notre équipe vous répondra dans les plus brefs délais, généralement en moins de 24h.
          </p>
        </div>

        {groups.map((group) => (
          <div key={group.label} className="space-y-3">
            {/* Date separator */}
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-border" />
              <span className="text-[10px] text-muted-foreground px-2 shrink-0">{group.label}</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {group.messages.map((msg, i) => {
              const isOwn  = msg.senderRole === "user";
              const isTemp = msg._id?.startsWith("temp-");

              return (
                <div key={msg._id ?? i} className={`flex items-end gap-2.5 ${isOwn ? "justify-end" : "justify-start"}`}>
                  {/* Admin avatar */}
                  {!isOwn && (
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shrink-0 mb-1">
                      <Headphones className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}

                  <div className={`max-w-[72%] space-y-1`}>
                    {/* Sender label — first admin message */}
                    {!isOwn && i === 0 && (
                      <p className="text-[10px] text-muted-foreground ml-1 font-medium">Support Qwicko</p>
                    )}

                    {/* Bubble */}
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                      isOwn
                        ? `bg-primary text-primary-foreground rounded-br-sm ${isTemp ? "opacity-70" : ""}`
                        : "bg-background text-foreground rounded-bl-sm border border-border/60 shadow-sm"
                    }`}>
                      {msg.content}
                    </div>

                    {/* Timestamp + read receipt */}
                    <div className={`flex items-center gap-1 ${isOwn ? "justify-end" : "justify-start"}`}>
                      <span className="text-[10px] text-muted-foreground">{timeLabel(msg.createdAt)}</span>
                      {isOwn && !isTemp && (
                        msg.readAt
                          ? <CheckCheck className="h-3 w-3 text-primary" aria-label="Lu" />
                          : <Clock className="h-3 w-3 text-muted-foreground/50" aria-label="Envoyé" />
                      )}
                      {isTemp && <Loader2 className="h-3 w-3 text-muted-foreground/50 animate-spin" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      {conversation.status === "open" ? (
        <div className="border-t bg-background px-4 py-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <Input
              ref={inputRef}
              placeholder="Écrire un message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
              }}
              disabled={isSending}
              className="flex-1 rounded-full bg-muted border-0 text-sm h-11 focus-visible:ring-1 px-4"
            />
            <Button
              size="icon"
              onClick={sendMessage}
              disabled={!message.trim() || isSending}
              className="h-11 w-11 rounded-full shrink-0"
            >
              {isSending
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
            Appuyez sur Entrée pour envoyer
          </p>
        </div>
      ) : (
        <div className="border-t bg-muted/30 px-5 py-4 shrink-0">
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <p>Cette conversation a été résolue et fermée par notre équipe.</p>
          </div>
        </div>
      )}
    </div>
  );
}