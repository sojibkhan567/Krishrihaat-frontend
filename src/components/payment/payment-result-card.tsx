// src/components/payment/payment-result-card.tsx
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Order } from "@/types/order";

interface PaymentResultCardProps {
  isSuccess: boolean;
  order: Order | null;
  onViewOrders: () => void;
  onKeepBrowsing: () => void;
}

export function PaymentResultCard({
  isSuccess,
  order,
  onViewOrders,
  onKeepBrowsing,
}: PaymentResultCardProps) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${isSuccess ? "bg-primary/10" : "bg-destructive/10"}`}
        >
          {isSuccess ? (
            <Check className="h-8 w-8 text-primary" />
          ) : (
            <X className="h-8 w-8 text-destructive" />
          )}
        </div>

        <h1 className="font-heading text-2xl font-bold">
          {isSuccess ? "Pre-order confirmed" : "Payment failed"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {isSuccess
            ? `${order?.farmName ?? "The farmer group"} will harvest and dispatch your order. You can follow it in My Orders.`
            : "Your pre-order wasn't confirmed. You can try again from My Orders."}
        </p>

        {order && (
          <div className="mt-6 divide-y rounded-lg border text-left text-sm">
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Batch</span>
              <span className="font-medium">{order.batchTitle}</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Quantity</span>
              <span className="font-medium">{order.kg} kg</span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">
                {isSuccess ? "Amount paid" : "Amount"}
              </span>
              <span className="font-medium">
                ৳{order.totalAmount.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Expected harvest</span>
              <span className="font-medium">
                {new Date(order.harvestDate).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3">
              <span className="text-muted-foreground">Status</span>
              <div className="flex gap-1.5">
                <Badge variant="outline">{order.status}</Badge>
                <Badge
                  variant={
                    order.paymentStatus === "paid" ? "default" : "outline"
                  }
                  className={
                    order.paymentStatus === "paid"
                      ? "border-none bg-primary text-primary-foreground"
                      : ""
                  }
                >
                  {order.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                </Badge>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-2">
          <Button className="flex-1" onClick={onViewOrders}>
            My orders
          </Button>
          <Button variant="outline" className="flex-1" onClick={onKeepBrowsing}>
            Keep browsing
          </Button>
        </div>
      </div>
    </div>
  );
}
