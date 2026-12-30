// src/lib/api/orders.ts
import { api } from "@/lib/api-client";
import type { Order } from "@/types/order";

export const createOrder = (payload: {
  batchId: string;
  kg: number;
  deliveryDistrict: string;
  deliveryAddress: string;
}) => api.post<{ order: Order; checkoutUrl: string }>("/orders", payload);
