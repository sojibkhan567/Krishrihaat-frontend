// src/lib/api/payments.ts
import { api } from "@/lib/api-client";
import type { Order } from "@/types/order";

export type PaymentResultStatus = "VALID" | "FAILED" | "CANCELLED";

interface VerifySessionResponse {
  order: Order;
  payment: {
    stripeSessionId: string;
    amount: number;
    status: PaymentResultStatus;
  } | null;
  resultStatus: "success" | "failed";
}

export const verifyPaymentSession = (sessionId: string) =>
  api.get<VerifySessionResponse>(`/payments/verify/${sessionId}`);
