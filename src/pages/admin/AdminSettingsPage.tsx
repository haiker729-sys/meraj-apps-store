import { useEffect, useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, Server } from 'lucide-react';
import { MAX_APK_SIZE_MB } from '../../config/constants';
import { getFirebaseProjectSummary } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { checkStorageAvailable } from '../../services/storageService';
import { SeoHead } from '../../components/SeoHead';

export function AdminSettingsPage() {
  const { user } = useAuth();
  const summary = getFirebaseProjectSummary();
  const [storageReady, setStorageReady] = useState<boolean | null>(null);

  useEffect(() => {
    checkStorageAvailable(true)
      .then(setStorageReady)
      .catch(() => setStorageReady(false));
  }, []);

  return (
    <>
      <SeoHead title="Security & Setup" path="/admin/settings" noIndex />

      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Security & Firebase Status
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Active environment configuration, upload restrictions, and rules verification.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Server className="h-4 w-4 text-blue-600 dark:text-sky-400" />
              Firebase Project Connection
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Project ID</dt>
                <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {summary.projectId || 'Not set'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Auth Domain</dt>
                <dd className="font-mono text-slate-700 dark:text-slate-300">
                  {summary.authDomain || 'Not set'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Storage Bucket</dt>
                <dd className="font-mono text-slate-700 dark:text-slate-300">
                  {summary.storageBucket || 'Not set'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Storage Status</dt>
                <dd
                  className={`font-semibold ${
                    storageReady === true
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : storageReady === false
                        ? 'text-amber-600 dark:text-amber-300'
                        : 'text-slate-500'
                  }`}
                >
                  {storageReady === null
                    ? 'Checking...'
                    : storageReady
                      ? 'Active'
                      : 'Not setup (Inline images + HTTPS APK mode active)'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Emulator Mode</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-200">
                  {summary.emulators ? 'Enabled (Local)' : 'Production'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Lock className="h-4 w-4 text-emerald-500" />
              Active Admin Identity
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Email</dt>
                <dd className="truncate font-medium text-slate-800 dark:text-slate-200">
                  {user?.email || '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Firebase UID</dt>
                <dd className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {user?.uid || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Max APK Upload Size</dt>
                <dd className="font-semibold text-slate-800 dark:text-slate-200">
                  {MAX_APK_SIZE_MB} MB
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Enforced Security Controls
          </div>
          <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Firestore Rules:</strong> Only verified accounts in <code>admins/&#123;uid&#125;</code>{' '}
                or with custom claim <code>admin == true</code> can create, update, or delete apps.
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>Private GitHub Isolation:</strong> Repository URLs and build notes reside
                in <code>appGitHub</code> with strict admin-only read/write rules.
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                <strong>APK Binary & Storage Rules:</strong> Client validates <code>.apk</code> ZIP
                headers & <code>AndroidManifest.xml</code>; Storage rules enforce file extensions,
                MIME types, and size limits (5 MB icons, 10 MB screenshots, {MAX_APK_SIZE_MB} MB APK).
              </span>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
