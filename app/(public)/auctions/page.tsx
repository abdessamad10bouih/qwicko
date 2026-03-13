"use client";

import { useState } from "react";
import FilterSidebar from "@/components/pages/auctions/FilterSidebar";
import ProductsGrid from "@/components/pages/auctions/ProductsGrid";

function Page() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCondition, setSelectedCondition] = useState("all");

  return (
    // On mobile: full width stack (sidebar is a floating bottom sheet)
    // On desktop: side-by-side with sticky sidebar
    <div className="w-full min-h-screen flex relative">
      {/* Desktop sidebar — hidden on mobile, shown as sheet instead */}
      <aside className="hidden md:flex w-[260px] shrink-0 min-h-screen border-r px-4 py-6">
        <FilterSidebar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedCondition={selectedCondition}
          onConditionChange={setSelectedCondition}
        />
      </aside>

      {/* Mobile sidebar (floating sheet trigger rendered inside FilterSidebar) */}
      <div className="md:hidden">
        <FilterSidebar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedCondition={selectedCondition}
          onConditionChange={setSelectedCondition}
        />
      </div>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <ProductsGrid categoryFilter={selectedCategory} conditionFilter={selectedCondition} />
      </main>
    </div>
  );
}

export default Page;
