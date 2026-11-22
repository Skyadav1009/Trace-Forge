import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { Sidebar, NavTab } from './components/Sidebar.tsx';
import { SystemHealthPanel } from './components/SystemHealthPanel.tsx';
import { QueueInspector } from './components/QueueInspector.tsx';
import { ArchitectureView } from './components/ArchitectureView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';
import { ProjectList, ProjectListItem } from './components/ProjectList.tsx';
import { HealthStatus } from './shared/types/index.ts';
import { Shield, Play, Layers, Compass, Zap, Flame, CheckCircle2, ArrowRight, FolderGit2, Globe } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>('overview');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [activeOrg, setActiveOrg] = useState('Acme Payments Corp');
  const [activeProject, setActiveProject] = useState<ProjectListItem | null>(null);

  const fetchHealth = async () => {
    setLoadingHealth(true);
    try {
      const res = await fetch('/api/v1/health', {
        headers: { Accept: 'application/json' },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // If server is warming up or returning HTML proxy fallback, skip JSON parse
        return;
      }
      const data = await res.json();
      if (data && data.success && data.data) {
        setHealth(data.data);
      }
    } catch (err) {
      console.warn('TraceForge health check pending:', err);
    } finally {
      setLoadingHealth(false);
    }
  };

  // Initial load of projects to set active project context
  useEffect(() => {
    const initProjects = async () => {
      try {
        const res = await fetch('/api/v1/projects', {
          headers: { Accept: 'application/json' },
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return;
        const data = await res.json();
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          setActiveProject(data.data[0]);
        }
      } catch (err) {
        console.warn('Project initialization pending:', err);
      }
    };

    initProjects();
    fetchHealth();
    const interval = setInterval(fetchHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        health={health}
        activeOrg={activeOrg}
        activeProject={activeProject}
        onOpenProjectSwitcher={() => setCurrentTab('projects')}
        onRefreshHealth={fetchHealth}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar currentTab={currentTab} onSelectTab={setCurrentTab} />

        <main className="flex-1 overflow-y-auto p-6 bg-slate-950/50">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Tab 1: Overview */}
            {currentTab === 'overview' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-lg font-bold text-slate-100 tracking-tight">
                      Platform Overview &amp; Infrastructure Telemetry
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Live system state, queue throughput, and core service health probes.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentTab('projects')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    >
                      <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
                      <span>Projects Workspace</span>
                    </button>
                    <button
                      onClick={() => setCurrentTab('queues')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Queue Inspector</span>
                    </button>
                    <button
                      onClick={() => setCurrentTab('architecture')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Architecture Plan</span>
                    </button>
                  </div>
                </div>

                {/* Active Project Context Banner */}
                {activeProject && (
                  <div className="p-3.5 rounded-lg bg-blue-950/20 border border-blue-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                        <FolderGit2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono uppercase tracking-wider text-blue-400 font-medium">
                            Active Project Context:
                          </span>
                          <span className="text-xs font-bold text-slate-100">
                            {activeProject.name}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            ({activeProject.slug})
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400 mt-0.5">
                          <span>{activeProject.baseUrl}</span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-300 capitalize">
                            Env: {activeProject.activeEnvironment || 'staging'}
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-emerald-400">
                            {activeProject.testCoveragePct ?? 0}% Coverage
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-400">
                            Active {activeProject.lastActivity || 'recently'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setCurrentTab('projects')}
                      className="px-3 py-1 rounded text-xs font-mono font-medium text-blue-300 hover:text-white bg-blue-900/40 hover:bg-blue-800/50 border border-blue-500/30 transition-colors"
                    >
                      Switch Project &rarr;
                    </button>
                  </div>
                )}

                <SystemHealthPanel
                  health={health}
                  loading={loadingHealth}
                  onRefresh={fetchHealth}
                />

                <QueueInspector />
              </div>
            )}

            {/* Tab 2: Projects List */}
            {currentTab === 'projects' && (
              <ProjectList
                activeProjectId={activeProject?.id || ''}
                onSelectProject={(p) => setActiveProject(p)}
                onProjectCreated={(p) => setActiveProject(p)}
              />
            )}

            {/* Tab 3: Architecture */}
            {currentTab === 'architecture' && <ArchitectureView />}

            {/* Tab 4: Queue Inspector */}
            {currentTab === 'queues' && <QueueInspector />}

            {/* Tab 5: Roadmap */}
            {currentTab === 'roadmap' && <RoadmapView />}

            {/* Placeholders for upcoming phases */}
            {['api-explorer', 'test-suites', 'security', 'load-test', 'replay', 'incidents', 'observability'].includes(currentTab) && (
              <div className="p-8 rounded-lg bg-slate-900 border border-slate-800 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-200">
                    Module Scheduled for Implementation
                  </h2>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                    This module is architected in Phase 1 and will be built in its dedicated phase
                    as per the strict 8-phase execution plan.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setCurrentTab('roadmap')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                  >
                    <span>View Phase Roadmap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
