import "dotenv/config";
import express from "express";
import cors from "cors";
import { initializeDatabase } from "./db";
import { login, register, submitRequest, verify } from "./routes/auth";
import { getDossiers, getDossierById, updateDossierStatus, getEmployeeDashboard } from "./routes/dossiers";
import { createInspection, getInspectionsByInspector, updateInspection, rescheduleInspection } from "./routes/inspections";
import { addDocument, createCertification, getCertification } from "./routes/documents";
import { getAllUsers, updateUserRole, updateUserStatus, deleteUser } from "./routes/users";
import { handleDemo } from "./routes/demo";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Initialize database
  initializeDatabase();

  // Example API routes (keep for compatibility)
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Auth routes
  app.post("/api/auth/login", login);
  app.post("/api/auth/register", register);
  app.post("/api/auth/verify", verify);

  // Request submission route
  app.post("/api/submit-request", submitRequest);

  // Dossier routes
  app.get("/api/dossiers", getDossiers);
  app.get("/api/dossiers/:id", getDossierById);
  app.put("/api/dossiers/:id/status", updateDossierStatus);
  app.get("/api/dashboard", getEmployeeDashboard);

  // Inspection routes
  app.post("/api/inspections", createInspection);
  app.get("/api/inspections/inspector/assigned", getInspectionsByInspector);
  app.put("/api/inspections/:id", updateInspection);
  app.post("/api/inspections/:id/reschedule", rescheduleInspection);

  // Document routes
  app.post("/api/documents", addDocument);

  // Certification routes
  app.post("/api/certifications", createCertification);
  app.get("/api/certifications/:dossierId", getCertification);

  // User management routes
  app.get("/api/users", getAllUsers);
  app.put("/api/users/:id/role", updateUserRole);
  app.put("/api/users/:id/status", updateUserStatus);
  app.delete("/api/users/:id", deleteUser);

  return app;
}
