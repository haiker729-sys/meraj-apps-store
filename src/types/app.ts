export type AppCategory =
  | 'Finance'
  | 'Education'
  | 'Entertainment'
  | 'Shopping'
  | 'Tools'
  | 'Utilities'
  | 'Productivity'
  | 'Health & Fitness';

export interface AppScreenshot {
  url: string;
  path?: string;
}

export interface AppRecord {
  id: string;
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
  downloadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Private GitHub integration metadata stored strictly in admin-only Firestore (`appGitHub/{appId}`).
 * Never exposed to public visitors or included in public `apps` documents.
 */
export interface AppGitHubMetadata {
  appId: string;
  enabled: boolean;
  repoUrl: string;
  repoName: string;
  buildInfo: string;
  releaseInfo: string;
  appVersion: string;
  updatedAt?: Date;
}

export type AppSortOption = 'newest' | 'updated' | 'popular' | 'name';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'resolved';
  createdAt: Date;
}

export interface DownloadEventRecord {
  id: string;
  appId: string;
  appName: string;
  version: string;
  timestamp: Date;
}

export interface ApkValidationResult {
  valid: boolean;
  error?: string;
  sizeBytes: number;
  sizeFormatted: string;
  hasZipMagic: boolean;
  hasManifestEntry: boolean;
  sha256?: string;
}

export interface UploadProgressState {
  phase: 'idle' | 'validating' | 'uploading-icon' | 'uploading-screenshots' | 'uploading-apk' | 'saving';
  percent: number;
  label: string;
}
