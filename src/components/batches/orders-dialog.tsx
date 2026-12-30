"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getBatchOrders } from "@/lib/api/batches";
import type { Batch } from "@/types/batch";

type Orders = Awaited<ReturnType<typeof getBatchOrders>>;

/** "totalKg" -> "Total kg" */
const label = (key: string) => {
  const words = key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

// The order shape is unknown, so show every simple field and skip ids and objects.
const fields = (row: Record<string, any>) =>
  Object.entries(row ?? {}).filter(
    ([key, value]) =>
      !/(^_|Id$)/.test(key) && value !== null && typeof value !== "object",
  );

function OrdersList({ batchId }: { batchId: string }) {
  const [data, setData] = useState<Orders | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBatchOrders(batchId)
      .then((res) => active && setData(res))
      .catch((e: unknown) => {
        if (active)
          setError(e instanceof Error ? e.message : "Could not load orders");
      });
    return () => {
      active = false;
    };
  }, [batchId]);

  if (error) return <p className="text-sm text-[#b3261e]">{error}</p>;
  if (!data) return <Skeleton className="h-32 w-full" />;

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {fields(data.summary).map(([key, value]) => (
          <div key={key} className="rounded-xl bg-[#f4f6ec] p-3">
            <dt className="text-xs text-muted-foreground">{label(key)}</dt>
            <dd className="font-semibold">{String(value)}</dd>
          </div>
        ))}
      </dl>

      {data.items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No orders yet.
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {data.items.map((order, i) => (
            <li
              key={order._id ?? i}
              className="grid grid-cols-2 gap-x-4 gap-y-1 p-3 text-sm"
            >
              {fields(order).map(([key, value]) => (
                <p key={key} className="break-words">
                  <span className="text-muted-foreground">{label(key)}: </span>
                  {String(value)}
                </p>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function OrdersDialog({
  batch,
  onClose,
}: {
  batch: Batch | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!batch} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Orders</DialogTitle>
          <DialogDescription>{batch?.title}</DialogDescription>
        </DialogHeader>
        {batch && (
          <OrdersList key={String(batch._id)} batchId={String(batch._id)} />
        )}
      </DialogContent>
    </Dialog>
  );
}
