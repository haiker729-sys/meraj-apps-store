import { BRAND_NAME, BRAND_TAGLINE } from '../config/constants';

interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export function BrandLogo({ compact = false, showTagline = false }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 p-[2px] shadow-md shadow-blue-600/25">
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#071329]">
          <svg
            viewBox="0 0 40 40"
            className="h-6 w-6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M9 28V12L20 21.5L31 12V28"
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20 25.5V33M20 33L16.5 29.5M20 33L23.5 29.5"
              stroke="#ffffff"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-sm font-extrabold tracking-tight text-slate-900 sm:text-base dark:text-white">
            MERAJ <span className="text-blue-600 dark:text-sky-400">APPS STORE</span>
          </span>
          {showTagline && (
            <span className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {BRAND_TAGLINE}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function BrandTitleText() {
  return <>{BRAND_NAME}</>;
}
