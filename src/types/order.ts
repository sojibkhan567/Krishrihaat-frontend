// src/types/order.ts
export type OrderStatus =
  | "pending_payment"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed";
export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

export interface Order {
  _id: string;
  buyerId: string;
  buyerName: string;
  buyerPhone?: string;
  batchId: string;
  batchTitle: string;
  batchImage: string;
  operatorId: string;
  cropId: string;
  cropName: string;
  kg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  deliveryDistrict: string;
  deliveryAddress: string;
  harvestDate: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}
