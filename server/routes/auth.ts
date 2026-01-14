import { RequestHandler } from "express";
import { db, generateId, hashPassword, verifyPassword } from "../db";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  RequestFormData,
  Dossier,
} from "@shared/api";

function generateToken(userId: string): string {
  // Simple token - in production use JWT
  return Buffer.from(userId).toString("base64");
}

function getUserFromToken(token: string): string | null {
  try {
    return Buffer.from(token, "base64").toString();
  } catch {
    return null;
  }
}

export const login: RequestHandler = (req, res) => {
  try {
    const { email, password } = req.body as LoginRequest;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    const user = db
      .prepare(
        "SELECT id, email, password_hash, full_name, phone, role, status FROM users WHERE email = ?"
      )
      .get(email);

    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    const token = generateToken(user.id);

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone,
          role: user.role,
          status: user.status,
          created_at: user.created_at,
          updated_at: user.updated_at,
        },
        token,
      } as AuthResponse,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ success: false, error: "Login failed" });
  }
};

export const register: RequestHandler = (req, res) => {
  try {
    const { email, password, full_name, phone } = req.body as RegisterRequest;

    if (!email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        error: "Email, password, and full name are required",
      });
    }

    const existingUser = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: "Email already registered",
      });
    }

    const userId = generateId();
    const passwordHash = hashPassword(password);

    db.prepare(
      `
      INSERT INTO users (id, email, password_hash, full_name, phone, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    ).run(userId, email, passwordHash, full_name, phone || null, "customer", "active");

    const token = generateToken(userId);

    return res.status(201).json({
      success: true,
      data: {
        user: {
          id: userId,
          email,
          full_name,
          phone,
          role: "customer" as const,
          status: "active" as const,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        token,
      } as AuthResponse,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ success: false, error: "Registration failed" });
  }
};

export const submitRequest: RequestHandler = (req, res) => {
  try {
    const { email, password, full_name, phone, property_address, property_type, service_type, notes } =
      req.body as RegisterRequest & RequestFormData;

    if (!email || !password || !full_name || !property_address || !property_type || !service_type) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Check if user exists
    let user = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    let userId: string;

    if (!user) {
      // Create new user
      userId = generateId();
      const passwordHash = hashPassword(password);
      db.prepare(
        `
        INSERT INTO users (id, email, password_hash, full_name, phone, role, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `
      ).run(userId, email, passwordHash, full_name, phone || null, "customer", "active");
    } else {
      userId = user.id;
    }

    // Create dossier
    const dossierId = generateId();
    db.prepare(
      `
      INSERT INTO dossiers (id, customer_id, property_address, property_type, service_type, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    ).run(
      dossierId,
      userId,
      property_address,
      property_type,
      service_type,
      notes || null,
      "Nieuwe aanvraag"
    );

    // Log status change
    const historyId = generateId();
    db.prepare(
      `
      INSERT INTO status_history (id, dossier_id, new_status, changed_by, notes)
      VALUES (?, ?, ?, ?, ?)
    `
    ).run(
      historyId,
      dossierId,
      "Nieuwe aanvraag",
      userId,
      "Initial request submission"
    );

    const token = generateToken(userId);

    return res.status(201).json({
      success: true,
      data: {
        dossier: {
          id: dossierId,
          customer_id: userId,
          property_address,
          property_type,
          service_type,
          notes,
          status: "Nieuwe aanvraag",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Dossier,
        token,
      },
    });
  } catch (error) {
    console.error("Submit request error:", error);
    res.status(500).json({ success: false, error: "Request submission failed" });
  }
};

export const verify: RequestHandler = (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "No token provided",
      });
    }

    const userId = getUserFromToken(token);

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Invalid token",
      });
    }

    const user = db
      .prepare(
        "SELECT id, email, full_name, phone, role, status, created_at, updated_at FROM users WHERE id = ?"
      )
      .get(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    return res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Verify error:", error);
    res.status(500).json({ success: false, error: "Verification failed" });
  }
};
