import { BRAND_NAME, SUPPORT_EMAIL } from '../config/constants';
import { SeoHead } from '../components/SeoHead';

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms & Conditions"
        description={`Terms and Conditions for using ${BRAND_NAME}.`}
        path="/terms"
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-sky-500/20 dark:bg-[#0d1b36]">
          <header className="border-b border-slate-200 pb-4 dark:border-white/10">
            <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Terms & Conditions
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Last Updated: December 2026 • {BRAND_NAME}
            </p>
          </header>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing {BRAND_NAME} or downloading any Android Package (`.apk`) file hosted on
              this marketplace, you agree to these Terms and Conditions.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              2. Permitted Use of Applications
            </h2>
            <p>
              Applications provided on {BRAND_NAME} are intended for personal, lawful Android device
              installation. You may not redistribute tampered APKs, decompile proprietary packages
              where prohibited, or attempt unauthorized access to admin endpoints or storage buckets.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              3. Device Compatibility & Responsibility
            </h2>
            <p>
              Minimum Android version requirements are displayed on each App Details page. Always
              confirm compatibility and review Android installation prompts before installing any
              APK on your device.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              4. Disclaimer & Updates
            </h2>
            <p>
              Applications are provided &ldquo;as is&rdquo; with continuous improvements published
              directly through version updates. Questions can be directed to{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-semibold text-blue-600 hover:underline dark:text-sky-400"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
