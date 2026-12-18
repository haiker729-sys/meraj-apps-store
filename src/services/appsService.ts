import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  addDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type {
  AppCategory,
  AppRecord,
  AppScreenshot,
  DownloadEventRecord,
} from '../types/app';
import { sanitizeDownloadUrl } from '../utils/formatters';

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'number' || typeof value === 'string') {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function mapDocToApp(id: string, data: Record<string, unknown>): AppRecord {
  const screenshotsRaw = Array.isArray(data.screenshots) ? data.screenshots : [];
  const screenshots: AppScreenshot[] = screenshotsRaw
    .map((item) => {
      if (typeof item === 'string') return { url: item };
      if (item && typeof item === 'object' && typeof (item as AppScreenshot).url === 'string') {
        const sc = item as AppScreenshot;
        return { url: sc.url, path: sc.path };
      }
      return null;
    })
    .filter((item): item is AppScreenshot => item !== null && Boolean(item.url));

  return {
    id,
    slug: typeof data.slug === 'string' && data.slug ? data.slug : id,
    name: typeof data.name === 'string' ? data.name : 'Untitled App',
    packageName: typeof data.packageName === 'string' ? data.packageName : '',
    shortDescription: typeof data.shortDescription === 'string' ? data.shortDescription : '',
    fullDescription: typeof data.fullDescription === 'string' ? data.fullDescription : '',
    category: (typeof data.category === 'string' ? data.category : 'Utilities') as AppCategory,
    version: typeof data.version === 'string' ? data.version : '1.0.0',
    sizeBytes: typeof data.sizeBytes === 'number' ? data.sizeBytes : 0,
    sizeFormatted: typeof data.sizeFormatted === 'string' ? data.sizeFormatted : '0 B',
    minAndroidVersion:
      typeof data.minAndroidVersion === 'string' ? data.minAndroidVersion : 'Android 8.0 (API 26)+',
    whatsNew: typeof data.whatsNew === 'string' ? data.whatsNew : '',
    iconUrl: typeof data.iconUrl === 'string' ? data.iconUrl : '',
    iconPath: typeof data.iconPath === 'string' ? data.iconPath : undefined,
    screenshots,
    apkUrl: typeof data.apkUrl === 'string' ? data.apkUrl : '',
    apkPath: typeof data.apkPath === 'string' ? data.apkPath : undefined,
    apkFileName: typeof data.apkFileName === 'string' ? data.apkFileName : undefined,
    apkSha256: typeof data.apkSha256 === 'string' ? data.apkSha256 : undefined,
    privacyPolicyUrl:
      typeof data.privacyPolicyUrl === 'string' && data.privacyPolicyUrl
        ? data.privacyPolicyUrl
        : undefined,
    published: Boolean(data.published),
    featured: Boolean(data.featured),
    downloadCount: typeof data.downloadCount === 'number' ? data.downloadCount : 0,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export async function fetchPublishedApps(): Promise<AppRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'apps'),
    where('published', '==', true),
    orderBy('updatedAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDocToApp(d.id, d.data()));
}

export async function fetchPublishedAppBySlug(slug: string): Promise<AppRecord | null> {
  if (!isFirebaseConfigured || !db || !slug) return null;
  try {
    const docRef = doc(db, 'apps', slug);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    const app = mapDocToApp(snap.id, snap.data());
    if (!app.published) return null;
    return app;
  } catch {
    return null;
  }
}

export async function fetchAllAppsAdmin(): Promise<AppRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(collection(db, 'apps'), orderBy('updatedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapDocToApp(d.id, d.data()));
}

export async function fetchAppByIdAdmin(appId: string): Promise<AppRecord | null> {
  if (!isFirebaseConfigured || !db || !appId) return null;
  const snap = await getDoc(doc(db, 'apps', appId));
  if (!snap.exists()) return null;
  return mapDocToApp(snap.id, snap.data());
}

export async function checkSlugExists(slug: string): Promise<boolean> {
  if (!isFirebaseConfigured || !db || !slug) return false;
  const snap = await getDoc(doc(db, 'apps', slug));
  return snap.exists();
}

export interface SaveAppPayload {
  slug: string;
  name: string;
  packageName: string;
  shortDescription: string;
  fullDescription: string;
  category: AppCategory;
  version: string;
  sizeBytes: number;
  sizeFormatted: string;
  minAndroidVersion: string;
  whatsNew: string;
  iconUrl: string;
  iconPath?: string;
  screenshots: AppScreenshot[];
  apkUrl: string;
  apkPath?: string;
  apkFileName?: string;
  apkSha256?: string;
  privacyPolicyUrl?: string;
  published: boolean;
  featured: boolean;
}

export async function saveAppRecord(
  appId: string,
  payload: SaveAppPayload,
  isNew: boolean
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');

  const safeApkUrl = payload.apkUrl ? sanitizeDownloadUrl(payload.apkUrl) : '';
  if (payload.published && !safeApkUrl) {
    throw new Error('Cannot publish an application without a valid APK file or HTTPS download URL.');
  }

  const docRef = doc(db, 'apps', appId);
  const baseData: Record<string, unknown> = {
    slug: payload.slug,
    name: payload.name.trim(),
    packageName: payload.packageName.trim(),
    shortDescription: payload.shortDescription.trim(),
    fullDescription: payload.fullDescription.trim(),
    category: payload.category,
    version: payload.version.trim(),
    sizeBytes: Math.max(0, Math.round(payload.sizeBytes)),
    sizeFormatted: payload.sizeFormatted.trim() || '0 B',
    minAndroidVersion: payload.minAndroidVersion.trim(),
    whatsNew: payload.whatsNew.trim(),
    iconUrl: payload.iconUrl.trim(),
    iconPath: payload.iconPath || '',
    screenshots: payload.screenshots.map((s) => ({ url: s.url, path: s.path || '' })),
    apkUrl: safeApkUrl || '',
    apkPath: payload.apkPath || '',
    apkFileName: payload.apkFileName || '',
    apkSha256: payload.apkSha256 || '',
    privacyPolicyUrl: payload.privacyPolicyUrl?.trim() || '',
    published: Boolean(payload.published),
    featured: Boolean(payload.featured),
    updatedAt: serverTimestamp(),
  };

  if (isNew) {
    await setDoc(docRef, {
      ...baseData,
      downloadCount: 0,
      createdAt: serverTimestamp(),
    });
  } else {
    await updateDoc(docRef, baseData);
  }
}

export async function updateAppStatusFlags(
  appId: string,
  updates: Partial<Pick<AppRecord, 'published' | 'featured'>>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  if (updates.published === true) {
    const existing = await fetchAppByIdAdmin(appId);
    if (!existing || !sanitizeDownloadUrl(existing.apkUrl)) {
      throw new Error('Upload a valid APK or set a valid HTTPS download URL before publishing.');
    }
  }
  await updateDoc(doc(db, 'apps', appId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteAppDocument(appId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  await deleteDoc(doc(db, 'apps', appId));
}

export async function recordAppDownload(app: AppRecord): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await updateDoc(doc(db, 'apps', app.id), {
      downloadCount: increment(1),
    });
    await addDoc(collection(db, 'downloadEvents'), {
      appId: app.id,
      appName: app.name,
      version: app.version,
      timestamp: serverTimestamp(),
    }).catch(() => undefined);
  } catch {
    // Do not block real APK file download if network/counter update fails
  }
}

export async function fetchRecentDownloadEvents(maxRows = 50): Promise<DownloadEventRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'downloadEvents'),
    orderBy('timestamp', 'desc'),
    limit(maxRows)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      appId: String(data.appId || ''),
      appName: String(data.appName || ''),
      version: String(data.version || ''),
      timestamp: toDate(data.timestamp),
    };
  });
}
