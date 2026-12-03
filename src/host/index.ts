import { AI_PROVIDERS, ALL_AI_PROVIDERS } from '../../shared/constants';
import type { AIProvider, BridgeMessage, ProviderState } from '../../shared/types';
import { onBridgeMessage, publishBridgeMessage } from '../bridge/bus';
import type { AdapterNotice } from '../ui/reportBroken';

export interface StoredSnapshotInfo {
  id: string;
  graphId?: string;
  createdAt?: string;
  completedAt?: string;
}

export interface NavBlockedPayload {
  provider: string;
  host: string;
}

const SNAPSHOT_ID_RE = /^[A-Za-z0-9._-]{1,80}$/;

function safeSnapshotId(snapshotId: string): string {
  if (!SNAPSHOT_ID_RE.test(snapshotId) || snapshotId === '.' || snapshotId === '..') {
    throw new Error('Invalid snapshot id');
  }
  return snapshotId;
}

const STORAGE_KEYS = {
  settings: 'mac.web.settings.v1',
  checkpoint: 'mac.web.session-checkpoint.v1',
  snapshots: 'mac.web.snapshots.v1',
} as const;

const connectionListeners = new Set<(state: ProviderState) => void>();
const titleListeners = new Set<(message: BridgeMessage) => void>();
const navBlockedListeners = new Set<(payload: NavBlockedPayload) => void>();
const adapterNoticeListeners = new Set<(notice: AdapterNotice) => void>();

const providerStates = new Map<AIProvider, ProviderState>(
  ALL_AI_PROVIDERS.map((provider) => [
    provider,
    {
      provider,
      webview: 'none',
      dom: 'unknown',
      login: 'unknown',
      thinking: false,
      lastStatusAt: Date.now(),
      bridge: 'ok',
      adapter: 'ok',
    },
  ]),
);

function updateProviderState(provider: AIProvider, patch: Partial<ProviderState>): ProviderState {
  const current = providerStates.get(provider) ?? {
    provider,
    webview: 'none',
    dom: 'unknown',
    login: 'unknown',
    thinking: false,
    lastStatusAt: Date.now(),
  };
  const next: ProviderState = {
    ...current,
    ...patch,
    provider,
    lastStatusAt: Date.now(),
  };
  providerStates.set(provider, next);
  for (const listener of [...connectionListeners]) listener(next);
  return next;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in preview mode.
  }
}

function readSnapshotMap(): Record<string, { info: StoredSnapshotInfo; json: string }> {
  return readLocalJson<Record<string, { info: StoredSnapshotInfo; json: string }>>(STORAGE_KEYS.snapshots, {});
}

