import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import fs from "fs";
import cors from "cors";

// Routes
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import menuRoutes from "./routes/menuRoutes";
import orderRoutes from "./routes/orderRoutes";
import inventoryRoutes from "./routes/inventoryRoutes";
import customerRoutes from "./routes/customerRoutes";
import reportRoutes from "./routes/reportRoutes";
import tableRoutes from "./routes/tableRoutes";
import settingsRoutes from "./routes/settingsRoutes";
import redemptionRoutes from "./routes/redemptionRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import giftCardRoutes from "./routes/giftCardRoutes";
import locationRoutes from "./routes/locationRoutes";
import supportRoutes from "./routes/supportRoutes";
import feedbackRoutes from "./routes/feedbackRoutes";
import stockTransferRoutes from "./routes/stockTransferRoutes";
import promotionRoutes from "./routes/promotionRoutes";
import couponRoutes from "./routes/couponRoutes";

import { connectDB } from "./db";

export function createApp() {
  const app = express();

  app.set("trust proxy", true);

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Serve local uploads only when not running on Vercel's read-only filesystem
  if (!process.env.VERCEL) {
    const uploadsDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    app.use("/uploads", express.static(uploadsDir));
  }

  // Health check (doesn't require DB)
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", env: process.env.VERCEL ? "vercel" : process.env.NODE_ENV || "development" });
  });

  // Ensure MongoDB connection is ready (important for Vercel serverless cold starts)
  app.use("/api", async (_req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (err: any) {
      res.status(500).json({ error: "Database connection failed", details: err?.message });
    }
  });

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/menu-items", menuRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/inventory", inventoryRoutes);
  app.use("/api/customers", customerRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/tables", tableRoutes);
  app.use("/api/settings", settingsRoutes);
  app.use("/api/redemptions", redemptionRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/gift-cards", giftCardRoutes);
  app.use("/api/locations", locationRoutes);
  app.use("/api/support", supportRoutes);
  app.use("/api/feedback", feedbackRoutes);
  app.use("/api/stock-transfers", stockTransferRoutes);
  app.use("/api/promotions", promotionRoutes);
  app.use("/api/coupons", couponRoutes);

  return app;
}

export const app = createApp();
export default app;
