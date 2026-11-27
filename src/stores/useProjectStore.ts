import { create } from 'zustand';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
} from '../lib/templates/catalog';
import { applyTemplateToProject } from '../lib/templates/switching';
import { getFrameThemeById } from '../lib/frames/frameThemes';
import {
  deleteLocalProject,
  duplicateProjectAssets,
  generateSafeId,
  getLocalProject,
  listLocalProjects,
  saveLocalProject,
} from '../services/indexeddb/db';
import {
  deleteCloudProject,
  listCloudProjects,
  syncProjectToCloud,
} from '../services/firebase/cloudService';
import { auth } from '../services/firebase/firebase';
import type {
  BackgroundConfig,
  CanvasElement,
  FrameStyling,
  PhotoCrop,
  PhotoFilters,
  ProjectDocument,
  ProjectPhoto,
  ShapeCanvasElement,
  StickerCanvasElement,
  SyncStatus,
  TemplateDefinition,
  TextCanvasElement,
} from '../types/project';

export type NewCanvasElement =
  | Omit<StickerCanvasElement, 'id' | 'zIndex'>
  | Omit<ShapeCanvasElement, 'id' | 'zIndex'>
  | Omit<TextCanvasElement, 'id' | 'zIndex'>;

const MAX_HISTORY = 50;

