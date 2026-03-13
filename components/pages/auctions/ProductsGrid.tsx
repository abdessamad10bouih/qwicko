"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import EndingSoonCard from "@/components/cards/EndingSoonCard";
import { useMediaQuery } from "react-responsive";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ProductInterface } from "@/types";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Pagination {
  total: number;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

function ProductsGrid({
  categoryFilter,
  conditionFilter,
}: {
  categoryFilter: string;
  conditionFilter: string;
}) {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const itemsPerPage = isMobile ? 4 : 8;

  const [items, setItems] = useState<ProductInterface[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Keep a ref so load() always reads the latest page without being a dep
  const pageRef = useRef(currentPage);
  pageRef.current = currentPage;

  const load = useCallback(
    async (page = pageRef.current) => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(itemsPerPage),
          sort: "expirationDate",
          order: "asc",
        });

        const isAllCategories =
          !categoryFilter || categoryFilter === "all" || categoryFilter === "Toutes les catégories";
        if (!isAllCategories) params.set("category", categoryFilter);

        if (conditionFilter && conditionFilter !== "all") {
          params.set("condition", conditionFilter);
        }

        console.log("[ProductsGrid] fetching:", params.toString()); // debug

        const res = await fetch(`/api/items?${params.toString()}`);
        if (!res.ok) throw new Error("Erreur lors du chargement des articles.");
        const data = await res.json();
        setItems(data.items ?? []);
        setPagination(data.pagination ?? null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [categoryFilter, conditionFilter, itemsPerPage]
  );

  // When filters change → reset to page 1 and reload
  useEffect(() => {
    setCurrentPage(1);
    load(1);
  }, [categoryFilter, conditionFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  // When page changes (pagination click) → reload with new page
  useEffect(() => {
    load(currentPage);
  }, [currentPage]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePageChange = (page: number) => {
    if (!pagination) return;
    if (page < 1 || page > pagination.totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const categoryLabel =
    !categoryFilter || categoryFilter === "all" || categoryFilter === "Toutes les catégories"
      ? "Toutes les catégories"
      : categoryFilter;

  return (
    <div className="w-full flex flex-col p-2 md:p-5 gap-5">
      {/* Breadcrumb + count */}
      <div className="w-full px-2 flex items-center gap-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Accueil</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/auctions">Enchères</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{categoryLabel}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {!isLoading && pagination && (
          <span className="ml-auto text-xs text-muted-foreground">
            {pagination.total} résultat{pagination.total !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Loading skeletons */}
      {isLoading && (
        <div className="w-full grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: itemsPerPage }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" size="sm" onClick={() => load(currentPage)}>
            Réessayer
          </Button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !error && items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
            <PackageSearch className="w-7 h-7 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">Aucun article trouvé</h3>
            <p className="text-sm text-muted-foreground mt-1">Essayez de modifier vos filtres.</p>
          </div>
        </div>
      )}

      {/* Grid */}
      {!isLoading && !error && items.length > 0 && (
        <>
          <div className="w-full grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {items.map((item) => (
              <EndingSoonCard key={item._id} {...item} />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-1.5 mt-2 flex-wrap">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className="px-3 py-1.5 rounded-lg border text-sm bg-card hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ← Préc.
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(
                  (p) => p === 1 || p === pagination.totalPages || Math.abs(p - currentPage) <= 1
                )
                .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "..." ? (
                    <span key={`dots-${i}`} className="px-1 text-muted-foreground text-sm">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p as number)}
                      className={`min-w-[36px] px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                        currentPage === p
                          ? "bg-primary text-primary-foreground border-primary font-semibold"
                          : "bg-card hover:bg-muted"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className="px-3 py-1.5 rounded-lg border text-sm bg-card hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Suiv. →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ProductsGrid;
