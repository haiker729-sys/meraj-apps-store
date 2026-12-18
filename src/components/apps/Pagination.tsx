import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="mt-8 flex items-center justify-center gap-1.5"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-sky-500/20 dark:bg-[#0d1b36] dark:text-slate-200 dark:hover:bg-[#13264a]"
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </button>

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-xs font-semibold transition ${
            page === currentPage
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 dark:bg-sky-500 dark:text-slate-950'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-sky-500/20 dark:bg-[#0d1b36] dark:text-slate-300 dark:hover:bg-[#13264a]'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-sky-500/20 dark:bg-[#0d1b36] dark:text-slate-200 dark:hover:bg-[#13264a]"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
