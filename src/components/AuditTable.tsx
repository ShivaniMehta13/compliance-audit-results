import React from "react";
import { ComplianceAuditResult } from "../types";
import { StatusBadge } from "./StatusBadge";
import { ChevronRight } from "lucide-react";

interface AuditTableProps {
  records: ComplianceAuditResult[];
  onSelectRow: (id: string) => void;
  selectedId?: string | null;
}

export const AuditTable: React.FC<AuditTableProps> = ({
  records,
  onSelectRow,
  selectedId,
}) => {
  const formatDateTime = (dateStr: string | null | undefined) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      id="compliance-audit-table-wrapper"
      className="border border-neutral-200 rounded-lg bg-white shadow-2xs overflow-hidden"
    >
      <div className="overflow-x-auto max-h-[calc(100vh-280px)]">
        <table id="compliance-audit-table" className="w-full text-left border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-neutral-50/95 backdrop-blur-xs border-b border-neutral-200">
            <tr className="text-neutral-600 font-semibold text-xs uppercase tracking-wider">
              <th className="py-3 px-4 whitespace-nowrap w-44">Created At</th>
              <th className="py-3 px-4 whitespace-nowrap w-36">Agent</th>
              <th className="py-3 px-4 whitespace-nowrap w-44">Action ID</th>
              <th className="py-3 px-4 whitespace-nowrap w-32">Compliance</th>
              <th className="py-3 px-4 whitespace-nowrap w-32">Verification</th>
              <th className="py-3 px-4 whitespace-nowrap w-28">Severity</th>
              <th className="py-3 px-4 whitespace-nowrap w-36">Route</th>
              <th className="py-3 px-4 whitespace-nowrap min-w-[160px]">Violation</th>
              <th className="py-3 px-3 text-right w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200/80 text-neutral-800">
            {records.map((record) => {
              const isSelected = selectedId === record.id;
              return (
                <tr
                  key={record.id}
                  id={`audit-row-${record.id}`}
                  onClick={() => onSelectRow(record.id)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectRow(record.id);
                    }
                  }}
                  className={`cursor-pointer transition-colors hover:bg-neutral-50/90 focus:outline-none focus:bg-neutral-50 ${
                    isSelected ? "bg-neutral-100/70" : ""
                  }`}
                >
                  {/* Created At */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-neutral-600 font-mono text-xs">
                    {formatDateTime(record.created_at)}
                  </td>

                  {/* Agent */}
                  <td
                    className="py-3.5 px-4 whitespace-nowrap font-medium text-neutral-900 truncate max-w-[150px]"
                    title={record.agent_name || ""}
                  >
                    {record.agent_name || "—"}
                  </td>

                  {/* Action ID */}
                  <td
                    className="py-3.5 px-4 whitespace-nowrap font-mono text-xs text-neutral-600 truncate max-w-[180px]"
                    title={record.action_id || ""}
                  >
                    {record.action_id || "—"}
                  </td>

                  {/* Compliance */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge type="compliance" value={record.compliance_status} />
                  </td>

                  {/* Verification */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge type="verification" value={record.verification_status} />
                  </td>

                  {/* Severity */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge type="severity" value={record.severity} />
                  </td>

                  {/* Route */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className="font-mono text-xs bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded border border-neutral-200 inline-block max-w-[150px] truncate align-middle"
                      title={record.route}
                    >
                      {record.route}
                    </span>
                  </td>

                  {/* Violation */}
                  <td
                    className="py-3.5 px-4 text-neutral-700 truncate max-w-[220px]"
                    title={record.violation_type || "None"}
                  >
                    {record.violation_type ? (
                      <span className="text-neutral-900 font-medium">{record.violation_type}</span>
                    ) : (
                      <span className="text-neutral-400 font-mono text-xs">—</span>
                    )}
                  </td>

                  {/* Row Indicator */}
                  <td className="py-3.5 px-3 text-right whitespace-nowrap text-neutral-400">
                    <ChevronRight className="w-4 h-4 inline-block text-neutral-400" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
