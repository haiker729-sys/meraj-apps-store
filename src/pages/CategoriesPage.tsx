import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { APP_CATEGORIES } from '../config/constants';
import { usePublishedApps } from '../hooks/usePublishedApps';
import { getCategoryMeta } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { AppCard } from '../components/apps/AppCard';
import { AppCardSkeleton } from '../components/apps/AppCardSkeleton';
import { CategoryIcon } from '../components/apps/CategoryBadge';
import { EmptyStoreState } from '../components/apps/EmptyStoreState';

export function CategoriesPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const { apps, loading } = usePublishedApps();

  const selectedCategory = useMemo(() => {
    if (!categorySlug) return null;
    return APP_CATEGORIES.find((c) => c.slug === categorySlug.toLowerCase()) || null;
  }, [categorySlug]);

  const categoryApps = useMemo(() => {
    if (!selectedCategory) return [];
    return apps.filter((app) => app.category === selectedCategory.name);
  }, [apps, selectedCategory]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const app of apps) {
      map.set(app.category, (map.get(app.category) || 0) + 1);
    }
    return map;
  }, [apps]);

  if (categorySlug && !selectedCategory) {
    const fallback = getCategoryMeta(categorySlug);
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyStoreState
          title={`Category "${categorySlug}" Not Found`}
          description={`Choose one of the active categories or browse ${fallback.name}.`}
          actionLabel="View All Categories"
          actionTo="/categories"
        />
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={selectedCategory ? `${selectedCategory.name} Apps` : 'Categories'}
        description={
          selectedCategory
            ? `${selectedCategory.description} Download verified ${selectedCategory.name} APKs on MERAJ APPS STORE.`
            : 'Explore Android application categories on MERAJ APPS STORE.'
        }
        path={selectedCategory ? `/categories/${selectedCategory.slug}` : '/categories'}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {selectedCategory ? (
          <>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              All Categories
            </Link>

            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border bg-gradient-to-br ${selectedCategory.accent}`}
              >
                <CategoryIcon category={selectedCategory.name} className="h-7 w-7" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                  {selectedCategory.name} Apps
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {selectedCategory.description}
                </p>
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <AppCardSkeleton key={i} />
                  ))}
                </div>
              ) : categoryApps.length === 0 ? (
                <EmptyStoreState
                  title={`No ${selectedCategory.name} Apps Yet`}
                  description="Check back soon or explore other categories in the store."
                  actionLabel="Browse All Apps"
                  actionTo="/apps"
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {categoryApps.map((app) => (
                    <AppCard key={app.id} app={app} />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="border-b border-slate-200 pb-6 dark:border-sky-500/15">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
                  <Layers className="h-5 w-5" />
                </span>
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                    App Categories
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Choose a category to explore curated Android applications.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {APP_CATEGORIES.map((category) => {
                const count = counts.get(category.name) || 0;
                return (
                  <Link
                    key={category.slug}
                    to={`/categories/${category.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-sky-500/15 dark:bg-[#0d1b36] dark:hover:border-sky-400/40"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${category.accent}`}
                        >
                          <CategoryIcon category={category.name} className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          {count} {count === 1 ? 'app' : 'apps'}
                        </span>
                      </div>
                      <h2 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-sky-300">
                        {category.name}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {category.description}
                      </p>
                    </div>
                    <span className="mt-4 text-xs font-semibold text-blue-600 dark:text-sky-400">
                      Explore {category.name} →
                    </span>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
