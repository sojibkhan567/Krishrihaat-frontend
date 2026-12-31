import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Log in | KrishiHaat" };

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      {/* LoginForm reads the URL, so it needs Suspense */}
      <Suspense
        fallback={<Skeleton className="h-96 w-full max-w-md rounded-3xl" />}
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
