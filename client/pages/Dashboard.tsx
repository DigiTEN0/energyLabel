import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { getAuthHeader } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Award, LogOut, BarChart3, CheckCircle, Clock, FileText } from "lucide-react";

interface DashboardData {
  totalRequests: number;
  scheduledInspections: number;
  completedDossiers: number;
  inspectorStats?: {
    assigned: number;
    completed: number;
  };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user has access
    if (!user || !["admin", "support", "inspector"].includes(user.role)) {
      navigate("/");
      return;
    }

    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/dashboard", {
        headers: getAuthHeader() as HeadersInit,
      });

      const data = await response.json();

      if (data.success) {
        setDashboardData(data.data);
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to load dashboard",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Fetch dashboard error:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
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
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2">
            {user?.role === "inspector"
              ? "Your Assignments"
              : "CRM Dashboard"}
          </h1>
          <p className="text-slate-400">
            {user?.role === "admin"
              ? "Manage all dossiers, inspectors, and operations"
              : user?.role === "support"
                ? "Manage requests, schedule inspections, and coordinate work"
                : "View and manage your assigned dossiers"}
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : dashboardData ? (
          <>
            {/* Key Metrics */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              {user?.role !== "inspector" && (
                <>
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-slate-400 text-sm mb-1">Total Requests</p>
                          <p className="text-3xl font-bold text-white">
                            {dashboardData.totalRequests}
                          </p>
                        </div>
                        <FileText className="w-8 h-8 text-blue-500 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-slate-400 text-sm mb-1">Scheduled Inspections</p>
                          <p className="text-3xl font-bold text-white">
                            {dashboardData.scheduledInspections}
                          </p>
                        </div>
                        <Clock className="w-8 h-8 text-yellow-500 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-slate-400 text-sm mb-1">Completed</p>
                          <p className="text-3xl font-bold text-white">
                            {dashboardData.completedDossiers}
                          </p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-slate-400 text-sm mb-1">Completion Rate</p>
                          <p className="text-3xl font-bold text-white">
                            {dashboardData.totalRequests > 0
                              ? Math.round(
                                  (dashboardData.completedDossiers /
                                    dashboardData.totalRequests) *
                                    100
                                )
                              : 0}
                            %
                          </p>
                        </div>
                        <BarChart3 className="w-8 h-8 text-purple-500 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {user?.role === "inspector" && dashboardData.inspectorStats && (
                <>
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-slate-400 text-sm mb-1">Assigned Dossiers</p>
                          <p className="text-3xl font-bold text-white">
                            {dashboardData.inspectorStats.assigned}
                          </p>
                        </div>
                        <FileText className="w-8 h-8 text-blue-500 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-slate-400 text-sm mb-1">Completed</p>
                          <p className="text-3xl font-bold text-white">
                            {dashboardData.inspectorStats.completed}
                          </p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500 opacity-50" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-slate-800 border-slate-700 md:col-span-2">
                    <CardContent className="pt-6">
                      <div>
                        <p className="text-slate-400 text-sm mb-1">In Progress</p>
                        <p className="text-3xl font-bold text-white">
                          {dashboardData.inspectorStats.assigned -
                            dashboardData.inspectorStats.completed}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            {/* Quick Actions */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
                <CardDescription className="text-slate-400">
                  Manage your operations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(user?.role === "admin" || user?.role === "support") && (
                    <Button
                      onClick={() => navigate("/admin/dossiers")}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      View All Dossiers
                    </Button>
                  )}
                  {user?.role === "admin" && (
                    <Button
                      onClick={() => navigate("/admin/users")}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      Manage Users
                    </Button>
                  )}
                  {user?.role === "inspector" && (
                    <Button
                      onClick={() => navigate("/inspector/dossiers")}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      View My Assignments
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="w-full border-slate-600 hover:bg-slate-700 text-slate-300"
                    disabled
                  >
                    Schedule Inspection
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-slate-600 hover:bg-slate-700 text-slate-300"
                    disabled
                  >
                    Generate Reports
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 pb-12 text-center">
              <p className="text-slate-400">Failed to load dashboard data</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
