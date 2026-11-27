import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Repeat,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GuidedStepper } from '../../components/navigation/GuidedStepper';
import { AnimatedFramePlayer } from '../../components/preview/AnimatedFramePlayer';
import { renderCompositionToCanvas } from '../../lib/canvas/renderEngine';
import { DEFAULT_BOOMERANG_MS } from '../../lib/export/exportEngine';
import { getTemplateById } from '../../lib/templates/catalog';
import { getFrameThemeById } from '../../lib/frames/frameThemes';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';

type StageBackdrop = 'neutral' | 'cream' | 'white' | 'dark';

const BACKDROP_OPTIONS: Array<{ id: StageBackdrop; label: string; className: string }> = [
  { id: 'neutral', label: 'Studio Grid', className: 'studio-canvas-bg' },
  { id: 'cream', label: 'Warm Cream', className: 'bg-[#FFF5E6]' },
  { id: 'white', label: 'Pure White', className: 'bg-white' },
  { id: 'dark', label: 'Dark Gallery', className: 'bg-[#171821]' },
];

export function PreviewStudioPage({ projectId }: { projectId: string }) {
  const { navigate } = useAppStore();
  const { project, openProject } = useProjectStore();

  const [previewMode, setPreviewMode] = useState<'static' | 'sequence' | 'boomerang'>('static');
  const [sequenceFrameMs, setSequenceFrameMs] = useState<number>(180);
  const [boomerangDurationMs, setBoomerangDurationMs] = useState<number>(DEFAULT_BOOMERANG_MS);
  const [backdrop, setBackdrop] = useState<StageBackdrop>('neutral');
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [staticDataUrl, setStaticDataUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(true);

  useEffect(() => {
    void openProject(projectId);
  }, [projectId, openProject]);

  useEffect(() => {
    if (!project) return;
    let alive = true;
    setIsRendering(true);

    void renderCompositionToCanvas(project, { targetWidth: 1080 })
      .then((canvas) => {
        if (!alive) return;
        setStaticDataUrl(canvas.toDataURL('image/png'));
        setIsRendering(false);
      })
      .catch(() => {
        if (alive) setIsRendering(false);
      });

    return () => {
      alive = false;
    };
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#5F6274]">
        Loading final preview…
      </div>
    );
  }

  const template = getTemplateById(project.templateId);
  const theme = getFrameThemeById(project.frameStyle.overlayThemeId);
  const activeBackdrop =
    BACKDROP_OPTIONS.find((b) => b.id === backdrop) ?? BACKDROP_OPTIONS[0];
  const hasPhotos = project.photos.length > 0;

  const currentZoomNum = zoomMode === 'fit' ? 1 : zoomMode;
  const handleZoomOut = () => {
    const next = Math.max(0.5, Number((currentZoomNum - 0.25).toFixed(2)));
    setZoomMode(next);
  };
  const handleZoomIn = () => {
    const next = Math.min(2, Number((currentZoomNum + 0.25).toFixed(2)));
    setZoomMode(next);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <GuidedStepper
        currentStep={6}
        projectId={project.id}
        frameCount={project.frameCount}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-7 sm:py-8">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold text-[#D63B5C] mb-1">
              Step 6 of 7 · Final Review
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#292A35] truncate">
              Final Preview
            </h1>
            <p className="text-xs sm:text-sm text-[#5F6274] mt-0.5">
              Inspect your finished RayaStudio design in Static Print, Live GIF Sequence, or 2–3s Boomerang.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate({ name: 'editor', projectId: project.id })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#292A35]/14 text-sm font-semibold text-[#292A35] hover:bg-[#FFF9F0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Editor
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'export', projectId: project.id })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download My Photobooth
            </button>
          </div>
        </div>

        {/* Preview Controls Toolbar: Mode + Speed/Duration + Backdrop + Zoom */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          {/* Format Preview Mode */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex p-1 rounded-xl bg-[#292A35]/6 gap-1">
              <button
                type="button"
                onClick={() => setPreviewMode('static')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  previewMode === 'static'
                    ? 'bg-white text-[#292A35] shadow-xs'
                    : 'text-[#5F6274] hover:text-[#292A35]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Static Print
              </button>
              <button
                type="button"
                disabled={!hasPhotos}
                onClick={() => setPreviewMode('sequence')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer ${
                  previewMode === 'sequence'
                    ? 'bg-white text-[#292A35] shadow-xs'
                    : 'text-[#5F6274] hover:text-[#292A35]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                GIF Sequence
              </button>
              <button
                type="button"
                disabled={!hasPhotos}
                onClick={() => setPreviewMode('boomerang')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer ${
                  previewMode === 'boomerang'
                    ? 'bg-white text-[#292A35] shadow-xs'
                    : 'text-[#5F6274] hover:text-[#292A35]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                Boomerang
              </button>
            </div>

            {previewMode === 'sequence' && (
              <div className="inline-flex p-1 rounded-xl bg-[#292A35]/5 gap-1">
                {[
                  { ms: 120, label: 'Fast' },
                  { ms: 180, label: 'Normal' },
                  { ms: 260, label: 'Smooth' },
                ].map((spd) => (
                  <button
                    key={spd.ms}
                    type="button"
                    onClick={() => setSequenceFrameMs(spd.ms)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      sequenceFrameMs === spd.ms
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274]'
                    }`}
                  >
                    {spd.label}
                  </button>
                ))}
              </div>
            )}

            {previewMode === 'boomerang' && (
              <div className="inline-flex p-1 rounded-xl bg-[#292A35]/5 gap-1">
                {[
                  { ms: 2000, label: '2.0s' },
                  { ms: 2500, label: '2.5s' },
                  { ms: 3000, label: '3.0s' },
                ].map((dur) => (
                  <button
                    key={dur.ms}
                    type="button"
                    onClick={() => setBoomerangDurationMs(dur.ms)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                      boomerangDurationMs === dur.ms
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274]'
                    }`}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Backdrop & Zoom Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#292A35]/6">
              {BACKDROP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBackdrop(opt.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    backdrop === opt.id
                      ? 'bg-white text-[#292A35] shadow-xs'
                      : 'text-[#5F6274] hover:text-[#292A35]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#292A35]/12">
              <button
                type="button"
                title="Zoom out"
                onClick={handleZoomOut}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Fit to screen"
                onClick={() => setZoomMode('fit')}
                className={`px-2.5 h-8 rounded-lg text-xs font-bold tabular-nums inline-flex items-center gap-1 cursor-pointer ${
                  zoomMode === 'fit'
                    ? 'bg-[#FFF5F7] text-[#D63B5C]'
                    : 'text-[#292A35] hover:bg-[#292A35]/6'
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                {zoomMode === 'fit' ? 'Fit' : `${Math.round(zoomMode * 100)}%`}
              </button>
              <button
                type="button"
                title="Zoom in"
                onClick={handleZoomIn}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Preview Stage + Project Summary */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Preview Canvas */}
          <div
            className={`lg:col-span-9 rounded-3xl border border-[#292A35]/10 p-6 sm:p-10 flex flex-col items-center justify-center min-h-[500px] overflow-auto transition-colors ${activeBackdrop.className}`}
          >
            {previewMode === 'static' ? (
              isRendering ? (
                <div className="flex items-center gap-2 text-sm text-[#5F6274]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#FF6B8A]" />
                  Rendering high-resolution preview…
                </div>
              ) : staticDataUrl ? (
                <img
                  src={staticDataUrl}
                  alt="Rendered photobooth composition preview"
                  style={
                    zoomMode === 'fit'
                      ? undefined
                      : {
                          transform: `scale(${zoomMode})`,
                          transformOrigin: 'center top',
                        }
                  }
                  className={`${
                    zoomMode === 'fit' ? 'max-h-[66vh] w-auto' : 'max-h-[60vh] w-auto'
                  } rounded-xl shadow-2xl border border-[#292A35]/12 transition-transform duration-200`}
                />
              ) : (
                <p className="text-sm text-[#5F6274]">Unable to generate preview.</p>
              )
            ) : (
              <div className="flex flex-col items-center">
                <AnimatedFramePlayer
                  project={project}
                  mode={previewMode}
                  sequenceFrameMs={sequenceFrameMs}
                  boomerangDurationMs={boomerangDurationMs}
                  zoomScale={zoomMode === 'fit' ? 1 : zoomMode}
                  maxHeightClass={zoomMode === 'fit' ? 'max-h-[64vh]' : 'max-h-[58vh]'}
                />
                <p
                  className={`mt-4 text-xs text-center tabular-nums ${
                    backdrop === 'dark' ? 'text-white/75' : 'text-[#5F6274]'
                  }`}
                >
                  {previewMode === 'boomerang'
                    ? `${(boomerangDurationMs / 1000).toFixed(1)}s Boomerang loop · All ${project.photos.length} photos inside your ${theme.name} frame`
                    : `Live GIF Sequence · All ${project.photos.length} photos moving together inside your ${theme.name} frame`}
                </p>
              </div>
            )}
          </div>

          {/* Right: Clean Project Information Summary */}
          <aside className="lg:col-span-3 bg-white rounded-3xl border border-[#292A35]/10 p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#292A35]">
                Project Summary
              </h2>
              <p className="text-xs text-[#5F6274] mt-0.5 truncate">{project.name}</p>
            </div>

            <dl className="space-y-2.5 text-xs border-t border-[#292A35]/8 pt-3.5">
              <div className="flex justify-between gap-2">
                <dt className="text-[#5F6274]">Layout</dt>
                <dd className="font-bold text-[#292A35] text-right">{template.name}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5F6274]">Frame Style</dt>
                <dd className="font-bold text-[#292A35] text-right">{theme.name}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5F6274]">Photos</dt>
                <dd className="font-bold text-[#292A35] tabular-nums">
                  {project.photos.length} / {project.frameCount} filled
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5F6274]">Dimensions</dt>
                <dd className="font-bold text-[#292A35] tabular-nums">
                  {project.canvas.width} × {project.canvas.height}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5F6274]">Decorations</dt>
                <dd className="font-bold text-[#292A35] tabular-nums">
                  {project.elements.length} layer{project.elements.length === 1 ? '' : 's'}
                </dd>
              </div>
            </dl>

            <div className="pt-3 border-t border-[#292A35]/8 space-y-2">
              <button
                type="button"
                onClick={() => navigate({ name: 'export', projectId: project.id })}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#FF6B8A] text-white text-xs font-semibold hover:bg-[#E85272] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download My Photobooth
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'editor', projectId: project.id })}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#292A35]/12 text-xs font-semibold text-[#5F6274] hover:text-[#292A35] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Editor
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
