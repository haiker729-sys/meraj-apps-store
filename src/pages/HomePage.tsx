import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Download,
  Flame,
  Layers,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  BRAND_NAME,
  BRAND_TAGLINE,
} from '../config/constants';
import { usePublishedApps } from '../hooks/usePublishedApps';
import { formatCompactNumber } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { AppCard } from '../components/apps/AppCard';
import { AppCardSkeleton } from '../components/apps/AppCardSkeleton';
import { CategoryIcon } from '../components/apps/CategoryBadge';
import { EmptyStoreState } from '../components/apps/EmptyStoreState';
import type { AppRecord } from '../types/app';

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  actionTo,
  actionLabel = 'View all',
}: {
  icon: typeof Sparkles;
  title: string;
  subtitle?: string;
  actionTo?: string;
  actionLabel?: string;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
            <Icon className="h-4 w-4" />
          </span>
          <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
      {actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition hover:text-blue-500 dark:text-sky-400 dark:hover:text-sky-300"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function AppGridSection({
  apps,
  showUpdatedBadge = false,
}: {
  apps: AppRecord[];
  showUpdatedBadge?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {apps.map((app) => (
        <AppCard key={app.id} app={app} showUpdatedBadge={showUpdatedBadge} />
      ))}
    </div>
  );
}

export function HomePage() {
  const { apps, loading, error, reload } = usePublishedApps();
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  const totalDownloads = useMemo(
    () => apps.reduce((sum, app) => sum + (app.downloadCount || 0), 0),
    [apps]
  );

  const featuredApps = useMemo(
    () => apps.filter((a) => a.featured).slice(0, 4),
    [apps]
  );

  const latestUploadedApps = useMemo(
    () =>
      [...apps]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 4),
    [apps]
  );

  const popularApps = useMemo(
    () =>
      [...apps]
        .sort((a, b) => b.downloadCount - a.downloadCount)
        .slice(0, 4),
    [apps]
  );

  const recentlyUpdatedApps = useMemo(
    () =>
      [...apps]
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
        .slice(0, 4),
    [apps]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of apps) {
      map.set(app.category, (map.get(app.category) || 0) + 1);
    }
    return map;
  }, [apps]);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    navigate(trimmed ? `/apps?q=${encodeURIComponent(trimmed)}` : '/apps');
  };

  return (
    <>
      <SeoHead title={BRAND_NAME} path="/" />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-blue-50 via-white to-slate-50 dark:border-sky-500/15 dark:from-[#0a1833] dark:via-[#071124] dark:to-[#060d1b]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl dark:bg-sky-500/20"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Official Personal Android App Store
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
                {BRAND_NAME}
              </h1>
              <p className="mt-2 text-lg font-semibold text-blue-600 sm:text-xl dark:text-sky-400">
                {BRAND_TAGLINE}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Discover, verify, and download my self-developed Android applications directly. Clean
                builds, transparent changelogs, and instant APK updates without third-party clutter.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-6 flex max-w-xl flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search apps by name, category, or package ID..."
                    aria-label="Search applications"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-sky-500/25 dark:bg-[#0d1c36] dark:text-white dark:focus:border-sky-400"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400"
                >
                  Search Apps
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/apps"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100 dark:border-sky-500/25 dark:bg-[#0d1c36] dark:text-slate-200 dark:hover:bg-[#13264a]"
                >
                  Browse All Apps
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/latest"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100 dark:border-sky-500/25 dark:bg-[#0d1c36] dark:text-slate-200 dark:hover:bg-[#13264a]"
                >
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  Latest Releases
                </Link>
              </div>
            </div>

            {/* Store Live Summary Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-md dark:border-sky-500/20 dark:bg-[#0d1c36]/90 dark:shadow-sky-950/40">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-white/10">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-blue-600 uppercase dark:text-sky-400">
                      Marketplace Status
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                      Verified APK Releases
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Online
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-[#081327]">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Live Apps
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                      {loading ? '—' : apps.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-[#081327]">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Downloads
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold text-blue-600 dark:text-sky-400">
                      {loading ? '—' : formatCompactNumber(totalDownloads)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-white/5 dark:bg-[#081327]">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Categories
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white">
                      {APP_CATEGORIES.length}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                    <span>Binary-validated `.apk` packages with SHA-256 checksums</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Download className="h-4 w-4 shrink-0 text-sky-400" />
                    <span>Direct Firebase Storage downloads — zero redirect traps</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
            <span>{error}</span>
            <button
              type="button"
              onClick={reload}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <section>
            <SectionHeader icon={Sparkles} title="Loading Store Catalog..." />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <AppCardSkeleton key={i} />
              ))}
            </div>
          </section>
        ) : apps.length === 0 ? (
          <EmptyStoreState
            title="No Published Applications Yet"
            description="MERAJ APPS STORE is ready. Sign in to the Admin Panel to upload your first Android APK, icon, screenshots, and release notes."
            showAdminLink
          />
        ) : (
          <>
            {featuredApps.length > 0 && (
              <section>
                <SectionHeader
                  icon={Sparkles}
                  title="Featured Apps"
                  subtitle="Highlighted releases hand-picked from the store."
                  actionTo="/apps?sort=popular"
                />
                <AppGridSection apps={featuredApps} />
              </section>
            )}

            <section>
              <SectionHeader
                icon={Clock}
                title="Latest Uploaded Apps"
                subtitle="Newest Android applications added to MERAJ APPS STORE."
                actionTo="/latest"
              />
              <AppGridSection apps={latestUploadedApps} />
            </section>

            <section>
              <SectionHeader
                icon={Flame}
                title="Popular Apps"
                subtitle="Most downloaded applications by users."
                actionTo="/apps?sort=popular"
              />
              <AppGridSection apps={popularApps} />
            </section>

            <section>
              <SectionHeader
                icon={RefreshCw}
                title="Recently Updated"
                subtitle="Latest improvements, patches, and version upgrades."
                actionTo="/latest"
              />
              <AppGridSection apps={recentlyUpdatedApps} showUpdatedBadge />
            </section>
          </>
        )}

        {/* Categories Grid */}
        <section>
          <SectionHeader
            icon={Layers}
            title="Browse Categories"
            subtitle="Explore Android apps organized by purpose."
            actionTo="/categories"
            actionLabel="All categories"
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {APP_CATEGORIES.map((category) => {
              const count = categoryCounts.get(category.name) || 0;
              return (
                <Link
                  key={category.slug}
                  to={`/categories/${category.slug}`}
                  className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-md dark:border-sky-500/15 dark:bg-[#0d1b36] dark:hover:border-sky-400/40"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${category.accent}`}
                  >
                    <CategoryIcon category={category.name} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-sky-300">
                        {category.name}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {count}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
