// src/components/batches/batch-filters-sidebar.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BatchFilters, type BatchFilterState } from "./batch-filters";
import type { Crop } from "@/types/crop";

interface BatchFiltersSidebarProps {
  filters: BatchFilterState;
  crops: Crop[];
}

export function BatchFiltersSidebar({
  filters,
  crops,
}: BatchFiltersSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Local draft for the search box so typing doesn't push a URL/navigation
  // on every keystroke — only after the debounce settles.
  const [searchDraft, setSearchDraft] = useState(filters.search);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchDraft(filters.search);
  }, [filters.search]);

  function pushParams(updates: Record<string, string | number | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || value === "" || value === "all")
        params.delete(key);
      else params.set(key, String(value));
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleChange(next: Partial<BatchFilterState>) {
    if (next.search !== undefined) {
      setSearchDraft(next.search);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(
        () => pushParams({ search: next.search || undefined, page: 1 }),
        300,
      );
      return;
    }
    pushParams({ ...next, page: 1 });
  }

  function handleReset() {
    setSearchDraft("");
    pushParams({
      search: undefined,
      category: undefined,
      district: undefined,
      cropId: undefined,
      sort: undefined,
      page: 1,
    });
  }

  return (
    <BatchFilters
      filters={{ ...filters, search: searchDraft }}
      onChange={handleChange}
      onReset={handleReset}
      crops={crops}
    />
  );
}
