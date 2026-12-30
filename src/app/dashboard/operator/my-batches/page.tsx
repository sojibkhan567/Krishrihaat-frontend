"use client";

import { useState } from "react";
import Link from "next/link";
import { BatchActions } from "@/components/batches/batch-actions";
import { OrdersDialog } from "@/components/batches/orders-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMyBatches } from "@/hooks/use-my-batches";
import type { Batch, BatchStatus } from "@/types/batch";

type Filter = "all" | BatchStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_STYLES: Record<BatchStatus, string> = {
  open: "bg-[#eef1e4] text-[#2f5d2b]",
  dispatched: "bg-amber-50 text-amber-700",
  delivered: "bg-teal-50 text-teal-700",
  cancelled: "bg-red-50 text-[#b3261e]",
};

// harvestDate arrives as an ISO string. UTC keeps the calendar day from shifting.
const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));

export default function MyBatchesPage() {
  const { batches, loading, error, reload } = useMyBatches();
  const [filter, setFilter] = useState<Filter>("all");
  const [ordersFor, setOrdersFor] = useState<Batch | null>(null);

  const visible =
    filter === "all" ? batches : batches.filter((b) => b.status === filter);
  const count = (f: Filter) =>
    f === "all" ? batches.length : batches.filter((b) => b.status === f).length;

  return (
    <>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold">My batches</h1>
          <p className="text-xs text-muted-foreground">
            Edit open batches, move them forward, or cancel a failed harvest.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <TabsList className="h-auto flex-wrap rounded-full border bg-white p-0.5">
              {FILTERS.map((f) => (
                <TabsTrigger
                  key={f.value}
                  value={f.value}
                  className="rounded-full px-3 py-1 text-xs data-[state=active]:bg-[#2f5d2b] data-[state=active]:text-white data-active:bg-[#2f5d2b] data-active:text-white"
                >
                  {f.label}
                  <span className="ml-1 text-[10px] opacity-70">
                    {count(f.value)}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Button
            asChild
            className="rounded-full bg-[#e3a712] text-xs font-semibold text-[#1f2a1c] hover:bg-[#cf970d]"
          >
            <Link href="/dashboard/operator/add-batch">Add a batch</Link>
          </Button>
        </div>
      </header>

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-[#b3261e]">
          {error}
          <Button variant="outline" size="sm" onClick={() => void reload()}>
            Try again
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-white">
        <Table>
          <TableHeader className="bg-[#f5f7ee]">
            <TableRow>
              {[
                "Batch",
                "Harvest",
                "Sold / total",
                "Price",
                "Status",
                "Actions",
              ].map((h) => (
                <TableHead
                  key={h}
                  className="px-3 text-xs text-muted-foreground"
                >
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}>
                    <Skeleton className="h-10 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : visible.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-sm text-muted-foreground"
                >
                  {error ? "Nothing to show." : "No batches here yet."}
                </TableCell>
              </TableRow>
            ) : (
              visible.map((b) => (
                <TableRow key={String(b._id)}>
                  <TableCell className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {/* plain img: avoids next.config remotePatterns setup */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.image}
                        alt=""
                        className="h-[30px] w-[43px] shrink-0 rounded-lg object-cover"
                      />
                      <div className="max-w-[170px] whitespace-normal">
                        <p className="text-xs font-semibold leading-snug">
                          {b.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {b.cropName}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-3 text-xs">
                    {formatDate(b.harvestDate)}
                  </TableCell>
                  <TableCell className="px-3 text-xs">
                    <b>{b.totalKg - b.availableKg}</b>
                    <span className="text-muted-foreground">
                      {" "}
                      / {b.totalKg} kg
                    </span>
                    {b.availableKg <= 0 && (
                      <Badge className="mt-1 block w-fit rounded-full bg-[#1f2a1c] text-[10px] text-[#f2b51d]">
                        Sold out
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="px-3 text-xs">
                    ৳{b.pricePerKg}
                  </TableCell>
                  <TableCell className="px-3">
                    <Badge
                      variant="secondary"
                      className={`rounded-full text-[10px] capitalize ${STATUS_STYLES[b.status]}`}
                    >
                      {b.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    <BatchActions
                      batch={b}
                      onViewOrders={setOrdersFor}
                      onChanged={reload}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <OrdersDialog batch={ordersFor} onClose={() => setOrdersFor(null)} />
    </>
  );
}
