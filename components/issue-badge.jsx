"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusStyles = {
  open: "bg-[oklch(0.7_0.15_220)]/15 text-[oklch(0.7_0.15_220)] border-[oklch(0.7_0.15_220)]/30",
  "in-progress":
    "bg-[oklch(0.7_0.18_55)]/15 text-[oklch(0.7_0.18_55)] border-[oklch(0.7_0.18_55)]/30",
  resolved:
    "bg-[oklch(0.65_0.18_145)]/15 text-[oklch(0.65_0.18_145)] border-[oklch(0.65_0.18_145)]/30",
  closed: "bg-muted text-muted-foreground border-border",
};

const priorityStyles = {
  low: "bg-[oklch(0.65_0.18_145)]/15 text-[oklch(0.65_0.18_145)] border-[oklch(0.65_0.18_145)]/30",
  medium:
    "bg-[oklch(0.7_0.18_55)]/15 text-[oklch(0.7_0.18_55)] border-[oklch(0.7_0.18_55)]/30",
  high: "bg-[oklch(0.65_0.2_35)]/15 text-[oklch(0.65_0.2_35)] border-[oklch(0.65_0.2_35)]/30",
  critical:
    "bg-[oklch(0.6_0.2_25)]/15 text-[oklch(0.6_0.2_25)] border-[oklch(0.6_0.2_25)]/30",
};

const statusLabels = {
  open: "Open",
  "in-progress": "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const priorityLabels = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export function StatusBadge({ status }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium text-xs", statusStyles[status])}
    >
      {statusLabels[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium text-xs", priorityStyles[priority])}
    >
      {priorityLabels[priority]}
    </Badge>
  );
}
