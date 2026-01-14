import { RequestHandler } from "express";
import { db, generateId } from "../db";
import { getUserIdFromToken } from "./dossiers";
import { User } from "@shared/api";

export const getAllUsers: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const users = db
      .prepare(
        "SELECT id, email, full_name, phone, role, status, created_at, updated_at FROM users ORDER BY created_at DESC"
      )
      .all();

    return res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch users" });
  }
};

export const updateUserRole: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const { id } = req.params;
    const { role } = req.body as { role: "admin" | "inspector" | "support" | "customer" };

    if (!role) {
      return res.status(400).json({
        success: false,
        error: "Role is required",
      });
    }

    const targetUser = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Prevent deleting the admin account via role change
    if (id === userId && role !== "admin") {
      return res.status(400).json({
        success: false,
        error: "Cannot change your own admin role",
      });
    }

    db.prepare("UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
      role,
      id
    );

    const updatedUser = db
      .prepare("SELECT id, email, full_name, phone, role, status, created_at, updated_at FROM users WHERE id = ?")
      .get(id);

    return res.json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update user role error:", error);
    res.status(500).json({ success: false, error: "Failed to update user role" });
  }
};

export const updateUserStatus: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const { id } = req.params;
    const { status } = req.body as { status: "active" | "pending" | "inactive" };

    if (!status) {
      return res.status(400).json({
        success: false,
        error: "Status is required",
      });
    }

    const targetUser = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    db.prepare("UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
      status,
      id
    );

    const updatedUser = db
      .prepare("SELECT id, email, full_name, phone, role, status, created_at, updated_at FROM users WHERE id = ?")
      .get(id);

    return res.json({
      success: true,
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update user status error:", error);
    res.status(500).json({ success: false, error: "Failed to update user status" });
  }
};

export const deleteUser: RequestHandler = (req, res) => {
  try {
    const userId = getUserIdFromToken(req.headers.authorization);
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(userId);
    if (user.role !== "admin") {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    const { id } = req.params;

    // Prevent deleting the admin account
    if (id === userId) {
      return res.status(400).json({
        success: false,
        error: "Cannot delete your own account",
      });
    }

    // Prevent deleting if this is the only admin
    const adminCount = db
      .prepare("SELECT COUNT(*) as count FROM users WHERE role = ?")
      .get("admin") as { count: number };

    const targetUser = db.prepare("SELECT role FROM users WHERE id = ?").get(id);
    if (targetUser.role === "admin" && adminCount.count === 1) {
      return res.status(400).json({
        success: false,
        error: "Cannot delete the last admin account",
      });
    }

    db.prepare("DELETE FROM users WHERE id = ?").run(id);

    return res.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ success: false, error: "Failed to delete user" });
  }
};
