import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { BRAND_NAME, SUPPORT_EMAIL } from '../config/constants';
import { isFirebaseConfigured } from '../config/firebase';
import { useToast } from '../context/ToastContext';
import { submitContactMessage } from '../services/contactService';
import { SeoHead } from '../components/SeoHead';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast({
        type: 'success',
        title: 'Message Sent',
        description: 'Thank you for contacting MERAJ APPS STORE.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send message.';
      setError(msg);
      showToast({ type: 'error', title: 'Submission Failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact"
        description={`Contact the developer behind ${BRAND_NAME} for app feedback, bug reports, or support.`}
        path="/contact"
      />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-500/20 dark:bg-[#0d1b36]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-sky-500/15 dark:text-sky-300">
                <MessageSquare className="h-3.5 w-3.5" />
                Get in Touch
              </span>
              <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                Contact Us
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Have feedback about an Android app, spotted a bug, or want to request a feature?
                Send a message directly to the store administrator.
              </p>

              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#081327]">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-sky-400" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Developer Support Email
                    </p>
                    <a
                      href={`mailto:${SUPPORT_EMAIL}`}
                      className="font-medium text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-sky-400"
                    >
                      {SUPPORT_EMAIL}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-[#081327]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Security & APK Integrity
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Include the app name, version, and SHA-256 hash when reporting APK issues.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-sky-500/20 dark:bg-[#0d1b36]">
              {submitted ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h2 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Message Received!
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                    Your inquiry has been saved securely for the store administrator to review.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Send a Message
                  </h2>

                  {!isFirebaseConfigured && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                      Firebase is not configured yet. Set up <code>.env.local</code> to enable
                      saving contact submissions to Cloud Firestore.
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Meraj / Visitor Name"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={150}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      minLength={3}
                      maxLength={200}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="App feedback, bug report, or inquiry"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      minLength={10}
                      maxLength={3000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here (minimum 10 characters)..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-sky-500/20 dark:bg-[#081327] dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !isFirebaseConfigured}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-500 hover:to-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending Message...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
