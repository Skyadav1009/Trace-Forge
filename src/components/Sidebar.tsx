import React from 'react';
import {
  LayoutDashboard,
  FolderGit2,
  Compass,
  CheckCircle2,
  PlaySquare,
  ShieldAlert,
  Zap,
  RotateCcw,
  AlertTriangle,
  Flame,
  Activity,
  Settings,
  Layers,
  MapPin,
} from 'lucide-react';

export type NavTab =
  | 'overview'
  | 'architecture'
  | 'queues'
  | 'projects'
  | 'api-explorer'
  | 'test-suites'
  | 'security'
  | 'load-test'
  | 'replay'
  | 'incidents'
  | 'observability'
  | 'roadmap';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const primaryNav = [
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard, ready: true },
    { id: 'projects', label: 'Projects & Workspaces', icon: FolderGit2, ready: true },
    { id: 'architecture', label: 'Architecture & System', icon: Layers, ready: true },
    { id: 'queues', label: 'Queue & Worker Engine', icon: PlaySquare, ready: true },
    { id: 'roadmap', label: 'Phase Roadmap', icon: MapPin, ready: true },
  ];

  const functionalModules = [
    { id: 'api-explorer', label: 'API Discovery & Explorer', icon: Compass, phase: 'Phase 3' },
    { id: 'test-suites', label: 'Functional Test Suites', icon: CheckCircle2, phase: 'Phase 4' },
    { id: 'security', label: 'IDOR & Security Scanner', icon: ShieldAlert, phase: 'Phase 5' },
    { id: 'load-test', label: 'k6 Load Testing', icon: Zap, phase: 'Phase 6' },
    { id: 'replay', label: 'Request Replay Engine', icon: RotateCcw, phase: 'Phase 6' },
    { id: 'incidents', label: 'Incidents & Anomalies', icon: Flame, phase: 'Phase 7' },
    { id: 'observability', label: 'OTel Distributed Tracing', icon: Activity, phase: 'Phase 7' },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col justify-between shrink-0 select-none">
      <div className="p-3">
        <div className="px-3 py-2 text-[11px] font-mono font-medium text-slate-500 uppercase tracking-wider">
          Foundation &amp; Runtime
        </div>
        <nav className="space-y-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as NavTab)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded transition-colors ${
                  active
                    ? 'bg-blue-600/15 text-blue-400 font-medium border border-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-blue-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400">active</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 px-3 py-2 text-[11px] font-mono font-medium text-slate-500 uppercase tracking-wider">
          Platform Capabilities
        </div>
        <nav className="space-y-1">
          {functionalModules.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id as NavTab)}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded transition-colors ${
                  active
                    ? 'bg-blue-600/15 text-blue-400 font-medium border border-blue-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span>{item.label}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">{item.phase}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-900">
        <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400 font-medium">Phase 1 Delivery</span>
            <span className="text-emerald-400 font-mono text-[11px]">100%</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-full rounded-full" />
          </div>
          <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
            Foundation, Queues, Health Probes &amp; SSRF Gates Active.
          </p>
        </div>
      </div>
    </aside>
  );
};
