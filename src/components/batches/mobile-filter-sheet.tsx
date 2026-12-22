// src/components/batches/mobile-filter-sheet.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SlidersHorizontal } from "lucide-react";
import { BatchFiltersSidebar } from "./batch-filters-sidebar";
import type { BatchFilterState } from "./batch-filters";
import type { Crop } from "@/types/crop";

interface MobileFilterSheetProps {
  filters: BatchFilterState;
  crops: Crop[];
  hasActiveFilters: boolean;
}

export function MobileFilterSheet({
  filters,
  crops,
  hasActiveFilters,
}: MobileFilterSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <SlidersHorizontal className="mr-1.5 h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <Badge className="ml-1.5 h-4 px-1 text-[10px]">•</Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto px-5">
        <SheetHeader className="px-0">
          <SheetTitle className="font-heading">Filter Batches</SheetTitle>
        </SheetHeader>
        <div className="mt-6">
          <BatchFiltersSidebar filters={filters} crops={crops} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
