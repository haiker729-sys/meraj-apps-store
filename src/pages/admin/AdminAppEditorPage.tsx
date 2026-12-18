import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { fetchAppByIdAdmin } from '../../services/appsService';
import type { AppRecord } from '../../types/app';
import { SeoHead } from '../../components/SeoHead';
import { AppForm } from '../../components/admin/AppForm';

export function AdminAppEditorPage() {
  const { appId } = useParams<{ appId?: string }>();
  const isEditing = Boolean(appId);

  const [existingApp, setExistingApp] = useState<AppRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(isEditing);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!appId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchAppByIdAdmin(appId)
      .then((found) => {
        if (!active) return;
        if (!found) setNotFound(true);
        else setExistingApp(found);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [appId]);

  return (
    <>
      <SeoHead
        title={isEditing ? 'Edit Application' : 'Add New Application'}
        path={isEditing ? `/admin/apps/${appId}/edit` : '/admin/apps/new'}
        noIndex
      />

      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link
              to="/admin/apps"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-sky-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Manage Apps
            </Link>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {isEditing ? `Edit ${existingApp?.name || 'Application'}` : 'Add New Application'}
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 dark:border-sky-500/15 dark:bg-[#0d1b36] dark:text-slate-300">
            <Loader2 className="h-4 w-4 animate-spin text-sky-400" />
            Loading application record...
          </div>
        ) : notFound ? (
          <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-6 text-sm text-rose-700 dark:text-rose-200">
            Application ID <code>{appId}</code> was not found in Firestore.
          </div>
        ) : (
          <AppForm existingApp={existingApp} />
        )}
      </div>
    </>
  );
}
