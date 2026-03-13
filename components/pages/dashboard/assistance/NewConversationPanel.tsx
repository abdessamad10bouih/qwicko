"use client";

import { useState } from "react";
import { Send, Loader2, ArrowLeft, HelpCircle, Package, CreditCard, Shield, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  onCreated: (convo: any) => void;
  onCancel: () => void;
}

const QUICK_SUBJECTS = [
  { icon: Package, label: "Problème avec une enchère" },
  { icon: CreditCard, label: "Question de paiement" },
  { icon: Shield, label: "Signaler un problème" },
  { icon: HelpCircle, label: "Question générale" },
  { icon: MoreHorizontal, label: "Autre" },
];

export function NewConversationPanel({ onCreated, onCancel }: Props) {
  const [subject, setSubject]           = useState("");
  const [message, setMessage]           = useState("");
  const [isSending, setIsSending]       = useState(false);
  const [error, setError]               = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!message.trim()) { setError("Le message est requis."); return; }
    setError(null);
    setIsSending(true);
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim() || "Assistance générale",
          firstMessage: message.trim(),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Erreur lors de l'envoi.");
      }
      const data = await res.json();
      onCreated(data.conversation);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full">

      {/* Header */}
      <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-background shrink-0">
        <button onClick={onCancel} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <p className="font-semibold text-sm">Nouvelle demande</p>
          <p className="text-xs text-muted-foreground">Notre équipe vous répond rapidement</p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">

        {/* Quick subject pills */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
            Sujet
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_SUBJECTS.map((s) => {
              const Icon = s.icon;
              const isActive = subject === s.label;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSubject(isActive ? "" : s.label)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-muted-foreground hover:border-primary hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {s.label}
                </button>
              );
            })}
          </div>
          {/* Custom subject */}
          <Input
            placeholder="Ou tapez un sujet personnalisé..."
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-2 rounded-xl text-sm"
          />
        </div>

        {/* Message */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-foreground uppercase tracking-wider">
            Votre message <span className="text-destructive">*</span>
          </label>
          <Textarea
            placeholder="Décrivez votre situation en détail. Plus vous donnez d'informations, plus nous pourrons vous aider rapidement et précisément."
            value={message}
            onChange={(e) => { setMessage(e.target.value); setError(null); }}
            className="min-h-[160px] resize-none rounded-xl text-sm"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        {/* Tips */}
        <div className="rounded-xl bg-muted/50 border border-border/60 p-4 space-y-2">
          <p className="text-xs font-semibold text-foreground">💡 Conseils pour une réponse rapide</p>
          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
            <li>Mentionnez le numéro de l&apos;enchère concernée si applicable</li>
            <li>Décrivez les étapes qui ont mené au problème</li>
            <li>Joignez des captures d&apos;écran si possible (mentionnez-les)</li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t bg-background p-4 shrink-0">
        <Button
          onClick={handleSubmit}
          disabled={!message.trim() || isSending}
          className="w-full h-11 gap-2 rounded-xl"
        >
          {isSending
            ? <><Loader2 className="h-4 w-4 animate-spin" />Envoi en cours...</>
            : <><Send className="h-4 w-4" />Envoyer le message</>}
        </Button>
      </div>
    </div>
  );
}