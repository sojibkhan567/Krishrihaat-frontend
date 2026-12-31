"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/shared/field-error";
import { createOrder } from "@/lib/api/orders";
import { bdDistricts } from "@/lib/demo-data";
import type { Batch } from "@/types/batch";

const makeSchema = (min: number, max: number) =>
  z.object({
    phone: z
      .string()
      .trim()
      .regex(
        /^(\+?88)?01[3-9]\d{8}$/,
        "Enter a valid Bangladeshi mobile number",
      ),
    district: z.string().min(1, "Please select a district"),
    address: z.string().trim().min(5, "Address is too short").max(300),
    quantityKg: z
      .string()
      .refine(
        (v) => Number.isInteger(Number(v)) && Number(v) > 0,
        "Enter a whole number",
      )
      .refine((v) => Number(v) >= min, `Minimum order is ${min} kg`)
      .refine((v) => Number(v) <= max, `Only ${max} kg available`),
  });

type Values = z.infer<ReturnType<typeof makeSchema>>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  batch: Batch;
  buyer: { name: string; email: string };
  onDone: () => Promise<void>;
}

export function OrderForm({ open, onOpenChange, batch, buyer, onDone }: Props) {
  const [loading, setLoading] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(makeSchema(batch.minOrderKg, batch.availableKg)),
    mode: "onTouched",
    defaultValues: { phone: "", district: "", address: "", quantityKg: "" },
  });

  const quantity = Number(useWatch({ control, name: "quantityKg" }));
  const kg = Number.isInteger(quantity) && quantity > 0 ? quantity : 0;
  const subtotal = kg * batch.pricePerKg;

  async function onSubmit(values: Values) {
    setLoading(true);
    try {
      const { order } = await createOrder({
        ...values,
        quantityKg: Number(values.quantityKg),
        batchId: String(batch._id),
      });
      toast.success(
        `Order placed. Total ৳${order.totalAmount}, payment pending.`,
      );
      reset();
      onOpenChange(false);
      await onDone();
    } catch (err: any) {
      for (const [key, val] of Object.entries<any>(err?.errors ?? {})) {
        if (val?.[0]) setError(key as keyof Values, { message: val[0] });
      }
      toast.error(err?.message ?? "Could not place order");
      await onDone(); // stock may have changed
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !loading && onOpenChange(v)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Pre-order</DialogTitle>
          <DialogDescription>{batch.title}</DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={buyer.name}
                readOnly
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={buyer.email}
                readOnly
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="01XXXXXXXXX"
                {...register("phone")}
              />
              <FieldError message={errors.phone?.message} />
            </div>
            <div className="space-y-2">
              <Label>Delivery district</Label>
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
            <Label htmlFor="address">Delivery address</Label>
            <Textarea id="address" rows={2} {...register("address")} />
            <FieldError message={errors.address?.message} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantityKg">Quantity (kg)</Label>
            <Input
              id="quantityKg"
              type="number"
              inputMode="numeric"
              step={1}
              placeholder={`${batch.minOrderKg} to ${batch.availableKg}`}
              {...register("quantityKg")}
            />
            <FieldError message={errors.quantityKg?.message} />
          </div>

          <div
            className="space-y-1 rounded-xl bg-green-50 p-4 text-sm"
            aria-live="polite"
          >
            <p className="flex justify-between">
              <span>
                {kg} kg × ৳{batch.pricePerKg}
              </span>
              <span>৳{subtotal}</span>
            </p>
            <p className="flex justify-between">
              <span>Delivery charge</span>
              <span>৳{batch.deliveryCharge}</span>
            </p>
            <p className="flex justify-between border-t border-green-200 pt-2 text-base font-bold text-green-900">
              <span>Total</span>
              <span>৳{kg ? subtotal + batch.deliveryCharge : 0}</span>
            </p>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 text-white hover:bg-green-800"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Place order
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
