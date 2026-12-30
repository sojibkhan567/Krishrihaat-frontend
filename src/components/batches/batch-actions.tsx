"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  cancelBatch,
  deleteBatch,
  markDelivered,
  markDispatched,
} from "@/lib/api/batches";
import type { Batch } from "@/types/batch";

type ActionKey = "dispatch" | "deliver" | "cancel" | "delete";

const ACTIONS: Record<
  ActionKey,
  {
    title: string;
    description: string;
    confirm: string;
    success: string;
    danger: boolean;
    run: (id: string) => Promise<unknown>;
  }
> = {
  dispatch: {
    title: "Mark as dispatched?",
    description: "This batch will move from Open to Dispatched.",
    confirm: "Mark dispatched",
    success: "Batch marked as dispatched",
    danger: false,
    run: markDispatched,
  },
  deliver: {
    title: "Mark as delivered?",
    description: "This batch will move from Dispatched to Delivered.",
    confirm: "Mark delivered",
    success: "Batch marked as delivered",
    danger: false,
    run: markDelivered,
  },
  cancel: {
    title: "Cancel this batch?",
    description: "Use this for a failed harvest.",
    confirm: "Cancel batch",
    success: "Batch cancelled",
    danger: true,
    run: cancelBatch,
  },
  delete: {
    title: "Delete this batch?",
    description: "This permanently removes the batch and cannot be undone.",
    confirm: "Delete batch",
    success: "Batch deleted",
    danger: true,
    run: deleteBatch,
  },
};

const pill = "h-8 rounded-full px-3 text-xs font-semibold";
const primary = `${pill} bg-[#2f5d2b] text-white hover:bg-[#264b23]`;
const soft = `${pill} bg-[#eef1e4] text-[#1f2a1c] hover:bg-[#e3e8d5]`;
const textDanger = `${pill} text-[#b3261e] hover:bg-red-50 hover:text-[#b3261e]`;

interface Props {
  batch: Batch;
  onViewOrders: (batch: Batch) => void;
  onChanged: () => Promise<void>;
}

export function BatchActions({ batch, onViewOrders, onChanged }: Props) {
  const [action, setAction] = useState<ActionKey | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const id = String(batch._id);
  const config = action ? ACTIONS[action] : null;

  const ask = (key: ActionKey) => {
    setAction(key);
    setOpen(true);
  };

  async function confirm() {
    if (!config) return;
    setBusy(true);
    try {
      await config.run(id);
      toast.success(config.success);
      setOpen(false);
      await onChanged();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex max-w-[280px] flex-wrap items-center gap-2">
      <Button
        variant="ghost"
        className={soft}
        onClick={() => onViewOrders(batch)}
      >
        View orders
      </Button>

      {batch.status === "open" && (
        <>
          <Button className={primary} onClick={() => ask("dispatch")}>
            Mark dispatched
          </Button>
          <Button asChild variant="outline" className={pill}>
            <Link href={`/dashboard/operator/my-batches/${id}/edit`}>Edit</Link>
          </Button>
          <Button
            variant="ghost"
            className={textDanger}
            onClick={() => ask("cancel")}
          >
            Cancel
          </Button>
          <Button
            variant="ghost"
            className={textDanger}
            onClick={() => ask("delete")}
          >
            Delete
          </Button>
        </>
      )}

      {batch.status === "dispatched" && (
        <>
          <Button className={primary} onClick={() => ask("deliver")}>
            Mark delivered
          </Button>
          <Button
            variant="ghost"
            className={textDanger}
            onClick={() => ask("cancel")}
          >
            Cancel
          </Button>
        </>
      )}

      <AlertDialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{config?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {batch.title}: {config?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Go back</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className={
                config?.danger
                  ? "bg-[#b3261e] text-white hover:bg-[#961f19]"
                  : primary
              }
              onClick={(e) => {
                e.preventDefault(); // stay open until the request finishes
                void confirm();
              }}
            >
              {busy ? "Working..." : config?.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
