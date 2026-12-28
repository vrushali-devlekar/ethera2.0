import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSidebar } from "../../hooks/useSidebar";
import Sidebar from "../../components/layout/Sidebar";
import Dock from "../../components/layout/Dock";
import PageWrapper from "../../components/layout/PageWrapper";
import TopNav from "../../components/layout/TopNav";
import {
  Rocket,
  Terminal,
  History,
  Settings,
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  Plus,
  GitBranch,
  X,
  RefreshCw,
  Search,
} from "lucide-react";
import { getProjects, getWorkspaceOverview, triggerDeployment } from "../../api/api";
import pf1 from "../../assets/pf1.jpeg";
import pf2 from "../../assets/pf2.jpeg";
import pf5 from "../../assets/pf5.jpeg";

const StatusDot = ({ status }) => {
  const colors = {
    RUNNING: "bg-[#4ADE80]",
    FAILED: "bg-[#FF4D4D]",
    BUILDING: "bg-[#FACC15]",
    SUCCESS: "bg-[#4ADE80]",
  };
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full shrink-0 ${colors[status] || "bg-[#71717A]"}`}
    />
  );
};

const StatusBadge = ({ status }) => {
  const map = {
    RUNNING: { cls: "border-[#4ADE80]/40 text-[#4ADE80]", label: "Running" },
    FAILED: { cls: "border-[#FF4D4D]/50 text-[#FF4D4D]", label: "Failed" },
    BUILDING: { cls: "border-[#FACC15]/40 text-[#FACC15]", label: "Building" },
    SUCCESS: { cls: "border-[#4ADE80]/40 text-[#4ADE80]", label: "Ready" },
  };
  const cfg = map[status] || { cls: "border-white/20 text-[#A1A1AA]", label: status };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-studio uppercase tracking-wider border ${cfg.cls}`}
    >
      <StatusDot status={status} />
      {cfg.label}
    </span>
  );
};

