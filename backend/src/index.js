import express from "express";
import cors from "cors";
import "dotenv/config";

console.log("🚀 Backend is starting up...");

process.on("uncaughtException", (err) => {
  console.error("🔥 CRITICAL UNCAUGHT EXCEPTION:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("🔥 UNHANDLED REJECTION:", reason);
});

import authRoutes from "./routes/auth.js";
import pathTemplateRoutes from "./routes/pathTemplate.js";
import pathRoutes from "./routes/path.js";

const app = express();

app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
    );
  });
  next();
});

// Routes
// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// Auth routes
app.use("/api/auth", authRoutes);

// Path template routes
app.use("/api/templates", pathTemplateRoutes);

// User path routes (requires auth)
app.use("/api/paths", pathRoutes);

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ message: "IdealSelf API working" });
});

// Custom Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("❌ ERROR:", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    body: req.body,
    params: req.params,
    query: req.query,
    timestamp: new Date().toISOString(),
  });

  res.status(err.status || 500).json({
    error:
      process.env.NODE_ENV === "production"
        ? "Internal Server Error"
        : err.message,
  });
});

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`✅ Server is officially listening on port ${PORT}`);

  // Heartbeat to detect crash loops
  setInterval(() => {
    console.log("⏱️ Heartbeat - Process is still alive");
  }, 2000);
});

server.on("error", (e) => {
  console.error("❌ SERVER ERROR:", e);
});
