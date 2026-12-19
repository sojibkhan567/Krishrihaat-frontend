// src/components/admin/crops/delete-crop-dialog.tsx
"use client";

import { toast } from "sonner";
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
import { deleteCrop } from "@/lib/api/crops";
import { ApiClientError } from "@/lib/api-client";
import type { Crop } from "@/types/crop";

interface DeleteCropDialogProps {
  crop: Crop | null;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function DeleteCropDialog({
  crop,
  onOpenChange,
  onSuccess,
}: DeleteCropDialogProps) {
  async function handleDelete() {
    if (!crop) return;
    try {
      await deleteCrop(crop._id);
      toast.success(`"${crop.name}" deleted`);
      onSuccess();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : "Could not delete crop",
      );
    } finally {
      onOpenChange(false);
    }
  }

  return (
    <AlertDialog
      open={Boolean(crop)}
      onOpenChange={(v) => !v && onOpenChange(false)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {crop?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the crop and its image. This can not be
            undone, and any harvest batch still referencing it may break.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
