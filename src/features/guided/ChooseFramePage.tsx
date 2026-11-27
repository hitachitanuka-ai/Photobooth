import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Check, EyeOff, Eye } from 'lucide-react';
import { GuidedStepper } from '../../components/navigation/GuidedStepper';
import { TemplatePreviewThumb } from '../../components/templates/TemplatePreviewThumb';
import { TemplateSwitchModal } from '../../components/modals/TemplateSwitchModal';
import {
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_LABELS,
} from '../../lib/templates/catalog';
import { analyzeTemplateSwitch } from '../../lib/templates/switching';
import {
  FRAME_THEMES,
  getFrameThemeById,
  type FrameThemeDefinition,
} from '../../lib/frames/frameThemes';
import { SAMPLE_STUDIO_PHOTOS } from '../../constants/assets';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { FrameCount, Orientation, TemplateDefinition } from '../../types/project';

type GuidedFrameFilter = 'all' | 'classic' | 'retro' | 'playful' | 'cute';

const CATEGORY_TABS: Array<{ id: GuidedFrameFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'classic', label: 'Classic' },
  { id: 'retro', label: 'Retro' },
  { id: 'playful', label: 'Playful' },
  { id: 'cute', label: 'Cute' },
];

const RETRO_THEME_IDS = new Set([
  'vintage-news-music',
  'boarding-green',
  'boarding-maroon',
  'kpop-street-noir',
  'retro-ticket',
  'type-daily-snap',
  'type-groovy-sunset',
]);

const PLAYFUL_THEME_IDS = new Set([
  'colorblock-hangtag',
  'kawaii-pop-arcade',
  'type-good-times',
]);

const CUTE_THEME_IDS = new Set(['receipt-happiness']);

function mapThemeToGuidedCategory(theme: FrameThemeDefinition): Exclude<GuidedFrameFilter, 'all'> {
  if (CUTE_THEME_IDS.has(theme.id) || theme.category === 'cute') return 'cute';
  if (PLAYFUL_THEME_IDS.has(theme.id) || theme.category === 'party') return 'playful';
  if (RETRO_THEME_IDS.has(theme.id) || theme.category === 'retro') return 'retro';
  return 'classic';
}

const GUIDED_CATEGORY_LABELS: Record<Exclude<GuidedFrameFilter, 'all'>, string> = {
  classic: 'Classic & Minimalist',
  retro: 'Retro, Film & Y2K',
  playful: 'Playful & Party',
  cute: 'Cute & Funny',
};

function getThemeSwatches(theme: FrameThemeDefinition): string[] {
  const bg = theme.recommendedBackground;
  const swatches: string[] = [];
  if (bg.type === 'gradient' && bg.gradientColors) {
    swatches.push(bg.gradientColors[0], bg.gradientColors[1]);
  } else if (bg.color) {
    swatches.push(bg.color);
  }
  if (theme.recommendedFrameStyle.borderColor) {
    swatches.push(theme.recommendedFrameStyle.borderColor);
  }
  return Array.from(new Set(swatches)).slice(0, 3);
}

