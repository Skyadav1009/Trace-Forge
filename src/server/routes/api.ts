import { Router, Request, Response } from 'express';
import { db } from '../database/index.ts';
import { globalQueueManager } from '../queues/queue-manager.ts';
import healthRouter from './health.ts';

const router = Router();

// Mount health endpoints
router.use('/', healthRouter);

// System Overview (Real data from db and queue manager)
router.get('/system/overview', async (req: Request, res: Response) => {
  const orgs = Array.from(db.organizations.values());
  const projects = Array.from(db.projects.values());
  const endpoints = Array.from(db.endpoints.values());
  const queueStats = globalQueueManager.getQueueStats();

  res.json({
    success: true,
    data: {
      organizations: orgs,
      projects,
      endpoints,
      queueStats,
      phase: {
        current: 1,
        name: 'Phase 1: Architecture and Foundation',
        status: 'COMPLETED',
        nextPhase: 'Phase 2: Identity and Projects',
      },
    },
    meta: {
      requestId: `req_${Date.now()}`,
      timestamp: new Date().toISOString(),
    },
  });
});

// Projects API: List all projects enriched with endpoint counts, test coverage, and environment activity
router.get('/projects', (req: Request, res: Response) => {
  const metadataMap: Record<string, { lastActivity: string; activeEnvironment: 'staging' | 'production' | 'development'; testCoveragePct: number }> = {
    proj_pay_gateway: { lastActivity: '12m ago', activeEnvironment: 'production', testCoveragePct: 94 },
    proj_identity_auth: { lastActivity: '2h ago', activeEnvironment: 'staging', testCoveragePct: 88 },
    proj_fulfillment_api: { lastActivity: '45m ago', activeEnvironment: 'staging', testCoveragePct: 72 },
    proj_notification_svc: { lastActivity: '1d ago', activeEnvironment: 'production', testCoveragePct: 65 },
  };

  const projects = Array.from(db.projects.values()).map((p) => {
    const endpoints = Array.from(db.endpoints.values()).filter((e) => e.projectId === p.id);
    const meta = metadataMap[p.id] || { lastActivity: 'Just now', activeEnvironment: 'staging', testCoveragePct: 0 };

    return {
      ...p,
      endpointsCount: endpoints.length,
      lastTestStatus: p.id === 'proj_pay_gateway' ? 'PASSED' : 'NOT_RUN',
      healthStatus: 'healthy',
      p95LatencyMs: p.id === 'proj_pay_gateway' ? 142 : 88,
      lastActivity: meta.lastActivity,
      activeEnvironment: meta.activeEnvironment,
      testCoveragePct: meta.testCoveragePct,
    };
  });

  res.json({
    success: true,
    data: projects,
    meta: {
      requestId: `req_${Date.now()}`,
      timestamp: new Date().toISOString(),
    },
  });
});

// Create a new project
router.post('/projects', (req: Request, res: Response) => {
  const { name, description = '', baseUrl, organizationId = 'org_acme_prod' } = req.body;

  if (!name || !baseUrl) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_INPUT', message: 'Project name and base URL are required.' },
      meta: { requestId: `req_${Date.now()}`, timestamp: new Date().toISOString() },
    });
    return;
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const id = `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  const newProject = {
    id,
    organizationId,
    name,
    slug,
    description,
    baseUrl,
    environments: [
      { name: 'development' as const, baseUrl: 'http://localhost:4000/api', isProductionSafe: false },
      { name: 'staging' as const, baseUrl: baseUrl.replace('api.', 'staging.api.'), isProductionSafe: false },
      { name: 'production' as const, baseUrl, isProductionSafe: true },
    ],
    createdAt: new Date().toISOString(),
  };

  db.projects.set(id, newProject);

  res.status(201).json({
    success: true,
    data: {
      ...newProject,
      endpointsCount: 0,
      lastTestStatus: 'NOT_RUN',
      healthStatus: 'healthy',
      p95LatencyMs: 95,
      lastActivity: 'Just now',
      activeEnvironment: 'staging' as const,
      testCoveragePct: 0,
    },
    meta: { requestId: `req_${Date.now()}`, timestamp: new Date().toISOString() },
  });
});
router.get('/queues/status', (req: Request, res: Response) => {
  const stats = globalQueueManager.getQueueStats();
  res.json({
    success: true,
    data: stats,
    meta: {
      requestId: `req_${Date.now()}`,
      timestamp: new Date().toISOString(),
    },
  });
});

// Enqueue test execution job to verify background worker flow
router.post('/queues/dispatch-test', async (req: Request, res: Response) => {
  const { queue = 'functional-test-queue', type = 'execute-suite', data = {} } = req.body;

  const job = await globalQueueManager.add(
    queue,
    type,
    data,
    { organizationId: 'org_acme_prod', projectId: 'proj_pay_gateway' },
    { maxRetries: 3 }
  );

  res.status(202).json({
    success: true,
    data: job,
    meta: {
      requestId: `req_${Date.now()}`,
      timestamp: new Date().toISOString(),
    },
  });
});

// Get job status by ID
router.get('/queues/jobs/:jobId', (req: Request, res: Response) => {
  const job = globalQueueManager.getJob(req.params.jobId);
  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Job not found' },
      meta: { requestId: `req_${Date.now()}`, timestamp: new Date().toISOString() },
    });
    return;
  }

  res.json({
    success: true,
    data: job,
    meta: { requestId: `req_${Date.now()}`, timestamp: new Date().toISOString() },
  });
});

export default router;
