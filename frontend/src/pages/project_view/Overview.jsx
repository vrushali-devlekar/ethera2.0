import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "../../hooks/useSidebar";
import Sidebar from "../../components/layout/Sidebar";
import Dock from "../../components/layout/Dock";
import PageWrapper from "../../components/layout/PageWrapper";
import TopNav from "../../components/layout/TopNav";
import { PageShell, PageHeader, Card, EmptyState, AlertBanner } from "../../components/layout/PageLayout";
import {
  Search,
  Plus,
  Globe,
  GitBranch,
  Terminal,
  Layers,
  Settings,
  Clock,
  Rocket,
  RefreshCw,
  Lock,
  ArrowUpRight,
} from "lucide-react";
import {
  getProjects,
  getUserRepos,
  createProject,
  triggerDeployment,
  githubAuthUrl,
} from "../../api/api";
import GlassButton from "../../components/ui/GlassButton";
import StatusBadge from "../../components/ui/StatusBadge";
import { motion } from "framer-motion";

export default function Overview() {
  const { isCollapsed, toggleSidebar, navMode, toggleNavMode } = useSidebar();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [reposError, setReposError] = useState("");
  const [deployingRepoId, setDeployingRepoId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setLoadingRepos(true);
    setReposError("");

    try {
      const { data } = await getProjects();
      setProjects(Array.isArray(data?.data) ? data.data : []);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }

    try {
      const { data } = await getUserRepos();
      setRepos(Array.isArray(data?.repos) ? data.repos : []);
    } catch (err) {
      setRepos([]);
      setReposError(
        err.response?.data?.message ||
          "Unable to fetch GitHub repositories. Sign in with GitHub to connect your account."
      );
    } finally {
      setLoadingRepos(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadWorkspace();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadWorkspace]);

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.repoUrl?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [projects, searchQuery]
  );

  const filteredRepos = useMemo(
    () =>
      repos.filter(
        (r) =>
          r.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.fullName?.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [repos, searchQuery]
  );

  const existingByRepoUrl = useMemo(() => {
    const map = new Map();
    for (const p of projects) {
      if (p.repoUrl) map.set(p.repoUrl.toLowerCase().trim(), p);
    }
    return map;
  }, [projects]);

  const handleImportAndDeploy = async (repo) => {
    const existing = existingByRepoUrl.get(String(repo.url || "").toLowerCase().trim());
    if (existing) {
      navigate(`/deploy?projectId=${existing._id || existing.id}`);
      return;
    }

    setDeployingRepoId(repo.id);
    setReposError("");
    try {
      const createRes = await createProject({
        name: repo.name,
        repoName: repo.fullName,
        repoUrl: repo.url,
        branch: repo.defaultBranch || "main",
        framework: "other",
      });
      const created = createRes.data?.data;
      const projectId = created?._id || created?.id;
      if (!projectId) {
        throw new Error("Project creation failed");
      }

      const deployRes = await triggerDeployment(projectId);
      const deploymentId = deployRes.data?.deploymentId;
      if (deploymentId) {
        navigate(`/deploy/logs/${deploymentId}?projectId=${projectId}`);
      } else {
        navigate(`/deploy?projectId=${projectId}`);
      }
    } catch (err) {
      setReposError(
        err.response?.data?.message || err.message || "Failed to import and deploy repository"
      );
    } finally {
      setDeployingRepoId(null);
    }
  };

  return (
    <div className="flex h-screen bg-[#111113] text-white font-studio overflow-hidden">
      <Sidebar
        isCollapsed={isCollapsed}
        toggleSidebar={toggleSidebar}
        navMode={navMode}
        toggleNavMode={toggleNavMode}
      />
      <Dock navMode={navMode} toggleNavMode={toggleNavMode} />
      <PageWrapper navMode={navMode} isCollapsed={isCollapsed}>
        <TopNav />
        <PageShell>
          <PageHeader title="Applications" subtitle="Manage projects and deploy directly from your GitHub repositories">
            <GlassButton variant="secondary" onClick={loadWorkspace} className="gap-2">
              <RefreshCw size={13} className={loadingRepos ? "animate-spin" : ""} /> Sync GitHub
            </GlassButton>
            <GlassButton variant="primary" onClick={() => navigate("/projects/new")}>
              <Plus size={14} /> New Project
            </GlassButton>
          </PageHeader>

          {/* Search + count row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="relative">
              <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                placeholder="Search projects & GitHub repos…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-9 pr-4 text-[13px] w-72 bg-[#141416] border border-white/[0.08] rounded-full text-white placeholder:text-[#52525b] focus:outline-none focus:border-[#CFA5F5]/60 transition-colors"
              />
            </div>
            <p className="text-[12px] text-[#A1A1AA]">
              {loading ? "Loading…" : `${filtered.length} deployed · ${filteredRepos.length} GitHub repos`}
            </p>
          </div>

          {/* 1. DEPLOYED PROJECTS */}
          <div className="mb-10">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A1A1AA] mb-4">
              /DEPLOYED APPLICATIONS
            </h2>

            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-48 bg-[#141416] rounded-2xl animate-pulse" />
                ))}
              </div>
            )}

            {!loading && filtered.length === 0 && (
              <Card>
                <EmptyState
                  icon={searchQuery ? Globe : Rocket}
                  title={searchQuery ? "No matching projects" : "No deployed projects yet"}
                  subtitle={
                    searchQuery
                      ? "Try a different search term"
                      : "Pick any GitHub repository below to import and deploy it in one click."
                  }
                />
              </Card>
            )}

            {!loading && filtered.length > 0 && (
              <motion.div
                initial="hidden"
                animate="show"
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
              >
                {filtered.map((project) => (
                  <motion.div
                    key={project._id || project.id}
                    variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                  >
                    <Card
                      className="group flex flex-col h-full rounded-2xl"
                      onClick={() => navigate(`/deploy?projectId=${project._id || project.id}`)}
                    >
                      <div className="p-5 flex-1">
                        <div className="flex items-start justify-between gap-3 mb-5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-white/[0.04] flex items-center justify-center shrink-0">
                              <Globe size={14} className="text-[#CFA5F5]" />
                            </div>
                            <p className="text-[14px] font-bold text-white truncate group-hover:text-[#CFA5F5] transition-colors">
                              {project.name}
                            </p>
                          </div>
                          <StatusBadge status={project.lastDeploymentStatus || project.status || "RUNNING"} />
                        </div>

                        <div className="space-y-2 ml-[48px]">
                          <div className="flex items-center gap-2">
                            <GitBranch size={11} className="text-[#52525b] shrink-0" />
                            <span className="text-[11.5px] text-[#A1A1AA]">{project.branch || "main"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock size={11} className="text-[#52525b] shrink-0" />
                            <span className="text-[11.5px] text-[#71717A]">
                              {new Date(project.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex border-t border-white/[0.06]" onClick={(e) => e.stopPropagation()}>
                        {[
                          { icon: Terminal, label: "Logs", fn: () => navigate(`/deploy?projectId=${project._id || project.id}`) },
                          { icon: Layers, label: "Deploys", fn: () => navigate(`/deploy?projectId=${project._id || project.id}`) },
                          { icon: Settings, label: "Settings", fn: () => navigate(`/settings?projectId=${project._id || project.id}`) },
                        ].map(({ icon: Icon, label, fn }, i) => (
                          <button
                            key={i}
                            onClick={fn}
                            className="flex-1 flex flex-col items-center justify-center gap-1.5 py-3.5 text-[#71717A] hover:text-white hover:bg-white/[0.04] transition-colors"
                          >
                            <Icon size={13} strokeWidth={1.75} />
                            <span className="text-[9.5px] font-semibold uppercase tracking-[0.06em]">{label}</span>
                          </button>
                        ))}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

          {/* 2. GITHUB REPOSITORIES FROM USER ACCOUNT */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#CFA5F5]">
                /YOUR GITHUB REPOSITORIES
              </h2>
              <span className="text-[11px] text-[#71717A]">Click Import &amp; Deploy to launch</span>
            </div>

            {reposError && (
              <AlertBanner type="warning">
                <span className="flex-1">{reposError}</span>
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = githubAuthUrl;
                  }}
                  className="px-3 py-1 rounded-full bg-[#CFA5F5] text-[#121214] text-[11px] font-semibold shrink-0"
                >
                  Reconnect GitHub
                </button>
              </AlertBanner>
            )}

            {loadingRepos && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-36 bg-[#141416] rounded-2xl animate-pulse" />
                ))}
              </div>
            )}

            {!loadingRepos && filteredRepos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRepos.map((repo) => {
                  const alreadyImported = existingByRepoUrl.get(
                    String(repo.url || "").toLowerCase().trim()
                  );
                  const isDeploying = deployingRepoId === repo.id;

                  return (
                    <div
                      key={repo.id}
                      className="bg-[#141416] hover:bg-[#19191D] rounded-2xl p-5 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-[14px] font-semibold text-white truncate">
                            {repo.name}
                          </p>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1B1B1E] text-[10px] text-[#A1A1AA] shrink-0">
                            {repo.isPrivate && <Lock size={9} />}
                            {repo.isPrivate ? "Private" : "Public"}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#71717A] truncate mb-3">
                          {repo.fullName}
                        </p>
                        <div className="flex items-center gap-3 text-[11px] text-[#A1A1AA]">
                          <span className="inline-flex items-center gap-1">
                            <GitBranch size={11} />
                            {repo.defaultBranch || "main"}
                          </span>
                          {repo.language && <span>· {repo.language}</span>}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[#71717A] hover:text-white inline-flex items-center gap-1"
                        >
                          GitHub <ArrowUpRight size={11} />
                        </a>
                        <button
                          type="button"
                          disabled={isDeploying}
                          onClick={() => handleImportAndDeploy(repo)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#CFA5F5] hover:bg-[#c08ef0] text-[#121214] text-[11px] font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                        >
                          <Rocket size={11} />
                          <span>
                            {isDeploying
                              ? "Deploying…"
                              : alreadyImported
                              ? "Open / Deploy"
                              : "Import & Deploy"}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </PageShell>
      </PageWrapper>
    </div>
  );
}
