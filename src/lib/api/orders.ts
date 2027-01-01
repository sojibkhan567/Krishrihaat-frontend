/* eslint-disable @typescript-eslint/no-explicit-any */
// src/lib/api/orders.ts
import { api } from "@/lib/api-client";
import type { Order, OrderStatusCounts } from "@/types/order";

export interface OrderListParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

function toQS(p: OrderListParams) {
  const qs = new URLSearchParams();
  if (p.status) qs.set("status", p.status);
  if (p.search) qs.set("search", p.search);
  if (p.page) qs.set("page", String(p.page));
  if (p.limit) qs.set("limit", String(p.limit));
  return qs.toString();
}

export const listMyOrders = (params: OrderListParams = {}) =>
  api.get<{ items: Order[]; pagination: any }>(`/orders/me?${toQS(params)}`);

export const getOrderStatusCounts = () =>
  api.get<OrderStatusCounts>("/orders/me/status-counts");

export const getOrder = (id: string) =>
  api.get<{ order: Order }>(`/orders/${id}`);

// Creates the order AND the Stripe Checkout session in one request; returns
// checkoutUrl to redirect the browser to.
export const createOrder = (payload: {
  batchId: string;
  kg: number;
  deliveryDistrict: string;
  deliveryAddress: string;
}) => api.post<{ order: Order; checkoutUrl: string }>("/orders", payload);
