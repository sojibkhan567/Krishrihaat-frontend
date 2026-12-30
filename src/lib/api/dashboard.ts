import { api } from "@/lib/api-client";

export interface UserOverview {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}
export const getUserOverview = () => api.get<UserOverview>("/dashboard/user");
