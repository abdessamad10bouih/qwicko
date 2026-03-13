"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConversationList } from "./ConversationList";
import { NewConversationPanel } from "./NewConversationPanel";
import { ConversationThread } from "./ConversationThread";

interface Conversation {
  _id: string;
  subject: string;
  status: "open" | "closed";
  messages: any[];
  lastMessage: string;
  lastMessageAt: string;
  unreadByUser: number;
}

type Panel = "list" | "thread" | "new";

export function MessagesLayout() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const user = session?.user as any;

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvo, setActiveConvo] = useState<Conversation | null>(null);
  const [panel, setPanel] = useState<Panel>("list"); // mobile nav
  const [isLoading, setIsLoading] = useState(true);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (!res.ok) return;
      const data = await res.json();
      setConversations(data.conversations ?? []);
      // Keep active convo in sync
      if (activeConvo) {
        const updated = data.conversations?.find((c: Conversation) => c._id === activeConvo._id);
        if (updated) setActiveConvo((prev) => (prev ? { ...prev, ...updated } : updated));
      }
    } finally {
      setIsLoading(false);
    }
  }, [activeConvo?._id]);

  useEffect(() => {
    loadConversations();
    const t = setInterval(loadConversations, 15000);
    return () => clearInterval(t);
  }, [loadConversations]);

  // Redirect if not logged in
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  const handleSelectConvo = async (convo: Conversation) => {
    // Full fetch to get messages + mark read
    try {
      const res = await fetch(`/api/conversations/${convo._id}`);
      if (res.ok) {
        const data = await res.json();
        const full = data.conversation;
        setActiveConvo(full);
        setConversations((prev) =>
          prev.map((c) => (c._id === full._id ? { ...c, unreadByUser: 0 } : c))
        );
      }
    } catch (_) {
      setActiveConvo(convo);
    }
    setPanel("thread");
  };

  const handleConvoUpdate = useCallback((updated: Conversation) => {
    setActiveConvo(updated);
    setConversations((prev) =>
      prev.map((c) =>
        c._id === updated._id
          ? {
              ...c,
              lastMessage: updated.lastMessage,
              lastMessageAt: updated.lastMessageAt,
              unreadByUser: 0,
            }
          : c
      )
    );
  }, []);

  const handleNewCreated = (convo: Conversation) => {
    setConversations((prev) => [convo, ...prev]);
    setActiveConvo(convo);
    setPanel("thread");
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex w-full h-full bg-background rounded-2xl border overflow-hidden shadow-sm">
      {/* ── DESKTOP: side-by-side ── */}
      {/* LEFT — list */}
      <div className="hidden md:flex w-[320px] shrink-0 flex-col border-r">
        <ConversationList
          conversations={conversations}
          activeId={activeConvo?._id ?? null}
          onSelect={handleSelectConvo}
          onNewConversation={() => {
            setPanel("new");
            setActiveConvo(null);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* RIGHT — thread or new or empty */}
      <div className="hidden md:flex flex-1 flex-col min-w-0">
        {panel === "new" ? (
          <NewConversationPanel
            onCreated={handleNewCreated}
            onCancel={() => setPanel(activeConvo ? "thread" : "list")}
          />
        ) : activeConvo ? (
          <ConversationThread conversation={activeConvo} onUpdate={handleConvoUpdate} />
        ) : (
          <EmptyState onNew={() => setPanel("new")} />
        )}
      </div>

      {/* ── MOBILE: stacked panels ── */}
      <div className="flex md:hidden flex-1 flex-col min-w-0">
        {panel === "list" && (
          <ConversationList
            conversations={conversations}
            activeId={activeConvo?._id ?? null}
            onSelect={handleSelectConvo}
            onNewConversation={() => setPanel("new")}
            isLoading={isLoading}
          />
        )}
        {panel === "new" && (
          <NewConversationPanel onCreated={handleNewCreated} onCancel={() => setPanel("list")} />
        )}
        {panel === "thread" && activeConvo && (
          <ConversationThread
            conversation={activeConvo}
            onUpdate={handleConvoUpdate}
            onBack={() => setPanel("list")}
          />
        )}
      </div>
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 text-center p-8">
      <div className="relative">
        <div className="h-24 w-24 rounded-3xl bg-primary/10 flex items-center justify-center">
          <MessageCircle className="h-12 w-12 text-primary/60" />
        </div>
        <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-green-500 flex items-center justify-center">
          <span className="h-3 w-3 rounded-full bg-white animate-pulse" />
        </div>
      </div>
      <div className="max-w-xs">
        <h2 className="text-xl font-bold text-foreground">Support Qwicko</h2>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          Sélectionnez une conversation ou démarrez-en une nouvelle. Notre équipe est disponible
          pour vous aider.
        </p>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button onClick={onNew} className="gap-2 rounded-full px-6">
          Démarrer une conversation
        </Button>
        <p className="text-xs text-muted-foreground">Réponse habituelle en moins de 24h</p>
      </div>
    </div>
  );
}
