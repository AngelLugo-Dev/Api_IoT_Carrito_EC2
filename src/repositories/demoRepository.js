import pool from "../db.js";

// Agregar demo
export async function addDemo(deviceId, demoName, moves) {
  const movesJson = JSON.stringify(moves);
  const [rows] = await pool.query("CALL sp_add_demo(?, ?, ?)", [
    deviceId,
    demoName,
    movesJson,
  ]);
  return rows[0]?.[0]?.demo_id || null;
}

// Obtener últimas 20 demos
export async function getLast20Demos(deviceId) {
  const [rows] = await pool.query("CALL sp_get_last20_demos(?)", [deviceId]);
  return rows[0] || [];
}

// Repetir demo
export async function repeatDemo(demoId, repeats, startAt = null) {
  await pool.query("CALL sp_repeat_demo(?, ?, ?)", [demoId, repeats, startAt]);
}
