// src/components/batches/batch-filters.tsx — unchanged from before
"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { cropCategories } from "@/types/crop";
import { bdDistricts } from "@/lib/demo-data";
import type { Crop } from "@/types/crop";

export interface BatchFilterState {
  search: string;
  category: string;
  district: string;
  cropId: string;
  sort: string;
}

interface BatchFiltersProps {
  filters: BatchFilterState;
  onChange: (next: Partial<BatchFilterState>) => void;
  onReset: () => void;
  crops: Crop[];
}

export function BatchFilters({
  filters,
  onChange,
  onReset,
  crops,
}: BatchFiltersProps) {
  const hasActiveFilters =
    filters.category !== "all" ||
    filters.district !== "all" ||
    filters.cropId !== "all" ||
    filters.search.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold">Filters</h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-7 px-2 text-xs text-muted-foreground"
          >
            <RotateCcw className="mr-1 h-3 w-3" />
            Reset
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <Label>Search</Label>
        <Input
          placeholder="Search crop, title, or farm…"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={filters.category}
          onValueChange={(v) => onChange({ category: v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {cropCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Crop</Label>
        <Select
          value={filters.cropId}
          onValueChange={(v) => onChange({ cropId: v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All crops</SelectItem>
            {crops.map((c) => (
              <SelectItem key={c._id} value={c._id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>District</Label>
        <Select
          value={filters.district}
          onValueChange={(v) => onChange({ district: v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All districts</SelectItem>
            {bdDistricts.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Sort by</Label>
        <Select
          value={filters.sort}
          onValueChange={(v) => onChange({ sort: v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest listed</SelectItem>
            <SelectItem value="harvest_soonest">
              Harvest date (soonest)
            </SelectItem>
            <SelectItem value="price_low">Price: low to high</SelectItem>
            <SelectItem value="price_high">Price: high to low</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
