import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ProjectDocument } from '../../types/project';

export interface StoredAsset {
  id: string;
  projectId: string;
  blob: Blob;
  thumbnailBlob?: Blob;
  motionFrames?: Blob[];
  motionDurationMs?: number;
  mimeType: string;
  width: number;
  height: number;
  size: number;
  createdAt: string;
}

export interface GuestSessionRecord {
  key: 'current';
  guestId: string;
  displayName: string;
  createdAt: string;
}

interface PhotoboothDBSchema extends DBSchema {
  projects: {
    key: string;
    value: ProjectDocument & { lastSyncedVersion?: number };
    indexes: { 'by-updated': string };
  };
  assets: {
    key: string;
    value: StoredAsset;
    indexes: { 'by-project': string };
  };
  guest: {
    key: 'current';
    value: GuestSessionRecord;
  };
}

let dbPromise: Promise<IDBPDatabase<PhotoboothDBSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<PhotoboothDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<PhotoboothDBSchema>('photobooth-studio-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
          projectStore.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('assets')) {
          const assetStore = db.createObjectStore('assets', { keyPath: 'id' });
          assetStore.createIndex('by-project', 'projectId');
        }
        if (!db.objectStoreNames.contains('guest')) {
          db.createObjectStore('guest', { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '')
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${randomPart}`.slice(0, 64);
}

export async function getOrCreateGuestSession(): Promise<GuestSessionRecord> {
  const db = await getDb();
  const existing = await db.get('guest', 'current');
  if (existing) return existing;

  const created: GuestSessionRecord = {
    key: 'current',
    guestId: generateSafeId('guest'),
    displayName: 'Guest Creator',
    createdAt: new Date().toISOString(),
  };
  await db.put('guest', created);
  return created;
}

export async function saveLocalProject(
  project: ProjectDocument,
  lastSyncedVersion?: number
): Promise<void> {
  const db = await getDb();
  const prev = await db.get('projects', project.id);
  await db.put('projects', {
    ...project,
    lastSyncedVersion: lastSyncedVersion ?? prev?.lastSyncedVersion,
  });
}

export async function getLocalProject(
  projectId: string
): Promise<(ProjectDocument & { lastSyncedVersion?: number }) | undefined> {
  const db = await getDb();
  return db.get('projects', projectId);
}

export async function listLocalProjects(): Promise<Array<ProjectDocument & { lastSyncedVersion?: number }>> {
  const db = await getDb();
  const all = await db.getAll('projects');
  return all.sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1));
}

export async function deleteLocalProject(projectId: string): Promise<void> {
  const db = await getDb();
  const assets = await db.getAllFromIndex('assets', 'by-project', projectId);
  const tx = db.transaction(['projects', 'assets'], 'readwrite');
  await tx.objectStore('projects').delete(projectId);
  for (const asset of assets) {
    assetUrlManager.revoke(asset.id);
    await tx.objectStore('assets').delete(asset.id);
  }
  await tx.done;
}

async function createThumbnailBlob(blob: Blob, maxDimension = 420): Promise<{
  thumb: Blob;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || 800;
      const height = img.naturalHeight || 800;
      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const tw = Math.max(1, Math.round(width * scale));
      const th = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, tw, th);
        canvas.toBlob(
          (thumb) => {
            URL.revokeObjectURL(url);
            resolve({ thumb: thumb || blob, width, height });
          },
          'image/jpeg',
          0.78
        );
      } else {
        URL.revokeObjectURL(url);
        resolve({ thumb: blob, width, height });
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function saveLocalAsset(
  projectId: string,
  blob: Blob,
  customId?: string,
  motion?: { frames: Blob[]; durationMs: number }
): Promise<StoredAsset> {
  const db = await getDb();
  const id = customId ?? generateSafeId('asset');
  let width = 1200;
  let height = 1600;
  let thumbnailBlob: Blob | undefined;

  try {
    const meta = await createThumbnailBlob(blob);
    width = meta.width;
    height = meta.height;
    thumbnailBlob = meta.thumb;
  } catch {
    thumbnailBlob = blob;
  }

  const record: StoredAsset = {
    id,
    projectId,
    blob,
    thumbnailBlob,
    motionFrames: motion && motion.frames.length > 0 ? motion.frames : undefined,
    motionDurationMs: motion && motion.frames.length > 0 ? motion.durationMs : undefined,
    mimeType: blob.type || 'image/jpeg',
    width,
    height,
    size: blob.size,
    createdAt: new Date().toISOString(),
  };

  await db.put('assets', record);
  return record;
}

export async function saveAssetFromUrl(projectId: string, imageUrl: string): Promise<StoredAsset> {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Could not load sample image: ${imageUrl}`);
  }
  let blob = await response.blob();

  // If loading studio_sample_4 (which contains a 3-panel strip), extract the crisp top portrait frame
  if (imageUrl.includes('studio_sample_4')) {
    try {
      const url = URL.createObjectURL(blob);
      const cropped = await new Promise<Blob>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const panelH = Math.round(img.naturalHeight * 0.325);
          const cropW = Math.round(panelH * 1.05);
          const sx = Math.max(0, Math.round((img.naturalWidth - cropW) / 2));
          const canvas = document.createElement('canvas');
          canvas.width = cropW;
          canvas.height = panelH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            resolve(blob);
            return;
          }
          ctx.drawImage(img, sx, 0, cropW, panelH, 0, 0, cropW, panelH);
          canvas.toBlob(
            (b) => {
              URL.revokeObjectURL(url);
              resolve(b || blob);
            },
            'image/jpeg',
            0.92
          );
        };
        img.onerror = (err) => {
          URL.revokeObjectURL(url);
          reject(err);
        };
        img.src = url;
      });
      blob = cropped;
    } catch {
      // Fall back to original blob
    }
  }

  return saveLocalAsset(projectId, blob);
}

