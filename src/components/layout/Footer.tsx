import { Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { APP_CATEGORIES, BRAND_NAME, BRAND_TAGLINE } from '../../config/constants';
import { BrandLogo } from '../BrandLogo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-sky-500/15 dark:bg-[#050b17]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo showTagline />
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Official Android marketplace for apps developed by Meraj. Direct, verified APK
              releases with transparent version history.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Direct Developer Releases
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase dark:text-white">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" className="transition hover:text-blue-600 dark:hover:text-sky-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/apps" className="transition hover:text-blue-600 dark:hover:text-sky-400">
                  All Apps
                </Link>
              </li>
              <li>
                <Link
                  to="/categories"
                  className="transition hover:text-blue-600 dark:hover:text-sky-400"
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  to="/latest"
                  className="transition hover:text-blue-600 dark:hover:text-sky-400"
                >
                  Latest Apps
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase dark:text-white">
              Top Categories
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
              {APP_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/categories/${cat.slug}`}
                    className="transition hover:text-blue-600 dark:hover:text-sky-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-900 uppercase dark:text-white">
              Store & Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/about" className="transition hover:text-blue-600 dark:hover:text-sky-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="transition hover:text-blue-600 dark:hover:text-sky-400"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="transition hover:text-blue-600 dark:hover:text-sky-400"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition hover:text-blue-600 dark:hover:text-sky-400">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 text-slate-500 transition hover:text-blue-600 dark:text-slate-400 dark:hover:text-sky-400"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800/80 dark:text-slate-400">
          <p>
            © {year} {BRAND_NAME}. {BRAND_TAGLINE}
          </p>
          <p>Powered by Firebase Auth, Cloud Firestore & Firebase Storage.</p>
        </div>
      </div>
    </footer>
  );
}
