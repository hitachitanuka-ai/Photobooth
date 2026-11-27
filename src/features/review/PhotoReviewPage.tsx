import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  CopyCheck,
  Loader2,
  Palette,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { GuidedStepper } from '../../components/navigation/GuidedStepper';
import { FILTER_PRESETS, type FilterPresetDefinition } from '../../constants/assets';
import { getTemplateById } from '../../lib/templates/catalog';
import {
  buildCssFilterString,
  renderCompositionToCanvas,
} from '../../lib/canvas/renderEngine';
import { validateImageFile } from '../../lib/validation/schemas';
import { assetUrlManager, saveLocalAsset } from '../../services/indexeddb/db';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { PhotoFilters } from '../../types/project';

const DEFAULT_FILTERS: PhotoFilters = {
  preset: 'none',
  brightness: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
};

export function PhotoReviewPage({ projectId }: { projectId: string }) {
  const { navigate, notify } = useAppStore();
  const {
    project,
    openProject,
    assignPhotoToSlot,
    clearAllPhotos,
    swapPhotoSlots,
    updatePhotoCrop,
    updatePhotoFilters,
    commitChange,
  } = useProjectStore();

  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const [filterScope, setFilterScope] = useState<'single' | 'all'>('all');
  const [showToneSliders, setShowToneSliders] = useState(false);
  const [swapSourceSlotId, setSwapSourceSlotId] = useState<string | null>(null);
  const [slotThumbUrls, setSlotThumbUrls] = useState<Record<string, string>>({});
  const [composedUrl, setComposedUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(true);
  const [showMissingError, setShowMissingError] = useState(false);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    void openProject(projectId).then((loaded) => {
      if (!loaded) {
        notify('Project not found. Starting a new session.', 'warning');
        navigate({ name: 'choose-grid' });
      }
    });
  }, [projectId, openProject, navigate, notify]);

  // Resolve thumbnails for each captured photo
  useEffect(() => {
    if (!project) return;
    let alive = true;
    void Promise.all(
      project.photos.map(async (p) => {
        const url = await assetUrlManager.getUrl(p.assetId, true);
        return [p.slotId, url] as const;
      })
    ).then((pairs) => {
      if (!alive) return;
      const map: Record<string, string> = {};
      for (const [slotId, url] of pairs) {
        if (url) map[slotId] = url;
      }
      setSlotThumbUrls(map);
    });
    return () => {
      alive = false;
    };
  }, [project?.photos]);

  // Render full framed composition preview whenever photos/crops/filters/frame change
  useEffect(() => {
    if (!project) return;
    let alive = true;
    setIsRendering(true);
    const timer = setTimeout(() => {
      void renderCompositionToCanvas(project, { targetWidth: 720 })
        .then((canvas) => {
          if (!alive) return;
          setComposedUrl(canvas.toDataURL('image/png'));
          setIsRendering(false);
        })
        .catch(() => {
          if (alive) setIsRendering(false);
        });
    }, 55);

    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#5F6274]">
        Loading your captured moments…
      </div>
    );
  }

  const template = getTemplateById(project.templateId);
  const safeSlotIdx = Math.min(selectedSlotIdx, template.slots.length - 1);
  const activeSlot = template.slots[safeSlotIdx];
  const activePhoto = project.photos.find((p) => p.slotId === activeSlot.id) ?? null;
  const activeThumbUrl = slotThumbUrls[activeSlot.id];

  const missingSlots = template.slots
    .map((s, idx) => ({ slot: s, idx }))
    .filter(({ slot }) => !project.photos.some((p) => p.slotId === slot.id));
  const hasMissingSlots = missingSlots.length > 0;

  const applyFilterPatch = (patch: Partial<PhotoFilters>, recordHistory = true) => {
    if (filterScope === 'all') {
      commitChange(
        (draft) => ({
          ...draft,
          photos: draft.photos.map((p) => ({
            ...p,
            filters: { ...p.filters, ...patch },
          })),
        }),
        recordHistory
      );
    } else if (activePhoto) {
      updatePhotoFilters(activeSlot.id, patch, recordHistory);
    }
  };

  const handleSelectPreset = (preset: FilterPresetDefinition) => {
    const nextFilters: PhotoFilters = {
      preset: preset.id,
      brightness: preset.brightness,
      contrast: preset.contrast,
      saturation: preset.saturation,
      warmth: preset.warmth,
    };
    applyFilterPatch(nextFilters, true);
  };

  const handleApplyActiveFilterToAll = () => {
    if (!activePhoto) return;
    const sourceFilters = { ...activePhoto.filters };
    commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.map((p) => ({
          ...p,
          filters: { ...sourceFilters },
        })),
      }),
      true
    );
    notify(`Applied Slot ${safeSlotIdx + 1} filter to all photos.`, 'success');
  };

  const handleResetFilters = () => {
    applyFilterPatch({ ...DEFAULT_FILTERS }, true);
    notify(
      filterScope === 'all'
        ? 'Reset color filters on all photos.'
        : `Reset color filter on Slot ${safeSlotIdx + 1}.`,
      'info'
    );
  };

  const handleReplaceFile = async (file: File) => {
    const check = validateImageFile(file);
    if (!check.valid) {
      notify(check.error || 'Unsupported image file.', 'error');
      return;
    }
    const stored = await saveLocalAsset(project.id, file);
    assignPhotoToSlot(activeSlot.id, stored.id);
    notify(`Updated Slot ${safeSlotIdx + 1} with new photo.`, 'success');
  };

  const handleMoveSlot = (direction: -1 | 1) => {
    const targetIdx = safeSlotIdx + direction;
    if (targetIdx < 0 || targetIdx >= template.slots.length) return;
    const neighbor = template.slots[targetIdx];
    swapPhotoSlots(activeSlot.id, neighbor.id);
    setSelectedSlotIdx(targetIdx);
  };

  const handleRotate90 = () => {
    if (!activePhoto) return;
    const nextRot = (activePhoto.crop.rotation + 90) % 360;
    updatePhotoCrop(activeSlot.id, { rotation: nextRot }, true);
  };

  const handleResetSlot = () => {
    if (!activePhoto) return;
    commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.map((p) =>
          p.slotId === activeSlot.id
            ? {
                ...p,
                crop: { x: 0, y: 0, scale: 1, rotation: 0 },
                filters: { ...DEFAULT_FILTERS },
              }
            : p
        ),
      }),
      true
    );
    notify(`Reset framing & filter for Slot ${safeSlotIdx + 1}.`, 'info');
  };

  const handleResetAll = () => {
    commitChange(
      (draft) => ({
        ...draft,
        photos: draft.photos.map((p) => ({
          ...p,
          crop: { x: 0, y: 0, scale: 1, rotation: 0 },
          filters: { ...DEFAULT_FILTERS },
        })),
      }),
      true
    );
    notify('Reset framing & color filters for all photos.', 'info');
  };

  const handleContinueToEditor = () => {
    if (hasMissingSlots) {
      setShowMissingError(true);
      notify('Please fill all photo slots before entering the editor.', 'warning');
      return;
    }
    navigate({ name: 'editor', projectId: project.id });
  };

  const currentFilters = activePhoto?.filters ?? DEFAULT_FILTERS;
  const allSamePreset =
    project.photos.length > 0 &&
    project.photos.every((p) => p.filters.preset === project.photos[0].filters.preset);
  const highlightedPresetId =
    filterScope === 'all'
      ? allSamePreset
        ? project.photos[0]?.filters.preset
        : null
      : currentFilters.preset;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <GuidedStepper
        currentStep={4}
        projectId={project.id}
        frameCount={project.frameCount}
        errorSteps={showMissingError && hasMissingSlots ? [4] : []}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-7 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold text-[#D63B5C] mb-1 tabular-nums">
              Step 4 of 7 · {project.photos.length} of {template.frameCount} Photos Captured
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#292A35]">
              Photo Arrangement &amp; Review
            </h1>
            <p className="text-sm text-[#5F6274] mt-1">
              Apply color filters to all photos or each slot individually, reorder shots, or adjust framing.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#292A35]/12 text-xs font-semibold text-[#5F6274] hover:text-[#292A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Adjustments
          </button>
        </div>

        {/* Empty Slot Alert Banner */}
        {hasMissingSlots && (
          <div
            role="alert"
            className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FFF0F3] border border-[#FF6B8A]/35 text-[#A32140]"
          >
            <div className="flex items-start gap-2.5 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#D63B5C]" />
              <div>
                <div className="font-bold">
                  {missingSlots.length} empty photo slot{missingSlots.length > 1 ? 's' : ''} remaining
                </div>
                <p className="text-xs text-[#A32140]/90 mt-0.5 tabular-nums">
                  Missing: {missingSlots.map((m) => `Slot ${m.idx + 1}`).join(', ')}. Capture or upload photos to unlock the Creative Editing Studio.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate({
                  name: 'capture',
                  projectId: project.id,
                  slotIndex: missingSlots[0].idx,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D63B5C] text-white text-xs font-semibold hover:bg-[#B82D4B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              Capture Slot {missingSlots[0].idx + 1}
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* Left: Sticky Full Framed Composition Preview with clickable slot hotspots */}
          <div className="lg:col-span-7 lg:sticky lg:top-20 bg-white rounded-3xl border border-[#292A35]/10 p-5 sm:p-7 flex flex-col items-center justify-center min-h-[460px] studio-canvas-bg">
            {composedUrl ? (
              <div className="relative inline-block max-w-full">
                <img
                  src={composedUrl}
                  alt="Framed photobooth review composition"
                  className="max-h-[68vh] w-auto rounded-xl shadow-xl border border-[#292A35]/10 block select-none"
                />

                {/* Interactive slot hit targets over the rendered frame */}
                {template.slots.map((slot, idx) => {
                  const leftPct = (slot.x / project.canvas.width) * 100;
                  const topPct = (slot.y / project.canvas.height) * 100;
                  const widthPct = (slot.width / project.canvas.width) * 100;
                  const heightPct = (slot.height / project.canvas.height) * 100;
                  const isSelected = idx === safeSlotIdx;
                  const isSwapSource = swapSourceSlotId === slot.id;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      aria-label={`Select photo slot ${idx + 1}`}
                      onClick={() => {
                        if (swapSourceSlotId && swapSourceSlotId !== slot.id) {
                          swapPhotoSlots(swapSourceSlotId, slot.id);
                          setSwapSourceSlotId(null);
                          setSelectedSlotIdx(idx);
                          notify('Swapped photo order.', 'info');
                        } else {
                          setSelectedSlotIdx(idx);
                        }
                      }}
                      style={{
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        width: `${widthPct}%`,
                        height: `${heightPct}%`,
                      }}
                      className={`absolute rounded-lg transition-all cursor-pointer ${
                        isSwapSource
                          ? 'ring-4 ring-[#79B9F2] bg-[#79B9F2]/10'
                          : isSelected
                            ? 'ring-4 ring-[#FF6B8A] shadow-md'
                            : 'hover:ring-2 hover:ring-[#FF6B8A]/60'
                      }`}
                    >
                      <span
                        className={`absolute top-2 left-2 w-6 h-6 rounded-lg text-[11px] font-bold flex items-center justify-center tabular-nums shadow-xs ${
                          isSelected
                            ? 'bg-[#FF6B8A] text-white'
                            : 'bg-[#292A35]/75 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}

                {isRendering && (
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#292A35]/80 text-white text-[11px] font-semibold inline-flex items-center gap-1.5">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Updating…
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-[#5F6274]">
                <Loader2 className="w-4 h-4 animate-spin text-[#FF6B8A]" />
                Rendering composition preview…
              </div>
            )}
          </div>

          {/* Right: Slot Selector, Color Filters, and Per-Slot Controls */}
          <div className="lg:col-span-5 space-y-5">
            {/* 1. Slot Strip (with live filtered thumbnails) */}
            <div className="bg-white rounded-3xl border border-[#292A35]/10 p-5">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <h2 className="font-display text-base font-bold text-[#292A35] tabular-nums">
                  Photo Slots ({project.photos.length}/{template.frameCount})
                </h2>
                {swapSourceSlotId && (
                  <button
                    type="button"
                    onClick={() => setSwapSourceSlotId(null)}
                    className="text-xs font-semibold text-[#3B82C4] hover:underline cursor-pointer"
                  >
                    Cancel Swap
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {template.slots.map((slot, idx) => {
                  const slotPhoto = project.photos.find((p) => p.slotId === slot.id);
                  const thumb = slotThumbUrls[slot.id];
                  const isSelected = idx === safeSlotIdx;
                  const isSwapSource = swapSourceSlotId === slot.id;
                  const presetLabel = slotPhoto
                    ? FILTER_PRESETS.find((f) => f.id === slotPhoto.filters.preset)?.name
                    : null;

                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        if (swapSourceSlotId && swapSourceSlotId !== slot.id) {
                          swapPhotoSlots(swapSourceSlotId, slot.id);
                          setSwapSourceSlotId(null);
                          setSelectedSlotIdx(idx);
                          notify('Swapped photo positions.', 'info');
                        } else {
                          setSelectedSlotIdx(idx);
                        }
                      }}
                      className={`relative aspect-square rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                        isSwapSource
                          ? 'border-[#79B9F2] ring-2 ring-[#79B9F2]/30'
                          : isSelected
                            ? 'border-[#FF6B8A] ring-2 ring-[#FF6B8A]/25 scale-[1.03]'
                            : !thumb
                              ? 'border-dashed border-[#D63B5C]/45 bg-[#FFF0F3]/60'
                              : 'border-[#292A35]/12 hover:border-[#292A35]/30'
                      }`}
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={`Slot ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          style={{
                            filter: slotPhoto ? buildCssFilterString(slotPhoto.filters) : 'none',
                          }}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#D63B5C]">
                          <span className="text-xs font-bold tabular-nums">{idx + 1}</span>
                          <span className="text-[10px]">Empty</span>
                        </div>
                      )}
                      <span
                        className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center tabular-nums ${
                          isSelected
                            ? 'bg-[#FF6B8A] text-white'
                            : 'bg-[#292A35]/75 text-white'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {slotPhoto && slotPhoto.filters.preset !== 'none' && presetLabel && (
                        <span className="absolute inset-x-0 bottom-0 bg-black/65 text-white text-[9px] font-semibold px-1 py-0.5 truncate text-center leading-tight">
                          {presetLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {swapSourceSlotId && (
                <p className="mt-3 text-xs font-semibold text-[#3B82C4]">
                  Click another slot above or on the frame to swap their order.
                </p>
              )}
            </div>

            {/* 2. Color Filters Panel (Apply to All Photos OR Individual Slot) */}
            <div className="bg-white rounded-3xl border border-[#292A35]/10 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#D63B5C]" />
                  <h3 className="font-display text-base font-bold text-[#292A35]">
                    Color Filters
                  </h3>
                </div>

                {/* Scope Segmented Switch: All Photos vs Single Slot */}
                <div
                  role="tablist"
                  aria-label="Filter application scope"
                  className="inline-flex p-0.5 rounded-xl bg-[#292A35]/6 gap-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filterScope === 'all'}
                    onClick={() => setFilterScope('all')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      filterScope === 'all'
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    All Photos
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={filterScope === 'single'}
                    onClick={() => setFilterScope('single')}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                      filterScope === 'single'
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    Slot {safeSlotIdx + 1} Only
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#5F6274] -mt-2">
                {filterScope === 'all'
                  ? 'Changes apply to every photo in your frame.'
                  : `Changes apply only to Slot ${safeSlotIdx + 1} — mix different looks per photo.`}
              </p>

              {/* Visual 4x2 Filter Preset Grid */}
              <div className="grid grid-cols-4 gap-2">
                {FILTER_PRESETS.map((preset) => {
                  const isActive = highlightedPresetId === preset.id;
                  const previewSrc = activeThumbUrl ?? Object.values(slotThumbUrls)[0];

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={project.photos.length === 0 || (filterScope === 'single' && !activePhoto)}
                      onClick={() => handleSelectPreset(preset)}
                      className={`group rounded-2xl p-1.5 border-2 text-center transition-all disabled:opacity-40 cursor-pointer ${
                        isActive
                          ? 'border-[#FF6B8A] bg-[#FFF5F7]'
                          : 'border-[#292A35]/10 bg-[#FFF9F0]/60 hover:border-[#FF6B8A]/45'
                      }`}
                    >
                      <div className="aspect-square rounded-xl overflow-hidden bg-[#292A35]/8 mb-1.5">
                        {previewSrc ? (
                          <img
                            src={previewSrc}
                            alt={preset.name}
                            referrerPolicy="no-referrer"
                            style={{ filter: preset.cssPreview }}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#FF6B8A]/30 to-[#FFB45B]/30" />
                        )}
                      </div>
                      <span
                        className={`block text-[10px] font-bold leading-tight truncate ${
                          isActive ? 'text-[#D63B5C]' : 'text-[#292A35]'
                        }`}
                      >
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Filter Actions Row (Fine-Tune Toggle, Copy to All, Reset) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowToneSliders((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    showToneSliders
                      ? 'bg-[#FFF5F7] text-[#D63B5C]'
                      : 'bg-[#292A35]/5 text-[#292A35] hover:bg-[#292A35]/10'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  {showToneSliders ? 'Hide Fine-Tune' : 'Fine-Tune Tone'}
                </button>

                <div className="flex items-center gap-2">
                  {filterScope === 'single' && activePhoto && project.photos.length > 1 && (
                    <button
                      type="button"
                      onClick={handleApplyActiveFilterToAll}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82C4] hover:underline cursor-pointer"
                    >
                      <CopyCheck className="w-3.5 h-3.5" />
                      Apply to All
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={project.photos.length === 0}
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-[#5F6274] hover:text-[#D63B5C] disabled:opacity-40 cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              </div>

              {/* Optional Fine-Tune Sliders (Brightness, Contrast, Saturation, Warmth) */}
              {showToneSliders && (activePhoto || (filterScope === 'all' && project.photos.length > 0)) && (
                <div className="pt-3 border-t border-[#292A35]/8 grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-[#5F6274]">
                      <span>Brightness</span>
                      <span className="font-bold text-[#292A35] tabular-nums">
                        {currentFilters.brightness > 0 ? `+${currentFilters.brightness}` : currentFilters.brightness}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={40}
                      value={currentFilters.brightness}
                      onChange={(e) =>
                        applyFilterPatch({ brightness: Number(e.target.value) }, false)
                      }
                      className="w-full"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-[#5F6274]">
                      <span>Contrast</span>
                      <span className="font-bold text-[#292A35] tabular-nums">
                        {currentFilters.contrast > 0 ? `+${currentFilters.contrast}` : currentFilters.contrast}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={40}
                      value={currentFilters.contrast}
                      onChange={(e) =>
                        applyFilterPatch({ contrast: Number(e.target.value) }, false)
                      }
                      className="w-full"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-[#5F6274]">
                      <span>Saturation</span>
                      <span className="font-bold text-[#292A35] tabular-nums">
                        {currentFilters.saturation > 0 ? `+${currentFilters.saturation}` : currentFilters.saturation}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-100}
                      max={80}
                      value={currentFilters.saturation}
                      onChange={(e) =>
                        applyFilterPatch({ saturation: Number(e.target.value) }, false)
                      }
                      className="w-full"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px] text-[#5F6274]">
                      <span>Warmth</span>
                      <span className="font-bold text-[#292A35] tabular-nums">
                        {currentFilters.warmth > 0 ? `+${currentFilters.warmth}` : currentFilters.warmth}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-40}
                      max={40}
                      value={currentFilters.warmth}
                      onChange={(e) =>
                        applyFilterPatch({ warmth: Number(e.target.value) }, false)
                      }
                      className="w-full"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* 3. Active Slot Controls (Retake, Replace, Swap, Rotate, Crop) */}
            <div className="bg-white rounded-3xl border border-[#292A35]/10 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold text-[#292A35] tabular-nums">
                    Slot {safeSlotIdx + 1} Controls
                  </h3>
                  <p className="text-xs text-[#5F6274]">
                    {activePhoto
                      ? 'Retake, replace, reorder, or fine-tune crop'
                      : 'This slot is empty — capture or upload a photo'}
                  </p>
                </div>

                {activePhoto && (
                  <button
                    type="button"
                    onClick={handleResetSlot}
                    className="text-xs font-semibold text-[#5F6274] hover:text-[#D63B5C] cursor-pointer"
                  >
                    Reset Slot
                  </button>
                )}
              </div>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      name: 'capture',
                      projectId: project.id,
                      slotIndex: safeSlotIdx,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFF5F7] border border-[#FF6B8A]/35 text-xs font-semibold text-[#D63B5C] hover:bg-[#FF6B8A] hover:text-white transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  {activePhoto ? 'Retake Photo' : 'Capture Photo'}
                </button>

                <button
                  type="button"
                  onClick={() => replaceInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#292A35]/14 text-xs font-semibold text-[#292A35] hover:border-[#FF6B8A] hover:text-[#D63B5C] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {activePhoto ? 'Replace File' : 'Upload File'}
                </button>

                <input
                  ref={replaceInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleReplaceFile(file);
                      e.target.value = '';
                    }
                  }}
                />

                <button
                  type="button"
                  disabled={!activePhoto}
                  onClick={() =>
                    setSwapSourceSlotId((prev) => (prev === activeSlot.id ? null : activeSlot.id))
                  }
                  className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer ${
                    swapSourceSlotId === activeSlot.id
                      ? 'bg-[#79B9F2] text-white border-[#79B9F2]'
                      : 'bg-white border-[#292A35]/14 text-[#292A35] hover:border-[#79B9F2]'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  Swap Order
                </button>

                <button
                  type="button"
                  disabled={!activePhoto}
                  onClick={handleRotate90}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#292A35]/14 text-xs font-semibold text-[#292A35] hover:border-[#FF6B8A] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Rotate 90° {activePhoto && activePhoto.crop.rotation !== 0 ? `(${activePhoto.crop.rotation}°)` : ''}
                </button>
              </div>

              {/* Order Nudge Buttons */}
              {activePhoto && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-semibold text-[#5F6274]">Reorder Slot</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeSlotIdx === 0}
                      onClick={() => handleMoveSlot(-1)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#292A35]/5 text-xs font-semibold text-[#292A35] hover:bg-[#292A35]/10 disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Earlier
                    </button>
                    <button
                      type="button"
                      disabled={safeSlotIdx === template.slots.length - 1}
                      onClick={() => handleMoveSlot(1)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#292A35]/5 text-xs font-semibold text-[#292A35] hover:bg-[#292A35]/10 disabled:opacity-35 cursor-pointer"
                    >
                      Later
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Basic Crop Reposition Sliders */}
              {activePhoto && (
                <div className="pt-3 border-t border-[#292A35]/8 space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs text-[#5F6274]">
                      <span>Zoom</span>
                      <span className="font-bold text-[#292A35] tabular-nums">
                        {activePhoto.crop.scale.toFixed(2)}×
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.4}
                      step={0.05}
                      value={activePhoto.crop.scale}
                      onChange={(e) =>
                        updatePhotoCrop(activeSlot.id, { scale: Number(e.target.value) }, false)
                      }
                      className="w-full"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs text-[#5F6274]">
                        <span>Pan X</span>
                        <span className="font-bold text-[#292A35] tabular-nums">
                          {Math.round(activePhoto.crop.x)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-120}
                        max={120}
                        step={2}
                        value={activePhoto.crop.x}
                        onChange={(e) =>
                          updatePhotoCrop(activeSlot.id, { x: Number(e.target.value) }, false)
                        }
                        className="w-full"
                      />
                    </label>

                    <label className="block space-y-1">
                      <div className="flex justify-between text-xs text-[#5F6274]">
                        <span>Pan Y</span>
                        <span className="font-bold text-[#292A35] tabular-nums">
                          {Math.round(activePhoto.crop.y)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-120}
                        max={120}
                        step={2}
                        value={activePhoto.crop.y}
                        onChange={(e) =>
                          updatePhotoCrop(activeSlot.id, { y: Number(e.target.value) }, false)
                        }
                        className="w-full"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Step Navigation Actions */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  clearAllPhotos();
                  navigate({ name: 'capture', projectId: project.id });
                }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white border border-[#292A35]/14 text-sm font-semibold text-[#292A35] hover:bg-[#FFF9F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Camera
              </button>

              <button
                type="button"
                disabled={hasMissingSlots}
                onClick={handleContinueToEditor}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
              >
                Continue to Editor
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
