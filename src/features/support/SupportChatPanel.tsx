import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageCircle, Pencil, Send } from 'lucide-react';
import { Language, SupportChatMessage, User } from '../../types';
import { apiUrl } from '../../utils/api';

interface SupportChatPanelProps {
  currentUser: User | null;
  language: Language;
  onOpenAuth: () => void;
  compact?: boolean;
  onUnreadCountChange?: (count: number) => void;
  realtimeVersion?: number;
  sharedUnreadCount?: number;
}

export const SupportChatPanel: React.FC<SupportChatPanelProps> = ({
  currentUser,
  language,
  onOpenAuth,
  compact = false,
  onUnreadCountChange,
  realtimeVersion = 0,
  sharedUnreadCount,
}) => {
  const isBn = language === 'bn';
  const token = currentUser?.userToken;
  const [messages, setMessages] = useState<SupportChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingRead, setMarkingRead] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessageIdRef = useRef<string | null>(null);
  const loadMessagesRef = useRef<(() => Promise<void>) | null>(null);
  const autoReadAttemptedCountRef = useRef<number | null>(null);

  useEffect(() => {
    if (!token) {
      setMessages([]);
      setLoading(false);
      return;
    }
    let active = true;
    let requestInProgress = false;
    const controller = new AbortController();
    setMessages([]);
    setLoading(true);
    const loadMessages = async () => {
      if (requestInProgress) return;
      requestInProgress = true;
      try {
        const response = await fetch(apiUrl('/api/support-chat/messages'), {
          headers: { 'x-user-token': token },
          signal: controller.signal,
        });
        const data = await response.json() as { error?: string; messages?: SupportChatMessage[]; unreadCount?: number };
        if (!response.ok) throw new Error(data.error || 'Support messages could not be loaded.');
        if (active) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);
          setUnreadCount(data.unreadCount || 0);
          onUnreadCountChange?.(data.unreadCount || 0);
          setError(null);
        }
      } catch (loadError) {
        if (active && !(loadError instanceof Error && loadError.name === 'AbortError')) {
          setError(loadError instanceof Error
            ? loadError.message
            : (isBn ? 'বার্তা লোড করা যায়নি।' : 'Messages could not be loaded.'));
        }
      } finally {
        requestInProgress = false;
        if (active) setLoading(false);
      }
    };
    loadMessagesRef.current = loadMessages;
    void loadMessages();
    const intervalId = window.setInterval(() => {
      void loadMessages();
    }, 30000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(intervalId);
      if (loadMessagesRef.current === loadMessages) loadMessagesRef.current = null;
    };
  }, [isBn, onUnreadCountChange, token]);

  useEffect(() => {
    if (realtimeVersion > 0) void loadMessagesRef.current?.();
  }, [realtimeVersion]);

  useEffect(() => {
    if (sharedUnreadCount !== undefined) setUnreadCount(sharedUnreadCount);
  }, [sharedUnreadCount]);

  const handleMarkRead = async () => {
    if (!token || markingRead || unreadCount === 0) return;
    setMarkingRead(true);
    setError(null);
    try {
      const response = await fetch(apiUrl('/api/support-chat/messages/read'), {
        method: 'POST',
        headers: { 'x-user-token': token },
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || 'Messages could not be marked as read.');
      setUnreadCount(0);
      onUnreadCountChange?.(0);
    } catch (readError) {
      setError(readError instanceof Error
        ? readError.message
        : (isBn ? 'বার্তা পড়া হিসেবে চিহ্নিত করা যায়নি।' : 'Messages could not be marked as read.'));
    } finally {
      setMarkingRead(false);
    }
  };

  useEffect(() => {
    if (!compact) return;
    if (unreadCount === 0) {
      autoReadAttemptedCountRef.current = null;
      return;
    }
    if (loading || markingRead || !token || autoReadAttemptedCountRef.current === unreadCount) return;
    autoReadAttemptedCountRef.current = unreadCount;
    void handleMarkRead();
  }, [compact, loading, markingRead, token, unreadCount]);

  useEffect(() => {
    const lastMessageId = messages[messages.length - 1]?.id || null;
    if (lastMessageId !== lastMessageIdRef.current) {
      lastMessageIdRef.current = lastMessageId;
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = messageText.trim();
    if (!token || !content || sending) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch(apiUrl('/api/support-chat/messages'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-token': token,
        },
        body: JSON.stringify({ content }),
      });
      const data = await response.json() as { error?: string; message?: SupportChatMessage };
      if (!response.ok) throw new Error(data.error || 'Your message could not be sent.');
      const savedMessage = data.message;
      if (!savedMessage) throw new Error('The saved message was not returned by the server.');
      setMessages(current => [...current.filter(item => item.id !== savedMessage.id), savedMessage].slice(-100));
      setMessageText('');
    } catch (sendError) {
      setError(sendError instanceof Error
        ? sendError.message
        : (isBn ? 'বার্তা পাঠানো যায়নি।' : 'Your message could not be sent.'));
    } finally {
      setSending(false);
    }
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>, messageId: string) => {
    event.preventDefault();
    const content = editText.trim();
    if (!token || !content || savingEdit) return;
    setSavingEdit(true);
    setError(null);
    try {
      const response = await fetch(apiUrl(`/api/support-chat/messages/${encodeURIComponent(messageId)}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-token': token,
        },
        body: JSON.stringify({ content }),
      });
      const data = await response.json() as { error?: string; message?: SupportChatMessage };
      if (!response.ok) throw new Error(data.error || 'Your message could not be edited.');
      const savedMessage = data.message;
      if (!savedMessage) throw new Error('The edited message was not returned by the server.');
      setMessages(current => current.map(message => message.id === savedMessage.id ? savedMessage : message));
      setEditingMessageId(null);
      setEditText('');
    } catch (editError) {
      setError(editError instanceof Error
        ? editError.message
        : (isBn ? 'বার্তা সম্পাদনা করা যায়নি।' : 'Your message could not be edited.'));
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <section
      id={compact ? undefined : 'support-chat'}
      className={compact
        ? 'flex h-full min-h-0 flex-col overflow-hidden bg-white dark:bg-slate-800'
        : 'mx-auto grid scroll-mt-24 max-w-7xl gap-6 rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]'}
    >
      {!compact && (
        <div className="space-y-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <MessageCircle className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {isBn ? 'আমাদের আপনার মতামত জানান' : 'Help us improve MindCare'}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {isBn
            ? 'কোথায় সমস্যা হচ্ছে, কী আপডেট দরকার, অথবা নতুন কী যোগ করা উচিত—সরাসরি আমাদের টিমকে লিখুন।'
            : 'Tell our team what is not working, what should be updated, or what new features you would like.'}
        </p>
        {!currentUser?.userToken && (
          <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            <p>
              {currentUser
                ? (isBn ? 'এই সুবিধাটি ব্যবহার করতে user account দিয়ে লগইন করুন।' : 'Sign in with a user account to use this chat.')
                : (isBn ? 'বার্তা পাঠাতে আপনার অ্যাকাউন্টে লগইন করুন।' : 'Sign in to your account to send a message.')}
            </p>
            {!currentUser && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
              >
                {isBn ? 'লগইন / সাইন আপ' : 'Sign in / Sign up'}
              </button>
            )}
          </div>
        )}
        </div>
      )}

      {compact && !currentUser?.userToken && (
        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <MessageCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
            {isBn ? 'MindCare টিমকে মেসেজ করুন' : 'Message the MindCare team'}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {isBn ? 'মেসেজ পাঠাতে আপনার account-এ sign in করুন।' : 'Sign in to your account to send a message.'}
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-4 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            {isBn ? 'লগইন / সাইন আপ' : 'Sign in / Sign up'}
          </button>
        </div>
      )}

      {currentUser?.userToken && (
        <div className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 ${compact ? 'flex min-h-0 flex-1 flex-col rounded-none border-0' : ''}`}>
          {unreadCount > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <span className="font-semibold">
                {isBn ? `অ্যাডমিনের ${unreadCount}টি নতুন বার্তা` : `${unreadCount} new message${unreadCount === 1 ? '' : 's'} from the team`}
              </span>
              {compact ? (
                markingRead && (
                  <span role="status" className="text-[10px] font-semibold">
                    {isBn ? 'পড়া হিসেবে চিহ্নিত হচ্ছে...' : 'Marking as read...'}
                  </span>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => void handleMarkRead()}
                  disabled={markingRead}
                  className="rounded-lg border border-amber-300 px-2.5 py-1 font-bold transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:hover:bg-amber-900/50"
                >
                  {markingRead
                    ? (isBn ? 'চিহ্নিত হচ্ছে...' : 'Marking...')
                    : (isBn ? 'পড়া হয়েছে' : 'Mark as read')}
                </button>
              )}
            </div>
          )}
          <div
            className={`${compact ? 'max-h-none min-h-0 flex-1' : 'max-h-80 min-h-40'} space-y-3 overflow-y-auto overscroll-contain bg-slate-50 p-4 dark:bg-slate-900`}
            aria-live="polite"
            aria-label={isBn ? 'আমাদের টিমের সঙ্গে বার্তা' : 'Messages with our team'}
          >
            {loading ? (
              <p className="text-xs text-slate-500">{isBn ? 'বার্তা লোড হচ্ছে...' : 'Loading messages...'}</p>
            ) : messages.length === 0 ? (
              <p className="text-xs leading-relaxed text-slate-500">
                {isBn ? 'এখনও কোনো বার্তা নেই। আপনার মতামত লিখে কথোপকথন শুরু করুন।' : 'No messages yet. Send your feedback to start a conversation.'}
              </p>
            ) : messages.map(message => {
              const isUser = message.senderRole === 'user';
              return (
                <article key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[90%] break-words rounded-2xl px-3.5 py-2.5 text-sm ${
                    isUser
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  }`}>
                    <p className="mb-1 text-[10px] font-bold opacity-75">
                      {isUser ? (isBn ? 'আপনি' : 'You') : message.senderName}
                    </p>
                    {editingMessageId === message.id ? (
                      <form onSubmit={event => void handleSaveEdit(event, message.id)} className="min-w-56 space-y-2">
                        <textarea
                          autoFocus
                          value={editText}
                          onChange={event => setEditText(event.target.value)}
                          maxLength={4000}
                          rows={3}
                          aria-label={isBn ? 'বার্তা সম্পাদনা করুন' : 'Edit message'}
                          className="w-full resize-y rounded-xl border border-white/30 bg-white/10 p-2 text-sm text-inherit outline-none focus:ring-2 focus:ring-white/50"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => { setEditingMessageId(null); setEditText(''); }}
                            className="rounded-lg px-2 py-1 text-[10px] font-bold underline"
                          >
                            {isBn ? 'বাতিল' : 'Cancel'}
                          </button>
                          <button
                            type="submit"
                            disabled={!editText.trim() || editText.trim() === message.content || savingEdit}
                            className="rounded-lg bg-white/20 px-2 py-1 text-[10px] font-bold disabled:opacity-50"
                          >
                            {savingEdit ? (isBn ? 'সংরক্ষণ...' : 'Saving...') : (isBn ? 'সংরক্ষণ' : 'Save')}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                    <time className="mt-1 block text-right text-[10px] opacity-70">
                      {new Date(message.createdAt).toLocaleString(isBn ? 'bn-BD' : 'en-US', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </time>
                    {Boolean(message.edits?.length) && (
                      <details className="mt-1 border-t border-current/15 pt-1.5">
                        <summary className="cursor-pointer text-[10px] font-semibold underline underline-offset-2">
                          {isBn ? 'সম্পাদিত • আগের বার্তা দেখুন' : 'Edited • view previous versions'}
                        </summary>
                        <div className="mt-2 space-y-2">
                          {message.edits.map((edit, index) => (
                            <div key={`${message.id}-${edit.editedAt}-${index}`} className="rounded-lg bg-black/5 p-2 dark:bg-white/5">
                              <p className="whitespace-pre-wrap text-xs">{edit.content}</p>
                              <time className="mt-1 block text-right text-[10px] opacity-70">
                                {new Date(edit.editedAt).toLocaleString(isBn ? 'bn-BD' : 'en-US', {
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })}
                              </time>
                            </div>
                          ))}
                        </div>
                      </details>
                    )}
                    {isUser && editingMessageId !== message.id && (
                      <div className="mt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => { setEditingMessageId(message.id); setEditText(message.content); }}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold underline underline-offset-2 opacity-75 hover:opacity-100"
                        >
                          <Pencil className="h-3 w-3" />
                          {isBn ? 'সম্পাদনা' : 'Edit'}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {error && (
            <p role="alert" className="border-t border-rose-100 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              {error}
            </p>
          )}

          <form onSubmit={handleSend} className="flex items-end gap-2 border-t border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
            <textarea
              value={messageText}
              onChange={event => setMessageText(event.target.value)}
              maxLength={4000}
              rows={2}
              placeholder={isBn ? 'আপনার মতামত লিখুন...' : 'Write your feedback...'}
              aria-label={isBn ? 'বার্তার লেখা' : 'Message'}
              className="min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={!messageText.trim() || sending}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{sending ? (isBn ? 'পাঠানো হচ্ছে...' : 'Sending...') : (isBn ? 'পাঠান' : 'Send')}</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
