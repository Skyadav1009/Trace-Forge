import React from 'react';
import { HealthStatus } from '../shared/types/index.ts';
import { CheckCircle2, AlertCircle, Clock, Cpu, HardDrive, ShieldCheck, Database, Layers } from 'lucide-react';

interface Props {
  health: HealthStatus | null;
  loading: boolean;
  onRefresh: () => void;
}

export const SystemHealthPanel: React.FC<Props> = ({ health, loading, onRefresh }) => {
  if (loading && !health) {
    return (
      <div className="p-8 text-center text-slate-500 font-mono text-sm animate-pulse">
        Connecting to TraceForge API gateway...
      </div>
    );
  }

  const isHealthy = health?.status === 'healthy';

  return (
    <div className="space-y-6">
      {/* Top Banner Status */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded flex items-center justify-center ${
              isHealthy
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            }`}
          >
            {isHealthy ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-100">
                Core Engine Status: {isHealthy ? 'HEALTHY & OPERATIONAL' : 'DEGRADED'}
              </h2>
              <span className="text-xs font-mono text-slate-400">
                · Uptime: {health?.uptimeSeconds ?? 0}s
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Unified Express Gateway mounted on Port 3000 with real-time health probe endpoints.
            </p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          className="px-3 py-1.5 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
        >
          Run Health Probe
        </button>
      </div>

      {/* Grid of Microservice / Subsystem Health */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Service 1: API Gateway */}
        <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono uppercase tracking-wider">API Gateway</span>
            <Layers className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-bold text-slate-100 font-mono">
            {health?.services.api.latencyMs ?? 1.2} ms
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Port 3000 · Express &amp; Vite</span>
          </div>
        </div>

        {/* Service 2: Database Layer */}
        <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono uppercase tracking-wider">Database Storage</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-slate-100 font-mono capitalize">
            {health?.services.database.mode ?? 'embedded'}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Latency: {health?.services.database.latencyMs ?? 0.4}ms · Mongoose/Store</span>
          </div>
        </div>

        {/* Service 3: Queue & Workers */}
        <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono uppercase tracking-wider">BullMQ / Redis</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold text-slate-100 font-mono">
            {health?.services.workers.registeredWorkers ?? 3} Active
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Workers: Functional, IDOR, Load</span>
          </div>
        </div>

        {/* Service 4: Memory & Runtime */}
        <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-mono uppercase tracking-wider">Node Memory RSS</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-slate-100 font-mono">
            {health?.system.memoryUsageMB ?? 45.2} MB
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
            <span className="text-slate-500 font-mono">Runtime: {health?.system.nodeVersion}</span>
          </div>
        </div>
      </div>

      {/* Security Firewall & SSRF Guardrail Status Card */}
      <div className="p-5 rounded-lg bg-slate-900/90 border border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Safe Execution Firewall &amp; SSRF Guardrails
            </h3>
          </div>
          <span className="text-xs font-mono text-emerald-400">ENFORCED</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          TraceForge actively verifies all execution targets. Private IP ranges (RFC 1918),
          loopback addresses, cloud metadata endpoints (169.254.169.254), and unsupported protocol
          schemes are automatically intercepted and rejected prior to socket connection.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
            <div className="text-[10px] text-slate-500 mb-1">BLOCKED RANGES</div>
            <div>127.0.0.0/8 · 10.0.0.0/8</div>
            <div>172.16.0.0/12 · 192.168.0.0/16</div>
          </div>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
            <div className="text-[10px] text-slate-500 mb-1">CLOUD METADATA PROBE</div>
            <div className="text-emerald-400">169.254.169.254 BLOCKED</div>
            <div className="text-slate-400">metadata.google.internal BLOCKED</div>
          </div>
          <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
            <div className="text-[10px] text-slate-500 mb-1">IDOR VALIDATION LOGIC</div>
            <div className="text-blue-400">Resource Ownership Assertion</div>
            <div className="text-slate-400">Tenant Context Derived</div>
          </div>
        </div>
      </div>
    </div>
  );
};
