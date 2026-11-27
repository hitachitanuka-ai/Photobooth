import { create } from 'zustand';
import type { TemplateDefinition } from '../types/project';

export type EditorToolTab =
  | 'stickers'
  | 'accessories'
  | 'text'
  | 'shapes'
  | 'layers';

export type EditorSelection =
  | { type: 'none' }
  | { type: 'photo'; slotId: string }
  | { type: 'element'; elementId: string }
  | { type: 'background' }
  | { type: 'frame' };

interface EditorStoreState {
  activeTool: EditorToolTab;
  selection: EditorSelection;
  zoom: number; // 0.3 to 2.0 (1 = fit)
  showGuides: boolean;
  mobileSheetOpen: boolean;
  pendingTemplateSwitch: TemplateDefinition | null;

  setActiveTool: (tool: EditorToolTab) => void;
  selectPhoto: (slotId: string) => void;
  selectElement: (elementId: string) => void;
  selectBackground: () => void;
  selectFrame: () => void;
  clearSelection: () => void;
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  toggleGuides: () => void;
  setMobileSheetOpen: (open: boolean) => void;
  setPendingTemplateSwitch: (tpl: TemplateDefinition | null) => void;
}

export const useEditorStore = create<EditorStoreState>((set) => ({
  activeTool: 'stickers',
  selection: { type: 'none' },
  zoom: 1,
  showGuides: true,
  mobileSheetOpen: false,
  pendingTemplateSwitch: null,

  setActiveTool: (tool) => set({ activeTool: tool, mobileSheetOpen: true }),
  selectPhoto: (slotId) => set({ selection: { type: 'photo', slotId } }),
  selectElement: (elementId) => set({ selection: { type: 'element', elementId } }),
  selectBackground: () => set({ selection: { type: 'background' } }),
  selectFrame: () => set({ selection: { type: 'frame' } }),
  clearSelection: () => set({ selection: { type: 'none' } }),
  setZoom: (zoom) => set({ zoom: Math.max(0.4, Math.min(2.2, Number(zoom.toFixed(2)))) }),
  zoomIn: () =>
    set((s) => ({ zoom: Math.min(2.2, Number((s.zoom + 0.15).toFixed(2))) })),
  zoomOut: () =>
    set((s) => ({ zoom: Math.max(0.4, Number((s.zoom - 0.15).toFixed(2))) })),
  resetZoom: () => set({ zoom: 1 }),
  toggleGuides: () => set((s) => ({ showGuides: !s.showGuides })),
  setMobileSheetOpen: (open) => set({ mobileSheetOpen: open }),
  setPendingTemplateSwitch: (tpl) => set({ pendingTemplateSwitch: tpl }),
}));
