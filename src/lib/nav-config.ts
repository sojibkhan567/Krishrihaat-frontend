// src/lib/nav-config.ts
import {
  LayoutDashboard,
  ShoppingBasket,
  ClipboardList,
  Wallet,
  Sprout,
  PlusCircle,
  Users,
  Receipt,
} from "lucide-react";

export const roleBasePath = {
  buyer: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

export type AppRole = keyof typeof roleBasePath;

export const navConfig: Record<
  AppRole,
  { title: string; href: string; icon: unknown }[]
> = {
  buyer: [
    { title: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { title: "My Orders", href: "/dashboard/user/orders", icon: ClipboardList },
    {
      title: "Payment History",
      href: "/dashboard/user/payments",
      icon: Wallet,
    },
  ],
  operator: [
    { title: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    {
      title: "Add a Batch",
      href: "/dashboard/operator/add-batch",
      icon: PlusCircle,
    },
    {
      title: "My Batches",
      href: "/dashboard/operator/my-batches",
      icon: Sprout,
    },
  ],
  admin: [
    { title: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { title: "Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { title: "Users", href: "/dashboard/admin/users", icon: Users },
    {
      title: "All Batches",
      href: "/dashboard/admin/batches",
      icon: ShoppingBasket,
    },
    {
      title: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: Receipt,
    },
  ],
};

export const roleLabels: Record<AppRole, string> = {
  buyer: "Buyer",
  operator: "Operator",
  admin: "Admin",
};
