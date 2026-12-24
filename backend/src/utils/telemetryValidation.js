function validateTelemetryPayload(payload = {}) {
  const { deviceKey, flowRate, pressure = null, totalLitres = null, recordedAt } = payload;
  if (typeof deviceKey !== 'string' || !deviceKey.trim()) return 'deviceKey is required.';
  if (flowRate === undefined || flowRate === null || !Number.isFinite(Number(flowRate)) || Number(flowRate) < 0) {
    return 'flowRate must be a non-negative number.';
  }
  if (pressure !== null && (!Number.isFinite(Number(pressure)) || Number(pressure) < 0)) {
    return 'pressure must be a non-negative number.';
  }
  if (totalLitres !== null && (!Number.isFinite(Number(totalLitres)) || Number(totalLitres) < 0)) {
    return 'totalLitres must be a non-negative number.';
  }
  if (recordedAt !== undefined && Number.isNaN(new Date(recordedAt).getTime())) {
    return 'recordedAt must be a valid date.';
  }
  return null;
}

module.exports = { validateTelemetryPayload };
