import type { AppCategory } from '../types/app';

export const BRAND_NAME = 'MERAJ APPS STORE';
export const BRAND_TAGLINE = 'All My Apps, One Place.';
export const BRAND_DESCRIPTION =
  'Official Android application marketplace by Meraj. Browse, verify, and download self-developed Android APKs directly from one trusted place.';

export const SUPPORT_EMAIL =
  import.meta.env.VITE_SUPPORT_EMAIL || 'contact@merajappsstore.com';

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'https://merajappsstore.web.app')
).replace(/\/+$/, '');

const parsedMaxApkMb = Number(import.meta.env.VITE_MAX_APK_SIZE_MB);
export const MAX_APK_SIZE_MB =
  Number.isFinite(parsedMaxApkMb) && parsedMaxApkMb > 0 ? parsedMaxApkMb : 150;
export const MAX_APK_SIZE_BYTES = MAX_APK_SIZE_MB * 1024 * 1024;

export const MAX_ICON_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_SCREENSHOT_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_SCREENSHOT_COUNT = 8;

export const ACCEPTED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export interface CategoryMeta {
  name: AppCategory;
  slug: string;
  description: string;
  accent: string;
}

export const APP_CATEGORIES: CategoryMeta[] = [
  {
    name: 'Finance',
    slug: 'finance',
    description: 'Expense trackers, budgeting tools, and smart money managers.',
    accent: 'from-emerald-500/20 to-teal-500/10 text-emerald-500 border-emerald-500/25',
  },
  {
    name: 'Education',
    slug: 'education',
    description: 'Study companions, notes, calculators, and interactive learning apps.',
    accent: 'from-sky-500/20 to-blue-500/10 text-sky-400 border-sky-500/25',
  },
  {
    name: 'Entertainment',
    slug: 'entertainment',
    description: 'Media players, offline games, and creative leisure experiences.',
    accent: 'from-purple-500/20 to-indigo-500/10 text-purple-400 border-purple-500/25',
  },
  {
    name: 'Shopping',
    slug: 'shopping',
    description: 'Price trackers, smart shopping lists, and marketplace utilities.',
    accent: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/25',
  },
  {
    name: 'Tools',
    slug: 'tools',
    description: 'Developer helpers, device diagnostics, and quick daily converters.',
    accent: 'from-blue-500/20 to-cyan-500/10 text-blue-400 border-blue-500/25',
  },
  {
    name: 'Utilities',
    slug: 'utilities',
    description: 'File organizers, backup helpers, and lightweight system utilities.',
    accent: 'from-cyan-500/20 to-sky-500/10 text-cyan-400 border-cyan-500/25',
  },
  {
    name: 'Productivity',
    slug: 'productivity',
    description: 'Task planners, focus timers, and workflow automation apps.',
    accent: 'from-indigo-500/20 to-blue-500/10 text-indigo-400 border-indigo-500/25',
  },
  {
    name: 'Health & Fitness',
    slug: 'health-fitness',
    description: 'Habit builders, workout timers, and wellness trackers.',
    accent: 'from-rose-500/20 to-pink-500/10 text-rose-400 border-rose-500/25',
  },
];

export const MIN_ANDROID_VERSIONS = [
  'Android 6.0 (API 23)+',
  'Android 7.0 (API 24)+',
  'Android 8.0 (API 26)+',
  'Android 9.0 (API 28)+',
  'Android 10 (API 29)+',
  'Android 11 (API 30)+',
  'Android 12 (API 31)+',
  'Android 13 (API 33)+',
  'Android 14 (API 34)+',
];

export const APPS_PAGE_SIZE = 12;
