"use client";

import { useEffect } from "react";
import { redirect, usePathname } from "next/navigation";
import type { ReactNode } from "react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { ROLE_HOME } from "@/lib/nav-constants";
import { authClient } from "@/lib/auth-client";
import type { AppRole } from "@/lib/nav-config";
import { Skeleton } from "@/components/ui/skeleton";

const ROUTE_ROLE_MAP: { prefix: string; role: AppRole }[] = [
  { prefix: "/dashboard/user", role: "buyer" },
  { prefix: "/dashboard/operator", role: "operator" },
  { prefix: "/dashboard/admin", role: "admin" },
];

export default function DashboardRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role as AppRole | undefined;
  const roleHome = role ? ROLE_HOME[role as keyof typeof ROLE_HOME] : undefined;

  const requiredRole = ROUTE_ROLE_MAP.find(
    (route) =>
      pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),
  )?.role;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      redirect("/login");
    }

    if (!role || !roleHome) {
      redirect("/login");
    }

    if (requiredRole && requiredRole !== role) {
      redirect(roleHome);
    }
  }, [isPending, session, role, roleHome, requiredRole]);

  if (isPending || !session || !role) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (requiredRole && requiredRole !== role) {
    return null;
  }

  return (
    <DashboardLayout role={role} user={user}>
      {children}
    </DashboardLayout>
  );
}
