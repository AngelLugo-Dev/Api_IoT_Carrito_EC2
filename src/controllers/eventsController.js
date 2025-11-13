import * as eventsRepo from "../repositories/eventsRepository.js";

export async function getEvents(req, res) {
  try {
    const deviceId = parseInt(req.params.deviceId);
    const limit = parseInt(req.query.limit) || 50;

    const events = await eventsRepo.getEvents(deviceId, limit);
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getOperationalStatus(req, res) {
  try {
    const statuses = await eventsRepo.getOperationalStatus();
    res.json({ success: true, statuses });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getLastObstacle(req, res) {
  try {
    const deviceId = parseInt(req.params.deviceId);
    const lastObstacle = await eventsRepo.getLastObstacleStatus(deviceId);

    if (lastObstacle) {
      res.json({ success: true, obstacle: lastObstacle });
    } else {
      res.json({
        success: true,
        obstacle: null,
        message: "Sin obstáculos registrados",
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
