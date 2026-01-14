import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import CustomerDossiers from "./pages/CustomerDossiers";
import CustomerDossierDetail from "./pages/CustomerDossierDetail";
import Dashboard from "./pages/Dashboard";
import AdminDossiers from "./pages/AdminDossiers";
import AdminUsers from "./pages/AdminUsers";
import AdminCertification from "./pages/AdminCertification";
import InspectorDossiers from "./pages/InspectorDossiers";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />

            {/* Customer Routes */}
            <Route
              path="/customer/dossiers"
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerDossiers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/dossier/:id"
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerDossierDetail />
                </ProtectedRoute>
              }
            />

            {/* Employee Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requiredRole={["admin", "support", "inspector"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dossiers"
              element={
                <ProtectedRoute requiredRole={["admin", "support"]}>
                  <AdminDossiers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/certification/:dossierId"
              element={
                <ProtectedRoute requiredRole={["admin", "support"]}>
                  <AdminCertification />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inspector/dossiers"
              element={
                <ProtectedRoute requiredRole="inspector">
                  <InspectorDossiers />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

// Create root once and reuse it for hot reload
declare global {
  var __APP_ROOT__: any;
}

const rootElement = document.getElementById("root");
if (rootElement) {
  if (!globalThis.__APP_ROOT__) {
    globalThis.__APP_ROOT__ = createRoot(rootElement);
  }
  globalThis.__APP_ROOT__.render(<App />);
}
