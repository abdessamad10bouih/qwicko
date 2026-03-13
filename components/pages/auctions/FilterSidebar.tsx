"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  LayoutGrid, Watch, Pen, Car, Gem, Wine,
  SlidersHorizontal, X, Check,
} from "lucide-react";
import { useMediaQuery } from "react-responsive";

interface FilterSidebarProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedCondition: string;
  onConditionChange: (condition: string) => void;
}

const CATEGORIES = [
  { icon: LayoutGrid, label: "Toutes les catégories", value: "all" },
  { icon: Watch,      label: "Montres",                value: "Montres" },
  { icon: Pen,        label: "Art & Antiquités",        value: "Art" },
  { icon: Car,        label: "Véhicules",               value: "Véhicules" },
  { icon: Gem,        label: "Bijoux",                  value: "Bijoux" },
  { icon: Wine,       label: "Vins & Spiritueux",       value: "Vins & Spiritueux" },
];

const CONDITIONS = [
  { value: "all",       label: "Tous les états",      description: null },
  { value: "new",       label: "Neuf / Non porté",    description: "Neuf · Comme neuf" },
  { value: "excellent", label: "Excellent état",       description: null },
  { value: "good",      label: "Bon état",             description: "Très bon · Bon · Correct" },
];

// ── Filter content shared between desktop sidebar and mobile sheet ──
function FilterContent({
  selectedCategory,
  onCategoryChange,
  selectedCondition,
  onConditionChange,
  categoryCounts,
  conditionCounts,
  onClose,
}: FilterSidebarProps & {
  categoryCounts: Record<string, number>;
  conditionCounts: Record<string, number>;
  onClose?: () => void;
}) {
  const activeFilters =
    (selectedCategory !== "all" && selectedCategory !== "Toutes les catégories" ? 1 : 0) +
    (selectedCondition !== "all" ? 1 : 0);

  return (
    <div className="flex flex-col gap-6 h-full">

      {/* Mobile header */}
      {onClose && (
        <div className="flex items-center justify-between pb-2 border-b">
          <h2 className="font-semibold text-base">Filtres</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Clear all */}
      {activeFilters > 0 && (
        <button
          onClick={() => { onCategoryChange("all"); onConditionChange("all"); }}
          className="flex items-center gap-1.5 text-xs text-destructive hover:underline self-start"
        >
          <X className="w-3 h-3" />
          Effacer les filtres ({activeFilters})
        </button>
      )}

      {/* ── Categories ───────────────────────────────── */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
          Catégories
        </h3>
        <div className="space-y-0.5 rounded-xl bg-card border p-1.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive =
              selectedCategory === cat.value ||
              (cat.value === "all" &&
                (selectedCategory === "all" || selectedCategory === "Toutes les catégories"));
            const count = cat.value !== "all" ? categoryCounts[cat.value] : undefined;

            return (
              <button
                key={cat.value}
                onClick={() => onCategoryChange(cat.value)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                <span className="flex-1 text-sm">{cat.label}</span>
                {count !== undefined && (
                  <span className={`text-xs tabular-nums ${isActive ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── État ─────────────────────────────────────── */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">
          État
        </h3>
        <div className="rounded-xl bg-card border p-1.5 space-y-0.5">
          {CONDITIONS.map((cond) => {
            const isActive = selectedCondition === cond.value;
            const count = cond.value !== "all" ? conditionCounts[cond.value] : undefined;

            return (
              <button
                key={cond.value}
                onClick={() => onConditionChange(cond.value)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                {/* Custom radio indicator */}
                <div className={`h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                  isActive ? "border-primary bg-primary" : "border-muted-foreground/40"
                }`}>
                  {isActive && <Check className="h-2.5 w-2.5 text-primary-foreground" strokeWidth={3} />}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-tight">{cond.label}</p>
                  {cond.description && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">{cond.description}</p>
                  )}
                </div>

                {count !== undefined && (
                  <span className={`text-xs tabular-nums shrink-0 ${
                    isActive ? "text-primary font-semibold" : "text-muted-foreground"
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile apply button */}
      {onClose && (
        <div className="mt-auto pt-4 border-t">
          <Button className="w-full" onClick={onClose}>
            Voir les résultats
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Main sidebar ───────────────────────────────────────────────
function FilterSidebar({
  selectedCategory,
  onCategoryChange,
  selectedCondition,
  onConditionChange,
}: FilterSidebarProps) {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [sheetOpen, setSheetOpen]           = useState(false);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [conditionCounts, setConditionCounts] = useState<Record<string, number>>({});

  // Fetch live counts once on mount
  useEffect(() => {
    async function loadCounts() {
      try {
        // Category counts
        const cats = ["Montres", "Art & Antiquités", "Véhicules", "Bijoux", "Vins & Spiritueux"];
        const catResults = await Promise.all(
          cats.map(async (cat) => {
            const r = await fetch(`/api/items?status=active&limit=1&category=${encodeURIComponent(cat)}`);
            const d = await r.json();
            return { key: cat, count: d.pagination?.total ?? 0 };
          })
        );
        const catCounts: Record<string, number> = {};
        catResults.forEach(({ key, count }) => { catCounts[key] = count; });
        setCategoryCounts(catCounts);

        // Condition counts — query each filter key
        const condKeys = ["new", "excellent", "good"];
        const condResults = await Promise.all(
          condKeys.map(async (key) => {
            const r = await fetch(`/api/items?status=active&limit=1&condition=${key}`);
            const d = await r.json();
            return { key, count: d.pagination?.total ?? 0 };
          })
        );
        const condCounts: Record<string, number> = {};
        condResults.forEach(({ key, count }) => { condCounts[key] = count; });
        setConditionCounts(condCounts);
      } catch (_) {}
    }
    loadCounts();
  }, []);

  const activeFilters =
    (selectedCategory !== "all" && selectedCategory !== "Toutes les catégories" ? 1 : 0) +
    (selectedCondition !== "all" ? 1 : 0);

  const sharedProps = {
    selectedCategory, onCategoryChange,
    selectedCondition, onConditionChange,
    categoryCounts, conditionCounts,
  };

  return (
    <>
      {/* Desktop */}
      {!isMobile && (
        <div className="w-[240px] sticky top-20">
          <FilterContent {...sharedProps} />
        </div>
      )}

      {/* Mobile floating button + bottom sheet */}
      {isMobile && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="fixed bottom-5 right-5 z-40 h-12 rounded-full shadow-xl gap-2 px-4"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtres
              {activeFilters > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                  {activeFilters}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl overflow-y-auto">
            <SheetTitle className="sr-only">Filtres</SheetTitle>
            <div className="p-5 pb-8 h-full">
              <FilterContent {...sharedProps} onClose={() => setSheetOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

export default FilterSidebar;