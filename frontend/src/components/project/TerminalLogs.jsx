import { useState, useEffect, useRef, useCallback } from "react";
import { RefreshCw, CheckCircle2, XCircle, ArrowDown, Copy, Check } from "lucide-react";
import { io as socketIO } from "socket.io-client";
import { getDeploymentLogs, SOCKET_ORIGIN, TOKEN_STORAGE_KEY, DEMO_TOKEN } from "../../api/api";

const ESC = String.fromCharCode(27);
const ANSI_RE = new RegExp(
  `${ESC}\\[[0-9;]*[a-zA-Z]|\\[(?:[0-9]{1,3}(?:;[0-9]{1,3})*)m`,
  "g"
);

function stripAnsi(text) {
  return String(text ?? "").replace(ANSI_RE, "");
}

const BENIGN_WARNING_RE =
  /Some chunks are larger|dynamic import will not move|npm warn|deprecated|\(!\)|chunkSizeWarningLimit/i;

const FATAL_ERROR_RE =
  /\[ERROR\]|ERR!|SyntaxError|TypeError|ReferenceError|ModuleNotFound|ENOENT|EADDRINUSE|exit code|fatal|Deployment failed|Process exited unexpectedly/i;

function classifyMessage(cleanText, stream = "", level = "") {
  if (/Deployment live at\s+https?:\/\//i.test(cleanText)) return "success";
  if (BENIGN_WARNING_RE.test(cleanText) || level === "warn") return "warn";
  if (level === "error" || FATAL_ERROR_RE.test(cleanText)) return "error";
  if (stream === "stderr" && cleanText.trim()) return "warn";
  return "info";
}

function normalizeStatus(raw) {
  const s = String(raw || "").toLowerCase();
  if (s === "running" || s === "success" || s === "deployed") return "deployed";
  if (s === "failed") return "failed";
  if (s === "stopped") return "stopped";
  if (s === "building" || s === "rolling_back") return "building";
  if (s === "queued") return "queued";
  return s;
}

function parseChunkLine(chunk) {
  const message = stripAnsi(chunk?.text ?? chunk ?? "");
  const stream = String(chunk?.stream || "").toLowerCase();
  const type = classifyMessage(message, stream);
  const ts = chunk?.timestamp ? new Date(chunk.timestamp) : new Date();
  return {
    seq: typeof chunk?.seq === "number" ? chunk.seq : null,
    type,
    time: ts.toLocaleTimeString(),
    message,
  };
}

function normalizeSocketLine(payload) {
  const message = stripAnsi(payload?.message || "");
  const level = (payload?.level || "info").toLowerCase();
  const stream = (payload?.stream || "").toLowerCase();
  const type = classifyMessage(message, stream, level);
  const ts = payload?.timestamp ? new Date(payload.timestamp) : new Date();
  return {
    seq: typeof payload?.seq === "number" ? payload.seq : null,
    type,
    time: ts.toLocaleTimeString(),
    message,
  };
}

let sharedSocket = null;

const getSharedSocket = () => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
  if (!sharedSocket) {
    sharedSocket = socketIO(SOCKET_ORIGIN, {
      withCredentials: true,
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      autoConnect: false,
    });
  } else {
    sharedSocket.auth = { token };
  }
  return sharedSocket;
};

