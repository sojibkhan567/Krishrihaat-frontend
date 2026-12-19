/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/admin/crops/crop-form-dialog.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { ImagePlus, Loader2, Sprout, PencilLine } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FieldError } from "@/components/shared/field-error";

import { createCrop, updateCrop } from "@/lib/api/crops";
import { ApiClientError } from "@/lib/api-client";
import { cropCategories, type Crop } from "@/types/crop";

const cropFormSchema = z.object({
  name: z.string().min(2, "Name is too short").max(80),
  category: z.enum(cropCategories, { message: "Select a category" }),
  season: z.string().min(2).max(60),
  description: z.string().min(2).max(300),
  isActive: z.boolean(),
});
type CropFormValues = z.infer<typeof cropFormSchema>;

interface CropFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  crop?: Crop | null;
  onSuccess: () => void;
}

export function CropFormDialog({
  open,
  onOpenChange,
  crop,
  onSuccess,
}: CropFormDialogProps) {
  const isEdit = Boolean(crop);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CropFormValues>({
    resolver: zodResolver(cropFormSchema),
    defaultValues: {
      name: "",
      category: undefined as any,
      season: "",
      description: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (open) {
      reset(
        crop
          ? {
              name: crop.name,
              category: crop.category,
              season: crop.season,
              description: crop.description,
              isActive: crop.isActive,
            }
          : {
              name: "",
              category: undefined as any,
              season: "",
              description: "",
              isActive: true,
            },
      );
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewUrl(crop?.image ?? null);
      setImageFile(null);
      setImageError(null);
    }
  }, [open, crop, reset]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImageError(null);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: CropFormValues) {
    if (!isEdit && !imageFile) {
      setImageError("Crop image is required");
      return;
    }

    const fd = new FormData();
    fd.append("name", values.name);
    fd.append("category", values.category);
    fd.append("season", values.season);
    fd.append("description", values.description);
    fd.append("isActive", String(values.isActive));
    if (imageFile) fd.append("image", imageFile);

    setLoading(true);
    try {
      if (isEdit && crop) {
        await updateCrop(crop._id, fd);
        toast.success("Crop updated successfully");
      } else {
        await createCrop(fd);
        toast.success("Crop created successfully");
      }
      onSuccess();
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.errors) {
          for (const [key, val] of Object.entries(err.errors)) {
            if (val?.[0])
              setError(key as keyof CropFormValues, { message: val[0] });
          }
        } else {
          toast.error(err.message);
        }
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-2xl">
        {/* Header band */}
        <DialogHeader className="space-y-3 rounded-t-lg bg-primary/5 px-6 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              {isEdit ? (
                <PencilLine className="h-5 w-5" />
              ) : (
                <Sprout className="h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle className="font-heading text-xl">
                {isEdit ? "Edit Crop" : "Add New Crop"}
              </DialogTitle>
              <DialogDescription className="mt-0.5">
                {isEdit
                  ? "Update the crop details below."
                  : "Add a crop to the master list buyers and operators will use."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-6 px-6 py-6">
            {/* Section: Image */}
            <section className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Crop Image
              </Label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-48 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-border bg-muted/40 transition-colors hover:border-primary/50 hover:bg-muted/60"
              >
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Crop preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <ImagePlus className="h-7 w-7" />
                    <span className="text-sm font-medium">
                      Click to upload an image
                    </span>
                    <span className="text-xs">PNG, JPG up to 5MB</span>
                  </div>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <FieldError message={imageError ?? undefined} />
            </section>

            <Separator />

            {/* Section: Basic info */}
            <section className="space-y-4">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Basic Information
              </Label>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder='e.g. "Himsagar Mango"'
                    {...register("name")}
                  />
                  <FieldError message={errors.name?.message} />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {cropCategories.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError message={errors.category?.message} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="season">Season</Label>
                <Input
                  id="season"
                  placeholder='e.g. "May to July"'
                  {...register("season")}
                />
                <FieldError message={errors.season?.message} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={3}
                  placeholder="A short description of this crop…"
                  {...register("description")}
                />
                <FieldError message={errors.description?.message} />
              </div>
            </section>

            <Separator />

            {/* Section: Status */}
            <section className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Visibility
              </Label>
              <Controller
                control={control}
                name="isActive"
                render={({ field }) => (
                  <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
                    <div>
                      <Label htmlFor="isActive" className="text-sm">
                        Active
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Inactive crops can&apos;t be used for new batches
                      </p>
                    </div>
                    <Switch
                      id="isActive"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />
            </section>
          </div>

          <DialogFooter className="border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Save changes" : "Create crop"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
