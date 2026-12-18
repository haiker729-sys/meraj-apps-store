import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminGuard } from './components/admin/AdminGuard';
import { AdminLayout } from './components/admin/AdminLayout';
import { HomePage } from './pages/HomePage';
import { AllAppsPage } from './pages/AllAppsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { LatestAppsPage } from './pages/LatestAppsPage';
import { AppDetailsPage } from './pages/AppDetailsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { NotFoundPage } from './pages/NotFoundPage';

// Code-split Admin Portal so public visitors never download admin dashboard bundles
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminAppsPage = lazy(() =>
  import('./pages/admin/AdminAppsPage').then((m) => ({ default: m.AdminAppsPage }))
);
const AdminAppEditorPage = lazy(() =>
  import('./pages/admin/AdminAppEditorPage').then((m) => ({ default: m.AdminAppEditorPage }))
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-sky-400" />
        Loading...
      </div>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/apps" element={<AllAppsPage />} />
                  <Route path="/apps/:slug" element={<AppDetailsPage />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/categories/:categorySlug" element={<CategoriesPage />} />
                  <Route path="/latest" element={<LatestAppsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/admin/login" element={<AdminLoginPage />} />

                <Route element={<AdminGuard />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="apps" element={<AdminAppsPage />} />
                    <Route path="apps/new" element={<AdminAppEditorPage />} />
                    <Route path="apps/:appId/edit" element={<AdminAppEditorPage />} />
                    <Route path="messages" element={<AdminMessagesPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
