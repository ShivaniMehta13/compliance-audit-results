import React from "react";

interface StatusBadgeProps {
  type: "compliance" | "verification" | "severity" | "integrity" | "boolean" | "generic";
  value: string | boolean | null | undefined;
  id?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, value, id }) => {
  if (value === null || value === undefined || value === "") {
    return <span id={id} className="text-xs text-neutral-400 font-mono">—</span>;
  }

  const str = String(value).trim();
  const lower = str.toLowerCase();

  let bgClass = "bg-neutral-100 text-neutral-700 border-neutral-200";

  if (type === "compliance") {
    if (lower.includes("compliant") && !lower.includes("non") && !lower.includes("not")) {
      bgClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
    } else if (lower.includes("violation") || lower.includes("non_compliant") || lower.includes("non-compliant") || lower.includes("failed")) {
      bgClass = "bg-rose-50 text-rose-700 border-rose-200";
    } else if (lower.includes("pending") || lower.includes("review") || lower.includes("warn")) {
      bgClass = "bg-amber-50 text-amber-700 border-amber-200";
    } else {
      bgClass = "bg-neutral-100 text-neutral-700 border-neutral-200";
    }
  } else if (type === "verification") {
    if (lower.includes("not_required") || lower.includes("not required") || lower.includes("n/a") || lower.includes("exempt")) {
      bgClass = "bg-neutral-100 text-neutral-600 border-neutral-200";
    } else if (lower.includes("verified") || lower.includes("pass") || lower.includes("passed") || lower.includes("valid")) {
      bgClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
    } else if (lower.includes("failed") || lower.includes("rejected") || lower.includes("unverified")) {
      bgClass = "bg-rose-50 text-rose-700 border-rose-200";
    } else if (lower.includes("pending") || lower.includes("review")) {
      bgClass = "bg-amber-50 text-amber-700 border-amber-200";
    } else {
      bgClass = "bg-neutral-100 text-neutral-700 border-neutral-200";
    }
  } else if (type === "severity") {
    if (lower.includes("critical") || lower === "p0") {
      bgClass = "bg-rose-100/70 text-rose-800 border-rose-300 font-semibold";
    } else if (lower.includes("high") || lower === "p1") {
      bgClass = "bg-rose-50 text-rose-700 border-rose-200";
    } else if (lower.includes("medium") || lower.includes("moderate") || lower === "p2") {
      bgClass = "bg-amber-50 text-amber-700 border-amber-200";
    } else if (lower.includes("low") || lower.includes("minor") || lower.includes("info") || lower === "p3") {
      bgClass = "bg-slate-50 text-slate-700 border-slate-200";
    } else {
      bgClass = "bg-neutral-100 text-neutral-700 border-neutral-200";
    }
  } else if (type === "integrity") {
    if (lower.includes("valid") || lower.includes("intact") || lower.includes("verified") || lower.includes("pass")) {
      bgClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
    } else if (lower.includes("compromised") || lower.includes("tampered") || lower.includes("invalid") || lower.includes("failed")) {
      bgClass = "bg-rose-50 text-rose-700 border-rose-200";
    } else if (lower.includes("unverified") || lower.includes("unknown") || lower.includes("partial")) {
      bgClass = "bg-amber-50 text-amber-700 border-amber-200";
    } else {
      bgClass = "bg-neutral-100 text-neutral-700 border-neutral-200";
    }
  } else if (type === "boolean") {
    if (value === true || lower === "true" || lower === "yes") {
      return (
        <span
          id={id}
          className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
        >
          Yes
        </span>
      );
    } else if (value === false || lower === "false" || lower === "no") {
      return (
        <span
          id={id}
          className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200"
        >
          No
        </span>
      );
    }
  }

  // Format label to clean display
  const displayStr = str.replace(/_/g, " ").toUpperCase();

  return (
    <span
      id={id}
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium tracking-wide border ${bgClass}`}
    >
      {displayStr}
    </span>
  );
};
