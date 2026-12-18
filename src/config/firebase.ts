import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL?.trim() || undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID?.trim() || undefined,
};

const PLACEHOLDER_PREFIXES = ['your_', 'your-project', 'replace_'];

function isValidEnvValue(val?: string): boolean {
  if (!val) return false;
  const lower = val.toLowerCase();
  return !PLACEHOLDER_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

export const isFirebaseConfigured =
  isValidEnvValue(firebaseConfig.apiKey) &&
  isValidEnvValue(firebaseConfig.authDomain) &&
  isValidEnvValue(firebaseConfig.projectId) &&
  isValidEnvValue(firebaseConfig.storageBucket) &&
  isValidEnvValue(firebaseConfig.appId);

export const useFirebaseEmulators =
  import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';

let firebaseApp: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let analytics: Analytics | null = null;
let emulatorsConnected = false;

if (isFirebaseConfigured) {
  firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
  storage = getStorage(firebaseApp);

  if (
    typeof window !== 'undefined' &&
    !useFirebaseEmulators &&
    isValidEnvValue(firebaseConfig.measurementId)
  ) {
    isAnalyticsSupported()
      .then((supported) => {
        if (supported && firebaseApp && !analytics) {
          analytics = getAnalytics(firebaseApp);
        }
      })
      .catch(() => undefined);
  }

  if (useFirebaseEmulators && !emulatorsConnected && typeof window !== 'undefined') {
    try {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      connectStorageEmulator(storage, '127.0.0.1', 9199);
      emulatorsConnected = true;
    } catch {
      // Already connected during HMR
    }
  }
}

export function getFirebaseProjectSummary() {
  return {
    configured: isFirebaseConfigured,
    emulators: useFirebaseEmulators,
    projectId: isValidEnvValue(firebaseConfig.projectId) ? firebaseConfig.projectId : null,
    authDomain: isValidEnvValue(firebaseConfig.authDomain) ? firebaseConfig.authDomain : null,
    storageBucket: isValidEnvValue(firebaseConfig.storageBucket)
      ? firebaseConfig.storageBucket
      : null,
  };
}

export { firebaseApp, auth, db, storage, analytics };
