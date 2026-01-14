import { RequestHandler } from "express";
import { db, generateId } from "../db";
import { InspectionStatus } from "@shared/api";
import { getUserIdFromToken } from "./dossiers";

export const createInspection: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin" && user.role !== "support") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const { dossierId, scheduledDate, scheduledTime, inspectorId, notes } = req.body as {
      dossierId: string;
      scheduledDate?: string;
      scheduledTime?: string;
      inspectorId?: string;
      notes?: string;
    };

    if (!dossierId) {
      return res.status(400).json({
        success: false,
        error: "Dossier ID is required",
      });
    }

    const dossier = db.prepare("SELECT id FROM dossiers WHERE id = ?").get(dossierId);
    if (!dossier) {
      return res.status(404).json({
        success: false,
        error: "Dossier not found",
      });
    }

    const inspectionId = generateId();
    db.prepare(
      `
      INSERT INTO inspections (id, dossier_id, inspector_id, scheduled_date, scheduled_time, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    ).run(
      inspectionId,
      dossierId,
      inspectorId || null,
      scheduledDate || null,
      scheduledTime || null,
      "gepland",
      notes || null
    );

    const inspection = db.prepare("SELECT * FROM inspections WHERE id = ?").get(inspectionId);

    return res.status(201).json({
      success: true,
      data: inspection,
    });
  } catch (error) {
    console.error("Create inspection error:", error);
    res.status(500).json({ success: false, error: "Failed to create inspection" });
  }
};

export const getInspectionsByInspector: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "inspector") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const inspections = db
      .prepare(
        `
        SELECT i.*, d.property_address, d.status as dossier_status
        FROM inspections i
        JOIN dossiers d ON i.dossier_id = d.id
        WHERE i.inspector_id = ?
        ORDER BY i.scheduled_date DESC
      `
      )
      .all(userId);

    return res.json({
      success: true,
      data: inspections,
    });
  } catch (error) {
    console.error("Get inspections error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch inspections" });
  }
};

export const updateInspection: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const { id } = req.params;
    const { scheduledDate, scheduledTime, inspectorId, status, notes } = req.body as {
      scheduledDate?: string;
      scheduledTime?: string;
      inspectorId?: string;
      status?: InspectionStatus;
      notes?: string;
    };

    const inspection = db.prepare("SELECT * FROM inspections WHERE id = ?").get(id);
    if (!inspection) {
      return res.status(404).json({
        success: false,
        error: "Inspection not found",
      });
    }

    // Check permission
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (
      user.role !== "admin" &&
      user.role !== "support" &&
      (user.role !== "inspector" || inspection.inspector_id !== userId)
    ) {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (scheduledDate !== undefined) {
      updates.push("scheduled_date = ?");
      values.push(scheduledDate || null);
    }
    if (scheduledTime !== undefined) {
      updates.push("scheduled_time = ?");
      values.push(scheduledTime || null);
    }
    if (inspectorId !== undefined) {
      updates.push("inspector_id = ?");
      values.push(inspectorId || null);
    }
    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }
    if (notes !== undefined) {
      updates.push("notes = ?");
      values.push(notes || null);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No fields to update",
      });
    }

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    db.prepare(`UPDATE inspections SET ${updates.join(", ")} WHERE id = ?`).run(...values);

    const updatedInspection = db.prepare("SELECT * FROM inspections WHERE id = ?").get(id);

    return res.json({
      success: true,
      data: updatedInspection,
    });
  } catch (error) {
    console.error("Update inspection error:", error);
    res.status(500).json({ success: false, error: "Failed to update inspection" });
  }
};

export const rescheduleInspection: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const { id } = req.params;
    const { newDate, newTime, reason } = req.body as {
      newDate: string;
      newTime: string;
      reason?: string;
    };

    if (!newDate || !newTime) {
      return res.status(400).json({
        success: false,
        error: "New date and time are required",
      });
    }

    const inspection = db.prepare("SELECT * FROM inspections WHERE id = ?").get(id);
    if (!inspection) {
      return res.status(404).json({
        success: false,
        error: "Inspection not found",
      });
    }

    // Check permission
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (
      user.role !== "admin" &&
      user.role !== "support" &&
      (user.role !== "inspector" || inspection.inspector_id !== userId)
    ) {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    db.prepare(
      `
      UPDATE inspections
      SET scheduled_date = ?, scheduled_time = ?, status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `
    ).run(newDate, newTime, "gepland", reason || null, id);

    const updatedInspection = db.prepare("SELECT * FROM inspections WHERE id = ?").get(id);

    return res.json({
      success: true,
      data: updatedInspection,
    });
  } catch (error) {
    console.error("Reschedule inspection error:", error);
    res.status(500).json({ success: false, error: "Failed to reschedule inspection" });
  }
};
