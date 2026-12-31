/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/batches/place-order-dialog.tsx
"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { toast } from "sonner";
import { Loader2, ShoppingBasket } from "lucide-react";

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
import { getQuantityPresets } from "@/lib/qty-presets";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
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
  const { data: session } = authClient.useSession();
  const user = session?.user as any;
  const [loading, setLoading] = useState(false);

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
  } = useForm<z.input<typeof schema>, any, OrderFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      kg: batch.minOrderKg,
      deliveryDistrict: "",
      deliveryAddress: "",
    },
  });

  const kg = Number(watch("kg")) || 0;
  const subtotal = kg * batch.pricePerKg;
  const total = subtotal + batch.deliveryCharge;
  const presets = getQuantityPresets(batch.minOrderKg, batch.availableKg);

  useEffect(() => {
    if (open)
      reset({
        kg: batch.minOrderKg,
        deliveryDistrict: "",
        deliveryAddress: "",
      });
  }, [open, batch.minOrderKg, reset]);

  async function onSubmit(values: OrderFormValues) {
    setLoading(true);
    try {
      const res = await createOrder({
        batchId: batch._id,
        phone: user?.phone ?? "",
        district: values.deliveryDistrict,
        address: values.deliveryAddress,
        quantityKg: values.kg,
      });
      toast.success("Order placed successfully");
      onOpenChange(false);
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
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            Pre-order this batch
          </DialogTitle>
          <DialogDescription>{batch.title}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={user?.name ?? ""} disabled />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user?.email ?? ""} disabled />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={user?.phone ?? "—"} disabled />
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
          </div>

          <div className="space-y-2">
            <Label>Delivery address</Label>
            <Input
              placeholder="House, road, area…"
              {...register("deliveryAddress")}
            />
            <FieldError message={errors.deliveryAddress?.message} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Quantity (kg)</Label>
              <Input
                type="number"
                min={batch.minOrderKg}
                max={batch.availableKg}
                {...register("kg")}
              />
              <p className="text-xs text-muted-foreground">
                Minimum {batch.minOrderKg}kg, {batch.availableKg}kg left
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setValue("kg", p, { shouldValidate: true })}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      kg === p
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    {p} kg
                  </button>
                ))}
              </div>
              <FieldError message={errors.kg?.message} />
            </div>

            <div className="space-y-1.5 self-start rounded-lg bg-muted/50 p-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>
                  {kg || 0} kg × ৳{batch.pricePerKg}
                </span>
                <span>৳{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span>৳{batch.deliveryCharge.toLocaleString()}</span>
              </div>
              <Separator className="my-1" />
              <div className="flex justify-between font-heading font-bold">
                <span>Total</span>
                <span>৳{total.toLocaleString()}</span>
              </div>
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
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#635bff] text-white hover:bg-[#5147e6]"
            >
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ShoppingBasket className="mr-2 h-4 w-4" />
              )}
              Pay with Stripe
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
