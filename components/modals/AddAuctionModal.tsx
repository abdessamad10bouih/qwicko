"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Plus, Upload, X, ImagePlus, ChevronRight, ChevronLeft,
  MapPin, Loader2, Pencil,
} from "lucide-react";
import { ProductInterface } from "@/types";

const CATEGORIES = [
  "Antiques", "Art", "Bijoux", "Collections", "Électroniques",
  "Games", "Livres", "Mode", "Musique", "Sport", "Véhicules", "Autres",
];

const STEPS = [
  { label: "Informations", number: 1 },
  { label: "Prix",         number: 2 },
  { label: "Images",       number: 3 },
];

const DURATION_PRESETS = [
  { label: "1h",  hours: 1   },
  { label: "6h",  hours: 6   },
  { label: "12h", hours: 12  },
  { label: "24h", hours: 24  },
  { label: "3j",  hours: 72  },
  { label: "7j",  hours: 168 },
];

interface AuctionForm {
  titre: string;
  categorie: string;
  description: string;
  condition: string;
  envoiPostal: boolean;
  retraitSurPlace: boolean;
  codePostal: string;
  prixDeDepart: number;
  incrementMin: number;
  expirationDate: string;
  images: File[];
  existingImageUrls: string[];
}

const makeBlank = (postalCode = ""): AuctionForm => ({
  titre: "", categorie: "", description: "", condition: "",
  envoiPostal: false, retraitSurPlace: false,
  codePostal: postalCode,
  prixDeDepart: 1, incrementMin: 1,
  expirationDate: "",
  images: [], existingImageUrls: [],
});

interface Props {
  editItem?: ProductInterface | null;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export function AddauctionModal({ editItem, onSuccess, trigger }: Props) {
  const isEditMode = !!editItem;
  const { data: session } = useSession();
  const user = session?.user as any;

  const [open, setOpen]                   = useState(false);
  const [step, setStep]                   = useState(1);
  const [form, setForm]                   = useState<AuctionForm>(makeBlank(user?.profile?.postalCode));
  const [previews, setPreviews]           = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting]   = useState(false);
  const [submitError, setSubmitError]     = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pre-fill form whenever modal opens
  useEffect(() => {
    if (!open) return;
    if (isEditMode && editItem) {
      setForm({
        titre:             editItem.title                         ?? "",
        categorie:         editItem.category                      ?? "",
        description:       editItem.description                   ?? "",
        condition:         editItem.condition                    ?? "",
        envoiPostal:       editItem.deliveryOptions?.shipByMail   ?? false,
        retraitSurPlace:   editItem.deliveryOptions?.pickupOnSite ?? false,
        codePostal:        editItem.postalCode                    ?? "",
        prixDeDepart:      editItem.startingPrice                 ?? 1,
        incrementMin:      editItem.minIncrement                  ?? 1,
        expirationDate:    editItem.expirationDate
          ? new Date(editItem.expirationDate).toISOString().slice(0, 16)
          : "",
        images:            [],
        existingImageUrls: editItem.imageUrls ?? [],
      });
      setPreviews([]);
    } else {
      setForm(makeBlank(user?.profile?.postalCode));
    }
  }, [open]);

  const reset = () => {
    setStep(1);
    setForm(makeBlank(user?.profile?.postalCode));
    setPreviews([]);
    setSubmitError(null);
    setSubmitSuccess(false);
  };

  // Image helpers
  const totalImages = form.existingImageUrls.length + form.images.length;

