import dotenv from "dotenv";
dotenv.config();

import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { initSocket } from "./socket";
import { connectDB } from "./db";
import { PORT as CONFIG_PORT } from "./config";
import { createApp } from "./app";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = createApp();
  const PORT = Number(CONFIG_PORT);

  await connectDB();

  // Vite middleware for development; static dist for non-Vercel production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
      root: "frontend",
      configFile: path.resolve(__dirname, "../vite.config.ts"),
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const httpServer = createServer(app);
  initSocket(httpServer);

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
