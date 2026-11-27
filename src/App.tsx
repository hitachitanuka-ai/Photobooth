import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ErrorBoundary } from './components/feedback/ErrorBoundary';
import { ToastHost } from './components/feedback/ToastHost';
import { TopNav } from './components/navigation/TopNav';
import { LandingPage } from './features/landing/LandingPage';
import { TemplateGalleryPage } from './features/templates/TemplateGalleryPage';
import { ChooseGridPage } from './features/guided/ChooseGridPage';
import { ChooseFramePage } from './features/guided/ChooseFramePage';
import { CaptureStudioPage } from './features/camera/CaptureStudioPage';
import { PhotoReviewPage } from './features/review/PhotoReviewPage';
import { EditorPage } from './features/editor/EditorPage';
import { PreviewStudioPage } from './features/preview/PreviewStudioPage';
import { ExportStudioPage } from './features/export/ExportStudioPage';
import { ProjectsPage } from './features/projects/ProjectsPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { HelpPage } from './features/help/HelpPage';
import { useAppStore } from './stores/useAppStore';

function AppShell() {
  const { route, initApp } = useAppStore();

  useEffect(() => {
    return initApp();
  }, [initApp]);

  const showTopNav = route.name !== 'editor' && route.name !== 'capture';

  const routeKey =
    route.name === 'choose-frame'
      ? `choose-frame-${route.frameCount}`
      : route.name;

  return (
    <div
      className={`min-h-screen ${
        route.name === 'capture' ? 'bg-[#121318] text-white' : 'bg-[#FFF9F0] text-[#292A35]'
      }`}
    >
      {showTopNav && <TopNav />}

      <AnimatePresence mode="wait">
        <motion.div
          key={routeKey}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          {route.name === 'landing' && <LandingPage />}
          {route.name === 'templates' && <TemplateGalleryPage />}
          {route.name === 'choose-grid' && <ChooseGridPage projectId={route.projectId} />}
          {route.name === 'choose-frame' && (
            <ChooseFramePage frameCount={route.frameCount} projectId={route.projectId} />
          )}
          {route.name === 'capture' && (
            <CaptureStudioPage
              projectId={route.projectId}
              initialSlotIndex={route.slotIndex}
            />
          )}
          {route.name === 'review' && <PhotoReviewPage projectId={route.projectId} />}
          {route.name === 'editor' && <EditorPage projectId={route.projectId} />}
          {route.name === 'preview' && <PreviewStudioPage projectId={route.projectId} />}
          {route.name === 'export' && <ExportStudioPage projectId={route.projectId} />}
          {route.name === 'projects' && <ProjectsPage />}
          {route.name === 'settings' && <SettingsPage />}
          {route.name === 'help' && <HelpPage />}
        </motion.div>
      </AnimatePresence>

      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
