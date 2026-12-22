// src/app/(auth)/register/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ShoppingBasket, Sprout, Check, X, Eye, EyeOff } from "lucide-react";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

import { RoleSelectCard } from "@/components/auth/role-select-card";
import { registerSchema } from "@/lib/validations/auth.schema";
import { passwordRules } from "@/lib/demo-data";
import { bdDistricts } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"buyer" | "operator">("operator");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    farmName: "",
    email: "",
    phone: "",
    district: "",
    password: "",
  });

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role,
      ...(form.phone ? { phone: form.phone } : {}),
      ...(role === "operator"
        ? { farmName: form.farmName, district: form.district }
        : {}),
    };

    const result = registerSchema.safeParse(payload);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const [key, val] of Object.entries(
        result.error.flatten().fieldErrors,
      )) {
        if (val?.[0]) fieldErrors[key] = val[0];
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/register`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(result.data),
        },
      );
      const data = await res.json();
      if (!data.success) {
        toast.error(data.message);
        return;
      }

      await authClient.getSession({ query: { disableCookieCache: true } });
      authClient.$store.notify("$sessionSignal");

      toast.success(
        role === "operator"
          ? "Account created — pending admin verification"
          : "Account created successfully",
      );
      router.replace(`/${data.data.user.role}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_440px] lg:px-6">
      {/* Left: form */}
      <Card className="border-none shadow-none lg:border lg:shadow-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Create an account</CardTitle>
          <CardDescription>
            Join KrishiHaat as a buyer or a verified farmer group
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Role selector */}
            <div className="space-y-2">
              <Label>Account type</Label>
              <RadioGroup
                value={role}
                onValueChange={(v) => setRole(v as "buyer" | "operator")}
                className="grid grid-cols-2 gap-3"
              >
                <RoleSelectCard
                  value="buyer"
                  label="I want to buy"
                  description="User (buyer)"
                  icon={ShoppingBasket}
                />
                <RoleSelectCard
                  value="operator"
                  label="I sell my harvest"
                  description="Operator (farmer group)"
                  icon={Sprout}
                />
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {role === "operator" && (
              <div className="space-y-2">
                <Label htmlFor="farmName">Farm / group name</Label>
                <Input
                  id="farmName"
                  placeholder="e.g. Barind Mango Growers"
                  value={form.farmName}
                  onChange={(e) => update("farmName", e.target.value)}
                />
                {errors.farmName && (
                  <p className="text-sm text-destructive">{errors.farmName}</p>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="01XXXXXXXXX"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone}</p>
                )}
              </div>
            </div>

            {role === "operator" && (
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <Select
                  value={form.district}
                  onValueChange={(v) => update("district", v)}
                >
                  <SelectTrigger id="district" className="w-full">
                    <SelectValue placeholder="Choose a district" />
                  </SelectTrigger>
                  <SelectContent>
                    {bdDistricts.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.district && (
                  <p className="text-sm text-destructive">{errors.district}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password}</p>
              )}

              <ul className="mt-1 space-y-1">
                {passwordRules.map((rule) => {
                  const passed = rule.test(form.password);
                  return (
                    <li
                      key={rule.label}
                      className={cn(
                        "flex items-center gap-1.5 text-xs",
                        passed ? "text-primary" : "text-muted-foreground",
                      )}
                    >
                      {passed ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                      {rule.label}
                    </li>
                  );
                })}
              </ul>
            </div>
          </CardContent>

          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account…" : "Sign up"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-primary hover:underline"
              >
                Log in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>

      {/* Right: hero panel */}
      <div className="hidden lg:flex lg:flex-col lg:justify-center">
        <div className="rounded-2xl bg-primary p-8 text-primary-foreground">
          <div className="mb-6 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/15">
              <Sprout className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-bold">KrishiHaat</span>
              <span className="block text-[11px] opacity-80">
                কৃষিহাট · মাঠ থেকে ঘর
              </span>
            </span>
          </div>

          <h2 className="mb-6 text-2xl font-bold leading-snug">
            One place for the harvest, from the field to the city.
          </h2>

          <ul className="space-y-3 text-sm opacity-90">
            <li>Buyers pre-order in kg and pay with SSLCommerz.</li>
            <li>
              Farmer groups sell before harvest after a quick verification.
            </li>
            <li>Admin accounts are created by KrishiHaat, not here.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
