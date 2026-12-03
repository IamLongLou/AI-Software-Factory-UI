import { Component, type ReactNode } from 'react';
import { useI18n } from '../i18n/context';

interface AppErrorBoundaryState {
  failed: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <FatalErrorView />;
    return this.props.children;
  }
}

export function AppErrorBoundary({ children }: { children: ReactNode }) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}

function FatalErrorView() {
  const { t } = useI18n();
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--app-page)] p-6 text-[var(--app-ink)]">
      <section className="w-full max-w-lg rounded-xl border border-[color-mix(in_srgb,var(--app-danger)_35%,var(--app-line))] bg-[var(--app-surface)] p-6 shadow-2xl">
        <h1 className="text-lg font-semibold text-[var(--app-ink)]">{t('fatal.title')}</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--app-muted)]">{t('fatal.description')}</p>
        <button
          type="button"
          className="workbench-btn-primary mt-5 h-9 px-4 text-sm"
          onClick={() => window.location.reload()}
        >
          {t('fatal.reload')}
        </button>
      </section>
    </main>
  );
}
