import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSystemHealth } from './health.ts';

test('Health Evaluator: returns structured system status and service health', async () => {
  const health = await evaluateSystemHealth();

  assert.equal(typeof health.status, 'string');
  assert.equal(['healthy', 'degraded', 'unhealthy'].includes(health.status), true);
  assert.equal(health.services.api.status, 'up');
  assert.equal(health.services.database.status, 'up');
  assert.equal(health.services.queue.status, 'up');
  assert.equal(typeof health.uptimeSeconds, 'number');
  assert.equal(typeof health.system.memoryUsageMB, 'number');
  assert.ok(health.system.memoryUsageMB > 0);
});
