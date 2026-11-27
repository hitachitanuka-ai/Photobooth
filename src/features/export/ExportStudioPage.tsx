import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cloud,
  Download,
  Film,
  Image as ImageIcon,
  Plus,
  Repeat,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
} from 'lucide-react';
import { GuidedStepper } from '../../components/navigation/GuidedStepper';
import { AnimatedFramePlayer } from '../../components/preview/AnimatedFramePlayer';
import { SOCIAL_LINKS, SocialFollowLinks } from '../../components/social/SocialFollowLinks';
import {
  BOOMERANG_MAX_MS,
  BOOMERANG_MIN_MS,
  DEFAULT_BOOMERANG_MS,
  clampBoomerangDurationMs,
  exportAnimatedGif,
  exportStaticImage,
  resolveExportDimensions,
  resolveGifExportDimensions,
  triggerBlobDownload,
  type ExportResult,
} from '../../lib/export/exportEngine';
import { renderCompositionToCanvas } from '../../lib/canvas/renderEngine';
import { recordCloudExport } from '../../services/firebase/cloudService';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { ExportFormat, ExportOptions, ResolutionPreset } from '../../types/project';

export function ExportStudioPage({ projectId }: { projectId: string }) {
  const { navigate, identity, connectGoogleAccount, notify } = useAppStore();
  const { project, openProject, syncNow, syncStatus } = useProjectStore();

  const [options, setOptions] = useState<ExportOptions>({
    format: 'png',
    resolutionPreset: 'high',
    customWidth: 1600,
    customHeight: 2400,
    jpgQuality: 0.92,
    transparentBackground: false,
    gifFrameDurationMs: 180,
    boomerangDurationMs: DEFAULT_BOOMERANG_MS,
    gifLoop: true,
    gifWidth: 480,
  });

  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState({ percent: 0, stage: '' });
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ExportResult | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [liveStaticPreviewUrl, setLiveStaticPreviewUrl] = useState<string | null>(null);
  const [isLivePreviewLoading, setIsLivePreviewLoading] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    void openProject(projectId);
  }, [projectId]);

  useEffect(() => {
    return () => {
      if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
    };
  }, [resultPreviewUrl]);

  // Render live static preview automatically whenever project or PNG transparency changes
  const useTransparent = options.format === 'png' && options.transparentBackground;
  useEffect(() => {
    if (!project) return;
    let alive = true;
    setIsLivePreviewLoading(true);
    void renderCompositionToCanvas(project, {
      targetWidth: 640,
      transparentBackground: useTransparent,
    })
      .then((canvas) => {
        if (!alive) return;
        setLiveStaticPreviewUrl(canvas.toDataURL('image/png'));
        setIsLivePreviewLoading(false);
      })
      .catch(() => {
        if (alive) setIsLivePreviewLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [project, useTransparent]);

  const isGif = options.format === 'gif-sequence' || options.format === 'gif-boomerang';
  const isBoomerang = options.format === 'gif-boomerang';
  const boomerangMs = clampBoomerangDurationMs(options.boomerangDurationMs);

  if (!project) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#5F6274]">
        Loading export studio…
      </div>
    );
  }

  const dims = resolveExportDimensions(project, options);
  const gifDims = resolveGifExportDimensions(project, options.gifWidth);

  const handleGenerateAndDownload = async () => {
    setError(null);
    setIsExporting(true);
    setProgress({ percent: 5, stage: 'Preparing snapshot…' });
    abortRef.current = new AbortController();

    try {
      const result = isGif
        ? await exportAnimatedGif(project, options, setProgress, abortRef.current.signal)
        : await exportStaticImage(project, options, setProgress);

      if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
      const previewUrl = URL.createObjectURL(result.blob);
      setResultPreviewUrl(previewUrl);
      setLastResult(result);

      triggerBlobDownload(result.blob, result.filename);
      notify(`Downloaded ${result.filename} for free!`, 'success');

      // Optionally log export metadata to cloud when user is signed in
      if (identity?.mode === 'connected') {
        void recordCloudExport(project.id, options.format, result.width, result.height).catch(
          () => {}
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Export failed.';
      setError(msg);
      notify(msg, 'error');
    } finally {
      setIsExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const formatCards: Array<{
    id: ExportFormat;
    title: string;
    desc: string;
    icon: typeof ImageIcon;
  }> = [
    { id: 'png', title: 'PNG Print', desc: 'Lossless static image + transparency option', icon: ImageIcon },
    { id: 'jpg', title: 'JPG Share', desc: 'Compact static image with quality control', icon: ImageIcon },
    {
      id: 'gif-sequence',
      title: 'GIF Sequence',
      desc: 'All photos animate live together inside your full frame',
      icon: Film,
    },
    {
      id: 'gif-boomerang',
      title: 'GIF Boomerang',
      desc: '2–3s forward & reverse loop inside your full frame',
      icon: Repeat,
    },
  ];

  const handleSaveToCloud = async () => {
    if (identity?.mode !== 'connected') {
      await connectGoogleAccount();
    }
    await syncNow(false);
    notify('Project saved to your cloud workspace!', 'success');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <GuidedStepper
        currentStep={7}
        projectId={project.id}
        frameCount={project.frameCount}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-7 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'preview', projectId: project.id })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#292A35]/12 text-sm font-semibold text-[#292A35] hover:bg-[#FFF9F0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Preview
            </button>
            <div>
              <p className="text-xs font-bold text-[#D63B5C]">Step 7 of 7 · Export &amp; Download</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#292A35]">
                Export Studio
              </h1>
              <p className="text-xs text-[#5F6274]">
                100% free downloads · Full frame preserved · No sign-up required
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate({ name: 'editor', projectId: project.id })}
            className="text-xs font-semibold text-[#5F6274] hover:text-[#292A35] transition-colors cursor-pointer"
          >
            Return to Editor
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Configuration */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#292A35]/10 p-6 space-y-6">
            {/* Format Picker */}
            <div>
              <h2 className="font-display text-lg font-bold text-[#292A35] mb-3">
                1. Output Format
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {formatCards.map((card) => {
                  const Icon = card.icon;
                  const active = options.format === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setOptions((prev) => ({ ...prev, format: card.id }));
                        setLastResult(null);
                      }}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#FF6B8A] bg-[#FFF9F0]'
                          : 'border-[#292A35]/10 hover:border-[#292A35]/25'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className={`w-4 h-4 ${active ? 'text-[#D63B5C]' : 'text-[#5F6274]'}`} />
                        <span className="font-display font-bold text-sm text-[#292A35]">
                          {card.title}
                        </span>
                      </div>
                      <p className="text-xs text-[#5F6274] leading-snug">{card.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Static Image Options */}
            {!isGif && (
              <div className="space-y-4 pt-4 border-t border-[#292A35]/8">
                <h2 className="font-display text-lg font-bold text-[#292A35]">
                  2. Resolution &amp; Quality
                </h2>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'standard', label: 'Standard', sub: '1080 px' },
                      { id: 'high', label: 'High', sub: '2000 px' },
                      { id: 'ultra', label: 'Ultra', sub: '3000 px' },
                      { id: 'custom', label: 'Custom', sub: 'W × H' },
                    ] as Array<{ id: ResolutionPreset; label: string; sub: string }>
                  ).map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() =>
                        setOptions((prev) => ({ ...prev, resolutionPreset: res.id }))
                      }
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        options.resolutionPreset === res.id
                          ? 'border-[#FF6B8A] bg-[#FFF9F0]'
                          : 'border-[#292A35]/12 hover:border-[#292A35]/25'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#292A35]">{res.label}</div>
                      <div className="text-[11px] text-[#5F6274] tabular-nums">{res.sub}</div>
                    </button>
                  ))}
                </div>

                {options.resolutionPreset === 'custom' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#5F6274]">Width (px)</span>
                      <input
                        type="number"
                        min={300}
                        max={4000}
                        value={options.customWidth}
                        onChange={(e) =>
                          setOptions((p) => ({ ...p, customWidth: Number(e.target.value) }))
                        }
                        className="w-full rounded-xl border border-[#292A35]/15 px-3 py-2 text-sm tabular-nums"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#5F6274]">Height (px)</span>
                      <input
                        type="number"
                        min={300}
                        max={4000}
                        value={options.customHeight}
                        onChange={(e) =>
                          setOptions((p) => ({ ...p, customHeight: Number(e.target.value) }))
                        }
                        className="w-full rounded-xl border border-[#292A35]/15 px-3 py-2 text-sm tabular-nums"
                      />
                    </label>
                  </div>
                )}

                {options.format === 'png' && (
                  <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FFF9F0] border border-[#292A35]/8 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={options.transparentBackground}
                      onChange={(e) =>
                        setOptions((p) => ({ ...p, transparentBackground: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#FF6B8A]"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#292A35]">Transparent background</div>
                      <div className="text-[11px] text-[#5F6274]">
                        Omit the canvas backdrop layer when exporting PNG
                      </div>
                    </div>
                  </label>
                )}

                {options.format === 'jpg' && (
                  <label className="block space-y-1.5">
                    <div className="flex justify-between text-xs text-[#5F6274]">
                      <span>JPG Quality</span>
                      <span className="tabular-nums font-bold text-[#292A35]">
                        {Math.round(options.jpgQuality * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={100}
                      value={Math.round(options.jpgQuality * 100)}
                      onChange={(e) =>
                        setOptions((p) => ({ ...p, jpgQuality: Number(e.target.value) / 100 }))
                      }
                      className="w-full"
                    />
                  </label>
                )}
              </div>
            )}

            {/* GIF Options */}
            {isGif && (
              <div className="space-y-4 pt-4 border-t border-[#292A35]/8">
                <h2 className="font-display text-lg font-bold text-[#292A35]">
                  2. Animation Settings
                </h2>

                {isBoomerang ? (
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs text-[#5F6274]">
                      <span>Boomerang Motion Per Photo (2–3s)</span>
                      <span className="tabular-nums font-bold text-[#292A35]">
                        {(boomerangMs / 1000).toFixed(1)}s loop
                      </span>
                    </div>
                    <div className="inline-flex p-1 rounded-xl bg-[#292A35]/5 gap-1">
                      {[2000, 2500, 3000].map((ms) => (
                        <button
                          key={ms}
                          type="button"
                          onClick={() =>
                            setOptions((p) => ({ ...p, boomerangDurationMs: ms }))
                          }
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tabular-nums cursor-pointer ${
                            boomerangMs === ms
                              ? 'bg-white text-[#292A35] shadow-xs'
                              : 'text-[#5F6274]'
                          }`}
                        >
                          {(ms / 1000).toFixed(1)}s
                        </button>
                      ))}
                    </div>
                    <input
                      type="range"
                      min={BOOMERANG_MIN_MS}
                      max={BOOMERANG_MAX_MS}
                      step={100}
                      value={boomerangMs}
                      onChange={(e) =>
                        setOptions((p) => ({
                          ...p,
                          boomerangDurationMs: Number(e.target.value),
                        }))
                      }
                      className="w-full"
                    />
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex justify-between text-xs text-[#5F6274]">
                      <span>Playback Pace</span>
                      <span className="tabular-nums font-bold text-[#292A35]">
                        {options.gifFrameDurationMs} ms / frame
                      </span>
                    </div>
                    <div className="inline-flex p-1 rounded-xl bg-[#292A35]/5 gap-1">
                      {[
                        { ms: 120, label: 'Fast' },
                        { ms: 180, label: 'Normal' },
                        { ms: 260, label: 'Smooth' },
                      ].map((spd) => (
                        <button
                          key={spd.ms}
                          type="button"
                          onClick={() =>
                            setOptions((p) => ({ ...p, gifFrameDurationMs: spd.ms }))
                          }
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            options.gifFrameDurationMs === spd.ms
                              ? 'bg-white text-[#292A35] shadow-xs'
                              : 'text-[#5F6274]'
                          }`}
                        >
                          {spd.label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={360}
                      step={20}
                      value={options.gifFrameDurationMs}
                      onChange={(e) =>
                        setOptions((p) => ({ ...p, gifFrameDurationMs: Number(e.target.value) }))
                      }
                      className="w-full"
                    />
                  </div>
                )}

                <div>
                  <span className="block text-xs font-semibold text-[#5F6274] mb-2">GIF Width</span>
                  <div className="inline-flex p-1 rounded-xl bg-[#292A35]/5 gap-1">
                    {[360, 480, 640].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setOptions((p) => ({ ...p, gifWidth: w }))}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tabular-nums cursor-pointer ${
                          options.gifWidth === w ? 'bg-white text-[#292A35] shadow-xs' : 'text-[#5F6274]'
                        }`}
                      >
                        {w} px
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FFF9F0] border border-[#292A35]/8 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options.gifLoop}
                    onChange={(e) => setOptions((p) => ({ ...p, gifLoop: e.target.checked }))}
                    className="w-4 h-4 accent-[#FF6B8A]"
                  />
                  <div className="text-xs font-bold text-[#292A35]">Loop animation continuously</div>
                </label>

                <p className="text-xs text-[#5F6274] leading-relaxed">
                  Exports your complete framed layout, filters, stickers, and typography with every slot moving smoothly.
                </p>
              </div>
            )}

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#292A35]/8 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#5F6274] tabular-nums">
                Output:{' '}
                <strong className="text-[#292A35]">
                  {isGif
                    ? `${gifDims.width} × ${gifDims.height} px`
                    : `${dims.width} × ${dims.height} px`}
                </strong>
              </div>

              <div className="flex items-center gap-2.5">
                {isExporting && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2.5 rounded-xl border border-[#292A35]/15 text-xs font-semibold text-[#5F6274] hover:text-[#292A35] cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => void handleGenerateAndDownload()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  {isExporting ? 'Rendering…' : `Generate & Download ${options.format.toUpperCase()}`}
                </button>
              </div>
            </div>

            {/* Progress / Error */}
            {isExporting && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-[#292A35]">
                  <span>{progress.stage}</span>
                  <span className="tabular-nums">{progress.percent}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#292A35]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#FF6B8A] transition-all duration-200"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#FFF0F3] border border-[#FF6B8A]/30 text-xs text-[#A32140]">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Right: Live Preview & Export Result */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#292A35]/10 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#292A35]">
                {lastResult ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#207751]" />
                    <span className="text-[#207751]">Export complete</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 text-[#D63B5C]" />
                    <span>Live {isGif ? 'Framed Animation' : 'Output'} Preview</span>
                  </>
                )}
              </div>
              <span className="text-[11px] text-[#5F6274] tabular-nums">
                {isBoomerang
                  ? `${(boomerangMs / 1000).toFixed(1)}s Boomerang`
                  : isGif
                    ? `${options.gifFrameDurationMs}ms · All slots`
                    : useTransparent
                      ? 'Transparent PNG'
                      : options.format.toUpperCase()}
              </span>
            </div>

            {/* Preview Stage */}
            <div
              className={`rounded-2xl p-5 flex items-center justify-center min-h-[340px] border border-[#292A35]/8 overflow-hidden ${
                useTransparent && !lastResult ? 'transparency-grid' : 'studio-canvas-bg'
              }`}
            >
              {lastResult && resultPreviewUrl ? (
                <img
                  src={resultPreviewUrl}
                  alt="Exported output preview"
                  className="max-h-80 w-auto rounded-xl shadow-md"
                />
              ) : isGif ? (
                project.photos.length > 0 ? (
                  <AnimatedFramePlayer
                    project={project}
                    mode={isBoomerang ? 'boomerang' : 'sequence'}
                    sequenceFrameMs={options.gifFrameDurationMs}
                    boomerangDurationMs={boomerangMs}
                    maxHeightClass="max-h-80"
                  />
                ) : (
                  <div className="text-center max-w-[220px] text-xs text-[#5F6274]">
                    Add at least 1 photo in Capture Studio to preview and export an animated GIF.
                  </div>
                )
              ) : isLivePreviewLoading ? (
                <div className="flex items-center gap-2 text-xs text-[#5F6274]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#FF6B8A]" />
                  Rendering preview…
                </div>
              ) : liveStaticPreviewUrl ? (
                <img
                  src={liveStaticPreviewUrl}
                  alt="Live static export preview"
                  className="max-h-80 w-auto rounded-xl shadow-md"
                />
              ) : (
                <div className="text-xs text-[#5F6274]">Preview unavailable</div>
              )}
            </div>

            {/* Footer metadata or Your Photobooth is Ready! completion state */}
            {lastResult ? (
              <div className="space-y-3 pt-2 border-t border-[#292A35]/8">
                <div className="text-center">
                  <h3 className="font-display text-lg font-bold text-[#292A35]">
                    Your Photobooth is Ready!
                  </h3>
                  <p className="text-xs text-[#5F6274] mt-0.5 tabular-nums">
                    {lastResult.filename} · {(lastResult.blob.size / 1024).toFixed(0)} KB ·{' '}
                    {lastResult.width} × {lastResult.height}
                  </p>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(lastResult.blob, lastResult.filename)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#292A35] text-white text-xs font-semibold hover:bg-[#3F4152] transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Again
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'choose-grid' })}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#FFF5F7] border border-[#FF6B8A]/35 text-[#D63B5C] text-xs font-semibold hover:bg-[#FF6B8A] hover:text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Create Another
                    </button>
                    <button
                      type="button"
                      disabled={syncStatus === 'saving'}
                      onClick={() => void handleSaveToCloud()}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-[#292A35]/14 text-[#292A35] text-xs font-semibold hover:border-[#79B9F2] hover:text-[#3B82C4] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      <Cloud className="w-3.5 h-3.5" />
                      {syncStatus === 'synced' ? 'Saved to Cloud' : 'Save to Cloud'}
                    </button>
                  </div>
                </div>

                {/* Post-download follow & tag invite */}
                <div className="pt-3 border-t border-[#292A35]/8 space-y-2">
                  <p className="text-[11px] font-semibold text-[#5F6274] text-center">
                    Love your strip? Follow &amp; tag{' '}
                    <span className="text-[#292A35] font-bold">{SOCIAL_LINKS.handle}</span>
                  </p>
                  <SocialFollowLinks variant="compact" />
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-[#292A35]/8">
                <p className="text-[11px] text-[#5F6274] text-center leading-relaxed tabular-nums">
                  {isBoomerang
                    ? `All ${project.photos.length} photos boomerang in a ${(boomerangMs / 1000).toFixed(1)}s loop inside your full frame (${gifDims.width} × ${gifDims.height} px).`
                    : isGif
                      ? `All ${project.photos.length} photos animate simultaneously inside your full frame (${gifDims.width} × ${gifDims.height} px).`
                      : `Renders directly from your original high-res assets at ${dims.width} × ${dims.height} px.`}
                </p>
                <div className="pt-2.5 border-t border-[#292A35]/8 space-y-2">
                  <p className="text-[11px] font-semibold text-[#5F6274] text-center">
                    Follow &amp; tag us at{' '}
                    <span className="text-[#292A35] font-bold">{SOCIAL_LINKS.handle}</span>
                  </p>
                  <SocialFollowLinks variant="compact" />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
