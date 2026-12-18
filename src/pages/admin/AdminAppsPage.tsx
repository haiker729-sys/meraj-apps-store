import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  PlusCircle,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  deleteAppDocument,
  fetchAllAppsAdmin,
  updateAppStatusFlags,
} from '../../services/appsService';
import { deleteAppGitHubMetadata } from '../../services/githubService';
import { deleteStorageAsset } from '../../services/storageService';
import type { AppRecord } from '../../types/app';
import { formatCompactNumber, formatDate } from '../../utils/formatters';
import { SeoHead } from '../../components/SeoHead';

export function AdminAppsPage() {
  const { showToast } = useToast();
  const [apps, setApps] = useState<AppRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [deleteTarget, setDeleteTarget] = useState<AppRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadApps = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllAppsAdmin();
      setApps(list);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to load apps',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadApps();
  }, [loadApps]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((app) => {
      if (statusFilter === 'published' && !app.published) return false;
      if (statusFilter === 'draft' && app.published) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      );
    });
  }, [apps, search, statusFilter]);

  const handleTogglePublished = async (app: AppRecord) => {
    try {
      const next = !app.published;
      await updateAppStatusFlags(app.id, { published: next });
      setApps((prev) =>
        prev.map((item) => (item.id === app.id ? { ...item, published: next } : item))
      );
      showToast({
        type: 'success',
        title: next ? 'App Published' : 'App Unpublished',
        description: `${app.name} is now ${next ? 'live on the store' : 'hidden as draft'}.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Status Change Failed',
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleToggleFeatured = async (app: AppRecord) => {
    try {
      const next = !app.featured;
      await updateAppStatusFlags(app.id, { featured: next });
      setApps((prev) =>
        prev.map((item) => (item.id === app.id ? { ...item, featured: next } : item))
      );
      showToast({
        type: 'info',
        title: next ? 'Added to Featured' : 'Removed from Featured',
        description: app.name,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAppDocument(deleteTarget.id);
      await Promise.all([
        deleteAppGitHubMetadata(deleteTarget.id).catch(() => undefined),
        deleteStorageAsset(deleteTarget.iconPath).catch(() => undefined),
        deleteStorageAsset(deleteTarget.apkPath).catch(() => undefined),
        ...deleteTarget.screenshots.map((s) =>
          deleteStorageAsset(s.path).catch(() => undefined)
        ),
      ]);
      setApps((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast({
        type: 'success',
        title: 'Application Deleted',
        description: `${deleteTarget.name} and its Storage files were removed.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <SeoHead title="Manage Apps" path="/admin/apps" noIndex />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              Manage Applications
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Publish, unpublish, feature, update APKs, or delete apps.
            </p>
          </div>
          <Link
            to="/admin/apps/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <PlusCircle className="h-4 w-4" />
            Add New App
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row dark:border-sky-500/15 dark:bg-[#0d1b36]">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by app name, package ID, or category..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-4 pl-10 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
          >
            <option value="all">All Statuses ({apps.length})</option>
            <option value="published">
              Published ({apps.filter((a) => a.published).length})
            </option>
            <option value="draft">Drafts ({apps.filter((a) => !a.published).length})</option>
          </select>
        </div>

        {/* Apps Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-sky-500/15 dark:bg-[#0d1b36]">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading applications...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                No applications found.
              </p>
              <Link
                to="/admin/apps/new"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-sky-400"
              >
                <PlusCircle className="h-4 w-4" />
                Add your first Android app
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase dark:border-white/10 dark:bg-[#081327] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Application</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Version / Size</th>
                    <th className="px-4 py-3">Downloads</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filtered.map((app) => (
                    <tr
                      key={app.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={app.iconUrl || '/favicon.svg'}
                            alt={app.name}
                            className="h-10 w-10 shrink-0 rounded-xl border border-slate-200 object-cover dark:border-sky-500/20"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                              {app.name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {app.packageName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">
                        {app.category}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          v{app.version}
                        </span>
                        <span className="ml-1.5 text-slate-500 dark:text-slate-400">
                          ({app.sizeFormatted})
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-blue-600 dark:text-sky-400">
                        {formatCompactNumber(app.downloadCount)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTogglePublished(app)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                              app.published
                                ? 'bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {app.published ? (
                              <>
                                <Eye className="h-3 w-3" /> Published
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" /> Draft
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleFeatured(app)}
                            title="Toggle Featured App"
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition ${
                              app.featured
                                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                : 'border border-slate-200 text-slate-400 hover:text-amber-400 dark:border-slate-700'
                            }`}
                          >
                            <Sparkles className="h-3 w-3" />
                            {app.featured ? 'Featured' : 'Feature'}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                        {formatDate(app.updatedAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {app.published && (
                            <Link
                              to={`/apps/${app.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                              title="View public page"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          <Link
                            to={`/admin/apps/${app.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 bg-blue-600/10 px-2.5 py-1.5 font-semibold text-blue-700 hover:bg-blue-600/20 dark:text-sky-300"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(app)}
                            className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                            title="Delete app"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="animate-modal-pop w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-rose-500/30 dark:bg-[#0d1c36]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Delete {deleteTarget.name}?
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This permanently removes the app listing, hosted APK, icon, screenshots, and private
              GitHub metadata. This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
