import pool from "../db.js";

export async function getDevices() {
  const [rows] = await pool.query(
    "SELECT * FROM devices ORDER BY created_at DESC"
  );
  return rows;
}

export async function getDeviceById(deviceId) {
  const [rows] = await pool.query("SELECT * FROM devices WHERE id = ?", [
    deviceId,
  ]);
  return rows[0] || null;
}

export async function upsertDevice(
  deviceName,
  clientIp,
  country = null,
  city = null,
  latitude = null,
  longitude = null
) {
  const sql = `
    INSERT INTO devices (device_name, client_ip, country, city, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE 
      country = VALUES(country),
      city = VALUES(city),
      latitude = VALUES(latitude),
      longitude = VALUES(longitude),
      updated_at = CURRENT_TIMESTAMP
  `;
  await pool.query(sql, [
    deviceName,
    clientIp,
    country,
    city,
    latitude,
    longitude,
  ]);
  const [rows] = await pool.query(
    "SELECT * FROM devices WHERE device_name = ? AND client_ip = ?",
    [deviceName, clientIp]
  );
  return rows[0] || null;
}