export default function TerminalLogs({
  deploymentId,
  onErrorDetect,
  onComplete,
  onStatusChange,
  onStatusMeta,
}) {
  const [logs, setLogs] = useState([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [streamStatus, setStreamStatus] = useState("building");
  const [loadError, setLoadError] = useState("");
  const [copiedLogs, setCopiedLogs] = useState(false);

  const messagesEndRef = useRef(null);
  const lastSeqRef = useRef(0);
  const seenSeqRef = useRef(new Set());
  const streamStatusRef = useRef("building");

  const updateStatus = useCallback(
    (meta) => {
      const normalized = normalizeStatus(meta?.status);
      if (normalized) {
        streamStatusRef.current = normalized;
        setStreamStatus(normalized);
        if (["deployed", "failed", "stopped"].includes(normalized)) {
          setIsStreaming(false);
        }
        if (normalized === "failed" && onErrorDetect) {
          onErrorDetect();
        }
        if (onStatusChange) onStatusChange(normalized);
      }
      if (onStatusMeta) onStatusMeta({ ...meta, status: normalized || meta?.status });
    },
    [onErrorDetect, onStatusChange, onStatusMeta]
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const appendEntries = useCallback(
    (entries) => {
      if (!entries.length) return;
      let detectedError = false;
      let detectedLiveUrl = null;
      const fresh = [];

      for (const entry of entries) {
        if (entry.seq !== null) {
          if (seenSeqRef.current.has(entry.seq)) continue;
          seenSeqRef.current.add(entry.seq);
          if (entry.seq > lastSeqRef.current) {
            lastSeqRef.current = entry.seq;
          }
        }
        if (entry.type === "error") {
          detectedError = true;
        }
        const liveMatch = entry.message.match(/Deployment live at\s+(https?:\/\/[^\s]+)/i);
        if (liveMatch) {
          detectedLiveUrl = liveMatch[1];
        }
        fresh.push(entry);
      }

      if (fresh.length > 0) {
        setLogs((prev) => [...prev, ...fresh]);
      }
      if (detectedError && onErrorDetect) {
        onErrorDetect();
      }
      if (detectedLiveUrl && streamStatusRef.current !== "failed") {
        updateStatus({ status: "deployed", url: detectedLiveUrl });
      }
    },
    [onErrorDetect, updateStatus]
  );

  useEffect(() => {
    if (!deploymentId) return undefined;

    let cancelled = false;
    lastSeqRef.current = 0;
    seenSeqRef.current = new Set();
    streamStatusRef.current = "building";

    const token = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
    const isDemoMode = token === DEMO_TOKEN;

    const fetchChunks = async (afterSeq = 0) => {
      if (isDemoMode) {
        if (afterSeq === 0) {
          setLoadError("");
          setLogs([]);
          appendEntries([
            { seq: 1, type: "info", time: new Date().toLocaleTimeString(), message: "[SYSTEM] Demo deployment pipeline initialized" },
            { seq: 2, type: "info", time: new Date().toLocaleTimeString(), message: "[STDOUT] Installing dependencies & building bundle..." },
            { seq: 3, type: "success", time: new Date().toLocaleTimeString(), message: "[STDOUT] Deployment live at http://localhost:3101" },
          ]);
          updateStatus({ status: "deployed", url: "http://localhost:3101", durationMs: 4200 });
        }
        return;
      }

      try {
        const { data } = await getDeploymentLogs(deploymentId, afterSeq, 500);
        if (cancelled) return;
        if (afterSeq === 0) {
          setLoadError("");
          setLogs([]);
        }
        const rows = Array.isArray(data?.data) ? data.data : [];
        appendEntries(rows.map(parseChunkLine));
        if (typeof data?.lastSeq === "number" && data.lastSeq > lastSeqRef.current) {
          lastSeqRef.current = data.lastSeq;
        }
        if (data?.status) {
          updateStatus({
            status: data.status,
            url: data.url || null,
            startedAt: data.startedAt || null,
            finishedAt: data.finishedAt || null,
            durationMs: data.buildDuration || null,
            error: data.error || null,
            projectId: data.projectId || null,
          });
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            e.response?.data?.message || e.message || "Failed to load logs"
          );
        }
      }
    };

    void fetchChunks(0);

    if (isDemoMode) {
      return () => {
        cancelled = true;
      };
    }

    const socket = getSharedSocket();
    if (!socket.connected) {
      socket.connect();
    } else {
      socket.emit("join:deployment", deploymentId);
    }

    const handleConnect = () => {
      socket.emit("join:deployment", deploymentId);
      if (lastSeqRef.current > 0) {
        void fetchChunks(lastSeqRef.current);
      }
    };

    const handleLogLine = (payload) => {
      appendEntries([normalizeSocketLine(payload)]);
    };

    const handleStatusEvent = (payload) => {
      if (!payload || (payload.deploymentId && String(payload.deploymentId) !== String(deploymentId))) {
        return;
      }
      updateStatus(payload);
    };

    const handleLogComplete = (payload) => {
      setIsStreaming(false);
      if (payload?.exitCode && payload.exitCode !== 0 && streamStatusRef.current !== "deployed") {
        updateStatus({ status: "failed", exitCode: payload.exitCode });
      }
      if (onComplete) onComplete();
    };

    const handleSocketError = (err) => {
      if (!cancelled) {
        setLoadError(err?.message || "Unauthorized or failed log stream");
      }
    };

    const handleConnectError = (err) => {
      if (!cancelled && err?.message?.toLowerCase().includes("auth")) {
        setLoadError(err.message);
      }
    };

    socket.on("connect", handleConnect);
    socket.on("log:line", handleLogLine);
    socket.on("deployment-status", handleStatusEvent);
    socket.on("deployment:status", handleStatusEvent);
    socket.on("log:complete", handleLogComplete);
    socket.on("socket:error", handleSocketError);
    socket.on("connect_error", handleConnectError);

    return () => {
      cancelled = true;
      socket.emit("leave:deployment", deploymentId);
      socket.off("connect", handleConnect);
      socket.off("log:line", handleLogLine);
      socket.off("deployment-status", handleStatusEvent);
      socket.off("deployment:status", handleStatusEvent);
      socket.off("log:complete", handleLogComplete);
      socket.off("socket:error", handleSocketError);
      socket.off("connect_error", handleConnectError);
    };
  }, [deploymentId, appendEntries, onComplete, updateStatus]);

  const handleCopyLogs = async () => {
    try {
      const text = logs.map((l) => `${l.time} ${l.message}`).join("\n");
      await navigator.clipboard.writeText(text);
      setCopiedLogs(true);
      window.setTimeout(() => setCopiedLogs(false), 1800);
    } catch {
      // ignore clipboard failure
    }
  };

  const getLogColor = (type) => {
    switch (type) {
      case "error": return "text-[#ef4444]";
      case "warn": return "text-[#eab308]";
      case "success": return "text-[#22c55e]";
      default: return "text-[#a1a1aa]";
    }
  };

  const getLogPrefix = (type) => {
    switch (type) {
      case "error": return "ERR";
      case "warn": return "WRN";
      case "success": return "OK ";
      default: return "LOG";
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#09090b] overflow-hidden">
      {/* Single Clean Terminal Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#111113] border-b border-white/[0.06] shrink-0 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[13px] font-medium text-[#E4E4E7]">
            Build Logs
          </span>
          {streamStatus === "failed" ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#ef4444]/15 text-[#ef4444] text-[11px] font-medium">
              <XCircle size={11} /> Failed
            </span>
          ) : isStreaming ? (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#CFA5F5]/15 text-[#CFA5F5] text-[11px] font-medium">
              <RefreshCw size={11} className="animate-spin" /> Live
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#22c55e]/15 text-[#22c55e] text-[11px] font-medium">
              <CheckCircle2 size={11} /> Completed
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {loadError && (
            <span className="text-[12px] text-[#ef4444] max-w-[200px] truncate">
              {loadError}
            </span>
          )}
          <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
            {logs.length} lines
          </span>
          <button
            type="button"
            onClick={handleCopyLogs}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-[#D4D4D8] hover:text-white transition-colors cursor-pointer disabled:opacity-40"
          >
            {copiedLogs ? <Check size={11} className="text-[#22c55e]" /> : <Copy size={11} />}
            <span>{copiedLogs ? "Copied" : "Copy Logs"}</span>
          </button>
        </div>
      </div>

      {/* Log Lines */}
      <div className="flex-1 overflow-y-auto px-2 py-4 min-h-0" style={{ scrollbarWidth: "thin" }}>
        {logs.map((log, index) => (
          <div
            key={`${log.seq ?? index}-${log.time}`}
            className="flex gap-4 mb-1 py-0.5 px-2 rounded-md hover:bg-white/[0.02] transition-colors group font-mono"
          >
            <span className="text-[12px] text-[#3f3f46] min-w-[32px] text-right select-none tabular-nums">
              {index + 1}
            </span>
            <span className="text-[12px] text-[#71717a] min-w-[70px] tabular-nums">
              {log.time}
            </span>
            <span className={`text-[12px] min-w-[32px] font-medium ${getLogColor(log.type)}`}>
              {getLogPrefix(log.type)}
            </span>
            <span
              className={`flex-1 text-[13px] leading-relaxed break-all ${
                log.type === "error"
                  ? "font-medium text-[#ef4444]"
                  : log.type === "success"
                  ? "font-medium text-[#4ADE80]"
                  : log.type === "warn"
                  ? "text-[#eab308]"
                  : "text-[#d4d4d8]"
              }`}
            >
              {log.message}
            </span>
          </div>
        ))}

        {isStreaming && !["deployed", "failed", "stopped"].includes(streamStatus) && (
          <div className="flex gap-4 px-2 py-1 items-center">
            <span className="text-[12px] text-[#3f3f46] min-w-[32px] text-right">{logs.length + 1}</span>
            <span className="text-[12px] text-[#71717a] min-w-[70px]">--:--:--</span>
            <span className="text-[12px] min-w-[32px] text-[#CFA5F5]">...</span>
            <span className="inline-block w-2 h-3.5 bg-[#CFA5F5] animate-pulse rounded-sm" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer scroll shortcut */}
      <div className="py-2 px-4 bg-[#111113] border-t border-white/[0.06] flex justify-end items-center shrink-0">
        <button
          type="button"
          onClick={scrollToBottom}
          className="text-[12px] text-[#71717a] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowDown size={12} /> Scroll to bottom
        </button>
      </div>
    </div>
  );
}
