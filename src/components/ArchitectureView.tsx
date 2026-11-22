import React from 'react';
import { Layers, Database, Shield, Cpu, RefreshCw, Server, CheckCircle2 } from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 mb-1">
          <Layers className="w-4 h-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-100">
            TraceForge Modular Backend Architecture &amp; System Boundaries
          </h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Built as a unified modular Express gateway with cleanly decoupled background workers,
          multi-tenant MongoDB collections, Redis BullMQ queues, SSRF firewall guardrails, and
          OpenTelemetry tracing.
        </p>
      </div>

      {/* Mermaid Architecture Flow Card */}
      <div className="p-5 rounded-lg bg-slate-900/90 border border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
          <span>End-to-End System Topography</span>
          <span className="text-slate-500 font-mono text-[10px]">(Phase 1 Foundation)</span>
        </h3>

        <div className="p-4 rounded bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 space-y-4">
          <div className="text-blue-400 font-semibold">[React 19 SPA Frontend] (Port 3000)</div>
          <div className="pl-4 border-l border-slate-800 space-y-2">
            <div className="text-slate-400">│ └──&gt; REST APIs &amp; Socket.IO Gateway</div>
            <div className="text-emerald-400 font-semibold">[Express API Gateway &amp; Middleware]</div>
            <div className="pl-4 border-l border-slate-800 space-y-1 text-slate-400">
              <div>├── Tenant Isolation Middleware (Verified Org Context)</div>
              <div>├── SSRF Guardrail (IP / Cloud Metadata Validation)</div>
              <div>├── OpenTelemetry Trace / Correlation ID Injection</div>
              <div>└── Zod Request Validation</div>
            </div>
            <div className="text-purple-400 font-semibold">[Distributed Redis / BullMQ &amp; MongoDB Store]</div>
            <div className="pl-4 border-l border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-400">
              <div>
                <span className="text-amber-400">MongoDB Collections:</span>
                <ul className="list-disc pl-4 text-[11px] text-slate-500 mt-1 space-y-0.5">
                  <li>organizations &amp; users</li>
                  <li>projects &amp; environments</li>
                  <li>api_specifications &amp; endpoints</li>
                  <li>test_suites &amp; executions</li>
                  <li>security_scans &amp; findings</li>
                  <li>load_tests &amp; incidents</li>
                </ul>
              </div>
              <div>
                <span className="text-cyan-400">BullMQ Queues:</span>
                <ul className="list-disc pl-4 text-[11px] text-slate-500 mt-1 space-y-0.5">
                  <li>functional-test-queue</li>
                  <li>security-test-queue</li>
                  <li>load-test-queue (k6 runner)</li>
                  <li>replay-queue (diff engine)</li>
                  <li>analytics-queue</li>
                  <li>notification-queue</li>
                </ul>
              </div>
            </div>
            <div className="text-orange-400 font-semibold">[Independent Execution Workers]</div>
            <div className="pl-4 border-l border-slate-800 text-[11px] text-slate-400">
              Separate worker processes with CPU/Memory limits, idempotency deduplication,
              and exponential backoff retry cycles.
            </div>
          </div>
        </div>
      </div>

      {/* Module Responsibility Matrix */}
      <div className="rounded-lg bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="p-3.5 border-b border-slate-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Module Responsibility Matrix
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Module</th>
                <th className="p-3">Primary Responsibility</th>
                <th className="p-3">Key Technology</th>
                <th className="p-3">Security &amp; Isolation Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              <tr>
                <td className="p-3 font-semibold text-blue-400">Identity &amp; Tenant</td>
                <td className="p-3">User auth, refresh rotation, org boundaries</td>
                <td className="p-3 text-slate-400">JWT, Argon2, Mongoose</td>
                <td className="p-3 text-emerald-400">Zero-trust header context, Org isolation</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-purple-400">Queue Orchestrator</td>
                <td className="p-3">Background job dispatch, retries, backoff</td>
                <td className="p-3 text-slate-400">BullMQ, Redis 7.2</td>
                <td className="p-3 text-emerald-400">Idempotency keys, duplicate prevention</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-amber-400">SSRF Guardrail</td>
                <td className="p-3">Target validation, link-local blocking</td>
                <td className="p-3 text-slate-400">DNS &amp; CIDR matcher</td>
                <td className="p-3 text-emerald-400">RFC 1918 &amp; 169.254.169.254 drop</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-rose-400">Security / IDOR Engine</td>
                <td className="p-3">Ownership assertion vs status code check</td>
                <td className="p-3 text-slate-400">Dual-context runner</td>
                <td className="p-3 text-emerald-400">Explicit target allowlisting only</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-cyan-400">Observability</td>
                <td className="p-3">Distributed tracing &amp; metric scraping</td>
                <td className="p-3 text-slate-400">OpenTelemetry, Prometheus</td>
                <td className="p-3 text-emerald-400">Sanitized spans, redacted tokens</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
