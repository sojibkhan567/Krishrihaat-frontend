// src/components/batches/batch-info-bar.tsx
import { MapPin, CalendarDays, Truck } from "lucide-react";
import type { Batch } from "@/types/batch";

export function BatchInfoBar({ batch }: { batch: Batch }) {
  return (
    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <MapPin className="h-4 w-4 text-primary" />
        {batch.district}
      </span>
      <span className="flex items-center gap-1.5">
        <CalendarDays className="h-4 w-4 text-primary" />
        Harvest: {new Date(batch.harvestDate).toLocaleDateString()}
      </span>
      <span className="flex items-center gap-1.5">
        <Truck className="h-4 w-4 text-primary" />৳{batch.deliveryCharge}{" "}
        delivery
      </span>
    </div>
  );
}
