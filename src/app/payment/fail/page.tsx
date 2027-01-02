/* eslint-disable react-hooks/set-state-in-effect */
// src/app/payment/fail/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PaymentResultCard } from "@/components/payment/payment-result-card";
import { verifyPaymentSession } from "@/lib/api/payments";
import { ApiClientError } from "@/lib/api-client";
import type { Order } from "@/types/order";

function PaymentFailInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    // Still verify — records the FAILED/CANCELLED payment server-side even
    // though we already know the outcome is negative for this page.
    verifyPaymentSession(sessionId)
      .then((res) => setOrder(res.order))
      .catch((err) =>
        console.error(err instanceof ApiClientError ? err.message : err),
      )
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Checking payment status…</p>
      </div>
    );
  }

  return (
    <PaymentResultCard
      isSuccess={false}
      order={order}
      onViewOrders={() => router.push("/dashboard/user/orders")}
      onKeepBrowsing={() => router.push("/batches")}
    />
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={null}>
      <PaymentFailInner />
    </Suspense>
  );
}
