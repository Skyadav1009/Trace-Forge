import React from 'react';
import { CheckCircle2, Clock, ArrowRight, Shield, Zap, Compass, Flame, Activity } from 'lucide-react';

export const RoadmapView: React.FC = () => {
  const phases = [
    {
      num: 1,
      title: 'Phase 1: Architecture and Foundation',
      status: 'COMPLETED',
      date: 'Current Release',
      bullets: [
        'Monorepo and strict TypeScript structure',
        'Unified Express Gateway on Port 3000 with Vite SPA mount',
        'MongoDB and Redis connection abstractions with fallback resilient store',
        'BullMQ queue manager with 6 execution queues and exponential backoff',
        'Safe SSRF IP validation firewall (blocks RFC 1918 & cloud metadata)',
        'Tenant context isolation and verified membership validation',
        'Production Dockerfile and Docker Compose specification with Prometheus and OTel',
        'Automated unit testing suite passing 100% via node:test',
      ],
    },
    {
      num: 2,
      title: 'Phase 2: Identity and Projects',
      status: 'NEXT',
      bullets: [
        'User registration and login with bcrypt/argon2 hashing',
        'JWT access tokens and refresh token rotation with revocation',
        'Strict organization isolation and project membership RBAC',
        'Multi-environment management (dev, staging, production) with encrypted variables',
      ],
    },
    {
      num: 3,
      title: 'Phase 3: API Discovery Engine',
      status: 'PLANNED',
      bullets: [
        'OpenAPI 3.x and Swagger specification import (JSON/YAML)',
        'Path, parameter, schema, and auth requirement extraction',
        'Interactive API Explorer with request builder and live response inspector',
      ],
    },
    {
      num: 4,
      title: 'Phase 4: Functional Testing Engine',
      status: 'PLANNED',
      bullets: [
        'Dynamic test suites and assertion runner (status, JSON path, schema, latency)',
        'Constrained execution sandbox for assertions',
        'Background execution via functional-test-queue and historical analytics',
      ],
    },
    {
      num: 5,
      title: 'Phase 5: Security & IDOR/BOLA Testing Engine',
      status: 'PLANNED',
      bullets: [
        'Dual-identity authorization and resource ownership comparison',
        'Authentication weakness probes (expired tokens, missing auth, privilege escalation)',
        'Evidence-based vulnerability reports with reproduction steps',
      ],
    },
    {
      num: 6,
      title: 'Phase 6: Load Testing & Request Replay',
      status: 'PLANNED',
      bullets: [
        'Controlled k6 worker execution with concurrency limits and traffic ramp-up',
        'P50, P95, P99 latency percentiles and error rate metrics',
        'Request recording with sensitive field redaction and isolated replay engine',
      ],
    },
    {
      num: 7,
      title: 'Phase 7: Observability, Anomalies & Incidents',
      status: 'PLANNED',
      bullets: [
        'Statistical anomaly detection on P95 latency and HTTP 5xx spikes',
        'Incident lifecycle management with root-cause investigation links',
        'OpenTelemetry trace propagation across executions and incidents',
      ],
    },
    {
      num: 8,
      title: 'Phase 8: Production Verification & Benchmarking',
      status: 'PLANNED',
      bullets: [
        'End-to-end integration and concurrency stress test verification',
        'k6 benchmark report measuring actual platform performance',
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
        <h2 className="text-sm font-semibold text-slate-100 mb-1">
          TraceForge 8-Phase Engineering Roadmap
        </h2>
        <p className="text-xs text-slate-400">
          Incremental, verified delivery plan aligned with product requirements and production readiness.
        </p>
      </div>

      <div className="space-y-3">
        {phases.map((phase) => {
          const isCompleted = phase.status === 'COMPLETED';
          const isNext = phase.status === 'NEXT';

          return (
            <div
              key={phase.num}
              className={`p-4 rounded-lg border transition-all ${
                isCompleted
                  ? 'bg-slate-900/90 border-emerald-500/30'
                  : isNext
                  ? 'bg-slate-900/80 border-blue-500/40 shadow-sm'
                  : 'bg-slate-950/60 border-slate-850 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded flex items-center justify-center font-mono text-xs font-bold ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : isNext
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {phase.num}
                  </span>
                  <h3 className="text-xs font-semibold text-slate-200">{phase.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                      isCompleted
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : isNext
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        : 'text-slate-500'
                    }`}
                  >
                    {phase.status}
                  </span>
                </div>
              </div>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3 text-xs text-slate-400 font-mono">
                {phase.bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-slate-600 mt-0.5">•</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
