"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field";
import { useAuth } from "../context/AuthContext";

export function IssueDialog({ open, onOpenChange, issue = null, fetchIssues }) {

  const isEditing = !!issue;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "open",
    priority: "medium",
    severity: "moderate",
  });

  let token = "";
  if (typeof localStorage !== "undefined") {
    token = window.localStorage.getItem("token");
  }

  const { user, logout } = useAuth();

  useEffect(() => {
    if (issue) {
      setFormData({
        title: issue.title,
        description: issue.description,
        status: issue.status,
        priority: issue.priority,
        severity: issue.severity,
      });
    } else {
      setFormData({
        title: "",
        description: "",
        status: "open",
        priority: "medium",
        severity: "moderate",
      });
    }
  }, [issue, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }

    onOpenChange(false);

    try {
      if (isEditing) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/issues/update/${issue.id}`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(formData),
            },
          );

          if (response.status === 401 || response.status === 403) {
            const newToken = await refreshAccessToken();
            token = newToken;
            handleSubmit(e);
          }

          if (response.status === 200) {
            toast.success("Issue updated successfully");
            onOpenChange(false);
            fetchIssues();
          } else {
            const errData = await response.json();
            toast.error(errData.message || "Update failed");
          }
        } catch (error) {
          console.error("Update error:", error);
          toast.error("Update request failed");
        }
      } else {
        try {
          let response = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/issues/create`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(formData),
            },
          );

          if (response.status === 401 || response.status === 403) {
            const newToken = await refreshAccessToken();
            token = newToken;
            handleSubmit(e);
          }

          if (response.status === 200 || response.status === 201) {
            toast.success("Issue created successfully");
            onOpenChange(false);
            fetchIssues();
          } else {
            const errData = await response.json();
            toast.error(errData.message || "Create failed");
          }
        } catch (error) {
          console.error("Create error:", error);
          toast.error("Create request failed");
        }
      }
    } catch (error) {
      console.error("General error:", error);
      toast.error("Something went wrong");
    }
  };

  const refreshAccessToken = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");

      const tokenResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/auth/token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }),
        },
      );

      if (tokenResponse.status === 200) {
        const tokenData = await tokenResponse.json();
        localStorage.setItem("token", tokenData.accessToken);
        return tokenData.accessToken;
      } else {
        toast.error("Session expired");
        logout();
        return null;
      }
    } catch (error) {
      console.error("Refresh token error:", error);
      toast.error("Session expired");
      logout();
      return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Issue" : "Create New Issue"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the issue details below."
              : "Fill in the details to create a new issue."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <FieldGroup className="gap-4 py-4">
            <Field>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Enter issue title"
                className="bg-secondary border-border"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the issue in detail"
                rows={4}
                className="bg-secondary border-border resize-none"
              />
            </Field>

            <div className="grid grid-cols-3 gap-4">
              <Field>
                <FieldLabel>Status</FieldLabel>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Priority</FieldLabel>
                <Select
                  value={formData.priority}
                  onValueChange={(value) =>
                    setFormData({ ...formData, priority: value })
                  }
                >
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Severity</FieldLabel>
                <Select
                  value={formData.severity}
                  onValueChange={(value) =>
                    setFormData({ ...formData, severity: value })
                  }
                >
                  <SelectTrigger className="bg-secondary border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trivial">Trivial</SelectItem>
                    <SelectItem value="minor">Minor</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="major">Major</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button type="submit">
              {isEditing ? "Save Changes" : "Create Issue"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
