import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { DossierWithDetails } from "@shared/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Award, ArrowLeft, Download, Calendar, CheckCircle, FileText } from "lucide-react";

export default function CustomerDossierDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [dossier, setDossier] = useState<DossierWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchDossier();
    }
  }, [id]);

  const fetchDossier = async () => {
    try {
      const response = await fetch(`/api/dossiers/${id}`, {
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (data.success) {
        setDossier(data.data);
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load dossier",
          variant: "destructive",
        });
        navigate("/customer/dossiers");
      }
    } catch (error) {
      console.error("Fetch dossier error:", error);
      toast({
        title: "Error",
        description: "Failed to load dossier",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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

  const getStatusStep = (status: string): number => {
    const steps = [
      "Nieuwe aanvraag",
      "In behandeling",
      "Inspectie gepland",
      "Inspectie uitgevoerd",
      "Rapportage afgerond",
      "Energielabel gecertificeerd",
    ];
    return steps.indexOf(status) + 1;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!dossier) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <nav className="bg-slate-900/50 backdrop-blur border-b border-slate-700">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/customer/dossiers")}
              className="text-slate-400"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </nav>
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <p className="text-slate-400">Dossier not found</p>
        </div>
      </div>
    );
  }

  const currentStep = getStatusStep(dossier.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900/50 backdrop-blur border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/customer/dossiers")}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dossiers
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            {dossier.property_address}
          </h1>
          <Badge className={`${getStatusColor(dossier.status)} border text-base py-1 px-3`}>
            {dossier.status}
          </Badge>
        </div>

        {/* Property Information */}
        <Card className="bg-slate-800 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Property Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-slate-400 text-sm mb-1">Address</p>
                <p className="text-white font-semibold">{dossier.property_address}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-1">Property Type</p>
                <p className="text-white font-semibold capitalize">
                  {dossier.property_type.replace(/_/g, " ")}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-1">Service Type</p>
                <p className="text-white font-semibold capitalize">
                  {dossier.service_type.replace(/_/g, " ")}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-1">Submitted</p>
                <p className="text-white font-semibold">
                  {new Date(dossier.created_at).toLocaleDateString()}
                </p>
              </div>
              {dossier.notes && (
                <div className="md:col-span-2">
                  <p className="text-slate-400 text-sm mb-1">Notes</p>
                  <p className="text-white">{dossier.notes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Status Timeline */}
        <Card className="bg-slate-800 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                "Nieuwe aanvraag",
                "In behandeling",
                "Inspectie gepland",
                "Inspectie uitgevoerd",
                "Rapportage afgerond",
                "Energielabel gecertificeerd",
              ].map((step, index) => {
                const stepNumber = index + 1;
                const isCompleted = currentStep > stepNumber;
                const isCurrent = currentStep === stepNumber;

                return (
                  <div key={step} className="flex items-start gap-4">
                    <div
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                        isCompleted
                          ? "bg-green-600 text-white"
                          : isCurrent
                            ? "bg-green-500 text-white ring-2 ring-green-400"
                            : "bg-slate-700 text-slate-400"
                      }`}
                    >
                      {isCompleted ? <CheckCircle className="w-5 h-5" /> : stepNumber}
                    </div>
                    <div className="pt-1">
                      <p
                        className={`font-semibold ${
                          isCurrent ? "text-green-400" : "text-white"
                        }`}
                      >
                        {step}
                      </p>
                      {isCurrent && (
                        <p className="text-slate-400 text-sm mt-1">Current status</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Inspection Details */}
        {dossier.inspection && (
          <Card className="bg-slate-800 border-slate-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-green-500" />
                Inspection Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {dossier.inspection.scheduled_date && (
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Scheduled Date</p>
                    <p className="text-white font-semibold">
                      {new Date(dossier.inspection.scheduled_date).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {dossier.inspection.scheduled_time && (
                  <div>
                    <p className="text-slate-400 text-sm mb-1">Time</p>
                    <p className="text-white font-semibold">
                      {dossier.inspection.scheduled_time}
                    </p>
                  </div>
                )}
                {dossier.inspection.notes && (
                  <div className="md:col-span-2">
                    <p className="text-slate-400 text-sm mb-1">Notes</p>
                    <p className="text-white">{dossier.inspection.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Certification Details */}
        {dossier.certification && (
          <Card className="bg-slate-800 border-slate-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-green-500" />
                Energy Label Certification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Certification Date</p>
                  <p className="text-white font-semibold">
                    {new Date(dossier.certification.certification_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1">Valid Until</p>
                  <p className="text-white font-semibold">
                    {new Date(dossier.certification.expiry_date).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-green-400 mt-1">10 years validity</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Documents */}
        {dossier.documents && dossier.documents.length > 0 && (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-500" />
                Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dossier.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 bg-slate-700 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-green-400" />
                      <div>
                        <p className="font-semibold text-white">{doc.file_name}</p>
                        <p className="text-xs text-slate-400 capitalize">
                          {doc.document_type.replace(/_/g, " ")}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-slate-600 hover:bg-slate-600"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
