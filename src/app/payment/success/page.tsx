// src/app/payment/success/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { PaymentResultCard } from "@/components/payment/payment-result-card";
import { verifyPaymentSession } from "@/lib/api/payments";
import { ApiClientError } from "@/lib/api-client";
import type { Order } from "@/types/order";

function PaymentSuccessInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }
    verifyPaymentSession(sessionId)
      .then((res) => {
        setOrder(res.order);
        setIsSuccess(res.resultStatus === "success");
      })
      .catch((err) =>
        console.error(err instanceof ApiClientError ? err.message : err),
      )
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Confirming your payment…</p>
      </div>
    );
  }

  return (
    <PaymentResultCard
      isSuccess={isSuccess}
      order={order}
      onViewOrders={() => router.push("/dashboard/user/orders")}
      onKeepBrowsing={() => router.push("/batches")}
    />
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentSuccessInner />
    </Suspense>
  );
}
