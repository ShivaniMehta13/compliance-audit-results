import React from "react";
import { SummaryStats } from "../types";

interface SummaryCardsProps {
  stats: SummaryStats | null;
  isLoading?: boolean;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ stats, isLoading = false }) => {
  const cards = [
    {
      id: "stat-card-total",
      label: "Total Results",
      value: stats ? stats.total.toLocaleString() : "—",
      subtext: "All logged audit events",
    },
    {
      id: "stat-card-violations",
      label: "Violations",
      value: stats ? stats.violations.toLocaleString() : "—",
      subtext: "Non-compliant / failed",
      highlight: "text-rose-700",
    },
    {
      id: "stat-card-compliant",
      label: "Compliant",
      value: stats ? stats.compliant.toLocaleString() : "—",
      subtext: "Passed policy checks",
      highlight: "text-emerald-700",
    },
    {
      id: "stat-card-pending",
      label: "Pending Verification",
      value: stats ? stats.pending_verification.toLocaleString() : "—",
      subtext: "Awaiting review",
      highlight: "text-amber-700",
    },
  ];

  return (
    <div id="compliance-summary-row" className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {cards.map((card) => (
        <div
          key={card.id}
          id={card.id}
          className="bg-white border border-neutral-200 rounded-lg p-3.5 shadow-2xs transition-colors"
        >
          <div className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            {card.label}
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span
              className={`text-xl sm:text-2xl font-semibold tracking-tight ${
                card.highlight || "text-neutral-900"
              }`}
            >
              {isLoading && !stats ? (
                <span className="inline-block w-12 h-6 bg-neutral-100 animate-pulse rounded"></span>
              ) : (
                card.value
              )}
            </span>
          </div>
          <p className="text-[11px] text-neutral-400 mt-0.5">{card.subtext}</p>
        </div>
      ))}
    </div>
  );
};
