// src/lib/api/crops.ts
import { api } from "@/lib/api-client";
import type { Crop, CropListResponse } from "@/types/crop";

export interface CropListParams {
  page?: number;
  limit?: number;
  category?: string;
  isActive?: boolean;
  search?: string;
}

function toQueryString(params: CropListParams) {
  const qs = new URLSearchParams();
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.category) qs.set("category", params.category);
  if (params.isActive !== undefined)
    qs.set("isActive", String(params.isActive));
  if (params.search) qs.set("search", params.search);
  return qs.toString();
}

export function listCrops(params: CropListParams = {}) {
  return api.get<CropListResponse>(`/crops?${toQueryString(params)}`);
}

export function createCrop(formData: FormData) {
  return api.post<{ crop: Crop }>("/crops", formData);
}

export function updateCrop(id: string, formData: FormData) {
  return api.patch<{ crop: Crop }>(`/crops/${id}`, formData);
}

export function toggleCropStatus(id: string, isActive: boolean) {
  return api.patch<{ crop: Crop }>(`/crops/${id}/status`, { isActive });
}

export function deleteCrop(id: string) {
  return api.delete<null>(`/crops/${id}`);
}
