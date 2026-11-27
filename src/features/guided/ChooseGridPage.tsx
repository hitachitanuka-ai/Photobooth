import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Camera } from 'lucide-react';
import { GuidedStepper } from '../../components/navigation/GuidedStepper';
import { TEMPLATE_CATALOG } from '../../lib/templates/catalog';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { FrameCount, TemplateDefinition } from '../../types/project';

const GRID_COUNTS: FrameCount[] = [2, 3, 4, 5, 6, 7, 8];

const GRID_DESCRIPTIONS: Record<FrameCount, string> = {
  2: 'Duo strip, postcard, or Polaroid pair',
  3: 'Classic 3-cut strip or editorial hero',
  4: 'Signature 4-cut strip or 2×2 grid',
  5: 'Spotlight collage or 5-frame mosaic',
  6: '2×3 booth sheet or zine spread',
  7: 'Lucky 7 poster or gallery wall',
  8: 'Double 4-cut strip or party collage',
};

function GridBlueprintMini({
  template,
  selected,
}: {
  template: TemplateDefinition;
  selected: boolean;
}) {
  const { width, height } = template.canvas;
  const maxW = 112;
  const maxH = 122;
  const scale = Math.min(maxW / width, maxH / height);
  const boxW = Math.max(46, Math.round(width * scale));
  const boxH = Math.max(46, Math.round(height * scale));

  return (
    <motion.div
      animate={{ scale: selected ? 1.08 : 1 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`relative rounded-xl border transition-colors shadow-xs ${
        selected
          ? 'bg-white border-[#FF6B8A]/50 shadow-md'
          : 'bg-white border-[#292A35]/12 group-hover:border-[#FF6B8A]/35'
      }`}
      style={{ width: `${boxW}px`, height: `${boxH}px` }}
    >
      {template.slots.map((slot, idx) => {
        const leftPct = (slot.x / width) * 100;
        const topPct = (slot.y / height) * 100;
        const widthPct = (slot.width / width) * 100;
        const heightPct = (slot.height / height) * 100;

        return (
          <div
            key={slot.id}
            className={`absolute flex items-center justify-center rounded-[4px] transition-colors ${
              selected
                ? 'bg-[#FF6B8A]/18 border border-[#FF6B8A]/55 text-[#D63B5C]'
                : 'bg-[#FFF2DB] border border-[#292A35]/10 text-[#5F6274] group-hover:bg-[#FF6B8A]/12'
            }`}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
            }}
          >
            <span className="text-[9px] font-bold tabular-nums leading-none">{idx + 1}</span>
          </div>
        );
      })}
    </motion.div>
  );
}

export function ChooseGridPage({ projectId }: { projectId?: string }) {
  const { navigate } = useAppStore();
  const { project, openProject } = useProjectStore();
  const [selectedCount, setSelectedCount] = useState<FrameCount | null>(
    projectId && project?.id === projectId ? project.frameCount : null
  );

  useEffect(() => {
    if (!projectId) return;
    void openProject(projectId).then((loaded) => {
      if (loaded) {
        setSelectedCount(loaded.frameCount);
      }
    });
  }, [projectId, openProject]);

  const activeProject = projectId && project?.id === projectId ? project : null;

  const handleContinue = () => {
    if (!selectedCount) return;
    navigate({
      name: 'choose-frame',
      frameCount: selectedCount,
      projectId: activeProject?.id,
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <GuidedStepper
        currentStep={1}
        projectId={activeProject?.id}
        frameCount={selectedCount ?? activeProject?.frameCount ?? 4}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-9">
          <p className="text-xs font-bold text-[#D63B5C] mb-2">
            Step 1 of 7 · Photo Layout
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#292A35] [text-wrap:balance] mb-2.5">
            Let&apos;s Create Your Photobooth!
          </h1>
          <p className="text-sm sm:text-base text-[#5F6274]">
            How many moments do you want to capture?
          </p>
        </div>

        {/* Interactive 2-8 Photo Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
          {GRID_COUNTS.map((count) => {
            const templatesForCount = TEMPLATE_CATALOG.filter((t) => t.frameCount === count);
            const primaryTemplate = templatesForCount[0];
            const isSelected = selectedCount === count;

            return (
              <motion.button
                key={count}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.18 }}
                onClick={() => setSelectedCount(count)}
                aria-pressed={isSelected}
                className={`group relative text-left rounded-3xl p-5 border-2 transition-colors flex flex-col items-center cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFF5F7] border-[#FF6B8A] shadow-md'
                    : 'bg-white border-[#292A35]/10 hover:border-[#FF6B8A]/45 hover:bg-[#FFFDF9]'
                }`}
              >
                {/* Selected checkmark */}
                <span
                  className={`absolute top-3.5 right-3.5 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-[#FF6B8A] text-white scale-100 opacity-100'
                      : 'bg-[#292A35]/6 text-transparent scale-90 opacity-0 group-hover:opacity-60'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                </span>

                {/* Visual Grid Miniature */}
                <div className="h-[144px] w-full flex items-center justify-center rounded-2xl bg-[#FFF9F0] border border-[#292A35]/6 mb-4">
                  {primaryTemplate && (
                    <GridBlueprintMini template={primaryTemplate} selected={isSelected} />
                  )}
                </div>

                {/* Label & Unboxed Metadata */}
                <div className="w-full text-center">
                  <div
                    className={`font-display text-lg font-bold tabular-nums transition-colors ${
                      isSelected ? 'text-[#D63B5C]' : 'text-[#292A35]'
                    }`}
                  >
                    {count} Photos
                  </div>
                  <div className="text-xs text-[#5F6274] mt-0.5 tabular-nums">
                    {count} slots · {templatesForCount.length} layouts
                  </div>
                  <p className="text-[11px] text-[#5F6274]/85 mt-1.5 leading-snug line-clamp-2">
                    {GRID_DESCRIPTIONS[count]}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Sticky / Bottom Action Bar */}
        <div className="mt-auto pt-6 border-t border-[#292A35]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate({ name: 'landing' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#292A35]/14 text-sm font-semibold text-[#292A35] hover:bg-[#FFF2DB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="text-center sm:text-right">
              {selectedCount ? (
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#292A35] tabular-nums">
                  <Camera className="w-4 h-4 text-[#FF6B8A] shrink-0" />
                  <span>
                    {selectedCount} moments ready to capture
                    {activeProject && activeProject.photos.length > 0
                      ? ` · ${activeProject.photos.length} saved photo${activeProject.photos.length > 1 ? 's' : ''} preserved`
                      : ''}
                  </span>
                </div>
              ) : (
                <span className="text-sm text-[#5F6274]">
                  Select a photo count above to continue
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!selectedCount}
              onClick={handleContinue}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Continue to Frame Selection
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
