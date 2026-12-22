// src/app/dashboard/operator/my-batches/page.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search, Sprout, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";

import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { EditBatchDialog } from "@/components/operator/edit-batch-dialog";
import { BatchRowActions } from "@/components/operator/batch-row-actions";
import { batchStatusColors } from "@/lib/status-badges";

import { listBatches } from "@/lib/api/batches";
import { ApiClientError } from "@/lib/api-client";
import type { Batch } from "@/types/batch";

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function MyBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

  const isFirstLoad = useRef(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchBatches = useCallback(async () => {
    if (isFirstLoad.current) setLoading(true);
    else setRefreshing(true);

    try {
      const result = await listBatches({
        mine: true,
        limit: 100,
        status: status === "all" ? undefined : status,
      });
      const searchTerm = search.trim().toLowerCase();
      setBatches(
        searchTerm
          ? result.items.filter(
              (batch) =>
                batch.title.toLowerCase().includes(searchTerm) ||
                batch.cropName.toLowerCase().includes(searchTerm),
            )
          : result.items,
      );
    } catch (err) {
      console.error(err instanceof ApiClientError ? err.message : err);
    } finally {
      isFirstLoad.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, status]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchBatches(), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchBatches]);

  const hasFilters = search.trim().length > 0 || status !== "all";

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight">
                My Batches
              </h1>
              <p className="text-muted-foreground">
                Manage your harvest batches and track their status
              </p>
            </div>
            {refreshing && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
          <Button asChild>
            <Link href="/dashboard/operator/add-batch">
              <Plus className="mr-2 h-4 w-4" />
              Add Batch
            </Link>
          </Button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title or crop…"
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border">
          {loading ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5 hover:bg-primary/5">
                  <TableHead>Batch</TableHead>
                  <TableHead>Harvest Date</TableHead>
                  <TableHead>Sold / Total</TableHead>
                  <TableHead>Price/kg</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-10 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : batches.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title={
                hasFilters ? "No batches match your filters" : "No batches yet"
              }
              description={
                hasFilters
                  ? "Try a different search term or status, or clear your filters."
                  : "Add your first harvest batch so buyers can start pre-ordering."
              }
              actionLabel={hasFilters ? "Clear filters" : "Add Batch"}
              onAction={
                hasFilters
                  ? () => {
                      setSearch("");
                      setStatus("all");
                    }
                  : undefined
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5 hover:bg-primary/5">
                  <TableHead>Batch</TableHead>
                  <TableHead>Harvest Date</TableHead>
                  <TableHead>Sold / Total</TableHead>
                  <TableHead>Price/kg</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((b) => (
                  <TableRow key={b._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={b.image}
                            alt={b.title}
                            fill
                            className="object-cover"
                            sizes="44px"
                            unoptimized
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium leading-tight">
                            {b.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span>{b.cropName}</span>
                            <Badge
                              variant="secondary"
                              className="h-4 px-1.5 text-[10px] font-normal"
                            >
                              {b.category}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(b.harvestDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {b.totalKg - b.availableKg} / {b.totalKg} kg
                    </TableCell>
                    <TableCell>৳{b.pricePerKg}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={b.status}
                        colorMap={batchStatusColors}
                      />
                    </TableCell>
                    <TableCell>
                      <BatchRowActions
                        batch={b}
                        onEdit={() => setEditingBatch(b)}
                        onChanged={fetchBatches}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        <EditBatchDialog
          batch={editingBatch}
          onOpenChange={() => setEditingBatch(null)}
          onSuccess={fetchBatches}
        />
      </div>
    </TooltipProvider>
  );
}
