import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dossier } from "@shared/api";
import { useToast } from "@/hooks/use-toast";
import { Award, LogOut, ChevronRight } from "lucide-react";

export default function CustomerDossiers() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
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
              <p className="text-sm text-slate-400">Welcome</p>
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Your Dossiers</h1>
          <p className="text-slate-400">
            Track the status of your energy label requests
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : dossiers.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 pb-12 text-center">
              <Award className="w-16 h-16 text-slate-500 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-white mb-2">No Dossiers Yet</h3>
              <p className="text-slate-400 mb-6">
                Start by submitting an energy label request
              </p>
              <Button
                onClick={() => navigate("/")}
                className="bg-green-600 hover:bg-green-700"
              >
                Submit Request
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {dossiers.map((dossier) => (
              <Card
                key={dossier.id}
                className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors cursor-pointer"
                onClick={() => navigate(`/customer/dossier/${dossier.id}`)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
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
                    <div className="flex items-center gap-4">
                      <div className="text-right text-sm">
                        <p className="text-slate-400">Submitted</p>
                        <p className="text-white font-semibold">
                          {new Date(dossier.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
