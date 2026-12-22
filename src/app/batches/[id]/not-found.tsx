// src/app/batches/[id]/not-found.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PackageX, ArrowLeft } from "lucide-react";

export default function BatchNotFound() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <PackageX className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="font-heading text-2xl font-bold">Batch not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        This batch may have been removed, sold out and archived, or the link is
        incorrect.
      </p>
      <Button asChild className="mt-6">
        <Link href="/batches">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Browse all batches
        </Link>
      </Button>
    </div>
  );
}
