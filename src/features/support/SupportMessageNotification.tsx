import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Language, User } from '../../types';

interface SupportMessageNotificationProps {
  currentUser: User | null;
  language: Language;
  unreadCount: number;
  onOpenSupportChat: () => void;
}

export const SupportMessageNotification: React.FC<SupportMessageNotificationProps> = ({
  currentUser,
  language,
  unreadCount,
  onOpenSupportChat,
}) => {
  const isBn = language === 'bn';
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  const token = isAdmin ? undefined : currentUser?.userToken;

  if (!token || unreadCount === 0) return null;

  return (
    <button
      type="button"
      onClick={onOpenSupportChat}
      aria-label={isBn
        ? `${unreadCount}টি নতুন বার্তা দেখুন`
        : `View ${unreadCount} new message${unreadCount === 1 ? '' : 's'}`}
      title={isBn ? 'নতুন বার্তা দেখতে চাপ দিন' : 'Click to view new messages'}
      className="relative inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 text-emerald-800 shadow-sm transition hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/60 sm:px-3"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="text-[11px] font-bold">
        <span className="sm:hidden">{isBn ? 'নতুন' : 'New'}</span>
        <span className="hidden sm:inline">{isBn ? 'নতুন বার্তা' : 'New message'}</span>
      </span>
      <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white">
        {unreadCount > 99 ? '99+' : unreadCount}
      </span>
    </button>
  );
};
