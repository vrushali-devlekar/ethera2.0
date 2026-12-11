import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "../../hooks/useSidebar";
import Sidebar from "../../components/layout/Sidebar";
import Dock from "../../components/layout/Dock";
import PageWrapper from "../../components/layout/PageWrapper";
import TopNav from "../../components/layout/TopNav";
import GlassButton from "../../components/ui/GlassButton";
import { motion } from "framer-motion";
import {
  Rocket, Folder, Terminal, History,
  Settings, ArrowUpRight, ArrowDownRight, ArrowRight,
  Clock, Plus, GitBranch, Activity, TrendingUp,
  Shield
} from "lucide-react";
import {
  getProjects,
  getWorkspaceOverview
} from "../../api/api";

/* ── Status dot ── */
const StatusDot = ({ status }) => {
  const colors = { RUNNING: "bg-[#22c55e]", FAILED: "bg-[#ef4444]", BUILDING: "bg-[#eab308]" };
  return <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${colors[status] || "bg-[#52525b]"}`} />;
};

/* ── Status badge ── */
const StatusBadge = ({ status }) => {
  const map = {
    RUNNING: { cls: "bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/20", label: "Running" },
    FAILED: { cls: "bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20", label: "Failed" },
    BUILDING: { cls: "bg-[#eab308]/10 text-[#eab308] border-[#eab308]/20", label: "Building" },
    SUCCESS: { cls: "bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/20", label: "Ready" },
  };
  const cfg = map[status] || { cls: "bg-white/5 text-[#71717a] border-white/10", label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${cfg.cls}`}>
      <StatusDot status={status} />
      {cfg.label}
    </span>
  );
};

