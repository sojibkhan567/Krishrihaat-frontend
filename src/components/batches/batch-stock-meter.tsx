// src/components/batches/batch-stock-meter.tsx
import { Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Batch } from "@/types/batch";

export function BatchStockMeter({ batch }: { batch: Batch }) {
  const soldKg = batch.totalKg - batch.availableKg;
  const soldPercent = Math.min(100, Math.round((soldKg / batch.totalKg) * 100));
  const isSoldOut = batch.availableKg <= 0;
  const isAlmostGone = !isSoldOut && batch.availableKg <= batch.totalKg * 0.15;

  const barColor = isSoldOut
    ? "bg-zinc-400"
    : isAlmostGone
      ? "bg-amber-500"
      : "bg-primary";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Scale className="h-3.5 w-3.5" />
          {isSoldOut ? "Sold out" : `${batch.availableKg}kg available`}
        </span>
        <span className="text-muted-foreground">
          {soldKg}/{batch.totalKg}kg sold
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${Math.max(soldPercent, 2)}%` }}
        />
      </div>
      {isAlmostGone && (
        <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
          Going fast — order soon
        </p>
      )}
    </div>
  );
}
