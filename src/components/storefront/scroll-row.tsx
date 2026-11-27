"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Horizontally scrolling shelf with ← → buttons on larger screens (swipe on phones). */
export function ScrollRow({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const btn =
    "hidden sm:inline-flex absolute top-1/3 z-10 h-10 w-10 items-center justify-center rounded-full border border-[#D9CCB8] bg-white/95 text-[#245C45] shadow-sm hover:bg-[#FFF8ED] disabled:opacity-0 transition-opacity";

  return (
    <div className="relative">
      <button type="button" aria-label={`${label} — আগের পিঠা`} className={`${btn} -left-3`} onClick={() => go(-1)} disabled={!canPrev}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div
        ref={ref}
        onScroll={update}
        role="list"
        aria-label={label}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-1 px-1 [scrollbar-width:thin]"
      >
        {children}
      </div>
      <button type="button" aria-label={`${label} — পরের পিঠা`} className={`${btn} -right-3`} onClick={() => go(1)} disabled={!canNext}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
