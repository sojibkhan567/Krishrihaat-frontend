// src/lib/api/orders.ts
import { api } from "@/lib/api-client";
import type { CreateOrderPayload, Order } from "@/types/order";

export const createOrder = (payload: CreateOrderPayload) =>
  api.post<{ order: Order }>("/orders", payload);
