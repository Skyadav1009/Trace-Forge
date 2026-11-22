/**
 * TraceForge Shared Type Definitions
 * Strict contracts shared across client, API services, and execution workers.
 */

export type UserRole =
  | 'SUPER_ADMIN'
  | 'ORGANIZATION_ADMIN'
  | 'PROJECT_ADMIN'
  | 'DEVELOPER'
  | 'VIEWER';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: string;
}

export interface Membership {
  id: string;
  userId: string;
  organizationId: string;
  role: UserRole;
  createdAt: string;
}

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  description?: string;
  baseUrl: string;
  environments: Array<{
    name: 'development' | 'staging' | 'production';
    baseUrl: string;
    isProductionSafe: boolean;
  }>;
  createdAt: string;
}

export type QueueName =
  | 'functional-test-queue'
  | 'security-test-queue'
  | 'load-test-queue'
  | 'replay-queue'
  | 'analytics-queue'
  | 'notification-queue';

export type JobStatus =
  | 'WAITING'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'FAILED'
  | 'DELAYED'
  | 'CANCELLED';

export interface TraceForgeJob<T = Record<string, unknown>> {
  id: string;
  queue: QueueName;
  organizationId: string;
  projectId?: string;
  type: string;
  priority: number;
  data: T;
  status: JobStatus;
  progress: number;
  retryCount: number;
  maxRetries: number;
  error?: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptimeSeconds: number;
  timestamp: string;
  version: string;
  services: {
    api: { status: 'up'; latencyMs: number };
    database: { status: 'up' | 'down'; latencyMs: number; mode: 'mongodb' | 'embedded' };
    queue: { status: 'up' | 'down'; latencyMs: number; mode: 'redis' | 'embedded'; activeJobs: number };
    workers: { status: 'up' | 'down'; registeredWorkers: number };
  };
  system: {
    nodeVersion: string;
    memoryUsageMB: number;
    platform: string;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta: {
    requestId: string;
    timestamp: string;
  };
}
