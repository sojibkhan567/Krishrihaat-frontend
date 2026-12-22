// src/lib/validations/order.schema.ts
import { z } from "zod";

export function createOrderSchema(minOrderKg: number, availableKg: number) {
  return z.object({
    kg: z.coerce
      .number()
      .min(minOrderKg, `Minimum order is ${minOrderKg}kg`)
      .max(availableKg, `Only ${availableKg}kg left in this batch`),
    deliveryDistrict: z.string().min(2, "Please select a district"),
    deliveryAddress: z
      .string()
      .min(5, "Enter a complete delivery address")
      .max(300),
  });
}

export type OrderFormValues = {
  kg: number;
  deliveryDistrict: string;
  deliveryAddress: string;
};
