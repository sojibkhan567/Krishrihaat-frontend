// src/components/auth/role-select-card.tsx
"use client";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface RoleSelectCardProps {
  value: "buyer" | "operator";
  label: string;
  description: string;
  icon: LucideIcon;
}

export function RoleSelectCard({
  value,
  label,
  description,
  icon: Icon,
}: RoleSelectCardProps) {
  return (
    <label
      htmlFor={value}
      className={cn(
        "flex cursor-pointer flex-col gap-1 rounded-xl border-2 border-border bg-card p-4 transition-colors",
        "has-[data-state=checked]:border-primary has-[data-state=checked]:bg-primary/5",
      )}
    >
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <RadioGroupItem value={value} id={value} />
      </div>
      <span className="font-semibold">{label}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </label>
  );
}
