import { Link } from 'react-router-dom';
import { PackageOpen, ShieldCheck } from 'lucide-react';

interface EmptyStoreStateProps {
  title: string;
  description: string;
  showAdminLink?: boolean;
  actionLabel?: string;
  actionTo?: string;
}

export function EmptyStoreState({
  title,
  description,
  showAdminLink = false,
  actionLabel,
  actionTo,
}: EmptyStoreStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-10 text-center dark:border-sky-500/25 dark:bg-[#0b172e]/70">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
        <PackageOpen className="h-6 w-6" />
      </div>
      <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
        {description}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {actionLabel && actionTo && (
          <Link
            to={actionTo}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            {actionLabel}
          </Link>
        )}
        {showAdminLink && (
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-sky-500/25 dark:bg-[#102344] dark:text-sky-300 dark:hover:bg-[#152d57]"
          >
            <ShieldCheck className="h-4 w-4" />
            Open Admin Dashboard
          </Link>
        )}
      </div>
    </div>
  );
}
