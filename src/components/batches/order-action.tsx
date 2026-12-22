/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/batches/order-action.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShoppingBasket, Lock } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { PlaceOrderDialog } from "./place-order-dialog";
import type { Batch } from "@/types/batch";

export function OrderAction({ batch }: { batch: Batch }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [dialogOpen, setDialogOpen] = useState(false);

  const user = session?.user as any;
  const role = user?.role as "buyer" | "operator" | "admin" | undefined;
  const isSoldOut = batch.availableKg <= 0;
  const isClosed = batch.status !== "open";

  if (isPending) {
    return (
      <Button className="w-full" size="lg" disabled>
        Loading…
      </Button>
    );
  }

  if (!user) {
    return (
      <Button
        className="w-full"
        size="lg"
        onClick={() =>
          router.push(
            `/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`,
          )
        }
      >
        <ShoppingBasket className="mr-2 h-4 w-4" />
        Log in to Pre-Order
      </Button>
    );
  }

  if (role === "operator" || role === "admin") {
    return (
      <div className="space-y-2">
        <Button className="w-full" size="lg" disabled>
          <Lock className="mr-2 h-4 w-4" />
          Pre-Orders are for Buyers
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {role === "operator" ? "Operator" : "Admin"} accounts can&apos;t place
          pre-orders.
        </p>
      </div>
    );
  }

  if (isClosed) {
    return (
      <Button className="w-full" size="lg" disabled>
        Batch {batch.status === "cancelled" ? "Cancelled" : "Closed"}
      </Button>
    );
  }

  if (isSoldOut) {
    return (
      <Button className="w-full" size="lg" disabled>
        Sold Out
      </Button>
    );
  }

  return (
    <>
      <Button className="w-full" size="lg" onClick={() => setDialogOpen(true)}>
        <ShoppingBasket className="mr-2 h-4 w-4" />
        Place Pre-Order
      </Button>
      <PlaceOrderDialog
        batch={batch}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
