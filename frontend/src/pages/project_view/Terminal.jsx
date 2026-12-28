import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Terminal,
  ArrowLeft,
  Square,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RotateCw,
} from "lucide-react";
import { useSidebar } from "../../hooks/useSidebar";
import Sidebar from "../../components/layout/Sidebar";
import Dock from "../../components/layout/Dock";
import PageWrapper from "../../components/layout/PageWrapper";
import TopNav from "../../components/layout/TopNav";
import TerminalLogs from "../../components/project/TerminalLogs";
import AIModal from "../../components/project/AIModal";
import ErrorBoundary from "../../components/ui/ErrorBoundary";
import {
  analyzeDeployment,
  stopDeploymentRequest,
  triggerDeployment,
} from "../../api/api";
import GlassButton from "../../components/ui/GlassButton";

const PROVIDER_LABELS = {
  gemini: "Gemini",
  mistral: "Mistral",
  cohere: "Cohere",
};

function formatDuration(ms) {
  if (!ms || ms < 0) return "";
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

const DeploymentLogsPage = () => {
  const { deploymentId } = useParams();
  const [searchParams] = useSearchParams();
  const queryProjectId = searchParams.get("projectId") || "";
  return (
    <DeploymentLogsContent
      key={deploymentId || "none"}
      deploymentId={deploymentId}
      queryProjectId={queryProjectId}
    />
  );
};

const DeploymentLogsContent = ({ deploymentId, queryProjectId }) => {
  const navigate = useNavigate();
  const { isCollapsed, toggleSidebar, navMode, toggleNavMode } = useSidebar();

  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [isRedeploying, setIsRedeploying] = useState(false);

  const [deploymentMeta, setDeploymentMeta] = useState({
    status: "building",
    url: null,
    durationMs: null,
    error: null,
    exitCode: null,
    projectId: queryProjectId,
    startedAt: null,
  });
  const [elapsedSec, setElapsedSec] = useState(0);

  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiCached, setAiCached] = useState(false);
  const [aiError, setAiError] = useState("");
  const [copiedCmd, setCopiedCmd] = useState(false);

  const status = deploymentMeta.status || "building";
  const isFinished = ["deployed", "failed", "stopped"].includes(status);
  const isFailed = status === "failed" || hasError;
  const resolvedProjectId = queryProjectId || deploymentMeta.projectId || "";

  useEffect(() => {
    if (isFinished) return undefined;
    const startTime = deploymentMeta.startedAt
      ? new Date(deploymentMeta.startedAt).getTime()
      : Date.now();
    const tick = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - startTime) / 1000)));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [isFinished, deploymentMeta.startedAt]);

  const handleStatusMeta = useCallback((meta) => {
    if (!meta) return;
    setDeploymentMeta((prev) => ({
      ...prev,
      status: meta.status || prev.status,
      url: meta.url || prev.url,
      durationMs: meta.durationMs ?? prev.durationMs,
      error: meta.error ?? prev.error,
      exitCode: meta.exitCode ?? prev.exitCode,
      projectId: meta.projectId || prev.projectId,
      startedAt: meta.startedAt || prev.startedAt,
    }));
  }, []);

  const goBack = () => {
    navigate(
      resolvedProjectId
        ? `/deploy?projectId=${encodeURIComponent(resolvedProjectId)}`
        : "/deploy"
    );
  };

  const handleRedeploy = async () => {
    if (!resolvedProjectId) {
      goBack();
      return;
    }
    setIsRedeploying(true);
    try {
      const { data } = await triggerDeployment(resolvedProjectId);
      const newId = data?.deploymentId ? String(data.deploymentId) : "";
      if (newId) {
        navigate(
          `/deploy/logs/${newId}?projectId=${encodeURIComponent(resolvedProjectId)}`
        );
      }
    } finally {
      setIsRedeploying(false);
    }
  };

  const runAnalysis = async (force = false) => {
    if (!deploymentId) return;
    setAnalyzing(true);
    setAiError("");
    try {
      const { data } = await analyzeDeployment(deploymentId, { force });
      setAiResult(data?.data || null);
      setAiCached(Boolean(data?.cached));
    } catch (err) {
      const msg =
        err.response?.data?.message || err.message || "AI analysis unavailable";
      setAiError(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const copyCommand = async () => {
    if (!aiResult?.suggestedCommand) return;
    try {
      await navigator.clipboard.writeText(aiResult.suggestedCommand);
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // ignore clipboard error
    }
  };

  const elapsedFormatted = formatDuration(elapsedSec * 1000) || "0s";
  const finalDurationFormatted =
    formatDuration(deploymentMeta.durationMs) || elapsedFormatted;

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

        {/* Sub-header */}
        <div className="px-6 sm:px-8 py-4 border-b border-white/[0.08] bg-[#111113] shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={goBack}
              className="p-1.5 rounded-lg text-[#71717a] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="w-px h-5 bg-white/[0.08]" />
            <div>
              <h1 className="text-[14px] font-semibold text-white flex items-center gap-2">
                <Terminal size={14} className="text-[#CFA5F5]" /> Build Logs
              </h1>
              {deploymentId && (
                <span className="text-[11px] font-mono text-[#71717a]">
                  {deploymentId}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              disabled={analyzing || !deploymentId}
              onClick={() => runAnalysis(false)}
              className={`inline-flex items-center gap-2 h-8 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                isFailed
                  ? "bg-[#CFA5F5] text-[#121214] hover:bg-[#c08ef0] shadow-[0_0_20px_rgba(207,165,245,0.28)]"
                  : "bg-[#18181B] border border-white/[0.12] text-white hover:border-[#CFA5F5]/60"
              }`}
            >
              <Sparkles size={12} className={analyzing ? "animate-spin" : ""} />
              <span>{analyzing ? "Analyzing…" : "Analyze Error with AI"}</span>
            </button>

            {status === "deployed" && deploymentMeta.url && (
              <a
                href={deploymentMeta.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 h-8 px-4 rounded-full bg-[#22c55e]/15 border border-[#22c55e]/35 text-[#4ADE80] hover:bg-[#22c55e]/25 text-xs font-semibold transition-colors"
              >
                <span>Open App</span>
                <ExternalLink size={12} />
              </a>
            )}

            {isFinished ? (
              <GlassButton
                variant="secondary"
                disabled={isRedeploying}
                onClick={handleRedeploy}
                className="h-8 px-3.5 text-xs gap-1.5"
              >
                <RotateCw size={12} className={isRedeploying ? "animate-spin" : ""} />
                {isRedeploying ? "Redeploying…" : "Redeploy"}
              </GlassButton>
            ) : (
              <GlassButton
                variant="danger"
                disabled={isStopping || !deploymentId}
                onClick={async () => {
                  if (!deploymentId) return;
                  setIsStopping(true);
                  try {
                    await stopDeploymentRequest(deploymentId);
                    handleStatusMeta({ status: "stopped" });
                  } finally {
                    setIsStopping(false);
                  }
                }}
                className="h-8 px-3 text-xs gap-1.5"
              >
                <Square size={12} />
                {isStopping ? "Stopping…" : "Stop Build"}
              </GlassButton>
            )}
          </div>
        </div>

        {/* Content */}
        <div
          className="flex-1 overflow-y-auto p-6 sm:p-8"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="max-w-[1200px] mx-auto flex flex-col h-full gap-4 min-h-0">
            {/* Prominent Deployment Status Banner */}
            {status === "deployed" && (
              <div className="rounded-2xl border border-[#22c55e]/30 bg-[#22c55e]/[0.08] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 size={18} className="text-[#4ADE80] shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-semibold text-white">
                        Deployment Live
                      </span>
                      {finalDurationFormatted && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#22c55e]/15 text-[#4ADE80]">
                          {finalDurationFormatted}
                        </span>
                      )}
                    </div>
                    {deploymentMeta.url && (
                      <a
                        href={deploymentMeta.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-[#86EFAC] hover:underline inline-flex items-center gap-1 mt-0.5 break-all"
                      >
                        <span>{deploymentMeta.url}</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
                {deploymentMeta.url && (
                  <a
                    href={deploymentMeta.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#22c55e] text-[#0b140d] text-xs font-semibold hover:bg-[#4ADE80] transition-colors shrink-0"
                  >
                    <span>Open App</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}

            {status === "failed" && (
              <div className="rounded-2xl border border-[#ef4444]/30 bg-[#ef4444]/[0.08] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <XCircle size={18} className="text-[#f87171] shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">
                        Deployment Failed
                      </span>
                      {deploymentMeta.exitCode != null && (
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#ef4444]/15 text-[#fca5a5]">
                          exit {deploymentMeta.exitCode}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#fca5a5] truncate mt-0.5">
                      {deploymentMeta.error ||
                        "Build or startup exited with an error. Review logs or run AI analysis."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={analyzing || !deploymentId}
                  onClick={() => runAnalysis(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#CFA5F5] hover:bg-[#c08ef0] text-[#121214] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Sparkles size={12} className={analyzing ? "animate-spin" : ""} />
                  <span>{analyzing ? "Analyzing…" : "Analyze Error with AI"}</span>
                </button>
              </div>
            )}

            {(status === "building" || status === "queued") && (
              <div className="rounded-2xl border border-[#CFA5F5]/25 bg-[#CFA5F5]/[0.08] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3">
                  <RefreshCw size={16} className="text-[#CFA5F5] animate-spin shrink-0" />
                  <div>
                    <span className="text-sm font-semibold text-white">
                      {status === "queued" ? "Queued for Build…" : "Building & Deploying…"}
                    </span>
                    <p className="text-xs text-[#D4D4D8]">
                      Streaming live build and runtime output
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#18181B] border border-[#CFA5F5]/25 text-[#CFA5F5] tabular-nums">
                  {elapsedFormatted}
                </span>
              </div>
            )}

            {/* AI Error Banner */}
            {aiError && (
              <div className="bg-[#18181B] border border-[#ef4444]/35 rounded-2xl px-5 py-4 flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3 text-xs text-[#fca5a5]">
                  <AlertTriangle size={15} className="text-[#ef4444] shrink-0" />
                  <span>{aiError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => runAnalysis(true)}
                  className="px-3 py-1 rounded-full bg-[#CFA5F5] text-[#121214] text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Structured AI Analysis Card */}
            {aiResult && (
              <div className="bg-[#18181B] border border-[#CFA5F5]/35 rounded-2xl p-6 space-y-5 shadow-xl shrink-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#CFA5F5]/15 border border-[#CFA5F5]/30 text-[10.5px] font-semibold text-[#CFA5F5]">
                        <Sparkles size={10} />
                        Analyzed via{" "}
                        {PROVIDER_LABELS[aiResult.provider] || aiResult.provider}
                      </span>
                      {aiResult.confidence && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#111113] border border-white/10 text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                          {aiResult.confidence} confidence
                        </span>
                      )}
                      {aiCached && (
                        <span className="px-2 py-0.5 rounded-full bg-white/[0.05] text-[10px] text-[#71717A]">
                          Cached
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-white">
                      {aiResult.summary}
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => runAnalysis(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111113] border border-white/[0.12] hover:border-[#CFA5F5]/50 text-[11px] font-medium text-[#D4D4D8] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw size={11} className={analyzing ? "animate-spin" : ""} />
                    <span>Re-analyze</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 bg-[#111113] border border-white/[0.06] rounded-xl p-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#CFA5F5] font-semibold mb-1.5">
                      Root Cause
                    </p>
                    <p className="text-xs text-[#E4E4E7] leading-relaxed font-mono">
                      {aiResult.rootCause}
                    </p>
                  </div>

                  <div className="lg:col-span-7 bg-[#111113] border border-white/[0.06] rounded-xl p-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#CFA5F5] font-semibold mb-2">
                      How to Fix
                    </p>
                    <ol className="space-y-1.5 text-xs text-[#D4D4D8]">
                      {(aiResult.fixSteps || []).map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-4 h-4 rounded-full bg-[#CFA5F5]/15 text-[#CFA5F5] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {aiResult.suggestedCommand && (
                  <div className="bg-[#111113] border border-white/[0.08] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[#71717A] block mb-0.5">
                        Suggested Command
                      </span>
                      <code className="text-xs font-mono text-[#CFA5F5] break-all">
                        {aiResult.suggestedCommand}
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={copyCommand}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#18181B] border border-white/[0.12] hover:border-[#CFA5F5]/50 text-[11px] font-medium text-white shrink-0 cursor-pointer"
                    >
                      {copiedCmd ? (
                        <Check size={12} className="text-[#4ADE80]" />
                      ) : (
                        <Copy size={12} />
                      )}
                      <span>{copiedCmd ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Single-chrome Terminal Card */}
            <div className="bg-[#09090b] border border-white/[0.08] rounded-2xl flex-1 flex flex-col min-h-[400px] overflow-hidden">
              <ErrorBoundary fallbackTitle="Log terminal failed to render">
                <TerminalLogs
                  deploymentId={deploymentId}
                  onErrorDetect={() => setHasError(true)}
                  onStatusMeta={handleStatusMeta}
                />
              </ErrorBoundary>
            </div>

            {/* Follow-up AI chat button */}
            <div className="flex justify-end shrink-0">
              <GlassButton
                variant={isFailed ? "danger" : "secondary"}
                onClick={() => setIsAIModalOpen(true)}
                className="h-9 px-4 gap-2"
              >
                <Sparkles size={14} />
                {isFailed ? "Ask AI Follow-up" : "Open AI Assistant"}
              </GlassButton>
            </div>

            <AIModal
              deploymentId={deploymentId}
              isOpen={isAIModalOpen}
              onClose={() => setIsAIModalOpen(false)}
            />
          </div>
        </div>
      </PageWrapper>
    </div>
  );
};

export default DeploymentLogsPage;
