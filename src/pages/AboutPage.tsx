import { Link } from 'react-router-dom';
import { Code2, Download, Lock, RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';
import { BRAND_NAME, BRAND_TAGLINE } from '../config/constants';
import { usePublishedApps } from '../hooks/usePublishedApps';
import { formatCompactNumber } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

export function AboutPage() {
  const { apps } = usePublishedApps();
  const totalDownloads = apps.reduce((sum, app) => sum + (app.downloadCount || 0), 0);

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Signed & Binary-Verified APKs',
      desc: 'Every uploaded APK is checked for valid package headers, AndroidManifest.xml integrity, and SHA-256 verification before publishing.',
    },
    {
      icon: Code2,
      title: 'Built Directly by Meraj',
      desc: 'Every application listed here is self-developed, maintained, and released directly from private source repositories without middlemen.',
    },
    {
      icon: RefreshCw,
      title: 'Permanent App URLs Across Updates',
      desc: 'App links stay permanent across version upgrades so bookmarks, shared URLs, and update guides never break.',
    },
    {
      icon: Lock,
      title: 'Privacy & Source Security',
      desc: 'Private repository metadata and admin controls remain strictly isolated behind Firebase Security Rules and Firebase Authentication.',
    },
  ];

  return (
    <>
      <SeoHead
        title="About Us"
        description={`Learn about ${BRAND_NAME} — ${BRAND_TAGLINE}`}
        path="/about"
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-sky-500/20 dark:bg-[#0d1b36]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-sky-500/15 dark:text-sky-300">
            <Smartphone className="h-3.5 w-3.5" />
            About {BRAND_NAME}
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
            {BRAND_TAGLINE}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {BRAND_NAME} is my dedicated personal Android application marketplace. Instead of
            scattering APK downloads across temporary links or unverified file hosts, every app I
            build lives here in one clean, organized, always-updated store.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#081327]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Published Apps</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                {apps.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#081327]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total APK Downloads</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-blue-600 dark:text-sky-400">
                {formatCompactNumber(totalDownloads)}
              </p>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:col-span-1 dark:border-white/10 dark:bg-[#081327]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Release Standard</p>
              <p className="mt-1 font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">
                100% Direct APKs
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  {pillar.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-600/10 to-sky-500/10 p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Ready to explore the catalog?
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Browse available Android releases or reach out with feedback and bug reports.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/apps"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <Download className="h-4 w-4" />
              Browse Apps
            </Link>
            <Link
              to="/contact"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-sky-500/30 dark:bg-[#0d1b36] dark:text-white"
            >
              Contact Developer
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
