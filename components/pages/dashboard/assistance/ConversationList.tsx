"use client";

import { MessageCircle, Plus, Search, X, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface Conversation {
  _id: string;
  subject: string;
  status: "open" | "closed";
  lastMessage: string;
  lastMessageAt: string;
  unreadByUser: number;
  messages: any[];
}

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (c: Conversation) => void;
  onNewConversation: () => void;
  isLoading: boolean;
}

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

export function ConversationList({
  conversations, activeId, onSelect, onNewConversation, isLoading,
}: Props) {
  const [search, setSearch]               = useState("");
  const [filter, setFilter]               = useState<"all" | "open" | "closed">("all");

  const filtered = conversations
    .filter((c) => filter === "all" || c.status === filter)
    .filter((c) =>
      !search ||
      c.subject.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(search.toLowerCase())
    );

  const totalUnread = conversations.reduce((n, c) => n + (c.unreadByUser ?? 0), 0);

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="p-4 border-b space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-foreground">Messages</h1>
            <p className="text-xs text-muted-foreground">
              {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
              {totalUnread > 0 && (
                <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold">
                  {totalUnread}
                </span>
              )}
            </p>
          </div>
          <Button size="sm" onClick={onNewConversation} className="gap-1.5 rounded-full h-8 px-3">
            <Plus className="h-3.5 w-3.5" />
            Nouveau
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs rounded-lg"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          {(["all", "open", "closed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`flex-1 text-[11px] font-medium py-1 rounded-md transition-colors ${
                filter === f
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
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
          <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
            <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center">
              <MessageCircle className="h-7 w-7 text-muted-foreground/40" />
            </div>
            <div>
              <p className="font-semibold text-sm">
                {search ? "Aucun résultat" : "Aucune conversation"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {search
                  ? "Essayez un autre terme"
                  : "Contactez notre équipe pour de l'aide"}
              </p>
            </div>
            {!search && (
              <Button size="sm" variant="outline" onClick={onNewConversation} className="gap-1.5 rounded-full mt-1">
                <Plus className="h-3.5 w-3.5" /> Démarrer une conversation
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map((convo) => {
              const isActive  = activeId === convo._id;
              const hasUnread = convo.unreadByUser > 0;

              return (
                <button key={convo._id} onClick={() => onSelect(convo)}
                  className={`w-full flex items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                    isActive
                      ? "bg-primary/8 border-r-2 border-primary"
                      : "hover:bg-muted/50"
                  }`}>
                  {/* Icon */}
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    hasUnread ? "bg-primary" : isActive ? "bg-primary/20" : "bg-muted"
                  }`}>
                    <MessageCircle className={`h-4.5 w-4.5 ${
                      hasUnread ? "text-primary-foreground" : isActive ? "text-primary" : "text-muted-foreground"
                    }`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm leading-tight truncate ${hasUnread ? "font-bold" : "font-medium"}`}>
                        {convo.subject}
                      </p>
                      <span className="text-[10px] text-muted-foreground shrink-0 mt-0.5">
                        {timeLabel(convo.lastMessageAt)}
                      </span>
                    </div>

                    <p className={`text-xs mt-0.5 truncate ${
                      hasUnread ? "text-foreground font-medium" : "text-muted-foreground"
                    }`}>
                      {convo.lastMessage || "Aucun message"}
                    </p>

                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className={`inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${
                        convo.status === "open"
                          ? "bg-green-500/15 text-green-700"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {convo.status === "open"
                          ? <><span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />Ouvert</>
                          : "Fermé"
                        }
                      </span>
                      {hasUnread && (
                        <span className="h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                          {convo.unreadByUser}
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