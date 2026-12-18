import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signInAdmin: (email: string, password: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function verifyUserIsAdmin(firebaseUser: User): Promise<boolean> {
  try {
    const tokenResult = await firebaseUser.getIdTokenResult();
    if (tokenResult.claims?.admin === true) {
      return true;
    }
  } catch {
    // Continue to Firestore check
  }

  if (!db) return false;
  try {
    const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return adminDoc.exists();
  } catch {
    return false;
  }
}

function mapFirebaseAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid admin email or password. Please verify your credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please wait a few minutes and try again.';
    case 'auth/user-disabled':
      return 'This admin account has been disabled in Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase Authentication.';
    default:
      return 'Authentication failed. Please check your Firebase configuration and credentials.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const activeAuth = auth;
    if (!isFirebaseConfigured || !activeAuth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(activeAuth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      setLoading(true);
      const verifiedAdmin = await verifyUserIsAdmin(firebaseUser);
      if (verifiedAdmin) {
        setUser(firebaseUser);
        setIsAdmin(true);
        setAuthError(null);
      } else {
        setUser(null);
        setIsAdmin(false);
        setAuthError(
          'Access denied: This account does not have administrator privileges in Firestore (admins/{uid}) or custom claims.'
        );
        await signOut(activeAuth).catch(() => undefined);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInAdmin = useCallback(async (email: string, password: string) => {
    if (!auth) {
      throw new Error('Firebase is not configured. Add your Firebase config to .env.local.');
    }
    setAuthError(null);
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const verifiedAdmin = await verifyUserIsAdmin(credential.user);
      if (!verifiedAdmin) {
        await signOut(auth);
        const message =
          'Account authenticated, but not authorized as Store Admin. Add your UID to the "admins" collection in Firestore.';
        setAuthError(message);
        throw new Error(message);
      }
    } catch (err) {
      const firebaseErr = err as { code?: string; message?: string };
      const message = firebaseErr.code
        ? mapFirebaseAuthError(firebaseErr.code)
        : firebaseErr.message || 'Failed to sign in.';
      setAuthError(message);
      throw new Error(message);
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        authError,
        signInAdmin,
        signOutAdmin,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
