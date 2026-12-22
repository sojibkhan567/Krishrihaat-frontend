// src/components/batches/batch-order-panel.tsx
import { Card, CardContent } from "@/components/ui/card";
import { PackageCheck } from "lucide-react";
import { BatchStockMeter } from "./batch-stock-meter";
import { OrderAction } from "./order-action";
import type { Batch } from "@/types/batch";

export function BatchOrderPanel({ batch }: { batch: Batch }) {
  return (
    <Card className="sticky top-24 border-primary/15 bg-linear-to-b from-primary/3 to-transparent">
      <CardContent className="space-y-5 pt-6">
        <div>
          <p className="font-heading text-3xl font-bold text-primary">
            ৳{batch.pricePerKg}
            <span className="text-sm font-normal text-muted-foreground">
              /kg
            </span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Minimum order {batch.minOrderKg}kg
          </p>
        </div>

        <BatchStockMeter batch={batch} />

        <OrderAction batch={batch} />

        <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            Orders close on the harvest date. Payment is processed securely
            through SSLCommerz.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
