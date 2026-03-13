"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Camera, Loader2, Check, X, User, MapPin,
  Phone, Mail, Lock, Eye, EyeOff, Save,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// ── Types ──────────────────────────────────────────────────────
interface ProfileData {
  username:    string;
  email:       string;
  profile: {
    name:       string;
    address:    string;
    postalCode: string;
    city:       string;
    phone:      string;
    avatar:     string;
    country:    { code: string; label: string } | null;
  };
}

// ── Avatar uploader ────────────────────────────────────────────
function AvatarUploader({
  current, displayName, onUploaded,
}: {
  current: string; displayName: string; onUploaded: (url: string) => void;
}) {
  const inputRef                        = useRef<HTMLInputElement>(null);
  const [preview,    setPreview]        = useState(current);
  const [uploading,  setUploading]      = useState(false);
  const [error,      setError]          = useState<string | null>(null);
  const [success,    setSuccess]        = useState(false);

  const initials = displayName.split(/[\s@]/).map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) { setError("Fichier invalide."); return; }
    if (file.size > 5 * 1024 * 1024)    { setError("Max 5 Mo."); return; }

    // Instant local preview
    const local = URL.createObjectURL(file);
    setPreview(local);
    setError(null);
    setUploading(true);
    setSuccess(false);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/profile/avatar", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur upload.");
      setPreview(data.avatarUrl);
      onUploaded(data.avatarUrl);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
      setPreview(current); // revert on fail
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <Avatar className="h-28 w-28 ring-4 ring-background shadow-xl">
          <AvatarImage src={preview} alt={displayName} className="object-cover" />
          <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>

        {/* Overlay */}
        <button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="absolute inset-0 rounded-full bg-black/50 flex flex-col items-center justify-center
                     opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          {uploading
            ? <Loader2 className="h-6 w-6 text-white animate-spin" />
            : <Camera className="h-6 w-6 text-white" />
          }
          {!uploading && <span className="text-[10px] text-white mt-1 font-semibold">Changer</span>}
        </button>

        {/* Success ring */}
        {success && (
          <div className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full bg-green-500
                          flex items-center justify-center shadow-md">
            <Check className="h-4 w-4 text-white" />
          </div>
        )}

        {/* Upload ring animation */}
        {uploading && (
          <div className="absolute inset-0 rounded-full border-4 border-primary/30
                          border-t-primary animate-spin pointer-events-none" />
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
      />

      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">{displayName}</p>
        <p className="text-xs text-muted-foreground mt-0.5">JPG, PNG ou WebP · max 5 Mo</p>
      </div>

      {error && (
        <p className="text-xs text-destructive flex items-center gap-1">
          <X className="h-3 w-3" /> {error}
        </p>
      )}
    </div>
  );
}

// ── Field row ──────────────────────────────────────────────────
function Field({
  label, id, value, onChange, type = "text", placeholder, disabled, icon: Icon,
}: {
  label: string; id: string; value: string;
  onChange: (v: string) => void; type?: string;
  placeholder?: string; disabled?: boolean;
  icon?: React.ElementType;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        )}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={Icon ? "pl-9" : ""}
        />
      </div>
    </div>
  );
}

