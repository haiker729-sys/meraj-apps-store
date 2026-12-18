import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AppWindow,
  Download,
  Mail,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { fetchAllAppsAdmin, fetchRecentDownloadEvents } from '../../services/appsService';
import { fetchContactMessagesAdmin } from '../../services/contactService';
import type { AppRecord, ContactMessage, DownloadEventRecord } from '../../types/app';
import { formatCompactNumber, formatRelativeDate } from '../../utils/formatters';
import { SeoHead } from '../../components/SeoHead';
import { DownloadStatsChart } from '../../components/admin/DownloadStatsChart';

export function AdminDashboardPage() {
  const [apps, setApps] = useState<AppRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [events, setEvents] = useState<DownloadEventRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllAppsAdmin(),
      fetchContactMessagesAdmin().catch(() => []),
      fetchRecentDownloadEvents(12).catch(() => []),
    ])
      .then(([loadedApps, loadedMsgs, loadedEvents]) => {
        if (!active) return;
        setApps(loadedApps);
        setMessages(loadedMsgs);
        setEvents(loadedEvents);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publishedCount = apps.filter((a) => a.published).length;
  const featuredCount = apps.filter((a) => a.featured).length;
  const totalDownloads = apps.reduce((sum, a) => sum + (a.downloadCount || 0), 0);
  const unreadMessages = messages.filter((m) => m.status === 'new').length;

  const cards = [
    {
      label: 'Total Apps',
      value: loading ? '—' : String(apps.length),
      hint: `${publishedCount} published • ${apps.length - publishedCount} drafts`,
      icon: AppWindow,
      color: 'text-blue-600 dark:text-sky-400 bg-blue-600/10 dark:bg-sky-500/15',
    },
    {
      label: 'Total Downloads',
      value: loading ? '—' : formatCompactNumber(totalDownloads),
      hint: 'Across all hosted apps',
      icon: Download,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Featured Apps',
      value: loading ? '—' : String(featuredCount),
      hint: 'Pinned on Store Homepage',
      icon: Sparkles,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-500/15',
    },
    {
      label: 'Unread Messages',
      value: loading ? '—' : String(unreadMessages),
      hint: `${messages.length} total inquiries`,
      icon: Mail,
      color: 'text-purple-600 dark:text-purple-400 bg-purple-500/15',
    },
  ];

  return (
    <>
      <SeoHead title="Admin Overview" path="/admin" noIndex />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Dashboard Overview
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Monitor app releases, download statistics, and contact inquiries.
            </p>
          </div>
          <Link
            to="/admin/apps/new"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:from-blue-500 hover:to-sky-400"
          >
            <PlusCircle className="h-4 w-4" />
            Publish New App
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {card.label}
                  </span>
                  <span className={`rounded-xl p-2 ${card.color}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.hint}</p>
              </div>
            );
          })}
        </div>

        {/* Stats + Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DownloadStatsChart apps={apps} />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
            <div className="mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recent Downloads
              </h2>
            </div>
            {events.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Download events will appear here as users download APKs.
              </p>
            ) : (
              <ul className="space-y-2.5 text-xs">
                {events.slice(0, 8).map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 dark:border-white/5 dark:bg-[#081327]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
                        {ev.appName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        v{ev.version}
                      </p>
                    </div>
                    <span className="ml-2 shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                      {formatRelativeDate(ev.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
