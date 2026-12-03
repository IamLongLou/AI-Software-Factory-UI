import { AI_PROVIDERS } from '../../shared/constants';
import type { AIProvider } from '../../shared/types';
import type { Locale } from '../i18n/resolve';
import { t } from '../i18n/t';
import type { PendingCheckpoint } from '../workflow/checkpoint';
import { resolveCheckpoint } from '../workflow/checkpoint';

export function CheckpointCard({
  checkpoint,
  draft,
  onDraftChange,
  onNativeEdit,
  locale = 'en',
}: {
  checkpoint: PendingCheckpoint | undefined;
  draft: string;
  onDraftChange: (draft: string) => void;
  onNativeEdit?: (provider: AIProvider) => void;
  locale?: Locale;
}) {
  if (!checkpoint) return null;

  const providerName = AI_PROVIDERS[checkpoint.provider].name;
  const source =
    checkpoint.sourceNodeId && checkpoint.sourceNodeId !== checkpoint.nodeId
      ? `${t('checkpoint.source', locale)} ${checkpoint.sourceNodeId}`
      : t('checkpoint.sourceInput', locale);

  return (
    <section className="mt-3 rounded-lg border border-[color-mix(in_srgb,var(--app-warning)_38%,var(--app-line))] bg-[var(--app-warning-soft)] p-3 text-sm text-[var(--app-ink)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold text-[var(--app-ink)]">{t('checkpoint.confirmEachStep', locale)}</div>
          <div className="mt-1 text-xs text-[var(--app-warning-ink)]">
            {t('checkpoint.step', locale)} {checkpoint.nodeId} · {providerName} · {source}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="workbench-btn h-7 px-2.5 text-xs"
            onClick={() => resolveCheckpoint(checkpoint.nodeId, { action: 'skip' })}
          >
            {t('checkpoint.skip', locale)}
          </button>
          <button
            type="button"
            className="workbench-btn h-7 px-2.5 text-xs"
            onClick={() => {
              try {
                onNativeEdit?.(checkpoint.provider);
              } catch {
                // Presentation is best-effort; checkpoint resolution owns workflow progress.
              }
              resolveCheckpoint(checkpoint.nodeId, { action: 'native-edit', draft });
            }}
          >
            {t('checkpoint.editInProvider', locale)}
          </button>
          <button
            type="button"
            className="workbench-btn-primary h-7 px-2.5 text-xs"
            onClick={() => resolveCheckpoint(checkpoint.nodeId, { action: 'confirm', draft })}
          >
            {t('checkpoint.confirm', locale)}
          </button>
        </div>
      </div>
      <textarea
        className="mt-3 h-40 w-full resize-y rounded-lg border border-[var(--app-line)] bg-[var(--app-surface)] p-2.5 text-sm leading-relaxed text-[var(--app-ink)] outline-none focus:border-[var(--app-accent)]"
        value={draft}
        onChange={(event) => onDraftChange(event.currentTarget.value)}
        aria-label={`${t('checkpoint.draftFor', locale)} ${providerName} ${t('checkpoint.step', locale)} ${checkpoint.nodeId}`}
      />
    </section>
  );
}
