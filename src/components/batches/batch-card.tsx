// src/components/batches/batch-card.tsx
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, CalendarDays, Scale } from "lucide-react";
import type { Batch } from "@/types/batch";

export function BatchCard({ batch }: { batch: Batch }) {
  const soldPercent = Math.min(
    100,
    Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100),
  );
  const isSoldOut = batch.availableKg <= 0;

  return (
    <Link href={`/batches/${batch._id}`}>
      <Card className="group overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative h-44 w-full overflow-hidden bg-muted">
          <Image
            src={batch.image}
            alt={batch.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized
          />
          <div className="absolute left-3 top-3 flex gap-1.5">
            <Badge className="bg-background/90 text-foreground backdrop-blur">
              {batch.category}
            </Badge>
            {isSoldOut && <Badge variant="destructive">Sold Out</Badge>}
          </div>
        </div>

        <CardContent className="space-y-3 p-4">
          <div>
            <h3 className="line-clamp-1 font-heading font-semibold">
              {batch.title}
            </h3>
            <p className="text-sm text-muted-foreground">{batch.farmName}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {batch.district}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {new Date(batch.harvestDate).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="font-heading text-lg font-bold text-primary">
                ৳{batch.pricePerKg}
                <span className="text-xs font-normal text-muted-foreground">
                  /kg
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Min order {batch.minOrderKg}kg
              </p>
            </div>
            <div className="w-24 text-right">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${soldPercent}%` }}
                />
              </div>
              <p className="mt-1 flex items-center justify-end gap-1 text-xs text-muted-foreground">
                <Scale className="h-3 w-3" />
                {batch.availableKg}kg left
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
