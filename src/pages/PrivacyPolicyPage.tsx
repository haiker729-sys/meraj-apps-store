import { BRAND_NAME, SUPPORT_EMAIL } from '../config/constants';
import { SeoHead } from '../components/SeoHead';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy"
        description={`Privacy Policy for ${BRAND_NAME}.`}
        path="/privacy-policy"
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-sky-500/20 dark:bg-[#0d1b36]">
          <header className="border-b border-slate-200 pb-4 dark:border-white/10">
            <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
              Privacy Policy
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Effective Date: December 2026 • {BRAND_NAME}
            </p>
          </header>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              1. Information We Collect
            </h2>
            <p>
              {BRAND_NAME} lets you browse and download self-developed Android APK files without
              creating an account. We store minimal operational data:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Download Counts:</strong> Aggregate per-app download counters and basic
                download event timestamps/versions used to show popular apps and verify release usage.
              </li>
              <li>
                <strong>Contact Submissions:</strong> Name, email address, subject, and message
                submitted voluntarily through the Contact page.
              </li>
              <li>
                <strong>Local Theme Preference:</strong> Your Dark/Light mode preference stored locally
                in your browser via <code>localStorage</code>.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              2. Infrastructure & Security
            </h2>
            <p>
              Store metadata and APK hosting are powered by Google Firebase (Firebase Authentication,
              Cloud Firestore, Firebase Storage, and Firebase Hosting). Private source repository
              references and administrative credentials are strictly isolated behind admin-only
              security rules and are never exposed to visitors.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              3. Individual Application Policies
            </h2>
            <p>
              Each Android application listed in the store may include its own dedicated Privacy
              Policy link on its App Details page describing any permissions or local data handled
              by that specific application.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              4. Contact
            </h2>
            <p>
              For privacy questions or data deletion requests regarding contact inquiries, reach out
              to{' '}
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
