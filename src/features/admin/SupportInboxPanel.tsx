import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Pencil, RefreshCw, Send } from 'lucide-react';
import { Language, SupportChatMessage, SupportConversation, User } from '../../types';
import { apiUrl } from '../../utils/api';

interface SupportInboxPanelProps {
  currentUser: User | null;
  language: Language;
  initialUserId?: string | null;
  realtimeVersion?: number;
  onUnreadCountChange?: (count: number) => void;
}

interface SupportUser {
  id: string;
  name: string;
  email: string;
}

export const SupportInboxPanel: React.FC<SupportInboxPanelProps> = ({
  currentUser,
  language,
  initialUserId = null,
  realtimeVersion = 0,
  onUnreadCountChange,
}) => {
  const isBn = language === 'bn';
  const token = currentUser?.adminToken;
  const [conversations, setConversations] = useState<SupportConversation[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(initialUserId);
  const [selectedUser, setSelectedUser] = useState<SupportUser | null>(null);
  const [messages, setMessages] = useState<SupportChatMessage[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessageIdRef = useRef<string | null>(null);
  const loadThreadRef = useRef<((poll: boolean) => Promise<void>) | null>(null);
  const pageSize = 20;

  const loadConversations = useCallback(async (poll = false) => {
    if (!token) return;
    setListLoading(true);
    if (!poll) setError(null);
    try {
      const pollQuery = poll ? '&poll=1' : '';
      const response = await fetch(apiUrl(`/api/support-chat/admin/conversations?page=${page}${pollQuery}`), {
        headers: { 'x-admin-token': token },
      });
      const data = await response.json() as {
        error?: string;
        conversations?: SupportConversation[];
        total?: number;
        totalUnread?: number;
      };
      if (!response.ok) throw new Error(data.error || 'Support conversations could not be loaded.');
      const loaded = Array.isArray(data.conversations) ? data.conversations : [];
      setConversations(loaded);
      setTotal(data.total || 0);
      onUnreadCountChange?.(data.totalUnread || 0);
      setSelectedUserId(current => {
        if (current && (loaded.some(item => item.userId === current) || current === initialUserId)) {
          return current;
        }
        return initialUserId || loaded[0]?.userId || null;
      });
    } catch (loadError) {
      if (!poll) {
        setError(loadError instanceof Error
          ? loadError.message
          : (isBn ? 'বার্তার তালিকা লোড করা যায়নি।' : 'The inbox could not be loaded.'));
      }
    } finally {
      setListLoading(false);
    }
  }, [initialUserId, isBn, onUnreadCountChange, page, token]);

  useEffect(() => {
    void loadConversations();
    const intervalId = window.setInterval(() => {
      void loadConversations(true);
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [loadConversations]);

  useEffect(() => {
    if (!token || !selectedUserId) {
      setMessages([]);
      setSelectedUser(null);
      setThreadLoading(false);
      return;
    }

    let active = true;
    let firstLoad = true;
    const loadMessages = async (poll: boolean) => {
      try {
        const pollQuery = poll ? '?poll=1' : '';
        const response = await fetch(
          apiUrl(`/api/support-chat/admin/conversations/${encodeURIComponent(selectedUserId)}${pollQuery}`),
          { headers: { 'x-admin-token': token } }
        );
        const data = await response.json() as {
          error?: string;
          user?: SupportUser;
          messages?: SupportChatMessage[];
        };
        if (!response.ok) throw new Error(data.error || 'The selected conversation could not be loaded.');
        if (active) {
          setSelectedUser(data.user || null);
          setMessages(Array.isArray(data.messages) ? data.messages : []);
          setError(null);
          if (!poll) void loadConversations(true);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error
            ? loadError.message
            : (isBn ? 'কথোপকথন লোড করা যায়নি।' : 'The conversation could not be loaded.'));
        }
      } finally {
        if (active && firstLoad) {
          setThreadLoading(false);
          firstLoad = false;
        }
      }
    };

    loadThreadRef.current = loadMessages;
    setThreadLoading(true);
    setMessages([]);
    void loadMessages(false);
    const intervalId = window.setInterval(() => {
      void loadMessages(true);
    }, 30000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      if (loadThreadRef.current === loadMessages) loadThreadRef.current = null;
    };
  }, [isBn, loadConversations, selectedUserId, token]);

  useEffect(() => {
    if (realtimeVersion === 0) return;
    void loadConversations(true);
    void loadThreadRef.current?.(true);
  }, [loadConversations, realtimeVersion]);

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
    if (!token || !selectedUserId || !content || sending) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch(
        apiUrl(`/api/support-chat/admin/conversations/${encodeURIComponent(selectedUserId)}`),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': token,
          },
          body: JSON.stringify({ content }),
        }
      );
      const data = await response.json() as { error?: string; message?: SupportChatMessage };
      if (!response.ok) throw new Error(data.error || 'Your reply could not be sent.');
      const savedMessage = data.message;
      if (!savedMessage) throw new Error('The saved reply was not returned by the server.');
      setMessages(current => [...current.filter(item => item.id !== savedMessage.id), savedMessage].slice(-100));
      setMessageText('');
      void loadConversations();
    } catch (sendError) {
      setError(sendError instanceof Error
        ? sendError.message
        : (isBn ? 'উত্তর পাঠানো যায়নি।' : 'Your reply could not be sent.'));
    } finally {
      setSending(false);
    }
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>, messageId: string) => {
    event.preventDefault();
    const content = editText.trim();
    if (!token || !selectedUserId || !content || savingEdit) return;
    setSavingEdit(true);
    setError(null);
    try {
      const response = await fetch(
        apiUrl(`/api/support-chat/admin/conversations/${encodeURIComponent(selectedUserId)}/${encodeURIComponent(messageId)}`),
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': token,
          },
          body: JSON.stringify({ content }),
        }
      );
      const data = await response.json() as { error?: string; message?: SupportChatMessage };
      if (!response.ok) throw new Error(data.error || 'Your reply could not be edited.');
      const savedMessage = data.message;
      if (!savedMessage) throw new Error('The edited reply was not returned by the server.');
      setMessages(current => current.map(message => message.id === savedMessage.id ? savedMessage : message));
      setEditingMessageId(null);
      setEditText('');
      void loadConversations();
    } catch (editError) {
      setError(editError instanceof Error
        ? editError.message
        : (isBn ? 'উত্তর সম্পাদনা করা যায়নি।' : 'Your reply could not be edited.'));
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {isBn ? 'ব্যবহারকারীর মতামত ও বার্তা' : 'User feedback inbox'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'ব্যবহারকারীদের সমস্যা, আপডেট ও নতুন ফিচারের প্রস্তাবের উত্তর দিন।' : 'Reply to users about issues, updates, and feature requests.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadConversations()}
          disabled={listLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${listLoading ? 'animate-spin' : ''}`} />
          {isBn ? 'রিফ্রেশ' : 'Refresh'}
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(15rem,0.75fr)_minmax(0,1.5fr)]">
        <section className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          <header className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-700">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{isBn ? 'কথোপকথন' : 'Conversations'}</h3>
              <p className="mt-1 text-[11px] text-slate-500">
                {total} {isBn ? 'জন ব্যবহারকারী' : 'users'}
                {conversations.some(conversation => conversation.unreadCount > 0) && (
                  <span className="ml-2 font-bold text-rose-600 dark:text-rose-400">
                    · {isBn ? 'নতুন বার্তা আছে' : 'new messages'}
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1 || listLoading}
                onClick={() => setPage(current => Math.max(1, current - 1))}
                className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-600"
                aria-label={isBn ? 'আগের পৃষ্ঠা' : 'Previous page'}
              >‹</button>
              <span className="min-w-10 text-center text-[10px] text-slate-500">{page}/{Math.max(1, Math.ceil(total / pageSize))}</span>
              <button
                type="button"
                disabled={page >= Math.ceil(total / pageSize) || listLoading}
                onClick={() => setPage(current => current + 1)}
                className="rounded-lg border border-slate-200 px-2 py-1 text-xs disabled:opacity-40 dark:border-slate-600"
                aria-label={isBn ? 'পরের পৃষ্ঠা' : 'Next page'}
              >›</button>
            </div>
          </header>
          <div className="max-h-96 space-y-2 overflow-y-auto p-3">
            {listLoading && conversations.length === 0 && (
              <p className="p-3 text-xs text-slate-500">{isBn ? 'লোড হচ্ছে...' : 'Loading...'}</p>
            )}
            {!listLoading && conversations.length === 0 && (
              <p className="p-3 text-xs text-slate-500">{isBn ? 'এখনও কোনো user message নেই।' : 'No user messages yet.'}</p>
            )}
            {conversations.map(conversation => (
              <button
                key={conversation.userId}
                type="button"
                onClick={() => setSelectedUserId(conversation.userId)}
                className={`w-full rounded-2xl border p-3 text-left transition ${
                  selectedUserId === conversation.userId
                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/30'
                    : 'border-slate-100 bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-500'
                }`}
              >
                <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">{conversation.name}</span>
                <span className="mt-0.5 block truncate text-[10px] text-slate-500">{conversation.email || conversation.userId}</span>
                {conversation.unreadCount > 0 && (
                  <span className="mt-1 inline-flex rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    {isBn ? `${conversation.unreadCount}টি নতুন` : `${conversation.unreadCount} new`}
                  </span>
                )}
                <span className="mt-2 block truncate text-[11px] text-slate-600 dark:text-slate-300">{conversation.latestMessage.content}</span>
                <time className="mt-1 block text-[10px] text-slate-400">
                  {new Date(conversation.latestMessage.createdAt).toLocaleString(isBn ? 'bn-BD' : 'en-US', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </time>
              </button>
            ))}
          </div>
        </section>

        <section className="flex min-h-80 min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
          {selectedUserId ? (
            <>
              <header className="border-b border-slate-100 p-4 dark:border-slate-700">
                <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {selectedUser?.name || conversations.find(item => item.userId === selectedUserId)?.name}
                </h3>
                <p className="truncate text-[11px] text-slate-500">
                  {selectedUser?.email || conversations.find(item => item.userId === selectedUserId)?.email}
                </p>
              </header>
              <div className="max-h-[32rem] min-h-48 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-slate-50 p-4 dark:bg-slate-900" aria-live="polite">
                {threadLoading ? (
                  <p className="text-xs text-slate-500">{isBn ? 'বার্তা লোড হচ্ছে...' : 'Loading messages...'}</p>
                ) : messages.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    {isBn ? 'এই ব্যবহারকারীর সঙ্গে এখনো কোনো বার্তা নেই। প্রথম বার্তাটি পাঠান।' : 'No messages with this user yet. Send the first message.'}
                  </p>
                ) : messages.map(message => {
                  const isUser = message.senderRole === 'user';
                  return (
                    <article key={message.id} className={`flex ${isUser ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[90%] break-words rounded-2xl px-3.5 py-2.5 text-sm ${
                        isUser
                          ? 'border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                          : 'bg-emerald-600 text-white'
                      }`}>
                        <p className="mb-1 text-[10px] font-bold opacity-75">
                          {isUser ? message.senderName : (isBn ? 'আপনি (অ্যাডমিন)' : `You (${currentUser?.role === 'super_admin' ? 'super admin' : 'admin'})`)}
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
                        {!isUser && message.senderId === currentUser?.id && editingMessageId !== message.id && (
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
              <form onSubmit={handleSend} className="flex items-end gap-2 border-t border-slate-200 p-3 dark:border-slate-700">
                <textarea
                  value={messageText}
                  onChange={event => setMessageText(event.target.value)}
                  maxLength={4000}
                  rows={2}
                  placeholder={isBn ? 'উত্তর লিখুন...' : 'Write a reply...'}
                  aria-label={isBn ? 'উত্তরের লেখা' : 'Reply message'}
                  className="min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim() || sending || threadLoading}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{sending ? (isBn ? 'পাঠানো হচ্ছে...' : 'Sending...') : (isBn ? 'পাঠান' : 'Send')}</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center text-slate-500">
              <MessageSquare className="h-8 w-8" />
              <p className="text-sm">{isBn ? 'বার্তা দেখতে বাম পাশ থেকে একটি কথোপকথন নির্বাচন করুন।' : 'Select a conversation to view and reply.'}</p>
            </div>
          )}
        </section>
      </div>
    </section>
  );
};
