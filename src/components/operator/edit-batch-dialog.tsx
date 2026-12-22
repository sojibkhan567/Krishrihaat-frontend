// src/components/operator/edit-batch-dialog.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { updateBatch } from "@/lib/api/batches";
import { ApiClientError } from "@/lib/api-client";
import type { Batch } from "@/types/batch";

export function EditBatchDialog({
  batch,
  onOpenChange,
  onSuccess,
}: {
  batch: Batch | null;
  onOpenChange: (v: boolean) => void;
  onSuccess: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    deliveryCharge: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (batch) {
      setForm({
        title: batch.title,
        description: batch.description,
        totalKg: String(batch.totalKg),
        pricePerKg: String(batch.pricePerKg),
        minOrderKg: String(batch.minOrderKg),
        deliveryCharge: String(batch.deliveryCharge),
      });
      setPreviewUrl(batch.image);
      setImageFile(null);
      setErrors({});
    }
  }, [batch]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!batch) return;
    setErrors({});
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append("image", imageFile);

    setLoading(true);
    try {
      await updateBatch(batch._id, fd);
      toast.success("Batch updated");
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiClientError && err.errors) {
        const fe: Record<string, string> = {};
        for (const [k, v] of Object.entries(err.errors))
          if (v?.[0]) fe[k] = v[0];
        setErrors(fe);
      } else
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not update batch",
        );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={Boolean(batch)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading">Edit Batch</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex h-32 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/40 hover:border-primary/50"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-6 w-6 text-muted-foreground" />
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setImageFile(f);
                setPreviewUrl(URL.createObjectURL(f));
              }
            }}
          />

          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Total kg</Label>
              <Input
                type="number"
                value={form.totalKg}
                onChange={(e) => setForm({ ...form, totalKg: e.target.value })}
              />
              {errors.totalKg && (
                <p className="text-sm text-destructive">{errors.totalKg}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Price/kg</Label>
              <Input
                type="number"
                value={form.pricePerKg}
                onChange={(e) =>
                  setForm({ ...form, pricePerKg: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Min order (kg)</Label>
              <Input
                type="number"
                value={form.minOrderKg}
                onChange={(e) =>
                  setForm({ ...form, minOrderKg: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Delivery charge</Label>
              <Input
                type="number"
                value={form.deliveryCharge}
                onChange={(e) =>
                  setForm({ ...form, deliveryCharge: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
              changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
