// src/components/batches/batch-list.tsx
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { BatchCard } from "./batch-card";
import type { Batch } from "@/types/batch";

interface BatchListProps {
  batches: Batch[];
  hasActiveFilters: boolean;
}

export function BatchList({ batches, hasActiveFilters }: BatchListProps) {
  if (batches.length === 0) {
    return (
      <div className="rounded-xl border">
        <EmptyState
          icon={PackageSearch}
          title={
            hasActiveFilters
              ? "No batches match your filters"
              : "No open batches right now"
          }
          description={
            hasActiveFilters
              ? "Try a different crop, district or search term, or clear your filters."
              : "Check back soon — new harvest batches are added regularly."
          }
        />
        {hasActiveFilters && (
          <div className="flex justify-center pb-8">
            <Button variant="outline" size="sm" asChild>
              <Link href="/batches">Clear filters</Link>
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {batches.map((batch) => (
        <BatchCard key={batch._id} batch={batch} />
      ))}
    </div>
  );
}
