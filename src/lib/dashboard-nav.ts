// src/lib/dashboard-nav.ts
// One place to add or change role links.
import {
  ArrowLeftRight,
  CreditCard,
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Sprout,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

export type Role = "user" | "operator" | "admin";

export interface DashboardLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface Dashboard {
  title: string;
  /** the role's landing page; also the URL prefix only this role may open */
  home: string;
  links: DashboardLink[];
}

const PROFILE: DashboardLink = {
  href: "/dashboard/profile",
  label: "Profile",
  icon: User,
};
const overview = (href: string): DashboardLink => ({
  href,
  label: "Overview",
  icon: LayoutDashboard,
});

export const DASHBOARDS: Record<Role, Dashboard> = {
  user: {
    title: "Buyer",
    home: "/dashboard/user",
    links: [
      overview("/dashboard/user"),
      { href: "/dashboard/user/orders", label: "My orders", icon: ShoppingBag },
      { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
      PROFILE,
    ],
  },
  operator: {
    title: "Operator",
    home: "/dashboard/operator",
    links: [
      overview("/dashboard/operator"),
      {
        href: "/dashboard/operator/add-batch",
        label: "Add batch",
        icon: PlusCircle,
      },
      {
        href: "/dashboard/operator/my-batches",
        label: "My batches",
        icon: Package,
      },
      PROFILE,
    ],
  },
  admin: {
    title: "Admin",
    home: "/dashboard/admin",
    links: [
      overview("/dashboard/admin"),
      { href: "/dashboard/admin/crops", label: "Crops", icon: Sprout },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/batches", label: "Batches", icon: Package },
      {
        href: "/dashboard/admin/transactions",
        label: "Transactions",
        icon: ArrowLeftRight,
      },
      PROFILE,
    ],
  },
};

export const getDashboard = (role: unknown) =>
  typeof role === "string" && Object.hasOwn(DASHBOARDS, role)
    ? DASHBOARDS[role as Role]
    : null;

export const isWithin = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/** Only same-site paths, so ?redirect= can't send people elsewhere. */
export const safeRedirect = (value: string | null) =>
  value?.startsWith("/") &&
  !/^\/[\/\\]/.test(value) &&
  !/[\x00-\x1f]/.test(value)
    ? value
    : null;
