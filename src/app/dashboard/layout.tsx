/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/dashboard/layout.tsx
"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { authClient } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { roleBasePath, type AppRole } from "@/lib/nav-config";

const segmentToRole: Record<string, AppRole> = {
  user: "buyer",
  operator: "operator",
  admin: "admin",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const sessionRole = (session?.user as any)?.role as AppRole | undefined;

  const segment = pathname.split("/")[2]; // "user" | "operator" | "admin" | "profile"
  const isProfileRoute = segment === "profile";

  useEffect(() => {
    if (isPending) return;

    // Not logged in at all → send to login, remembering where they were headed
    if (!session?.user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    // Logged in, but viewing a dashboard segment that doesn't belong to their role
    // → bounce to their own dashboard home (never to a page they're not allowed on)
    if (
      !isProfileRoute &&
      sessionRole &&
      segmentToRole[segment] &&
      segmentToRole[segment] !== sessionRole
    ) {
      router.replace(roleBasePath[sessionRole]);
    }
  }, [
    isPending,
    session,
    sessionRole,
    segment,
    isProfileRoute,
    pathname,
    router,
  ]);

  if (isPending || !session?.user || !sessionRole) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar role={sessionRole} />
      <SidebarInset>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
