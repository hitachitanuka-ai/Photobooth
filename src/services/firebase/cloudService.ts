import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type { ExportFormat, ProjectDocument } from '../../types/project';
import { generateSafeId } from '../indexeddb/db';

function toIsoString(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function syncUserProfile(): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;

  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName || user.email.split('@')[0] || 'Studio User').slice(0, 100);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email: user.email.slice(0, 200),
        accountType: 'connected',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        email: user.email.slice(0, 200),
        accountType: 'connected',
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export interface CloudSyncResult {
  status: 'synced' | 'conflict';
  newVersion?: number;
  cloudProject?: ProjectDocument;
}

function sanitizeProjectForFirestore(project: ProjectDocument, ownerId: string) {
  return {
    id: project.id.slice(0, 128),
    ownerId: ownerId.slice(0, 128),
    schemaVersion: project.schemaVersion,
    name: project.name.trim().slice(0, 120) || 'Untitled Photobooth',
    templateId: project.templateId.slice(0, 80),
    frameCount: project.frameCount,
    canvas: {
      width: Math.round(project.canvas.width),
      height: Math.round(project.canvas.height),
      orientation: project.canvas.orientation,
    },
    background: {
      type: project.background.type,
      color: project.background.color,
      ...(project.background.gradientColors ? { gradientColors: project.background.gradientColors } : {}),
      ...(project.background.gradientAngle !== undefined ? { gradientAngle: project.background.gradientAngle } : {}),
      ...(project.background.patternId ? { patternId: project.background.patternId } : {}),
      ...(project.background.patternColor ? { patternColor: project.background.patternColor } : {}),
      ...(project.background.imageAssetId ? { imageAssetId: project.background.imageAssetId } : {}),
      opacity: project.background.opacity,
      blur: project.background.blur,
    },
    frameStyle: { ...project.frameStyle },
    photos: project.photos.slice(0, 8).map((p) => ({
      id: p.id,
      slotId: p.slotId,
      assetId: p.assetId,
      crop: { ...p.crop },
      filters: { ...p.filters },
      opacity: p.opacity,
    })),
    elements: project.elements.slice(0, 100),
    version: project.version,
  };
}

/**
 * Syncs a project JSON document to Firestore with optimistic concurrency control.
 * If the remote version is newer than expectedBaseVersion, returns a conflict
 * so the user can choose Keep Cloud, Keep Local as Copy, or Overwrite Cloud.
 */
export async function syncProjectToCloud(
  project: ProjectDocument,
  expectedBaseVersion?: number,
  forceOverwrite = false
): Promise<CloudSyncResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in with Google to sync projects to cloud.');
  }

  const path = `projects/${project.id}`;
  const ref = doc(db, 'projects', project.id);

  try {
    const existingSnap = await getDoc(ref);
    const sanitized = sanitizeProjectForFirestore(project, user.uid);

    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ...sanitized,
        version: Math.max(1, project.version),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { status: 'synced', newVersion: Math.max(1, project.version) };
    }

    const remoteData = existingSnap.data();
    const remoteVersion = typeof remoteData.version === 'number' ? remoteData.version : 1;

    if (!forceOverwrite && expectedBaseVersion !== undefined && remoteVersion > expectedBaseVersion) {
      const cloudProject: ProjectDocument = {
        schemaVersion: remoteData.schemaVersion ?? 1,
        id: remoteData.id,
        ownerId: remoteData.ownerId,
        name: remoteData.name,
        templateId: remoteData.templateId,
        frameCount: remoteData.frameCount,
        canvas: remoteData.canvas,
        background: remoteData.background,
        frameStyle: remoteData.frameStyle,
        photos: remoteData.photos ?? [],
        elements: remoteData.elements ?? [],
        version: remoteVersion,
        createdAt: toIsoString(remoteData.createdAt),
        updatedAt: toIsoString(remoteData.updatedAt),
      };
      return { status: 'conflict', cloudProject };
    }

    const nextVersion = Math.max(remoteVersion + 1, project.version);
    await updateDoc(ref, {
      name: sanitized.name,
      templateId: sanitized.templateId,
      frameCount: sanitized.frameCount,
      canvas: sanitized.canvas,
      background: sanitized.background,
      frameStyle: sanitized.frameStyle,
      photos: sanitized.photos,
      elements: sanitized.elements,
      version: nextVersion,
      updatedAt: serverTimestamp(),
    });

    return { status: 'synced', newVersion: nextVersion };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listCloudProjects(): Promise<ProjectDocument[]> {
  const user = auth.currentUser;
  if (!user) return [];

  const path = 'projects';
  try {
    const q = query(collection(db, path), where('ownerId', '==', user.uid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          schemaVersion: data.schemaVersion ?? 1,
          id: data.id ?? d.id,
          ownerId: data.ownerId,
          name: data.name ?? 'Untitled Photobooth',
          templateId: data.templateId ?? 'playful-classic-04',
          frameCount: data.frameCount ?? 4,
          canvas: data.canvas ?? { width: 900, height: 2400, orientation: 'portrait' },
          background: data.background ?? { type: 'solid', color: '#FFF2DB', opacity: 1, blur: 0 },
          frameStyle: data.frameStyle ?? {
            spacing: 36,
            padding: 60,
            borderRadius: 20,
            borderWidth: 0,
            borderColor: '#FFFFFF',
          },
          photos: Array.isArray(data.photos) ? data.photos : [],
          elements: Array.isArray(data.elements) ? data.elements : [],
          version: typeof data.version === 'number' ? data.version : 1,
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        } as ProjectDocument;
      })
      .sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteCloudProject(projectId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;

  const projectPath = `projects/${projectId}`;
  try {
    // Delete export records first for consistency (Blueprint Section 15.1)
    const exportsQ = query(
      collection(db, `projects/${projectId}/exports`),
      where('ownerId', '==', user.uid)
    );
    const exportsSnap = await getDocs(exportsQ);
    for (const expDoc of exportsSnap.docs) {
      await deleteDoc(expDoc.ref);
    }

    const ref = doc(db, 'projects', projectId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, projectPath);
  }
}

export async function recordCloudExport(
  projectId: string,
  format: ExportFormat,
  width: number,
  height: number
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;

  const exportId = generateSafeId('exp');
  const path = `projects/${projectId}/exports/${exportId}`;
  try {
    const projectRef = doc(db, 'projects', projectId);
    const projectSnap = await getDoc(projectRef);
    if (!projectSnap.exists()) return;

    await setDoc(doc(db, path), {
      id: exportId,
      projectId,
      ownerId: user.uid,
      format,
      width: Math.max(100, Math.min(6000, Math.round(width))),
      height: Math.max(100, Math.min(6000, Math.round(height))),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
