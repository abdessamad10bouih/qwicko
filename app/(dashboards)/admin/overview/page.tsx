"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  Users,
  ShoppingBag,
  TrendingUp,
  Gavel,
  Crown,
  UserCheck,
  Globe,
  MapPin,
} from "lucide-react";
import { Map, MapControls, useMap } from "@/components/ui/map";
import AdminUsersTable from "@/components/pages/admin/Adminuserstable";

// ── Types ──────────────────────────────────────────────────────
interface GlobalStats {
  totalUsers: number;
  verifiedUsers: number;
  adminUsers: number;
  totalItems: number;
  activeItems: number;
  soldItems: number;
  totalVolume: number;
}

interface GeoFeature {
  type: "Feature";
  properties: { code: string; count: number };
  geometry: { type: "Point"; coordinates: [number, number] };
}

interface GeoData {
  type: "FeatureCollection";
  features: GeoFeature[];
  total: number;
  countries: number;
}

// ── Stat card ──────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-3 hover:border-border/80 transition-colors">
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-black text-foreground tabular-nums">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
        {sub && <p className="text-xs text-muted-foreground/60 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ── Map marker layer — rendered as overlay divs ────────────────
// GeoLayer uses useMap() to access the MapLibre instance and add a GeoJSON source + layers.
function UsersMapLayer({ geoData }: { geoData: GeoData | null }) {
  if (!geoData) return null;

  // Top 5 countries for the legend
  const top5 = [...geoData.features]
    .sort((a, b) => b.properties.count - a.properties.count)
    .slice(0, 5);

  return (
    <div className="absolute bottom-4 left-4 z-10 bg-background/90 backdrop-blur-sm border border-border rounded-xl p-3 space-y-1.5 min-w-[160px]">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
        <Globe className="h-3 w-3" /> {geoData.countries} pays · {geoData.total} users
      </p>
      {top5.map((f) => (
        <div key={f.properties.code} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-primary shrink-0" />
            <span className="text-xs text-foreground font-medium">{f.properties.code}</span>
          </div>
          <span className="text-xs font-bold text-primary tabular-nums">{f.properties.count}</span>
        </div>
      ))}
    </div>
  );
}

// ── Inner layer component — must be rendered INSIDE <Map> ──────
// useMap() gives access to the underlying MapLibre instance.
function GeoLayer({ geoData }: { geoData: GeoData | null }) {
  const { map } = useMap();

  useEffect(() => {
    if (!map || !geoData) return;

    function addLayers() {
      if (map?.getLayer("user-dots-halo")) map.removeLayer("user-dots-halo");
      if (map?.getLayer("user-dots")) map.removeLayer("user-dots");
      if (map?.getLayer("user-labels")) map.removeLayer("user-labels");
      if (map?.getSource("users-geo")) map.removeSource("users-geo");

      map?.addSource("users-geo", { type: "geojson", data: geoData as GeoData });

      map?.addLayer({
        id: "user-dots-halo",
        type: "circle",
        source: "users-geo",
        paint: {
          "circle-color": "hsl(38, 92%, 50%)",
          "circle-opacity": 0.18,
          "circle-blur": 0.8,
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["get", "count"],
            1,
            14,
            10,
            22,
            50,
            32,
            200,
            48,
          ],
        },
      });

      map?.addLayer({
        id: "user-dots",
        type: "circle",
        source: "users-geo",
        paint: {
          "circle-color": "hsl(38, 92%, 50%)",
          "circle-stroke-color": "hsl(38, 92%, 70%)",
          "circle-stroke-width": 1.5,
          "circle-opacity": 0.9,
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["get", "count"],
            1,
            5,
            10,
            9,
            50,
            14,
            200,
            20,
          ],
        },
      });

      map?.addLayer({
        id: "user-labels",
        type: "symbol",
        source: "users-geo",
        filter: [">", ["get", "count"], 1],
        layout: {
          "text-field": ["to-string", ["get", "count"]],
          "text-size": 10,
          "text-anchor": "center",
        },
        paint: { "text-color": "#000" },
      });
    }

    if (map.isStyleLoaded()) addLayers();
    else map.once("load", addLayers);

    return () => {
      // Cleanup on unmount
      try {
        if (map.getLayer("user-dots-halo")) map.removeLayer("user-dots-halo");
        if (map.getLayer("user-dots")) map.removeLayer("user-dots");
        if (map.getLayer("user-labels")) map.removeLayer("user-labels");
        if (map.getSource("users-geo")) map.removeSource("users-geo");
      } catch {
        /* map may already be destroyed */
      }
    };
  }, [map, geoData]);

  return null;
}

// ── Map wrapper ────────────────────────────────────────────────
function UsersWorldMap({ geoData }: { geoData: GeoData | null }) {
  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden">
      <Map center={[10, 20]} zoom={1.5} className="w-full h-full">
        <MapControls />
        <GeoLayer geoData={geoData} />
      </Map>
      <UsersMapLayer geoData={geoData} />
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────
export default function AdminOverviewPage() {
  const { data: session } = useSession();
  const adminId = (session?.user as any)?.id ?? "";

  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [geoData, setGeoData] = useState<GeoData | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});

    fetch("/api/admin/users/geo")
      .then((r) => r.json())
      .then(setGeoData)
      .catch(() => {});
  }, []);

  return (
    <>
      <meta name="admin-id" content={adminId} />

      <div className="p-6 space-y-8 max-w-[1400px] mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Vue d&apos;ensemble</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Tableau de bord administrateur Qwicko
          </p>
        </div>

        {/* Stats + Map — side by side on large screens */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-6">
          {/* Left: stat cards */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
              Statistiques globales
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <StatCard
                icon={Users}
                label="Utilisateurs"
                value={stats?.totalUsers ?? "—"}
                color="bg-blue-500/10 text-blue-500"
              />
              <StatCard
                icon={UserCheck}
                label="Vérifiés"
                value={stats?.verifiedUsers ?? "—"}
                color="bg-green-500/10 text-green-500"
              />
              <StatCard
                icon={Crown}
                label="Admins"
                value={stats?.adminUsers ?? "—"}
                color="bg-amber-500/10 text-amber-500"
              />
              <StatCard
                icon={ShoppingBag}
                label="Articles"
                value={stats?.totalItems ?? "—"}
                sub={`${stats?.activeItems ?? 0} actifs`}
                color="bg-purple-500/10 text-purple-500"
              />
              <StatCard
                icon={Gavel}
                label="Ventes finalisées"
                value={stats?.soldItems ?? "—"}
                color="bg-orange-500/10 text-orange-500"
              />
              <StatCard
                icon={TrendingUp}
                label="Volume total"
                value={stats ? `CHF ${stats.totalVolume.toLocaleString("fr-CH")}` : "—"}
                color="bg-emerald-500/10 text-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 mt-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                Utilisateurs dans le monde
              </h2>
              {geoData && (
                <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {geoData.countries} pays
                </span>
              )}
            </div>
            <div className="h-[280px] rounded-2xl border border-border overflow-hidden bg-muted/20">
              <UsersWorldMap geoData={geoData} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-foreground">Utilisateurs récents</h2>
            <a
              href="/admin/users"
              className="text-sm font-semibold text-primary hover:underline underline-offset-4"
            >
              Gérer tous →
            </a>
          </div>
          <AdminUsersTable maxRows={8} showControls={false} compact />
        </div>
      </div>
    </>
  );
}
