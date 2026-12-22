// src/components/shared/status-badge.tsx
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatLabel } from "@/lib/status-badges";

interface StatusBadgeProps {
  status: string;
  colorMap: Record<string, string>;
}

export function StatusBadge({ status, colorMap }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full border font-normal", colorMap[status] ?? "")}
    >
      {formatLabel(status)}
    </Badge>
  );
}
