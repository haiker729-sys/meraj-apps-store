import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RefreshCw } from 'lucide-react';
import { usePublishedApps } from '../hooks/usePublishedApps';
import { formatDate } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { AppCard } from '../components/apps/AppCard';
import { AppCardSkeleton } from '../components/apps/AppCardSkeleton';
import { EmptyStoreState } from '../components/apps/EmptyStoreState';

export function LatestAppsPage() {
  const { apps, loading } = usePublishedApps();

  const newestApps = useMemo(
    () => [...apps].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    [apps]
  );

  const recentlyUpdated = useMemo(
    () => [...apps].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()),
    [apps]
  );

  return (
    <>
      <SeoHead
        title="Latest Apps"
        description="View the newest Android releases and recently updated APKs on MERAJ APPS STORE."
        path="/latest"
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6 dark:border-sky-500/15">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                Latest & Recently Updated Apps
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Stay up to date with fresh uploads and recent version releases.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <AppCardSkeleton key={i} />
            ))}
          </div>
        ) : apps.length === 0 ? (
          <EmptyStoreState
            title="No Releases Published Yet"
            description="New and updated Android APK releases will appear here automatically once published."
            showAdminLink
          />
        ) : (
          <>
            <section>
              <h2 className="mb-4 font-display text-xl font-bold text-slate-900 dark:text-white">
                Newest Uploaded Apps
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {newestApps.slice(0, 8).map((app) => (
                  <AppCard key={app.id} app={app} />
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-sky-400" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Recent Release Notes & Updates
                </h2>
              </div>
              <div className="space-y-3">
                {recentlyUpdated.slice(0, 10).map((app) => (
                  <Link
                    key={app.id}
                    to={`/apps/${app.slug}`}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-500/40 sm:flex-row sm:items-center dark:border-sky-500/15 dark:bg-[#0d1b36] dark:hover:border-sky-400/40"
                  >
                    <div className="flex items-start gap-3.5">
                      <img
                        src={app.iconUrl || '/favicon.svg'}
                        alt={app.name}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-sky-500/20"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {app.name}
                          </h3>
                          <span className="rounded-md bg-blue-600/10 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700 dark:bg-sky-500/15 dark:text-sky-300">
                            v{app.version}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Updated {formatDate(app.updatedAt)}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                          {app.whatsNew || app.shortDescription}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-blue-600 dark:text-sky-400">
                      View Details →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
