// src/components/admin/crops/crop-status-badge.tsx
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function CropStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full border-none font-medium",
        isActive
          ? "bg-primary/10 text-primary"
          : "bg-muted text-muted-foreground",
      )}
    >
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}
