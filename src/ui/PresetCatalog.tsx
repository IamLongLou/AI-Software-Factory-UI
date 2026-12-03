import type { AIProvider, ChatMode, ProviderState, WorkflowPresetId } from '../../shared/types';
import { AI_PROVIDERS, CHAT_MODES, DEFAULT_FREE_TARGET_PROVIDERS } from '../../shared/constants';
import { formatI18n, t } from '../i18n/t';
import type { I18nKey } from '../i18n/keys';
import type { Locale } from '../i18n/resolve';
import { isSendable } from '../workflow/sendability';
import { PRESET_CATALOG, defaultRolesForPreset, type PresetCatalogEntry } from './presetCatalogData';
import type { ModeRoleAssignments } from './modeRoleAssignment';
import { TargetChips } from './TargetChips';

export function PresetCatalog({
  mode,
  selectedPresetId,
  onSelectPreset,
  locale = 'vi',
  visiblePresetCount = PRESET_CATALOG.length,
  states,
  modeRoles,
  activeProviders,
  selectedProviders,
  disabled = false,
  layout = 'wide',
  onTargetsChange,
  onOpenInspector,
  onOpenProviders,
}: {
  mode: ChatMode;
  selectedPresetId?: WorkflowPresetId;
  onSelectPreset: (presetId: WorkflowPresetId) => void;
  locale?: Locale;
  visiblePresetCount?: number;
  states?: Record<AIProvider, ProviderState>;
  modeRoles?: ModeRoleAssignments;
  activeProviders?: readonly AIProvider[];
  selectedProviders?: readonly AIProvider[];
  disabled?: boolean;
  layout?: 'wide' | 'sidebar' | 'compact';
  onTargetsChange?: (next: AIProvider[]) => void;
  onOpenInspector?: () => void;
  onOpenProviders?: () => void;
}) {
  const visiblePresets = PRESET_CATALOG.slice(0, visiblePresetCount);
  const quickMode = visiblePresetCount < PRESET_CATALOG.length;
  const activePresetId = selectedPresetId ?? mode;
  const activePreset = PRESET_CATALOG.find((preset) => preset.id === activePresetId);
  const participants = selectedProviders ?? activeProviders ?? [];
  const isVi = locale === 'vi';

  if (layout === 'compact') {
    const activeSummary = activePreset
      ? presetText(activePreset.descriptionKey, activePreset, locale, participants.length)
      : '';
    const activeCost = activePreset
      ? presetText(activePreset.costLabelKey, activePreset, locale, participants.length)
      : '';
    const activeReadiness = activePreset && states
      ? presetReadiness(activePreset, states, locale, modeRoles, activeProviders, selectedProviders)
      : undefined;

    return (
      <section aria-label={t('preset.catalog.aria', locale)} className="space-y-2">
        <div className="workbench-preset-segment" role="group" aria-label={t('preset.catalog.aria', locale)}>
          {visiblePresets.map((preset) => {
            const selected = activePresetId === preset.id;
            const displayName = t(preset.displayNameKey, locale);
            const readiness = states
              ? presetReadiness(preset, states, locale, modeRoles, activeProviders, selectedProviders)
              : undefined;
            const participantCount = selectedProviders?.length ?? activeProviders?.length ?? 0;
            const description = presetText(preset.descriptionKey, preset, locale, participantCount);
            const eta = compactEta(preset, participantCount, locale);
            return (
              <button
                key={`compact-${preset.id}`}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                disabled={disabled}
                className={`workbench-preset-tab ${selected ? 'is-selected' : ''}`}
                aria-pressed={selected}
                aria-label={`${displayName}. ${readiness?.label ?? ''} ${description}`}
                title={`${displayName}${readiness ? ` · ${readiness.shortLabel}` : ''} (${eta})`}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  {readiness ? (
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        readiness.ready ? 'bg-[var(--app-success)]' : 'bg-[var(--app-warning)]/80'
                      }`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className={`truncate text-xs leading-tight ${selected ? 'font-semibold text-[var(--app-ink)]' : 'font-medium'}`}>
                    {displayName}
                  </span>
                </span>
                <span className="shrink-0 text-[10.5px] tabular-nums opacity-75">
                  {eta}
                </span>
              </button>
            );
          })}
        </div>

        {activePreset ? (
          <div className="space-y-1.5 text-xs text-[var(--app-muted)]">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-semibold text-[var(--app-ink)]">
                  {t(activePreset.displayNameKey, locale)}
                </span>
                {activeReadiness ? (
                  <span className={`text-[11px] font-medium ${activeReadiness.ready ? 'text-[var(--app-success)]' : 'text-[var(--app-warning)]'}`}>
                    · {activeReadiness.shortLabel}
                  </span>
                ) : null}
                <span className="text-[var(--app-muted)]">{activeSummary}</span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <span className="text-[11px] tabular-nums text-[var(--app-muted)]">{activeCost}</span>
              </div>
              {onOpenInspector ? (
                <button
                  type="button"
                  onClick={onOpenInspector}
                  className="workbench-btn-quiet !h-6 !px-2 text-[11.5px]"
                >
                  {isVi ? 'Vai trò & chi tiết' : 'Roles & details'}
                </button>
              ) : null}
            </div>

            {states && activeProviders ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label={t('input.sendSelectedProviders', locale)}>
                  <span className="mr-0.5 text-[11.5px] text-[var(--app-muted)]">
                    {isVi ? 'Gửi tới' : 'Send to'}
                  </span>
                  {onTargetsChange ? (
                    <TargetChips
                      providers={[...activeProviders]}
                      states={states}
                      selected={[...participants]}
                      onChange={onTargetsChange}
                      disabled={disabled}
                      locale={locale}
                    />
                  ) : (
                    participants.map((provider) => {
                      const ready = isSendable(states[provider]);
                      return (
                        <span key={provider} className={`ai-sister-selected-provider-chip ${ready ? 'ready' : 'not-ready'}`}>
                          {AI_PROVIDERS[provider].name} · {t(ready ? 'connection.ready' : 'connection.notReady', locale)}
                        </span>
                      );
                    })
                  )}
                </div>
                {onOpenProviders ? (
                  <button
                    type="button"
                    onClick={onOpenProviders}
                    className="workbench-btn-quiet !h-6 !px-2 text-[11.5px]"
                  >
                    {isVi ? 'Quản lý AI' : 'Manage AIs'}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section aria-label={t('preset.catalog.aria', locale)} className="space-y-2">
      {renderPresetGrid({
        presets: visiblePresets,
        onSelectPreset,
        locale,
        states,
        modeRoles,
        activeProviders,
        selectedProviders,
        disabled,
        compact: layout === 'sidebar',
        className:
          layout === 'sidebar'
            ? 'grid grid-cols-2 gap-1.5'
            : quickMode
              ? 'grid gap-1.5 lg:grid-cols-3'
              : 'ai-sister-preset-grid-wide grid gap-1.5',
        activePresetId,
      })}
      {layout === 'wide' && activePreset ? (
        <div className="ai-sister-preset-summary grid gap-2 border-t border-[var(--app-line)] pt-2 text-xs">
          <p className="font-medium text-[var(--app-ink)]">
            {presetText(activePreset.descriptionKey, activePreset, locale, participants.length)}
          </p>
          <p className="ai-sister-preset-cost text-[var(--app-muted)]">
            {presetText(activePreset.costLabelKey, activePreset, locale, participants.length)}
          </p>
          <div className="ai-sister-selected-provider-list flex flex-wrap items-center gap-2" aria-label={t('input.sendSelectedProviders', locale)}>
            <span className="ai-sister-selected-provider-label font-medium text-[var(--app-ink)]">{t('input.sendSelectedProviders', locale)}:</span>
            {participants.length > 0 ? participants.map((provider) => {
              const ready = states ? isSendable(states[provider]) : undefined;
              return (
                <span key={provider} className={`ai-sister-selected-provider-chip ${ready === false ? 'not-ready' : 'ready'}`}>
                  {AI_PROVIDERS[provider].name}{ready === undefined ? '' : ` · ${t(ready ? 'connection.ready' : 'connection.notReady', locale)}`}
                </span>
              );
            }) : <span className="text-[var(--app-muted)]">{t('preset.readinessNone', locale)}</span>}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function renderPresetGrid({
  presets,
  onSelectPreset,
  locale,
  states,
  modeRoles,
  activeProviders,
  selectedProviders,
  disabled,
  className,
  compact = false,
  activePresetId,
  keyPrefix = 'preset',
}: {
  presets: PresetCatalogEntry[];
  onSelectPreset: (presetId: WorkflowPresetId) => void;
  locale: Locale;
  states?: Record<AIProvider, ProviderState>;
  modeRoles?: ModeRoleAssignments;
  activeProviders?: readonly AIProvider[];
  selectedProviders?: readonly AIProvider[];
  disabled: boolean;
  className: string;
  compact?: boolean;
  activePresetId: WorkflowPresetId;
  keyPrefix?: string;
}) {
  return (
    <div className={className}>
      {presets.map((preset, index) => {
        const selected = activePresetId === preset.id;
        const displayName = t(preset.displayNameKey, locale);
        const readiness = states ? presetReadiness(preset, states, locale, modeRoles, activeProviders, selectedProviders) : undefined;
        const participants = selectedProviders?.length ?? activeProviders?.length ?? 0;
        const description = presetText(preset.descriptionKey, preset, locale, participants);
        const costLabel = presetText(preset.costLabelKey, preset, locale, participants);
        return (
          <div key={`${keyPrefix}-${preset.id}`} className="group relative min-w-0">
            <button
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              disabled={disabled}
              className={`ai-sister-preset-card flex w-full min-w-0 ${compact ? 'min-h-[4.25rem] px-2 py-1.5 pr-8' : 'min-h-[4.75rem] px-3 py-2 pr-9'} flex-col items-start justify-center rounded-lg border text-left transition ${
                selected
                  ? 'border-[var(--app-accent)] bg-[var(--app-accent-soft)] text-[var(--app-ink)]'
                  : 'border-[var(--app-line)] bg-[var(--app-soft)] text-[var(--app-ink)] hover:border-[var(--app-line-strong)]'
              } disabled:cursor-not-allowed disabled:opacity-60`}
              aria-pressed={selected}
              aria-label={`${displayName}. ${readiness?.label ?? ''} ${description}`}
            >
              <span className="grid w-full min-w-0 gap-1.5">
                <span className="block min-w-0 whitespace-normal break-words pr-1 text-sm font-semibold leading-tight">{index + 1}. {displayName}</span>
                {readiness ? (
                  <span
                    className={`inline-flex max-w-full self-start whitespace-normal break-words rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold leading-tight ${
                      readiness.ready
                        ? 'bg-[var(--app-success-soft)] text-[var(--app-success-ink)]'
                        : 'bg-[var(--app-page)] text-[var(--app-muted)]'
                    }`}
                  >
                    {readiness.label}
                  </span>
                ) : null}
                {readiness ? (
                  <span className="block min-w-0 whitespace-normal break-words text-[0.6875rem] leading-snug text-[var(--app-muted)]">{costLabel}</span>
                ) : null}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function compactEta(preset: PresetCatalogEntry, participants: number, locale: Locale): string {
  const est = Math.ceil((preset.estMinutes * Math.max(1, participants)) / 4);
  if (preset.id === 'free') return locale === 'vi' ? '<1p' : '<1m';
  if (preset.id === 'brainstorm') return `~${est}-${est * 2}${locale === 'vi' ? 'p' : 'm'}`;
  return `~${est}${locale === 'vi' ? 'p' : 'm'}`;
}

function presetReadiness(
  preset: PresetCatalogEntry,
  states: Record<AIProvider, ProviderState>,
  locale: Locale,
  modeRoles?: ModeRoleAssignments,
  activeProviders?: readonly AIProvider[],
  selectedProviders?: readonly AIProvider[],
): { label: string; shortLabel: string; ready: boolean } {
  const isVi = locale === 'vi';
  if (selectedProviders) {
    if (selectedProviders.length === 0) {
      return {
        label: t('preset.readinessNone', locale),
        shortLabel: isVi ? 'Chưa chọn AI' : 'No AI selected',
        ready: false,
      };
    }
    const readyCount = selectedProviders.filter((provider) => isSendable(states[provider])).length;
    if (preset.id !== 'free' && readyCount < 2) {
      return {
        label: formatI18n(t('input.modeNotReady', locale), { remaining: 2 - readyCount }),
        shortLabel: isVi ? `Cần thêm ${2 - readyCount} AI` : `Need +${2 - readyCount} AI`,
        ready: false,
      };
    }
    return {
      label: formatI18n(t('preset.readinessSelected', locale), { ready: readyCount, total: selectedProviders.length }),
      shortLabel: isVi ? `Sẵn sàng ${readyCount}/${selectedProviders.length}` : `Ready ${readyCount}/${selectedProviders.length}`,
      ready: preset.id === 'free' ? readyCount > 0 : readyCount >= 2,
    };
  }
  const roles = defaultRolesForPreset(preset.graphId, preset.id, modeRoles);
  const required = roles ? ([...new Set(Object.values(roles))] as AIProvider[]) : preset.requiredProviders;
  if (required.length === 0) {
    const providers = activeProviders ?? DEFAULT_FREE_TARGET_PROVIDERS;
    const readyCount = providers.filter((provider) => isSendable(states[provider])).length;
    return {
      label: formatI18n(t('preset.readinessAny', locale), { ready: readyCount }),
      shortLabel: isVi ? `Sẵn sàng ${readyCount}` : `Ready ${readyCount}`,
      ready: readyCount > 0,
    };
  }

  const readyCount = required.filter((provider) => isSendable(states[provider])).length;
  return {
    label: formatI18n(t('preset.readinessRequired', locale), { ready: readyCount, total: required.length }),
    shortLabel: `${readyCount}/${required.length}`,
    ready: readyCount === required.length,
  };
}

function presetText(key: I18nKey, preset: PresetCatalogEntry, locale: Locale, participants: number): string {
  const estimatedMinutes = Math.ceil(preset.estMinutes * Math.max(1, participants) / 4);
  return formatI18n(t(key, locale), {
    participants,
    contributions: participants * (preset.id === 'brainstorm' ? 12 : preset.id === 'roundtable' ? 5 : 0),
    estimatedMinutes,
    estimatedMinutesMax: estimatedMinutes * 2,
  });
}
