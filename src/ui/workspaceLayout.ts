export type RightToolId = 'providers' | 'inspector';
export type BottomToolId = 'trace' | 'diagnostics' | 'echo';
export type UiPaletteId = 'ocean' | 'emerald' | 'amber' | 'violet';

export interface UiPaletteOption {
  id: UiPaletteId;
  labelVi: string;
  labelEn: string;
  lightSwatch: string;
  darkSwatch: string;
  lightBg: string;
  darkBg: string;
}

export const UI_PALETTES: readonly UiPaletteOption[] = [
  { id: 'emerald', labelVi: 'Xô thơm ấm', labelEn: 'Warm Sage', lightSwatch: '#1f8262', darkSwatch: '#25a67d', lightBg: '#f3f2ec', darkBg: '#111619' },
  { id: 'ocean', labelVi: 'Xanh biển', labelEn: 'Cobalt', lightSwatch: '#2563eb', darkSwatch: '#60a5fa', lightBg: '#f3f5f8', darkBg: '#111621' },
  { id: 'amber', labelVi: 'Hổ phách', labelEn: 'Amber', lightSwatch: '#b45309', darkSwatch: '#f59e0b', lightBg: '#f7f3ec', darkBg: '#1a1510' },
  { id: 'violet', labelVi: 'Thạch anh', labelEn: 'Indigo', lightSwatch: '#6d28d9', darkSwatch: '#a78bfa', lightBg: '#f4f3f8', darkBg: '#141120' },
];

export interface WorkspaceLayoutState {
  panelsSwapped: boolean;
  centerSplitRatio: number;
  chatPaneHeight: number;
  focusStageHeight: number | null;
  leftSidebarOpen: boolean;
  leftSidebarWidth: number;
  rightTool: RightToolId | null;
  rightPinned: boolean;
  bottomTool: BottomToolId | null;
  bottomHeight: number;
  uiPalette: UiPaletteId;
}

const WORKSPACE_LAYOUT_STORAGE_KEY = 'mac_four_edge_workbench_layout_v3';
const MIN_SPLIT_RATIO = 0.28;
const MAX_SPLIT_RATIO = 0.78;
const MIN_STAGE_HEIGHT = 180;
const MAX_STAGE_HEIGHT = 1100;
const MIN_BOTTOM_HEIGHT = 150;
const MAX_BOTTOM_HEIGHT = 420;
const MIN_CHAT_PANE_HEIGHT = 420;
const MAX_CHAT_PANE_HEIGHT = 1200;
export const MIN_LEFT_SIDEBAR_WIDTH = 180;
export const MAX_LEFT_SIDEBAR_WIDTH = 480;

export const DEFAULT_WORKSPACE_LAYOUT: WorkspaceLayoutState = {
  panelsSwapped: false,
  centerSplitRatio: 0.5,
  chatPaneHeight: 590,
  focusStageHeight: null,
  leftSidebarOpen: true,
  leftSidebarWidth: 236,
  rightTool: null,
  rightPinned: true,
  bottomTool: null,
  bottomHeight: 220,
  uiPalette: 'emerald',
};

function clampSplitRatio(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_WORKSPACE_LAYOUT.centerSplitRatio;
  }
  return Math.max(MIN_SPLIT_RATIO, Math.min(MAX_SPLIT_RATIO, value));
}

function clampFocusStageHeight(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.max(MIN_STAGE_HEIGHT, Math.min(MAX_STAGE_HEIGHT, Math.round(value)));
}

function clampBottomHeight(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_WORKSPACE_LAYOUT.bottomHeight;
  }
  return Math.max(MIN_BOTTOM_HEIGHT, Math.min(MAX_BOTTOM_HEIGHT, Math.round(value)));
}

function clampChatPaneHeight(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_WORKSPACE_LAYOUT.chatPaneHeight;
  }
  return Math.max(MIN_CHAT_PANE_HEIGHT, Math.min(MAX_CHAT_PANE_HEIGHT, Math.round(value)));
}

export function clampLeftSidebarWidth(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_WORKSPACE_LAYOUT.leftSidebarWidth;
  }
  return Math.max(MIN_LEFT_SIDEBAR_WIDTH, Math.min(MAX_LEFT_SIDEBAR_WIDTH, Math.round(value)));
}

function validRightTool(value: unknown): RightToolId | null {
  return value === 'providers' || value === 'inspector' ? value : null;
}

function validBottomTool(value: unknown): BottomToolId | null {
  if (value === 'trace' || value === 'diagnostics') return value;
  if (value === 'echo' && import.meta.env.DEV) return value;
  return null;
}

function validUiPalette(value: unknown): UiPaletteId {
  return value === 'ocean' || value === 'emerald' || value === 'amber' || value === 'violet'
    ? value
    : DEFAULT_WORKSPACE_LAYOUT.uiPalette;
}

export function loadWorkspaceLayout(): WorkspaceLayoutState {
  try {
    const raw = globalThis.localStorage?.getItem(WORKSPACE_LAYOUT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_WORKSPACE_LAYOUT };
    const parsed = JSON.parse(raw) as Partial<WorkspaceLayoutState>;
    return {
      panelsSwapped: parsed.panelsSwapped === true,
      centerSplitRatio: clampSplitRatio(parsed.centerSplitRatio),
      chatPaneHeight: clampChatPaneHeight(parsed.chatPaneHeight),
      focusStageHeight: clampFocusStageHeight(parsed.focusStageHeight),
      leftSidebarOpen: parsed.leftSidebarOpen !== false,
      leftSidebarWidth: clampLeftSidebarWidth(parsed.leftSidebarWidth),
      rightTool: validRightTool(parsed.rightTool),
      rightPinned: parsed.rightPinned !== false,
      bottomTool: validBottomTool(parsed.bottomTool),
      bottomHeight: clampBottomHeight(parsed.bottomHeight),
      uiPalette: validUiPalette(parsed.uiPalette),
    };
  } catch {
    return { ...DEFAULT_WORKSPACE_LAYOUT };
  }
}

export function saveWorkspaceLayout(layout: WorkspaceLayoutState): void {
  try {
    globalThis.localStorage?.setItem(
      WORKSPACE_LAYOUT_STORAGE_KEY,
      JSON.stringify({
        panelsSwapped: Boolean(layout.panelsSwapped),
        centerSplitRatio: clampSplitRatio(layout.centerSplitRatio),
        chatPaneHeight: clampChatPaneHeight(layout.chatPaneHeight),
        focusStageHeight: clampFocusStageHeight(layout.focusStageHeight),
        leftSidebarOpen: Boolean(layout.leftSidebarOpen),
        leftSidebarWidth: clampLeftSidebarWidth(layout.leftSidebarWidth),
        rightTool: validRightTool(layout.rightTool),
        rightPinned: Boolean(layout.rightPinned),
        bottomTool: validBottomTool(layout.bottomTool),
        bottomHeight: clampBottomHeight(layout.bottomHeight),
        uiPalette: validUiPalette(layout.uiPalette),
      }),
    );
  } catch {
    // Ignore storage restriction errors in web preview.
  }
}
