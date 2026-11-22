import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './src/server/config/index.ts';
import { db } from './src/server/database/index.ts';
import { initializeWorkers } from './src/server/workers/worker-runner.ts';
import apiRouter from './src/server/routes/api.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();

  // Basic middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Correlation & Trace ID middleware
  app.use((req, res, next) => {
    const correlationId = (req.headers['x-correlation-id'] as string) || `trace_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    res.setHeader('x-correlation-id', correlationId);
    next();
  });

  // Mount API Gateway routes
  app.use('/api/v1', apiRouter);
  app.use('/api', apiRouter);
  app.get('/health', (_req, res) => res.redirect('/api/v1/health'));

  // Ensure any unmatched /api route returns JSON 404, never falling through to HTML SPA
  app.use(['/api', '/api/*'], (req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'ENDPOINT_NOT_FOUND', message: `API endpoint ${req.originalUrl} not found` },
      meta: {
        requestId: (req.headers['x-correlation-id'] as string) || `req_${Date.now()}`,
        timestamp: new Date().toISOString(),
      },
    });
  });

  // Initialize DB and background workers
  await db.connect(config.mongoUri);
  initializeWorkers();

  // In development, mount Vite's dev server middleware
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve built SPA
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  // Dev server must listen on port 3000 as required by environment architecture
  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[TraceForge Gateway] Server listening on http://0.0.0.0:${port} (mode: ${config.nodeEnv})`);
  });
}

startServer().catch((err) => {
  console.error('[TraceForge Gateway] Fatal startup error:', err);
  process.exit(1);
});
