"use client";

import { useState } from "react";
import FilterSidebar from "@/components/pages/auctions/FilterSidebar";
import ProductsGrid from "@/components/pages/auctions/ProductsGrid";

function Page() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCondition, setSelectedCondition] = useState("all");

  return (

    <div className="w-full min-h-screen flex relative">
      {}
      <aside className="hidden md:flex w-[260px] shrink-0 min-h-screen border-r px-4 py-6">
        <FilterSidebar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedCondition={selectedCondition}
          onConditionChange={setSelectedCondition}
        />
      </aside>

      {}
      <div className="md:hidden">
        <FilterSidebar
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedCondition={selectedCondition}
          onConditionChange={setSelectedCondition}
        />
      </div>

      {}
      <main className="flex-1 min-w-0">
        <ProductsGrid categoryFilter={selectedCategory} conditionFilter={selectedCondition} />
      </main>
    </div>
  );
}

export default Page;