export default function Dashboard() {
  const { isCollapsed, toggleSidebar, navMode, toggleNavMode } = useSidebar();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [recentDeploys, setRecentDeploys] = useState([]);
  const [environmentPreview, setEnvironmentPreview] = useState([]);
  const [deployPage, setDeployPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deployingQuick, setDeployingQuick] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [lastSynced, setLastSynced] = useState(() => new Date().toLocaleTimeString());
  const [dbStats, setDbStats] = useState({
    totalProjects: "0",
    totalDeployments: "0",
    successRate: "99.99%",
    avgBuildTime: "12s",
    activityBars: [42, 58, 65, 70, 52, 80, 90, 76, 84, 92, 88, 95],
    deltas: {},
  });

  const loadDashboard = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    if (localStorage.getItem("ethera_token") === "demo-ethera-token") {
      setProjects((prev) =>
        prev.length > 0
          ? prev
          : [
              { id: "demo-p1", name: "ethera-core-api", status: "RUNNING", branch: "main", createdAt: new Date().toISOString() },
              { id: "demo-p2", name: "auth-service-v2", status: "RUNNING", branch: "main", createdAt: new Date().toISOString() },
              { id: "demo-p3", name: "frontend-dashboard", status: "BUILDING", branch: "feat/ungrid", createdAt: new Date().toISOString() },
            ]
      );
      setDbStats((prev) =>
        Number(prev.totalDeployments) > 0
          ? prev
          : {
              totalProjects: "3",
              totalDeployments: "28",
              successRate: "99.99%",
              avgBuildTime: "12s",
              activityBars: [42, 58, 65, 70, 52, 80, 90, 76, 84, 92, 88, 95],
              deltas: { totalProjects: "+1", totalDeployments: "+6", successRate: "28/28", avgBuildTime: "12 samples" },
            }
      );
      setRecentDeploys((prev) =>
        prev.length > 0
          ? prev
          : [
              { id: "d1", projectId: "demo-p1", name: "ethera-core-api", status: "SUCCESS", branch: "main", duration: "11s", time: new Date().toISOString() },
              { id: "d2", projectId: "demo-p2", name: "auth-service-v2", status: "SUCCESS", branch: "main", duration: "14s", time: new Date().toISOString() },
              { id: "d3", projectId: "demo-p3", name: "frontend-dashboard", status: "BUILDING", branch: "feat/ungrid", duration: "8s", time: new Date().toISOString() },
            ]
      );
      setEnvironmentPreview((prev) =>
        prev.length > 0
          ? prev
          : [
              { projectId: "demo-p1", key: "NODE_ENV", masked: "production" },
              { projectId: "demo-p1", key: "EDGE_REGION", masked: "global-24" },
            ]
      );
      setLastSynced(new Date().toLocaleTimeString());
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const [projRes, overviewRes] = await Promise.all([
        getProjects(),
        getWorkspaceOverview(),
      ]);
      setProjects(
        (overviewRes.data?.data?.projects || projRes.data?.data || []).map((p) => ({
          id: p.id || p._id,
          name: p.name,
          status: p.status || "INACTIVE",
          branch: p.branch || "main",
          createdAt: p.createdAt,
        }))
      );
      setDbStats(
        overviewRes.data?.data?.stats || {
          totalProjects: "0",
          totalDeployments: "0",
          successRate: "0%",
          avgBuildTime: "0s",
          activityBars: [],
          deltas: {},
        }
      );
      setRecentDeploys(overviewRes.data?.data?.recentDeployments || []);
      setEnvironmentPreview(overviewRes.data?.data?.environmentPreview || []);
      setLastSynced(new Date().toLocaleTimeString());
    } catch {
      // Keep existing state on transient refresh failure
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      void loadDashboard(false);
    }, 0);
    const intervalId = window.setInterval(() => {
      void loadDashboard(false);
    }, 30000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
    };
  }, [loadDashboard]);

  const handleQuickDeploy = async () => {
    const target = projects[0];
    if (!target) {
      navigate("/projects/new");
      return;
    }
    setDeployingQuick(true);
    try {
      if (localStorage.getItem("ethera_token") === "demo-ethera-token") {
        const newId = `d-${Date.now()}`;
        const newEntry = {
          id: newId,
          projectId: target.id,
          name: target.name,
          status: "BUILDING",
          branch: target.branch || "main",
          duration: "0s",
          time: new Date().toISOString(),
        };
        setRecentDeploys((prev) => [newEntry, ...prev]);
        setDeployPage(0);
        setDbStats((prev) => ({
          ...prev,
          totalDeployments: String((parseInt(prev.totalDeployments, 10) || 0) + 1),
          activityBars: [...(prev.activityBars || []).slice(-11), 98],
        }));
        window.setTimeout(() => {
          setRecentDeploys((prev) =>
            prev.map((d) => (d.id === newId ? { ...d, status: "SUCCESS", duration: "9s" } : d))
          );
        }, 1600);
      } else {
        const res = await triggerDeployment(target.id);
        const depId = res.data?.deploymentId;
        if (depId) {
          navigate(`/deploy/logs/${depId}?projectId=${target.id}`);
          return;
        }
        await loadDashboard(true);
      }
    } finally {
      setDeployingQuick(false);
    }
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        String(p.status || "").toUpperCase() === statusFilter;
      const q = projectSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.branch?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [projects, statusFilter, projectSearch]);

  const fleetStats = useMemo(() => {
    const total = projects.length || 1;
    const running = projects.filter((p) => p.status === "RUNNING").length;
    const building = projects.filter((p) => p.status === "BUILDING").length;
    const runningPct = Math.round((running / total) * 100);
    const buildingPct = Math.round((building / total) * 100);
    const otherPct = Math.max(0, 100 - runningPct - buildingPct);
    return { runningPct, buildingPct, otherPct };
  }, [projects]);

  const activityBars =
    dbStats.activityBars?.length > 0
      ? dbStats.activityBars
      : [42, 58, 65, 70, 52, 80, 90, 76, 84, 92, 88, 95];

  const activeDeploy = recentDeploys[deployPage % Math.max(1, recentDeploys.length)];

  return (
    <div className="flex h-screen overflow-hidden bg-[#111113] text-white font-studio">
      <Sidebar
        isCollapsed={isCollapsed}
        toggleSidebar={toggleSidebar}
        navMode={navMode}
        toggleNavMode={toggleNavMode}
      />
      <Dock navMode={navMode} toggleNavMode={toggleNavMode} />

      <PageWrapper navMode={navMode} isCollapsed={isCollapsed}>
        <TopNav />

        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
          <div className="max-w-[1440px] mx-auto ">
            {/* ══ ROW 1: SWISS ARCHITECTURAL HERO GRID ══ */}
            <div className="grid grid-cols-1 lg:grid-cols-12 ">
              {/* Left / Center Dark Hero Cell (8 cols) */}
              <div className="lg:col-span-8 relative bg-[#111113] p-6 sm:p-10  flex flex-col justify-between min-h-[340px] overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-studio uppercase tracking-[0.22em] text-[#71717A]">
                    ETHERA // CLOUD WORKSPACE
                  </span>
                  <button
                    type="button"
                    onClick={() => loadDashboard(true)}
                    className="inline-flex items-center gap-1.5 text-[10px] font-studio uppercase tracking-[0.16em] text-[#A1A1AA] hover:text-[#CFA5F5] transition-colors"
                  >
                    <RefreshCw size={11} className={refreshing ? "animate-spin text-[#CFA5F5]" : ""} />
                    <span>Synced {lastSynced}</span>
                  </button>
                </div>

                {/* Center Dashed Circle Hero */}
                <div className="my-8 flex items-center justify-center">
                  <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-dashed border-white/25 bg-[#18181B]/70 flex flex-col items-center justify-center text-center px-6">
                    <p className="text-[10px] font-studio uppercase tracking-[0.2em] text-[#A1A1AA] mb-2">
                      Welcome to Ethera
                    </p>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white leading-snug mb-5">
                      Global Deployment Control
                    </h1>
                    <button
                      onClick={() => navigate("/deploy")}
                      className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full bg-[#CFA5F5] text-[#121214] text-xs font-semibold hover:bg-[#c08ef0] transition-colors"
                    >
                      <span>Deploy</span>
                      <span className="w-6 h-6 rounded-full bg-[#121214] text-white flex items-center justify-center">
                        <ArrowUpRight size={12} />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Bottom Hairline Controls */}
                <div className="flex items-center justify-between pt-4 ">
                  <a
                    href="#projects-grid"
                    className="inline-flex items-center gap-2 text-[10px] font-studio uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-white transition-colors"
                  >
                    <span>Scroll Down</span>
                    <span className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center">
                      <ArrowDown size={11} />
                    </span>
                  </a>
                  <button
                    onClick={() => navigate("/documentation")}
                    className="px-3 py-1 rounded-full border border-white/20 text-[10px] font-studio uppercase tracking-wider text-[#A1A1AA] hover:text-white hover:border-white/40 transition-colors"
                  >
                    docs &amp; status
                  </button>
                </div>
              </div>

              {/* Right Light Off-White Cluster Cell (4 cols) */}
              <div className="lg:col-span-4 bg-[#F4F4F6] text-[#111113] p-6 sm:p-8 flex flex-col justify-between min-h-[340px] relative overflow-hidden">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#111113] text-white flex items-center justify-center">
                      <X size={11} />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.12em]">
                        CLUSTER / LIVE
                      </p>
                      <p className="text-[10px] font-studio text-[#71717A]">
                        {dbStats.totalProjects} Projects · {dbStats.avgBuildTime} avg
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#9333EA]">
                    /NOW
                  </span>
                </div>

                {/* Dashed Arc + Center Metric */}
                <div className="relative my-6 flex items-center justify-center">
                  <div className="w-44 h-44 rounded-full border border-dashed border-black/20 flex flex-col items-center justify-center relative">
                    <button
                      onClick={() => navigate("/metrics")}
                      className="absolute -top-3 right-6 w-7 h-7 rounded-full bg-white border border-black/15 flex items-center justify-center text-[#111113] hover:bg-[#111113] hover:text-white transition-colors shadow-sm"
                      aria-label="Open metrics"
                    >
                      <ArrowUpRight size={12} />
                    </button>
                    <span className="text-3xl font-bold tracking-tight">
                      {dbStats.successRate}
                    </span>
                    <span className="text-[10px] font-studio uppercase tracking-widest text-[#71717A] mt-1">
                      UPTIME SLA
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4  text-[10px] font-studio uppercase tracking-wider text-[#52525B]">
                  <span>STAY CONNECTED</span>
                  <span>42 COMPUTE NODES</span>
                </div>
              </div>
            </div>

            {/* ══ ROW 2: WHO WE ARE / WORKSPACE OVERVIEW (3-Col Hairline Row) ══ */}
            <div className="grid grid-cols-1 lg:grid-cols-12  bg-[#141416]">
              <div className="lg:col-span-3 p-6 sm:p-8  flex flex-col justify-between">
                <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-tight leading-tight text-white">
                  Workspace <br /> Overview
                </h2>
                <button
                  onClick={() => navigate("/applications")}
                  className="mt-4 inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition-colors w-fit"
                >
                  <span className="underline underline-offset-4">Explore</span>
                  <span className="w-5 h-5 rounded-full bg-[#F4F4F6] text-[#111113] flex items-center justify-center">
                    <ArrowUpRight size={11} />
                  </span>
                </button>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8  flex items-center">
                <p className="text-sm sm:text-[16px] text-[#D4D4D8] leading-relaxed">
                  <span className="text-[10px] font-studio uppercase tracking-[0.2em] text-[#71717A] mr-4">
                    /ABOUT
                  </span>
                  Everything running across your Ethera cloud clusters, encrypted environment
                  variables, and live deployment pipelines tailored to your team.
                </p>
              </div>

              <div className="lg:col-span-3 p-6 sm:p-8 flex items-center justify-between">
                <span className="text-[11px] font-studio uppercase tracking-wider text-[#71717A]">
                  Our <br /> team
                </span>
                <div className="flex -space-x-2.5">
                  {[pf1, pf2, pf5].map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt="Member"
                      className="w-9 h-9 rounded-full object-cover border-2 border-[#141416]"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* ══ ROW 3: CIRCULAR FEATURE ROW (Dark 3-Col Hairline Grid) ══ */}
            <div className="grid grid-cols-1 lg:grid-cols-12  bg-[#111113]">
              {/* Left: Dashed Circle New Project */}
              <div className="lg:col-span-3 p-6 sm:p-8  flex items-center justify-center">
                <div className="w-40 h-40 rounded-full border border-dashed border-white/25 flex flex-col items-center justify-center text-center p-4">
                  <p className="text-xs font-medium text-white mb-3">
                    Create new <br /> project.
                  </p>
                  <button
                    onClick={() => navigate("/projects/new")}
                    className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-[#1E1E22]  text-[10px] font-medium text-white hover:bg-[#F4F4F6] hover:text-[#111113] transition-colors"
                  >
                    <span>New</span>
                    <span className="w-4 h-4 rounded-full bg-white text-[#111113] flex items-center justify-center">
                      <Plus size={10} />
                    </span>
                  </button>
                </div>
              </div>

              {/* Center: Pill Pipeline Activity Card */}
              <div className="lg:col-span-6 p-6 sm:p-8  flex flex-col justify-between">
                <div className="rounded-full  bg-[#161619] px-8 py-7 flex items-end gap-1.5 h-36">
                  {activityBars.map((v, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-full bg-[#CFA5F5]/75 hover:bg-[#CFA5F5] transition-colors"
                      style={{ height: `${Math.min(100, Math.max(18, v))}%` }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between mt-5">
                  <p className="text-sm font-medium text-white">
                    Real-time build &amp; deployment pipeline.
                  </p>
                  <button
                    onClick={() => navigate("/deploy")}
                    className="w-7 h-7 rounded-full bg-[#CFA5F5] text-[#121214] flex items-center justify-center hover:bg-[#c08ef0] transition-colors"
                    aria-label="Go to deployments"
                  >
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>

              {/* Right: Edge Network Circle */}
              <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
                <div className="w-32 h-32 rounded-full border border-white/20 flex flex-col items-center justify-center mb-4">
                  <span className="text-xl font-bold text-white">24</span>
                  <span className="text-[10px] font-studio uppercase tracking-widest text-[#71717A]">
                    REGIONS
                  </span>
                </div>
                <p className="text-sm font-medium text-white">Edge network.</p>
                <button
                  onClick={() => navigate("/environments")}
                  className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-white"
                >
                  <span className="underline underline-offset-4">Environments</span>
                  <ArrowUpRight size={11} />
                </button>
              </div>
            </div>

            {/* ══ ROW 4: LIGHT #F4F4F6 METRICS & FLEET GRID (Matching Reference Middle Block) ══ */}
            <div className="grid grid-cols-1 lg:grid-cols-12  bg-[#F4F4F6] text-[#111113]">
              {/* Left Rail: WHY ETHERA? + Big Tabular Number */}
              <div className="lg:col-span-3 p-6 sm:p-8  flex flex-col justify-between min-h-[320px]">
                <div>
                  <h2 className="text-2xl font-bold uppercase tracking-tight leading-[1.08]">
                    Why <br /> Choose <br /> Ethera?
                  </h2>
                  <button
                    onClick={() => navigate("/metrics")}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#52525B] hover:text-[#111113]"
                  >
                    <span className="underline underline-offset-4">Read more</span>
                    <span className="w-5 h-5 rounded-full bg-[#111113] text-white flex items-center justify-center">
                      <ArrowDown size={11} />
                    </span>
                  </button>
                </div>

                <div className="pt-8">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#52525B] mb-1">
                    <span>TOTAL DEPLOYS</span>
                    <span className="text-[#9333EA] font-bold">/NOW</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <svg className="w-24 h-8 text-[#9333EA]" viewBox="0 0 100 32" fill="none">
                      <polyline
                        points="0,26 20,18 38,24 58,10 78,16 100,4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                      />
                    </svg>
                    <span className="text-4xl font-bold tracking-tight leading-none">
                      {dbStats.totalDeployments}
                    </span>
                  </div>
                </div>
              </div>

              {/* Center: DIVERSE FLEET Pie Sector Diagram */}
              <div className="lg:col-span-4 p-6 sm:p-8  flex flex-col justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.12em]">DIVERSE FLEET.</p>

                <div className="relative my-6 flex items-center justify-center">
                  <svg viewBox="0 0 180 180" className="w-44 h-44">
                    <circle
                      cx="90"
                      cy="90"
                      r="70"
                      fill="none"
                      stroke="#9333EA"
                      strokeWidth="1.2"
                    />
                    <line x1="90" y1="90" x2="90" y2="20" stroke="#9333EA" strokeWidth="1.2" />
                    <line x1="90" y1="90" x2="152" y2="122" stroke="#9333EA" strokeWidth="1.2" />
                    <line x1="90" y1="90" x2="34" y2="132" stroke="#9333EA" strokeWidth="1.2" />
                  </svg>
                  <div className="absolute top-2 left-4 text-[10px] font-studio">
                    <span className="font-bold text-xs">{fleetStats.otherPct}%</span>
                    <br />
                    <span className="text-[#71717A]">IDLE/OTHER</span>
                  </div>
                  <div className="absolute right-2 top-1/2 text-[10px] font-studio">
                    <span className="font-bold text-xs">{fleetStats.runningPct}%</span>
                    <br />
                    <span className="text-[#71717A]">RUNNING</span>
                  </div>
                  <div className="absolute bottom-2 left-6 text-[10px] font-studio">
                    <span className="font-bold text-xs">{fleetStats.buildingPct}%</span>
                    <br />
                    <span className="text-[#71717A]">BUILDING</span>
                  </div>
                </div>

                <div className="text-[10px] font-studio uppercase tracking-wider text-[#71717A] flex justify-between">
                  <span>AVG BUILD: {dbStats.avgBuildTime}</span>
                  <span>SUCCESS: {dbStats.successRate}</span>
                </div>
              </div>

              {/* Right: Recent Deployments + 24/7 Coral CTA */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="p-6 sm:p-8  flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-bold uppercase tracking-[0.12em]">
                      RECENT DEPLOYMENTS.
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDeployPage((p) => (p - 1 + Math.max(1, recentDeploys.length)) % Math.max(1, recentDeploys.length))
                        }
                        className="w-6 h-6 rounded-full border border-black/15 flex items-center justify-center hover:bg-[#111113] hover:text-white transition-colors"
                        aria-label="Previous deploy"
                      >
                        <ArrowLeft size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeployPage((p) => (p + 1) % Math.max(1, recentDeploys.length))
                        }
                        className="w-6 h-6 rounded-full border border-black/15 flex items-center justify-center hover:bg-[#111113] hover:text-white transition-colors"
                        aria-label="Next deploy"
                      >
                        <ArrowRight size={11} />
                      </button>
                    </div>
                  </div>

                  {activeDeploy ? (
                    <div
                      onClick={() => navigate(`/deploy?projectId=${activeDeploy.projectId}`)}
                      className="cursor-pointer p-4 bg-white  flex items-center justify-between gap-3 hover:border-black/30 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#111113]">{activeDeploy.name}</p>
                        <p className="text-[11px] font-studio text-[#71717A] mt-0.5">
                          {activeDeploy.branch} · {activeDeploy.duration || "0s"}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#111113] text-white text-[10px] font-studio uppercase">
                        {activeDeploy.status}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-[#71717A]">No deployments yet.</p>
                  )}
                </div>

                {/* Bottom Split: Dark Security Cell + Light Coral CTA Cell */}
                <div className="grid grid-cols-1 sm:grid-cols-2">
                  <div className="bg-[#18181B] text-white p-6 flex flex-col justify-between">
                    <span className="text-[9px] font-studio uppercase tracking-[0.2em] text-[#A1A1AA]">
                      SECURITY FIRST
                    </span>
                    <p className="text-sm font-semibold my-3 leading-snug">
                      Encrypted env vars &amp; zero-downtime rollbacks.
                    </p>
                    <button
                      onClick={() => navigate("/environments")}
                      className="text-[10px] font-studio uppercase tracking-wider text-white/80 hover:text-white inline-flex items-center gap-1"
                    >
                      <span>View Env</span>
                      <ArrowRight size={10} />
                    </button>
                  </div>

                  <div className="p-6 flex flex-col justify-between bg-[#F4F4F6]">
                    <div>
                      <span className="text-[10px] font-studio uppercase tracking-wider text-[#52525B]">
                        24/7 AVAILABILITY
                      </span>
                      <p className="text-sm font-semibold text-[#111113] mt-1.5 leading-snug">
                        Ready to ship a new build?
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={deployingQuick}
                      onClick={handleQuickDeploy}
                      className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#CFA5F5] hover:bg-[#c08ef0] text-[#121214] text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
                    >
                      <span>{deployingQuick ? "Deploying…" : "Deploy Now"}</span>
                      <Plus size={11} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ══ ROW 5: HOW IT WORKS + ACTIVE PROJECTS GRID ══ */}
            <div id="projects-grid" className="grid grid-cols-1 lg:grid-cols-12 bg-[#111113]">
              <div className="lg:col-span-3 p-6 sm:p-8  flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl font-bold uppercase tracking-tight leading-tight text-white">
                    Active <br /> Projects:
                  </h2>
                  <button
                    onClick={() => navigate("/applications")}
                    className="mt-4 inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white"
                  >
                    <span className="underline underline-offset-4">View all</span>
                    <span className="w-5 h-5 rounded-full bg-[#F4F4F6] text-[#111113] flex items-center justify-center">
                      <ArrowUpRight size={11} />
                    </span>
                  </button>
                </div>

                <div className="mt-8 space-y-2 text-[11px] font-studio text-[#71717A] uppercase tracking-wider">
                  <p className="text-white">1. CONNECT REPO</p>
                  <p>2. CONFIGURE ENV</p>
                  <p>3. DEPLOY GLOBALLY</p>
                </div>
              </div>

              <div className="lg:col-span-9 p-6 sm:p-8">
                {/* Dynamic Search & Status Filter Bar */}
                {!loading && projects.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {["ALL", "RUNNING", "BUILDING", "FAILED"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                            statusFilter === st
                              ? "bg-[#CFA5F5] text-[#121214]"
                              : "bg-[#161619] text-[#A1A1AA] hover:text-white"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                    <div className="relative w-full sm:w-56">
                      <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]" />
                      <input
                        type="text"
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        placeholder="Filter projects..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#161619] text-xs text-white placeholder-[#71717A] focus:outline-none focus:ring-1 focus:ring-[#CFA5F5]/60"
                      />
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-44 bg-[#161619]  animate-pulse" />
                    ))}
                  </div>
                )}

                {!loading && projects.length === 0 && (
                  <div className="border border-dashed border-white/20 p-10 text-center">
                    <Rocket size={20} className="mx-auto mb-3 text-[#71717A]" />
                    <p className="text-sm font-medium text-white mb-2">No projects yet</p>
                    <button
                      onClick={() => navigate("/projects/new")}
                      className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F4F6] text-[#111113] text-xs font-semibold"
                    >
                      <Plus size={13} /> Create Project
                    </button>
                  </div>
                )}

                {!loading && projects.length > 0 && filteredProjects.length === 0 && (
                  <div className="bg-[#141416] rounded-2xl p-8 text-center text-xs text-[#A1A1AA]">
                    No projects match your current filter.
                  </div>
                )}

                {!loading && filteredProjects.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => navigate(`/deploy?projectId=${p.id}`)}
                        className="group cursor-pointer bg-[#141416] hover:bg-[#19191D] rounded-2xl p-6 flex flex-col justify-between min-h-[190px] transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-studio text-[#A1A1AA]">
                              <GitBranch size={10} />
                              {p.branch}
                            </span>
                            <StatusBadge status={p.status} />
                          </div>
                          <h3 className="text-lg font-semibold text-white group-hover:text-[#CFA5F5] transition-colors">
                            {p.name}
                          </h3>
                        </div>

                        <div className="mt-6 pt-4  flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {[
                              { icon: Terminal, label: "Logs", fn: () => navigate(`/deploy?projectId=${p.id}`) },
                              { icon: History, label: "Deploys", fn: () => navigate(`/deploy?projectId=${p.id}`) },
                              { icon: Settings, label: "Config", fn: () => navigate(`/settings?projectId=${p.id}`) },
                            ].map(({ icon: Icon, label, fn }) => (
                              <button
                                key={label}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  fn();
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full  text-[10px] text-[#A1A1AA] hover:text-white hover:border-white/30 transition-colors"
                              >
                                <Icon size={10} />
                                {label}
                              </button>
                            ))}
                          </div>
                          <span className="w-6 h-6 rounded-full bg-[#CFA5F5] text-[#121214] flex items-center justify-center group-hover:bg-[#c08ef0] transition-colors">
                            <ArrowUpRight size={12} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {environmentPreview.length > 0 && (
                  <div className="mt-6  bg-[#141416] px-5 py-3 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#71717A]">
                      /ACTIVE ENV KEYS
                    </span>
                    <div className="flex flex-wrap items-center gap-4">
                      {environmentPreview.map((env) => (
                        <span
                          key={`${env.projectId}-${env.key}`}
                          className="text-[11px] text-[#D4D4D8]"
                        >
                          <span className="text-[#CFA5F5] font-semibold">{env.key}</span>={env.masked}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </PageWrapper>
    </div>
  );
}
