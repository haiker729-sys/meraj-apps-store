import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, X } from 'lucide-react';
import { APP_CATEGORIES, APPS_PAGE_SIZE } from '../config/constants';
import { usePublishedApps } from '../hooks/usePublishedApps';
import type { AppSortOption } from '../types/app';
import { SeoHead } from '../components/SeoHead';
import { AppCard } from '../components/apps/AppCard';
import { AppCardSkeleton } from '../components/apps/AppCardSkeleton';
import { Pagination } from '../components/apps/Pagination';
import { EmptyStoreState } from '../components/apps/EmptyStoreState';

export function AllAppsPage() {
  const { apps, loading, error } = usePublishedApps();
  const [searchParams, setSearchParams] = useSearchParams();

  const queryText = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || 'All';
  const sortBy = (searchParams.get('sort') as AppSortOption) || 'updated';
  const rawPage = Number(searchParams.get('page') || '1');
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === 'All') next.delete(k);
      else next.set(k, v);
    }
    setSearchParams(next);
  };

  const filteredApps = useMemo(() => {
    const needle = queryText.trim().toLowerCase();
    const filtered = apps.filter((app) => {
      if (selectedCategory !== 'All' && app.category !== selectedCategory) {
        return false;
      }
      if (!needle) return true;
      return (
        app.name.toLowerCase().includes(needle) ||
        app.shortDescription.toLowerCase().includes(needle) ||
        app.packageName.toLowerCase().includes(needle) ||
        app.category.toLowerCase().includes(needle)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return b.createdAt.getTime() - a.createdAt.getTime();
        case 'popular':
          return b.downloadCount - a.downloadCount;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'updated':
        default:
          return b.updatedAt.getTime() - a.updatedAt.getTime();
      }
    });
  }, [apps, queryText, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / APPS_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedApps = filteredApps.slice(
    (safePage - 1) * APPS_PAGE_SIZE,
    safePage * APPS_PAGE_SIZE
  );

  const hasFilters = Boolean(queryText.trim()) || selectedCategory !== 'All';

  return (
    <>
      <SeoHead
        title="All Apps"
        description="Browse and search all verified Android APKs available on MERAJ APPS STORE."
        path="/apps"
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6 dark:border-sky-500/15">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              All Android Apps
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {loading
                ? 'Loading applications...'
                : `${filteredApps.length} application${filteredApps.length === 1 ? '' : 's'} available`}
            </p>
          </div>
        </div>

        {/* Search & Filters Bar */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12 dark:border-sky-500/15 dark:bg-[#0d1b36]">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => updateParam({ q: e.target.value, page: '1' })}
              placeholder="Search by app name, package ID, or keyword..."
              aria-label="Search apps"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white dark:focus:border-sky-400"
            />
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => updateParam({ category: e.target.value, page: '1' })}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
              >
                <option value="All">All Categories</option>
                {APP_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => updateParam({ sort: e.target.value, page: '1' })}
              aria-label="Sort apps"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            >
              <option value="updated">Sort: Recently Updated</option>
              <option value="newest">Sort: Newest Uploaded</option>
              <option value="popular">Sort: Most Downloaded</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>

          {hasFilters && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 md:col-span-12 dark:border-white/5">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active filters applied
              </p>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-sky-400"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <AppCardSkeleton key={i} />
              ))}
            </div>
          ) : paginatedApps.length === 0 ? (
            <EmptyStoreState
              title={hasFilters ? 'No Matching Applications Found' : 'No Published Apps Yet'}
              description={
                hasFilters
                  ? 'Try adjusting your search keywords or selecting a different category.'
                  : 'Once applications are published from the Admin Dashboard, they will appear here.'
              }
              showAdminLink={!hasFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {paginatedApps.map((app) => (
                  <AppCard
                    key={app.id}
                    app={app}
                    showUpdatedBadge={sortBy === 'updated'}
                  />
                ))}
              </div>
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={(page) => {
                  updateParam({ page: String(page) });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}
