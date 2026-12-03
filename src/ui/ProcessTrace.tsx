import { useEffect, useState } from 'react';
import type { Locale } from '../i18n/resolve';
import { t } from '../i18n/t';
import { AiSisterAvatar } from './AiSisterTheme';
import { ModalDialog } from './ModalDialog';
import { MarkdownText } from './MarkdownText';
import type { ProcessTraceState, ProcessTraceStep, ProcessTraceStepStatus } from './processTraceModel';

export function ProcessTrace({
  trace,
  locale = 'en',
  onDetailOpenChange,
}: {
  trace: ProcessTraceState;
  locale?: Locale;
  onDetailOpenChange?: (open: boolean) => void;
}) {
  const [detailStep, setDetailStep] = useState<ProcessTraceStep | undefined>();

  useEffect(() => () => onDetailOpenChange?.(false), [onDetailOpenChange]);

  if (trace.steps.length === 0 && !trace.currentStatus) return null;

  const closeDetail = () => {
    setDetailStep(undefined);
    onDetailOpenChange?.(false);
  };

  return (
    <>
      <section aria-label={t('processTrace.title', locale)} className="ai-sister-process-trace shrink-0 overflow-hidden rounded-lg border border-[var(--app-line)] bg-[color-mix(in_srgb,var(--app-page)_65%,var(--app-surface))]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--app-line)] px-3 py-1.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--app-muted)]">{t('processTrace.title', locale)}</h2>
          <div className="min-w-0 truncate text-right text-[11px] font-medium text-[var(--app-accent)]">{trace.currentStatus || t('processTrace.settled', locale)}</div>
        </div>
        {trace.steps.length > 0 ? (
          <ol className="max-h-36 divide-y divide-[var(--app-line)] overflow-auto">
            {trace.steps.map((step) => (
              <li key={step.id}>
                <button
                  type="button"
                  className="grid w-full grid-cols-[auto_6rem_minmax(0,1fr)] items-center gap-2 px-3 py-1.5 text-left text-xs transition-colors hover:bg-[var(--app-soft)]/70 disabled:cursor-default"
                  disabled={!step.content}
                  onClick={() => {
                    if (!step.content) return;
                    setDetailStep(step);
                    onDetailOpenChange?.(true);
                  }}
                  title={step.content || step.detail || step.label}
                >
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className={`h-2 w-2 rounded-full ${statusDotClass(step.status)}`} />
                    {step.provider ? <AiSisterAvatar provider={step.provider} size="xs" active={step.status === 'active'} /> : null}
                  </span>
                  <span className={`truncate text-[11px] font-medium uppercase ${statusClass(step.status)}`}>{statusLabel(step.status, locale)}</span>
                  <span className="min-w-0 truncate text-[var(--app-ink)]">
                    <span className="font-medium">{step.label}</span>
                    {step.detail ? <span className="text-[var(--app-muted)]"> — {step.detail}</span> : null}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="px-3 py-2 text-xs text-[var(--app-muted)]">{t('processTrace.waitingEvents', locale)}</div>
        )}
      </section>
      {detailStep?.content ? (
        <ModalDialog
          titleId="process-trace-detail-title"
          onEscape={closeDetail}
          onBackdrop={closeDetail}
          panelClassName="max-h-[82vh] w-full max-w-3xl overflow-auto rounded-xl border border-[var(--app-line-strong)] bg-[var(--app-surface)] p-5 text-[var(--app-ink)] shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[var(--app-line)] pb-3">
            <div>
              <h2 id="process-trace-detail-title" className="flex items-center gap-2 text-base font-semibold text-[var(--app-ink)]">
                {detailStep.provider ? <AiSisterAvatar provider={detailStep.provider} size="md" active={detailStep.status === 'active'} /> : null}
                <span>{detailStep.label}</span>
              </h2>
              <div className={`mt-1 text-xs font-medium uppercase ${statusClass(detailStep.status)}`}>{statusLabel(detailStep.status, locale)}</div>
            </div>
            <button type="button" className="workbench-btn !h-7 !px-2.5 text-xs" onClick={closeDetail}>
              {t('settings.close', locale)}
            </button>
          </div>
          <div className="mt-4 text-sm text-[var(--app-ink)]">
            <MarkdownText text={detailStep.content} />
          </div>
        </ModalDialog>
      ) : null}
    </>
  );
}

function statusLabel(status: ProcessTraceStepStatus, locale: Locale): string {
  if (status === 'pending') return t('processTrace.pending', locale);
  if (status === 'active') return t('processTrace.active', locale);
  return t('processTrace.done', locale);
}

function statusClass(status: ProcessTraceStepStatus): string {
  if (status === 'pending') return 'text-[var(--app-muted)]';
  if (status === 'active') return 'text-[var(--app-accent)]';
  return 'text-[var(--app-success)]';
}

function statusDotClass(status: ProcessTraceStepStatus): string {
  if (status === 'pending') return 'bg-[var(--app-muted)]/60';
  if (status === 'active') return 'bg-[var(--app-accent)]';
  return 'bg-[var(--app-success)]';
}
