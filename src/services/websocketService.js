import { WebSocketServer } from "ws";
import { COMMAND_MAP } from "../commandMap.js";
import * as eventsRepo from "../repositories/eventsRepository.js";
import * as deviceRepo from "../repositories/deviceRepository.js";

let wss;
const deviceConnections = new Map(); // deviceId -> Set of ws clients

export function initWebSocketServer(server) {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws, req) => {
    console.log("✅ Cliente WebSocket conectado:", req.socket.remoteAddress);

    ws.isAlive = true;
    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        await handleMessage(ws, message);
      } catch (error) {
        console.error("Error procesando mensaje:", error);
        ws.send(JSON.stringify({ type: "error", error: error.message }));
      }
    });

    ws.on("close", () => {
      console.log("🔌 Cliente desconectado");
      // Remover de todos los rooms
      deviceConnections.forEach((clients) => clients.delete(ws));
    });

    ws.send(
      JSON.stringify({
        type: "connected",
        message: "Conectado al servidor WebSocket",
      })
    );
  });

  // Heartbeat para mantener conexiones vivas
  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });

  console.log("🚀 Servidor WebSocket iniciado en /ws");
}

async function handleMessage(ws, message) {
  const { type, data } = message;

  switch (type) {
    case "register_device":
      await handleRegisterDevice(ws, data);
      break;

    case "unregister_device":
      handleUnregisterDevice(ws, data);
      break;

    case "movement_command":
      await handleMovementCommand(ws, data);
      break;

    case "ping":
      ws.send(JSON.stringify({ type: "pong", timestamp: Date.now() }));
      break;

    default:
      ws.send(
        JSON.stringify({ type: "error", error: "Tipo de mensaje desconocido" })
      );
  }
}

async function handleRegisterDevice(ws, data) {
  try {
    const { device_id, device_name } = data;

    if (!device_id) {
      return ws.send(
        JSON.stringify({
          type: "registration_error",
          error: "device_id requerido",
        })
      );
    }

    const deviceId = parseInt(device_id);

    // Registrar en room
    if (!deviceConnections.has(deviceId)) {
      deviceConnections.set(deviceId, new Set());
    }
    deviceConnections.get(deviceId).add(ws);
    ws.deviceId = deviceId;

    // Intentar upsert del dispositivo (best effort)
    try {
      await deviceRepo.upsertDevice(
        device_name || `Carrito-${deviceId}`,
        "0.0.0.0"
      );
    } catch (err) {
      console.warn("Error al registrar dispositivo en DB:", err);
    }

    ws.send(
      JSON.stringify({
        type: "registration_success",
        device_id: deviceId,
        device_name: device_name || `Carrito-${deviceId}`,
      })
    );

    console.log(`📝 Dispositivo ${deviceId} registrado`);
  } catch (error) {
    ws.send(
      JSON.stringify({ type: "registration_error", error: error.message })
    );
  }
}

function handleUnregisterDevice(ws, data) {
  const { device_id } = data;
  if (device_id && deviceConnections.has(parseInt(device_id))) {
    deviceConnections.get(parseInt(device_id)).delete(ws);
  }
  ws.deviceId = null;
}

async function handleMovementCommand(ws, data) {
  try {
    const { device_id, command, duration_ms, meta } = data;
    const deviceId = parseInt(device_id);
    const statusClave = COMMAND_MAP[command];

    if (!statusClave) {
      return ws.send(
        JSON.stringify({ type: "command_error", error: "Comando no válido" })
      );
    }

    const metaWithDuration = { ...meta, duration_ms, origin: "websocket" };

    // Guardar en base de datos
    await eventsRepo.addMovementStatus(deviceId, statusClave, metaWithDuration);

    // Emitir a todos los clientes del dispositivo
    const response = {
      type: "command_sent",
      device_id: deviceId,
      command,
      status_clave: statusClave,
      duration_ms,
      meta: metaWithDuration,
      timestamp: new Date().toISOString(),
    };

    broadcastToDevice(deviceId, response);

    console.log(`🎮 Comando enviado: ${command} a dispositivo ${deviceId}`);
  } catch (error) {
    ws.send(JSON.stringify({ type: "command_error", error: error.message }));
  }
}

export function broadcastToDevice(deviceId, message) {
  const clients = deviceConnections.get(deviceId);
  if (clients) {
    const payload = JSON.stringify(message);
    clients.forEach((client) => {
      if (client.readyState === 1) {
        // OPEN
        client.send(payload);
      }
    });
  }
}
