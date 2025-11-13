import pool from "../db.js";

// Agregar estatus de movimiento usando SP
export async function addMovementStatus(deviceId, statusClave, meta = null) {
  const metaJson = meta ? JSON.stringify(meta) : null;
  await pool.query("CALL sp_add_movement_status(?, ?, ?)", [
    deviceId,
    statusClave,
    metaJson,
  ]);
}

// Obtener último estatus de movimiento
export async function getLastMovementStatus(deviceId) {
  const [rows] = await pool.query("CALL sp_get_last_movement_status(?)", [
    deviceId,
  ]);
  return rows[0]?.[0] || null;
}

// Obtener últimos 10 movimientos
export async function getLast10MovementStatus(deviceId) {
  const [rows] = await pool.query("CALL sp_get_last10_movement_status(?)", [
    deviceId,
  ]);
  return rows[0] || [];
}

// Agregar estatus de obstáculo
export async function addObstacleStatus(deviceId, statusClave, meta = null) {
  const metaJson = meta ? JSON.stringify(meta) : null;
  await pool.query("CALL sp_add_obstacle_status(?, ?, ?)", [
    deviceId,
    statusClave,
    metaJson,
  ]);
}

// Obtener último obstáculo
export async function getLastObstacleStatus(deviceId) {
  const [rows] = await pool.query("CALL sp_get_last_obstacle_status(?)", [
    deviceId,
  ]);
  return rows[0]?.[0] || null;
}

// Obtener últimos 10 obstáculos
export async function getLast10ObstacleStatus(deviceId) {
  const [rows] = await pool.query("CALL sp_get_last10_obstacle_status(?)", [
    deviceId,
  ]);
  return rows[0] || [];
}

// Obtener eventos generales
export async function getEvents(deviceId, limit = 50) {
  const sql = `
    SELECT de.id, de.device_id, de.event_type, de.status_clave,
           COALESCE(os.status_texto, obs.status_texto) AS status_description,
           de.demo_id, de.event_ts, de.meta
    FROM device_events de
    LEFT JOIN op_status os ON os.status_clave = de.status_clave AND de.event_type='movement'
    LEFT JOIN obstacle_status obs ON obs.status_clave = de.status_clave AND de.event_type='obstacle'
    WHERE de.device_id = ?
    ORDER BY de.event_ts DESC
    LIMIT ?
  `;
  const [rows] = await pool.query(sql, [deviceId, limit]);
  return rows;
}

// Obtener catálogo de estados operacionales
export async function getOperationalStatus() {
  const [rows] = await pool.query(
    "SELECT status_clave, status_texto, description FROM op_status ORDER BY status_clave ASC"
  );
  return rows;
}
