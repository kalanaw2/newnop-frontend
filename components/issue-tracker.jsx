"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { StatusCard } from "@/components/status-card";
import { IssuePagination } from "@/components/issue-pagination";
import { IssueDialog } from "@/components/issue-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Bug, LogOut, User, ChevronDown } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  X,
  MoreHorizontal,
  Eye,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { StatusBadge, PriorityBadge } from "@/components/issue-badge";
import { IssueDetailDialog } from "@/components/issue-detail-dialog";
import {
  StatusChangeDialog,
} from "@/components/delete-confirm-dialog";
import { toast } from "sonner";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function IssueTracker() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(1);
  const [counts, setCounts] = useState({
    total: 0,
    open: 0,
    in_progress: 0,
    resolved: 0,
    closed: 0,
  });

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [newStatus, setNewStatus] = useState(null);


  let token = "";
  if (typeof localStorage !== "undefined") {
    token = window.localStorage.getItem("token");
  }

  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchIssues();
  }, [currentPage]);

  useEffect(() => {
    fetchStatusCounts();
  }, []);

  const clearFilters = () => {
    setLocalSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const fetchStatusCounts = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/issues/getStatusCounts`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 401 || response.status === 403) {
        const newToken = await refreshAccessToken();
        token = newToken;
        fetchStatusCounts();
      }
      const data = await response.json();

      if (response.status === 200) {
        setCounts(data.data);
      }
    } catch (error) {
      console.error("Create error:", error);
    }
  };
  const fetchIssues = async () => {
    setMounted(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/issues/getIssues`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            search: localSearch,
            status: statusFilter === "all" ? null : statusFilter,
            priority: priorityFilter === "all" ? null : priorityFilter,
            page: currentPage,
          }),
        },
      );

      if (response.status === 401 || response.status === 403) {
        const newToken = await refreshAccessToken();
        token = newToken;
        fetchIssues();
      }
      const data = await response.json();

      if (response.status === 200) {
        setFilteredIssues(data.data);
        setTotalPages(data.pagination.totalPages);
        setTotalItems(data.pagination.total);
      }
    } catch (error) {
      console.error("Create error:", error);
    } finally {
      setMounted(false);
    }
  };

  const hasFilters =
    localSearch || statusFilter !== "all" || priorityFilter !== "all";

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

  const handleView = (issue) => {
    setSelectedIssue(issue);
    setDetailDialogOpen(true);
  };

  const handleEdit = (issue) => {
    setSelectedIssue(issue);
    setEditDialogOpen(true);
  };

  const handleStatusChange = (issue, status) => {
    setSelectedIssue(issue);
    setNewStatus(status);
    setStatusDialogOpen(true);
  };

  const handleStatusConfirm = async () => {
    if (selectedIssue && newStatus) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/issues/updateStatus`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              id: selectedIssue.id,
              status: newStatus,
            }),
          },
        );

        if (response.status === 401 || response.status === 403) {
          const newToken = await refreshAccessToken();
          token = newToken;
          handleStatusConfirm();
        }
        const data = await response.json();

        if (response.status === 200) {
          fetchIssues();
        }
      } catch (error) {
        console.error("Create error:", error);
      }
      toast.success(`Issue marked as ${newStatus}`);
    }
    setStatusDialogOpen(false);
    setSelectedIssue(null);
    setNewStatus(null);
  };

  if (mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bug className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-xl font-semibold">Issue Tracker</h1>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Issue
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <span className="hidden sm:inline-block max-w-[100px] truncate">
                      {user?.name || "User"}
                    </span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col">
                      <span>{user?.name}</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        {user?.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-destructive focus:text-destructive cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatusCard status="total" count={counts?.total ?? 0} />
          <StatusCard status="open" count={counts?.open ?? 0} />
          <StatusCard status="in_progress" count={counts?.in_progress ?? 0} />
          <StatusCard status="resolved" count={counts?.resolved ?? 0} />
          <StatusCard status="closed" count={counts?.closed ?? 0} />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1 md:max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search issues..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="pl-9 bg-secondary border-border"
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40 bg-secondary border-border">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full md:w-40 bg-secondary border-border">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="default" size="sm" onClick={fetchIssues}>
                Search
              </Button>

              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>
          {/* <IssueFilters /> */}
        </div>

        {/* Issue Table */}
        <div className="mb-6">
          {filteredIssues.length === 0 ? (
            <>
              <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12">
                No issues found.
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50 hover:bg-secondary/50">
                    <TableHead className="w-[40%]">Title</TableHead>
                    <TableHead className="w-[15%]">Status</TableHead>
                    <TableHead className="w-[15%]">Priority</TableHead>
                    <TableHead className="w-[15%]">Updated</TableHead>
                    <TableHead className="w-[15%] text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIssues.map((issue) => (
                    <TableRow
                      key={issue.id}
                      className="hover:bg-secondary/30 cursor-pointer"
                      onClick={() => handleView(issue)}
                    >
                      <TableCell>
                        <div className="font-medium truncate max-w-xs">
                          {issue.title}
                        </div>
                        <div className="text-xs text-muted-foreground truncate max-w-xs mt-1">
                          {issue.description}
                        </div>
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <StatusBadge status={issue.status.toLowerCase()} />
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <PriorityBadge
                          priority={issue.priority.toLowerCase()}
                        />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(issue.created_at)}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => handleView(issue)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(issue)}>
                              <Pencil className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {issue.status !== "resolved" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(issue, "resolved")
                                }
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark as Resolved
                              </DropdownMenuItem>
                            )}
                            {issue.status !== "closed" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleStatusChange(issue, "closed")
                                }
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Mark as Closed
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Pagination */}
        <IssuePagination
          totalPages={totalPages}
          currentPage={currentPage}
          totalItems={totalItems}
          setCurrentPage={setCurrentPage}
        />
      </main>

      {/* Create Issue Dialog */}
      <IssueDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        fetchIssues={fetchIssues}
      />

      <IssueDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        issue={selectedIssue}
      />

      {/* Edit Issue Dialog */}
      <IssueDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        issue={selectedIssue}
        fetchIssues={fetchIssues}
      />

      <StatusChangeDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        onConfirm={handleStatusConfirm}
        newStatus={newStatus}
      />
    </div>
  );
}
