// src/components/admin/crops/crop-row-actions.tsx
"use client";

import { Pencil, Power, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface CropRowActionsProps {
  isActive: boolean;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: () => void;
}

export function CropRowActions({
  isActive,
  onEdit,
  onToggleStatus,
  onDelete,
}: CropRowActionsProps) {
  return (
    <div className="flex items-center justify-center gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
            onClick={onEdit}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Edit crop</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={cn(
              "h-8 w-8 rounded-full",
              isActive
                ? "border-border text-foreground hover:bg-muted"
                : "border-primary/30 text-primary hover:bg-primary/10",
            )}
            onClick={onToggleStatus}
          >
            <Power className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{isActive ? "Deactivate" : "Activate"}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Delete crop</TooltipContent>
      </Tooltip>
    </div>
  );
}
