"use client";

import { useCallback, useEffect, useState } from "react";
import { listBatches } from "@/lib/api/batches";
import type { Batch } from "@/types/batch";

const PAGE_SIZE = 50;

/** Loads every page, so the tab counts cover all batches, not just page 1. */
async function fetchAllMine(): Promise<Batch[]> {
  const byId = new Map<string, Batch>();

  for (let page = 1; ; page++) {
    const { items, pagination } = await listBatches({
      mine: true,
      page,
      limit: PAGE_SIZE,
    });

    const before = byId.size;
    items.forEach((b) => byId.set(String(b._id), b));

    const totalPages: number | undefined =
      pagination?.totalPages ?? pagination?.pages;

    // Stop on the last page, or when a page brings nothing new.
    if (byId.size === before || (totalPages && page >= totalPages)) break;
  }

  return [...byId.values()];
}

export function useMyBatches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(
    () =>
      fetchAllMine()
        .then((data) => {
          setBatches(data);
          setError(null);
        })
        .catch((e: unknown) => {
          setError(e instanceof Error ? e.message : "Could not load batches");
        })
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { batches, loading, error, reload };
}
