import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { AppScreenshot } from '../../types/app';

interface ScreenshotGalleryProps {
  screenshots: AppScreenshot[];
  appName: string;
}

export function ScreenshotGallery({ screenshots, appName }: ScreenshotGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % screenshots.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + screenshots.length) % screenshots.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, screenshots.length]);

  if (screenshots.length === 0) return null;

  return (
    <>
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
        {screenshots.map((shot, idx) => (
          <button
            key={`${shot.url}-${idx}`}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative h-64 w-36 shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-72 sm:w-40 dark:border-sky-500/20 dark:bg-[#071329]"
            aria-label={`View ${appName} screenshot ${idx + 1}`}
          >
            <img
              src={shot.url}
              alt={`${appName} screenshot ${idx + 1}`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 opacity-0 transition group-hover:bg-slate-950/35 group-hover:opacity-100">
              <span className="rounded-full bg-white/90 p-2 text-slate-900 shadow">
                <Expand className="h-4 w-4" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {activeIndex !== null && screenshots[activeIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${appName} screenshot preview`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>

          {screenshots.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(
                    (activeIndex - 1 + screenshots.length) % screenshots.length
                  );
                }}
                className="absolute left-3 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:left-6"
                aria-label="Previous screenshot"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % screenshots.length);
                }}
                className="absolute right-3 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:right-6"
                aria-label="Next screenshot"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="max-h-[88vh] max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={screenshots[activeIndex].url}
              alt={`${appName} screenshot ${activeIndex + 1}`}
              className="max-h-[82vh] w-auto object-contain"
            />
            <div className="bg-slate-900/90 px-4 py-2 text-center text-xs text-slate-300">
              Screenshot {activeIndex + 1} of {screenshots.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
