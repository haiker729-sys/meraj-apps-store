import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { isFirebaseConfigured } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/BrandLogo';
import { SeoHead } from '../../components/SeoHead';

export function AdminLoginPage() {
  const { user, isAdmin, loading, authError, signInAdmin, clearAuthError } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/admin';

  if (!loading && user && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signInAdmin(email, password);
    } catch {
      // authError is handled in AuthContext state
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Admin Login" path="/admin/login" noIndex />
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-[#060d1b]">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center">
            <Link to="/">
              <BrandLogo showTagline />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8 dark:border-sky-500/20 dark:bg-[#0d1b36]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-sky-500/15 dark:text-sky-400">
                <Lock className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                  Admin Sign In
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Authorized MERAJ APPS STORE administrators only
                </p>
              </div>
            </div>

            {!isFirebaseConfigured && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Firebase is not configured yet. Add your Firebase Web App config to{' '}
                  <code>.env.local</code> before signing in.
                </span>
              </div>
            )}

            {authError && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                {authError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    clearAuthError();
                    setEmail(e.target.value);
                  }}
                  placeholder="admin@yourdomain.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    clearAuthError();
                    setPassword(e.target.value);
                  }}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !isFirebaseConfigured}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
              </button>
            </form>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-white/10">
              <Link
                to="/"
                className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to Store
              </Link>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Firebase Auth
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
