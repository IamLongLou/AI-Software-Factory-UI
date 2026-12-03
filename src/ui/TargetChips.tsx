import { AI_PROVIDERS } from '../../shared/constants';
import type { AIProvider, ProviderState } from '../../shared/types';
import type { Locale } from '../i18n/resolve';
import { t } from '../i18n/t';
import { isSendable } from '../workflow';
import { AiSisterAvatar } from './AiSisterTheme';
import { toggleTarget } from './targets';

export function TargetChips({
  providers,
  states,
  selected,
  onChange,
  disabled = false,
  locale = 'en',
}: {
  providers: AIProvider[];
  states: Record<AIProvider, ProviderState>;
  selected: AIProvider[];
  onChange: (selected: AIProvider[]) => void;
  disabled?: boolean;
  locale?: Locale;
}) {
  return (
    <>
      {providers.map((provider) => {
        const sendable = isSendable(states[provider]);
        const active = selected.includes(provider);
        const statusText = sendable
          ? active
            ? t('connection.readySelected', locale)
            : t('connection.readyOff', locale)
          : t('connection.notReady', locale);
        const fullLabel = `${AI_PROVIDERS[provider].name}: ${statusText}`;
        return (
          <button
            key={provider}
            type="button"
            disabled={!sendable || disabled}
            onClick={() => onChange(toggleTarget(selected, provider))}
            title={fullLabel}
            aria-label={fullLabel}
            aria-pressed={active && sendable}
            className={`ai-sister-target-chip inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              active && sendable
                ? 'border-[color-mix(in_srgb,var(--app-success)_40%,var(--app-line))] bg-[var(--app-success-soft)] text-[var(--app-ink)]'
                : 'border-[var(--app-line)] bg-[var(--app-soft)]/70 text-[var(--app-muted)] hover:border-[var(--app-line-strong)] hover:text-[var(--app-ink)] disabled:cursor-not-allowed disabled:opacity-50'
            }`}
          >
            <AiSisterAvatar provider={provider} size="xs" active={states[provider].thinking} />
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                sendable
                  ? active
                    ? 'bg-[var(--app-success)]'
                    : 'bg-[var(--app-success)]/45'
                  : 'bg-[var(--app-warning)]/80'
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{AI_PROVIDERS[provider].name}</span>
          </button>
        );
      })}
    </>
  );
}
