import type { Role } from "@/types/user";

export interface NavItem {
  label: string;
  href: string;
}

export const ROLES: Record<"USER" | "OPERATOR" | "ADMIN", Role> = {
  USER: "user",
  OPERATOR: "operator",
  ADMIN: "admin",
};

export const ROLE_LABELS: Record<Role, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export const ROLE_HOME: Record<Role, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "About", href: "/about" },
];

export const SIDEBAR_ITEMS: Record<Role, NavItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user" },
    { label: "My Orders", href: "/dashboard/user/orders" },
    { label: "Payments", href: "/dashboard/user/payments" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator" },
    { label: "Add Batch", href: "/dashboard/operator/add-batch" },
    { label: "My Batches", href: "/dashboard/operator/my-batches" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "Crops", href: "/dashboard/admin/crops" },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "Batches", href: "/dashboard/admin/batches" },
    { label: "Transactions", href: "/dashboard/admin/transactions" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
};
