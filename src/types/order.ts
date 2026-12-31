// src/types/order.ts
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed";
export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

export interface Order {
  _id: string;
  batchId: string;
  batchTitle: string;
  batchImage: string;
  farmName: string;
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

export interface OrderStatusCounts {
  all: number;
  pending: number;
  confirmed: number;
  dispatched: number;
  delivered: number;
  cancelled: number;
  failed: number;
}

// export interface Order {
//   _id: string;
//   batchId: string;
//   quantityKg: number;
//   pricePerKg: number;
//   deliveryCharge: number;
//   totalAmount: number;
//   status: "pending";
//   paymentStatus: "unpaid";
// }

export interface CreateOrderPayload {
  batchId: string;
  phone: string;
  district: string;
  address: string;
  quantityKg: number;
}
