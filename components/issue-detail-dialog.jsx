"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge, PriorityBadge } from "@/components/issue-badge";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock } from "lucide-react";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function IssueDetailDialog({ open, onOpenChange, issue }) {
  if (!issue) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card border-border">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <DialogTitle className="text-xl leading-relaxed text-balance">
                {issue.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Issue details for {issue.title}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={issue.status.toLowerCase()} />
            <PriorityBadge priority={issue.priority.toLowerCase()} />
            <Badge variant="secondary" className="text-xs">
              {issue.severity.charAt(0).toUpperCase() + issue.severity.slice(1)}{" "}
              Severity
            </Badge>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              Description
            </h4>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {issue.description || "No description provided."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Created: {formatDate(issue.created_at)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Updated: {formatDate(issue.updated_at)}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
