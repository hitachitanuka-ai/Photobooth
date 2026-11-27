import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  buildCssFilterString,
  renderCompositionBackgroundCanvas,
  renderCompositionOverlayCanvas,
} from '../../lib/canvas/renderEngine';
import {
  buildGifFrameIndices,
  clampBoomerangDurationMs,
  computeSyntheticMotionTransform,
  selectBoomerangClipWindow,
  subsampleFrames,
} from '../../lib/export/exportEngine';
import { getTemplateById } from '../../lib/templates/catalog';
import { assetUrlManager } from '../../services/indexeddb/db';
import type { ProjectDocument } from '../../types/project';

interface AnimatedFramePlayerProps {
  project: ProjectDocument;
  mode: 'sequence' | 'boomerang';
  /** Frame delay in ms for GIF Sequence mode (e.g. 120-280ms) */
  sequenceFrameMs?: number;
  /** Total cycle duration in ms for Boomerang mode (clamped strictly to 2000-3000ms) */
  boomerangDurationMs?: number;
  /** Optional CSS zoom scale (for Step 6 Preview zoom controls) */
  zoomScale?: number;
  /** Max height tailwind class */
  maxHeightClass?: string;
}

interface SlotClipData {
  stillUrl: string | null;
  motionUrls: string[];
  recordedDurationMs: number;
}

/**
 * Live 60fps full-frame animated preview player used in both Step 6 (Preview)
 * and Step 7 (Export). Preserves 100% of the chosen frame template, background,
 * grid layout, filters, crops, frame theme artwork, and stickers/props/text
 * while animating EVERY photo slot simultaneously.
 */
