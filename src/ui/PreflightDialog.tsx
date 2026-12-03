import { useEffect, useRef, useState } from 'react';
import { AI_PROVIDERS } from '../../shared/constants';
import type { AIProvider } from '../../shared/types';
import type { Locale } from '../i18n/resolve';
import { formatI18n, t } from '../i18n/t';
import { isInactiveStandbyProvider } from '../workflow/graph/preflight';
import { ModalDialog } from './ModalDialog';
import type { PreflightDialogModel } from './preflightModel';

export function PreflightDialog({
  model,
  onOpenLogin,
  onOpenSettings,
  onClose,
  onSwitchMode,
  locale = 'en',
  hidden = false,
  activeProviders,
}: {
  model: PreflightDialogModel;
  onOpenLogin: (provider: AIProvider) => void | Promise<void>;
  onOpenSettings?: () => void;
  onClose: () => void;
  onSwitchMode: () => void;
  locale?: Locale;
  hidden?: boolean;
  activeProviders?: readonly AIProvider[];
}) {
  const [loginError, setLoginError] = useState<AIProvider>();
  const loginInFlight = useRef(false);
  const loginGeneration = useRef(0);
  useEffect(() => () => { loginGeneration.current += 1; }, []);

  const dismiss = (action: () => void) => {
    loginGeneration.current += 1;
    action();
  };
  const openSettings = () => {
    loginGeneration.current += 1;
    onOpenSettings?.();
  };
  const openLogin = async (provider: AIProvider) => {
    const item = model.unavailable.find((entry) => entry.provider === provider);
    if (loginInFlight.current || !item || isInactiveStandbyProvider(item.provider, activeProviders)) return;
    loginInFlight.current = true;
    const generation = ++loginGeneration.current;
    setLoginError(undefined);
    try {
      await onOpenLogin(provider);
      if (generation === loginGeneration.current) onClose();
    } catch {
      if (generation === loginGeneration.current) setLoginError(provider);
    } finally {
      loginInFlight.current = false;
    }
  };

  const loginErrorItem = loginError
    ? model.unavailable.find((item) => item.provider === loginError)
    : undefined;
  const loginErrorIsStandby = loginErrorItem
    ? isInactiveStandbyProvider(loginErrorItem.provider, activeProviders)
    : false;

  // Keep request/error state while App temporarily clears the native overlay guard.
  if (hidden) return null;
  return (
    <ModalDialog
      titleId="preflight-title"
      onEscape={() => dismiss(onClose)}
      onBackdrop={() => dismiss(onClose)}
      panelClassName="w-full max-w-md rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-4 text-[var(--app-ink)] shadow-2xl"
    >
        <h2 id="preflight-title" className="text-sm font-semibold text-[var(--app-ink)]">{model.title}</h2>
        <div className="mt-3 space-y-2 text-sm">
          {model.unavailable.map((item) => {
            const standby = isInactiveStandbyProvider(item.provider, activeProviders);
            const reason = standby ? t('settings.providerStandby', locale) : item.reason;
            return (
              <div key={item.provider} className="flex items-center justify-between gap-3 rounded-lg border border-[var(--app-line)] bg-[var(--app-page)] p-2.5">
                <div className="min-w-0">
                  <span className="font-medium" style={{ color: AI_PROVIDERS[item.provider].color }}>{item.label}</span>
                  <span className="text-[var(--app-muted)]"> - {reason}</span>
                </div>
                {standby ? (
                  onOpenSettings ? (
                    <button type="button" className="workbench-btn h-7 shrink-0 px-2.5 text-xs" onClick={openSettings}>
                      {t('settings.title', locale)}
                    </button>
                  ) : null
                ) : (
                  <button type="button" className="workbench-btn h-7 shrink-0 px-2.5 text-xs" onClick={() => void openLogin(item.provider)}>
                    {t('preflight.openLogin', locale)}
                  </button>
                )}
              </div>
            );
          })}
          {model.aliased.map((item) => (
            <div key={item.provider} className="rounded-lg border border-[var(--app-line)] bg-[var(--app-page)] p-2.5">
              <span className="font-medium" style={{ color: AI_PROVIDERS[item.provider].color }}>{item.label}</span>
              <span className="text-[var(--app-muted)]"> - {item.reason}</span>
            </div>
          ))}
        </div>
        {loginErrorItem && !loginErrorIsStandby ? (
          <div role="alert" className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[color-mix(in_srgb,var(--app-danger)_35%,var(--app-line))] bg-[var(--app-danger-soft)] px-3 py-2 text-xs text-[var(--app-danger-ink)]">
            <span>{formatI18n(t('provider.openFailed', locale), { provider: AI_PROVIDERS[loginErrorItem.provider].name })}</span>
            <button type="button" className="workbench-btn-danger h-7 shrink-0 px-2.5 text-xs font-medium" onClick={() => void openLogin(loginErrorItem.provider)}>
              {t('provider.retry', locale)}
            </button>
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[var(--app-line)] pt-3">
          <button type="button" className="workbench-btn" onClick={() => dismiss(onClose)}>
            {t('preflight.close', locale)}
          </button>
          <button type="button" className="workbench-btn-primary" onClick={() => dismiss(onSwitchMode)}>
            {t('preflight.switchMode', locale)}
          </button>
        </div>
    </ModalDialog>
  );
}
