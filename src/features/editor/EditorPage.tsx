import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Eye,
  Cloud,
  CloudOff,
  Check,
  Loader2,
  AlertTriangle,
  SlidersHorizontal,
  Magnet,
  Copy,
  Trash2,
  X,
} from 'lucide-react';
import { CanvasStage } from './CanvasStage';
import { LeftToolPanel, TOOL_TABS } from './LeftToolPanel';
import { RightPropertiesPanel } from './RightPropertiesPanel';
import { TemplateSwitchModal } from '../../components/modals/TemplateSwitchModal';
import { ConflictModal } from '../../components/modals/ConflictModal';
import { GuidedStepper } from '../../components/navigation/GuidedStepper';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import { useEditorStore } from '../../stores/useEditorStore';

export function EditorPage({ projectId }: { projectId: string }) {
  const { navigate, identity, connectGoogleAccount, notify } = useAppStore();
  const {
    project,
    openProject,
    setProjectName,
    switchTemplate,
    duplicateElement,
    deleteElement,
    undo,
    redo,
    past,
    future,
    syncStatus,
    syncNow,
  } = useProjectStore();
  const {
    activeTool,
    setActiveTool,
    selection,
    selectElement,
    clearSelection,
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    showGuides,
    toggleGuides,
    mobileSheetOpen,
    setMobileSheetOpen,
    pendingTemplateSwitch,
    setPendingTemplateSwitch,
  } = useEditorStore();

  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  useEffect(() => {
    void openProject(projectId).then((loaded) => {
      if (!loaded) {
        notify('Project not found. Returning to your projects.', 'warning');
        navigate({ name: 'projects' });
      }
    });
  }, [projectId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selection.type === 'element'
      ) {
        e.preventDefault();
        deleteElement(selection.elementId);
        clearSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selection, undo, redo, deleteElement, clearSelection]);

  if (!project) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FFF9F0] text-sm text-[#5F6274]">
        Loading editor workspace…
      </div>
    );
  }

  const selectedLabel =
    selection.type === 'photo'
      ? `Slot ${selection.slotId.replace('slot-', '')}`
      : selection.type === 'element'
        ? project.elements.find((e) => e.id === selection.elementId)?.name ?? 'Element'
        : null;

  const renderSyncControl = () => {
    if (syncStatus === 'saving') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6274] whitespace-nowrap shrink-0">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6B8A]" />
          Saving…
        </span>
      );
    }
    if (syncStatus === 'synced') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#207751] whitespace-nowrap shrink-0">
          <Check className="w-3.5 h-3.5" />
          Synced
        </span>
      );
    }
    if (syncStatus === 'offline') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8680B] whitespace-nowrap shrink-0">
          <CloudOff className="w-3.5 h-3.5" />
          Offline draft
        </span>
      );
    }
    if (syncStatus === 'conflict') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D63B5C] whitespace-nowrap shrink-0">
          <AlertTriangle className="w-3.5 h-3.5" />
          Conflict
        </span>
      );
    }
    return identity?.mode === 'connected' ? (
      <button
        type="button"
        onClick={() => void syncNow(false)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82C4] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Cloud className="w-3.5 h-3.5" />
        Sync Now
      </button>
    ) : (
      <button
        type="button"
        onClick={() => void connectGoogleAccount()}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6274] hover:text-[#292A35] whitespace-nowrap shrink-0 cursor-pointer"
        title="Saved locally. Connect Google to sync across devices."
      >
        <Cloud className="w-3.5 h-3.5" />
        Local draft · Sync
      </button>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-[#F2F3F7] overflow-hidden">
      {/* Compact 7-Step Guided Progress Indicator */}
      <GuidedStepper
        currentStep={5}
        maxReachableStep={6}
        projectId={project.id}
        frameCount={project.frameCount}
        compact
      />

      {/* Top Editor Toolbar */}
      <header className="h-14 shrink-0 bg-white border-b border-[#292A35]/10 px-3 sm:px-5 flex items-center justify-between gap-3 z-30">
        {/* Left: Back to Review + Project Name + Sync Status */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            title="Back to Photo Review"
            onClick={() => navigate({ name: 'review', projectId: project.id })}
            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold text-[#292A35] hover:bg-[#292A35]/6 shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Review</span>
          </button>
          <input
            type="text"
            aria-label="Project name"
            value={project.name}
            onChange={(e) => setProjectName(e.target.value)}
            className="font-display font-bold text-sm sm:text-base text-[#292A35] bg-transparent hover:bg-[#292A35]/5 focus:bg-[#FFF9F0] px-2 py-1 rounded-lg w-32 sm:w-44 md:w-52 truncate transition-colors"
          />
          <div className="hidden lg:block pl-3 border-l border-[#292A35]/10">
            {renderSyncControl()}
          </div>
        </div>

        {/* Center: Undo/Redo, Zoom, & Snap Guides */}
        <div className="hidden md:flex items-center gap-1">
          <button
            type="button"
            title="Undo (Ctrl+Z)"
            disabled={past.length === 0}
            onClick={undo}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#292A35] hover:bg-[#292A35]/6 disabled:opacity-30 transition-colors cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Shift+Z)"
            disabled={future.length === 0}
            onClick={redo}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#292A35] hover:bg-[#292A35]/6 disabled:opacity-30 transition-colors cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-[#292A35]/12 mx-1.5" />

          <button
            type="button"
            title="Zoom out"
            onClick={zoomOut}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Reset zoom to fit"
            onClick={resetZoom}
            className="px-2 py-1 rounded-lg text-xs font-bold text-[#292A35] hover:bg-[#292A35]/6 tabular-nums min-w-[48px] cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            title="Zoom in"
            onClick={zoomIn}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-[#292A35]/12 mx-1.5" />

          <button
            type="button"
            title={showGuides ? 'Hide alignment guides' : 'Show alignment guides'}
            onClick={toggleGuides}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              showGuides
                ? 'bg-[#FF6B8A]/14 text-[#D63B5C]'
                : 'text-[#5F6274] hover:bg-[#292A35]/6'
            }`}
          >
            <Magnet className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Proceed sequentially to Step 6 Final Preview */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate({ name: 'preview', projectId: project.id })}
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 h-9 rounded-xl bg-[#FF6B8A] text-white text-xs sm:text-sm font-semibold hover:bg-[#E85272] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Continue to Preview</span>
          </button>
        </div>
      </header>

      {/* Main Three-Panel Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Left Tool Panel */}
        <div className="hidden md:flex h-full shrink-0">
          <LeftToolPanel />
        </div>

        {/* Center Interactive Konva Canvas */}
        <CanvasStage />

        {/* Desktop Right Contextual Properties Panel */}
        <div className="hidden lg:flex h-full shrink-0">
          <RightPropertiesPanel />
        </div>

        {/* Floating Mobile / Tablet Contextual Action Bar */}
        {selectedLabel && !mobileSheetOpen && (
          <div className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 bg-[#292A35] text-white px-3 py-2 rounded-2xl shadow-xl">
            <span className="text-xs font-semibold px-1.5 max-w-[110px] truncate">
              {selectedLabel}
            </span>
            <button
              type="button"
              onClick={() => setMobileInspectorOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FF6B8A] text-white text-xs font-semibold cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Edit
            </button>
            {selection.type === 'element' && (
              <>
                <button
                  type="button"
                  aria-label="Duplicate"
                  onClick={() => {
                    const copy = duplicateElement(selection.elementId);
                    if (copy) selectElement(copy.id);
                  }}
                  className="p-1.5 rounded-xl hover:bg-white/15 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete"
                  onClick={() => {
                    deleteElement(selection.elementId);
                    clearSelection();
                  }}
                  className="p-1.5 rounded-xl hover:bg-[#FF6B8A]/30 text-[#FF9FB3] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Dedicated Mobile Bottom Touch Toolbar */}
      <nav className="md:hidden h-16 shrink-0 bg-white border-t border-[#292A35]/10 px-2 flex items-center gap-1 overflow-x-auto z-30">
        <button
          type="button"
          disabled={past.length === 0}
          onClick={undo}
          className="flex flex-col items-center justify-center min-w-[48px] h-12 rounded-xl text-[#5F6274] disabled:opacity-30 shrink-0 cursor-pointer"
        >
          <Undo2 className="w-4 h-4" />
          <span className="text-[10px] font-semibold mt-0.5">Undo</span>
        </button>
        {TOOL_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = mobileSheetOpen && activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (active) setMobileSheetOpen(false);
                else setActiveTool(tab.id);
              }}
              className={`flex flex-col items-center justify-center min-w-[58px] h-12 rounded-xl shrink-0 cursor-pointer ${
                active ? 'bg-[#FF6B8A]/14 text-[#D63B5C]' : 'text-[#5F6274]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-semibold mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Tool Bottom Sheet */}
      {mobileSheetOpen && (
        <div className="md:hidden fixed inset-x-0 bottom-16 z-40 max-h-[58vh] bg-white rounded-t-3xl border-t border-[#292A35]/12 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#292A35]/8">
            <span className="font-display font-bold text-sm text-[#292A35] capitalize">
              {activeTool}
            </span>
            <button
              type="button"
              aria-label="Close panel"
              onClick={() => setMobileSheetOpen(false)}
              className="p-1.5 rounded-lg text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <LeftToolPanel compact />
          </div>
        </div>
      )}

      {/* Mobile & Tablet Inspector Sheet */}
      {mobileInspectorOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#292A35]/40 backdrop-blur-xs flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileInspectorOpen(false);
          }}
        >
          <div className="w-80 max-w-[92vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#292A35]/8">
              <span className="font-display font-bold text-sm text-[#292A35]">Properties</span>
              <button
                type="button"
                aria-label="Close inspector"
                onClick={() => setMobileInspectorOpen(false)}
                className="p-1.5 rounded-lg text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <RightPropertiesPanel compact />
            </div>
          </div>
        </div>
      )}

      {pendingTemplateSwitch && (
        <TemplateSwitchModal
          targetTemplate={pendingTemplateSwitch}
          photos={project.photos}
          onCancel={() => setPendingTemplateSwitch(null)}
          onConfirm={(keepIds) => {
            switchTemplate(pendingTemplateSwitch, keepIds);
            setPendingTemplateSwitch(null);
            notify(`Switched to ${pendingTemplateSwitch.name}.`, 'success');
          }}
        />
      )}

      <ConflictModal />
    </div>
  );
}
