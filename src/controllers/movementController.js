import * as eventsRepo from "../repositories/eventsRepository.js";
import * as demoRepo from "../repositories/demoRepository.js";
import { COMMAND_MAP } from "../commandMap.js";
import { broadcastToDevice } from "../services/websocketService.js";

export async function sendMovement(req, res) {
  try {
    const { device_id, command, duration_ms, meta } = req.body;
    const statusClave = COMMAND_MAP[command];

    if (!statusClave) {
      return res
        .status(400)
        .json({ success: false, error: "Comando no válido" });
    }

    const metaWithDuration = { ...meta, duration_ms, origin: "rest" };

    // Guardar en base de datos
    await eventsRepo.addMovementStatus(
      device_id,
      statusClave,
      metaWithDuration
    );

    // Broadcast por WebSocket
    broadcastToDevice(device_id, {
      type: "execute_movement",
      device_id,
      command,
      status_clave: statusClave,
      duration_ms,
      meta: metaWithDuration,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function executeSequence(req, res) {
  try {
    const { device_id, name, sequence } = req.body;

    const moves = sequence.map((item) => {
      const statusClave = COMMAND_MAP[item.command];
      if (!statusClave) {
        throw new Error(`Comando inválido: ${item.command}`);
      }
      return { status_clave: statusClave, duration_ms: item.duration };
    });

    const demoId = await demoRepo.addDemo(device_id, name || "demo-web", moves);

    broadcastToDevice(device_id, {
      type: "status_update",
      demo_id: demoId,
      moves_count: moves.length,
    });

    res.json({ success: true, demo_id: demoId });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getLastMovement(req, res) {
  try {
    const deviceId = parseInt(req.params.deviceId);
    const lastMovement = await eventsRepo.getLastMovementStatus(deviceId);

    if (lastMovement) {
      res.json({ success: true, movement: lastMovement });
    } else {
      res.json({
        success: true,
        movement: null,
        message: "Sin movimientos registrados",
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
