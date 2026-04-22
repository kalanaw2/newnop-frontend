"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  CircleDot,
  Clock,
  CheckCircle2,
  XCircle,
  LayoutList,
} from "lucide-react";

const statusConfig = {
  open: {
    label: "Open",
    icon: CircleDot,
    color: "text-[oklch(0.7_0.15_220)]",
    bgColor: "bg-[oklch(0.7_0.15_220)]/10",
  },
  "in_progress": {
    label: "In Progress",
    icon: Clock,
    color: "text-[oklch(0.7_0.18_55)]",
    bgColor: "bg-[oklch(0.7_0.18_55)]/10",
  },
  resolved: {
    label: "Resolved",
    icon: CheckCircle2,
    color: "text-[oklch(0.65_0.18_145)]",
    bgColor: "bg-[oklch(0.65_0.18_145)]/10",
  },
  closed: {
    label: "Closed",
    icon: XCircle,
    color: "text-muted-foreground",
    bgColor: "bg-muted",
  },
  total: {
    label: "Total Issues",
    icon: LayoutList,
    color: "text-foreground",
    bgColor: "bg-primary/10",
  },
};

export function StatusCard({ status, count }) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{config.label}</p>
            <p className="text-2xl font-bold mt-1">{count}</p>
          </div>
          <div className={`p-3 rounded-lg ${config.bgColor}`}>
            <Icon className={`h-5 w-5 ${config.color}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
