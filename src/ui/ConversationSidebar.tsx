import { useEffect, useState } from 'react';
import { DEFAULT_CONVERSATION_SESSION_TITLE, type ConversationSession } from './conversationSessions';

export interface ConversationSidebarLabels {
  toggle: string;
  newConversation: string;
  history: string;
  empty: string;
  deleteConversation: string;
  confirmDeleteConversation: string;
  renameConversation: string;
  saveName: string;
  cancelRename: string;
  defaultTitle?: string;
}

export function ConversationSidebar({
  collapsed,
  width = 240,
  sessions,
  activeSessionId,
  disabled,
  labels,
  locale,
  onToggle,
  onNewConversation,
  onSelectSession,
  onDeleteSession,
  onRenameSession,
  onSwitchSession,
}: {
  collapsed: boolean;
  width?: number;
  sessions: readonly ConversationSession[];
  activeSessionId: string;
  disabled: boolean;
  labels: ConversationSidebarLabels;
  locale: string;
  onToggle: () => void;
  onNewConversation: () => void;
  onSelectSession: (session: ConversationSession) => void;
  onDeleteSession: (session: ConversationSession) => void;
  onRenameSession: (session: ConversationSession, title: string) => void;
  onSwitchSession?: () => void;
}) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | undefined>();
  const [editingSessionId, setEditingSessionId] = useState<string | undefined>();
  const [editingTitle, setEditingTitle] = useState('');
  const activeSession = sessions.find((session) => session.id === activeSessionId);
  const isVi = locale === 'vi';

  useEffect(() => {
    if (
      pendingDeleteId &&
      (collapsed || disabled || !sessions.some((session) => session.id === pendingDeleteId))
    ) {
      setPendingDeleteId(undefined);
    }
    if (editingSessionId && (collapsed || disabled || !sessions.some((session) => session.id === editingSessionId))) {
      setEditingSessionId(undefined);
      setEditingTitle('');
    }
  }, [collapsed, disabled, editingSessionId, pendingDeleteId, sessions]);

  if (collapsed) return null;

  return (
    <nav
      aria-label={labels.history}
      style={{ width: `${width}px` }}
      className="ai-sister-session-sidebar workbench-left-dock flex h-full min-h-0 shrink-0 flex-col border-r border-[var(--app-line)] bg-[var(--app-surface)]"
    >
      <div className="flex min-h-[40px] items-center justify-between gap-2 border-b border-[var(--app-line)] px-3 py-1.5">
        <h2 className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--app-ink)]">
          {isVi ? 'Phiên làm việc' : 'Sessions'}
        </h2>
        <button
          type="button"
          className="workbench-icon-btn"
          aria-label={labels.toggle}
          title={labels.toggle}
          onClick={onToggle}
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m14.5 7-5 5 5 5" />
          </svg>
        </button>
      </div>

      <div className="px-2.5 pt-2.5 pb-1.5">
        <button
          type="button"
          className="ai-sister-new-chat flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-[color-mix(in_srgb,var(--app-accent)_34%,var(--app-line))] bg-[var(--app-accent-soft)] px-2.5 text-xs font-semibold text-[var(--app-ink)] transition-colors hover:border-[var(--app-accent)] hover:bg-[color-mix(in_srgb,var(--app-accent)_20%,transparent)] disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onNewConversation}
          disabled={disabled}
          aria-label={labels.newConversation}
          title={labels.newConversation}
        >
          <span className="text-sm leading-none text-[var(--app-accent)]" aria-hidden="true">+</span>
          <span className="min-w-0 truncate">{labels.newConversation}</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between px-3 pt-2 pb-1">
          <h3 className="text-[11px] font-medium text-[var(--app-muted)]">
            {labels.history}
          </h3>
          <span className="text-[11px] tabular-nums text-[var(--app-muted)]">{sessions.length}</span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {sessions.length === 0 ? (
            <div className="px-2 py-3 text-xs text-[var(--app-muted)]">{labels.empty}</div>
          ) : (
            <ol className="space-y-0.5">
              {sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                return (
                  <li
                    key={session.id}
                    className={`group flex items-center gap-0.5 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-[var(--app-accent-soft)] ring-1 ring-inset ring-[color-mix(in_srgb,var(--app-accent)_32%,transparent)]'
                        : 'hover:bg-[color-mix(in_srgb,var(--app-soft)_72%,transparent)]'
                    }`}
                  >
                    {editingSessionId === session.id ? (
                      <form
                        className="min-w-0 flex-1 space-y-1.5 rounded-lg border border-[var(--app-accent)] bg-[var(--app-page)] p-1.5"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const title = editingTitle.trim().slice(0, 120);
                          if (title) onRenameSession(session, title);
                          setEditingSessionId(undefined);
                        }}
                      >
                        <input
                          autoFocus
                          maxLength={120}
                          value={editingTitle}
                          onChange={(event) => setEditingTitle(event.currentTarget.value)}
                          aria-label={labels.renameConversation}
                          className="min-h-7 w-full min-w-0 rounded-md border border-[var(--app-line)] bg-[var(--app-surface)] px-2 text-xs text-[var(--app-ink)] outline-none focus:border-[var(--app-accent)]"
                        />
                        <div className="flex justify-end gap-1">
                          <button type="button" className="rounded-md px-2 py-0.5 text-[11px] text-[var(--app-muted)] hover:bg-[var(--app-soft)] hover:text-[var(--app-ink)]" onClick={() => setEditingSessionId(undefined)}>
                            {labels.cancelRename}
                          </button>
                          <button type="submit" disabled={!editingTitle.trim()} className="rounded-md bg-[var(--app-accent)] px-2 py-0.5 text-[11px] font-medium text-[var(--app-accent-ink)] disabled:opacity-50">
                            {labels.saveName}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="min-w-0 flex-1 rounded-lg px-2.5 py-2 text-left"
                          onClick={() => onSelectSession(session)}
                          disabled={disabled}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          <span id={`session-${session.id}`} tabIndex={-1} className={`block truncate text-xs leading-snug ${isActive ? 'font-semibold text-[var(--app-ink)]' : 'font-medium text-[var(--app-ink)]/90'}`}>
                            {session.title === DEFAULT_CONVERSATION_SESSION_TITLE ? labels.defaultTitle ?? labels.newConversation : session.title}
                          </span>
                          <span className="mt-0.5 block text-[10.5px] tabular-nums text-[var(--app-muted)]">
                            {new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(session.updatedAt)}
                          </span>
                        </button>
                        <div className={`flex shrink-0 items-center gap-0.5 pr-1 transition-opacity ${
                          pendingDeleteId === session.id
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                        }`}>
                          <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--app-muted)] transition-colors hover:bg-[var(--app-soft)] hover:text-[var(--app-ink)] disabled:opacity-50"
                            onClick={() => { setEditingTitle(session.title); setEditingSessionId(session.id); setPendingDeleteId(undefined); }}
                            disabled={disabled}
                            aria-label={labels.renameConversation}
                            title={labels.renameConversation}
                          >
                            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M11.2 2.8a1.4 1.4 0 0 1 2 2L5.5 12.5 2.5 13.5l1-3Z" />
                            </svg>
                          </button>
                          {pendingDeleteId === session.id ? (
                            <button
                              type="button"
                              className="rounded-md border border-[color-mix(in_srgb,var(--app-danger)_50%,transparent)] bg-[var(--app-danger-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--app-danger-ink)] hover:opacity-90 disabled:opacity-50"
                              onClick={() => {
                                setPendingDeleteId(undefined);
                                onDeleteSession(session);
                              }}
                              onBlur={() => setPendingDeleteId(undefined)}
                              disabled={disabled}
                              aria-label={labels.confirmDeleteConversation}
                              title={labels.confirmDeleteConversation}
                              autoFocus
                            >
                              {labels.confirmDeleteConversation}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--app-muted)] transition-colors hover:bg-[var(--app-danger-soft)] hover:text-[var(--app-danger)] disabled:opacity-50"
                              onClick={() => setPendingDeleteId(session.id)}
                              disabled={disabled}
                              aria-label={labels.deleteConversation}
                              title={labels.deleteConversation}
                            >
                              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                                <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {activeSession ? (
          <div className="shrink-0 border-t border-[var(--app-line)] px-2.5 py-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] text-[var(--app-muted)]">
              <button
                type="button"
                className="rounded px-1.5 py-0.5 transition-colors hover:bg-[var(--app-soft)] hover:text-[var(--app-ink)] disabled:opacity-50"
                disabled={disabled}
                onClick={() => onSwitchSession ? onSwitchSession() : document.getElementById(`session-${activeSessionId}`)?.focus()}
              >
                {isVi ? 'Chuyển phiên' : 'Switch'}
              </button>
              <span aria-hidden="true" className="opacity-40">·</span>
              <button
                type="button"
                className="rounded px-1.5 py-0.5 transition-colors hover:bg-[var(--app-soft)] hover:text-[var(--app-ink)] disabled:opacity-50"
                disabled={disabled}
                onClick={() => {
                  setEditingTitle(activeSession.title === DEFAULT_CONVERSATION_SESSION_TITLE ? labels.defaultTitle ?? labels.newConversation : activeSession.title);
                  setEditingSessionId(activeSession.id);
                  setPendingDeleteId(undefined);
                }}
              >
                {isVi ? 'Đổi tên' : 'Rename'}
              </button>
              <span aria-hidden="true" className="opacity-40">·</span>
              <button
                type="button"
                className="rounded px-1.5 py-0.5 transition-colors hover:bg-[var(--app-danger-soft)] hover:text-[var(--app-danger)] disabled:opacity-50"
                disabled={disabled}
                onClick={() => setPendingDeleteId(activeSession.id)}
              >
                {isVi ? 'Xóa' : 'Delete'}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
