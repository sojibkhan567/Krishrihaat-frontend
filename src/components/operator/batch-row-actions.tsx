// src/components/operator/batch-row-actions.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Truck, PackageCheck, Ban, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  markDispatched,
  markDelivered,
  cancelBatch,
  deleteBatch,
} from "@/lib/api/batches";
import { ApiClientError } from "@/lib/api-client";
import type { Batch } from "@/types/batch";

interface BatchRowActionsProps {
  batch: Batch;
  onEdit: () => void;
  onChanged: () => void;
}

export function BatchRowActions({
  batch,
  onEdit,
  onChanged,
}: BatchRowActionsProps) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  async function run(action: () => Promise<unknown>, successMsg: string) {
    try {
      await action();
      toast.success(successMsg);
      onChanged();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : "Action failed",
      );
    }
  }

  const canEdit = batch.status === "open";
  const canDispatch = batch.status === "open";
  const canDeliver = batch.status === "dispatched";
  const canCancel = batch.status === "open" || batch.status === "dispatched";
  const canDelete =
    batch.status === "open" && batch.totalKg === batch.availableKg;

  return (
    <div className="flex items-center justify-end gap-1.5">
      {canEdit && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-primary/30 text-primary hover:bg-primary/10"
              onClick={onEdit}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Edit batch</TooltipContent>
        </Tooltip>
      )}

      {canDispatch && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() =>
                run(
                  () => markDispatched(batch._id),
                  "Batch marked as dispatched",
                )
              }
            >
              <Truck className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Mark dispatched</TooltipContent>
        </Tooltip>
      )}

      {canDeliver && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              onClick={() =>
                run(() => markDelivered(batch._id), "Batch marked as delivered")
              }
            >
              <PackageCheck className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Mark delivered</TooltipContent>
        </Tooltip>
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full"
            asChild
          >
            <Link href={`/dashboard/operator/my-batches/${batch._id}`}>
              <Eye className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent>View orders</TooltipContent>
      </Tooltip>

      {canCancel && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10"
              onClick={() => setCancelOpen(true)}
            >
              <Ban className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Cancel batch</TooltipContent>
        </Tooltip>
      )}

      {canDelete && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Delete batch</TooltipContent>
        </Tooltip>
      )}

      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this batch?</AlertDialogTitle>
            <AlertDialogDescription>
              Paid orders move to <strong>Refund Pending</strong>, unpaid ones
              are cancelled. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep batch</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                run(() => cancelBatch(batch._id), "Batch cancelled")
              }
            >
              Yes, cancel batch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {batch.title}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the batch and its image. This can&apos;t
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => run(() => deleteBatch(batch._id), "Batch deleted")}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
