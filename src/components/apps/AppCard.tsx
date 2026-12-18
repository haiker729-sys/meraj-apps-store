import { Link } from 'react-router-dom';
import { Download, HardDrive, Smartphone, Sparkles } from 'lucide-react';
import type { AppRecord } from '../../types/app';
import { formatCompactNumber, formatRelativeDate } from '../../utils/formatters';
import { CategoryBadge } from './CategoryBadge';

interface AppCardProps {
  app: AppRecord;
  showUpdatedBadge?: boolean;
}

export function AppCard({ app, showUpdatedBadge = false }: AppCardProps) {
  return (
    <Link
      to={`/apps/${app.slug}`}
      className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-600/10 dark:border-sky-500/15 dark:bg-[#0d1b36] dark:hover:border-sky-400/40 dark:hover:bg-[#102242] dark:hover:shadow-sky-500/10"
    >
      <div>
        <div className="flex items-start gap-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-sky-500/20 dark:bg-[#071329]">
            {app.iconUrl ? (
              <img
                src={app.iconUrl}
                alt={`${app.name} icon`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-blue-600 dark:text-sky-400">
                <Smartphone className="h-7 w-7" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate font-display text-base font-bold text-slate-900 transition group-hover:text-blue-600 dark:text-white dark:group-hover:text-sky-300">
                {app.name}
              </h3>
              {app.featured && (
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-amber-400"
                  aria-label="Featured App"
                />
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <CategoryBadge category={app.category} />
              <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                v{app.version}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {app.shortDescription}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500 dark:border-white/5 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <HardDrive className="h-3.5 w-3.5 text-slate-400" />
          {app.sizeFormatted}
        </span>

        {showUpdatedBadge ? (
          <span className="text-sky-600 dark:text-sky-400">
            Updated {formatRelativeDate(app.updatedAt)}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1">
            <Download className="h-3.5 w-3.5 text-blue-500 dark:text-sky-400" />
            {formatCompactNumber(app.downloadCount)}
          </span>
        )}
      </div>
    </Link>
  );
}
