import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Download,
  ExternalLink,
  HardDrive,
  Info,
  Package,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { BRAND_NAME, SITE_URL } from '../config/constants';
import { usePublishedApps } from '../hooks/usePublishedApps';
import { fetchPublishedAppBySlug, recordAppDownload } from '../services/appsService';
import type { AppRecord } from '../types/app';
import {
  buildApkDownloadFileName,
  formatCompactNumber,
  formatDate,
  getCategoryMeta,
  sanitizeDownloadUrl,
  sanitizeHttpsUrl,
} from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { AppCard } from '../components/apps/AppCard';
import { CategoryBadge } from '../components/apps/CategoryBadge';
import {
  DownloadConfirmModal,
  InstallGuideModal,
} from '../components/apps/DownloadModals';
import { ScreenshotGallery } from '../components/apps/ScreenshotGallery';

export function AppDetailsPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { apps: publishedApps } = usePublishedApps();

  const [app, setApp] = useState<AppRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedAppBySlug(slug)
      .then((found) => {
        if (active) {
          setApp(found);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setApp(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const relatedApps = useMemo(() => {
    if (!app) return [];
    return publishedApps
      .filter((item) => item.id !== app.id && item.category === app.category)
      .slice(0, 4);
  }, [app, publishedApps]);

  const safeApkUrl = app ? sanitizeDownloadUrl(app.apkUrl) : null;
  const customPrivacyUrl = app?.privacyPolicyUrl
    ? sanitizeHttpsUrl(app.privacyPolicyUrl)
    : null;

  const jsonLd = useMemo(() => {
    if (!app) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: app.name,
      applicationCategory: app.category,
      operatingSystem: 'Android',
      softwareVersion: app.version,
      fileSize: app.sizeFormatted,
      description: app.shortDescription,
      image: app.iconUrl?.startsWith('https://') ? app.iconUrl : undefined,
      url: `${SITE_URL}/apps/${app.slug}`,
      author: {
        '@type': 'Organization',
        name: BRAND_NAME,
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    };
  }, [app]);

  const triggerRealApkDownload = (url: string, fileName: string) => {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleConfirmDownload = async () => {
    if (!app || !safeApkUrl) return;
    setDownloading(true);
    try {
      await recordAppDownload(app);
      setApp((prev) =>
        prev ? { ...prev, downloadCount: prev.downloadCount + 1 } : prev
      );
      const fileName = app.apkFileName || buildApkDownloadFileName(app.name, app.version);
      triggerRealApkDownload(safeApkUrl, fileName);
      setConfirmOpen(false);
      setInstallGuideOpen(true);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-5 w-44 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row dark:border-sky-500/15 dark:bg-[#0d1b36]">
            <div className="h-24 w-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 space-y-3">
              <div className="h-7 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-10 w-44 rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!app) {
    return (
      <>
        <SeoHead title="App Not Found" path={`/apps/${slug}`} noIndex />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Application Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This app may have been unpublished, moved, or the URL might be incorrect.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/apps"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Browse All Apps
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-sky-500/20 dark:text-slate-200 dark:hover:bg-white/5"
            >
              Go Home
            </Link>
          </div>
        </div>
      </>
    );
  }

  const categoryMeta = getCategoryMeta(app.category);

  return (
    <>
      <SeoHead
        title={`${app.name} APK v${app.version}`}
        description={app.shortDescription}
        image={app.iconUrl || undefined}
        path={`/apps/${app.slug}`}
        type="SoftwareApplication"
        jsonLd={jsonLd}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link to="/" className="hover:text-blue-600 dark:hover:text-sky-400">
            Home
          </Link>
          <span>/</span>
          <Link
            to={`/categories/${categoryMeta.slug}`}
            className="hover:text-blue-600 dark:hover:text-sky-400"
          >
            {app.category}
          </Link>
          <span>/</span>
          <span className="font-medium text-slate-900 dark:text-slate-200">{app.name}</span>
        </nav>

        {/* Main App Header Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-sky-500/20 dark:bg-[#0d1b36]">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm sm:h-24 sm:w-24 dark:border-sky-500/25 dark:bg-[#071329]">
                {app.iconUrl ? (
                  <img
                    src={app.iconUrl}
                    alt={`${app.name} logo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sky-400">
                    <Smartphone className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                    {app.name}
                  </h1>
                  {app.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Featured
                    </span>
                  )}
                </div>

                <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {app.packageName}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <CategoryBadge category={app.category} />
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    Verified APK
                  </span>
                </div>

                <p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  {app.shortDescription}
                </p>
              </div>
            </div>

            {/* Download CTA */}
            <div className="flex shrink-0 flex-col items-stretch gap-2 md:items-end">
              {safeApkUrl ? (
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-sky-400 active:translate-y-0"
                >
                  <Download className="h-5 w-5" />
                  <span>Download APK ({app.sizeFormatted})</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                >
                  <AlertCircle className="h-4 w-4" />
                  APK Currently Unavailable
                </button>
              )}
              <span className="text-center text-xs text-slate-500 md:text-right dark:text-slate-400">
                Version {app.version} • {formatCompactNumber(app.downloadCount)} downloads
              </span>
            </div>
          </div>

          {/* Quick Key Metrics Bar */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4 dark:border-white/10">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#081327]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Version</p>
              <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
                v{app.version}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#081327]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">File Size</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                {app.sizeFormatted}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#081327]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Last Updated
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                {formatDate(app.updatedAt)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#081327]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Total Downloads
              </p>
              <p className="mt-0.5 text-sm font-bold text-blue-600 dark:text-sky-400">
                {formatCompactNumber(app.downloadCount)}
              </p>
            </div>
          </div>
        </section>

        {/* Content Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Screenshots Gallery */}
            {app.screenshots.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
                <h2 className="mb-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                  Screenshots
                </h2>
                <ScreenshotGallery screenshots={app.screenshots} appName={app.name} />
              </section>
            )}

            {/* What's New */}
            {app.whatsNew && (
              <section className="rounded-2xl border border-blue-500/20 bg-blue-50/70 p-5 dark:border-sky-400/25 dark:bg-sky-950/30">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    What&apos;s New in v{app.version}
                  </h2>
                  <span className="text-xs font-medium text-blue-700 dark:text-sky-300">
                    {formatDate(app.updatedAt)}
                  </span>
                </div>
                <div className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {app.whatsNew}
                </div>
              </section>
            )}

            {/* Full Description */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                About This App
              </h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {app.fullDescription || app.shortDescription}
              </div>
            </section>
          </div>

          {/* Metadata Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                App Information
              </h2>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Package className="h-3.5 w-3.5" />
                    Package Name
                  </dt>
                  <dd className="truncate font-mono font-medium text-slate-800 dark:text-slate-200">
                    {app.packageName}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Info className="h-3.5 w-3.5" />
                    Version
                  </dt>
                  <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    v{app.version}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <HardDrive className="h-3.5 w-3.5" />
                    APK Size
                  </dt>
                  <dd className="font-semibold text-slate-800 dark:text-slate-200">
                    {app.sizeFormatted}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Smartphone className="h-3.5 w-3.5" />
                    Min Android
                  </dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200">
                    {app.minAndroidVersion}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    Last Updated
                  </dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200">
                    {formatDate(app.updatedAt)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2.5 dark:border-white/5">
                  <dt className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    Initial Release
                  </dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200">
                    {formatDate(app.createdAt)}
                  </dd>
                </div>

                {app.apkSha256 && (
                  <div className="border-b border-slate-100 pb-2.5 dark:border-white/5">
                    <dt className="text-slate-500 dark:text-slate-400">SHA-256 Checksum</dt>
                    <dd className="mt-1 break-all font-mono text-[10px] text-slate-700 dark:text-slate-300">
                      {app.apkSha256}
                    </dd>
                  </div>
                )}

                <div className="pt-1">
                  {customPrivacyUrl ? (
                    <a
                      href={customPrivacyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline dark:text-sky-400"
                    >
                      App Privacy Policy
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link
                      to="/privacy-policy"
                      className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:underline dark:text-sky-400"
                    >
                      Store Privacy Policy
                    </Link>
                  )}
                </div>
              </dl>
            </div>

            <Link
              to="/apps"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to All Apps
            </Link>
          </aside>
        </div>

        {/* Related Applications */}
        {relatedApps.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 font-display text-xl font-bold text-slate-900 dark:text-white">
              Related {app.category} Apps
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedApps.map((related) => (
                <AppCard key={related.id} app={related} />
              ))}
            </div>
          </section>
        )}
      </div>

      {safeApkUrl && (
        <>
          <DownloadConfirmModal
            app={app}
            safeApkUrl={safeApkUrl}
            isOpen={confirmOpen}
            isProcessing={downloading}
            onClose={() => setConfirmOpen(false)}
            onConfirm={handleConfirmDownload}
          />
          <InstallGuideModal
            app={app}
            safeApkUrl={safeApkUrl}
            isOpen={installGuideOpen}
            onClose={() => setInstallGuideOpen(false)}
          />
        </>
      )}
    </>
  );
}
