import React, { useState, useEffect } from 'react';
import {
  FolderGit2,
  CheckCircle2,
  Plus,
  Search,
  Globe,
  Radio,
  ExternalLink,
  Layers,
  ArrowRight,
  ShieldCheck,
  RotateCw,
  Server,
  Clock,
  Activity,
  Gauge,
  SlidersHorizontal,
} from 'lucide-react';

export interface ProjectListItem {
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
  endpointsCount: number;
  lastTestStatus: 'PASSED' | 'FAILED' | 'NOT_RUN';
  healthStatus: string;
  p95LatencyMs: number;
  createdAt: string;
  lastActivity: string;
  activeEnvironment: 'staging' | 'production' | 'development';
  testCoveragePct: number;
}

interface ProjectListProps {
  activeProjectId: string;
  onSelectProject: (project: ProjectListItem) => void;
  onProjectCreated?: (project: ProjectListItem) => void;
}

export const ProjectList: React.FC<ProjectListProps> = ({
  activeProjectId,
  onSelectProject,
  onProjectCreated,
}) => {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEnvFilter, setSelectedEnvFilter] = useState<'all' | 'production' | 'staging' | 'development'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Form states
  const [newName, setNewName] = useState('');
  const [newBaseUrl, setNewBaseUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEnv, setNewEnv] = useState<'staging' | 'production'>('staging');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/projects', {
        headers: { Accept: 'application/json' },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setProjects(data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch projects list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBaseUrl.trim()) {
      setCreateError('Please provide both a project name and base URL.');
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch('/api/v1/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: newName.trim(),
          baseUrl: newBaseUrl.trim(),
          description: newDesc.trim(),
          activeEnvironment: newEnv,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Unexpected response format.');
      }

      const json = await res.json();
      if (!json.success) {
        throw new Error(json.error?.message || 'Failed to create project.');
      }

      const created: ProjectListItem = json.data;
      setProjects((prev) => [created, ...prev]);
      onSelectProject(created);
      if (onProjectCreated) onProjectCreated(created);

      // Reset form & close
      setNewName('');
      setNewBaseUrl('');
      setNewDesc('');
      setShowCreateModal(false);
    } catch (err: any) {
      setCreateError(err.message || 'Error creating project');
    } finally {
      setCreating(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesEnv =
      selectedEnvFilter === 'all' || p.activeEnvironment === selectedEnvFilter;

    return matchesSearch && matchesEnv;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-100">
              Project Workspaces &amp; Target Environments
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure target environments, monitor test coverage %, and switch active workspace
            context for functional and security test executions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchProjects}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title="Refresh projects"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Sync</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by name, slug or description..."
            className="w-full bg-slate-950 border border-slate-800 rounded pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Environment Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded border border-slate-800 text-xs font-mono">
          <span className="text-[10px] text-slate-500 px-2 uppercase">Env:</span>
          {(['all', 'production', 'staging', 'development'] as const).map((env) => (
            <button
              key={env}
              onClick={() => setSelectedEnvFilter(env)}
              className={`px-2.5 py-1 rounded text-xs transition-colors capitalize ${
                selectedEnvFilter === env
                  ? 'bg-blue-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {env}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs font-mono text-slate-500 animate-pulse">
          Fetching projects from TraceForge Gateway API...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-12 text-center rounded-lg bg-slate-900/40 border border-slate-800/80">
          <FolderGit2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-300 font-medium">No projects matched</p>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search criteria or environment filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProjects.map((project) => {
            const isActive = project.id === activeProjectId;
            const coverage = project.testCoveragePct ?? 0;
            const isProd = project.activeEnvironment === 'production';
            const isStaging = project.activeEnvironment === 'staging';

            return (
              <div
                key={project.id}
                onClick={() => onSelectProject(project)}
                className={`p-4 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-slate-900 border-blue-500 shadow-md shadow-blue-950/40 ring-1 ring-blue-500/30'
                    : 'bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
                }`}
              >
                <div>
                  {/* Card Header: Title, slug, Active Indicator */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                        {project.name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 mt-0.5">
                        <span className="text-blue-400">{project.slug}</span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-500">ID: {project.id}</span>
                      </div>
                    </div>

                    {isActive ? (
                      <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>ACTIVE CONTEXT</span>
                      </span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(project);
                        }}
                        className="text-[11px] font-mono text-slate-400 hover:text-blue-400 px-2 py-0.5 rounded hover:bg-slate-800 transition-colors"
                      >
                        Set Active &rarr;
                      </button>
                    )}
                  </div>

                  {/* Description */}
                  {project.description && (
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-3">
                      {project.description}
                    </p>
                  )}

                  {/* Base URL */}
                  <div className="p-2 rounded bg-slate-950/80 border border-slate-900 flex items-center justify-between text-xs font-mono text-slate-300 mb-3">
                    <div className="flex items-center gap-1.5 truncate">
                      <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate text-slate-400">{project.baseUrl}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0">v1 Spec</span>
                  </div>

                  {/* Enhanced Metadata Section: Environment, Last Activity & Coverage */}
                  <div className="p-2.5 rounded bg-slate-950/60 border border-slate-850 space-y-2 mb-3 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      {/* Environment Display (Unboxed zero-pill styling) */}
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[11px]">ENV:</span>
                        <span className="flex items-center gap-1 font-medium capitalize text-slate-200">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isProd
                                ? 'bg-emerald-400'
                                : isStaging
                                ? 'bg-cyan-400'
                                : 'bg-amber-400'
                            }`}
                          />
                          <span>{project.activeEnvironment || 'staging'}</span>
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-400 text-[11px]">
                          {project.environments?.length ?? 3} Configured
                        </span>
                      </div>

                      {/* Last Activity Display */}
                      <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>Active {project.lastActivity || 'recently'}</span>
                      </div>
                    </div>

                    {/* Test Coverage % Metric & Visual Depth Bar */}
                    <div className="space-y-1 pt-1 border-t border-slate-900">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 flex items-center gap-1">
                          <Gauge className="w-3 h-3 text-blue-400" />
                          <span>Test Coverage</span>
                        </span>
                        <span
                          className={`font-semibold ${
                            coverage >= 80
                              ? 'text-emerald-400'
                              : coverage >= 50
                              ? 'text-amber-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {coverage}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800/80">
                        <div
                          className={`h-full transition-all duration-300 ${
                            coverage >= 80
                              ? 'bg-emerald-500'
                              : coverage >= 50
                              ? 'bg-amber-500'
                              : 'bg-slate-700'
                          }`}
                          style={{ width: `${Math.max(5, coverage)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Metadata & Stats */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-300 font-medium">
                      {project.endpointsCount} Endpoints
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-500">
                      Last Run: {project.lastTestStatus}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[11px] text-slate-300">
                      P95: {project.p95LatencyMs}ms
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-lg bg-slate-900 border border-slate-800 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-100">Create New Project</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-4 space-y-4">
              {createError && (
                <div className="p-2.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Project Name <span className="text-blue-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Customer Ledger API"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Target Environment <span className="text-blue-400">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewEnv('staging')}
                    className={`py-1.5 px-3 rounded text-xs font-mono border transition-colors ${
                      newEnv === 'staging'
                        ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    Staging Environment
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewEnv('production')}
                    className={`py-1.5 px-3 rounded text-xs font-mono border transition-colors ${
                      newEnv === 'production'
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    Production Target
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  API Base URL <span className="text-blue-400">*</span>
                </label>
                <input
                  type="url"
                  required
                  value={newBaseUrl}
                  onChange={(e) => setNewBaseUrl(e.target.value)}
                  placeholder="https://api.example.com/v1"
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Target URL will be verified by TraceForge SSRF firewall guardrails.
                </p>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 mb-1">
                  Description <span className="text-slate-500">(Optional)</span>
                </label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Service purpose, target endpoints, and security posture..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 rounded text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-1.5 rounded text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 transition-colors"
                >
                  {creating ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
