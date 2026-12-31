// src/app/(site)/batches/[id]/page.tsx
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BatchDetails } from "@/components/batches/batch-details";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPublicBatchById } from "@/lib/api/server/public-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const batch = await fetchPublicBatchById(id).catch(() => undefined);

  if (batch === null) return { title: "Batch not found | KrishiHaat" };
  if (!batch) return { title: "Batch details | KrishiHaat" };

  const title = `${batch.title} | KrishiHaat`;
  const description =
    `${batch.cropName} from ${batch.district}, ৳${batch.pricePerKg}/kg. ${batch.description}`.slice(
      0,
      160,
    );

  return {
    title,
    description,
    openGraph: { title, description, images: [batch.image] },
  };
}

export default function BatchDetailsPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <Skeleton className="mx-auto my-8 h-144 max-w-6xl rounded-3xl" />
      }
    >
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Props) {
  const { id } = await params;
  const batch = await fetchPublicBatchById(id);
  if (!batch) notFound();

  return <BatchDetails batch={batch} />;
}