export function AnimatedFramePlayer({
  project,
  mode,
  sequenceFrameMs = 180,
  boomerangDurationMs = 2500,
  zoomScale = 1,
  maxHeightClass = 'max-h-[64vh]',
}: AnimatedFramePlayerProps) {
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  const [overlayUrl, setOverlayUrl] = useState<string | null>(null);
  const [isLoadingLayers, setIsLoadingLayers] = useState(true);
  const [slotClips, setSlotClips] = useState<Record<string, SlotClipData>>({});
  const [step, setStep] = useState(0);

  const template = useMemo(() => getTemplateById(project.templateId), [project.templateId]);
  const clampedBoomerangMs = clampBoomerangDurationMs(boomerangDurationMs);

  // 1. Render background & transparent frame+decorations overlay ONCE per project change
  useEffect(() => {
    let alive = true;
    setIsLoadingLayers(true);

    void Promise.all([
      renderCompositionBackgroundCanvas(project, { targetWidth: 720 }),
      renderCompositionOverlayCanvas(project, {
        targetWidth: 720,
        includeSlotBorders: true,
      }),
    ])
      .then(([bgCanvas, overlayCanvas]) => {
        if (!alive) return;
        setBgUrl(bgCanvas.toDataURL('image/png'));
        setOverlayUrl(overlayCanvas.toDataURL('image/png'));
        setIsLoadingLayers(false);
      })
      .catch(() => {
        if (alive) setIsLoadingLayers(false);
      });

    return () => {
      alive = false;
    };
  }, [project]);

  // 2. Load each slot's still photo and recorded countdown motion frames + warm browser image cache
  useEffect(() => {
    let alive = true;

    void Promise.all(
      project.photos.map(async (photo) => {
        const [stillUrl, motionData] = await Promise.all([
          assetUrlManager.getUrl(photo.assetId, false),
          assetUrlManager.getMotionData(photo.assetId),
        ]);
        // Warm decode cache for motion frames so live playback swaps with zero flicker
        for (const u of motionData.urls) {
          const preload = new Image();
          preload.src = u;
        }
        return [
          photo.slotId,
          {
            stillUrl,
            motionUrls: motionData.urls,
            recordedDurationMs: motionData.durationMs,
          },
        ] as const;
      })
    ).then((entries) => {
      if (!alive) return;
      const next: Record<string, SlotClipData> = {};
      for (const [slotId, clip] of entries) {
        next[slotId] = clip;
      }
      setSlotClips(next);
    });

    return () => {
      alive = false;
    };
  }, [project.photos]);

  // 3. Prepare per-slot playback frame sequences matching the exact GIF export engine
  const { preparedSlots, totalSteps, tickDelayMs } = useMemo(() => {
    const map: Record<string, string[]> = {};
    let maxFrames = 0;

    for (const slot of template.slots) {
      const clip = slotClips[slot.id];
      if (!clip || clip.motionUrls.length <= 1) continue;

      const selected =
        mode === 'boomerang'
          ? selectBoomerangClipWindow(clip.motionUrls, clip.recordedDurationMs, clampedBoomerangMs, 8)
          : subsampleFrames(clip.motionUrls, 18);

      const indices = buildGifFrameIndices(selected.length, mode);
      const sequenceUrls = indices.map((i) => selected[i]);
      map[slot.id] = sequenceUrls;

      if (selected.length > maxFrames) {
        maxFrames = selected.length;
      }
    }

    if (mode === 'boomerang') {
      const keyCount = maxFrames > 1 ? Math.max(4, Math.min(8, maxFrames)) : 8;
      const pingPongLen = buildGifFrameIndices(keyCount, 'boomerang').length;
      const delay = Math.max(100, Math.round(clampedBoomerangMs / pingPongLen));
      return {
        preparedSlots: map,
        totalSteps: pingPongLen,
        tickDelayMs: delay,
      };
    }

    const seqSteps = maxFrames > 1 ? Math.max(10, Math.min(18, maxFrames)) : 14;
    const delay = Math.max(90, Math.min(420, Math.round(sequenceFrameMs || 180)));
    return {
      preparedSlots: map,
      totalSteps: seqSteps,
      tickDelayMs: delay,
    };
  }, [template.slots, slotClips, mode, clampedBoomerangMs, sequenceFrameMs]);

  // 4. Drive live animation tick
  useEffect(() => {
    setStep(0);
    const id = setInterval(() => {
      setStep((prev) => (prev + 1) % Math.max(1, totalSteps));
    }, tickDelayMs);
    return () => clearInterval(id);
  }, [totalSteps, tickDelayMs]);

  const nativeW = project.canvas.width;
  const nativeH = project.canvas.height;

  if (isLoadingLayers || !bgUrl || !overlayUrl) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-xs text-[#5F6274]">
        <Loader2 className="w-4 h-4 animate-spin text-[#FF6B8A]" />
        Preparing live framed animation…
      </div>
    );
  }

  return (
    <div
      style={{
        transform: zoomScale !== 1 ? `scale(${zoomScale})` : undefined,
        transformOrigin: 'center top',
      }}
      className="relative inline-block rounded-xl overflow-hidden shadow-2xl border border-[#292A35]/12 transition-transform duration-200 select-none"
    >
      {/* Layer 1: Exact Pre-Rendered Template Background (drives exact native aspect ratio) */}
      <img
        src={bgUrl}
        alt=""
        aria-hidden="true"
        className={`block ${maxHeightClass} w-auto max-w-full h-auto pointer-events-none`}
      />

      {/* Layer 2: Every Photo Slot Animating Simultaneously Inside Exact Template Coordinates */}
      {template.slots.map((slot) => {
        const photo = project.photos.find((p) => p.slotId === slot.id);
        const clip = slotClips[slot.id];
        const slotSequence = preparedSlots[slot.id];
        const radius = project.frameStyle.borderRadius ?? slot.borderRadius ?? 20;

        const leftPct = (slot.x / nativeW) * 100;
        const topPct = (slot.y / nativeH) * 100;
        const widthPct = (slot.width / nativeW) * 100;
        const heightPct = (slot.height / nativeH) * 100;
        const radiusXPct = Math.min(50, (radius / slot.width) * 100);
        const radiusYPct = Math.min(50, (radius / slot.height) * 100);

        let activeSrc = clip?.stillUrl ?? null;
        let motionScale = 1;
        let motionDxPct = 0;
        let motionDyPct = 0;

        if (slotSequence && slotSequence.length > 0) {
          const idx = Math.min(
            slotSequence.length - 1,
            Math.floor((step / totalSteps) * slotSequence.length)
          );
          activeSrc = slotSequence[idx] ?? activeSrc;
        } else if (photo && activeSrc) {
          const synth = computeSyntheticMotionTransform(step, totalSteps, mode, slot.index);
          motionScale = synth.scaleMultiplier ?? 1;
          motionDxPct = (synth.offsetXRatio ?? 0) * 100;
          motionDyPct = (synth.offsetYRatio ?? 0) * 100;
        }

        const cropDxPct = photo ? ((photo.crop.x || 0) / slot.width) * 100 : 0;
        const cropDyPct = photo ? ((photo.crop.y || 0) / slot.height) * 100 : 0;
        const cropScale = photo ? photo.crop.scale || 1 : 1;
        const cropRot = photo ? photo.crop.rotation || 0 : 0;

        return (
          <div
            key={slot.id}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
              borderRadius: `${radiusXPct}% / ${radiusYPct}%`,
              transform: slot.rotation ? `rotate(${slot.rotation}deg)` : undefined,
            }}
            className="absolute overflow-hidden bg-[#292A35]/8"
          >
            {photo && activeSrc ? (
              <img
                src={activeSrc}
                alt={`Animated slot ${slot.index + 1}`}
                style={{
                  opacity: photo.opacity ?? 1,
                  filter: buildCssFilterString(photo.filters),
                  transform: `translate(${cropDxPct + motionDxPct}%, ${cropDyPct + motionDyPct}%) rotate(${cropRot}deg) scale(${cropScale * motionScale})`,
                  transition: slotSequence ? 'none' : `transform ${tickDelayMs}ms linear`,
                }}
                className={`w-full h-full ${
                  slot.fit === 'contain' ? 'object-contain' : 'object-cover'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[11px] font-bold text-[#292A35]/35">
                Slot {slot.index + 1}
              </div>
            )}
          </div>
        );
      })}

      {/* Layer 3: Exact Pre-Rendered Transparent Frame Theme Overlay + Borders + Stickers/Props/Text */}
      <img
        src={overlayUrl}
        alt="Frame template overlay and decorations"
        className="absolute inset-0 w-full h-full object-fill pointer-events-none"
      />
    </div>
  );
}
