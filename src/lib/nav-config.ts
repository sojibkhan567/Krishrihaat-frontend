// src/lib/nav-config.ts
import { LayoutDashboard, Sprout, ShoppingBasket, Users, Wallet, BarChart3, Settings, ClipboardList } from "lucide-react";

export const navConfig = {
  buyer: [
    { title: "Dashboard", href: "/buyer", icon: LayoutDashboard },
    { title: "Browse Batches", href: "/buyer/batches", icon: ShoppingBasket },
    { title: "My Orders", href: "/buyer/orders", icon: ClipboardList },
    { title: "Payments", href: "/buyer/payments", icon: Wallet },
  ],
  operator: [
    { title: "Dashboard", href: "/operator", icon: LayoutDashboard },
    { title: "My Batches", href: "/operator/batches", icon: Sprout },
    { title: "Buyers", href: "/operator/buyers", icon: Users },
    { title: "Statistics", href: "/operator/stats", icon: BarChart3 },
  ],
  admin: [
    { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { title: "Crops", href: "/admin/crops", icon: Sprout },
    { title: "Operators", href: "/admin/operators", icon: Users },
    { title: "All Batches", href: "/admin/batches", icon: ShoppingBasket },
    { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { title: "Settings", href: "/admin/settings", icon: Settings },
  ],
} as const;

export type AppRole = keyof typeof navConfig;