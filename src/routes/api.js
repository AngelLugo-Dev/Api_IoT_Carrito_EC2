import express from "express";
import * as deviceController from "../controllers/deviceController.js";
import * as movementController from "../controllers/movementController.js";
import * as eventsController from "../controllers/eventsController.js";
import * as simulateController from "../controllers/simulateController.js";

const router = express.Router();

// Health check
router.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Devices
router.get("/devices", deviceController.getDevices);
router.get("/devices/:id", deviceController.getDevice);
router.post("/devices/register", deviceController.registerDevice);

// Movements
router.post("/movements/send", movementController.sendMovement);
router.post("/movements/sequence", movementController.executeSequence);
router.get("/movements/last/:deviceId", movementController.getLastMovement);

// Events
router.get("/events/:deviceId", eventsController.getEvents);
router.get("/status/operational", eventsController.getOperationalStatus);
router.get("/obstacles/last/:deviceId", eventsController.getLastObstacle);

// Simulate
router.post("/simulate/obstacle", simulateController.simulateObstacle);

export default router;
