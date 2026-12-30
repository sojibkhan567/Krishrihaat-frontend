// src/app/batches/page.tsx
"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sprout,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { listBatches } from "@/lib/api/batches";
import { listCrops } from "@/lib/api/crops";
import { bdDistricts } from "@/lib/demo-data";
import type { Batch } from "@/types/batch";
import type { Crop } from "@/types/crop";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "harvest_soonest", label: "Harvest date: soonest" },
];
const PAGE_SIZE = 9;
const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const TRIGGER =
  "w-full rounded-xl border-green-200 bg-green-50/60 focus:ring-green-600";

const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));

/** 1 … 4 5 6 … 12 */
function pageNumbers(page: number, total: number): (number | "gap")[] {
  const pages = [...new Set([1, page - 1, page, page + 1, total])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  return pages.flatMap((p, i) =>
    i && p - pages[i - 1] > 1 ? ["gap" as const, p] : [p],
  );
}

export default function BatchesPage() {
  // useSearchParams needs a Suspense boundary in Next.js
  return (
    <Suspense fallback={<div className="min-h-screen bg-green-50" />}>
      <BatchList />
    </Suspense>
  );
}

function BatchList() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  // Filters live in the URL, so refresh, back and sharing keep them.
  const search = params.get("search") ?? "";
  const sortParam = params.get("sort");
  const sort = SORTS.some((o) => o.value === sortParam) ? sortParam! : "newest";
  const category = params.get("category") ?? "all";
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);

  const district = params.get("district") ?? "all";

  const [crops, setCrops] = useState<Crop[]>([]);
  const [result, setResult] = useState<{
    key: string;
    items: Batch[];
    totalPages: number;
    total?: number;
    error?: string;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const key = [search, category, district, sort, page, attempt].join("|");
  const loading = result?.key !== key;

  useEffect(() => {
    listCrops({ isActive: true, limit: 100 })
      .then((res) => setCrops(res.items))
      .catch(() => setCrops([])); // the other filters still work
  }, []);

  const categories = [
    ...new Set(crops.map((c: any) => String(c.category ?? ""))),
  ]
    .filter(Boolean)
    .sort();
  useEffect(() => {
    let active = true; // ignore replies from outdated filters
    listBatches({
      status: "open",
      search: search || undefined,
      sort,
      category: category === "all" ? undefined : category,
      district: district === "all" ? undefined : district,
      page,
      limit: PAGE_SIZE,
    })
      .then(({ items, pagination }) => {
        if (!active) return;
        const totalPages =
          pagination?.totalPages ??
          pagination?.pages ??
          (pagination?.total != null
            ? Math.ceil(pagination.total / PAGE_SIZE)
            : items.length === PAGE_SIZE
              ? page + 1
              : page);
        setResult({ key, items, totalPages, total: pagination?.total });
      })
      .catch((e: unknown) => {
        if (!active) return;
        const error = e instanceof Error ? e.message : "Could not load batches";
        setResult({ key, items: [], totalPages: 1, error });
      });
    return () => {
      active = false;
    };
  }, [key, search, category, district, sort, page]);

  // Search box: wait for a pause in typing before updating the URL.
  const [text, setText] = useState(search);
  const [sent, setSent] = useState(search);
  const [seen, setSeen] = useState(search);
  if (search !== seen) {
    // the URL changed, for example through the back button
    setSeen(search);
    if (search !== sent) {
      setText(search);
      setSent(search);
    }
  }

  const hrefFor = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    // changing any filter goes back to page 1
    if (!("page" in changes)) next.delete("page");
    Object.entries(changes).forEach(([k, v]) => next.set(k, v));
    return `${pathname}?${next}`;
  };
  const update = (changes: Record<string, string>) =>
    router.push(hrefFor(changes), { scroll: "page" in changes });

  // Chips for every filter that differs from its default
  const chips: { label: string; clear: () => void }[] = [];
  if (search) {
    chips.push({
      label: `"${search}"`,
      clear: () => {
        setText("");
        setSent("");
        update({ search: "" });
      },
    });
  }
  if (category !== "all") {
    chips.push({ label: category, clear: () => update({ category: "all" }) });
  }
  if (district !== "all") {
    chips.push({ label: district, clear: () => update({ district: "all" }) });
  }

  useEffect(() => {
    const value = text.trim();
    if (value === search) return;
    const timer = setTimeout(() => {
      setSent(value);
      router.replace(hrefFor({ search: value }), { scroll: false });
    }, 400);
    return () => clearTimeout(timer);
  });

  const reset = () => {
    setText("");
    setSent("");
    router.push(pathname);
  };

  const pageLink = (target: number) => ({
    href: hrefFor({ page: String(target) }),
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      if (target >= 1 && target <= (result?.totalPages ?? 1)) {
        update({ page: String(target) });
      }
    },
  });

  return (
    <main className="min-h-screen bg-green-50">
      <header className="bg-linear-to-br from-green-900 via-green-800 to-emerald-700 px-4 pb-20 pt-12 text-white">
        <div className="mx-auto max-w-6xl space-y-2">
          <p className="flex items-center gap-2 text-sm text-green-200">
            <Sprout className="h-4 w-4" /> Straight from the farm
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">Harvest batches</h1>
          <p className="max-w-xl text-green-100">
            Pre-order fresh produce before it is harvested.
          </p>
        </div>
      </header>

      <div className="mx-auto -mt-10 max-w-6xl space-y-6 px-4 pb-12">
        <div className="space-y-3 rounded-2xl border border-green-100 bg-white p-4 shadow-lg shadow-green-900/5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-green-900">
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={!params.toString() && !text}
              className="text-green-800 hover:bg-green-100 hover:text-green-900"
              onClick={reset}
            >
              <RotateCcw className="mr-1 h-4 w-4" /> Reset
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-700" />
              <Input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search batches or crops"
                aria-label="Search batches"
                className="rounded-xl border-green-200 bg-green-50/60 pl-9 focus-visible:ring-green-600"
              />
            </div>

            <Select
              value={category}
              onValueChange={(v) => update({ category: v })}
            >
              <SelectTrigger className={TRIGGER} aria-label="Category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={district}
              onValueChange={(v) => update({ district: v })}
            >
              <SelectTrigger className={TRIGGER} aria-label="District">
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

            <Select value={sort} onValueChange={(v) => update({ sort: v })}>
              <SelectTrigger className={TRIGGER} aria-label="Sort by">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {chips.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  aria-label={`Remove filter ${chip.label}`}
                  className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-900 hover:bg-green-200"
                >
                  {chip.label} <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </div>

        {!loading && !result.error && result.total != null && (
          <p className="text-sm text-green-900/70" aria-live="polite">
            {result.total} {result.total === 1 ? "batch" : "batches"} found
          </p>
        )}

        {loading ? (
          <div className={GRID}>
            {Array.from({ length: PAGE_SIZE }, (_, i) => (
              <Skeleton key={i} className="h-80 rounded-2xl" />
            ))}
          </div>
        ) : result.error ? (
          <div className="space-y-3 py-16 text-center">
            <p className="text-red-700">{result.error}</p>
            <Button variant="outline" onClick={() => setAttempt((a) => a + 1)}>
              Try again
            </Button>
          </div>
        ) : result.items.length === 0 ? (
          <div className="space-y-3 rounded-2xl border border-dashed border-green-300 bg-white py-16 text-center text-green-900">
            <Sprout className="mx-auto h-10 w-10 text-green-600" />
            <p>No batches match these filters.</p>
            <Button variant="outline" onClick={reset}>
              Reset filters
            </Button>
          </div>
        ) : (
          <div className={GRID}>
            {result.items.map((b) => {
              const soldPercent = Math.min(
                100,
                Math.max(0, ((b.totalKg - b.availableKg) / b.totalKg) * 100),
              );
              return (
                <Card
                  key={String(b._id)}
                  className="group gap-4 overflow-hidden rounded-2xl border-green-100 bg-white pt-0 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-green-900/10"
                >
                  <div className="relative h-48 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.image}
                      alt={b.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <Badge className="absolute left-3 top-3 bg-white/95 capitalize text-green-900 shadow">
                      {b.availableKg <= 0 ? "Sold out" : "Open"}
                    </Badge>
                  </div>
                  <CardContent className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
                      {b.cropName}
                    </p>
                    <h2 className="line-clamp-2 min-h-11 font-semibold leading-snug">
                      {b.title}
                    </h2>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {b.district}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />{" "}
                        {formatDate(b.harvestDate)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-green-100">
                      <div
                        className="h-full rounded-full bg-green-600"
                        style={{ width: `${soldPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{Math.round(soldPercent)}% booked</span>
                      <span>{b.availableKg} kg left</span>
                    </div>
                  </CardContent>
                  <CardFooter className="mt-auto justify-between border-t border-green-100">
                    <p className="text-xl font-bold text-green-900">
                      ৳{b.pricePerKg}
                      <span className="text-xs font-normal text-muted-foreground">
                        {" "}
                        / kg
                      </span>
                    </p>
                    <Button
                      asChild
                      className="rounded-full bg-green-700 px-5 text-white hover:bg-green-800"
                    >
                      <Link href={`/batches/${b._id}`}>View details</Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}

        {!loading && !result.error && (result.totalPages > 1 || page > 1) && (
          <Pagination>
            <PaginationContent className="flex-wrap">
              <PaginationItem>
                <PaginationPrevious
                  {...pageLink(page - 1)}
                  aria-disabled={page <= 1}
                  className="text-green-800 hover:bg-green-100 aria-disabled:pointer-events-none aria-disabled:opacity-40"
                />
              </PaginationItem>
              {pageNumbers(page, result.totalPages).map((p, i) => (
                <PaginationItem key={p === "gap" ? `gap-${i}` : p}>
                  {p === "gap" ? (
                    <PaginationEllipsis />
                  ) : (
                    <PaginationLink
                      {...pageLink(p)}
                      isActive={p === page}
                      className={
                        p === page
                          ? "border-green-700 bg-green-700 text-white hover:bg-green-800 hover:text-white"
                          : "text-green-800 hover:bg-green-100"
                      }
                    >
                      {p}
                    </PaginationLink>
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  {...pageLink(page + 1)}
                  aria-disabled={page >= result.totalPages}
                  className="text-green-800 hover:bg-green-100 aria-disabled:pointer-events-none aria-disabled:opacity-40"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </main>
  );
}