  const handleImageAdd = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, 5 - totalImages);
    if (!newFiles.length) return;
    setForm((p) => ({ ...p, images: [...p.images, ...newFiles] }));
    setPreviews((p) => [...p, ...newFiles.map((f) => URL.createObjectURL(f))]);
  };

  const removeNewImage = (idx: number) => {
    URL.revokeObjectURL(previews[idx]);
    setForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }));
    setPreviews((p) => p.filter((_, i) => i !== idx));
  };

  const removeExistingImage = (idx: number) =>
    setForm((p) => ({ ...p, existingImageUrls: p.existingImageUrls.filter((_, i) => i !== idx) }));

  // Submit
  const handleSubmit = async () => {
    setSubmitError(null);
    if (!form.titre.trim())    { setSubmitError("Le titre est requis.");                       setStep(1); return; }
    if (!form.expirationDate)  { setSubmitError("Veuillez choisir une date de fin.");          setStep(2); return; }
    if (new Date(form.expirationDate) <= new Date()) { setSubmitError("La date de fin doit être dans le futur."); setStep(2); return; }
    if (totalImages === 0)     { setSubmitError("Veuillez ajouter au moins une image.");       setStep(3); return; }

    setIsSubmitting(true);
    try {
      // ── Safe JSON helper ──────────────────────────────────
      async function safeJson(r: Response) {
        const text = await r.text();
        if (!text) throw new Error(`Réponse vide du serveur (status ${r.status})`);
        try { return JSON.parse(text); } catch {
          throw new Error(`Réponse invalide du serveur: ${text.slice(0, 100)}`);
        }
      }

      let newUrls: string[] = [];
      if (form.images.length > 0) {
        const fd = new FormData();
        form.images.forEach((f) => fd.append("files", f));
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const uploadData = await safeJson(r);
        if (!r.ok) throw new Error(uploadData.error || "Erreur lors de l'upload des images.");
        newUrls = uploadData.urls;
      }

      const payload = {
        title:           form.titre,
        category:        form.categorie  || null,
        description:     form.description,
        condition:       form.condition || null,
        deliveryOptions: { shipByMail: form.envoiPostal, pickupOnSite: form.retraitSurPlace },
        postalCode:      form.codePostal || null,
        startingPrice:   form.prixDeDepart,
        minIncrement:    form.incrementMin,
        expirationDate:  new Date(form.expirationDate).toISOString(),
        imageUrls:       [...form.existingImageUrls, ...newUrls],
      };

      const res = await fetch(
        isEditMode ? `/api/items/${editItem!._id}` : "/api/items",
        { method: isEditMode ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }
      );
      const resData = await safeJson(res);
      if (!res.ok) throw new Error(resData.error || "Erreur serveur.");

      setSubmitSuccess(true);
      onSuccess?.();
      setTimeout(() => { setOpen(false); reset(); }, 1200);
    } catch (err: any) {
      setSubmitError(err.message || "Une erreur est survenue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextPrice = form.prixDeDepart + form.incrementMin;
  const hasBids   = isEditMode && (editItem!.bidHistory?.length ?? 0) > 0;

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="lg" className="gap-2">
            <Plus className="h-5 w-5" /> Nouvelle enchère
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[540px] p-0 gap-0 overflow-hidden">

        {/* Step indicator */}
        <div className="flex items-center border-b bg-muted/40 px-6 py-4">
          {STEPS.map((s, i) => (
            <div key={s.number} className="flex items-center flex-1">
              <div className="flex items-center gap-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${step >= s.number ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {s.number}
                </div>
                <span className={`text-sm font-medium hidden sm:inline transition-colors ${step >= s.number ? "text-foreground" : "text-muted-foreground"}`}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`mx-3 h-px flex-1 transition-colors ${step > s.number ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        <DialogHeader className="px-6 pt-5 pb-0">
          <DialogTitle>
            {isEditMode && <span className="text-muted-foreground mr-1">Modifier —</span>}
            {step === 1 && "Informations générales"}
            {step === 2 && "Prix & enchères"}
            {step === 3 && "Images du produit"}
          </DialogTitle>
        </DialogHeader>

        {submitError && (
          <div className="mx-6 mt-4 rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">{submitError}</div>
        )}
        {submitSuccess && (
          <div className="mx-6 mt-4 rounded-md bg-green-50 px-4 py-2 text-sm text-green-700 border border-green-200">
            ✓ {isEditMode ? "Modifications enregistrées !" : "Article créé avec succès !"}
          </div>
        )}

        <div className="px-6 py-5 space-y-5 min-h-[320px]">

          {/* STEP 1 — Informations */}
          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="titre">Titre</Label>
                <Input id="titre" placeholder="Ex: Montre vintage Omega 1960" value={form.titre}
                  onChange={(e) => setForm((p) => ({ ...p, titre: e.target.value }))} disabled={isSubmitting} />
              </div>
              <div className="space-y-2">
                <Label>Catégorie</Label>
                <Select value={form.categorie} onValueChange={(v) => setForm((p) => ({ ...p, categorie: v }))} disabled={isSubmitting}>
                  <SelectTrigger><SelectValue placeholder="Choisir une catégorie" /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea id="desc" placeholder="Décrivez votre article..." className="min-h-[100px] resize-none"
                  value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} disabled={isSubmitting} />
              </div>
              <div className="space-y-2">
                <Label>État du produit</Label>
                <Select value={form.condition} onValueChange={(v) => setForm((p) => ({ ...p, condition: v }))} disabled={isSubmitting}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner l'état" /></SelectTrigger>
                  <SelectContent>
                    {["Neuf", "Comme neuf", "Excellent état", "Très bon état", "Bon état", "État correct"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <Label>Livraison</Label>
                <div className="flex flex-col gap-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <Checkbox checked={form.envoiPostal} onCheckedChange={(v) => setForm((p) => ({ ...p, envoiPostal: v === true }))} disabled={isSubmitting} />
                    <span className="text-sm">Envoi postal (colis/lettre)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <Checkbox checked={form.retraitSurPlace} onCheckedChange={(v) => setForm((p) => ({ ...p, retraitSurPlace: v === true }))} disabled={isSubmitting} />
                    <span className="text-sm">Retrait sur place</span>
                  </label>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="codePostal">Code postal</Label>
                <div className="flex items-center gap-2 rounded-md border bg-background px-3 py-2">
                  <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                  <Input id="codePostal" placeholder="Ex: 1200" value={form.codePostal}
                    onChange={(e) => setForm((p) => ({ ...p, codePostal: e.target.value }))}
                    disabled={isSubmitting} className="border-0 p-0 h-auto focus-visible:ring-0 shadow-none" />
                </div>
              </div>
            </>
          )}

          {/* STEP 2 — Prix */}
          {step === 2 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="prix">Prix de départ (CHF)</Label>
                {hasBids && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                    Des enchères ont été placées — le prix ne peut plus être modifié.
                  </p>
                )}
                <Input id="prix" type="number" min={1} value={form.prixDeDepart}
                  onChange={(e) => setForm((p) => ({ ...p, prixDeDepart: Math.max(1, Number(e.target.value) || 1) }))}
                  disabled={isSubmitting || hasBids} />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Incrément minimum</Label>
                  <span className="text-sm font-semibold text-primary">{form.incrementMin} CHF</span>
                </div>
                <Slider min={1} max={50} step={1} value={[form.incrementMin]}
                  onValueChange={([v]) => setForm((p) => ({ ...p, incrementMin: v }))} disabled={isSubmitting} />
                <div className="flex justify-between text-xs text-muted-foreground"><span>1 CHF</span><span>50 CHF</span></div>
              </div>
              <div className="rounded-lg border bg-muted/50 p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Prochaine enchère minimale</p>
                <p className="text-2xl font-bold text-primary">{nextPrice} CHF</p>
              </div>
              <div className="space-y-3">
                <Label>Date et heure de fin</Label>
                <div className="flex flex-wrap gap-2">
                  {DURATION_PRESETS.map((preset) => {
                    const iso = new Date(Date.now() + preset.hours * 3600 * 1000).toISOString().slice(0, 16);
                    return (
                      <button key={preset.label} type="button" disabled={isSubmitting}
                        onClick={() => setForm((p) => ({ ...p, expirationDate: iso }))}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          form.expirationDate === iso
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-muted-foreground border-border hover:border-primary hover:text-foreground"}`}>
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <Input type="datetime-local" value={form.expirationDate}
                  min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)}
                  onChange={(e) => setForm((p) => ({ ...p, expirationDate: e.target.value }))} disabled={isSubmitting} />
                {form.expirationDate && (
                  <p className="text-xs text-muted-foreground">
                    ⏱ Se termine le{" "}
                    <span className="font-medium text-foreground">
                      {new Date(form.expirationDate).toLocaleString("fr-CH", {
                        weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
                      })}
                    </span>
                  </p>
                )}
              </div>
            </>
          )}

          {/* STEP 3 — Images */}
          {step === 3 && (
            <>
              <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden"
                onChange={(e) => handleImageAdd(e.target.files)} />
              {totalImages < 5 && (
                <div onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); handleImageAdd(e.dataTransfer.files); }}
                  className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/30 p-8 cursor-pointer transition-colors hover:border-primary/50 hover:bg-muted/50">
                  <ImagePlus className="h-10 w-10 text-muted-foreground/50" />
                  <div className="text-center">
                    <p className="text-sm font-medium">Glissez vos images ici</p>
                    <p className="text-xs text-muted-foreground">ou cliquez pour parcourir ({totalImages}/5)</p>
                  </div>
                </div>
              )}
              {totalImages > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {form.existingImageUrls.map((url, i) => (
                    <div key={`ex-${i}`} className="relative group aspect-square rounded-lg overflow-hidden border bg-muted">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button type="button" onClick={() => removeExistingImage(i)} disabled={isSubmitting}
                        className="absolute top-1 right-1 rounded-full bg-background/80 p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-destructive-foreground">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  {previews.map((src, i) => (
                    <div key={`nw-${i}`} className="relative group aspect-square rounded-lg overflow-hidden border bg-muted ring-2 ring-primary/40">
                      <img src={src} alt="" className="h-full w-full object-cover" />
                      <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded font-medium">Nouveau</span>
                      <button type="button" onClick={() => removeNewImage(i)} disabled={isSubmitting}
                        className="absolute top-1 right-1 rounded-full bg-background/80 p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-destructive-foreground">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t px-6 py-4">
          <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 1 || isSubmitting} className="gap-1">
            <ChevronLeft className="h-4 w-4" /> Précédent
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={isSubmitting} className="gap-1">
              Suivant <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting || submitSuccess}>
              {isSubmitting ? (
                <><Loader2 className="h-4 w-4 mr-1 animate-spin" />En cours...</>
              ) : isEditMode ? (
                <><Pencil className="h-4 w-4 mr-1" />Enregistrer les modifications</>
              ) : (
                <><Upload className="h-4 w-4 mr-1" />Créer l&apos;enchère</>
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}