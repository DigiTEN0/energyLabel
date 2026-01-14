import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { DossierWithDetails } from "@shared/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Award, ArrowLeft, FileText, CheckCircle, Upload } from "lucide-react";

export default function AdminCertification() {
  const navigate = useNavigate();
  const { dossierId } = useParams<{ dossierId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [dossier, setDossier] = useState<DossierWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [certificationDate, setCertificationDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user || !["admin", "support"].includes(user.role)) {
      navigate("/dashboard");
      return;
    }

    if (dossierId) {
      fetchDossier();
    }
  }, [dossierId]);

  const fetchDossier = async () => {
    try {
      const response = await fetch(`/api/dossiers/${dossierId}`, {
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (data.success) {
        setDossier(data.data);
        if (data.data.certification) {
          setCertificationDate(data.data.certification.certification_date.split("T")[0]);
          setExpiryDate(data.data.certification.expiry_date.split("T")[0]);
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load dossier",
          variant: "destructive",
        });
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

  const handleCreateCertification = async () => {
    if (!dossierId || !certificationDate || !expiryDate) {
      toast({
        title: "Error",
        description: "Please fill in all certification details",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/certifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(getAuthHeader() as HeadersInit),
        },
        body: JSON.stringify({
          dossierId,
          certificationDate,
          expiryDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast({
          title: "Error",
          description: data.error || "Failed to create certification",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Success",
        description: "Certification created successfully",
      });

      fetchDossier();
    } catch (error) {
      console.error("Create certification error:", error);
      toast({
        title: "Error",
        description: "Failed to create certification",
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
              onClick={() => navigate("/admin/dossiers")}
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900/50 backdrop-blur border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/admin/dossiers")}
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
            </div>
          </CardContent>
        </Card>

        {/* Certification Management */}
        <Card className="bg-slate-800 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Certification & Reporting
            </CardTitle>
            <CardDescription className="text-slate-400">
              Manage energy label certification and upload documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {dossier.certification ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <p className="text-green-300 font-semibold mb-4">
                    ✓ Certification Active
                  </p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Certification Date</p>
                      <p className="text-white font-semibold">
                        {new Date(dossier.certification.certification_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">Expiry Date</p>
                      <p className="text-white font-semibold">
                        {new Date(dossier.certification.expiry_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-slate-300">
                    No certification yet. Set the certification and expiry dates below.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="certDate" className="text-slate-200 mb-2 block">
                        Certification Date
                      </Label>
                      <Input
                        id="certDate"
                        type="date"
                        value={certificationDate}
                        onChange={(e) => setCertificationDate(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor="expDate" className="text-slate-200 mb-2 block">
                        Expiry Date (10 years from certification)
                      </Label>
                      <Input
                        id="expDate"
                        type="date"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        className="bg-slate-700 border-slate-600 text-white"
                      />
                      <p className="text-xs text-slate-400 mt-2">
                        Typically 10 years from certification date
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleCreateCertification}
                    disabled={isSubmitting || !certificationDate || !expiryDate}
                    className="bg-green-600 hover:bg-green-700 text-white mt-4"
                  >
                    {isSubmitting ? "Creating..." : "Create Certification"}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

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
                    className="flex items-center justify-between p-3 bg-slate-700 rounded-lg border border-slate-600"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-green-400" />
                      <div>
                        <p className="font-semibold text-white">{doc.file_name}</p>
                        <p className="text-xs text-slate-400 capitalize">
                          {doc.document_type.replace(/_/g, " ")}
                          {doc.is_customer_visible && " • Visible to customer"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upload Documents Section */}
        <Card className="bg-slate-800 border-slate-700 mt-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-green-500" />
              Upload Documents
            </CardTitle>
            <CardDescription className="text-slate-400">
              Upload inspection reports, energy labels, and other documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 text-slate-500 mx-auto mb-3 opacity-50" />
              <p className="text-slate-300 mb-2">
                Document upload feature will be available soon
              </p>
              <p className="text-xs text-slate-400">
                You'll be able to upload reports, energy labels, and inspection results
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
