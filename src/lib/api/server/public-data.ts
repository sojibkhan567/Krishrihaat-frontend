// src/lib/api/server/public-data.ts
import type { Batch } from "@/types/batch";
import type { Crop } from "@/types/crop";
import { cache } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const API_PREFIX = process.env.NEXT_PUBLIC_API_PREFIX ?? "/api/v1";

function toQS(params: object) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") qs.set(key, String(value));
  }
  return qs.toString();
}

interface BatchListParams {
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  district?: string;
  cropId?: string;
  sort?: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function fetchPublicBatches(params: BatchListParams) {
  const res = await fetch(`${API_URL}${API_PREFIX}/batches?${toQS(params)}`, {
    cache: "no-store", // availableKg changes on every payment — always fetch fresh
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message ?? "Could not load batches");
  return json.data as { items: Batch[]; pagination: Pagination };
}

export async function fetchPublicCrops(
  params: { isActive?: boolean; limit?: number } = {},
) {
  const res = await fetch(`${API_URL}${API_PREFIX}/crops?${toQS(params)}`, {
    next: { revalidate: 300 }, // crop master list barely changes — cache for 5 minutes
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.message ?? "Could not load crops");
  return json.data as { items: Crop[]; pagination: Pagination };
}

export const fetchPublicBatchById = cache(async (id: string) => {
  const res = await fetch(
    `${API_URL}${API_PREFIX}/batches/${encodeURIComponent(id)}`,
    {
      cache: "no-store", // availableKg/status change on every payment or status transition
    },
  );
  if (res.status === 404 || res.status === 400) return null;

  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message ?? "Could not load batch");
  }
  return json.data.batch as Batch;
});