export const host = {
  app: {
    version: async (): Promise<string> => '1.8.6-preview',
    openExternal: async (_url: string): Promise<void> => undefined,
  },
  onNavBlocked: async (handler: (payload: NavBlockedPayload) => void): Promise<() => void> => {
    navBlockedListeners.add(handler);
    return () => {
      navBlockedListeners.delete(handler);
    };
  },
  provider: {
    open: async (provider: AIProvider, _bounds: DOMRectReadOnly): Promise<ProviderState> => {
      const next = updateProviderState(provider, {
        webview: 'loaded',
        dom: 'ready',
        login: 'logged_in',
        thinking: false,
        bridge: 'ok',
        adapter: 'ok',
      });
      return next;
    },
    close: async (provider: AIProvider): Promise<void> => {
      updateProviderState(provider, {
        webview: 'none',
        dom: 'unknown',
        login: 'unknown',
        thinking: false,
      });
    },
    show: async (provider: AIProvider, _focus = false): Promise<void> => {
      const current = providerStates.get(provider);
      if (!current || current.webview === 'none') {
        updateProviderState(provider, {
          webview: 'loaded',
          dom: 'ready',
          login: 'logged_in',
          thinking: false,
        });
      }
    },
    hide: async (_provider: AIProvider): Promise<void> => undefined,
    park: async (provider: AIProvider, _bounds: DOMRectReadOnly): Promise<void> => {
      const current = providerStates.get(provider);
      if (!current || current.webview === 'none') {
        updateProviderState(provider, {
          webview: 'loaded',
          dom: 'ready',
          login: 'logged_in',
          thinking: false,
        });
      }
    },
    eval: async (_provider: AIProvider, _js: string): Promise<void> => undefined,
    evalWithCallback: async (_provider: AIProvider, _js: string): Promise<string> => '[]',
    send: async (provider: AIProvider, text: string): Promise<void> => {
      updateProviderState(provider, {
        webview: 'loaded',
        dom: 'ready',
        login: 'logged_in',
        thinking: true,
      });
      const providerName = AI_PROVIDERS[provider]?.name ?? provider;
      globalThis.setTimeout(() => {
        updateProviderState(provider, { thinking: false });
        const previewReply = `[Web Preview · ${providerName}] Phiên bản xem trước giao diện chạy trên trình duyệt nên không có Tauri WebView2 thật để gửi tới ${AI_PROVIDERS[provider]?.url ?? providerName}.\n\nPrompt nhận được (${text.length} ký tự): "${text.slice(0, 120)}${text.length > 120 ? '…' : ''}"`;
        publishBridgeMessage({
          v: 1,
          action: 'RESPONSE_DONE',
          provider,
          payload: { text: previewReply },
          transport: 'local',
        });
      }, 320);
    },
    fill: async (_provider: AIProvider, _text: string): Promise<void> => undefined,
    stop: async (provider: AIProvider): Promise<void> => {
      updateProviderState(provider, { thinking: false });
    },
    openLogin: async (provider: AIProvider): Promise<void> => {
      updateProviderState(provider, {
        webview: 'loaded',
        dom: 'ready',
        login: 'logged_in',
      });
    },
    openLoginExternal: async (provider: AIProvider): Promise<void> => {
      updateProviderState(provider, {
        webview: 'loaded',
        dom: 'ready',
        login: 'logged_in',
      });
    },
    reload: async (provider: AIProvider): Promise<void> => {
      updateProviderState(provider, {
        webview: 'loaded',
        dom: 'ready',
        login: 'logged_in',
        thinking: false,
        bridge: 'ok',
      });
    },
    reconnect: async (provider: AIProvider): Promise<void> => {
      updateProviderState(provider, {
        webview: 'loaded',
        dom: 'ready',
        login: 'logged_in',
        thinking: false,
        bridge: 'ok',
      });
    },
    newSession: async (_provider: AIProvider): Promise<void> => undefined,
  },
  adapter: {
    push: async (_provider: AIProvider, _cfg: unknown): Promise<void> => undefined,
    reportBroken: async (provider: AIProvider): Promise<string> =>
      `Web UI Preview diagnostic report for ${provider} (${new Date().toISOString()})`,
    openIssue: async (_provider: AIProvider, _body: string): Promise<void> => undefined,
    onNotice: async (handler: (notice: AdapterNotice) => void): Promise<() => void> => {
      adapterNoticeListeners.add(handler);
      return () => {
        adapterNoticeListeners.delete(handler);
      };
    },
  },
  connections: {
    get: async (): Promise<ProviderState[]> => [...providerStates.values()],
    onUpdate: async (handler: (state: ProviderState) => void): Promise<() => void> => {
      connectionListeners.add(handler);
      return () => {
        connectionListeners.delete(handler);
      };
    },
  },
  layout: {
    setBounds: async (_provider: AIProvider, _rect: DOMRectReadOnly): Promise<void> => undefined,
  },
  bridge: {
    subscribeTitle: async (handler: (message: BridgeMessage) => void): Promise<() => void> => {
      titleListeners.add(handler);
      return () => {
        titleListeners.delete(handler);
      };
    },
    subscribe: async (handler: (message: BridgeMessage) => void): Promise<() => void> =>
      Promise.resolve(onBridgeMessage(handler)),
    onMessage: async (handler: (message: BridgeMessage) => void): Promise<() => void> =>
      onBridgeMessage(handler),
  },
  dev: {
    log: async (_message: string): Promise<void> => undefined,
  },
  settings: {
    get: async (): Promise<unknown> => readLocalJson<unknown>(STORAGE_KEYS.settings, null),
    set: async (settings: unknown): Promise<void> => {
      writeLocalJson(STORAGE_KEYS.settings, settings);
    },
  },
  snapshot: {
    save: async (snapshotId: string, snapshotJson: string): Promise<void> => {
      const id = safeSnapshotId(snapshotId);
      const map = readSnapshotMap();
      let graphId: string | undefined;
      let createdAt: string | undefined;
      let completedAt: string | undefined;
      try {
        const parsed = JSON.parse(snapshotJson) as Record<string, unknown>;
        if (typeof parsed.graphId === 'string') graphId = parsed.graphId;
        if (typeof parsed.createdAt === 'string') createdAt = parsed.createdAt;
        if (typeof parsed.completedAt === 'string') completedAt = parsed.completedAt;
      } catch {
        // Keep metadata minimal if snapshot JSON is partial.
      }
      map[id] = {
        info: { id, graphId, createdAt, completedAt },
        json: snapshotJson,
      };
      writeLocalJson(STORAGE_KEYS.snapshots, map);
    },
    list: async (): Promise<StoredSnapshotInfo[]> =>
      Object.values(readSnapshotMap()).map((entry) => entry.info),
    load: async (snapshotId: string): Promise<string | null> => {
      const id = safeSnapshotId(snapshotId);
      const map = readSnapshotMap();
      return map[id]?.json ?? null;
    },
    delete: async (snapshotId: string): Promise<void> => {
      const id = safeSnapshotId(snapshotId);
      const map = readSnapshotMap();
      delete map[id];
      writeLocalJson(STORAGE_KEYS.snapshots, map);
    },
  },
  sessionCheckpoint: {
    save: async (json: string): Promise<void> => {
      try {
        globalThis.localStorage?.setItem(STORAGE_KEYS.checkpoint, json);
      } catch {
        // Ignore storage errors.
      }
    },
    load: async (): Promise<string | null> => {
      try {
        return globalThis.localStorage?.getItem(STORAGE_KEYS.checkpoint) ?? null;
      } catch {
        return null;
      }
    },
    clear: async (): Promise<void> => {
      try {
        globalThis.localStorage?.removeItem(STORAGE_KEYS.checkpoint);
      } catch {
        // Ignore storage errors.
      }
    },
  },
  share: {
    exportMarkdown: async (suggestedName: string, content: string): Promise<string | null> => {
      try {
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = suggestedName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        return suggestedName;
      } catch {
        return null;
      }
    },
  },
};
