import React, { useEffect, useState, useCallback } from "react";
import { RefreshCw, AlertCircle, Inbox, Shield } from "lucide-react";
import {
  ComplianceAuditResult,
  FilterOptions,
  FilterState,
  PaginationMeta,
  SummaryStats,
} from "./types";
import { SummaryCards } from "./components/SummaryCards";
import { Filters } from "./components/Filters";
import { AuditTable } from "./components/AuditTable";
import { Pagination } from "./components/Pagination";
import { AuditDetailModal } from "./components/AuditDetailModal";

const initialFilters: FilterState = {
  search: "",
  agent_name: "",
  compliance_status: "",
  verification_status: "",
  severity: "",
  route: "",
};

const initialMeta: PaginationMeta = {
  page: 1,
  limit: 50,
  total: 0,
  totalPages: 1,
};

const defaultOptions: FilterOptions = {
  agent_names: [],
  compliance_statuses: [],
  verification_statuses: [],
  severities: [],
  routes: [],
};

export default function App() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [filterOptions, setFilterOptions] = useState<FilterOptions>(defaultOptions);
  const [summaryStats, setSummaryStats] = useState<SummaryStats | null>(null);
  const [records, setRecords] = useState<ComplianceAuditResult[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(initialMeta);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isStatsLoading, setIsStatsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce search text input by 300ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 300);
    return () => clearTimeout(handler);
  }, [filters.search]);

  // Fetch summary statistics
  const fetchSummaryStats = useCallback(async () => {
    try {
      setIsStatsLoading(true);
      const res = await fetch("/api/compliance-audit-results/summary");
      if (res.ok) {
        const statsData = await res.json();
        setSummaryStats(statsData);
      }
    } catch (err) {
      console.error("Failed to fetch summary stats:", err);
    } finally {
      setIsStatsLoading(false);
    }
  }, []);

  // Fetch dynamic filter options once on mount
  useEffect(() => {
    fetch("/api/compliance-audit-results/filter-options")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch filter options");
        return res.json();
      })
      .then((data: FilterOptions) => {
        setFilterOptions({
          agent_names: data.agent_names || [],
          compliance_statuses: data.compliance_statuses || [],
          verification_statuses: data.verification_statuses || [],
          severities: data.severities || [],
          routes: data.routes || [],
        });
      })
      .catch((err) => {
        console.error("Filter options fetch error:", err);
      });

    fetchSummaryStats();
  }, [fetchSummaryStats]);

  // Fetch results when filters or page changes
  const fetchResults = useCallback(
    async (pageToFetch = pagination.page, isManualRefresh = false) => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const queryParams = new URLSearchParams();
        queryParams.set("page", String(pageToFetch));
        queryParams.set("limit", String(pagination.limit));

        if (debouncedSearch.trim()) queryParams.set("search", debouncedSearch.trim());
        if (filters.agent_name) queryParams.set("agent_name", filters.agent_name);
        if (filters.compliance_status) queryParams.set("compliance_status", filters.compliance_status);
        if (filters.verification_status) queryParams.set("verification_status", filters.verification_status);
        if (filters.severity) queryParams.set("severity", filters.severity);
        if (filters.route) queryParams.set("route", filters.route);

        const response = await fetch(`/api/compliance-audit-results?${queryParams.toString()}`);
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || errData.details || `Server responded with status ${response.status}`);
        }

        const data = await response.json();
        setRecords(data.data || []);
        setPagination({
          page: data.pagination?.page || pageToFetch,
          limit: data.pagination?.limit || 50,
          total: data.pagination?.total || 0,
          totalPages: data.pagination?.totalPages || 1,
        });
      } catch (err: any) {
        console.error("Fetch records error:", err);
        setError(err.message || "Unable to load compliance audit results.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [
      pagination.limit,
      pagination.page,
      debouncedSearch,
      filters.agent_name,
      filters.compliance_status,
      filters.verification_status,
      filters.severity,
      filters.route,
    ]
  );

  // Trigger query on filter change (reset to page 1)
  useEffect(() => {
    fetchResults(1);
  }, [
    debouncedSearch,
    filters.agent_name,
    filters.compliance_status,
    filters.verification_status,
    filters.severity,
    filters.route,
  ]);

  const handlePageChange = (newPage: number) => {
    fetchResults(newPage);
  };

  const handleClearFilters = () => {
    setFilters(initialFilters);
  };

  const handleRefresh = () => {
    fetchResults(pagination.page, true);
    fetchSummaryStats();
  };

  return (
    <div
      id="compliance-app-container"
      className="min-h-screen bg-neutral-50/70 text-neutral-900 font-sans antialiased"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Simple Header */}
        <header
          id="compliance-header"
          className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-neutral-200"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded bg-neutral-900 text-white flex items-center justify-center font-bold text-xs">
                <Shield className="w-3.5 h-3.5" />
              </div>
              <h1
                id="compliance-main-title"
                className="text-xl font-bold tracking-tight text-neutral-900"
              >
                Compliance Audit Results
              </h1>
            </div>
            <p id="compliance-subtitle" className="text-xs text-neutral-500 mt-1">
              Review and inspect compliance audit decisions
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="compliance-refresh-button"
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-neutral-700 bg-white border border-neutral-300 rounded-md hover:bg-neutral-50 active:bg-neutral-100 disabled:opacity-50 transition-colors shadow-2xs cursor-pointer"
              title="Refresh latest data"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 mr-1.5 text-neutral-500 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>
        </header>

        {/* Compact Summary Statistics Cards */}
        <SummaryCards stats={summaryStats} isLoading={isStatsLoading} />

        {/* Responsive Filters */}
        <Filters
          filters={filters}
          options={filterOptions}
          onChange={setFilters}
          onClear={handleClearFilters}
          isLoading={isLoading}
        />

        {/* Main Content Area */}
        <main id="compliance-main-content">
          {/* Loading State */}
          {isLoading && !isRefreshing && (
            <div
              id="compliance-loading-state"
              className="bg-white border border-neutral-200 rounded-lg p-12 text-center text-neutral-500 shadow-2xs my-4"
            >
              <div className="inline-block w-6 h-6 border-2 border-neutral-300 border-t-neutral-800 rounded-full animate-spin mb-3"></div>
              <p className="text-sm font-medium text-neutral-700">
                Loading compliance audit results...
              </p>
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div
              id="compliance-error-state"
              className="bg-white border border-rose-200 rounded-lg p-8 text-center text-rose-800 shadow-2xs my-4"
            >
              <AlertCircle className="w-8 h-8 text-rose-600 mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-rose-900">
                Unable to load compliance audit results.
              </p>
              <p className="text-xs text-rose-700 mt-1 max-w-md mx-auto">{error}</p>
              <button
                type="button"
                id="compliance-retry-button"
                onClick={() => fetchResults(pagination.page)}
                className="mt-4 inline-flex items-center px-3.5 py-1.5 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-md transition-colors shadow-2xs cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && records.length === 0 && (
            <div
              id="compliance-empty-state"
              className="bg-white border border-neutral-200 rounded-lg p-12 text-center text-neutral-500 shadow-2xs my-4"
            >
              <Inbox className="w-10 h-10 text-neutral-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-neutral-700">
                No compliance audit results found.
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                Try adjusting your search criteria or clearing active filters.
              </p>
              {(filters.search ||
                filters.agent_name ||
                filters.compliance_status ||
                filters.verification_status ||
                filters.severity ||
                filters.route) && (
                <button
                  type="button"
                  id="compliance-empty-clear-btn"
                  onClick={handleClearFilters}
                  className="mt-3 inline-flex items-center px-3 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* Simplified Table & Pagination */}
          {!isLoading && !error && records.length > 0 && (
            <div className="space-y-2">
              <AuditTable
                records={records}
                onSelectRow={setSelectedRecordId}
                selectedId={selectedRecordId}
              />
              <Pagination
                meta={pagination}
                onPageChange={handlePageChange}
                isLoading={isLoading}
              />
            </div>
          )}
        </main>
      </div>

      {/* Row Details Right-Side Drawer */}
      <AuditDetailModal
        resultId={selectedRecordId}
        onClose={() => setSelectedRecordId(null)}
      />
    </div>
  );
}
