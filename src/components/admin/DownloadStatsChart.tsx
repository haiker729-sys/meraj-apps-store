import { BarChart3 } from 'lucide-react';
import type { AppRecord } from '../../types/app';
import { formatCompactNumber } from '../../utils/formatters';

export function DownloadStatsChart({ apps }: { apps: AppRecord[] }) {
  const topApps = [...apps]
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, 6);

  const maxDownloads = Math.max(1, ...topApps.map((a) => a.downloadCount));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-blue-600 dark:text-sky-400" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Downloads by Application
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">Top {topApps.length}</span>
      </div>

      {topApps.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Add and publish applications to visualize download statistics.
        </p>
      ) : (
        <div className="space-y-3.5">
          {topApps.map((app) => {
            const pct = Math.max(4, Math.round((app.downloadCount / maxDownloads) * 100));
            return (
              <div key={app.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {app.name}
                  </span>
                  <span className="ml-2 shrink-0 font-mono font-semibold text-blue-600 dark:text-sky-400">
                    {formatCompactNumber(app.downloadCount)}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-[#071329]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                    style={{ width: `${app.downloadCount === 0 ? 0 : pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
