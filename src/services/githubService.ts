import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { AppGitHubMetadata } from '../types/app';
import { sanitizeHttpsUrl } from '../utils/formatters';

/**
 * Private admin-only GitHub repository & build/release tracking.
 * Protected by Firestore Security Rules (`allow read, write: if isAdmin();`).
 * Never store GitHub Personal Access Tokens (PATs) or private secrets here.
 */
export async function fetchAppGitHubMetadata(appId: string): Promise<AppGitHubMetadata | null> {
  if (!db || !appId) return null;
  const snap = await getDoc(doc(db, 'appGitHub', appId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    appId,
    enabled: Boolean(data.enabled),
    repoUrl: typeof data.repoUrl === 'string' ? data.repoUrl : '',
    repoName: typeof data.repoName === 'string' ? data.repoName : '',
    buildInfo: typeof data.buildInfo === 'string' ? data.buildInfo : '',
    releaseInfo: typeof data.releaseInfo === 'string' ? data.releaseInfo : '',
    appVersion: typeof data.appVersion === 'string' ? data.appVersion : '',
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : undefined,
  };
}

export async function saveAppGitHubMetadata(
  appId: string,
  payload: Omit<AppGitHubMetadata, 'appId' | 'updatedAt'>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');

  const safeRepoUrl = payload.repoUrl.trim() ? sanitizeHttpsUrl(payload.repoUrl) : '';
  if (payload.repoUrl.trim() && !safeRepoUrl) {
    throw new Error('GitHub Repository URL must be a valid https:// URL.');
  }

  await setDoc(doc(db, 'appGitHub', appId), {
    enabled: Boolean(payload.enabled),
    repoUrl: safeRepoUrl || '',
    repoName: payload.repoName.trim(),
    buildInfo: payload.buildInfo.trim(),
    releaseInfo: payload.releaseInfo.trim(),
    appVersion: payload.appVersion.trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteAppGitHubMetadata(appId: string): Promise<void> {
  if (!db || !appId) return;
  await deleteDoc(doc(db, 'appGitHub', appId));
}
