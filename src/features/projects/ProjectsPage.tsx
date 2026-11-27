import { useEffect, useState } from 'react';
import {
  Plus,
  FolderOpen,
  Copy,
  Trash2,
  Pencil,
  Check,
  X,
  Cloud,
  HardDrive,
  Camera,
} from 'lucide-react';
import {
  DEFAULT_TEMPLATE_ID,
  getTemplateById,
} from '../../lib/templates/catalog';
import { TemplatePreviewThumb } from '../../components/templates/TemplatePreviewThumb';
import { assetUrlManager } from '../../services/indexeddb/db';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';

export function ProjectsPage() {
  const { navigate, identity, connectGoogleAccount, notify } = useAppStore();
  const {
    projectsList,
    isLoadingProjects,
    loadProjectsList,
    createProject,
    renameProject,
    duplicateProject,
    deleteProject,
  } = useProjectStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [projectThumbs, setProjectThumbs] = useState<Record<string, Array<string | undefined>>>({});

  useEffect(() => {
    void loadProjectsList();
  }, [identity?.uid]);

  // Load real IndexedDB thumbnails for each saved project card
  useEffect(() => {
    if (projectsList.length === 0) {
      setProjectThumbs({});
      return;
    }
    let alive = true;
    void Promise.all(
      projectsList.map(async (proj) => {
        const tpl = getTemplateById(proj.templateId);
        const slotUrls = await Promise.all(
          tpl.slots.map(async (slot) => {
            const photo = proj.photos.find((p) => p.slotId === slot.id);
            if (!photo) return undefined;
            const url = await assetUrlManager.getUrl(photo.assetId, true);
            return url ?? undefined;
          })
        );
        return [proj.id, slotUrls] as const;
      })
    ).then((entries) => {
      if (!alive) return;
      const map: Record<string, Array<string | undefined>> = {};
      for (const [id, urls] of entries) {
        map[id] = urls;
      }
      setProjectThumbs(map);
    });
    return () => {
      alive = false;
    };
  }, [projectsList]);

  const handleNewProject = async () => {
    const created = await createProject(DEFAULT_TEMPLATE_ID, 'My Photobooth');
    navigate({ name: 'capture', projectId: created.id });
  };

  const handleSaveRename = async (id: string) => {
    await renameProject(id, editingName);
    setEditingId(null);
    notify('Project renamed.', 'success');
  };

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#292A35] mb-1">
            My Projects
          </h1>
          <p className="text-sm text-[#5F6274]">
            {identity?.mode === 'connected'
              ? `Signed in as ${identity.email} · Local drafts sync automatically to your private cloud.`
              : 'Guest session active · Drafts are saved locally in this browser. Connect Google anytime to sync across devices.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {identity?.mode !== 'connected' && (
            <button
              type="button"
              onClick={() => void connectGoogleAccount()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#292A35]/14 text-sm font-semibold text-[#292A35] hover:border-[#FF6B8A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Cloud className="w-4 h-4 text-[#79B9F2]" />
              Link Google for Cloud Sync
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleNewProject()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Photobooth
          </button>
        </div>
      </div>

      {isLoadingProjects ? (
        <div className="py-20 text-center text-sm text-[#5F6274]">Loading your projects…</div>
      ) : projectsList.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#292A35]/10 p-12 text-center max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF2DB] text-[#D63B5C] flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#292A35] mb-2">
            No projects yet
          </h2>
          <p className="text-sm text-[#5F6274] mb-6 leading-relaxed">
            Start a new photobooth session using your camera or upload photos from your device. Everything autosaves locally first.
          </p>
          <button
            type="button"
            onClick={() => void handleNewProject()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Your First Photobooth
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {projectsList.map((proj) => {
            const tpl = getTemplateById(proj.templateId);
            const isRenaming = editingId === proj.id;
            const isDeleting = confirmDeleteId === proj.id;
            const updatedLabel = new Date(proj.updatedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={proj.id}
                className="group bg-white rounded-3xl border border-[#292A35]/10 hover:border-[#292A35]/20 p-4 flex flex-col justify-between gap-3.5 transition-colors"
              >
                <div
                  onClick={() => navigate({ name: 'editor', projectId: proj.id })}
                  className="h-[184px] bg-[#FFF9F0] border border-[#292A35]/6 rounded-2xl flex items-center justify-center overflow-hidden cursor-pointer group-hover:bg-[#FFF2DB]/70 transition-colors"
                >
                  <div className="transition-transform duration-200 group-hover:scale-[1.03]">
                    <TemplatePreviewThumb
                      template={tpl}
                      maxWidth={184}
                      maxHeight={156}
                      sampleImages={projectThumbs[proj.id] ?? []}
                      backgroundOverride={proj.background}
                      borderRadiusOverride={proj.frameStyle.borderRadius}
                      borderWidthOverride={proj.frameStyle.borderWidth}
                      borderColorOverride={proj.frameStyle.borderColor}
                      overlayThemeIdOverride={proj.frameStyle.overlayThemeId}
                      hideBrandMarkOverride={proj.frameStyle.hideBrandMark}
                    />
                  </div>
                </div>

                <div className="px-0.5">
                  {isRenaming ? (
                    <div className="flex items-center gap-1.5 mb-2">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void handleSaveRename(proj.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="flex-1 min-w-0 rounded-lg border border-[#FF6B8A] px-2.5 py-1 text-sm font-semibold"
                      />
                      <button
                        type="button"
                        aria-label="Save name"
                        onClick={() => void handleSaveRename(proj.id)}
                        className="p-1.5 rounded-lg bg-[#207751] text-white cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Cancel rename"
                        onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-lg bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <h2 className="font-display font-bold text-base text-[#292A35] truncate mb-0.5">
                      {proj.name}
                    </h2>
                  )}

                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#5F6274] tabular-nums">
                    <span>
                      {proj.photos.length}/{proj.frameCount} photos
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{updatedLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5">
                      {proj.ownerId ? (
                        <>
                          <Cloud className="w-3 h-3 text-[#79B9F2]" /> Cloud
                        </>
                      ) : (
                        <>
                          <HardDrive className="w-3 h-3" /> Local
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {isDeleting ? (
                  <div className="pt-3 border-t border-[#292A35]/8 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#D63B5C]">Delete forever?</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteProject(proj.id);
                          setConfirmDeleteId(null);
                          notify('Project and local assets deleted.', 'info');
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D63B5C] text-white hover:bg-[#B82D4B] cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-[#292A35]/8 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'editor', projectId: proj.id })}
                      className="px-3.5 py-2 rounded-xl bg-[#292A35] text-white text-xs font-semibold hover:bg-[#3F4152] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Open Editor
                    </button>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        title="Capture or upload photos"
                        onClick={() => navigate({ name: 'capture', projectId: proj.id })}
                        className="p-2 rounded-lg text-[#5F6274] hover:bg-[#292A35]/6 hover:text-[#292A35] cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Rename"
                        onClick={() => {
                          setEditingId(proj.id);
                          setEditingName(proj.name);
                        }}
                        className="p-2 rounded-lg text-[#5F6274] hover:bg-[#292A35]/6 hover:text-[#292A35] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Duplicate"
                        onClick={async () => {
                          const copy = await duplicateProject(proj.id);
                          if (copy) notify(`Duplicated "${copy.name}".`, 'success');
                        }}
                        className="p-2 rounded-lg text-[#5F6274] hover:bg-[#292A35]/6 hover:text-[#292A35] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => setConfirmDeleteId(proj.id)}
                        className="p-2 rounded-lg text-[#D63B5C] hover:bg-[#D63B5C]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
