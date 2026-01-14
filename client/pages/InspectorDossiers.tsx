import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { Dossier } from "@shared/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Award, LogOut, ArrowLeft, Upload, MessageSquare } from "lucide-react";

interface InspectionWithDossier {
  id: string;
  dossier_id: string;
  inspector_id: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  property_address: string;
  dossier_status: string;
}

export default function InspectorDossiers() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [inspections, setInspections] = useState<InspectionWithDossier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedInspectionId, setSelectedInspectionId] = useState<string | null>(null);
  const [inspectionNotes, setInspectionNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "inspector") {
      navigate("/dashboard");
      return;
    }
    fetchInspections();
  }, []);

  const fetchInspections = async () => {
    try {
      const response = await fetch("/api/inspections/inspector/assigned", {
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (data.success) {
        setInspections(data.data || []);
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load inspections",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Fetch inspections error:", error);
      toast({
        title: "Error",
        description: "Failed to load inspections",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteInspection = async () => {
    if (!selectedInspectionId) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/inspections/${selectedInspectionId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(getAuthHeader() as HeadersInit),
        },
        body: JSON.stringify({
          status: "uitgevoerd",
          notes: inspectionNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast({
          title: "Error",
          description: data.error || "Failed to update inspection",
          variant: "destructive",
        });
        return;
      }

      setInspections((prev) =>
        prev.map((i) =>
          i.id === selectedInspectionId
            ? { ...i, status: "uitgevoerd", notes: inspectionNotes }
            : i
        )
      );

      toast({
        title: "Success",
        description: "Inspection marked as completed",
      });

      setSelectedInspectionId(null);
      setInspectionNotes("");
    } catch (error) {
      console.error("Update inspection error:", error);
      toast({
        title: "Error",
        description: "Failed to update inspection",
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
            <span className="text-xl font-bold text-white">EnergyLabel</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-slate-400">Inspector</p>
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
            <h1 className="text-4xl font-bold text-white mb-2">Your Assignments</h1>
            <p className="text-slate-400">
              Manage inspections assigned to you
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
        ) : inspections.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 pb-12 text-center">
              <Award className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-white mb-2">No Assignments</h3>
              <p className="text-slate-400">You have no inspections assigned yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {inspections.map((inspection) => (
              <Card
                key={inspection.id}
                className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors"
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {inspection.property_address}
                      </h3>
                      <p className="text-slate-400 text-sm mb-2">
                        Dossier Status:{" "}
                        <Badge className={`${getStatusColor(inspection.dossier_status)} border`}>
                          {inspection.dossier_status}
                        </Badge>
                      </p>
                      <p className="text-slate-400 text-sm mb-4">
                        {inspection.status === "gepland"
                          ? "Status: Scheduled"
                          : "Status: Completed"}
                      </p>
                      {inspection.scheduled_date && (
                        <div className="space-y-1 text-sm">
                          <p className="text-slate-400">
                            Scheduled:{" "}
                            <span className="text-white font-semibold">
                              {new Date(inspection.scheduled_date).toLocaleDateString()}
                              {inspection.scheduled_time && ` at ${inspection.scheduled_time}`}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>
                    {inspection.status === "gepland" && (
                      <Button
                        onClick={() => setSelectedInspectionId(inspection.id)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Complete
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Complete Inspection Dialog */}
      <Dialog
        open={!!selectedInspectionId}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedInspectionId(null);
            setInspectionNotes("");
          }
        }}
      >
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white">Complete Inspection</DialogTitle>
            <DialogDescription className="text-slate-400">
              Add your inspection notes and mark this inspection as completed
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-200 mb-2 block">
                Inspection Notes
              </label>
              <Textarea
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 resize-none"
                placeholder="Document your inspection findings..."
                rows={4}
              />
            </div>

            <div className="flex gap-2 justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedInspectionId(null);
                  setInspectionNotes("");
                }}
                className="border-slate-600 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCompleteInspection}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isSubmitting ? "Updating..." : "Mark as Completed"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
