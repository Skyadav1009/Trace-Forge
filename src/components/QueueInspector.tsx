import React, { useState, useEffect } from 'react';
import { Play, RotateCw, CheckCircle, Clock, AlertTriangle, Layers, Cpu } from 'lucide-react';
import { QueueName, TraceForgeJob } from '../shared/types/index.ts';

interface QueueStatsResponse {
  queues: Record<QueueName, Record<string, number>>;
  totalJobs: number;
  activeJobs: number;
  registeredWorkers: number;
}

export const QueueInspector: React.FC = () => {
  const [stats, setStats] = useState<QueueStatsResponse | null>(null);
  const [dispatchedJobs, setDispatchedJobs] = useState<TraceForgeJob[]>([]);
  const [isDispatching, setIsDispatching] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState<QueueName>('functional-test-queue');

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/v1/queues/status', {
        headers: { Accept: 'application/json' },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const data = await res.json();
      if (data && data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.warn('Queue stats sync pending:', err);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  // Poll active jobs for progress
  useEffect(() => {
    if (dispatchedJobs.length === 0) return;

    const interval = setInterval(async () => {
      const updated = await Promise.all(
        dispatchedJobs.map(async (job) => {
          if (job.status === 'COMPLETED' || job.status === 'FAILED') return job;
          try {
            const res = await fetch(`/api/v1/queues/jobs/${job.id}`, {
              headers: { Accept: 'application/json' },
            });
            const contentType = res.headers.get('content-type') || '';
            if (!contentType.includes('application/json')) return job;
            const data = await res.json();
            return data.success ? data.data : job;
          } catch {
            return job;
          }
        })
      );
      setDispatchedJobs(updated);
    }, 500);

    return () => clearInterval(interval);
  }, [dispatchedJobs]);

  const handleDispatch = async (queueType: QueueName) => {
    setIsDispatching(true);
    try {
      let jobType = 'execute-suite';
      let payload: Record<string, unknown> = { suiteId: 'suite-payments-auth' };

      if (queueType === 'security-test-queue') {
        jobType = 'scan-idor';
        payload = { scanId: 'scan-idor-01', targetEndpoint: '/merchants/{id}/balance' };
      } else if (queueType === 'load-test-queue') {
        jobType = 'k6-load-run';
        payload = { testId: 'load-peak-400rps', vus: 50, duration: '30s' };
      }

      const res = await fetch('/api/v1/queues/dispatch-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queue: queueType,
          type: jobType,
          data: payload,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setDispatchedJobs((prev) => [data.data, ...prev.slice(0, 9)]);
        await fetchStats();
      }
    } catch (err) {
      console.error('Failed to dispatch test job:', err);
    } finally {
      setIsDispatching(false);
    }
  };

  const queueNames: QueueName[] = [
    'functional-test-queue',
    'security-test-queue',
    'load-test-queue',
    'replay-queue',
    'analytics-queue',
    'notification-queue',
  ];

  return (
    <div className="space-y-6">
      {/* Header & Dispatch Bar */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Distributed BullMQ &amp; Worker Execution Engine
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Test jobs are enqueued into dedicated execution queues, prioritized, and executed
            by decoupled background workers with progress telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDispatch('functional-test-queue')}
            disabled={isDispatching}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Dispatch Functional Test</span>
          </button>

          <button
            onClick={() => handleDispatch('security-test-queue')}
            disabled={isDispatching}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 text-amber-400" />
            <span>Dispatch IDOR Scan</span>
          </button>
        </div>
      </div>

      {/* Grid of 6 Queues */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {queueNames.map((name) => {
          const queueData = stats?.queues[name];
          const waiting = queueData?.WAITING ?? 0;
          const active = queueData?.ACTIVE ?? 0;
          const completed = queueData?.COMPLETED ?? 0;
          const failed = queueData?.FAILED ?? 0;

          return (
            <div
              key={name}
              className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-300 mb-2">
                  <span className="font-semibold text-slate-200 truncate">{name}</span>
                  <span className="text-[10px] text-emerald-400">ready</span>
                </div>
                <div className="grid grid-cols-4 gap-1 text-center font-mono py-2 bg-slate-950/60 rounded border border-slate-900">
                  <div>
                    <div className="text-[10px] text-slate-500">WAIT</div>
                    <div className="text-xs text-slate-300 font-bold">{waiting}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-blue-400">RUN</div>
                    <div className="text-xs text-blue-300 font-bold">{active}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-emerald-400">DONE</div>
                    <div className="text-xs text-emerald-300 font-bold">{completed}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-rose-400">ERR</div>
                    <div className="text-xs text-rose-300 font-bold">{failed}</div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>Concurrency: 10</span>
                <button
                  onClick={() => handleDispatch(name)}
                  className="text-blue-400 hover:text-blue-300 font-medium"
                >
                  Enqueue Test &rarr;
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dispatched Jobs Execution Stream */}
      <div className="rounded-lg bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Execution Job Stream (Real-Time Worker Telemetry)
            </span>
            <span className="text-xs font-mono text-slate-400">
              · {dispatchedJobs.length} dispatched
            </span>
          </div>
          <button
            onClick={fetchStats}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
          >
            <RotateCw className="w-3 h-3" />
            <span>Refresh</span>
          </button>
        </div>

        {dispatchedJobs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 font-mono">
            No test jobs dispatched yet. Click "Dispatch Functional Test" or "Dispatch IDOR Scan" above
            to watch background worker execution and progress reporting.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {dispatchedJobs.map((job) => (
              <div key={job.id} className="p-3 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      job.status === 'COMPLETED'
                        ? 'bg-emerald-400'
                        : job.status === 'ACTIVE'
                        ? 'bg-blue-400 animate-pulse'
                        : 'bg-amber-400'
                    }`}
                  />
                  <div>
                    <div className="text-slate-200 font-medium flex items-center gap-2">
                      <span>{job.type}</span>
                      <span className="text-[10px] text-slate-500">[{job.queue}]</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      ID: {job.id} · Priority: {job.priority} · Retries: {job.retryCount}/{job.maxRetries}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {/* Progress Bar */}
                  <div className="w-28 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-300 ${
                        job.status === 'COMPLETED'
                          ? 'bg-emerald-500'
                          : job.status === 'ACTIVE'
                          ? 'bg-blue-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${job.progress}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-slate-300">{job.progress}%</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] ${
                      job.status === 'COMPLETED'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : job.status === 'ACTIVE'
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
