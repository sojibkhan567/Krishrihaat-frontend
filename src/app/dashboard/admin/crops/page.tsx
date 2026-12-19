// src/app/dashboard/admin/crops/page.tsx
"use client";

import { useEffect, useState, useCallback, useRef } from "react";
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { TooltipProvider } from "@/components/ui/tooltip";

import { CropFormDialog } from "@/components/admin/crops/crop-form-dialog";
import { DeleteCropDialog } from "@/components/admin/crops/delete-crop-dialog";
import { CropStatusBadge } from "@/components/admin/crops/crop-status-badge";
import { CropRowActions } from "@/components/admin/crops/crop-row-actions";
import { EmptyState } from "@/components/shared/empty-state";

import { listCrops, toggleCropStatus } from "@/lib/api/crops";
import { ApiClientError } from "@/lib/api-client";
import { cropCategories, type Crop } from "@/types/crop";
import { toast } from "sonner";

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [deletingCrop, setDeletingCrop] = useState<Crop | null>(null);

  const isFirstLoad = useRef(true);

  const fetchCrops = useCallback(async () => {
    if (isFirstLoad.current) setLoading(true);
    else setRefreshing(true);

    try {
      const result = await listCrops({
        page,
        limit: 10,
        search: search || undefined,
        category: category === "all" ? undefined : category,
      });
      setCrops(result.items);
      setTotalPages(result.pagination.totalPages || 1);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : "Could not load crops",
      );
    } finally {
      isFirstLoad.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCrops();
  }, [fetchCrops]);

  const hasFilters = search.trim().length > 0 || category !== "all";

  async function handleToggleStatus(crop: Crop) {
    const next = !crop.isActive;
    try {
      await toggleCropStatus(crop._id, next);
      setCrops((prev) =>
        prev.map((c) => (c._id === crop._id ? { ...c, isActive: next } : c)),
      );
      toast.success(`"${crop.name}" marked ${next ? "active" : "inactive"}`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : "Could not update status",
      );
    }
  }

  function openCreate() {
    setEditingCrop(null);
    setFormOpen(true);
  }

  function openEdit(crop: Crop) {
    setEditingCrop(crop);
    setFormOpen(true);
  }

  function handleMutationSuccess() {
    if (page !== 1) setPage(1);
    else fetchCrops();
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight">
                Manage Crops
              </h1>
              <p className="text-muted-foreground">
                Manage the master crop list used across harvest batches
              </p>
            </div>
            {refreshing && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Crop
          </Button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search crops…"
              className="pl-9"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
          <Select
            value={category}
            onValueChange={(v) => {
              setPage(1);
              setCategory(v);
            }}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All categories" />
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

        {/* Table */}
        <div className="overflow-hidden rounded-xl border">
          {loading ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5 hover:bg-primary/5">
                  <TableHead>Crop</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Season</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 5 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-10 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : crops.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title={
                hasFilters ? "No crops match your filters" : "No crops yet"
              }
              description={
                hasFilters
                  ? "Try a different search term or category, or clear your filters."
                  : "Add your first crop to the master list so operators can start posting harvest batches."
              }
              actionLabel={hasFilters ? "Clear filters" : "Add Crop"}
              onAction={
                hasFilters
                  ? () => {
                      setSearch("");
                      setCategory("all");
                      setPage(1);
                    }
                  : openCreate
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5 hover:bg-primary/5">
                  <TableHead>Crop</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Season</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {crops.map((crop) => (
                  <TableRow key={crop._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image
                            src={crop.image}
                            alt={crop.name}
                            fill
                            className="object-cover"
                            sizes="44px"
                            unoptimized
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium leading-tight">
                            {crop.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {crop.description}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="font-normal text-primary"
                      >
                        {crop.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {crop.season}
                    </TableCell>
                    <TableCell>
                      <CropStatusBadge isActive={crop.isActive} />
                    </TableCell>
                    <TableCell>
                      <CropRowActions
                        isActive={crop.isActive}
                        onEdit={() => openEdit(crop)}
                        onToggleStatus={() => handleToggleStatus(crop)}
                        onDelete={() => setDeletingCrop(crop)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={
                    page === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
              {Array.from({ length: totalPages }).map((_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    isActive={page === i + 1}
                    onClick={() => setPage(i + 1)}
                    className="cursor-pointer"
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={
                    page === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}

        <CropFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          crop={editingCrop}
          onSuccess={handleMutationSuccess}
        />
        <DeleteCropDialog
          crop={deletingCrop}
          onOpenChange={() => setDeletingCrop(null)}
          onSuccess={fetchCrops}
        />
      </div>
    </TooltipProvider>
  );
}
