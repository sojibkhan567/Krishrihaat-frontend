/* eslint-disable @typescript-eslint/no-explicit-any */
// src/lib/api/batches.ts
import { api } from "@/lib/api-client";
import type { Batch } from "@/types/batch";

export interface BatchListParams {
  mine?: boolean;
  status?: string;
  category?: string;
  district?: string;
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

function toQS(p: BatchListParams) {
  const qs = new URLSearchParams();
  if (p.mine) qs.set("mine", "true");
  if (p.status) qs.set("status", p.status);
  if (p.category) qs.set("category", p.category);
  if (p.district) qs.set("district", p.district);
  if (p.search) qs.set("search", p.search);
  if (p.sort) qs.set("sort", p.sort);
  if (p.page) qs.set("page", String(p.page));
  if (p.limit) qs.set("limit", String(p.limit));
  return qs.toString();
}

export const listBatches = (p: BatchListParams = {}) =>
  api.get<{ items: Batch[]; pagination: any }>(`/batches?${toQS(p)}`);
export const getBatch = (id: string) =>
  api.get<{ batch: Batch }>(`/batches/${id}`);
export const createBatch = (fd: FormData) =>
  api.post<{ batch: Batch }>("/batches", fd);
export const updateBatch = (id: string, fd: FormData) =>
  api.patch<{ batch: Batch }>(`/batches/${id}`, fd);
export const deleteBatch = (id: string) => api.delete<null>(`/batches/${id}`);
export const markDispatched = (id: string) =>
  api.patch<{ batch: Batch }>(`/batches/${id}/dispatch`);
export const markDelivered = (id: string) =>
  api.patch<{ batch: Batch }>(`/batches/${id}/deliver`);
export const cancelBatch = (id: string) =>
  api.patch<{ batch: Batch }>(`/batches/${id}/cancel`);
export const getBatchOrders = (id: string) =>
  api.get<{ summary: any; items: any[] }>(`/batches/${id}/orders`);
