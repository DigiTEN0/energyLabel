import { RequestHandler } from "express";
import { db, generateId } from "../db";
import { getUserIdFromToken } from "./dossiers";

export const addDocument: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const {
      dossierId,
      fileName,
      fileType,
      documentType,
      isCustomerVisible,
    } = req.body as {
      dossierId: string;
      fileName: string;
      fileType: string;
      documentType: "rapport" | "energielabel" | "inspectie_resultaat" | "overig";
      isCustomerVisible: boolean;
    };

    if (!dossierId || !fileName || !fileType || !documentType) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Check if dossier exists
    const dossier = db.prepare("SELECT customer_id FROM dossiers WHERE id = ?").get(dossierId);
    if (!dossier) {
      return res.status(404).json({
        success: false,
        error: "Dossier not found",
      });
    }

    // Check permission: customer can only add to own dossier (with restrictions)
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (
      user.role === "customer" &&
      dossier.customer_id !== userId
    ) {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    const documentId = generateId();
    const filePath = `/documents/${dossierId}/${documentId}`;

    db.prepare(
      `
      INSERT INTO documents (id, dossier_id, file_name, file_type, file_path, document_type, is_customer_visible, uploaded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `
    ).run(
      documentId,
      dossierId,
      fileName,
      fileType,
      filePath,
      documentType,
      isCustomerVisible ? 1 : 0,
      userId
    );

    const document = db.prepare("SELECT * FROM documents WHERE id = ?").get(documentId);

    return res.status(201).json({
      success: true,
      data: document,
    });
  } catch (error) {
    console.error("Add document error:", error);
    res.status(500).json({ success: false, error: "Failed to add document" });
  }
};

export const createCertification: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin" && user.role !== "support") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const { dossierId, certificationDate, expiryDate } = req.body as {
      dossierId: string;
      certificationDate: string;
      expiryDate: string;
    };

    if (!dossierId || !certificationDate || !expiryDate) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Check if dossier exists
    const dossier = db.prepare("SELECT id FROM dossiers WHERE id = ?").get(dossierId);
    if (!dossier) {
      return res.status(404).json({
        success: false,
        error: "Dossier not found",
      });
    }

    // Check if certification already exists
    const existingCertification = db
      .prepare("SELECT id FROM certifications WHERE dossier_id = ?")
      .get(dossierId);

    if (existingCertification) {
      // Update existing certification
      db.prepare(
        `
        UPDATE certifications
        SET certification_date = ?, expiry_date = ?, updated_at = CURRENT_TIMESTAMP
        WHERE dossier_id = ?
      `
      ).run(certificationDate, expiryDate, dossierId);

      const certification = db
        .prepare("SELECT * FROM certifications WHERE dossier_id = ?")
        .get(dossierId);

      return res.json({
        success: true,
        data: certification,
      });
    }

    // Create new certification
    const certificationId = generateId();
    db.prepare(
      `
      INSERT INTO certifications (id, dossier_id, certification_date, expiry_date)
      VALUES (?, ?, ?, ?)
    `
    ).run(certificationId, dossierId, certificationDate, expiryDate);

    const certification = db
      .prepare("SELECT * FROM certifications WHERE id = ?")
      .get(certificationId);

    return res.status(201).json({
      success: true,
      data: certification,
    });
  } catch (error) {
    console.error("Create certification error:", error);
    res.status(500).json({ success: false, error: "Failed to create certification" });
  }
};

export const getCertification: RequestHandler = (req, res) => {
  try {
    const { dossierId } = req.params;

    const certification = db
      .prepare("SELECT * FROM certifications WHERE dossier_id = ?")
      .get(dossierId);

    if (!certification) {
      return res.status(404).json({
        success: false,
        error: "Certification not found",
      });
    }

    return res.json({
      success: true,
      data: certification,
    });
  } catch (error) {
    console.error("Get certification error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch certification" });
  }
};
