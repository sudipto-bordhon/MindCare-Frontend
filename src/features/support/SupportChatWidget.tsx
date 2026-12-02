import React from 'react';
import { MessageCircle, X } from 'lucide-react';
import type { Language, User } from '../../types';
import { SupportChatPanel } from './SupportChatPanel';

interface SupportChatWidgetProps {
  currentUser: User | null;
  language: Language;
  unreadCount: number;
  realtimeVersion: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenAuth: () => void;
  onUnreadCountChange: (count: number) => void;
}

export const SupportChatWidget: React.FC<SupportChatWidgetProps> = ({
  currentUser,
  language,
  unreadCount,
  realtimeVersion,
  open,
  onOpenChange,
  onOpenAuth,
  onUnreadCountChange,
}) => {
  const isBn = language === 'bn';
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  if (isAdmin) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[45] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label={isBn ? 'MindCare টিমের সঙ্গে চ্যাট' : 'Chat with the MindCare team'}
          className="flex h-[min(34rem,calc(100dvh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800 sm:w-96"
        >
          <header className="flex shrink-0 items-center justify-between gap-3 bg-emerald-700 px-4 py-3 text-white dark:bg-emerald-900">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold">
                  {isBn ? 'MindCare সাপোর্ট' : 'MindCare support'}
                </h2>
                <p className="truncate text-[10px] text-emerald-100">
                  {isBn ? 'অ্যাডমিন টিমকে মেসেজ করুন' : 'Message the admin team'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={isBn ? 'চ্যাট বন্ধ করুন' : 'Close chat'}
              className="rounded-lg p-2 text-white/80 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" />
            </button>
          </header>
          <div className="min-h-0 flex-1">
            <SupportChatPanel
              currentUser={currentUser}
              language={language}
              onOpenAuth={onOpenAuth}
              compact
              onUnreadCountChange={onUnreadCountChange}
              realtimeVersion={realtimeVersion}
              sharedUnreadCount={unreadCount}
            />
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-label={open
          ? (isBn ? 'চ্যাট বন্ধ করুন' : 'Close support chat')
          : (isBn ? 'অ্যাডমিনদের মেসেজ করুন' : 'Message the admin team')}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-900/25 transition hover:scale-105 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 dark:bg-emerald-500 dark:hover:bg-emerald-400"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[11px] font-extrabold leading-none text-white dark:border-slate-900">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
};
