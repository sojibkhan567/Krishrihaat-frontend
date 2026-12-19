// src/components/layout/dashboard-header.tsx
"use client";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "./theme-toogle";
import { UserMenu } from "./user-menu";

export function DashboardHeader() {
  return (
    <header className="flex h-16 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />
      <div className="flex-1" />
      <ThemeToggle />
      <UserMenu />
    </header>
  );
}
