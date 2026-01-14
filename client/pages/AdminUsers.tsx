import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { User } from "@shared/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Award, LogOut, ArrowLeft, Edit2, Trash2 } from "lucide-react";

export default function AdminUsers() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingRole, setEditingRole] = useState<"admin" | "inspector" | "support" | "customer">("");
  const [editingStatus, setEditingStatus] = useState<"active" | "pending" | "inactive">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/users", {
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (data.success) {
        setUsers(data.data || []);
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load users",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Fetch users error:", error);
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (userData: User) => {
    setEditingUserId(userData.id);
    setEditingRole(userData.role);
    setEditingStatus(userData.status);
  };

  const handleSaveChanges = async () => {
    if (!editingUserId) return;

    setIsSubmitting(true);

    try {
      // Update role
      let response = await fetch(`/api/users/${editingUserId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(getAuthHeader() as HeadersInit),
        },
        body: JSON.stringify({ role: editingRole }),
      });

      let data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update role");
      }

      // Update status
      response = await fetch(`/api/users/${editingUserId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(getAuthHeader() as HeadersInit),
        },
        body: JSON.stringify({ status: editingStatus }),
      });

      data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update status");
      }

      // Update users list
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUserId
            ? { ...u, role: editingRole, status: editingStatus }
            : u
        )
      );

      toast({
        title: "Success",
        description: "User updated successfully",
      });

      setEditingUserId(null);
    } catch (error) {
      console.error("Update user error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update user",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast({
          title: "Error",
          description: data.error || "Failed to delete user",
          variant: "destructive",
        });
        return;
      }

      setUsers((prev) => prev.filter((u) => u.id !== userId));

      toast({
        title: "Success",
        description: "User deleted successfully",
      });
    } catch (error) {
      console.error("Delete user error:", error);
      toast({
        title: "Error",
        description: "Failed to delete user",
        variant: "destructive",
      });
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500/20 text-red-300 border-red-500/30";
      case "inspector":
        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "support":
        return "bg-purple-500/20 text-purple-300 border-purple-500/30";
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-300 border-green-500/30";
      case "pending":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
      case "inactive":
        return "bg-slate-500/20 text-slate-300 border-slate-500/30";
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30";
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900/50 backdrop-blur border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-8 h-8 text-green-500" />
            <span className="text-xl font-bold text-white">EnergyLabel CRM</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-slate-400">Admin</p>
              <p className="text-white font-semibold">{user?.full_name}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="border-slate-600 hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">User Management</h1>
            <p className="text-slate-400">
              Manage all user accounts and assign roles
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard")}
            className="border-slate-600 hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : users.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 pb-12 text-center">
              <Award className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-white mb-2">No Users</h3>
              <p className="text-slate-400">There are no users in the system</p>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Role</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((userData) => (
                  <tr
                    key={userData.id}
                    className="border-b border-slate-700 hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{userData.full_name}</p>
                      <p className="text-xs text-slate-400">{userData.id}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-300">{userData.email}</td>
                    <td className="px-6 py-4">
                      <Badge className={`${getRoleColor(userData.role)} border`}>
                        {userData.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge className={`${getStatusColor(userData.status)} border`}>
                        {userData.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditClick(userData)}
                          className="border-slate-600 hover:bg-slate-700"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        {userData.id !== user?.id && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteUser(userData.id)}
                            className="border-red-600 text-red-400 hover:bg-red-950"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit User Dialog */}
      <Dialog
        open={!!editingUserId}
        onOpenChange={(open) => {
          if (!open) {
            setEditingUserId(null);
            setEditingRole("");
            setEditingStatus("");
          }
        }}
      >
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Edit User</DialogTitle>
            <DialogDescription className="text-slate-400">
              Update user role and status
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-200 mb-2 block">
                Role
              </label>
              <Select
                value={editingRole}
                onValueChange={(value) =>
                  setEditingRole(value as "admin" | "inspector" | "support" | "customer")
                }
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="inspector">Inspector</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="customer">Customer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-200 mb-2 block">
                Status
              </label>
              <Select
                value={editingStatus}
                onValueChange={(value) =>
                  setEditingStatus(value as "active" | "pending" | "inactive")
                }
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingUserId(null);
                  setEditingRole("");
                  setEditingStatus("");
                }}
                className="border-slate-600 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveChanges}
                disabled={isSubmitting || !editingRole || !editingStatus}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
