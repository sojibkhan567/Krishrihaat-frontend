// src/lib/api/payments.ts
import { api } from "@/lib/api-client";
import type { Order } from "@/types/order";

interface VerifySessionResponse {
  order: Order;
  payment: {
    stripeSessionId: string;
    amount: number;
    status: "VALID" | "FAILED" | "CANCELLED";
  } | null;
  resultStatus: "success" | "cancelled" | "pending";
}

export const verifyPaymentSession = (sessionId: string) =>
  api.get<VerifySessionResponse>(`/payments/verify/${sessionId}`);
