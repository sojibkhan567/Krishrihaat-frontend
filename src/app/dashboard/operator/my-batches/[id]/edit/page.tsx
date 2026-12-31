/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/dashboard/operator/my-batches/[id]/edit/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { ImagePlus, Loader2 } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FieldError } from "@/components/shared/field-error";

import { listCrops } from "@/lib/api/crops";
import { getBatch, updateBatch } from "@/lib/api/batches";
import { ApiClientError } from "@/lib/api-client";
import { bdDistricts } from "@/lib/demo-data";
import type { Crop } from "@/types/crop";
import type { Batch } from "@/types/batch";

const LIST_PATH = "/dashboard/operator/my-batches";

/** An unchanged harvest date may be in the past; a new one must be in the future. */
const makeSchema = (originalDate: string, soldKg: number) =>
  z
    .object({
      cropId: z.string().min(1, "Please select a crop"),
      title: z.string().min(3, "Title is too short").max(120),
      description: z.string().min(10, "Description is too short").max(1000),
      district: z.string().min(2, "Please select a district"),
      harvestDate: z
        .string()
        .refine(
          (d) => d === originalDate || new Date(d).getTime() > Date.now(),
          "Harvest date must be in the future",
        ),
      totalKg: z.coerce
        .number()
        .positive("Total kg must be positive")
        .min(soldKg, `${soldKg} kg is already sold`),
      pricePerKg: z.coerce.number().positive("Price per kg must be positive"),
      minOrderKg: z.coerce.number().positive("Minimum order must be positive"),
      deliveryCharge: z.coerce
        .number()
        .min(0, "Delivery charge can't be negative"),
    })
    .refine((d) => d.minOrderKg <= d.totalKg, {
      message: "Minimum order can't exceed total kg",
      path: ["minOrderKg"],
    });

type BatchFormValues = z.infer<ReturnType<typeof makeSchema>>;
type BatchFormInput = z.input<ReturnType<typeof makeSchema>>;

export default function EditBatchPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<{ batch: Batch; crops: Crop[] } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getBatch(id), listCrops({ isActive: true, limit: 100 })])
      .then(([b, c]) => {
        if (active) setData({ batch: b.batch, crops: c.items });
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load batch",
          );
      });
    return () => {
      active = false;
    };
  }, [id]);

  const blocked =
    error ??
    (data && data.batch.status !== "open"
      ? "Only open batches can be edited."
      : null);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Edit Batch
        </h1>
        <p className="text-muted-foreground">Update your harvest listing</p>
      </div>

      {blocked ? (
        <Card>
          <CardContent className="space-y-4">
            <p>{blocked}</p>
            <Button asChild variant="outline">
              <Link href={LIST_PATH}>Back to my batches</Link>
            </Button>
          </CardContent>
        </Card>
      ) : !data ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        // The form mounts only after loading, so every field starts pre-filled.
        <EditBatchForm key={id} id={id} batch={data.batch} crops={data.crops} />
      )}
    </div>
  );
}

function EditBatchForm({
  id,
  batch,
  crops,
}: {
  id: string;
  batch: Batch;
  crops: Crop[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(batch.image);
  const [loading, setLoading] = useState(false);

  const soldKg = batch.totalKg - batch.availableKg;

  const [initial] = useState<BatchFormValues>(() => ({
    cropId: String(batch.cropId),
    title: batch.title,
    description: batch.description,
    district: batch.district,
    harvestDate: new Date(batch.harvestDate).toISOString().slice(0, 10),
    totalKg: batch.totalKg,
    pricePerKg: batch.pricePerKg,
    minOrderKg: batch.minOrderKg,
    deliveryCharge: batch.deliveryCharge,
  }));

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<BatchFormInput, any, BatchFormValues>({
    resolver: zodResolver(makeSchema(initial.harvestDate, soldKg)),
    defaultValues: initial,
  });

  // Keep the current crop and district selectable even if no longer listed.
  const cropOptions = crops.map((c) => ({ id: String(c._id), name: c.name }));
  if (!cropOptions.some((c) => c.id === initial.cropId)) {
    cropOptions.unshift({ id: initial.cropId, name: batch.cropName });
  }
  const districts: string[] = [...bdDistricts];
  if (!districts.includes(initial.district))
    districts.unshift(initial.district);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: BatchFormValues) {
    // Send only what changed.
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== initial[k as keyof BatchFormValues]) fd.append(k, String(v));
    });
    if (imageFile) fd.append("image", imageFile);

    if (fd.keys().next().done) {
      toast.info("Nothing to update");
      return;
    }

    setLoading(true);
    try {
      await updateBatch(id, fd);
      toast.success("Batch updated");
      router.push(LIST_PATH);
    } catch (err) {
      if (err instanceof ApiClientError && err.errors) {
        for (const [key, val] of Object.entries(err.errors) as [
          string,
          any,
        ][]) {
          if (val?.[0])
            setError(key as keyof BatchFormValues, { message: val[0] });
        }
      }
      toast.error(
        err instanceof ApiClientError ? err.message : "Could not update batch",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading">Batch details</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Batch image</Label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-40 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-muted/40 hover:border-primary/50"
            >
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Preview"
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
              onChange={handleFileChange}
            />
            <p className="text-xs text-muted-foreground">
              Click the image to replace it
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Crop</Label>
              <Controller
                control={control}
                name="cropId"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={soldKg > 0}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a crop" />
                    </SelectTrigger>
                    <SelectContent>
                      {cropOptions.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.cropId?.message} />
            </div>
            <div className="space-y-2">
              <Label>District</Label>
              <Controller
                control={control}
                name="district"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a district" />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.district?.message} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} />
            <FieldError message={errors.title?.message} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} {...register("description")} />
            <FieldError message={errors.description?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="harvestDate">Harvest date</Label>
              <Input
                id="harvestDate"
                type="date"
                {...register("harvestDate")}
              />
              <FieldError message={errors.harvestDate?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalKg">Total kg</Label>
              <Input
                id="totalKg"
                type="number"
                step="any"
                {...register("totalKg")}
              />
              <FieldError message={errors.totalKg?.message} />
              {soldKg > 0 && (
                <p className="text-xs text-muted-foreground">
                  {soldKg} kg already sold
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="pricePerKg">Price / kg (৳)</Label>
              <Input
                id="pricePerKg"
                type="number"
                step="any"
                {...register("pricePerKg")}
              />
              <FieldError message={errors.pricePerKg?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minOrderKg">Minimum order (kg)</Label>
              <Input
                id="minOrderKg"
                type="number"
                step="any"
                {...register("minOrderKg")}
              />
              <FieldError message={errors.minOrderKg?.message} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryCharge">Delivery charge (৳)</Label>
              <Input
                id="deliveryCharge"
                type="number"
                step="any"
                {...register("deliveryCharge")}
              />
              <FieldError message={errors.deliveryCharge?.message} />
            </div>
          </div>
        </CardContent>
        <CardFooter className="gap-2">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save changes
          </Button>
          <Button asChild variant="outline">
            <Link href={LIST_PATH}>Back</Link>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
