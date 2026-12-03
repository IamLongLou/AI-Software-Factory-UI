import type { ProviderState } from '../../shared/types';
import type { I18nKey } from '../i18n/keys';
import { isSendable } from '../workflow/sendability';
import type { WebviewPresentationState } from './presentation';

type Translate = (key: I18nKey) => string;

const STUCK_PROVIDER_AGE_MS = 40_000;

/**
 * Loaded, not answering, beyond the watchdog window - and still unusable. Clicking this explicit
 * Grok recovery affordance recreates its child webview with the same persistent profile and bounds.
 *
 * Grok reaches this state and stays: its readiness rides entirely on one document-title event, and
 * a navigation whose title never changes produces no event, so nothing downstream ever fires.
 * Unknown login state is included because it is the state left by that exact wedge. Logged-out,
 * blocked, answering, healthy, broken-adapter, and degraded-bridge sessions stay untouched.
 */
export function isStuckProvider(state: ProviderState, nowMs = Date.now()): boolean {
  return (
    state.provider === 'grok' &&
    state.webview === 'loaded' &&
    state.dom === 'unknown' &&
    !state.thinking &&
    (state.login === 'unknown' || state.login === 'logged_in') &&
    state.bridge === 'ok' &&
    state.adapter === 'ok' &&
    !isSendable(state) &&
    nowMs - state.lastStatusAt > STUCK_PROVIDER_AGE_MS
  );
}

export function chipState(
  state: ProviderState,
  presentation: WebviewPresentationState = 'side',
  t: Translate,
): { label: string; className: string; dotClassName: string } {
  if (state.webview === 'creating') {
    return {
      label: t('connection.connecting'),
      className: 'border-[color-mix(in_srgb,var(--app-accent)_40%,var(--app-line))] text-[var(--app-accent)]',
      dotClassName: 'animate-pulse bg-[var(--app-accent)]',
    };
  }
  if (state.webview !== 'loaded') {
    return {
      label: t('connection.noWebview'),
      className: 'border-[var(--app-line)] text-[var(--app-muted)]',
      dotClassName: 'bg-[var(--app-muted)]',
    };
  }
  if (state.adapter === 'broken') {
    return {
      label: t('connection.adapterBroken'),
      className: 'border-[color-mix(in_srgb,var(--app-danger)_45%,var(--app-line))] text-[var(--app-danger-ink)]',
      dotClassName: 'bg-[var(--app-danger)]',
    };
  }
  if (state.bridge === 'degraded') {
    return {
      label: t('connection.degraded'),
      className: 'border-[color-mix(in_srgb,var(--app-warning)_45%,var(--app-line))] text-[var(--app-warning-ink)]',
      dotClassName: 'bg-[var(--app-warning)]',
    };
  }
  if (state.login === 'logged_out' || state.login === 'blocked') {
    return {
      label: t('connection.needsLogin'),
      className: 'border-[color-mix(in_srgb,var(--app-warning)_45%,var(--app-line))] text-[var(--app-warning-ink)]',
      dotClassName: 'bg-[var(--app-warning)]',
    };
  }
  if (state.thinking) {
    return {
      label: t('connection.thinking'),
      className: 'border-[color-mix(in_srgb,var(--app-accent)_45%,var(--app-line))] text-[var(--app-accent)]',
      dotClassName: 'animate-pulse bg-[var(--app-accent)]',
    };
  }
  if (!isSendable(state)) {
    return {
      label: t('connection.stale'),
      className: 'border-[color-mix(in_srgb,var(--app-accent)_36%,var(--app-line))] text-[var(--app-secondary)]',
      dotClassName: 'bg-[var(--app-secondary)]',
    };
  }
  if (presentation === 'chip') {
    return {
      label: t('connection.sessionReady'),
      className: 'border-[var(--app-line)] text-[var(--app-muted)]',
      dotClassName: 'bg-[var(--app-muted)]',
    };
  }
  return {
    label: t('connection.ready'),
    className: 'border-[color-mix(in_srgb,var(--app-success)_42%,var(--app-line))] text-[var(--app-success-ink)]',
    dotClassName: 'bg-[var(--app-success)]',
  };
}
