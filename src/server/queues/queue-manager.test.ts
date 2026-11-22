import test from 'node:test';
import assert from 'node:assert/strict';
import { QueueManager, calculateBackoffMs } from './queue-manager.ts';

test('Queue Manager: calculateBackoffMs computes exponential curve with cap', () => {
  assert.equal(calculateBackoffMs(0, 1000, 30000), 1000);
  assert.equal(calculateBackoffMs(1, 1000, 30000), 2000);
  assert.equal(calculateBackoffMs(2, 1000, 30000), 4000);
  assert.equal(calculateBackoffMs(3, 1000, 30000), 8000);
  assert.equal(calculateBackoffMs(4, 1000, 30000), 16000);
  assert.equal(calculateBackoffMs(5, 1000, 30000), 30000); // capped at maxMs
});

test('Queue Manager: deduplicates jobs with identical idempotency key', async () => {
  const qm = new QueueManager();
  const job1 = await qm.add(
    'functional-test-queue',
    'execute-suite',
    { suiteId: 'suite-101' },
    { organizationId: 'org-test' },
    { idempotencyKey: 'idemp-suite-101' }
  );

  const job2 = await qm.add(
    'functional-test-queue',
    'execute-suite',
    { suiteId: 'suite-101' },
    { organizationId: 'org-test' },
    { idempotencyKey: 'idemp-suite-101' }
  );

  assert.equal(job1.id, job2.id);
  assert.equal(qm.getQueueStats().totalJobs, 1);
});

test('Queue Manager: executes job through registered worker and tracks progress', async () => {
  const qm = new QueueManager();
  let executed = false;

  qm.registerWorker('functional-test-queue', 'run-test', async (job, setProgress) => {
    setProgress(50);
    assert.equal(job.progress, 50);
    executed = true;
    setProgress(100);
    return { success: true };
  });

  const job = await qm.add(
    'functional-test-queue',
    'run-test',
    { testId: 't-1' },
    { organizationId: 'org-1' }
  );

  // Wait for worker loop
  await new Promise((resolve) => setTimeout(resolve, 350));

  assert.equal(executed, true);
  const updated = qm.getJob(job.id);
  assert.equal(updated?.status, 'COMPLETED');
  assert.equal(updated?.progress, 100);
});

test('Queue Manager: supports job cancellation', async () => {
  const qm = new QueueManager();
  const job = await qm.add(
    'load-test-queue',
    'stress-run',
    { vus: 100 },
    { organizationId: 'org-1' },
    { delayMs: 2000 }
  );

  assert.equal(job.status, 'DELAYED');
  const cancelled = qm.cancel(job.id);
  assert.equal(cancelled, true);

  const updated = qm.getJob(job.id);
  assert.equal(updated?.status, 'CANCELLED');
  qm.destroy();
});
