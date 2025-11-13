import * as deviceRepo from "../repositories/deviceRepository.js";

export async function getDevices(req, res) {
  try {
    const devices = await deviceRepo.getDevices();
    res.json({ success: true, devices });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function getDevice(req, res) {
  try {
    const device = await deviceRepo.getDeviceById(req.params.id);
    if (device) {
      res.json({ success: true, device });
    } else {
      res
        .status(404)
        .json({ success: false, error: "Dispositivo no encontrado" });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}

export async function registerDevice(req, res) {
  try {
    const { device_name, country, city, latitude, longitude } = req.body;
    const clientIp = req.ip || req.connection.remoteAddress;

    const device = await deviceRepo.upsertDevice(
      device_name,
      clientIp,
      country,
      city,
      latitude,
      longitude
    );

    res.json({ success: true, device });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