export function ChooseFramePage({
  frameCount,
  projectId,
}: {
  frameCount: FrameCount;
  projectId?: string;
}) {
  const { navigate, notify } = useAppStore();
  const { project, openProject, createProject, switchTemplate, applyFrameTheme, setFrameStyle } =
    useProjectStore();

  const compatibleTemplates = useMemo(
    () => TEMPLATE_CATALOG.filter((t) => t.frameCount === frameCount),
    [frameCount]
  );

  const availableOrientations = useMemo(() => {
    const set = new Set<Orientation>(compatibleTemplates.map((t) => t.canvas.orientation));
    return (['portrait', 'landscape', 'square'] as Orientation[]).filter((o) => set.has(o));
  }, [compatibleTemplates]);

  const [categoryFilter, setCategoryFilter] = useState<GuidedFrameFilter>('all');
  const [orientationFilter, setOrientationFilter] = useState<Orientation | 'all'>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    compatibleTemplates[0]?.id ?? TEMPLATE_CATALOG[0].id
  );
  const [selectedThemeId, setSelectedThemeId] = useState<string>('receipt-happiness');
  const [hideBrandMark, setHideBrandMark] = useState(false);
  const [pendingSwitchTpl, setPendingSwitchTpl] = useState<TemplateDefinition | null>(null);
  const [isContinuing, setIsContinuing] = useState(false);
  const [isPreviewScrolledOut, setIsPreviewScrolledOut] = useState(false);

  const previewSectionRef = useRef<HTMLElement | null>(null);

  // Detect when top preview scrolls out of viewport to reveal a subtle quick bar
  useEffect(() => {
    const el = previewSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPreviewScrolledOut(!entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sync existing project when returning to Step 2
  useEffect(() => {
    if (!projectId) return;
    void openProject(projectId).then((loaded) => {
      if (!loaded) return;
      if (loaded.frameCount === frameCount) {
        setSelectedTemplateId(loaded.templateId);
      } else {
        setSelectedTemplateId(compatibleTemplates[0]?.id ?? TEMPLATE_CATALOG[0].id);
      }
      if (loaded.frameStyle.overlayThemeId) {
        setSelectedThemeId(loaded.frameStyle.overlayThemeId);
      }
      setHideBrandMark(Boolean(loaded.frameStyle.hideBrandMark));
    });
  }, [projectId, frameCount, compatibleTemplates, openProject]);

  // Reset selected layout if frameCount changes without an active matching template
  useEffect(() => {
    if (!compatibleTemplates.some((t) => t.id === selectedTemplateId)) {
      setSelectedTemplateId(compatibleTemplates[0]?.id ?? TEMPLATE_CATALOG[0].id);
    }
  }, [compatibleTemplates, selectedTemplateId]);

  const activeProject = projectId && project?.id === projectId ? project : null;

  const filteredTemplatesByOrientation = useMemo(() => {
    if (orientationFilter === 'all') return compatibleTemplates;
    return compatibleTemplates.filter((t) => t.canvas.orientation === orientationFilter);
  }, [compatibleTemplates, orientationFilter]);

  // Ensure active template matches chosen orientation filter
  useEffect(() => {
    if (
      filteredTemplatesByOrientation.length > 0 &&
      !filteredTemplatesByOrientation.some((t) => t.id === selectedTemplateId)
    ) {
      setSelectedTemplateId(filteredTemplatesByOrientation[0].id);
    }
  }, [filteredTemplatesByOrientation, selectedTemplateId]);

  const activeTemplate =
    compatibleTemplates.find((t) => t.id === selectedTemplateId) ?? compatibleTemplates[0];

  const filteredThemes = useMemo(() => {
    if (categoryFilter === 'all') return FRAME_THEMES;
    return FRAME_THEMES.filter((theme) => mapThemeToGuidedCategory(theme) === categoryFilter);
  }, [categoryFilter]);

  const selectedTheme = getFrameThemeById(selectedThemeId);
  const selectedThemeCategory = mapThemeToGuidedCategory(selectedTheme);
  const selectedSwatches = getThemeSwatches(selectedTheme);

  const previewSamples = useMemo(() => {
    const baseSamples = SAMPLE_STUDIO_PHOTOS.slice(0, 3).map((s) => s.url);
    return Array.from({ length: frameCount }, (_, i) => baseSamples[i % baseSamples.length]);
  }, [frameCount]);

  const finalizeAndGoToCamera = async (keepPhotoIds?: string[]) => {
    setIsContinuing(true);
    try {
      if (activeProject) {
        if (activeProject.templateId !== activeTemplate.id) {
          switchTemplate(activeTemplate, keepPhotoIds, false);
        }
        applyFrameTheme(selectedTheme.id);
        setFrameStyle({ hideBrandMark }, false);
        navigate({ name: 'capture', projectId: activeProject.id });
      } else {
        const created = await createProject(
          activeTemplate.id,
          `${selectedTheme.name} · ${frameCount} Photos`,
          selectedTheme.id
        );
        if (hideBrandMark) {
          setFrameStyle({ hideBrandMark: true }, false);
        }
        navigate({ name: 'capture', projectId: created.id });
      }
    } catch {
      notify('Could not apply frame design. Please try again.', 'error');
    } finally {
      setIsContinuing(false);
    }
  };

  const handleContinueToCamera = () => {
    if (activeProject && activeProject.templateId !== activeTemplate.id) {
      const analysis = analyzeTemplateSwitch(activeProject, activeTemplate);
      if (analysis.requiresConfirmation) {
        setPendingSwitchTpl(activeTemplate);
        return;
      }
    }
    void finalizeAndGoToCamera();
  };

  const scrollToTopPreview = () => {
    previewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <GuidedStepper
        currentStep={2}
        projectId={activeProject?.id}
        frameCount={frameCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 pb-24">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-bold text-[#D63B5C] mb-1 tabular-nums">
              Step 2 of 7 · {frameCount} Photo Slots Selected
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#292A35] [text-wrap:balance]">
              Choose Your Frame
            </h1>
            <p className="text-sm text-[#5F6274] mt-0.5">
              Find the perfect style for your moments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate({ name: 'choose-grid', projectId: activeProject?.id })}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#292A35]/12 text-xs font-semibold text-[#5F6274] hover:text-[#292A35] hover:bg-[#FFF9F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Change Grid ({frameCount} Photos)
          </button>
        </div>

        {/* TOP SPOTLIGHT: Enlarged Selected Frame Preview */}
        <section
          ref={previewSectionRef}
          aria-label="Selected frame preview"
          className="scroll-mt-20 bg-white rounded-3xl border border-[#292A35]/10 p-5 sm:p-6 mb-8"
        >
          <div className="grid md:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left: Crisp Full-Visibility Preview Stage */}
            <div className="md:col-span-5 lg:col-span-5 rounded-2xl studio-canvas-bg border border-[#292A35]/8 p-5 sm:p-6 flex items-center justify-center min-h-[260px] sm:min-h-[320px]">
              <TemplatePreviewThumb
                template={activeTemplate}
                maxWidth={300}
                maxHeight={296}
                sampleImages={previewSamples}
                backgroundOverride={selectedTheme.recommendedBackground}
                borderRadiusOverride={selectedTheme.recommendedFrameStyle.borderRadius}
                borderWidthOverride={selectedTheme.recommendedFrameStyle.borderWidth}
                borderColorOverride={selectedTheme.recommendedFrameStyle.borderColor}
                overlayThemeIdOverride={selectedTheme.id}
                hideBrandMarkOverride={hideBrandMark}
              />
            </div>

            {/* Right: Frame Info, Layout Variations & Continue Action */}
            <div className="md:col-span-7 lg:col-span-7 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between gap-3 mb-1.5">
                  <span className="text-xs font-bold text-[#D63B5C]">
                    Selected Frame Preview
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {selectedSwatches.map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        className="w-4 h-4 rounded-full border border-white ring-1 ring-[#292A35]/18"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#292A35] leading-tight">
                  {selectedTheme.name}
                </h2>
                <p className="text-sm text-[#5F6274] mt-1">
                  {selectedTheme.tagline}
                </p>

                {/* Clean Unboxed Specs Row */}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5F6274] tabular-nums">
                  <span className="font-semibold text-[#292A35]">
                    {GUIDED_CATEGORY_LABELS[selectedThemeCategory]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{frameCount} photo slots</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">
                    {TEMPLATE_CATEGORY_LABELS[activeTemplate.category]} ({activeTemplate.canvas.orientation})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeTemplate.canvas.width} × {activeTemplate.canvas.height} px
                  </span>
                </div>
              </div>

              {/* Layout Variation Picker for chosen frameCount */}
              {filteredTemplatesByOrientation.length > 1 && (
                <div className="pt-3 border-t border-[#292A35]/8">
                  <div className="text-xs font-semibold text-[#5F6274] mb-2">
                    {frameCount}-Photo Layout Variation
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {filteredTemplatesByOrientation.map((tpl) => {
                      const active = tpl.id === activeTemplate.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#292A35] text-white border-[#292A35]'
                              : 'bg-[#FFF9F0] text-[#292A35] border-[#292A35]/12 hover:border-[#FF6B8A]/50'
                          }`}
                        >
                          {tpl.name} ·{' '}
                          <span className="capitalize opacity-80">{tpl.canvas.orientation}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actions Row + Optional RayaStudio Brand Toggle */}
              <div className="pt-3 border-t border-[#292A35]/8 flex flex-wrap items-center justify-between gap-3">
                {selectedTheme.hasBrandText ? (
                  <button
                    type="button"
                    onClick={() => setHideBrandMark((v) => !v)}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFF9F0] border border-[#292A35]/10 text-xs font-semibold text-[#292A35] hover:border-[#FF6B8A]/50 transition-colors cursor-pointer"
                  >
                    {hideBrandMark ? (
                      <EyeOff className="w-3.5 h-3.5 text-[#5F6274]" />
                    ) : (
                      <Eye className="w-3.5 h-3.5 text-[#D63B5C]" />
                    )}
                    <span>RayaStudio Text:</span>
                    <span className={hideBrandMark ? 'text-[#5F6274]' : 'text-[#207751]'}>
                      {hideBrandMark ? 'Hidden' : 'Visible'}
                    </span>
                  </button>
                ) : (
                  <span className="text-xs text-[#5F6274]">
                    Clean frame design without brand watermark
                  </span>
                )}

                <button
                  type="button"
                  disabled={isContinuing}
                  onClick={handleContinueToCamera}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] disabled:opacity-50 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue to Camera
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar Directly Above Full-Width Frame Gallery */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Frame style categories"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#292A35]/6"
            >
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={categoryFilter === tab.id}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === tab.id
                      ? 'bg-white text-[#292A35] shadow-xs'
                      : 'text-[#5F6274] hover:text-[#292A35]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Orientation Filter */}
            {availableOrientations.length > 1 && (
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#292A35]/6">
                <button
                  type="button"
                  onClick={() => setOrientationFilter('all')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    orientationFilter === 'all'
                      ? 'bg-white text-[#292A35] shadow-xs'
                      : 'text-[#5F6274] hover:text-[#292A35]'
                  }`}
                >
                  All Orientations
                </button>
                {availableOrientations.map((orient) => (
                  <button
                    key={orient}
                    type="button"
                    onClick={() => setOrientationFilter(orient)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      orientationFilter === orient
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    {orient}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="text-xs font-semibold text-[#5F6274] tabular-nums whitespace-nowrap">
            {filteredThemes.length} frame style{filteredThemes.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Full-Width Responsive Frame Style Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredThemes.map((theme) => {
            const isSelected = selectedTheme.id === theme.id;
            const guidedCat = mapThemeToGuidedCategory(theme);
            const swatches = getThemeSwatches(theme);

            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSelectedThemeId(theme.id)}
                aria-pressed={isSelected}
                className={`group text-left rounded-3xl p-4 border-2 transition-all flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFF5F7] border-[#FF6B8A] shadow-md'
                    : 'bg-white border-[#292A35]/10 hover:border-[#FF6B8A]/45'
                }`}
              >
                {/* Live Frame + Grid Preview */}
                <div className="relative h-[220px] w-full flex items-center justify-center rounded-2xl bg-[#FFF9F0] border border-[#292A35]/6 mb-3.5 overflow-hidden p-3">
                  <div className="transition-transform duration-200 group-hover:scale-[1.03]">
                    <TemplatePreviewThumb
                      template={activeTemplate}
                      maxWidth={172}
                      maxHeight={194}
                      sampleImages={previewSamples}
                      backgroundOverride={theme.recommendedBackground}
                      borderRadiusOverride={theme.recommendedFrameStyle.borderRadius}
                      borderWidthOverride={theme.recommendedFrameStyle.borderWidth}
                      borderColorOverride={theme.recommendedFrameStyle.borderColor}
                      overlayThemeIdOverride={theme.id}
                      hideBrandMarkOverride={hideBrandMark}
                    />
                  </div>

                  {isSelected && (
                    <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#FF6B8A] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                    </span>
                  )}
                </div>

                {/* Metadata & Action */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-[#292A35] truncate">
                        {theme.name}
                      </div>
                      <div className="text-[11px] text-[#5F6274] mt-0.5 tabular-nums truncate">
                        {GUIDED_CATEGORY_LABELS[guidedCat]} · {frameCount} slots
                      </div>
                    </div>

                    {/* Color Character Swatches */}
                    <div className="flex items-center -space-x-1 shrink-0 pt-0.5" aria-hidden="true">
                      {swatches.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          className="w-3.5 h-3.5 rounded-full border border-white ring-1 ring-[#292A35]/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#292A35]/8 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#5F6274] truncate">{theme.tagline}</span>
                    <span
                      className={`text-xs font-bold whitespace-nowrap shrink-0 ${
                        isSelected ? 'text-[#D63B5C]' : 'text-[#292A35] group-hover:text-[#D63B5C]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Subtle Floating Action Bar when scrolled below the top preview */}
      {isPreviewScrolledOut && (
        <div className="fixed bottom-4 inset-x-4 z-30 flex justify-center pointer-events-none">
          <div className="pointer-events-auto max-w-2xl w-full bg-white/95 backdrop-blur-md border border-[#292A35]/14 rounded-2xl shadow-xl px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3">
              <button
                type="button"
                onClick={scrollToTopPreview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF9F0] border border-[#292A35]/10 text-xs font-semibold text-[#292A35] hover:border-[#FF6B8A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 text-[#D63B5C]" />
                View Preview
              </button>
              <div className="min-w-0 hidden sm:block">
                <div className="text-xs font-bold text-[#292A35] truncate">
                  {selectedTheme.name}
                </div>
                <div className="text-[11px] text-[#5F6274] truncate tabular-nums">
                  {activeTemplate.name} · {frameCount} slots
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isContinuing}
              onClick={handleContinueToCamera}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B8A] text-white text-xs font-semibold hover:bg-[#E85272] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue to Camera
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {pendingSwitchTpl && activeProject && (
        <TemplateSwitchModal
          targetTemplate={pendingSwitchTpl}
          photos={activeProject.photos}
          onCancel={() => setPendingSwitchTpl(null)}
          onConfirm={(keepIds) => {
            setPendingSwitchTpl(null);
            void finalizeAndGoToCamera(keepIds);
          }}
        />
      )}
    </div>
  );
}
