import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type UploadMetadata,
} from 'firebase/storage';
import {
  getFirebaseProjectSummary,
  storage,
  useFirebaseEmulators,
} from '../config/firebase';
import { slugify } from '../utils/formatters';

export interface UploadedFileResult {
  url: string;
  path: string;
}

let cachedStorageAvailability: boolean | null = null;

/**
 * Checks quickly whether Firebase Storage bucket exists on the configured project.
 * A 404 from firebasestorage.googleapis.com indicates Storage has not been initialized
 * ("Get Started" in Firebase Console) yet.
 */
export async function checkStorageAvailable(forceRefresh = false): Promise<boolean> {
  if (!storage) return false;
  if (useFirebaseEmulators) return true;
  if (!forceRefresh && cachedStorageAvailability !== null) {
    return cachedStorageAvailability;
  }

  const { storageBucket } = getFirebaseProjectSummary();
  if (!storageBucket) return false;

  try {
    const res = await fetch(
      `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(storageBucket)}/o`,
      { method: 'GET' }
    );
    const available = res.status !== 404;
    cachedStorageAvailability = available;
    return available;
  } catch {
    return true;
  }
}

export function mapStorageError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const msg = (err as { message?: string })?.message || '';

  if (
    code === 'storage/bucket-not-found' ||
    code === 'storage/project-not-found' ||
    code === 'storage/unknown' ||
    msg.includes('404')
  ) {
    return 'Firebase Storage is not set up on this Firebase project yet. Enable Storage in Firebase Console → Storage ("Get Started") and deploy storage.rules, or use the HTTPS Download Link option for your APK.';
  }
  if (code === 'storage/unauthorized') {
    return 'Storage upload denied by Firebase Storage Rules. Ensure your admin UID is in Firestore "admins/{uid}" and storage.rules are deployed.';
  }
  if (code === 'storage/canceled') {
    return 'Upload was canceled.';
  }
  return msg || 'File upload failed.';
}

function sanitizeStorageFileName(originalName: string, fallbackExt: string): string {
  const dotIdx = originalName.lastIndexOf('.');
  const rawBase = dotIdx > 0 ? originalName.slice(0, dotIdx) : originalName;
  const rawExt = dotIdx > 0 ? originalName.slice(dotIdx + 1).toLowerCase() : fallbackExt;
  const safeBase = slugify(rawBase) || 'asset';
  const safeExt = rawExt.replace(/[^a-z0-9]/g, '') || fallbackExt;
  return `${Date.now()}-${safeBase}.${safeExt}`;
}

function uploadWithProgress(
  path: string,
  file: File,
  metadata: UploadMetadata,
  onProgress?: (percent: number) => void
): Promise<UploadedFileResult> {
  if (!storage) {
    return Promise.reject(new Error('Firebase Storage is not configured.'));
  }

  const storageRef = ref(storage, path);
  const task = uploadBytesResumable(storageRef, file, metadata);

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        reject(new Error(mapStorageError(error)));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, path });
        } catch (err) {
          reject(new Error(mapStorageError(err)));
        }
      }
    );
  });
}

export function uploadAppIcon(
  appId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedFileResult> {
  const fileName = sanitizeStorageFileName(file.name, 'png');
  const path = `apps/${appId}/icon/${fileName}`;
  return uploadWithProgress(
    path,
    file,
    {
      contentType: file.type || 'image/png',
      cacheControl: 'public, max-age=31536000',
    },
    onProgress
  );
}

export function uploadAppScreenshot(
  appId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedFileResult> {
  const fileName = sanitizeStorageFileName(file.name, 'png');
  const path = `apps/${appId}/screenshots/${fileName}`;
  return uploadWithProgress(
    path,
    file,
    {
      contentType: file.type || 'image/png',
      cacheControl: 'public, max-age=31536000',
    },
    onProgress
  );
}

export function uploadAppApk(
  appId: string,
  file: File,
  downloadFileName: string,
  onProgress?: (percent: number) => void
): Promise<UploadedFileResult> {
  const fileName = sanitizeStorageFileName(file.name, 'apk');
  const path = `apps/${appId}/apk/${fileName}`;
  const safeDownloadName = downloadFileName.replace(/[^a-zA-Z0-9._-]/g, '_');

  return uploadWithProgress(
    path,
    file,
    {
      contentType: 'application/vnd.android.package-archive',
      contentDisposition: `attachment; filename="${safeDownloadName}"`,
      cacheControl: 'public, max-age=86400',
    },
    onProgress
  );
}

export async function deleteStorageAsset(path?: string): Promise<void> {
  if (!storage || !path) return;
  try {
    await deleteObject(ref(storage, path));
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code !== 'storage/object-not-found') {
      throw err;
    }
  }
}
