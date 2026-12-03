import { useEffect, useRef, useState } from 'react';
import type { AIProvider } from '../../shared/types';
import type { Locale } from '../i18n/resolve';
import { t as translateKey } from '../i18n/t';
import { ModalDialog } from './ModalDialog';
import type { ReportDigest } from './reportBroken';

export function ReportPreviewDialog({
  preview,
  busy,
  onOpenIssue,
  onCancel,
  locale,
}: {
  preview: { provider: AIProvider; digest: ReportDigest; body: string };
  busy: boolean;
  onOpenIssue: () => void | Promise<void>;
  onCancel: () => void;
  locale: Locale;
}) {
  const digest = preview.digest;
  const [status, setStatus] = useState<'opening' | 'error'>();
  const inFlight = useRef(false);
  const generation = useRef(0);
  useEffect(() => () => { generation.current += 1; }, []);

  const cancel = () => {
    generation.current += 1;
    onCancel();
  };
  const openIssue = async () => {
    if (inFlight.current || busy || !digest.firstMissingField) return;
    inFlight.current = true;
    const request = ++generation.current;
    setStatus('opening');
    try {
      await onOpenIssue();
      if (request === generation.current) {
        setStatus(undefined);
        onCancel();
      }
    } catch {
      if (request === generation.current) setStatus('error');
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <ModalDialog
      titleId="report-preview-title"
      onEscape={cancel}
      onBackdrop={cancel}
      panelClassName="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-xl border border-[var(--app-line)] bg-[var(--app-surface)] p-5 text-[var(--app-ink)] shadow-2xl"
    >
        <div className="mb-4 border-b border-[var(--app-line)] pb-3">
          <h2 id="report-preview-title" className="text-base font-semibold text-[var(--app-ink)]">{translateKey('reportPreview.title', locale)}</h2>
        </div>
        <div className="grid gap-2 text-xs text-[var(--app-muted)] sm:grid-cols-2">
          <div>
            {translateKey('reportPreview.provider', locale)}: {digest.displayName} ({digest.provider})
          </div>
          <div>
            {translateKey('reportPreview.adapterVersion', locale)}: {digest.adapterVersion}
          </div>
          <div>
            {translateKey('reportPreview.appVersion', locale)}: {digest.appVersion}
          </div>
          <div>
            {translateKey('reportPreview.path', locale)}: {digest.path}
          </div>
          <div className="sm:col-span-2">
            {translateKey('reportPreview.firstMissingField', locale)}: {digest.firstMissingField ?? translateKey('reportPreview.none', locale)}
          </div>
        </div>
        {!digest.firstMissingField ? (
          <div className="mt-4 rounded-lg border border-[color-mix(in_srgb,var(--app-accent)_32%,var(--app-line))] bg-[var(--app-accent-soft)] p-3 text-xs leading-relaxed text-[var(--app-ink)]">
            {translateKey('reportPreview.noStructuralFailure', locale)}
          </div>
        ) : null}
        <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-[var(--app-line)] bg-[var(--app-page)] p-3 text-xs leading-relaxed text-[var(--app-ink)]">
          {preview.body}
        </pre>
        {status === 'error' ? (
          <div role="alert" className="mt-3 rounded-lg border border-[color-mix(in_srgb,var(--app-danger)_35%,var(--app-line))] bg-[var(--app-danger-soft)] px-3 py-2 text-xs text-[var(--app-danger-ink)]">
            {translateKey('reportPreview.openFailed', locale)}
          </div>
        ) : null}
        <div className="mt-5 flex items-center justify-end gap-2 border-t border-[var(--app-line)] pt-4">
          <button type="button" className="workbench-btn-quiet" onClick={cancel}>
            {translateKey('reportPreview.cancel', locale)}
          </button>
          <button
            type="button"
            className="workbench-btn-primary"
            onClick={() => void openIssue()}
            disabled={busy || status === 'opening' || !digest.firstMissingField}
          >
            {translateKey(status === 'error' ? 'provider.retry' : 'reportPreview.openGithubIssue', locale)}
          </button>
        </div>
    </ModalDialog>
  );
}
