"use client";

import { useState } from "react";
import { SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";

export function ShopFilterShell({
  children,
  hasActiveFilters,
}: {
  children: React.ReactNode;
  hasActiveFilters: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(hasActiveFilters);

  return (
    <div className="rounded-lg border border-[#E9DFD0] bg-white p-5">
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        className="w-full flex items-center justify-between font-bold text-[#29251F] lg:cursor-default"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#245C45]" />
          ফিল্টার ও অনুসন্ধান
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#245C45] lg:hidden">
          {mobileOpen ? (
            <>
              বন্ধ করুন <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              খুলুন <ChevronDown className="h-4 w-4" />
            </>
          )}
        </span>
      </button>

      <div className={`${mobileOpen ? "block" : "hidden"} lg:block`}>
        {children}
      </div>
    </div>
  );
}