export async function getLocalAsset(assetId: string): Promise<StoredAsset | undefined> {
  const db = await getDb();
  return db.get('assets', assetId);
}

export async function duplicateProjectAssets(
  sourceProjectId: string,
  targetProjectId: string
): Promise<Map<string, string>> {
  const db = await getDb();
  const sourceAssets = await db.getAllFromIndex('assets', 'by-project', sourceProjectId);
  const idMap = new Map<string, string>();
  for (const asset of sourceAssets) {
    const newId = generateSafeId('asset');
    idMap.set(asset.id, newId);
    await db.put('assets', {
      ...asset,
      id: newId,
      projectId: targetProjectId,
      createdAt: new Date().toISOString(),
    });
  }
  return idMap;
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDb();
  assetUrlManager.revokeAll();
  const tx = db.transaction(['projects', 'assets'], 'readwrite');
  await tx.objectStore('projects').clear();
  await tx.objectStore('assets').clear();
  await tx.done;
}

/**
 * Manages Object URLs for original & thumbnail blobs so browser memory
 * stays clean and URLs are properly revoked when no longer required.
 */
class AssetUrlManager {
  private originalUrls = new Map<string, string>();
  private thumbUrls = new Map<string, string>();
  private motionCache = new Map<string, { urls: string[]; durationMs: number }>();

  async getUrl(assetId: string, preferThumbnail = false): Promise<string | null> {
    const cache = preferThumbnail ? this.thumbUrls : this.originalUrls;
    const cached = cache.get(assetId);
    if (cached) return cached;

    const record = await getLocalAsset(assetId);
    if (!record) return null;

    const blob = preferThumbnail && record.thumbnailBlob ? record.thumbnailBlob : record.blob;
    const url = URL.createObjectURL(blob);
    cache.set(assetId, url);
    return url;
  }

  async getMotionData(assetId: string): Promise<{ urls: string[]; durationMs: number }> {
    const cached = this.motionCache.get(assetId);
    if (cached) return cached;

    const record = await getLocalAsset(assetId);
    if (!record || !record.motionFrames || record.motionFrames.length === 0) {
      return { urls: [], durationMs: 0 };
    }

    const urls = record.motionFrames.map((frameBlob) => URL.createObjectURL(frameBlob));
    const data = {
      urls,
      durationMs: record.motionDurationMs ?? 3000,
    };
    this.motionCache.set(assetId, data);
    return data;
  }

  revoke(assetId: string): void {
    const orig = this.originalUrls.get(assetId);
    if (orig) {
      URL.revokeObjectURL(orig);
      this.originalUrls.delete(assetId);
    }
    const thumb = this.thumbUrls.get(assetId);
    if (thumb) {
      URL.revokeObjectURL(thumb);
      this.thumbUrls.delete(assetId);
    }
    const motion = this.motionCache.get(assetId);
    if (motion) {
      for (const u of motion.urls) URL.revokeObjectURL(u);
      this.motionCache.delete(assetId);
    }
  }

  revokeAll(): void {
    for (const url of this.originalUrls.values()) URL.revokeObjectURL(url);
    for (const url of this.thumbUrls.values()) URL.revokeObjectURL(url);
    for (const motion of this.motionCache.values()) {
      for (const u of motion.urls) URL.revokeObjectURL(u);
    }
    this.originalUrls.clear();
    this.thumbUrls.clear();
    this.motionCache.clear();
  }
}

export const assetUrlManager = new AssetUrlManager();
