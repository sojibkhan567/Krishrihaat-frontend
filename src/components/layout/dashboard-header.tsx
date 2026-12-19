// src/components/layout/dashboard-header.tsx
"use client";
import Link from "next/link";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import { ThemeToggle } from "./theme-toogle";
import { UserMenu } from "./user-menu";
import { authClient } from "@/lib/auth-client";
import { roleLabels, type AppRole } from "@/lib/nav-config";

export function DashboardHeader() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const role = user?.role as AppRole | undefined;
  const initials = (user?.name ?? "U")
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="flex h-16 items-center gap-3 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar className="h-9 w-9">
          <AvatarImage
            src={user?.image ?? undefined}
            alt={user?.name ?? undefined}
          />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium">{user?.name}</p>
          {role && (
            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
              {roleLabels[role]}
            </Badge>
          )}
        </div>
      </div>
      <Button variant="ghost" size="sm" asChild>
        <Link href="/">
          <Home className="mr-1.5 h-4 w-4" />
          Home
        </Link>
      </Button>
      <ThemeToggle />
      <UserMenu />
    </header>
  );
}
