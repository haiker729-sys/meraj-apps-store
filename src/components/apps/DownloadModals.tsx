import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  FolderDown,
  Settings,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import type { AppRecord } from '../../types/app';
import { buildApkDownloadFileName, formatDate } from '../../utils/formatters';

interface DownloadConfirmModalProps {
  app: AppRecord;
  safeApkUrl: string;
  isOpen: boolean;
  isProcessing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DownloadConfirmModal({
  app,
  safeApkUrl,
  isOpen,
  isProcessing,
  onClose,
  onConfirm,
}: DownloadConfirmModalProps) {
  if (!isOpen) return null;

  const fileName = app.apkFileName || buildApkDownloadFileName(app.name, app.version);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-download-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-sky-500/25 dark:bg-[#0d1c36]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-sky-500/20 dark:bg-[#071329]">
              {app.iconUrl ? (
                <img src={app.iconUrl} alt={app.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sky-400">
                  <Smartphone className="h-6 w-6" />
                </div>
              )}
            </div>
            <div>
              <h2
                id="confirm-download-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                Confirm APK Download
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {app.name} • v{app.version}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Close confirmation modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-sky-500/15 dark:bg-[#081327]">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">File Name</span>
            <span className="truncate font-mono font-medium text-slate-800 dark:text-slate-200">
              {fileName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Package ID</span>
            <span className="truncate font-mono text-slate-700 dark:text-slate-300">
              {app.packageName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">APK Size</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {app.sizeFormatted}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Requirements</span>
            <span className="text-slate-700 dark:text-slate-300">{app.minAndroidVersion}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Last Updated</span>
            <span className="text-slate-700 dark:text-slate-300">{formatDate(app.updatedAt)}</span>
          </div>
          {app.apkSha256 && (
            <div className="border-t border-slate-200 pt-2 dark:border-white/10">
              <span className="block text-slate-500 dark:text-slate-400">SHA-256 Checksum</span>
              <span className="mt-0.5 block break-all font-mono text-[10px] text-slate-600 dark:text-slate-300">
                {app.apkSha256}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          <p>
            You are downloading directly from verified developer storage (
            <span className="font-mono text-[11px]">{new URL(safeApkUrl).hostname}</span>).
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {isProcessing ? 'Starting Download...' : 'Confirm & Download'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface InstallGuideModalProps {
  app: AppRecord;
  safeApkUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

export function InstallGuideModal({
  app,
  safeApkUrl,
  isOpen,
  onClose,
}: InstallGuideModalProps) {
  if (!isOpen) return null;

  const fileName = app.apkFileName || buildApkDownloadFileName(app.name, app.version);

  const steps = [
    {
      icon: FolderDown,
      title: '1. Wait for APK Download to Finish',
      desc: `Check your browser downloads bar or notification shade for "${fileName}" (${app.sizeFormatted}).`,
    },
    {
      icon: FileCheck2,
      title: '2. Open the Downloaded APK File',
      desc: 'Tap the completed notification or open your device Files / Downloads app and select the APK.',
    },
    {
      icon: Settings,
      title: '3. Allow App Installation (First Time Only)',
      desc: 'If Android prompts "Install unknown apps", tap Settings and enable "Allow from this source" for your browser or file manager.',
    },
    {
      icon: CheckCircle2,
      title: '4. Tap Install & Launch',
      desc: `Confirm installation in the Android Package Installer, then tap Open to start using ${app.name}.`,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-sky-500/25 dark:bg-[#0d1c36]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Download Started
            </span>
            <h2
              id="install-guide-title"
              className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              How to Install {app.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Close installation guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {steps.map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.title}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-sky-500/15 dark:bg-[#081327]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
                  <StepIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-col gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
          <a
            href={safeApkUrl}
            download={fileName}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-sky-400"
          >
            Download didn&apos;t start? Click here to retry
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
