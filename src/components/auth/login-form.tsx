"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { FieldError } from "@/components/shared/field-error";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginUser } from "@/lib/api/auth";
import { authClient } from "@/lib/auth-client";
import { getDashboard, safeRedirect } from "@/lib/dashboard-nav";
import {
  loginSchema,
  type LoginFormValues,
} from "@/lib/validations/auth.schema";

export function LoginForm() {
  const router = useRouter();
  const redirectTo = safeRedirect(useSearchParams().get("redirect"));
  const { data: session } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // logged-in users go to their dashboard
  useEffect(() => {
    if (user)
      router.replace(redirectTo ?? getDashboard(user.role)?.home ?? "/");
  }, [user, redirectTo, router]);

  async function onSubmit(values: LoginFormValues) {
    setLoading(true);
    try {
      const data = await loginUser(values);
      if (!data.success) {
        toast.error(data.message);
        return;
      }

      await authClient.getSession({ query: { disableCookieCache: true } });
      authClient.$store.notify("$sessionSignal");

      const { name, role } = data.data.user;
      toast.success(`Welcome back, ${name}`);
      router.replace(redirectTo ?? getDashboard(role)?.home ?? "/");
    } catch {
      toast.error("Could not sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md rounded-3xl shadow-2xl shadow-primary/15">
      <CardHeader>
        <CardTitle className="font-heading text-3xl">Welcome back</CardTitle>
        <CardDescription className="text-base">
          Sign in to your KrishiHaat account
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              className="h-12 rounded-xl"
              {...register("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              className="h-12 rounded-xl"
              {...register("password")}
            />
            <FieldError message={errors.password?.message} />
          </div>
        </CardContent>

        <CardFooter className="flex-col gap-4">
          <Button
            type="submit"
            className="h-12 w-full rounded-full text-lg"
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign in
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href={
                redirectTo
                  ? `/register?redirect=${encodeURIComponent(redirectTo)}`
                  : "/register"
              }
              className="font-medium text-primary hover:underline"
            >
              Register
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
