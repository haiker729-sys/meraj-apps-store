import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function NotFoundPage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/apps?q=${encodeURIComponent(trimmed)}` : '/apps');
  };

  return (
    <>
      <SeoHead title="404 - Page Not Found" noIndex />
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6">
        <span className="rounded-full border border-blue-500/30 bg-blue-600/10 px-3.5 py-1 font-mono text-xs font-bold text-blue-600 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-300">
          ERROR 404
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          The page or application link you requested doesn&apos;t exist or may have moved. Try
          searching the store below.
        </p>

        <form onSubmit={handleSearch} className="mt-6 flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-sky-500/20 dark:bg-[#0d1b36] dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-sky-500/20 dark:bg-[#0d1b36] dark:text-slate-200 dark:hover:bg-[#13264a]"
          >
            <Home className="h-4 w-4" />
            Back Home
          </Link>
          <Link
            to="/apps"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-sky-500/20 dark:bg-[#0d1b36] dark:text-slate-200 dark:hover:bg-[#13264a]"
          >
            <Compass className="h-4 w-4 text-sky-400" />
            Explore All Apps
          </Link>
        </div>
      </div>
    </>
  );
}
