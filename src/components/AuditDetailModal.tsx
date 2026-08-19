import React, { useEffect, useState } from "react";
import {
  X,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Code2,
} from "lucide-react";
import { ComplianceAuditResult } from "../types";
import { StatusBadge } from "./StatusBadge";

interface AuditDetailDrawerProps {
  resultId: string | null;
  onClose: () => void;
}

export const AuditDetailModal: React.FC<AuditDetailDrawerProps> = ({
  resultId,
  onClose,
}) => {
  const [data, setData] = useState<ComplianceAuditResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Collapsible states for JSON sections
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({
    issues: false,
    missing_evidence: false,
    evidence_json: true, // collapse large raw evidence json by default
  });

  useEffect(() => {
    if (!resultId) {
      setData(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    fetch(`/api/compliance-audit-results/${resultId}`)
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP error ${res.status}`);
        }
        return res.json();
      })
      .then((json) => {
        if (isMounted) {
          setData(json);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load record details");
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [resultId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!resultId) return null;

  const toggleSection = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text: string, key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZoneName: "short",
      });
    } catch {
      return dateStr;
    }
  };

  const renderJsonField = (title: string, value: any, fieldKey: string) => {
    const isFieldCollapsed = Boolean(collapsed[fieldKey]);
    const isNullOrEmpty =
      value === null ||
      value === undefined ||
      (typeof value === "object" && Object.keys(value).length === 0 && (!Array.isArray(value) || value.length === 0));

    const formatted = !isNullOrEmpty
      ? typeof value === "object"
        ? JSON.stringify(value, null, 2)
        : String(value)
      : "null";

    const itemCount =
      value && typeof value === "object"
        ? Array.isArray(value)
          ? `${value.length} items`
          : `${Object.keys(value).length} keys`
        : null;

    return (
      <div className="border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50/50">
        <div
          onClick={() => toggleSection(fieldKey)}
          className="flex items-center justify-between px-3.5 py-2.5 bg-neutral-100/60 hover:bg-neutral-100 cursor-pointer select-none transition-colors"
        >
          <div className="flex items-center gap-2">
            {isFieldCollapsed ? (
              <ChevronRight className="w-4 h-4 text-neutral-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-neutral-500" />
            )}
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-700">
              {title}
            </span>
            {itemCount && (
              <span className="text-[11px] font-mono text-neutral-500 bg-neutral-200/60 px-1.5 py-0.2 rounded">
                {itemCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isNullOrEmpty && (
              <button
                type="button"
                onClick={(e) => copyToClipboard(formatted, fieldKey, e)}
                className="inline-flex items-center text-xs text-neutral-500 hover:text-neutral-900 transition-colors px-1.5 py-0.5 rounded hover:bg-neutral-200/60"
                title="Copy JSON to clipboard"
              >
                {copiedKey === fieldKey ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1" />
                    Copy
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {!isFieldCollapsed && (
          <div className="p-3 bg-white border-t border-neutral-200">
            {isNullOrEmpty ? (
              <div className="text-xs text-neutral-400 font-mono py-1">
                No {title.toLowerCase()} recorded
              </div>
            ) : (
              <pre className="text-xs font-mono bg-neutral-900 text-neutral-100 p-3.5 rounded-md overflow-x-auto max-h-64 leading-relaxed">
                {formatted}
              </pre>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      id="audit-detail-backdrop"
      className="fixed inset-0 z-50 bg-neutral-900/30 backdrop-blur-2xs flex justify-end transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        id="audit-detail-drawer"
        className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-neutral-200 overflow-hidden animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between bg-white sticky top-0 z-20">
          <div>
            <h2 id="audit-detail-title" className="text-lg font-bold text-neutral-900">
              Audit Details
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs font-mono text-neutral-500 truncate max-w-[280px]">
                {resultId}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(resultId, "drawer-id")}
                className="text-neutral-400 hover:text-neutral-700 p-0.5"
                title="Copy Record ID"
              >
                {copiedKey === "drawer-id" ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
          <button
            type="button"
            id="audit-detail-close-btn"
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-md transition-colors"
            title="Close Drawer (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-7 text-sm text-neutral-800">
          {isLoading && (
            <div id="audit-detail-loading" className="flex flex-col items-center justify-center py-20 text-neutral-500">
              <div className="w-6 h-6 border-2 border-neutral-300 border-t-neutral-800 rounded-full animate-spin mb-3"></div>
              <p className="text-sm font-medium">Loading record details...</p>
            </div>
          )}

          {error && !isLoading && (
            <div id="audit-detail-error" className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Failed to load record</p>
                <p className="text-xs text-rose-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {data && !isLoading && (
            <>
              {/* 1. Basic Information */}
              <div id="detail-section-basic" className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-1.5">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                  <div>
                    <span className="block text-xs text-neutral-500">ID</span>
                    <span className="font-mono text-xs text-neutral-900 break-all select-all font-medium">
                      {data.id}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Agent Name</span>
                    <span className="text-neutral-900 font-medium">
                      {data.agent_name || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Action ID</span>
                    <span className="font-mono text-xs text-neutral-900 break-all select-all">
                      {data.action_id || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Evidence ID</span>
                    <span className="font-mono text-xs text-neutral-900 break-all select-all">
                      {data.evidence_id || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Action Type</span>
                    <span className="text-neutral-900 font-medium">
                      {data.action_type || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Route</span>
                    <span className="font-mono text-xs text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                      {data.route}
                    </span>
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs text-neutral-500">Action Timestamp</span>
                    <span className="text-neutral-800 font-mono text-xs">
                      {formatDate(data.action_timestamp)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Compliance */}
              <div id="detail-section-compliance" className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-1.5">
                  Compliance
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                  <div>
                    <span className="block text-xs text-neutral-500 mb-1">Compliance Status</span>
                    <StatusBadge type="compliance" value={data.compliance_status} />
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500 mb-1">Verification Status</span>
                    <StatusBadge type="verification" value={data.verification_status} />
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Policy ID</span>
                    <span className="font-mono text-xs text-neutral-900">
                      {data.policy_id || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Policy Version</span>
                    <span className="text-neutral-900 text-xs">
                      {data.policy_version || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Violation Type</span>
                    <span className="text-neutral-900 font-medium">
                      {data.violation_type || "—"}
                    </span>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500 mb-1">Severity</span>
                    <StatusBadge type="severity" value={data.severity} />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="block text-xs text-neutral-500 mb-1">Decision Supported</span>
                    <StatusBadge type="boolean" value={data.decision_supported} />
                  </div>
                </div>
              </div>

              {/* 3. Verification */}
              <div id="detail-section-verification" className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-1.5">
                  Verification
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="block text-xs text-neutral-500 mb-1">Evidence Integrity</span>
                    <StatusBadge type="integrity" value={data.evidence_integrity} />
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Reason</span>
                    <p className="mt-1 text-xs text-neutral-800 bg-neutral-50 p-3 rounded-md border border-neutral-200 whitespace-pre-wrap leading-relaxed">
                      {data.reason || "—"}
                    </p>
                  </div>

                  <div>
                    <span className="block text-xs text-neutral-500">Verification Reason</span>
                    <p className="mt-1 text-xs text-neutral-800 bg-neutral-50 p-3 rounded-md border border-neutral-200 whitespace-pre-wrap leading-relaxed">
                      {data.verification_reason || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* 4. Evidence (Collapsible JSONB) */}
              <div id="detail-section-evidence" className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-1.5">
                  Evidence
                </h3>
                <div className="space-y-2.5">
                  {renderJsonField("Issues", data.issues, "issues")}
                  {renderJsonField("Missing Evidence", data.missing_evidence, "missing_evidence")}
                  {renderJsonField("Evidence JSON", data.evidence_json, "evidence_json")}
                </div>
              </div>

              {/* 5. Timestamps */}
              <div id="detail-section-timestamps" className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 border-b border-neutral-200 pb-1.5">
                  Timestamps
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <span className="block text-neutral-500">Created At</span>
                    <span className="text-neutral-800 font-mono">
                      {formatDate(data.created_at)}
                    </span>
                  </div>

                  <div>
                    <span className="block text-neutral-500">Verified At</span>
                    <span className="text-neutral-800 font-mono">
                      {formatDate(data.verified_at)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-6 py-3.5 border-t border-neutral-200 bg-neutral-50 flex items-center justify-end">
          <button
            type="button"
            id="audit-detail-bottom-close-btn"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-neutral-700 bg-white border border-neutral-300 rounded-md hover:bg-neutral-100 transition-colors shadow-2xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