/* ── Micro sparkline ── */
const Spark = ({ data, color = "#22c55e" }) => {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const W = 56, H = 24;
  const pts = data.map((v, i) =>
    `${(i / (data.length - 1)) * W},${H - ((v - min) / range) * H}`
  ).join(" ");
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none">
      <polyline points={pts} stroke={color} strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

/* ── Uptime bar ── */
const UptimeBar = ({ data = [] }) => {
  const bars = data.length ? data : [0];
  return (
    <div className="flex items-end gap-[2px] h-10 w-full">
      {bars.map((h, i) => (
        <div
          key={i}
          style={{ height: `${Math.max(8, h)}%` }}
          className={`flex-1 rounded-[2px] transition-colors ${h <= 0 ? "bg-white/[0.05]" : "bg-[#22c55e]/40 hover:bg-[#22c55e]/70"}`}
        />
      ))}
    </div>
  );
};

/* ── Bento card wrapper ── */
const BentoCard = ({ children, className = "", onClick, hover = true }) => (
  <div
    onClick={onClick}
    className={`
      bg-[#1B1B1E] border border-white/[0.06] rounded-[22px] overflow-hidden
      ${hover ? "hover:border-[#CFA5F5]/40 hover:shadow-[0_12px_36px_rgba(0,0,0,0.35)] cursor-pointer" : ""}
      transition-all duration-200
      ${className}
    `}
  >
    {children}
  </div>
);

/* ── Stat card (Landing-page minimal studio card style) ── */
const StatCard = ({ label, value, delta, isPositive, onClick }) => (
  <div
    onClick={onClick}
    className="group bg-[#202024] border border-white/[0.06] hover:border-[#CFA5F5]/40 rounded-2xl p-6 flex flex-col justify-between min-h-[146px] transition-all duration-200 cursor-pointer"
  >
    <div className="flex items-center justify-between gap-2">
      <p className="text-[12px] text-[#A1A1AA] font-medium">{label}</p>
      <span
        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
          isPositive ? "bg-[#4ADE80]/10 text-[#4ADE80]" : "bg-[#ef4444]/10 text-[#ef4444]"
        }`}
      >
        {isPositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
        {delta}
      </span>
    </div>
    <div className="flex items-end justify-between mt-4">
      <p className="text-[32px] font-medium text-white tracking-[-0.03em] leading-none">{value}</p>
      <span className="w-7 h-7 rounded-full bg-[#2A2A2F] text-white group-hover:bg-[#CFA5F5] group-hover:text-[#121214] flex items-center justify-center transition-colors">
        <ArrowRight size={13} />
      </span>
    </div>
  </div>
);

/* ═══════════════════════════════════════════
   Main Dashboard
   ═══════════════════════════════════════════ */
export default function Dashboard() {
  const { isCollapsed, toggleSidebar, navMode, toggleNavMode } = useSidebar();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [recentDeploys, setRecentDeploys] = useState([]);
  const [environmentPreview, setEnvironmentPreview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbStats, setDbStats] = useState({
    totalProjects: "0",
    totalDeployments: "0",
    successRate: "0%",
    avgBuildTime: "0s",
    activityBars: [],
    deltas: {}
  });

  useEffect(() => {
    let dead = false;
    if (localStorage.getItem("token") === "demo-ethera-token") {
      setProjects([
        { id: "demo-p1", name: "ethera-core-api", status: "RUNNING", branch: "main", createdAt: new Date().toISOString() },
        { id: "demo-p2", name: "auth-service-v2", status: "RUNNING", branch: "main", createdAt: new Date().toISOString() },
        { id: "demo-p3", name: "frontend-dashboard", status: "BUILDING", branch: "feat/ungrid", createdAt: new Date().toISOString() },
      ]);
      setDbStats({
        totalProjects: "3",
        totalDeployments: "28",
        successRate: "99.99%",
        avgBuildTime: "12s",
        activityBars: [42, 58, 65, 70, 52, 80, 90, 76, 84, 92, 88, 95],
        deltas: {
          totalProjects: "+1",
          totalDeployments: "+6",
          successRate: "28/28",
          avgBuildTime: "12 samples",
        },
      });
      setRecentDeploys([
        { id: "d1", projectId: "demo-p1", name: "ethera-core-api", status: "SUCCESS", branch: "main", duration: "11s", time: new Date().toISOString() },
        { id: "d2", projectId: "demo-p2", name: "auth-service-v2", status: "SUCCESS", branch: "main", duration: "14s", time: new Date().toISOString() },
        { id: "d3", projectId: "demo-p3", name: "frontend-dashboard", status: "BUILDING", branch: "feat/ungrid", duration: "8s", time: new Date().toISOString() },
      ]);
      setEnvironmentPreview([
        { projectId: "demo-p1", key: "NODE_ENV", masked: "production" },
        { projectId: "demo-p1", key: "EDGE_REGION", masked: "global-24" },
      ]);
      setLoading(false);
      return () => { dead = true; };
    }
    (async () => {
      try {
        const [projRes, overviewRes] = await Promise.all([
          getProjects(),
          getWorkspaceOverview()
        ]);
        if (dead) return;
        setProjects(
          (overviewRes.data?.data?.projects || projRes.data?.data || []).map((p) => ({
            id: p.id || p._id,
            name: p.name,
            status: p.status || "INACTIVE",
            branch: p.branch || "main",
            createdAt: p.createdAt,
          }))
        );
        setDbStats(overviewRes.data?.data?.stats || {
          totalProjects: "0",
          totalDeployments: "0",
          successRate: "0%",
          avgBuildTime: "0s",
          activityBars: [],
          deltas: {}
        });
        setRecentDeploys(overviewRes.data?.data?.recentDeployments || []);
        setEnvironmentPreview(overviewRes.data?.data?.environmentPreview || []);
      } catch { if (!dead) setProjects([]); }
      finally { if (!dead) setLoading(false); }
    })();
    return () => { dead = true; };
  }, []);

  const stats = [
    { label: "Total Projects", value: dbStats.totalProjects, delta: dbStats.deltas?.totalProjects || "0", isPositive: !String(dbStats.deltas?.totalProjects || "").startsWith("-"), Icon: Folder, iconColor: "bg-[#22c55e]/10 text-[#22c55e]", sparkData: (dbStats.activityBars || []).slice(-8), sparkColor: "#22c55e" },
    { label: "Deployments", value: dbStats.totalDeployments, delta: dbStats.deltas?.totalDeployments || "0", isPositive: !String(dbStats.deltas?.totalDeployments || "").startsWith("-"), Icon: Rocket, iconColor: "bg-[#3b82f6]/10 text-[#3b82f6]", sparkData: (dbStats.activityBars || []).slice(-8), sparkColor: "#3b82f6" },
    { label: "Success Rate", value: dbStats.successRate, delta: dbStats.deltas?.successRate || "0/0", isPositive: true, Icon: Shield, iconColor: "bg-[#a855f7]/10 text-[#a855f7]", sparkData: (dbStats.activityBars || []).slice(-8), sparkColor: "#a855f7" },
    { label: "Avg Build", value: dbStats.avgBuildTime, delta: dbStats.deltas?.avgBuildTime || "0 samples", isPositive: true, Icon: Clock, iconColor: "bg-[#eab308]/10 text-[#eab308]", sparkData: (dbStats.activityBars || []).slice(-8), sparkColor: "#eab308" },
  ];

  const activityBars = dbStats.activityBars || [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  return (
    <div className="flex h-screen overflow-hidden bg-[#121214] text-white font-studio">
      <Sidebar isCollapsed={isCollapsed} toggleSidebar={toggleSidebar} navMode={navMode} toggleNavMode={toggleNavMode} />
      <Dock navMode={navMode} toggleNavMode={toggleNavMode} />

      <PageWrapper navMode={navMode} isCollapsed={isCollapsed}>
        <TopNav />

        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          <div className="p-6 sm:p-8 max-w-[1400px] mx-auto">

            {/* ══ PAGE HEADER ══ */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/[0.06]">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] text-[#A1A1AA] mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
                  <span>Workspace Overview</span>
                </div>
                <h1 className="text-2xl sm:text-[28px] font-medium text-white tracking-[-0.025em] leading-tight">Overview</h1>
                <p className="text-[13px] text-[#A1A1AA] mt-1">Good morning — here's what's happening across your clusters.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/projects/new")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B1B1E] border border-white/[0.08] hover:border-white/20 text-xs font-medium text-white transition-colors"
                >
                  <Plus size={14} /> New Project
                </button>
                <button
                  onClick={() => navigate("/deploy")}
                  className="inline-flex items-center gap-2 pl-2.5 pr-5 py-1.5 rounded-full bg-[#CFA5F5] hover:bg-[#c08ef0] text-[#121214] text-xs font-semibold transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-[#121214] text-white flex items-center justify-center">
                    <Rocket size={12} />
                  </span>
                  <span>Deploy</span>
                </button>
              </div>
            </div>

            {/* ══ BENTO GRID (Landing-Page Studio Layout) ══ */}
            <div className="grid grid-cols-12 gap-5">

              {/* ─── Row 1 Left (7 cols): Light #F3F3F5 Stepped Cluster Uptime Card ─── */}
              <motion.div
                className="col-span-12 lg:col-span-7"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="relative rounded-[26px] bg-[#F3F3F5] text-[#121214] p-7 sm:p-8 h-full flex flex-col justify-between overflow-hidden">
                  <div className="hidden sm:block absolute bottom-0 right-0 w-40 h-9 bg-[#121214] rounded-tl-[20px]" />

                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-medium text-[#52525B] mb-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#121214]" />
                        <span>System Uptime</span>
                      </div>
                      <div className="text-4xl sm:text-5xl font-medium tracking-[-0.03em] text-[#121214]">
                        {dbStats.successRate}
                      </div>
                      <p className="text-xs text-[#52525B] mt-1.5">
                        Primary Global Cluster · Last 30 days operational health
                      </p>
                    </div>

                    <button
                      onClick={() => navigate("/metrics")}
                      className="inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-xs font-semibold hover:bg-[#c08ef0] transition-colors"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#121214] text-white flex items-center justify-center">
                        <ArrowRight size={12} />
                      </span>
                      <span>View Metrics</span>
                    </button>
                  </div>

                  <div className="mt-8 relative z-10 pr-0 sm:pr-36">
                    <div className="flex items-end gap-[3px] h-14 w-full">
                      {activityBars.map((h, i) => (
                        <div
                          key={i}
                          style={{ height: `${Math.max(14, h)}%` }}
                          className="flex-1 rounded-[3px] bg-[#18181B]/85 hover:bg-[#CFA5F5] transition-colors"
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[10.5px] text-[#71717A] mt-2.5 font-mono">
                      <span>30 days ago</span>
                      <span>Today</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* ─── Row 1 Right (5 cols): 2x2 Asymmetric Dark Bento Stat Cards ─── */}
              <div className="col-span-12 lg:col-span-5 grid grid-cols-2 gap-4">
                {stats.map((s, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.06 }}
                  >
                    <StatCard {...s} onClick={() => navigate(i === 0 ? "/applications" : i === 1 ? "/deploy" : "/metrics")} />
                  </motion.div>
                ))}
              </div>

              {/* ─── Row 2 Left (7 cols): Recent Deployments ─── */}
              <motion.div
                className="col-span-12 lg:col-span-7"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.25 }}
              >
                <div className="bg-[#202024] border border-white/[0.06] rounded-[24px] h-full flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
                      <p className="text-[14px] font-medium text-white">Recent Deployments</p>
                    </div>
                    <button
                      onClick={() => navigate("/deploy")}
                      className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#CFA5F5] transition-colors font-medium"
                    >
                      <span>View all</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>

                  <div className="flex flex-col divide-y divide-white/[0.05] flex-1">
                    {recentDeploys.length === 0 && (
                      <div className="px-6 py-8 text-[13px] text-[#71717A]">No deployments yet.</div>
                    )}
                    {recentDeploys.map((d, i) => (
                      <div
                        key={d.id || i}
                        onClick={() => navigate(`/deploy?projectId=${d.projectId}`)}
                        className="flex items-center gap-4 px-6 py-4 hover:bg-white/[0.03] cursor-pointer transition-colors group"
                      >
                        <StatusDot status={d.status} />
                        <div className="flex-1 min-w-0">
                          <p className="text-[13.5px] font-medium text-white truncate group-hover:text-[#CFA5F5] transition-colors">
                            {d.name}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <GitBranch size={10} className="text-[#71717A] shrink-0" />
                            <span className="text-[11px] text-[#71717A] font-mono truncate">
                              {d.branch} · {d.duration || "0s"}
                            </span>
                          </div>
                        </div>
                        <StatusBadge status={d.status} />
                        <span className="text-[11px] text-[#71717A] w-20 text-right shrink-0 tabular-nums">
                          {new Date(d.time).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* ─── Row 2 Right (5 cols): Lavender Activity Card + Dark Env Card ─── */}
              <div className="col-span-12 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.3 }}
                >
                  <div className="rounded-[24px] bg-[#CFA5F5] text-[#121214] p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs font-medium text-[#121214]/70">Deployment Activity</p>
                        <p className="text-lg font-semibold text-[#121214] mt-0.5">
                          {dbStats.totalDeployments} deploys tracked
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-[#121214] text-white flex items-center justify-center">
                        <TrendingUp size={14} />
                      </span>
                    </div>
                    <div className="flex items-end gap-1 h-12">
                      {activityBars.map((v, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-[3px] bg-[#121214]/80"
                          style={{ height: `${Math.min(100, Math.max(16, v))}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.35 }}
                >
                  <div className="bg-[#202024] border border-white/[0.06] rounded-[24px] overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                      <p className="text-[13px] font-medium text-white">Environment Variables</p>
                      <button
                        onClick={() => navigate("/environments")}
                        className="inline-flex items-center gap-1 text-[11.5px] text-[#CFA5F5] hover:underline font-medium"
                      >
                        Edit <ArrowRight size={11} />
                      </button>
                    </div>
                    <div className="flex flex-col divide-y divide-white/[0.05]">
                      {environmentPreview.length === 0 && (
                        <div className="px-6 py-4 text-[11px] text-[#71717A]">No environment variables stored.</div>
                      )}
                      {environmentPreview.map((env) => (
                        <div key={`${env.projectId}-${env.key}`} className="flex items-center justify-between px-6 py-3.5">
                          <span className="text-[11.5px] font-mono text-[#CFA5F5] truncate">{env.key}</span>
                          <span className="text-[11px] font-mono text-[#71717A] ml-2">{env.masked}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* ─── Row 3: Projects Showcase Cards (Landing-Page Studio Style) ─── */}
              <div className="col-span-12 mt-4">
                <div className="flex items-center justify-between mb-6">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B1B1E] border border-white/[0.06] text-xs text-[#A1A1AA]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#CFA5F5]" />
                    <span>Projects</span>
                    {!loading && <span className="text-white font-semibold ml-1">{projects.length}</span>}
                  </div>
                  <button
                    onClick={() => navigate("/applications")}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#202024] border border-white/[0.08] hover:border-[#CFA5F5]/40 text-xs font-medium text-white transition-colors"
                  >
                    <span>View all</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                {loading && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 pb-10">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-44 bg-[#202024] border border-white/[0.06] rounded-[22px] animate-pulse" />
                    ))}
                  </div>
                )}

                {!loading && projects.length === 0 && (
                  <BentoCard hover={false} className="flex flex-col items-center justify-center py-20 border-dashed mb-10">
                    <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-5">
                      <Rocket size={20} className="text-[#71717A]" />
                    </div>
                    <p className="text-[14px] font-medium text-white mb-2">No projects yet</p>
                    <p className="text-[13px] text-[#71717A] mb-6">Deploy your first application</p>
                    <GlassButton variant="primary" onClick={() => navigate("/projects/new")}>
                      <Plus size={14} /> Create project
                    </GlassButton>
                  </BentoCard>
                )}

                {!loading && projects.length > 0 && (
                  <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 pb-10"
                    initial="hidden"
                    animate="show"
                    variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }}
                  >
                    {projects.map((p) => (
                      <motion.div
                        key={p.id}
                        variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                      >
                        <div
                          onClick={() => navigate(`/deploy?projectId=${p.id}`)}
                          className="group cursor-pointer bg-[#202024] border border-white/[0.06] hover:border-[#CFA5F5]/40 rounded-[22px] p-6 flex flex-col justify-between min-h-[210px] transition-all duration-300"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-5">
                              <span className="px-2.5 py-1 rounded-full bg-[#121214] border border-white/[0.06] text-[10.5px] font-mono text-[#A1A1AA] inline-flex items-center gap-1.5">
                                <GitBranch size={10} />
                                {p.branch}
                              </span>
                              <StatusBadge status={p.status} />
                            </div>

                            <h3 className="text-xl font-medium text-white group-hover:text-[#CFA5F5] transition-colors tracking-tight">
                              {p.name}
                            </h3>
                            <p className="text-xs text-[#71717A] mt-1.5">
                              Deployed on Ethera Global Edge Network
                            </p>
                          </div>

                          <div className="mt-7 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {[
                                { icon: Terminal, label: "Logs", fn: () => navigate(`/deploy?projectId=${p.id}`) },
                                { icon: History, label: "Deploys", fn: () => navigate(`/deploy?projectId=${p.id}`) },
                                { icon: Settings, label: "Config", fn: () => navigate(`/settings?projectId=${p.id}`) },
                              ].map(({ icon: Icon, label, fn }) => (
                                <button
                                  key={label}
                                  onClick={(e) => { e.stopPropagation(); fn(); }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#161619] hover:bg-white/[0.08] text-[10.5px] text-[#A1A1AA] hover:text-white transition-colors"
                                >
                                  <Icon size={11} />
                                  <span>{label}</span>
                                </button>
                              ))}
                            </div>

                            <span className="w-8 h-8 rounded-full bg-[#2A2A2F] text-white group-hover:bg-[#CFA5F5] group-hover:text-[#121214] flex items-center justify-center transition-colors shrink-0">
                              <ArrowRight size={14} />
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </PageWrapper>
    </div>
  );
}
