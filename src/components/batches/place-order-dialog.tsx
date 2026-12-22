// src/components/batches/place-order-dialog.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, ShoppingBasket, Minus, Plus } from "lucide-react";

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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { FieldError } from "@/components/shared/field-error";

import {
  createOrderSchema,
  type OrderFormValues,
} from "@/lib/validations/order.schema";
import { createOrder } from "@/lib/api/orders";
import { ApiClientError } from "@/lib/api-client";
import { bdDistricts } from "@/lib/demo-data";
import { getCategoryStyle } from "@/lib/category-colors";
import type { Batch } from "@/types/batch";

interface PlaceOrderDialogProps {
  batch: Batch;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PlaceOrderDialog({
  batch,
  open,
  onOpenChange,
}: PlaceOrderDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const style = getCategoryStyle(batch.category);

  const schema = createOrderSchema(batch.minOrderKg, batch.availableKg);
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    setError,
    formState: { errors },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      kg: batch.minOrderKg,
      deliveryDistrict: "",
      deliveryAddress: "",
    },
  });

  const kg = watch("kg") || 0;
  const subtotal = kg * batch.pricePerKg;
  const total = subtotal + batch.deliveryCharge;

  useEffect(() => {
    if (open)
      reset({
        kg: batch.minOrderKg,
        deliveryDistrict: "",
        deliveryAddress: "",
      });
  }, [open, batch.minOrderKg, reset]);

  function adjustKg(delta: number) {
    const next = Math.min(
      batch.availableKg,
      Math.max(batch.minOrderKg, kg + delta),
    );
    setValue("kg", next, { shouldValidate: true });
  }

  async function onSubmit(values: OrderFormValues) {
    setLoading(true);
    try {
      await createOrder({ batchId: batch._id, ...values });
      toast.success("Order placed — track it from your dashboard");
      onOpenChange(false);
      router.push("/dashboard/user/orders");
    } catch (err) {
      if (err instanceof ApiClientError && err.errors) {
        for (const [key, val] of Object.entries(err.errors)) {
          if (val?.[0])
            setError(key as keyof OrderFormValues, { message: val[0] });
        }
      } else {
        toast.error(
          err instanceof ApiClientError ? err.message : "Could not place order",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-md">
        <DialogHeader className="space-y-3 rounded-t-lg bg-primary/5 px-6 pb-5 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="font-heading text-lg">
                Place Pre-Order
              </DialogTitle>
              <DialogDescription className="mt-0.5 line-clamp-1">
                {batch.title}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 px-6 py-6">
          <div className="space-y-2">
            <Label htmlFor="kg">Quantity (kg)</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0 rounded-full"
                onClick={() => adjustKg(-1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                id="kg"
                type="number"
                min={batch.minOrderKg}
                max={batch.availableKg}
                className="text-center"
                {...register("kg")}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0 rounded-full"
                onClick={() => adjustKg(1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Min {batch.minOrderKg}kg · {batch.availableKg}kg available
            </p>
            <FieldError message={errors.kg?.message} />
          </div>

          <div className="space-y-2">
            <Label>Delivery district</Label>
            <Controller
              control={control}
              name="deliveryDistrict"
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
            <FieldError message={errors.deliveryDistrict?.message} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deliveryAddress">Delivery address</Label>
            <Textarea
              id="deliveryAddress"
              rows={3}
              placeholder="House, road, area…"
              {...register("deliveryAddress")}
            />
            <FieldError message={errors.deliveryAddress?.message} />
          </div>

          <Separator />

          <div
            className={`space-y-1.5 rounded-lg p-4 text-sm ${style.badge
              .split(" ")
              .filter((c) => c.startsWith("bg-") || c.startsWith("dark:bg-"))
              .join(" ")}`}
          >
            <div className="flex justify-between">
              <span>
                {kg || 0}kg × ৳{batch.pricePerKg}/kg
              </span>
              <span>৳{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery charge</span>
              <span>৳{batch.deliveryCharge.toLocaleString()}</span>
            </div>
            <Separator className="my-1.5 bg-current/10" />
            <div className="flex justify-between font-heading text-base font-bold">
              <span>Total</span>
              <span>৳{total.toLocaleString()}</span>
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
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm Order
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
