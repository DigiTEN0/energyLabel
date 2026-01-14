import { RequestHandler } from "express";
import { db, generateId } from "../db";
import { DossierWithDetails, DossierStatus } from "@shared/api";

// Middleware to get userId from token
export function getUserIdFromToken(authHeader?: string): string | null {
  if (!authHeader) return null;
  const token = authHeader.split(" ")[1];
  try {
    return Buffer.from(token, "base64").toString();
  } catch {
    return null;
  }
}

export const getDossiers: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    let dossiers;

    // Customers see only their dossiers
    if (user.role === "customer") {
      dossiers = db
        .prepare("SELECT * FROM dossiers WHERE customer_id = ? ORDER BY created_at DESC")
        .all(userId);
    } else {
      // Admins and support see all dossiers
      dossiers = db
        .prepare("SELECT * FROM dossiers ORDER BY created_at DESC")
        .all();
    }

    return res.json({
      success: true,
      data: dossiers,
    });
  } catch (error) {
    console.error("Get dossiers error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch dossiers" });
  }
};

export const getDossierById: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const { id } = req.params;
    const dossier = db.prepare("SELECT * FROM dossiers WHERE id = ?").get(id);

    if (!dossier) {
      return res.status(404).json({ success: false, error: "Dossier not found" });
    }

    // Check access: customers can only view their own dossiers
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role === "customer" && dossier.customer_id !== userId) {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    // Get related data
    const inspection = db
      .prepare("SELECT * FROM inspections WHERE dossier_id = ? LIMIT 1")
      .get(id);

    const certification = db
      .prepare("SELECT * FROM certifications WHERE dossier_id = ? LIMIT 1")
      .get(id);

    const statusHistory = db
      .prepare("SELECT * FROM status_history WHERE dossier_id = ? ORDER BY created_at DESC")
      .all(id);

    const documents = db
      .prepare(
        "SELECT * FROM documents WHERE dossier_id = ? ORDER BY created_at DESC"
      )
      .all(id);

    // Filter documents for customers (only customer_visible ones)
    const filteredDocuments = user.role === "customer"
      ? documents.filter((d) => d.is_customer_visible)
      : documents;

    const dosserWithDetails: DossierWithDetails = {
      ...dossier,
      inspection: inspection || undefined,
      certification: certification || undefined,
      statusHistory,
      documents: filteredDocuments,
    };

    return res.json({
      success: true,
      data: dosserWithDetails,
    });
  } catch (error) {
    console.error("Get dossier error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch dossier" });
  }
};

export const updateDossierStatus: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    // Only admins and support can change status
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin" && user.role !== "support" && user.role !== "inspector") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const { id } = req.params;
    const { status, notes } = req.body as { status: DossierStatus; notes?: string };

    const dossier = db.prepare("SELECT status FROM dossiers WHERE id = ?").get(id);
    if (!dossier) {
      return res.status(404).json({ success: false, error: "Dossier not found" });
    }

    const oldStatus = dossier.status;

    // Update dossier status
    db.prepare("UPDATE dossiers SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
      status,
      id
    );

    // Log status change
    const historyId = generateId();
    db.prepare(
      `
      INSERT INTO status_history (id, dossier_id, old_status, new_status, changed_by, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `
    ).run(historyId, id, oldStatus, status, userId, notes || null);

    const updatedDossier = db.prepare("SELECT * FROM dossiers WHERE id = ?").get(id);

    return res.json({
      success: true,
      data: updatedDossier,
    });
  } catch (error) {
    console.error("Update dossier status error:", error);
    res.status(500).json({ success: false, error: "Failed to update dossier" });
  }
};

export const getEmployeeDashboard: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin" && user.role !== "support" && user.role !== "inspector") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const totalRequests = db
      .prepare("SELECT COUNT(*) as count FROM dossiers")
      .get() as { count: number };

    const scheduledInspections = db
      .prepare(
        "SELECT COUNT(*) as count FROM inspections WHERE status = ? AND scheduled_date >= date('now')"
      )
      .get("gepland") as { count: number };

    const completedDossiers = db
      .prepare(
        "SELECT COUNT(*) as count FROM dossiers WHERE status = ?"
      )
      .get("Energielabel gecertificeerd") as { count: number };

    // Inspector specific dashboard
    let inspectorStats: any = null;
    if (user.role === "inspector") {
      const assignedDossiers = db
        .prepare(
          "SELECT COUNT(*) as count FROM inspections WHERE inspector_id = ?"
        )
        .get(userId) as { count: number };

      const completedInspections = db
        .prepare(
          "SELECT COUNT(*) as count FROM inspections WHERE inspector_id = ? AND status = ?"
        )
        .get(userId, "uitgevoerd") as { count: number };

      inspectorStats = {
        assigned: assignedDossiers.count,
        completed: completedInspections.count,
      };
    }

    return res.json({
      success: true,
      data: {
        totalRequests: totalRequests.count,
        scheduledInspections: scheduledInspections.count,
        completedDossiers: completedDossiers.count,
        inspectorStats,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch dashboard data" });
  }
};