// ── Password section ───────────────────────────────────────────
function PasswordSection() {
  const [current,  setCurrent]  = useState("");
  const [next,     setNext]     = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [show,     setShow]     = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async () => {
    if (!current || !next || !confirm) { setMsg({ type: "err", text: "Tous les champs sont requis." }); return; }
    if (next.length < 8)               { setMsg({ type: "err", text: "8 caractères minimum." }); return; }
    if (next !== confirm)              { setMsg({ type: "err", text: "Les mots de passe ne correspondent pas." }); return; }

    setLoading(true);
    setMsg(null);
    try {
      const res  = await fetch("/api/profile/password", {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur.");
      setMsg({ type: "ok", text: "Mot de passe mis à jour !" });
      setCurrent(""); setNext(""); setConfirm("");
    } catch (err: any) {
      setMsg({ type: "err", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {[
        { id: "current", label: "Mot de passe actuel", val: current, set: setCurrent },
        { id: "new",     label: "Nouveau mot de passe", val: next,    set: setNext    },
        { id: "confirm", label: "Confirmer",            val: confirm, set: setConfirm },
      ].map(({ id, label, val, set }) => (
        <div key={id} className="space-y-1.5">
          <Label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id={id}
              type={show ? "text" : "password"}
              value={val}
              onChange={e => set(e.target.value)}
              className="pl-9 pr-10"
            />
            <button
              type="button"
              onClick={() => setShow(s => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      ))}

      {msg && (
        <p className={`text-xs flex items-center gap-1 ${msg.type === "ok" ? "text-green-600" : "text-destructive"}`}>
          {msg.type === "ok" ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
          {msg.text}
        </p>
      )}

      <Button onClick={handleSubmit} disabled={loading} size="sm" variant="outline" className="w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
        Mettre à jour le mot de passe
      </Button>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────
export default function SettingsPage() {
  const { data: session, update: updateSession } = useSession();

  const [profile,  setProfile]  = useState<ProfileData | null>(null);
  const [form,     setForm]     = useState<any>({});
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch("/api/profile");
        const data = await res.json();
        setProfile(data.user);
        setForm({
          username:   data.user.username   ?? "",
          name:       data.user.profile?.name       ?? "",
          address:    data.user.profile?.address    ?? "",
          postalCode: data.user.profile?.postalCode ?? "",
          city:       data.user.profile?.city       ?? "",
          phone:      data.user.profile?.phone      ?? "",
        });
      } catch {
        setError("Impossible de charger le profil.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (key: string) => (val: string) => setForm((f: any) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res  = await fetch("/api/profile", {
        method:  "PATCH",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur.");
      setProfile(data.user);
      setSaved(true);
      // Refresh session so navbar/header reflects new username
      await updateSession();
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const displayName = form.name || form.username || profile?.email || "Utilisateur";
  const avatarUrl   = profile?.profile?.avatar ?? "";

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-8 space-y-6">

      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Paramètres</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gérez vos informations personnelles et votre sécurité
        </p>
      </div>

      {/* Avatar + identity */}
      <Card className="rounded-2xl border-0 shadow-md py-0">
        <CardHeader className="pb-0 pt-6 px-6">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <User className="h-4 w-4" /> Photo de profil
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6 pt-4">
          <AvatarUploader
            current={avatarUrl}
            displayName={displayName}
            onUploaded={url => setProfile(p => p ? { ...p, profile: { ...p.profile, avatar: url } } : p)}
          />
        </CardContent>
      </Card>

      {/* Personal info */}
      <Card className="rounded-2xl border-0 shadow-md py-0">
        <CardHeader className="pb-0 pt-6 px-6">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <User className="h-4 w-4" /> Informations personnelles
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6 pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nom d'utilisateur" id="username" value={form.username}
              onChange={set("username")} icon={User} placeholder="ex: jean_dupont" />
            <Field label="Nom complet" id="name" value={form.name}
              onChange={set("name")} icon={User} placeholder="ex: Jean Dupont" />
          </div>

          {/* Email — read only */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Adresse e-mail
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={profile?.email ?? ""} disabled className="pl-9 bg-muted/40 cursor-not-allowed" />
            </div>
            <p className="text-[11px] text-muted-foreground">
              L&apos;adresse e-mail ne peut pas être modifiée ici.
            </p>
          </div>

          <Field label="Téléphone" id="phone" value={form.phone}
            onChange={set("phone")} icon={Phone} placeholder="ex: 079 123 45 67" />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-0 shadow-md py-0">
        <CardHeader className="pb-0 pt-6 px-6">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Adresse
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6 pt-4 space-y-4">
          <Field label="Rue et numéro" id="address" value={form.address}
            onChange={set("address")} icon={MapPin} placeholder="ex: Rue du Lac 12" />

          <div className="grid grid-cols-2 gap-4">
            <Field label="Code postal" id="postalCode" value={form.postalCode}
              onChange={set("postalCode")} placeholder="ex: 1200" />
            <Field label="Ville" id="city" value={form.city}
              onChange={set("city")} placeholder="ex: Genève" />
          </div>

          {profile?.profile?.country && (
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Pays
              </Label>
              <Badge variant="secondary" className="text-sm px-3 py-1 rounded-full">
                {profile.profile.country.label}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save button */}
      {error && (
        <p className="text-sm text-destructive flex items-center gap-1.5 bg-destructive/10 px-4 py-2.5 rounded-xl">
          <X className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <Button
        onClick={handleSave}
        disabled={saving}
        className="w-full h-12 rounded-xl text-base font-semibold"
      >
        {saving  ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> :
         saved   ? <Check   className="h-5 w-5 mr-2" />              :
                   <Save    className="h-5 w-5 mr-2" />}
        {saving ? "Enregistrement..." : saved ? "Enregistré !" : "Enregistrer les modifications"}
      </Button>

      {/* Password */}
      <Card className="rounded-2xl border-0 shadow-md py-0">
        <CardHeader className="pb-0 pt-6 px-6">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="h-4 w-4" /> Mot de passe
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6 pt-4">
          <PasswordSection />
        </CardContent>
      </Card>

    </div>
  );
}