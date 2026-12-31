// src/components/batches/batch-details.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  Tractor,
  Truck,
} from "lucide-react";

import { OrderForm } from "@/components/batches/order-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import type { Batch } from "@/types/batch";

const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));

/** Why this batch can't be ordered, or null if it can. */
function unavailableReason(batch: Batch): string | null {
  if (batch.status !== "open") return `This batch is ${batch.status}.`;
  // "today" is the date in Bangladesh; harvest day itself still counts
  const today = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
  if (new Date(batch.harvestDate).toISOString().slice(0, 10) < today) {
    return "The harvest date has passed.";
  }
  if (batch.availableKg <= 0) return "Sold out.";
  if (batch.availableKg < batch.minOrderKg) {
    return "The remaining quantity is below the minimum order.";
  }
  return null;
}

export function BatchDetails({ batch }: { batch: Batch }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as
    | { name: string; email: string; role?: string }
    | undefined;
  const [open, setOpen] = useState(false);

  const booked = Math.min(
    100,
    Math.max(0, ((batch.totalKg - batch.availableKg) / batch.totalKg) * 100),
  );

  const facts = [
    {
      icon: CalendarDays,
      label: "Harvest date",
      value: formatDate(batch.harvestDate),
    },
    { icon: MapPin, label: "District", value: batch.district },
    { icon: Package, label: "Minimum order", value: `${batch.minOrderKg} kg` },
    {
      icon: Truck,
      label: "Delivery charge",
      value: `৳${batch.deliveryCharge}`,
    },
  ];

  const reason = unavailableReason(batch);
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
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <Link
        href="/batches"
        className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> All batches
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={batch.image}
            alt={batch.title}
            className="aspect-4/3 w-full rounded-3xl object-cover shadow-2xl shadow-primary/15"
          />
          <section className="space-y-3 rounded-3xl border bg-card p-6">
            <h2 className="text-2xl font-bold">About this harvest</h2>
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
              {batch.description}
            </p>
          </section>
          <section className="flex items-center gap-4 rounded-3xl border bg-card p-6">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Tractor className="h-7 w-7" />
            </span>
            <div>
              <p className="text-xl font-bold">{batch.farmName}</p>
              <p className="text-muted-foreground">
                {batch.operatorName} · {batch.district}
              </p>
            </div>
          </section>
        </div>

        <aside className="space-y-5 rounded-3xl border bg-card p-6 shadow-xl shadow-primary/10 lg:sticky lg:top-24">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge>{batch.cropName}</Badge>
              <Badge variant="secondary" className="capitalize">
                {batch.category}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold md:text-4xl">{batch.title}</h1>
            <p className="text-4xl font-bold text-primary">
              ৳{batch.pricePerKg}
              <span className="text-base font-normal text-muted-foreground">
                {" "}
                / kg
              </span>
            </p>
          </div>

          <div className="space-y-2">
            <div
              role="progressbar"
              aria-label="Booked"
              aria-valuenow={Math.round(booked)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 overflow-hidden rounded-full bg-secondary"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${booked}%`,
                  minWidth: booked > 0 ? "0.75rem" : 0,
                }}
              />
            </div>
            <p className="flex justify-between text-sm text-muted-foreground">
              <span>{Math.round(booked)}% booked</span>
              <span>
                {batch.availableKg} of {batch.totalKg} kg available
              </span>
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-muted p-3">
                <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="h-4 w-4 text-primary" /> {label}
                </dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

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
        </aside>
      </div>

      {user && !notBuyer && (
        <OrderForm
          open={open}
          onOpenChange={setOpen}
          batch={batch}
          buyer={{ name: user.name, email: user.email }}
          onDone={async () => router.refresh()} // reloads the stock from the server
        />
      )}
    </main>
  );
}
