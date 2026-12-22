// src/components/batches/batch-hero-image.tsx
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { batchStatusColors } from "@/lib/status-badges";
import { getCategoryStyle } from "@/lib/category-colors";
import type { Batch } from "@/types/batch";

export function BatchHeroImage({ batch }: { batch: Batch }) {
  const style = getCategoryStyle(batch.category);

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-xl bg-muted sm:h-96">
      <Image
        src={batch.image}
        alt={batch.title}
        fill
        className="object-cover"
        sizes="(max-width: 1024px) 100vw, 60vw"
        unoptimized
        priority
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/40 via-black/0 to-black/0" />
      <div className="absolute left-4 top-4 flex gap-2">
        <Badge
          className={`gap-1 border font-medium backdrop-blur ${style.badge}`}
        >
          <style.icon className="h-3.5 w-3.5" />
          {batch.category}
        </Badge>
        <StatusBadge status={batch.status} colorMap={batchStatusColors} />
      </div>
    </div>
  );
}
