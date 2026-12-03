import { useEffect, useState } from 'react';
import { AI_PROVIDERS } from '../../shared/constants';
import type { AIProvider } from '../../shared/types';
import type { Locale } from '../i18n/resolve';
import { formatI18n, t } from '../i18n/t';
import type { StepRecoveryDetail, StepRecoveryFailureKind, StepTimeoutAction } from '../workflow/stepTimeout';
import { chooseTimeoutDialogAction } from './timeoutActions';
import { ModalDialog } from './ModalDialog';

export interface StepTimeoutDialogState {
  provider: string;
  remainingMs: number;
  timedOut: boolean;
  requestId?: number;
  failureKind?: StepRecoveryFailureKind;
  recoveryDetail?: StepRecoveryDetail;
}

export function StepTimeoutDialog({
  event,
  onClose,
  locale,
}: {
  event: StepTimeoutDialogState;
  onClose: () => void;
  locale: Locale;
}) {
  const [remainingMs, setRemainingMs] = useState(event.remainingMs);

  useEffect(() => {
    if (event.timedOut) return;
    const startedAt = Date.now();
    setRemainingMs(event.remainingMs);
    const timer = window.setInterval(() => {
      setRemainingMs(Math.max(0, event.remainingMs - (Date.now() - startedAt)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [event.provider, event.remainingMs, event.timedOut]);

  if (!event.timedOut) {
    return (
      <div className="mt-2 rounded-lg border border-[color-mix(in_srgb,var(--app-warning)_35%,var(--app-line))] bg-[var(--app-warning-soft)] px-3 py-2 text-xs text-[var(--app-warning-ink)]">
        {formatI18n(t('stepTimeout.waiting', locale), { provider: event.provider, seconds: Math.ceil(remainingMs / 1000) })}
      </div>
    );
  }

  const choose = (action: StepTimeoutAction) => {
    chooseTimeoutDialogAction(action, onClose, event.requestId);
  };
  const isProviderError = event.failureKind === 'provider-error';
  const isPageReloaded = isProviderError && event.recoveryDetail === 'provider-page-reloaded';
  const titleKey = isProviderError ? 'stepTimeout.providerErrorTitle' : 'stepTimeout.title';
  const descriptionKey = isPageReloaded
    ? 'workflow.providerPageReloaded'
    : isProviderError
      ? 'stepTimeout.providerErrorDescription'
      : 'stepTimeout.description';
  const providerLabel =
    isPageReloaded && event.provider in AI_PROVIDERS ? AI_PROVIDERS[event.provider as AIProvider].name : event.provider;

  return (
    <ModalDialog
      titleId="step-timeout-title"
      descriptionId="step-timeout-description"
      onEscape={() => choose('cancel')}
      panelClassName="w-full max-w-sm rounded-xl border border-[color-mix(in_srgb,var(--app-warning)_42%,var(--app-line))] bg-[var(--app-surface)] p-4 text-[var(--app-ink)] shadow-2xl"
    >
        <h2 id="step-timeout-title" className="text-sm font-semibold text-[var(--app-ink)]">{t(titleKey, locale)}</h2>
        <p id="step-timeout-description" className="mt-2 text-sm text-[var(--app-muted)]">
          {formatI18n(t(descriptionKey, locale), { provider: providerLabel })}
        </p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className="workbench-btn-danger" onClick={() => choose('cancel')}>
            {t('stepTimeout.cancel', locale)}
          </button>
          <button type="button" className="workbench-btn" onClick={() => choose('skip')}>
            {t('stepTimeout.skip', locale)}
          </button>
          <button type="button" className="workbench-btn-primary" onClick={() => choose('retry')}>
            {t('stepTimeout.retry', locale)}
          </button>
        </div>
    </ModalDialog>
  );
}