export function createEmptyProject(
  templateId = DEFAULT_TEMPLATE_ID,
  name = 'My Photobooth',
  overlayThemeId?: string
): ProjectDocument {
  const tpl = getTemplateById(templateId);
  const now = new Date().toISOString();
  const theme = overlayThemeId && overlayThemeId !== 'none' ? getFrameThemeById(overlayThemeId) : null;
  return {
    schemaVersion: 1,
    id: generateSafeId('proj'),
    ownerId: auth.currentUser?.uid,
    name,
    templateId: tpl.id,
    frameCount: tpl.frameCount,
    canvas: { ...tpl.canvas },
    background: theme ? { ...theme.recommendedBackground } : { ...tpl.defaultBackground },
    frameStyle: theme
      ? { ...tpl.styling, ...theme.recommendedFrameStyle }
      : { ...tpl.styling },
    photos: [],
    elements: [],
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}

interface ProjectStoreState {
  project: ProjectDocument | null;
  projectsList: ProjectDocument[];
  isLoadingProjects: boolean;
  syncStatus: SyncStatus;
  lastSyncedVersion?: number;
  lastSavedAt: string | null;
  conflictCloudProject: ProjectDocument | null;
  syncError: string | null;

  // Undo / Redo history checkpoints
  past: ProjectDocument[];
  future: ProjectDocument[];

  // Actions
  loadProjectsList: () => Promise<void>;
  createProject: (templateId?: string, name?: string, overlayThemeId?: string) => Promise<ProjectDocument>;
  openProject: (projectId: string) => Promise<ProjectDocument | null>;
  renameProject: (projectId: string, name: string) => Promise<void>;
  duplicateProject: (projectId: string) => Promise<ProjectDocument | null>;
  deleteProject: (projectId: string) => Promise<void>;

  // Document mutations (all recorded in history & autosaved)
  commitChange: (updater: (draft: ProjectDocument) => ProjectDocument, recordHistory?: boolean) => void;
  setProjectName: (name: string) => void;
  setBackground: (partial: Partial<BackgroundConfig>, recordHistory?: boolean) => void;
  setFrameStyle: (partial: Partial<FrameStyling>, recordHistory?: boolean) => void;
  applyFrameTheme: (themeId: string) => void;
  switchTemplate: (template: TemplateDefinition, keepPhotoIds?: string[], useDefaultBg?: boolean) => void;

  // Photo slot management
  assignPhotoToSlot: (slotId: string, assetId: string) => void;
  removePhotoFromSlot: (slotId: string) => void;
  clearAllPhotos: () => void;
  swapPhotoSlots: (slotIdA: string, slotIdB: string) => void;
  updatePhotoCrop: (slotId: string, crop: Partial<PhotoCrop>, recordHistory?: boolean) => void;
  updatePhotoFilters: (slotId: string, filters: Partial<PhotoFilters>, recordHistory?: boolean) => void;
  updatePhotoOpacity: (slotId: string, opacity: number, recordHistory?: boolean) => void;

  // Element & Layer management
  addElement: (element: NewCanvasElement) => CanvasElement | null;
  updateElement: (elementId: string, patch: Partial<CanvasElement>, recordHistory?: boolean) => void;
  deleteElement: (elementId: string) => void;
  duplicateElement: (elementId: string) => CanvasElement | null;
  reorderElement: (elementId: string, direction: 'up' | 'down' | 'top' | 'bottom') => void;
  toggleElementVisibility: (elementId: string) => void;
  toggleElementLock: (elementId: string) => void;

  // History
  pushCheckpoint: () => void;
  undo: () => void;
  redo: () => void;

  // Sync
  syncNow: (forceOverwrite?: boolean) => Promise<void>;
  resolveConflictKeepCloud: () => Promise<void>;
  resolveConflictKeepLocalCopy: () => Promise<void>;
  resolveConflictOverwriteCloud: () => Promise<void>;
}

let cloudSyncTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleAutosave(getState: () => ProjectStoreState, setState: (s: Partial<ProjectStoreState>) => void) {
  const current = getState().project;
  if (!current) return;

  // 1. Persist locally first (immediate IndexedDB write)
  void saveLocalProject(current, getState().lastSyncedVersion).then(() => {
    setState({ lastSavedAt: new Date().toISOString() });
  });

  // 2. Debounce cloud sync by ~1.8s when authenticated & online
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  if (!auth.currentUser) {
    setState({ syncStatus: 'local-only' });
    return;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    setState({ syncStatus: 'offline' });
    return;
  }

  setState({ syncStatus: 'saving' });
  cloudSyncTimer = setTimeout(() => {
    void getState().syncNow(false);
  }, 1800);
}

export const useProjectStore = create<ProjectStoreState>((set, get) => ({
  project: null,
  projectsList: [],
  isLoadingProjects: false,
  syncStatus: 'local-only',
  lastSyncedVersion: undefined,
  lastSavedAt: null,
  conflictCloudProject: null,
  syncError: null,
  past: [],
  future: [],

  loadProjectsList: async () => {
    set({ isLoadingProjects: true });
    try {
      const localList = await listLocalProjects();
      const merged = new Map<string, ProjectDocument>();
      for (const p of localList) {
        merged.set(p.id, p);
      }

      if (auth.currentUser && (typeof navigator === 'undefined' || navigator.onLine)) {
        try {
          const cloudList = await listCloudProjects();
          for (const cp of cloudList) {
            const localMatch = merged.get(cp.id);
            if (!localMatch || cp.updatedAt > localMatch.updatedAt) {
              merged.set(cp.id, cp);
              await saveLocalProject(cp, cp.version);
            }
          }
        } catch (err) {
          console.warn('Cloud projects fetch skipped:', err);
        }
      }

      const sorted = Array.from(merged.values()).sort((a, b) =>
        b.updatedAt > a.updatedAt ? 1 : -1
      );
      set({ projectsList: sorted, isLoadingProjects: false });
    } catch {
      set({ isLoadingProjects: false });
    }
  },

  createProject: async (templateId = DEFAULT_TEMPLATE_ID, name = 'My Photobooth', overlayThemeId?: string) => {
    const project = createEmptyProject(templateId, name, overlayThemeId);
    await saveLocalProject(project, undefined);
    set({
      project,
      past: [],
      future: [],
      lastSyncedVersion: undefined,
      conflictCloudProject: null,
      syncStatus: auth.currentUser ? 'saving' : 'local-only',
      lastSavedAt: project.updatedAt,
    });
    scheduleAutosave(get, set);
    void get().loadProjectsList();
    return project;
  },

  openProject: async (projectId: string) => {
    const current = get().project;
    const local = await getLocalProject(projectId);
    if (current && current.id === projectId && (!local || current.version >= local.version)) {
      return current;
    }
    if (local) {
      set({
        project: local,
        past: [],
        future: [],
        lastSyncedVersion: local.lastSyncedVersion,
        conflictCloudProject: null,
        syncStatus: auth.currentUser ? 'synced' : 'local-only',
        lastSavedAt: local.updatedAt,
      });
      return local;
    }

    if (auth.currentUser) {
      const cloudList = await listCloudProjects();
      const found = cloudList.find((p) => p.id === projectId);
      if (found) {
        await saveLocalProject(found, found.version);
        set({
          project: found,
          past: [],
          future: [],
          lastSyncedVersion: found.version,
          conflictCloudProject: null,
          syncStatus: 'synced',
          lastSavedAt: found.updatedAt,
        });
        return found;
      }
    }
    return null;
  },

  renameProject: async (projectId: string, name: string) => {
    const trimmed = name.trim().slice(0, 120) || 'Untitled Photobooth';
    const current = get().project;
    if (current && current.id === projectId) {
      get().setProjectName(trimmed);
    } else {
      const existing = await getLocalProject(projectId);
      if (existing) {
        const updated: ProjectDocument = {
          ...existing,
          name: trimmed,
          version: existing.version + 1,
          updatedAt: new Date().toISOString(),
        };
        await saveLocalProject(updated, existing.lastSyncedVersion);
        if (auth.currentUser) {
          void syncProjectToCloud(updated, existing.lastSyncedVersion).catch(() => {});
        }
      }
    }
    await get().loadProjectsList();
  },

  duplicateProject: async (projectId: string) => {
    const source = await getLocalProject(projectId);
    if (!source) return null;

    const newId = generateSafeId('proj');
    const idMap = await duplicateProjectAssets(source.id, newId);
    const now = new Date().toISOString();

    const copy: ProjectDocument = {
      ...structuredClone(source),
      id: newId,
      ownerId: auth.currentUser?.uid,
      name: `${source.name} (Copy)`.slice(0, 120),
      photos: source.photos.map((p) => ({
        ...p,
        id: generateSafeId('photo'),
        assetId: idMap.get(p.assetId) ?? p.assetId,
      })),
      background: {
        ...source.background,
        imageAssetId: source.background.imageAssetId
          ? idMap.get(source.background.imageAssetId) ?? source.background.imageAssetId
          : undefined,
      },
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    await saveLocalProject(copy, undefined);
    if (auth.currentUser) {
      void syncProjectToCloud(copy, undefined).catch(() => {});
    }
    await get().loadProjectsList();
    return copy;
  },

  deleteProject: async (projectId: string) => {
    await deleteLocalProject(projectId);
    if (auth.currentUser) {
      try {
        await deleteCloudProject(projectId);
      } catch (err) {
        console.warn('Cloud delete warning:', err);
      }
    }
    if (get().project?.id === projectId) {
      set({ project: null, past: [], future: [] });
    }
    await get().loadProjectsList();
  },

  pushCheckpoint: () => {
    const current = get().project;
    if (!current) return;
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), structuredClone(current)],
      future: [],
    }));
  },

  commitChange: (updater, recordHistory = true) => {
    const current = get().project;
    if (!current) return;

    const prevSnapshot = recordHistory ? structuredClone(current) : null;
    const nextDoc = updater(structuredClone(current));
    nextDoc.version = current.version + 1;
    nextDoc.updatedAt = new Date().toISOString();

    set((state) => ({
      project: nextDoc,
      past: prevSnapshot
        ? [...state.past.slice(-(MAX_HISTORY - 1)), prevSnapshot]
        : state.past,
      future: recordHistory ? [] : state.future,
    }));

    scheduleAutosave(get, set);
  },

  setProjectName: (name) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        name: name.slice(0, 120),
      }),
      true
    );
  },

  setBackground: (partial, recordHistory = true) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        background: { ...draft.background, ...partial },
      }),
      recordHistory
    );
  },

  setFrameStyle: (partial, recordHistory = true) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        frameStyle: { ...draft.frameStyle, ...partial },
      }),
      recordHistory
    );
  },

  applyFrameTheme: (themeId) => {
    const theme = getFrameThemeById(themeId);
    get().commitChange((draft) => {
      if (theme.id === 'none') {
        return {
          ...draft,
          frameStyle: {
            ...draft.frameStyle,
            overlayThemeId: 'none',
          },
        };
      }
      return {
        ...draft,
        background: { ...theme.recommendedBackground },
        frameStyle: {
          ...draft.frameStyle,
          ...theme.recommendedFrameStyle,
        },
      };
    }, true);
  },

  switchTemplate: (template, keepPhotoIds, useDefaultBg = false) => {
    get().commitChange(
      (draft) => applyTemplateToProject(draft, template, keepPhotoIds, useDefaultBg),
      true
    );
  },

  assignPhotoToSlot: (slotId, assetId) => {
    get().commitChange((draft) => {
      const existingIdx = draft.photos.findIndex((p) => p.slotId === slotId);
      const newPhoto: ProjectPhoto = {
        id: existingIdx >= 0 ? draft.photos[existingIdx].id : generateSafeId('photo'),
        slotId,
        assetId,
        crop: { x: 0, y: 0, scale: 1, rotation: 0 },
        filters: {
          preset: 'none',
          brightness: 0,
          contrast: 0,
          saturation: 0,
          warmth: 0,
        },
        opacity: 1,
      };

      const nextPhotos = [...draft.photos];
      if (existingIdx >= 0) {
        nextPhotos[existingIdx] = newPhoto;
      } else {
        nextPhotos.push(newPhoto);
      }

      return { ...draft, photos: nextPhotos };
    }, true);
  },

  removePhotoFromSlot: (slotId) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.filter((p) => p.slotId !== slotId),
      }),
      true
    );
  },

  clearAllPhotos: () => {
    const current = get().project;
    if (!current || current.photos.length === 0) return;
    get().commitChange(
      (draft) => ({
        ...draft,
        photos: [],
      }),
      true
    );
  },

  swapPhotoSlots: (slotIdA, slotIdB) => {
    if (slotIdA === slotIdB) return;
    get().commitChange((draft) => {
      const nextPhotos = draft.photos.map((p) => {
        if (p.slotId === slotIdA) return { ...p, slotId: slotIdB };
        if (p.slotId === slotIdB) return { ...p, slotId: slotIdA };
        return p;
      });
      return { ...draft, photos: nextPhotos };
    }, true);
  },

  updatePhotoCrop: (slotId, crop, recordHistory = false) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.map((p) =>
          p.slotId === slotId ? { ...p, crop: { ...p.crop, ...crop } } : p
        ),
      }),
      recordHistory
    );
  },

  updatePhotoFilters: (slotId, filters, recordHistory = false) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.map((p) =>
          p.slotId === slotId ? { ...p, filters: { ...p.filters, ...filters } } : p
        ),
      }),
      recordHistory
    );
  },

  updatePhotoOpacity: (slotId, opacity, recordHistory = false) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.map((p) =>
          p.slotId === slotId ? { ...p, opacity } : p
        ),
      }),
      recordHistory
    );
  },

  addElement: (elementInput) => {
    const current = get().project;
    if (!current || current.elements.length >= 100) return null;

    const maxZ = current.elements.reduce((acc, el) => Math.max(acc, el.zIndex), 0);
    const created = {
      ...elementInput,
      id: generateSafeId('el'),
      zIndex: maxZ + 1,
    } as CanvasElement;

    get().commitChange(
      (draft) => ({
        ...draft,
        elements: [...draft.elements, created],
      }),
      true
    );
    return created;
  },

  updateElement: (elementId, patch, recordHistory = false) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        elements: draft.elements.map((el) =>
          el.id === elementId ? ({ ...el, ...patch } as CanvasElement) : el
        ),
      }),
      recordHistory
    );
  },

  deleteElement: (elementId) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        elements: draft.elements.filter((el) => el.id !== elementId),
      }),
      true
    );
  },

  duplicateElement: (elementId) => {
    const current = get().project;
    if (!current || current.elements.length >= 100) return null;
    const source = current.elements.find((e) => e.id === elementId);
    if (!source) return null;

    const maxZ = current.elements.reduce((acc, el) => Math.max(acc, el.zIndex), 0);
    const copy: CanvasElement = {
      ...structuredClone(source),
      id: generateSafeId('el'),
      name: `${source.name} Copy`.slice(0, 80),
      x: source.x + 36,
      y: source.y + 36,
      zIndex: maxZ + 1,
      locked: false,
    };

    get().commitChange(
      (draft) => ({
        ...draft,
        elements: [...draft.elements, copy],
      }),
      true
    );
    return copy;
  },

  reorderElement: (elementId, direction) => {
    get().commitChange((draft) => {
      const sorted = [...draft.elements].sort((a, b) => a.zIndex - b.zIndex);
      const idx = sorted.findIndex((e) => e.id === elementId);
      if (idx < 0) return draft;

      const [item] = sorted.splice(idx, 1);
      if (direction === 'up') {
        sorted.splice(Math.min(sorted.length, idx + 1), 0, item);
      } else if (direction === 'down') {
        sorted.splice(Math.max(0, idx - 1), 0, item);
      } else if (direction === 'top') {
        sorted.push(item);
      } else {
        sorted.unshift(item);
      }

      const reindexed = sorted.map((el, i) => ({ ...el, zIndex: i + 1 }));
      return { ...draft, elements: reindexed };
    }, true);
  },

  toggleElementVisibility: (elementId) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        elements: draft.elements.map((el) =>
          el.id === elementId ? { ...el, visible: !el.visible } : el
        ),
      }),
      true
    );
  },

  toggleElementLock: (elementId) => {
    get().commitChange(
      (draft) => ({
        ...draft,
        elements: draft.elements.map((el) =>
          el.id === elementId ? { ...el, locked: !el.locked } : el
        ),
      }),
      true
    );
  },

  undo: () => {
    const { past, project, future } = get();
    if (!project || past.length === 0) return;

    const previous = past[past.length - 1];
    set({
      project: previous,
      past: past.slice(0, -1),
      future: [structuredClone(project), ...future.slice(0, MAX_HISTORY - 1)],
    });
    scheduleAutosave(get, set);
  },

  redo: () => {
    const { past, project, future } = get();
    if (!project || future.length === 0) return;

    const next = future[0];
    set({
      project: next,
      past: [...past.slice(-(MAX_HISTORY - 1)), structuredClone(project)],
      future: future.slice(1),
    });
    scheduleAutosave(get, set);
  },

  syncNow: async (forceOverwrite = false) => {
    const current = get().project;
    if (!current) return;

    if (!auth.currentUser) {
      set({ syncStatus: 'local-only' });
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      set({ syncStatus: 'offline' });
      return;
    }

    set({ syncStatus: 'saving', syncError: null });
    try {
      const result = await syncProjectToCloud(
        current,
        get().lastSyncedVersion,
        forceOverwrite
      );
      if (result.status === 'conflict' && result.cloudProject) {
        set({
          syncStatus: 'conflict',
          conflictCloudProject: result.cloudProject,
        });
        return;
      }

      const syncedVersion = result.newVersion ?? current.version;
      const updated = { ...current, ownerId: auth.currentUser.uid, version: syncedVersion };
      await saveLocalProject(updated, syncedVersion);
      set({
        project: updated,
        lastSyncedVersion: syncedVersion,
        syncStatus: 'synced',
        conflictCloudProject: null,
        lastSavedAt: new Date().toISOString(),
      });
    } catch (err) {
      set({
        syncStatus: 'error',
        syncError: err instanceof Error ? err.message : 'Cloud sync failed.',
      });
    }
  },

  resolveConflictKeepCloud: async () => {
    const cloud = get().conflictCloudProject;
    if (!cloud) return;
    await saveLocalProject(cloud, cloud.version);
    set({
      project: cloud,
      lastSyncedVersion: cloud.version,
      conflictCloudProject: null,
      syncStatus: 'synced',
      past: [],
      future: [],
    });
  },

  resolveConflictKeepLocalCopy: async () => {
    const local = get().project;
    const cloud = get().conflictCloudProject;
    if (!local || !cloud) return;

    const copyId = generateSafeId('proj');
    const idMap = await duplicateProjectAssets(local.id, copyId);
    const localCopy: ProjectDocument = {
      ...structuredClone(local),
      id: copyId,
      name: `${local.name} (Local Copy)`.slice(0, 120),
      photos: local.photos.map((p) => ({
        ...p,
        assetId: idMap.get(p.assetId) ?? p.assetId,
      })),
      version: 1,
      updatedAt: new Date().toISOString(),
    };
    await saveLocalProject(localCopy, undefined);
    await saveLocalProject(cloud, cloud.version);

    set({
      project: localCopy,
      lastSyncedVersion: undefined,
      conflictCloudProject: null,
      syncStatus: 'saving',
    });
    await get().syncNow(true);
    await get().loadProjectsList();
  },

  resolveConflictOverwriteCloud: async () => {
    await get().syncNow(true);
  },
}));
