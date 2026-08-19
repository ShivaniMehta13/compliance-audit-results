import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PaginationMeta } from "../types";

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (newPage: number) => void;
  isLoading?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  meta,
  onPageChange,
  isLoading = false,
}) => {
  const { page, limit, total, totalPages } = meta;

  if (total === 0) {
    return null;
  }

  const start = Math.min((page - 1) * limit + 1, total);
  const end = Math.min(page * limit, total);

  const handlePrev = () => {
    if (page > 1 && !isLoading) {
      onPageChange(page - 1);
    }
  };

  const handleNext = () => {
    if (page < totalPages && !isLoading) {
      onPageChange(page + 1);
    }
  };

  return (
    <div id="compliance-pagination-bar" className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 pb-6 text-sm text-neutral-600">
      <div id="pagination-results-summary" className="font-normal text-xs sm:text-sm">
        Showing <span className="font-medium text-neutral-900">{start}–{end}</span> of{" "}
        <span className="font-medium text-neutral-900">{total}</span> results
      </div>

      <div className="flex items-center space-x-1.5">
        <button
          type="button"
          id="pagination-prev-button"
          onClick={handlePrev}
          disabled={page <= 1 || isLoading}
          className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
            page <= 1 || isLoading
              ? "bg-neutral-50 text-neutral-300 border-neutral-200 cursor-not-allowed"
              : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 cursor-pointer shadow-2xs"
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5 mr-1" />
          Previous
        </button>

        <span id="pagination-page-indicator" className="px-2.5 py-1 text-xs font-medium text-neutral-700">
          Page {page} of {Math.max(1, totalPages)}
        </span>

        <button
          type="button"
          id="pagination-next-button"
          onClick={handleNext}
          disabled={page >= totalPages || isLoading}
          className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
            page >= totalPages || isLoading
              ? "bg-neutral-50 text-neutral-300 border-neutral-200 cursor-not-allowed"
              : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900 cursor-pointer shadow-2xs"
          }`}
        >
          Next
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </button>
      </div>
    </div>
  );
};
