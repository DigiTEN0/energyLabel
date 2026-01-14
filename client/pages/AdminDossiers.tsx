import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { Dossier, DossierStatus } from "@shared/api";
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
import { Textarea } from "@/components/ui/textarea";
import { Award, LogOut, ChevronRight, Edit2, FileCheck } from "lucide-react";

const DOSSIER_STATUSES: DossierStatus[] = [
  "Nieuwe aanvraag",
  "In behandeling",
  "Inspectie gepland",
  "Inspectie uitgevoerd",
  "Rapportage afgerond",
  "Energielabel gecertificeerd",
];

export default function AdminDossiers() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingDossierId, setEditingDossierId] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState<DossierStatus | "">("");
  const [editingNotes, setEditingNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user || !["admin", "support"].includes(user.role)) {
      navigate("/dashboard");
      return;
    }
    fetchDossiers();
  }, []);

  const fetchDossiers = async () => {
    try {
      const response = await fetch("/api/dossiers", {
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (data.success) {
        setDossiers(data.data || []);
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load dossiers",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Fetch dossiers error:", error);
      toast({
        title: "Error",
        description: "Failed to load dossiers",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (dossier: Dossier) => {
    setEditingDossierId(dossier.id);
    setEditingStatus(dossier.status);
    setEditingNotes("");
  };

  const handleStatusUpdate = async () => {
    if (!editingDossierId || !editingStatus) {
      toast({
        title: "Error",
        description: "Please select a status",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/dossiers/${editingDossierId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(getAuthHeader() as HeadersInit),
        },
        body: JSON.stringify({
          status: editingStatus,
          notes: editingNotes || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast({
          title: "Error",
          description: data.error || "Failed to update status",
          variant: "destructive",
        });
        return;
      }

      // Update dossier in list
      setDossiers((prev) =>
        prev.map((d) =>
          d.id === editingDossierId
            ? { ...d, status: editingStatus, updated_at: new Date().toISOString() }
            : d
        )
      );

      toast({
        title: "Success",
        description: "Dossier status updated successfully",
      });

      setEditingDossierId(null);
      setEditingStatus("");
      setEditingNotes("");
    } catch (error) {
      console.error("Update status error:", error);
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Nieuwe aanvraag":
        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "In behandeling":
        return "bg-purple-500/20 text-purple-300 border-purple-500/30";
      case "Inspectie gepland":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
      case "Inspectie uitgevoerd":
        return "bg-orange-500/20 text-orange-300 border-orange-500/30";
      case "Rapportage afgerond":
        return "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
      case "Energielabel gecertificeerd":
        return "bg-green-500/20 text-green-300 border-green-500/30";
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
              <p className="text-sm text-slate-400">{user?.role}</p>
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
            <h1 className="text-4xl font-bold text-white mb-2">All Dossiers</h1>
            <p className="text-slate-400">
              Manage and update the status of all customer requests
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard")}
            className="border-slate-600 hover:bg-slate-800"
          >
            Back to Dashboard
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : dossiers.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 pb-12 text-center">
              <Award className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-white mb-2">No Dossiers</h3>
              <p className="text-slate-400">There are no dossiers in the system yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {dossiers.map((dossier) => (
              <Card
                key={dossier.id}
                className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors"
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {dossier.property_address}
                      </h3>
                      <p className="text-slate-400 text-sm mb-4">
                        {dossier.property_type} • {dossier.service_type}
                      </p>
                      <Badge className={`${getStatusColor(dossier.status)} border`}>
                        {dossier.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right text-sm">
                        <p className="text-slate-400">Updated</p>
                        <p className="text-white font-semibold">
                          {new Date(dossier.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/admin/certification/${dossier.id}`)}
                          className="border-slate-600 hover:bg-slate-700"
                        >
                          <FileCheck className="w-4 h-4 mr-1" />
                          Certify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditClick(dossier)}
                          className="border-slate-600 hover:bg-slate-700"
                        >
                          <Edit2 className="w-4 h-4 mr-2" />
                          Update
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Edit Status Dialog */}
      <Dialog
        open={!!editingDossierId}
        onOpenChange={(open) => {
          if (!open) {
            setEditingDossierId(null);
            setEditingStatus("");
            setEditingNotes("");
          }
        }}
      >
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Update Dossier Status</DialogTitle>
            <DialogDescription className="text-slate-400">
              Change the status and add any notes about this update
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-200 mb-2 block">
                New Status
              </label>
              <Select
                value={editingStatus}
                onValueChange={(value) => setEditingStatus(value as DossierStatus)}
              >
                <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-700 border-slate-600">
                  {DOSSIER_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-200 mb-2 block">
                Notes (optional)
              </label>
              <Textarea
                value={editingNotes}
                onChange={(e) => setEditingNotes(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 resize-none"
                placeholder="Add any notes about this status change..."
                rows={4}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingDossierId(null);
                  setEditingStatus("");
                  setEditingNotes("");
                }}
                className="border-slate-600 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleStatusUpdate}
                disabled={isSubmitting || !editingStatus}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isSubmitting ? "Updating..." : "Update Status"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
