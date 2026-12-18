import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FileArchive,
  GitBranch,
  ImagePlus,
  Info,
  Link2,
  Loader2,
  Lock,
  Save,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  MAX_APK_SIZE_MB,
  MAX_ICON_SIZE_BYTES,
  MAX_SCREENSHOT_COUNT,
  MAX_SCREENSHOT_SIZE_BYTES,
  MIN_ANDROID_VERSIONS,
} from '../../config/constants';
import { getFirebaseProjectSummary } from '../../config/firebase';
import { useToast } from '../../context/ToastContext';
import { checkSlugExists, saveAppRecord } from '../../services/appsService';
import {
  deleteAppGitHubMetadata,
  fetchAppGitHubMetadata,
  saveAppGitHubMetadata,
} from '../../services/githubService';
import {
  checkStorageAvailable,
  deleteStorageAsset,
  uploadAppApk,
  uploadAppIcon,
  uploadAppScreenshot,
} from '../../services/storageService';
import type {
  ApkValidationResult,
  AppCategory,
  AppRecord,
  AppScreenshot,
  UploadProgressState,
} from '../../types/app';
import { validateApkFile, validateImageFile } from '../../utils/apkValidator';
import {
  buildApkDownloadFileName,
  formatBytes,
  isValidPackageName,
  sanitizeDownloadUrl,
  sanitizeHttpsUrl,
  slugify,
} from '../../utils/formatters';
import { compressImageToDataUrl, estimateDataUrlBytes } from '../../utils/imageOptimizer';

interface AppFormProps {
  existingApp?: AppRecord | null;
}

interface PendingScreenshot {
  id: string;
  file: File;
  previewUrl: string;
}

const MAX_INLINE_DOC_IMAGE_BYTES = 700 * 1024;

