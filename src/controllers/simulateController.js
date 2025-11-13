import * as eventsRepo from "../repositories/eventsRepository.js";
import { broadcastToDevice } from "../services/websocketService.js";

export async function simulateObstacle(req, res) {
  try {
    const { device_id, distance_cm, timestamp } = req.body;

    // Determinar status_clave según distancia
    let statusClave;
    if (distance_cm < 10) {
      statusClave = 4; // múltiples frentes
    } else if (distance_cm < 20) {
      statusClave = 1; // adelante
    } else {
      statusClave = 2; // adelante-izquierda
    }

    const meta = { distance_cm, origin: "simulation", timestamp };

    await eventsRepo.addObstacleStatus(device_id, statusClave, meta);

    broadcastToDevice(device_id, {
      type: "obstacle_alert",
      device_id,
      status_clave: statusClave,
      meta,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
