// src/app/page.tsx
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sprout,
  ShieldCheck,
  Wallet,
  Truck,
  Users,
  ArrowRight,
  ShoppingBasket,
  ClipboardCheck,
  PackageCheck,
} from "lucide-react";

const stats = [
  { label: "Harvest Batches Listed", value: "120+" },
  { label: "Verified Farmer Groups", value: "35+" },
  { label: "Kg Delivered", value: "48,000+" },
  { label: "Districts Covered", value: "22" },
];

const howItWorks = [
  {
    icon: ShoppingBasket,
    title: "Browse upcoming harvests",
    description:
      "See crops listed before they're picked — crop, district, harvest date, and price per kg, straight from the farm.",
  },
  {
    icon: ClipboardCheck,
    title: "Pre-order in kg",
    description:
      "Choose how much you want and pay securely online with SSLCommerz. No middlemen, no guesswork.",
  },
  {
    icon: PackageCheck,
    title: "Track and receive",
    description:
      "Follow your order from Confirmed to Dispatched to Delivered, right from your dashboard.",
  },
];

const whyKrishiHaat = [
  {
    icon: ShieldCheck,
    title: "Verified operators only",
    description:
      "Every farmer group is verified by our admin team before they can list a batch.",
  },
  {
    icon: Wallet,
    title: "Fair prices for farmers",
    description:
      "Farmers know demand before harvest and get paid upfront — no 3–4 layers of middlemen.",
  },
  {
    icon: Truck,
    title: "Fresh, traceable produce",
    description:
      "Buyers know exactly which farm and district their mango, lychee or rice came from.",
  },
  {
    icon: Users,
    title: "Built for Bangladesh",
    description:
      "Districts, delivery and pricing are all built around how produce actually moves here.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-primary/5 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 bg-accent/15 text-accent-foreground"
            >
              Farm-to-home pre-orders
            </Badge>
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              One place for the harvest,{" "}
              <span className="text-primary">from the field to the city.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Verified farmer groups across Bangladesh list their upcoming
              mango, lychee, rice and honey harvests. You pre-order in kg, pay
              securely, and get it delivered fresh — at a fair price, straight
              from the source.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/batches">
                  Browse Harvest Batches
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/register">I sell my harvest</Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-heading text-2xl font-bold text-primary sm:text-3xl">
                  {s.value}
                </p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight">
            How KrishiHaat works
          </h2>
          <p className="mt-3 text-muted-foreground">
            From an upcoming harvest to your doorstep, in three simple steps.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {howItWorks.map((step, i) => (
            <Card
              key={step.title}
              className="relative border-none bg-muted/30 shadow-none"
            >
              <CardContent className="pt-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="absolute right-6 top-6 font-heading text-3xl font-bold text-muted-foreground/20">
                  0{i + 1}
                </span>
                <h3 className="font-heading font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Why KrishiHaat */}
      <section className="border-y bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight">
              Why KrishiHaat
            </h2>
            <p className="mt-3 text-muted-foreground">
              Cutting out the middlemen, for everyone benefit.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyKrishiHaat.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border bg-background p-6"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="overflow-hidden rounded-2xl bg-primary px-8 py-14 text-center text-primary-foreground sm:px-16">
          <Sprout className="mx-auto mb-4 h-10 w-10" />
          <h2 className="font-heading text-3xl font-bold tracking-tight">
            Have a harvest coming up?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/90">
            Join as a verified operator and start taking pre-orders before you
            even pick the crop.
          </p>
          <Button size="lg" variant="secondary" className="mt-8" asChild>
            <Link href="/register">
              Register your farm
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                <Sprout className="h-4 w-4 text-primary-foreground" />
              </span>
              <span className="font-heading font-semibold">KrishiHaat</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 KrishiHaat. Farm-to-home harvest pre-orders.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
