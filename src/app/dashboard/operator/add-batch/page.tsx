/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/dashboard/operator/add-batch/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { ImagePlus, Loader2 } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FieldError } from "@/components/shared/field-error";

import { authClient } from "@/lib/auth-client";
import { listCrops } from "@/lib/api/crops";
import { createBatch } from "@/lib/api/batches";
import { ApiClientError } from "@/lib/api-client";
import { bdDistricts } from "@/lib/demo-data";
import type { Crop } from "@/types/crop";

const batchFormSchema = z
  .object({
    cropId: z.string().min(1, "Please select a crop"),
    title: z.string().min(3, "Title is too short").max(120),
    description: z.string().min(10, "Description is too short").max(1000),
    district: z.string().min(2, "Please select a district"),
    harvestDate: z
      .string()
      .refine(
        (d) => new Date(d).getTime() > Date.now(),
        "Harvest date must be in the future",
      ),
    totalKg: z.coerce.number().positive("Total kg must be positive"),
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

type BatchFormValues = z.infer<typeof batchFormSchema>;

export default function AddBatchPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as any;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<BatchFormValues>({
    resolver: zodResolver(batchFormSchema),
    defaultValues: {
      cropId: "",
      title: "",
      description: "",
      district: "",
      harvestDate: "",
      totalKg: 0,
      pricePerKg: 0,
      minOrderKg: 0,
      deliveryCharge: 0,
    },
  });

  useEffect(() => {
    listCrops({ isActive: true, limit: 100 }).then((res) =>
      setCrops(res.items),
    );
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImageError(null);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: BatchFormValues) {
    if (!imageFile) {
      setImageError("Batch image is required");
      return;
    }

    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, String(v)));
    fd.append("image", imageFile);

    setLoading(true);
    try {
      await createBatch(fd);
      toast.success("Batch created — it's now live for buyers");
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      if (err instanceof ApiClientError && err.errors) {
        for (const [key, val] of Object.entries(err.errors)) {
          if (val?.[0])
            setError(key as keyof BatchFormValues, { message: val[0] });
        }
      } else {
        toast.error(
          err instanceof ApiClientError
            ? err.message
            : "Could not create batch",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Add a Harvest Batch
        </h1>
        <p className="text-muted-foreground">
          List an upcoming harvest for buyers to pre-order
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-base">
            Operator details
          </CardTitle>
          <CardDescription>
            Pulled from your account — read-only
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label className="text-xs text-muted-foreground">Name</Label>
            <p className="font-medium">{user?.name}</p>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Email</Label>
            <p className="font-medium">{user?.email}</p>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">
              Farm / group name
            </Label>
            <p className="font-medium">{user?.farmName}</p>
          </div>
        </CardContent>
      </Card>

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
                  <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                    <ImagePlus className="h-6 w-6" />
                    <span className="text-sm">Click to upload an image</span>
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
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Crop</Label>
                <Controller
                  control={control}
                  name="cropId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a crop" />
                      </SelectTrigger>
                      <SelectContent>
                        {crops.map((c) => (
                          <SelectItem key={c._id} value={c._id}>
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
                        {bdDistricts.map((d) => (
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
              <Input
                id="title"
                placeholder='e.g. "Rajshahi Himsagar Mango, early harvest"'
                {...register("title")}
              />
              <FieldError message={errors.title?.message} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                placeholder="Details about the farm, quality and packing"
                {...register("description")}
              />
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
                  min={1}
                  {...register("totalKg")}
                />
                <FieldError message={errors.totalKg?.message} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="pricePerKg">Price / kg (৳)</Label>
                <Input
                  id="pricePerKg"
                  type="number"
                  min={1}
                  {...register("pricePerKg")}
                />
                <FieldError message={errors.pricePerKg?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minOrderKg">Minimum order (kg)</Label>
                <Input
                  id="minOrderKg"
                  type="number"
                  min={1}
                  {...register("minOrderKg")}
                />
                <FieldError message={errors.minOrderKg?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryCharge">Delivery charge (৳)</Label>
                <Input
                  id="deliveryCharge"
                  type="number"
                  min={0}
                  {...register("deliveryCharge")}
                />
                <FieldError message={errors.deliveryCharge?.message} />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publish batch
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