export function AppForm({ existingApp = null }: AppFormProps) {
  const isEditing = Boolean(existingApp);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { projectId } = getFirebaseProjectSummary();

  const [storageAvailable, setStorageAvailable] = useState<boolean | null>(null);

  const [name, setName] = useState(existingApp?.name || '');
  const [slug, setSlug] = useState(existingApp?.slug || '');
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [packageName, setPackageName] = useState(existingApp?.packageName || '');
  const [category, setCategory] = useState<AppCategory>(existingApp?.category || 'Tools');
  const [version, setVersion] = useState(existingApp?.version || '1.0.0');
  const [minAndroidVersion, setMinAndroidVersion] = useState(
    existingApp?.minAndroidVersion || MIN_ANDROID_VERSIONS[2]
  );
  const [shortDescription, setShortDescription] = useState(
    existingApp?.shortDescription || ''
  );
  const [fullDescription, setFullDescription] = useState(
    existingApp?.fullDescription || ''
  );
  const [whatsNew, setWhatsNew] = useState(existingApp?.whatsNew || '');
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState(
    existingApp?.privacyPolicyUrl || ''
  );
  const [published, setPublished] = useState(existingApp?.published ?? false);
  const [featured, setFeatured] = useState(existingApp?.featured ?? false);

  // Icon state
  const [iconUrl, setIconUrl] = useState(existingApp?.iconUrl || '');
  const [iconPath, setIconPath] = useState(existingApp?.iconPath || '');
  const [pendingIconFile, setPendingIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState(existingApp?.iconUrl || '');

  // Screenshots state
  const [existingScreenshots, setExistingScreenshots] = useState<AppScreenshot[]>(
    existingApp?.screenshots || []
  );
  const [removedScreenshotPaths, setRemovedScreenshotPaths] = useState<string[]>([]);
  const [pendingScreenshots, setPendingScreenshots] = useState<PendingScreenshot[]>([]);
  const [screenshotUrlInput, setScreenshotUrlInput] = useState('');

  // APK & Download link state
  const [apkMode, setApkMode] = useState<'upload' | 'link'>(
    existingApp?.apkUrl && !existingApp?.apkPath ? 'link' : 'upload'
  );
  const [apkUrl, setApkUrl] = useState(existingApp?.apkUrl || '');
  const [apkPath] = useState(existingApp?.apkPath || '');
  const [apkFileName, setApkFileName] = useState(existingApp?.apkFileName || '');
  const [apkSha256, setApkSha256] = useState(existingApp?.apkSha256 || '');
  const [sizeFormatted, setSizeFormatted] = useState(existingApp?.sizeFormatted || '0 MB');
  const [sizeBytes, setSizeBytes] = useState<number>(existingApp?.sizeBytes || 0);
  const [pendingApkFile, setPendingApkFile] = useState<File | null>(null);
  const [apkValidation, setApkValidation] = useState<ApkValidationResult | null>(null);

  // Optional Private GitHub integration state
  const [githubEnabled, setGithubEnabled] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [repoName, setRepoName] = useState('');
  const [buildInfo, setBuildInfo] = useState('');
  const [releaseInfo, setReleaseInfo] = useState('');
  const [githubVersion, setGithubVersion] = useState(existingApp?.version || '1.0.0');

  const [progress, setProgress] = useState<UploadProgressState>({
    phase: 'idle',
    percent: 0,
    label: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  // Check whether Firebase Storage bucket is active
  useEffect(() => {
    let active = true;
    checkStorageAvailable().then((available) => {
      if (!active) return;
      setStorageAvailable(available);
      if (!available && !isEditing && !pendingApkFile) {
        setApkMode('link');
      }
    });
    return () => {
      active = false;
    };
  }, [isEditing, pendingApkFile]);

  // Load admin-only GitHub metadata when editing
  useEffect(() => {
    if (!existingApp) return;
    let active = true;
    fetchAppGitHubMetadata(existingApp.id)
      .then((gh) => {
        if (active && gh) {
          setGithubEnabled(gh.enabled);
          setRepoUrl(gh.repoUrl);
          setRepoName(gh.repoName);
          setBuildInfo(gh.buildInfo);
          setReleaseInfo(gh.releaseInfo);
          setGithubVersion(gh.appVersion || existingApp.version);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [existingApp]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      if (iconPreview && iconPreview.startsWith('blob:')) {
        URL.revokeObjectURL(iconPreview);
      }
      for (const shot of pendingScreenshots) {
        URL.revokeObjectURL(shot.previewUrl);
      }
    };
  }, [iconPreview, pendingScreenshots]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!isEditing && !slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleIconSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateImageFile(file, MAX_ICON_SIZE_BYTES, 'App Logo');
    if (!validation.valid) {
      showToast({ type: 'error', title: 'Invalid Logo File', description: validation.error });
      return;
    }
    if (iconPreview && iconPreview.startsWith('blob:')) {
      URL.revokeObjectURL(iconPreview);
    }
    setPendingIconFile(file);
    setIconPreview(URL.createObjectURL(file));
  };

  const handleIconUrlInput = (val: string) => {
    if (iconPreview && iconPreview.startsWith('blob:')) {
      URL.revokeObjectURL(iconPreview);
    }
    setPendingIconFile(null);
    setIconUrl(val);
    setIconPath('');
    setIconPreview(val);
  };

  const handleScreenshotsSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const totalAfter =
      existingScreenshots.length + pendingScreenshots.length + files.length;
    if (totalAfter > MAX_SCREENSHOT_COUNT) {
      showToast({
        type: 'warning',
        title: `Maximum ${MAX_SCREENSHOT_COUNT} Screenshots`,
        description: `Remove existing screenshots before adding more than ${MAX_SCREENSHOT_COUNT}.`,
      });
      return;
    }

    const accepted: PendingScreenshot[] = [];
    for (const file of files) {
      const check = validateImageFile(file, MAX_SCREENSHOT_SIZE_BYTES, 'Screenshot');
      if (!check.valid) {
        showToast({ type: 'error', title: 'Invalid Screenshot', description: check.error });
        continue;
      }
      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    setPendingScreenshots((prev) => [...prev, ...accepted]);
    e.target.value = '';
  };

  const handleAddScreenshotUrl = () => {
    const safeUrl = sanitizeHttpsUrl(screenshotUrlInput);
    if (!safeUrl) {
      showToast({
        type: 'error',
        title: 'Invalid Screenshot URL',
        description: 'Enter a valid https:// image URL.',
      });
      return;
    }
    if (existingScreenshots.length + pendingScreenshots.length >= MAX_SCREENSHOT_COUNT) {
      showToast({
        type: 'warning',
        title: `Maximum ${MAX_SCREENSHOT_COUNT} Screenshots`,
      });
      return;
    }
    setExistingScreenshots((prev) => [...prev, { url: safeUrl }]);
    setScreenshotUrlInput('');
  };

  const removeExistingScreenshot = (index: number) => {
    const target = existingScreenshots[index];
    if (target?.path) {
      setRemovedScreenshotPaths((prev) => [...prev, target.path!]);
    }
    setExistingScreenshots((prev) => prev.filter((_, idx) => idx !== index));
  };

  const removePendingScreenshot = (id: string) => {
    setPendingScreenshots((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleApkSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProgress({ phase: 'validating', percent: 0, label: 'Validating APK package...' });
    const result = await validateApkFile(file);
    setProgress({ phase: 'idle', percent: 0, label: '' });

    setApkValidation(result);
    if (!result.valid) {
      setPendingApkFile(null);
      showToast({ type: 'error', title: 'APK Validation Failed', description: result.error });
      return;
    }

    setPendingApkFile(file);
    setSizeBytes(result.sizeBytes);
    setSizeFormatted(result.sizeFormatted);
    setApkSha256(result.sha256 || '');
    setApkFileName(buildApkDownloadFileName(name || file.name.replace(/\.apk$/i, ''), version));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedSlug = isEditing ? existingApp!.slug : slugify(slug || name);
    if (!normalizedSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
      setFormError('App URL Slug must contain only lowercase letters, numbers, and hyphens.');
      return;
    }
    if (name.trim().length < 2) {
      setFormError('App Name must be at least 2 characters.');
      return;
    }
    if (!isValidPackageName(packageName)) {
      setFormError(
        'Enter a valid Android Package Name (for example: com.meraj.paisamanager).'
      );
      return;
    }
    if (shortDescription.trim().length < 5) {
      setFormError('Short Description must be at least 5 characters.');
      return;
    }
    if (privacyPolicyUrl.trim() && !sanitizeHttpsUrl(privacyPolicyUrl)) {
      setFormError('Privacy Policy Link must start with https://');
      return;
    }
    if (
      !pendingIconFile &&
      iconUrl.trim() &&
      !iconUrl.startsWith('data:image/') &&
      !sanitizeHttpsUrl(iconUrl)
    ) {
      setFormError('App Logo URL must start with https://');
      return;
    }

    // Check Storage availability fresh if an upload is needed
    const needsStorageForApk = apkMode === 'upload' && Boolean(pendingApkFile);
    let canUseStorage = storageAvailable === true;
    if (
      storageAvailable === null &&
      (pendingIconFile || pendingScreenshots.length > 0 || needsStorageForApk)
    ) {
      canUseStorage = await checkStorageAvailable();
      setStorageAvailable(canUseStorage);
    }

    if (needsStorageForApk && !canUseStorage) {
      setFormError(
        `Firebase Storage is not set up on "${projectId || 'this project'}" yet, so direct APK file upload cannot run. Either enable Firebase Storage in Firebase Console → Storage ("Get Started") and deploy storage.rules, OR switch Section 3 to "HTTPS Download Link" and paste an HTTPS APK release link.`
      );
      return;
    }

    // Validate APK requirement when publishing or using link mode
    let resolvedApkUrl = apkUrl.trim();
    if (apkMode === 'link') {
      if (resolvedApkUrl && !sanitizeDownloadUrl(resolvedApkUrl)) {
        setFormError('APK Download Link must be a valid https:// URL (never a fake link).');
        return;
      }
      if (published && !resolvedApkUrl) {
        setFormError(
          'Provide a valid HTTPS APK download URL (or uncheck "Publish to Store" to save as Draft).'
        );
        return;
      }
    } else if (published && !pendingApkFile && !sanitizeDownloadUrl(resolvedApkUrl)) {
      setFormError(
        'Upload a valid .apk file, switch to "HTTPS Download Link", or uncheck "Publish to Store" to save as Draft.'
      );
      return;
    }

    if (githubEnabled && repoUrl.trim() && !sanitizeHttpsUrl(repoUrl)) {
      setFormError('Private GitHub Repository URL must start with https://');
      return;
    }

    try {
      if (!isEditing) {
        setProgress({ phase: 'validating', percent: 0, label: 'Checking URL slug availability...' });
        const exists = await checkSlugExists(normalizedSlug);
        if (exists) {
          setProgress({ phase: 'idle', percent: 0, label: '' });
          setFormError(
            `An app with slug "${normalizedSlug}" already exists. Choose a unique App URL Slug.`
          );
          return;
        }
      }

      let usedInlineFallback = false;

      // 1. Upload or inline-optimize Icon
      let finalIconUrl = iconUrl.trim();
      let finalIconPath = iconPath;
      const oldIconToDelete = pendingIconFile && iconPath ? iconPath : null;

      if (pendingIconFile) {
        if (canUseStorage) {
          try {
            setProgress({ phase: 'uploading-icon', percent: 0, label: 'Uploading App Logo...' });
            const uploadedIcon = await uploadAppIcon(normalizedSlug, pendingIconFile, (pct) => {
              setProgress({
                phase: 'uploading-icon',
                percent: pct,
                label: `Uploading App Logo (${pct}%)...`,
              });
            });
            finalIconUrl = uploadedIcon.url;
            finalIconPath = uploadedIcon.path;
          } catch {
            // Fall back to inline compressed icon if Storage bucket isn't active
            finalIconUrl = await compressImageToDataUrl(pendingIconFile, 192, 0.85);
            finalIconPath = '';
            usedInlineFallback = true;
          }
        } else {
          setProgress({
            phase: 'uploading-icon',
            percent: 45,
            label: 'Optimizing App Logo for Firestore...',
          });
          finalIconUrl = await compressImageToDataUrl(pendingIconFile, 192, 0.85);
          finalIconPath = '';
          usedInlineFallback = true;
        }
      }

      // 2. Upload or inline-optimize Screenshots
      const finalScreenshots: AppScreenshot[] = [...existingScreenshots];
      let inlineBytesTotal =
        estimateDataUrlBytes(finalIconUrl) +
        finalScreenshots.reduce((acc, s) => acc + estimateDataUrlBytes(s.url), 0);

      if (pendingScreenshots.length > 0) {
        for (let i = 0; i < pendingScreenshots.length; i += 1) {
          const shot = pendingScreenshots[i];
          if (canUseStorage) {
            try {
              setProgress({
                phase: 'uploading-screenshots',
                percent: Math.round((i / pendingScreenshots.length) * 100),
                label: `Uploading screenshot ${i + 1} of ${pendingScreenshots.length}...`,
              });
              const uploadedShot = await uploadAppScreenshot(normalizedSlug, shot.file, (pct) => {
                const totalPct = Math.round(((i + pct / 100) / pendingScreenshots.length) * 100);
                setProgress({
                  phase: 'uploading-screenshots',
                  percent: totalPct,
                  label: `Uploading screenshot ${i + 1} of ${pendingScreenshots.length} (${pct}%)...`,
                });
              });
              finalScreenshots.push(uploadedShot);
              continue;
            } catch {
              // Fall through to inline compression
            }
          }

          setProgress({
            phase: 'uploading-screenshots',
            percent: Math.round(((i + 0.5) / pendingScreenshots.length) * 100),
            label: `Optimizing screenshot ${i + 1} of ${pendingScreenshots.length}...`,
          });
          const optimizedUrl = await compressImageToDataUrl(shot.file, 720, 0.76);
          inlineBytesTotal += estimateDataUrlBytes(optimizedUrl);
          if (inlineBytesTotal > MAX_INLINE_DOC_IMAGE_BYTES) {
            throw new Error(
              'Combined inline screenshots exceed Firestore document size safety limit (~700 KB). Reduce screenshot count, paste HTTPS screenshot URLs, or enable Firebase Storage.'
            );
          }
          finalScreenshots.push({ url: optimizedUrl });
          usedInlineFallback = true;
        }
      }

      // 3. Upload APK if selected in upload mode
      let finalApkPath = apkPath;
      let finalApkFileName = apkFileName;
      let finalSizeBytes = sizeBytes;
      let finalSizeFormatted = sizeFormatted;
      let finalSha256 = apkSha256;
      const oldApkToDelete = pendingApkFile && apkPath ? apkPath : null;

      if (apkMode === 'upload' && pendingApkFile) {
        const downloadName = buildApkDownloadFileName(name, version);
        setProgress({ phase: 'uploading-apk', percent: 0, label: 'Uploading APK package...' });
        const uploadedApk = await uploadAppApk(
          normalizedSlug,
          pendingApkFile,
          downloadName,
          (pct) => {
            setProgress({
              phase: 'uploading-apk',
              percent: pct,
              label: `Uploading APK (${pct}%)...`,
            });
          }
        );
        resolvedApkUrl = uploadedApk.url;
        finalApkPath = uploadedApk.path;
        finalApkFileName = downloadName;
        finalSizeBytes = pendingApkFile.size;
        finalSizeFormatted = formatBytes(pendingApkFile.size);
        finalSha256 = apkValidation?.sha256 || finalSha256;
      } else if (apkMode === 'link') {
        finalApkPath = '';
        finalApkFileName = buildApkDownloadFileName(name, version);
      }

      // 4. Save App document to Cloud Firestore
      setProgress({ phase: 'saving', percent: 95, label: 'Saving app metadata...' });
      await saveAppRecord(
        normalizedSlug,
        {
          slug: normalizedSlug,
          name,
          packageName,
          shortDescription,
          fullDescription,
          category,
          version,
          sizeBytes: finalSizeBytes || 0,
          sizeFormatted: finalSizeFormatted || formatBytes(finalSizeBytes || 0),
          minAndroidVersion,
          whatsNew,
          iconUrl: finalIconUrl,
          iconPath: finalIconPath,
          screenshots: finalScreenshots,
          apkUrl: resolvedApkUrl,
          apkPath: finalApkPath,
          apkFileName: finalApkFileName,
          apkSha256: finalSha256,
          privacyPolicyUrl: privacyPolicyUrl.trim() || undefined,
          published,
          featured,
        },
        !isEditing
      );

      // 5. Save or delete private GitHub tracking doc (admin-only Firestore collection)
      if (githubEnabled) {
        await saveAppGitHubMetadata(normalizedSlug, {
          enabled: true,
          repoUrl,
          repoName,
          buildInfo,
          releaseInfo,
          appVersion: githubVersion || version,
        });
      } else if (isEditing) {
        await deleteAppGitHubMetadata(normalizedSlug).catch(() => undefined);
      }

      // 6. Safely clean up replaced/removed Storage assets if Storage is active
      if (canUseStorage) {
        await Promise.all([
          oldIconToDelete ? deleteStorageAsset(oldIconToDelete).catch(() => undefined) : null,
          oldApkToDelete ? deleteStorageAsset(oldApkToDelete).catch(() => undefined) : null,
          ...removedScreenshotPaths.map((p) => deleteStorageAsset(p).catch(() => undefined)),
        ]);
      }

      setIconUrl(finalIconUrl);
      setIconPath(finalIconPath);
      setProgress({ phase: 'idle', percent: 100, label: '' });

      showToast({
        type: 'success',
        title: isEditing ? 'Application Updated' : 'Application Created',
        description: usedInlineFallback
          ? `${name} v${version} saved (images optimized inline in Firestore).`
          : `${name} v${version} saved successfully.`,
      });
      navigate('/admin/apps');
    } catch (err) {
      setProgress({ phase: 'idle', percent: 0, label: '' });
      const msg = err instanceof Error ? err.message : 'Failed to save application.';
      setFormError(msg);
      showToast({ type: 'error', title: 'Save Failed', description: msg });
    }
  };

  const isBusy = progress.phase !== 'idle';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {storageAvailable === false && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div className="space-y-1">
            <p className="font-semibold">
              Firebase Storage is not initialized on <code>{projectId || 'this project'}</code> yet — Free Spark Mode Active
            </p>
            <p>
              App Logo &amp; Screenshots you upload are automatically optimized and saved directly in
              Firestore, and you can publish apps using the <strong>HTTPS Download Link</strong>{' '}
              mode for APKs (or enable Storage in Firebase Console → Storage → Get Started anytime).
            </p>
          </div>
        </div>
      )}

      {formError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Progress Banner */}
      {isBusy && (
        <div className="rounded-2xl border border-blue-500/30 bg-blue-50 p-4 dark:border-sky-400/30 dark:bg-sky-950/40">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-800 dark:text-sky-200">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {progress.label}
            </span>
            <span>{progress.percent}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-blue-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-200"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Section 1: Core Info */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          1. Application Identity & Details
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              App Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Paisa Manager"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Permanent App URL Slug *
            </label>
            <input
              type="text"
              required
              disabled={isEditing}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="paisa-manager"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none disabled:opacity-65 dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Public URL: <code>/apps/{slug || 'your-app'}</code> (stays fixed across APK updates)
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Package Name (Application ID) *
            </label>
            <input
              type="text"
              required
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="com.meraj.paisamanager"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AppCategory)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            >
              {APP_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              App Version *
            </label>
            <input
              type="text"
              required
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="1.0.0"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Minimum Android Version *
            </label>
            <select
              value={minAndroidVersion}
              onChange={(e) => setMinAndroidVersion(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            >
              {MIN_ANDROID_VERSIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              App Privacy Policy Link (Optional — defaults to store privacy policy)
            </label>
            <input
              type="url"
              value={privacyPolicyUrl}
              onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Descriptions & Changelog */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          2. Descriptions & What&apos;s New
        </h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Short Description * (max 220 characters)
            </label>
            <input
              type="text"
              required
              maxLength={220}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise one-line overview displayed on store cards"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Full Description
            </label>
            <textarea
              rows={5}
              maxLength={15000}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              placeholder="Detailed overview, key features, permissions, and usage notes..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              What&apos;s New (Release Notes for v{version || '1.0.0'})
            </label>
            <textarea
              rows={3}
              maxLength={5000}
              value={whatsNew}
              onChange={(e) => setWhatsNew(e.target.value)}
              placeholder="- Added offline export&#10;- Fixed dark mode contrast&#10;- Performance improvements"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
            />
          </div>
        </div>
      </section>

      {/* Section 3: APK File & Download Management */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              3. APK File & Download Link
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload a validated <code>.apk</code> package (max {MAX_APK_SIZE_MB} MB) or manage an
              authorized HTTPS release link.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-sky-500/20 dark:bg-[#081327]">
            <button
              type="button"
              onClick={() => setApkMode('upload')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                apkMode === 'upload'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Upload APK
            </button>
            <button
              type="button"
              onClick={() => setApkMode('link')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                apkMode === 'link'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              HTTPS Download Link
            </button>
          </div>
        </div>

        {apkMode === 'upload' ? (
          <div className="mt-4 space-y-3">
            {storageAvailable === false && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                Direct APK uploads require Firebase Storage to be enabled first (Firebase Console →
                Storage → Get Started). Without Storage enabled, switch to{' '}
                <button
                  type="button"
                  onClick={() => setApkMode('link')}
                  className="font-bold underline"
                >
                  HTTPS Download Link
                </button>{' '}
                to paste a GitHub Release or CDN download URL.
              </div>
            )}

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-7 text-center transition hover:border-blue-500 dark:border-sky-500/30 dark:bg-[#081327] dark:hover:border-sky-400">
              <FileArchive className="h-8 w-8 text-blue-600 dark:text-sky-400" />
              <span className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                {pendingApkFile
                  ? `Selected: ${pendingApkFile.name}`
                  : existingApp?.apkUrl
                    ? 'Click to upload a new APK version (replaces existing APK)'
                    : 'Click to select compiled .apk file'}
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Validates .apk extension, ZIP signature, AndroidManifest.xml & max {MAX_APK_SIZE_MB}{' '}
                MB limit
              </span>
              <input
                type="file"
                accept=".apk,application/vnd.android.package-archive"
                onChange={handleApkSelect}
                className="sr-only"
              />
            </label>

            {apkValidation && apkValidation.valid && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Valid Android APK verified ({apkValidation.sizeFormatted})
                </span>
                {apkValidation.sha256 && (
                  <span className="font-mono text-[10px] opacity-85">
                    SHA-256: {apkValidation.sha256.slice(0, 16)}…
                  </span>
                )}
              </div>
            )}

            {!pendingApkFile && existingApp?.apkUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-white/10 dark:bg-[#081327]">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Current APK: <code>{existingApp.apkFileName || 'Hosted APK'}</code> (
                  {existingApp.sizeFormatted})
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">Active download link</span>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Authorized APK Download URL (HTTPS)
                </label>
                <input
                  type="url"
                  value={apkUrl}
                  onChange={(e) => setApkUrl(e.target.value)}
                  placeholder="https://github.com/user/releases/download/v1.0.0/app-release.apk"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  App Size Label (e.g. 14.5 MB)
                </label>
                <input
                  type="text"
                  value={sizeFormatted}
                  onChange={(e) => setSizeFormatted(e.target.value)}
                  placeholder="14.5 MB"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Tip: You can host APK files on a public release CDN / GitHub Releases / Cloudflare R2
              and paste the direct <code>https://...apk</code> link here. Saving as Draft works even
              before adding an APK URL.
            </p>
          </div>
        )}
      </section>

      {/* Section 4: App Logo & Screenshots */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          4. App Logo & Screenshots
        </h2>

        <div className="mt-4 grid gap-6 md:grid-cols-12">
          <div className="space-y-2.5 md:col-span-5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              App Logo (PNG / JPEG / WebP, max 5 MB)
            </p>
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-sky-500/25 dark:bg-[#081327]">
                {iconPreview ? (
                  <img
                    src={iconPreview}
                    alt="App logo preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <ImagePlus className="h-7 w-7" />
                  </div>
                )}
              </div>
              <label className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-sky-500/25 dark:bg-[#081327] dark:text-sky-300">
                {iconPreview ? 'Change Logo' : 'Upload Logo'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleIconSelect}
                  className="sr-only"
                />
              </label>
            </div>
            <div>
              <input
                type="url"
                value={iconUrl.startsWith('data:') ? '' : iconUrl}
                onChange={(e) => handleIconUrlInput(e.target.value)}
                placeholder="Or paste Logo HTTPS URL (https://...)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-3 md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Screenshots ({existingScreenshots.length + pendingScreenshots.length}/
                {MAX_SCREENSHOT_COUNT})
              </p>
              <label className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-slate-100 dark:border-sky-500/25 dark:bg-[#081327] dark:text-sky-300">
                + Upload Screenshots
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleScreenshotsSelect}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={screenshotUrlInput}
                onChange={(e) => setScreenshotUrlInput(e.target.value)}
                placeholder="Or paste Screenshot HTTPS URL (https://...)"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddScreenshotUrl}
                className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:border-sky-500/25 dark:bg-[#081327] dark:text-sky-300"
              >
                Add URL
              </button>
            </div>

            {existingScreenshots.length === 0 && pendingScreenshots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-xs text-slate-500 dark:border-sky-500/20 dark:bg-[#081327] dark:text-slate-400">
                No screenshots added yet. Upload mobile screenshots or paste HTTPS image URLs.
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {existingScreenshots.map((shot, idx) => (
                  <div
                    key={`${shot.url.slice(0, 32)}-${idx}`}
                    className="group relative h-32 w-20 overflow-hidden rounded-xl border border-slate-200 dark:border-sky-500/20"
                  >
                    <img
                      src={shot.url}
                      alt={`Existing screenshot ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingScreenshot(idx)}
                      className="absolute top-1 right-1 rounded-lg bg-rose-600/90 p-1 text-white opacity-90 hover:bg-rose-500"
                      aria-label="Remove screenshot"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {pendingScreenshots.map((shot) => (
                  <div
                    key={shot.id}
                    className="group relative h-32 w-20 overflow-hidden rounded-xl border-2 border-sky-400/60"
                  >
                    <img
                      src={shot.previewUrl}
                      alt="New screenshot preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePendingScreenshot(shot.id)}
                      className="absolute top-1 right-1 rounded-lg bg-rose-600/90 p-1 text-white opacity-90 hover:bg-rose-500"
                      aria-label="Remove pending screenshot"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Optional Private GitHub Integration */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-sky-500/15 dark:text-sky-300">
              <GitBranch className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                5. Private GitHub Release Tracking (Optional)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Admin-only metadata — never readable by public visitors.
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={githubEnabled}
              onChange={(e) => setGithubEnabled(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Link Private GitHub Repo Info
          </label>
        </div>

        {githubEnabled && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 dark:border-white/10">
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                Stored exclusively in admin-only Firestore (<code>appGitHub/{slug || 'id'}</code>).
                Never save GitHub Personal Access Tokens (PATs) or secrets here. Public visitors
                download APKs exclusively from your public Firebase Storage / HTTPS release URL.
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Private GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/meraj/private-android-app"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Repository Name
                </label>
                <input
                  type="text"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  placeholder="meraj/paisa-manager-android"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Build Information
                </label>
                <input
                  type="text"
                  value={buildInfo}
                  onChange={(e) => setBuildInfo(e.target.value)}
                  placeholder="main @ a1b2c3d • release-signed universal APK"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Tracked Release Version
                </label>
                <input
                  type="text"
                  value={githubVersion}
                  onChange={(e) => setGithubVersion(e.target.value)}
                  placeholder={version}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  APK Release Notes / Tag Reference
                </label>
                <textarea
                  rows={2}
                  value={releaseInfo}
                  onChange={(e) => setReleaseInfo(e.target.value)}
                  placeholder="Tag v1.0.0-release • ProGuard/R8 enabled • Keystore verified"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Section 6: Publish & Featured Flags */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-sky-500/15 dark:bg-[#0d1b36]">
        <div className="flex flex-wrap gap-6">
          <label className="inline-flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Publish to Store
            </span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-amber-500"
            />
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Feature on Homepage
            </span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => navigate('/admin/apps')}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 disabled:opacity-60"
          >
            {isBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isEditing ? 'Save Changes' : 'Create Application'}
          </button>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="h-4 w-4 text-emerald-500" />
        <span>
          Protected by Firebase Authentication, Firestore Rules, and Firebase Storage Rules.
        </span>
      </div>
    </form>
  );
}
