import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type UploadMetadata,
} from 'firebase/storage';
import { storage } from '../config/firebase';
import { slugify } from '../utils/formatters';

export interface UploadedFileResult {
  url: string;
  path: string;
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
        reject(error);
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, path });
        } catch (err) {
          reject(err);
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
