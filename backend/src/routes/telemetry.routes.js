const router = require('express').Router();
const db = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { validateTelemetryPayload } = require('../utils/telemetryValidation');

router.post('/ingest', asyncHandler(async (req, res) => {
  const validationError = validateTelemetryPayload(req.body);
  if (validationError) return res.status(400).json({ message: validationError });

  const { deviceKey, flowRate, pressure = null, totalLitres = null, recordedAt } = req.body;
  const [devices] = await db.query("SELECT * FROM devices WHERE device_key=? AND status='active'", [deviceKey.trim()]);
  if (!devices.length) return res.status(401).json({ message: 'Unknown or inactive device key.' });

  const device = devices[0];
  const date = recordedAt ? new Date(recordedAt) : new Date();
  const [reading] = await db.query(
    'INSERT INTO readings(device_id,flow_rate,pressure,total_litres,recorded_at) VALUES(?,?,?,?,?)',
    [device.id, Number(flowRate), pressure === null ? null : Number(pressure), totalLitres === null ? null : Number(totalLitres), date]
  );
  await db.query('UPDATE devices SET last_seen=NOW() WHERE id=?', [device.id]);

  const alerts = [];
  if (Number(flowRate) > Number(device.flow_threshold)) {
    alerts.push(['high', 'high_flow', `Flow rate ${flowRate} exceeds configured threshold ${device.flow_threshold}.`]);
  }
  if (pressure !== null && Number(pressure) < Number(device.min_pressure)) {
    alerts.push(['critical', 'low_pressure', `Pressure ${pressure} is below configured minimum ${device.min_pressure}.`]);
  }
  for (const [severity, type, message] of alerts) {
    const [open] = await db.query(
      "SELECT id FROM alerts WHERE device_id=? AND alert_type=? AND status IN ('open','acknowledged') ORDER BY id DESC LIMIT 1",
      [device.id, type]
    );
    if (!open.length) {
      await db.query('INSERT INTO alerts(device_id,reading_id,severity,alert_type,message) VALUES(?,?,?,?,?)', [device.id, reading.insertId, severity, type, message]);
    }
  }
  res.status(201).json({ message: 'Telemetry stored.', readingId: reading.insertId, alertsCreated: alerts.length });
}));

module.exports = router;
