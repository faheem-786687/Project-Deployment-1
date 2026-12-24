const test = require('node:test');
const assert = require('node:assert/strict');
const { validateTelemetryPayload } = require('../src/utils/telemetryValidation');

test('accepts a valid telemetry payload with optional measurements', () => {
  assert.equal(validateTelemetryPayload({ deviceKey: 'device-key', flowRate: 1.25, pressure: 2.4, totalLitres: 100 }), null);
});

test('requires a device API key', () => {
  assert.match(validateTelemetryPayload({ flowRate: 1 }), /deviceKey is required/);
});

test('requires a finite non-negative flow rate', () => {
  assert.match(validateTelemetryPayload({ deviceKey: 'key' }), /flowRate/);
  assert.match(validateTelemetryPayload({ deviceKey: 'key', flowRate: -1 }), /flowRate/);
  assert.match(validateTelemetryPayload({ deviceKey: 'key', flowRate: 'not-a-number' }), /flowRate/);
});

test('validates optional pressure and cumulative meter values', () => {
  assert.match(validateTelemetryPayload({ deviceKey: 'key', flowRate: 1, pressure: -0.1 }), /pressure/);
  assert.match(validateTelemetryPayload({ deviceKey: 'key', flowRate: 1, totalLitres: -5 }), /totalLitres/);
});

test('rejects an invalid recorded timestamp', () => {
  assert.match(validateTelemetryPayload({ deviceKey: 'key', flowRate: 1, recordedAt: 'not-a-date' }), /recordedAt/);
});
