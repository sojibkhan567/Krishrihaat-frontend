"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { OrderForm } from "@/components/batches/order-form";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import type { Batch } from "@/types/batch";

interface Props {
  batch: Batch;
  /** why the batch can't be ordered, decided on the server */
  reason: string | null;
}

export function PreOrderPanel(props: Props) {
  return (
    <Suspense fallback={null}>
      <Panel {...props} />
    </Suspense>
  );
}

function Panel({ batch, reason }: Props) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as
    | { name: string; email: string; role?: string }
    | undefined;
  const [open, setOpen] = useState(false);

  const notBuyer = !!user && user.role !== "buyer";
  const note = reason ?? (notBuyer ? "Only buyers can place orders." : null);

  function preOrder() {
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`,
      );
      return;
    }
    setOpen(true);
  }

  return (
    <>
      <Button
        size="lg"
        disabled={isPending || !!note}
        onClick={preOrder}
        className="h-14 w-full rounded-full text-lg shadow-xl shadow-primary/30"
      >
        Pre-order Now
      </Button>
      {note && (
        <p className="text-center font-medium text-amber-700 dark:text-amber-300">
          {note}
        </p>
      )}
      {user && !notBuyer && (
        <OrderForm
          open={open}
          onOpenChange={setOpen}
          batch={batch}
          buyer={{ name: user.name, email: user.email }}
          onDone={async () => router.refresh()} // reloads the stock from the server
        />
      )}
    </>
  );
}
