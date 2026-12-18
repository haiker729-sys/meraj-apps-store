import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Mail, Trash2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  deleteContactMessage,
  fetchContactMessagesAdmin,
  updateContactMessageStatus,
} from '../../services/contactService';
import type { ContactMessage } from '../../types/app';
import { formatDate } from '../../utils/formatters';
import { SeoHead } from '../../components/SeoHead';

export function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchContactMessagesAdmin();
      setMessages(list);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to load messages',
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const handleStatusChange = async (
    id: string,
    status: ContactMessage['status']
  ) => {
    try {
      await updateContactMessageStatus(id, status);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast({ type: 'success', title: 'Message deleted' });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Delete failed',
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <>
      <SeoHead title="Contact Messages" path="/admin/messages" noIndex />

      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Contact Messages
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Inquiries submitted through the public Contact page.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-sky-500/15 dark:bg-[#0d1b36]">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-sky-500/20 dark:bg-[#0d1b36]">
            <Mail className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              No contact messages yet.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-sky-500/15 dark:bg-[#0d1b36]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {msg.subject}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          msg.status === 'new'
                            ? 'bg-blue-600/15 text-blue-700 dark:bg-sky-500/20 dark:text-sky-300'
                            : msg.status === 'resolved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      From <strong className="text-slate-700 dark:text-slate-200">{msg.name}</strong> (
                      <a
                        href={`mailto:${msg.email}`}
                        className="text-blue-600 hover:underline dark:text-sky-400"
                      >
                        {msg.email}
                      </a>
                      ) • {formatDate(msg.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {msg.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(msg.id, 'resolved')}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Resolved
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(msg.id)}
                      className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                      aria-label="Delete message"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700 dark:bg-[#081327] dark:text-slate-200">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
