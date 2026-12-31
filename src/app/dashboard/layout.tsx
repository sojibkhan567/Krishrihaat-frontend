import { Suspense } from "react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardRootLayout from "@/components/layout/DashboardRootLayout";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardRootLayout>{children}</DashboardRootLayout>
    </Suspense>
  );
}

function DashboardLoading() {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 border-r p-5 md:block">
        <Skeleton className="mb-8 h-9 w-36" />
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </aside>

      <main className="flex-1 space-y-6 p-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </main>
    </div>
  );
}
