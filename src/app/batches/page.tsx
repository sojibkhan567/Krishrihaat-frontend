// src/app/batches/page.tsx
import type { Metadata } from "next";
import { MobileFilterSheet } from "@/components/batches/mobile-filter-sheet";
import { BatchFiltersSidebar } from "@/components/batches/batch-filters-sidebar";
import { BatchList } from "@/components/batches/batch-lists";
import { BatchPagination } from "@/components/batches/batch-pagination";
import {
  fetchPublicBatches,
  fetchPublicCrops,
} from "@/lib/api/server/public-data";
import type { BatchFilterState } from "@/components/batches/batch-filters";

export const metadata: Metadata = {
  title: "Harvest Batches",
  description:
    "Browse upcoming harvest batches from verified farmer groups across Bangladesh and pre-order fresh produce at a fair price.",
  alternates: { canonical: "/batches" },
};

interface BatchesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function BatchesPage({ searchParams }: BatchesPageProps) {
  const params = await searchParams;

  const filters: BatchFilterState = {
    search: first(params.search) ?? "",
    category: first(params.category) ?? "all",
    district: first(params.district) ?? "all",
    cropId: first(params.cropId) ?? "all",
    sort: first(params.sort) ?? "newest",
  };
  const page = Number(first(params.page)) > 0 ? Number(first(params.page)) : 1;

  const [batchesResult, cropsResult] = await Promise.all([
    fetchPublicBatches({
      status: "open",
      page,
      limit: 12,
      search: filters.search || undefined,
      category: filters.category === "all" ? undefined : filters.category,
      district: filters.district === "all" ? undefined : filters.district,
      cropId: filters.cropId === "all" ? undefined : filters.cropId,
      sort: filters.sort,
    }),
    fetchPublicCrops({ isActive: true, limit: 100 }),
  ]);

  const { items: batches, pagination } = batchesResult;
  const crops = cropsResult.items;

  const hasActiveFilters =
    filters.category !== "all" ||
    filters.district !== "all" ||
    filters.cropId !== "all" ||
    filters.search.trim().length > 0;

  // Query string for pagination links — everything except `page` itself
  const baseQueryParams = new URLSearchParams();
  if (filters.search) baseQueryParams.set("search", filters.search);
  if (filters.category !== "all")
    baseQueryParams.set("category", filters.category);
  if (filters.district !== "all")
    baseQueryParams.set("district", filters.district);
  if (filters.cropId !== "all") baseQueryParams.set("cropId", filters.cropId);
  if (filters.sort !== "newest") baseQueryParams.set("sort", filters.sort);
  const baseQuery = baseQueryParams.toString();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight">
            Harvest Batches
          </h1>
          <p className="mt-1 text-muted-foreground">
            Pre-order upcoming harvests directly from verified farmer groups
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {pagination.total} batch{pagination.total !== 1 ? "es" : ""} found
          </span>
          <MobileFilterSheet
            filters={filters}
            crops={crops}
            hasActiveFilters={hasActiveFilters}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border bg-card p-5">
            <BatchFiltersSidebar filters={filters} crops={crops} />
          </div>
        </aside>

        <div>
          <BatchList batches={batches} hasActiveFilters={hasActiveFilters} />
          {pagination.totalPages > 1 && (
            <BatchPagination
              page={page}
              totalPages={pagination.totalPages}
              baseQuery={baseQuery}
            />
          )}
        </div>
      </div>
    </div>
  );
}
