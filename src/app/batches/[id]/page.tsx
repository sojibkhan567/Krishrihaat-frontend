// src/app/batches/[id]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { BatchHeroImage } from "@/components/batches/batch-hero-image";
import { BatchInfoBar } from "@/components/batches/batch-info-bar";
import { BatchOrderPanel } from "@/components/batches/batch-order-panel";
import { fetchPublicBatchById } from "@/lib/api/server/public-data";

interface BatchDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: BatchDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const batch = await fetchPublicBatchById(id);

  if (!batch) return { title: "Batch not found" };

  return {
    title: batch.title,
    description: batch.description.slice(0, 160),
    alternates: { canonical: `/batches/${id}` },
    openGraph: {
      title: batch.title,
      description: batch.description.slice(0, 160),
      images: [{ url: batch.image }],
      url: `/batches/${id}`,
    },
  };
}

export default async function BatchDetailPage({
  params,
}: BatchDetailPageProps) {
  const { id } = await params;
  const batch = await fetchPublicBatchById(id);

  if (!batch) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        {/* Left: image + description */}
        <div className="space-y-6">
          <BatchHeroImage batch={batch} />

          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
              {batch.title}
            </h1>
            <p className="mt-1 text-muted-foreground">
              {batch.farmName} · {batch.operatorName}
            </p>
          </div>

          <BatchInfoBar batch={batch} />

          <Card>
            <CardContent className="pt-6">
              <h2 className="mb-2 font-heading font-semibold">
                About this harvest
              </h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">
                {batch.description}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right: order panel */}
        <div>
          <BatchOrderPanel batch={batch} />
        </div>
      </div>
    </div>
  );
}
