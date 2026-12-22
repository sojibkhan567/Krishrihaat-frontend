/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from "@/lib/api-client";
import type { Order } from "@/types/order";

export const listMyOrders = (status?: string) =>
  api.get<{ items: Order[]; pagination: any }>(
    `/orders/me${status ? `?status=${status}` : ""}`,
  );

export const createOrder = (payload: {
  batchId: string;
  kg: number;
  deliveryDistrict: string;
  deliveryAddress: string;
}) => api.post<{ order: Order }>("/orders", payload);
