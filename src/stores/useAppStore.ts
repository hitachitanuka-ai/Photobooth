import { create } from 'zustand';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signOutAccount } from '../services/firebase/firebase';
import { syncUserProfile } from '../services/firebase/cloudService';
import { getOrCreateGuestSession } from '../services/indexeddb/db';
import { useProjectStore } from './useProjectStore';
import type { AppRoute, FrameCount, UserIdentity } from '../types/project';

export interface ToastMessage {
  id: string;
  tone: 'info' | 'success' | 'warning' | 'error';
  text: string;
}

function clampFrameCount(raw: string | undefined): FrameCount {
  const n = Number(raw);
  if (n >= 2 && n <= 8 && Number.isInteger(n)) return n as FrameCount;
  return 4;
}

export function routeToHash(route: AppRoute): string {
  switch (route.name) {
    case 'landing':
      return '#/';
    case 'templates':
      return '#/templates';
    case 'choose-grid':
      return route.projectId ? `#/studio/grid/${route.projectId}` : '#/studio/grid';
    case 'choose-frame':
      return route.projectId
        ? `#/studio/frame/${route.frameCount}/${route.projectId}`
        : `#/studio/frame/${route.frameCount}`;
    case 'capture': {
      const base = route.projectId ? `#/studio/capture/${route.projectId}` : '#/studio/capture';
      return typeof route.slotIndex === 'number' ? `${base}?slot=${route.slotIndex}` : base;
    }
    case 'review':
      return `#/studio/review/${route.projectId}`;
    case 'editor':
      return `#/studio/editor/${route.projectId}`;
    case 'preview':
      return `#/studio/preview/${route.projectId}`;
    case 'export':
      return `#/studio/export/${route.projectId}`;
    case 'projects':
      return '#/projects';
    case 'settings':
      return '#/settings';
    case 'help':
      return '#/help';
  }
}

export function parseHashToRoute(hash: string): AppRoute {
  const withoutHash = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = withoutHash.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  if (parts.length === 0) return { name: 'landing' };
  if (parts[0] === 'templates') return { name: 'templates' };
  if (parts[0] === 'projects') return { name: 'projects' };
  if (parts[0] === 'settings') return { name: 'settings' };
  if (parts[0] === 'help') return { name: 'help' };

  if (parts[0] === 'studio') {
    if (parts[1] === 'grid') {
      return { name: 'choose-grid', projectId: parts[2] };
    }
    if (parts[1] === 'frame') {
      return {
        name: 'choose-frame',
        frameCount: clampFrameCount(parts[2]),
        projectId: parts[3],
      };
    }
    if (parts[1] === 'capture') {
      const slotParam = params.get('slot');
      const slotIndex = slotParam !== null && !Number.isNaN(Number(slotParam)) ? Number(slotParam) : undefined;
      return { name: 'capture', projectId: parts[2], slotIndex };
    }
    if (parts[1] === 'review' && parts[2]) return { name: 'review', projectId: parts[2] };
    if (parts[1] === 'editor' && parts[2]) return { name: 'editor', projectId: parts[2] };
    if (parts[1] === 'preview' && parts[2]) return { name: 'preview', projectId: parts[2] };
    if (parts[1] === 'export' && parts[2]) return { name: 'export', projectId: parts[2] };
  }

  return { name: 'landing' };
}

interface AppStoreState {
  route: AppRoute;
  identity: UserIdentity | null;
  authReady: boolean;
  isOnline: boolean;
  toasts: ToastMessage[];

  initApp: () => () => void;
  navigate: (route: AppRoute) => void;
  connectGoogleAccount: () => Promise<void>;
  disconnectAccount: () => Promise<void>;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

export const useAppStore = create<AppStoreState>((set, get) => ({
  route:
    typeof window !== 'undefined' ? parseHashToRoute(window.location.hash) : { name: 'landing' },
  identity: null,
  authReady: false,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  toasts: [],

  initApp: () => {
    // 1. Initialize guest session immediately so user can start without mandatory login
    void getOrCreateGuestSession().then((guest) => {
      if (!auth.currentUser) {
        set({
          identity: {
            mode: 'guest',
            uid: guest.guestId,
            displayName: guest.displayName,
            email: null,
            photoURL: null,
            emailVerified: false,
          },
        });
      }
    });

    // 2. Listen to Firebase Auth state
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        set({
          identity: {
            mode: 'connected',
            uid: user.uid,
            displayName: user.displayName || user.email?.split('@')[0] || 'Studio Member',
            email: user.email,
            photoURL: user.photoURL,
            emailVerified: user.emailVerified,
          },
          authReady: true,
        });
        try {
          await syncUserProfile();
        } catch (err) {
          console.warn('Profile sync warning:', err);
        }
      } else {
        const guest = await getOrCreateGuestSession();
        set({
          identity: {
            mode: 'guest',
            uid: guest.guestId,
            displayName: guest.displayName,
            email: null,
            photoURL: null,
            emailVerified: false,
          },
          authReady: true,
        });
      }
    });

    // 3. Sync hash routing & online/offline listeners
    const onHashChange = () => {
      const prevRoute = get().route;
      const nextRoute = parseHashToRoute(window.location.hash);
      const cameFromEditingFlow =
        prevRoute.name === 'review' ||
        prevRoute.name === 'editor' ||
        prevRoute.name === 'preview' ||
        prevRoute.name === 'export';
      if (
        cameFromEditingFlow &&
        nextRoute.name === 'capture' &&
        typeof nextRoute.slotIndex !== 'number'
      ) {
        useProjectStore.getState().clearAllPhotos();
      }
      set({ route: nextRoute });
    };
    const onOnline = () => set({ isOnline: true });
    const onOffline = () => set({ isOnline: false });

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      unsubAuth();
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  },

  navigate: (route) => {
    const hash = routeToHash(route);
    if (typeof window !== 'undefined' && window.location.hash !== hash) {
      window.location.hash = hash;
    }
    set({ route });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  },

  connectGoogleAccount: async () => {
    try {
      await signInWithGoogle();
      get().notify('Connected with Google! Your projects now sync to cloud.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in was cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        get().notify(msg, 'error');
      }
    }
  },

  disconnectAccount: async () => {
    try {
      await signOutAccount();
      get().notify('Signed out. You are back in local Guest mode.', 'info');
    } catch {
      get().notify('Could not sign out right now.', 'error');
    }
  },

  notify: (text, tone = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, tone, text }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4200);
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));
