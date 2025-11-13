import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import apiRoutes from "./routes/api.js";
import { initWebSocketServer } from "./services/websocketService.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5500;
const HOST = process.env.HOST || "0.0.0.0";

// CORS
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
  : ["*"];

app.use(
  cors({
    origin: corsOrigins.includes("*") ? "*" : corsOrigins,
    credentials: true,
  })
);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api", apiRoutes);

// Root
app.get("/", (req, res) => {
  res.json({
    message: "IoT Car Control Backend con WebSocket puro",
    version: "1.0.0",
    websocket: "/ws",
    api: "/api",
  });
});

// Create HTTP server
const server = createServer(app);

// Initialize WebSocket
initWebSocketServer(server);

// Start server
server.listen(PORT, HOST, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║  🚀 IoT Car Control Backend - WebSocket Puro + Node.js      ║
╚══════════════════════════════════════════════════════════════╝

  🌐 HTTP Server: http://${HOST}:${PORT}
  🔌 WebSocket:   ws://${HOST}:${PORT}/ws
  📡 API REST:    http://${HOST}:${PORT}/api

  Estado: ✅ Servidor corriendo
  `);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM recibido, cerrando servidor...");
  server.close(() => {
    console.log("✅ Servidor cerrado correctamente");
    process.exit(0);
  });
});
