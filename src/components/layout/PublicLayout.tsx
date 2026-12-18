import { Outlet } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { isFirebaseConfigured } from '../../config/firebase';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#060d1b] dark:text-slate-100">
      <Navbar />
      {!isFirebaseConfigured && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-800 dark:text-amber-200">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Firebase environment variables are not configured yet. Copy <code>.env.example</code>{' '}
            to <code>.env.local</code> with your Firebase credentials to connect live apps and admin
            uploads.
          </span>
        </div>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
