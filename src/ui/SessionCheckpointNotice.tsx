import { modeName } from '../i18n/modes';
import type { Locale } from '../i18n/resolve';
import { formatI18n, t } from '../i18n/t';
import type { StartupSessionCheckpointNotice } from './sessionCheckpointStartup';

export function SessionCheckpointNotice({
  notice,
  replaying,
  onDismiss,
  onReplay,
  locale = 'en',
}: {
  notice: StartupSessionCheckpointNotice;
  replaying?: boolean;
  onDismiss: () => void;
  onReplay?: () => void;
  locale?: Locale;
}) {
  const displayMode = modeName(notice.checkpoint.mode, locale);
  return (
    <section className="mt-3 rounded-lg border border-[color-mix(in_srgb,var(--app-warning)_38%,var(--app-line))] bg-[var(--app-warning-soft)] px-3 py-2 text-xs text-[var(--app-warning-ink)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-medium text-[var(--app-ink)]">{formatI18n(t('sessionCheckpoint.interrupted', locale), { mode: displayMode })}</div>
          <div className="mt-1 text-[var(--app-warning-ink)]">
            {t('sessionCheckpoint.step', locale)} {notice.checkpoint.stepIndex}
            {notice.checkpoint.pendingCheckpointNodeId ? ` · ${t('sessionCheckpoint.pending', locale)} ${notice.checkpoint.pendingCheckpointNodeId}` : ''}
          </div>
        </div>
        <div className="flex gap-2">
          {notice.replaySnapshot && onReplay ? (
            <button
              type="button"
              className="workbench-btn h-7 border-[color-mix(in_srgb,var(--app-success)_38%,var(--app-line))] bg-[var(--app-success-soft)] px-2.5 text-xs text-[var(--app-success-ink)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={onReplay}
              disabled={replaying}
            >
              {t('sessionCheckpoint.replay', locale)}
            </button>
          ) : null}
          <button type="button" className="workbench-btn h-7 px-2.5 text-xs" onClick={onDismiss}>
            {t('sessionCheckpoint.dismiss', locale)}
          </button>
        </div>
      </div>
    </section>
  );
}
