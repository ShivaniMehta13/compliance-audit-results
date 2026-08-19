import React from "react";
import { Search, X, RotateCcw } from "lucide-react";
import { FilterOptions, FilterState } from "../types";

interface FiltersProps {
  filters: FilterState;
  options: FilterOptions;
  onChange: (newFilters: FilterState) => void;
  onClear: () => void;
  isLoading?: boolean;
}

export const Filters: React.FC<FiltersProps> = ({
  filters,
  options,
  onChange,
  onClear,
  isLoading = false,
}) => {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.agent_name) ||
    Boolean(filters.compliance_status) ||
    Boolean(filters.verification_status) ||
    Boolean(filters.severity) ||
    Boolean(filters.route);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...filters,
      search: e.target.value,
    });
  };

  const handleSelectChange = (key: keyof FilterState) => (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    onChange({
      ...filters,
      [key]: e.target.value,
    });
  };

  return (
    <div id="compliance-filters-bar" className="bg-white border border-neutral-200 rounded-lg p-4 mb-4 shadow-2xs">
      <div className="flex flex-col gap-3">
        {/* First Row: Wide Search + Agent + Compliance + Verification */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          {/* Search input with large width */}
          <div className="sm:col-span-2 lg:col-span-5 relative">
            <label htmlFor="filter-search-input" className="sr-only">
              Search
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 pointer-events-none" />
              <input
                id="filter-search-input"
                type="text"
                placeholder="Search by action, agent, policy, violation or reason..."
                value={filters.search}
                onChange={handleTextChange}
                disabled={isLoading}
                className="w-full pl-9 pr-8 py-2 text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-800 text-neutral-900 placeholder:text-neutral-400 transition-colors"
              />
              {filters.search && (
                <button
                  type="button"
                  id="filter-search-clear-btn"
                  onClick={() => onChange({ ...filters, search: "" })}
                  className="absolute right-2.5 text-neutral-400 hover:text-neutral-600 p-1"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Agent Filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-agent-select" className="sr-only">
              Agent Name
            </label>
            <select
              id="filter-agent-select"
              value={filters.agent_name}
              onChange={handleSelectChange("agent_name")}
              disabled={isLoading}
              className="w-full px-3 py-2 text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-800 text-neutral-900 transition-colors"
            >
              <option value="">All Agents</option>
              {options.agent_names.map((agent) => (
                <option key={agent} value={agent}>
                  {agent}
                </option>
              ))}
            </select>
          </div>

          {/* Compliance Filter */}
          <div className="lg:col-span-3">
            <label htmlFor="filter-compliance-select" className="sr-only">
              Compliance Status
            </label>
            <select
              id="filter-compliance-select"
              value={filters.compliance_status}
              onChange={handleSelectChange("compliance_status")}
              disabled={isLoading}
              className="w-full px-3 py-2 text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-800 text-neutral-900 transition-colors"
            >
              <option value="">All Compliance Statuses</option>
              {options.compliance_statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Verification Filter */}
          <div className="lg:col-span-2">
            <label htmlFor="filter-verification-select" className="sr-only">
              Verification Status
            </label>
            <select
              id="filter-verification-select"
              value={filters.verification_status}
              onChange={handleSelectChange("verification_status")}
              disabled={isLoading}
              className="w-full px-3 py-2 text-sm bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-800 text-neutral-900 transition-colors"
            >
              <option value="">All Verification</option>
              {options.verification_statuses.map((vStatus) => (
                <option key={vStatus} value={vStatus}>
                  {vStatus}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Second Row: Severity + Route + Clear Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-neutral-100">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Severity Filter */}
            <div className="w-full sm:w-48">
              <label htmlFor="filter-severity-select" className="sr-only">
                Severity
              </label>
              <select
                id="filter-severity-select"
                value={filters.severity}
                onChange={handleSelectChange("severity")}
                disabled={isLoading}
                className="w-full px-3 py-1.5 text-xs bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-800 text-neutral-900 transition-colors"
              >
                <option value="">All Severities</option>
                {options.severities.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev}
                  </option>
                ))}
              </select>
            </div>

            {/* Route Filter */}
            <div className="w-full sm:w-56">
              <label htmlFor="filter-route-select" className="sr-only">
                Route
              </label>
              <select
                id="filter-route-select"
                value={filters.route}
                onChange={handleSelectChange("route")}
                disabled={isLoading}
                className="w-full px-3 py-1.5 text-xs bg-neutral-50 hover:bg-neutral-100/60 focus:bg-white border border-neutral-200 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-800 text-neutral-900 transition-colors"
              >
                <option value="">All Routes</option>
                {options.routes.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          <div>
            <button
              type="button"
              id="filter-clear-all-btn"
              onClick={onClear}
              disabled={!hasActiveFilters || isLoading}
              className={`inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium border rounded-md transition-colors whitespace-nowrap ${
                hasActiveFilters
                  ? "border-neutral-300 text-neutral-700 bg-white hover:bg-neutral-100 cursor-pointer shadow-2xs"
                  : "border-neutral-200 text-neutral-300 bg-neutral-50 cursor-not-allowed"
              }`}
              title="Clear all active filters"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Clear Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
