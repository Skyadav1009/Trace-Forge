/**
 * TraceForge Distributed Queue & Background Worker Manager
 * Provides queue scheduling, exponential backoff, priority handling,
 * idempotency deduplication, and lifecycle tracking.
 */

import { QueueName, JobStatus, TraceForgeJob } from '../../shared/types/index.ts';

export interface EnqueueOptions {
  idempotencyKey?: string;
  priority?: number; // 1 = highest, 10 = lowest
  maxRetries?: number;
  delayMs?: number;
}

export type JobHandler<T = Record<string, unknown>, R = unknown> = (
  job: TraceForgeJob<T>,
  updateProgress: (percentage: number) => void
) => Promise<R>;

/**
 * Calculates exponential backoff with ceiling.
 */
export function calculateBackoffMs(retryCount: number, baseMs = 1000, maxMs = 30000): number {
  const exponent = Math.min(retryCount, 6);
  const delay = baseMs * Math.pow(2, exponent);
  return Math.min(delay, maxMs);
}

export class QueueManager {
  private jobs = new Map<string, TraceForgeJob<any>>();
  private idempotencyIndex = new Map<string, string>(); // idempotencyKey -> jobId
  private handlers = new Map<string, JobHandler<any, any>>();
  private activeWorkers = new Set<string>();
  private isProcessing = false;

  constructor() {
    this.startWorkerLoop();
  }

  /**
   * Enqueues a new background execution job.
   */
  public async add<T = Record<string, unknown>>(
    queue: QueueName,
    type: string,
    data: T,
    meta: { organizationId: string; projectId?: string },
    options: EnqueueOptions = {}
  ): Promise<TraceForgeJob<T>> {
    const { idempotencyKey, priority = 5, maxRetries = 3, delayMs = 0 } = options;

    // Check for duplicate active/waiting job
    if (idempotencyKey && this.idempotencyIndex.has(idempotencyKey)) {
      const existingJobId = this.idempotencyIndex.get(idempotencyKey)!;
      const existingJob = this.jobs.get(existingJobId);
      if (existingJob && (existingJob.status === 'WAITING' || existingJob.status === 'ACTIVE')) {
        return existingJob as TraceForgeJob<T>;
      }
    }

    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const job: TraceForgeJob<T> = {
      id: jobId,
      queue,
      organizationId: meta.organizationId,
      projectId: meta.projectId,
      type,
      priority,
      data,
      status: delayMs > 0 ? 'DELAYED' : 'WAITING',
      progress: 0,
      retryCount: 0,
      maxRetries,
      createdAt: new Date().toISOString(),
    };

    this.jobs.set(jobId, job);

    if (idempotencyKey) {
      this.idempotencyIndex.set(idempotencyKey, jobId);
    }

    if (delayMs > 0) {
      const timeout = setTimeout(() => {
        if (job.status === 'DELAYED') {
          job.status = 'WAITING';
        }
      }, delayMs);
      timeout.unref();
    }

    return job;
  }

  /**
   * Register a processing worker for a given queue and job type.
   */
  public registerWorker<T = Record<string, unknown>, R = unknown>(
    queue: QueueName,
    type: string,
    handler: JobHandler<T, R>
  ) {
    const key = `${queue}:${type}`;
    this.handlers.set(key, handler);
    this.activeWorkers.add(queue);
  }

  /**
   * Cancel an active or waiting job.
   */
  public cancel(jobId: string): boolean {
    const job = this.jobs.get(jobId);
    if (!job) return false;
    if (job.status === 'COMPLETED' || job.status === 'FAILED') return false;

    job.status = 'CANCELLED';
    job.completedAt = new Date().toISOString();
    return true;
  }

  public getJob(jobId: string): TraceForgeJob | undefined {
    return this.jobs.get(jobId);
  }

  public getJobsByOrg(organizationId: string): TraceForgeJob[] {
    return Array.from(this.jobs.values()).filter((j) => j.organizationId === organizationId);
  }

  public getQueueStats() {
    const counts: Record<QueueName, Record<JobStatus, number>> = {
      'functional-test-queue': { WAITING: 0, ACTIVE: 0, COMPLETED: 0, FAILED: 0, DELAYED: 0, CANCELLED: 0 },
      'security-test-queue': { WAITING: 0, ACTIVE: 0, COMPLETED: 0, FAILED: 0, DELAYED: 0, CANCELLED: 0 },
      'load-test-queue': { WAITING: 0, ACTIVE: 0, COMPLETED: 0, FAILED: 0, DELAYED: 0, CANCELLED: 0 },
      'replay-queue': { WAITING: 0, ACTIVE: 0, COMPLETED: 0, FAILED: 0, DELAYED: 0, CANCELLED: 0 },
      'analytics-queue': { WAITING: 0, ACTIVE: 0, COMPLETED: 0, FAILED: 0, DELAYED: 0, CANCELLED: 0 },
      'notification-queue': { WAITING: 0, ACTIVE: 0, COMPLETED: 0, FAILED: 0, DELAYED: 0, CANCELLED: 0 },
    };

    let totalActive = 0;
    for (const job of this.jobs.values()) {
      if (counts[job.queue]) {
        counts[job.queue][job.status] = (counts[job.queue][job.status] || 0) + 1;
        if (job.status === 'ACTIVE') totalActive++;
      }
    }

    return {
      queues: counts,
      totalJobs: this.jobs.size,
      activeJobs: totalActive,
      registeredWorkers: this.handlers.size,
    };
  }

  private timer?: NodeJS.Timeout;

  public destroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private startWorkerLoop() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    this.timer = setInterval(async () => {
      // Find eligible waiting jobs sorted by priority (1 is highest)
      const waiting = Array.from(this.jobs.values())
        .filter((j) => j.status === 'WAITING')
        .sort((a, b) => a.priority - b.priority);

      for (const job of waiting) {
        const handlerKey = `${job.queue}:${job.type}`;
        const handler = this.handlers.get(handlerKey);
        if (!handler) continue; // No worker registered yet

        job.status = 'ACTIVE';
        job.startedAt = new Date().toISOString();

        try {
          await handler(job, (progress: number) => {
            job.progress = Math.min(100, Math.max(0, progress));
          });

          job.status = 'COMPLETED';
          job.progress = 100;
          job.completedAt = new Date().toISOString();
        } catch (err: any) {
          job.retryCount++;
          if (job.retryCount < job.maxRetries) {
            const backoff = calculateBackoffMs(job.retryCount);
            job.status = 'DELAYED';
            job.error = `Attempt ${job.retryCount} failed: ${err?.message || 'Unknown error'}`;
            setTimeout(() => {
              if (job.status === 'DELAYED') {
                job.status = 'WAITING';
              }
            }, backoff);
          } else {
            job.status = 'FAILED';
            job.error = err?.message || 'Execution failed after retries';
            job.completedAt = new Date().toISOString();
          }
        }
      }
    }, 250);
    this.timer.unref();
  }
}

export const globalQueueManager = new QueueManager();
