import { Shield, Activity, Terminal, Server, FolderGit2, ChevronDown } from 'lucide-react';
import { HealthStatus } from '../shared/types/index.ts';
import { ProjectListItem } from './ProjectList.tsx';

interface HeaderProps {
  health: HealthStatus | null;
  activeOrg: string;
  activeProject?: ProjectListItem | null;
  onOpenProjectSwitcher?: () => void;
  onRefreshHealth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  health,
  activeOrg,
  activeProject,
  onOpenProjectSwitcher,
  onRefreshHealth,
}) => {
  const isHealthy = health?.status === 'healthy';

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-950 px-5 flex items-center justify-between select-none">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Shield className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm tracking-wide text-slate-100 flex items-center gap-2">
              TRACEFORGE
              <span className="text-[10px] font-mono text-blue-400 font-normal">v1.0-phase1</span>
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              API Reliability &amp; Security Engineering
            </span>
          </div>
        </div>

        <div className="h-4 w-px bg-slate-800 mx-2" />

        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="text-slate-500">Org:</span>
          <span className="font-medium text-slate-200">{activeOrg}</span>
          <span className="text-slate-600">/</span>
          
          {/* Active Project Selector Button */}
          {activeProject ? (
            <button
              onClick={onOpenProjectSwitcher}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 hover:border-blue-500/50 text-slate-200 font-mono text-xs transition-colors"
              title="Click to switch active project workspace"
            >
              <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-semibold text-blue-300">{activeProject.name}</span>
              <span className="text-slate-500">({activeProject.slug})</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          ) : (
            <span className="text-slate-500">No project selected</span>
          )}

          <span className="text-slate-600">/</span>
          <span className="text-slate-500">Env:</span>
          <span className="font-mono text-emerald-400">production-isolated</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Real Backend Health Indicator */}
        <button
          onClick={onRefreshHealth}
          className="flex items-center gap-2 text-xs font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 transition-colors"
          title="Click to probe backend health endpoint"
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isHealthy ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span>API: {isHealthy ? 'ONLINE' : 'DEGRADED'}</span>
          <span className="text-slate-500">·</span>
          <span>{health?.services.api.latencyMs ?? '--'}ms</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Server className="w-3.5 h-3.5 text-slate-500" />
          <span className="font-mono">{health?.services.database.mode ?? 'embedded'}-db</span>
          <span className="text-slate-600">·</span>
          <Activity className="w-3.5 h-3.5 text-slate-500" />
          <span className="font-mono">{health?.services.queue.mode ?? 'embedded'}-queue</span>
        </div>
      </div>
    </header>
  );
};
