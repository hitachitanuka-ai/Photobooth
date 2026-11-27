import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import {
  loadHtmlImage,
  renderCompositionBackgroundCanvas,
  renderCompositionOverlayCanvas,
  renderCompositionToCanvas,
  renderPhotoSlot,
  type SlotMotionTransform,
} from '../canvas/renderEngine';
import { getTemplateById } from '../templates/catalog';
import { assetUrlManager } from '../../services/indexeddb/db';
import type { ExportOptions, ProjectDocument } from '../../types/project';

export const BOOMERANG_MIN_MS = 2000;
export const BOOMERANG_MAX_MS = 3000;
export const DEFAULT_BOOMERANG_MS = 2500;

export interface ExportProgressUpdate {
  percent: number;
  stage: string;
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  width: number;
  height: number;
}

/**
 * Clamps boomerang cycle duration strictly to the 2-3 second range (2000-3000ms).
 */
export function clampBoomerangDurationMs(ms?: number): number {
  if (typeof ms !== 'number' || Number.isNaN(ms)) return DEFAULT_BOOMERANG_MS;
  return Math.max(BOOMERANG_MIN_MS, Math.min(BOOMERANG_MAX_MS, Math.round(ms)));
}

/**
 * Computes boomerang frame sequence without duplicating endpoints:
 * Forward: 0 -> 1 -> 2 -> 3
 * Reverse: 2 -> 1
 * Loop:    0 -> 1 -> 2 -> 3 -> 2 -> 1 -> repeat
 */
export function buildGifFrameIndices(count: number, mode: 'sequence' | 'boomerang'): number[] {
  if (count <= 1) return [0];
  const forward = Array.from({ length: count }, (_, i) => i);
  if (mode === 'sequence' || count === 2) {
    return forward;
  }
  const reverseMiddle = forward.slice(1, -1).reverse();
  return [...forward, ...reverseMiddle];
}

/**
 * Evenly subsamples an array down to at most maxCount items, preserving first & last frames.
 */
export function subsampleFrames<T>(frames: T[], maxCount: number): T[] {
  if (frames.length <= maxCount || maxCount <= 1) return frames;
  const result: T[] = [];
  for (let i = 0; i < maxCount; i++) {
    const idx = Math.round((i / (maxCount - 1)) * (frames.length - 1));
    result.push(frames[idx]);
  }
  return result;
}

/**
 * Extracts the final 2-3 second window right before shutter from a recorded countdown clip
 * so Boomerang motion stays snappy (2-3s per loop) even when recorded with a 5s or 10s timer.
 */
export function selectBoomerangClipWindow<T>(
  frames: T[],
  recordedDurationMs: number,
  windowMs: number,
  maxKeyFrames = 8
): T[] {
  if (frames.length <= 1) return frames;
  const safeRecordedMs = Math.max(windowMs, recordedDurationMs || 3000);
  const ratio = Math.min(1, windowMs / safeRecordedMs);
  const keepCount = Math.max(
    Math.min(frames.length, 4),
    Math.min(frames.length, Math.round(frames.length * ratio))
  );
  const tailSlice = frames.slice(frames.length - keepCount);
  return subsampleFrames(tailSlice, maxKeyFrames);
}

/**
 * Computes smooth synthetic live motion for uploaded/sample photos that do not have
 * recorded camera countdown frames, keeping every slot alive inside the framed template.
 */
export function computeSyntheticMotionTransform(
  stepIndex: number,
  totalSteps: number,
  mode: 'sequence' | 'boomerang',
  slotIndex: number
): SlotMotionTransform {
  const safeTotal = Math.max(1, totalSteps);
  const progress = stepIndex / safeTotal;
  const phaseOffset = (slotIndex % 4) * 0.25;

  if (mode === 'boomerang') {
    // 0 -> 1 -> 0 smooth ping-pong wave over the 2-3s boomerang cycle
    const wave = Math.sin(progress * Math.PI);
    const dir = slotIndex % 2 === 0 ? 1 : -1;
    return {
      scaleMultiplier: 1 + wave * 0.065,
      offsetXRatio: wave * 0.014 * dir,
      offsetYRatio: -wave * 0.008,
    };
  }

  // Smooth continuous breathing wave for GIF sequence
  const angle = (progress + phaseOffset) * Math.PI * 2;
  const wave = (Math.sin(angle) + 1) / 2;
  const dir = slotIndex % 2 === 0 ? 1 : -1;
  return {
    scaleMultiplier: 1 + wave * 0.055,
    offsetXRatio: Math.sin(angle) * 0.012 * dir,
    offsetYRatio: Math.cos(angle) * 0.008,
  };
}

/**
 * Preserves the exact aspect ratio of the user's chosen frame template for GIF export
 * while keeping output dimensions crisp and memory-safe for browser GIF encoding.
 */
export function resolveGifExportDimensions(
  project: ProjectDocument,
  gifWidth: number
): { width: number; height: number } {
  const aspect = project.canvas.width / project.canvas.height;
  let width = Math.max(320, Math.min(720, Math.round(gifWidth || 480)));
  let height = Math.round(width / aspect);

  // Guard tall vertical strips (e.g., 1:3) so GIF encoding stays fast & crisp
  const maxGifHeight = 1120;
  if (height > maxGifHeight) {
    height = maxGifHeight;
    width = Math.max(240, Math.round(height * aspect));
  }

  return { width, height };
}

export function resolveExportDimensions(
  project: ProjectDocument,
  options: ExportOptions
): { width: number; height: number } {
  const aspect = project.canvas.width / project.canvas.height;
  if (options.resolutionPreset === 'custom' && options.customWidth && options.customHeight) {
    return {
      width: Math.max(200, Math.min(4000, Math.round(options.customWidth))),
      height: Math.max(200, Math.min(4000, Math.round(options.customHeight))),
    };
  }

  const maxSide =
    options.resolutionPreset === 'standard'
      ? 1080
      : options.resolutionPreset === 'ultra'
        ? 3000
        : 2000;

  if (aspect >= 1) {
    return { width: maxSide, height: Math.round(maxSide / aspect) };
  }
  return { width: Math.round(maxSide * aspect), height: maxSide };
}

function sanitizeFileSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'rayastudio'
  );
}

export async function exportStaticImage(
  project: ProjectDocument,
  options: ExportOptions,
  onProgress?: (p: ExportProgressUpdate) => void
): Promise<ExportResult> {
  const snapshot = structuredClone(project);
  const { width, height } = resolveExportDimensions(snapshot, options);

  onProgress?.({ percent: 20, stage: 'Loading fonts and original photo assets…' });
  const canvas = await renderCompositionToCanvas(snapshot, {
    targetWidth: width,
    targetHeight: height,
    transparentBackground: options.format === 'png' && options.transparentBackground,
  });

  onProgress?.({ percent: 75, stage: `Encoding high-resolution ${options.format.toUpperCase()}…` });

  const mimeType = options.format === 'jpg' ? 'image/jpeg' : 'image/png';
  const quality = options.format === 'jpg' ? options.jpgQuality : undefined;

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode output image.'))),
      mimeType,
      quality
    );
  });

  onProgress?.({ percent: 100, stage: 'Ready to download!' });

  const ext = options.format === 'jpg' ? 'jpg' : 'png';
  return {
    blob,
    filename: `${sanitizeFileSlug(snapshot.name)}-${width}x${height}.${ext}`,
    mimeType,
    width,
    height,
  };
}

/**
 * Exports a FULL-FRAME animated GIF (Sequence or Boomerang) that preserves the exact
 * selected frame template, background, grid slots, filters/crops, frame overlay artwork,
 * stickers, props, shapes, and typography — with ALL photos animating simultaneously.
 */
export async function exportAnimatedGif(
  project: ProjectDocument,
  options: ExportOptions,
  onProgress?: (p: ExportProgressUpdate) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  const snapshot = structuredClone(project);
  if (snapshot.photos.length === 0) {
    throw new Error('Add at least one photo to export an animated GIF.');
  }

  const template = getTemplateById(snapshot.templateId);
  const mode = options.format === 'gif-boomerang' ? 'boomerang' : 'sequence';
  const boomerangCycleMs = clampBoomerangDurationMs(options.boomerangDurationMs);
  const { width, height } = resolveGifExportDimensions(snapshot, options.gifWidth);

  onProgress?.({ percent: 8, stage: 'Rendering frame template & decorations…' });

  // Pre-render exact background and exact top frame/sticker/text overlay ONCE
  const [bgCanvas, overlayCanvas] = await Promise.all([
    renderCompositionBackgroundCanvas(snapshot, { targetWidth: width, targetHeight: height }),
    renderCompositionOverlayCanvas(snapshot, {
      targetWidth: width,
      targetHeight: height,
      includeSlotBorders: true,
    }),
  ]);

  if (signal?.aborted) throw new Error('Export cancelled.');

  onProgress?.({ percent: 18, stage: 'Loading live motion clips for every slot…' });

  // Preload each slot's still image and recorded countdown motion frames
  interface LoadedSlotMedia {
    stillImg: HTMLImageElement | null;
    motionImgs: HTMLImageElement[];
    recordedDurationMs: number;
  }

  const slotMediaMap = new Map<string, LoadedSlotMedia>();
  let maxRecordedCount = 0;

  for (const slot of template.slots) {
    if (signal?.aborted) throw new Error('Export cancelled.');
    const photo = snapshot.photos.find((p) => p.slotId === slot.id);
    if (!photo) continue;

    let stillImg: HTMLImageElement | null = null;
    const stillUrl = await assetUrlManager.getUrl(photo.assetId, false);
    if (stillUrl) {
      try {
        stillImg = await loadHtmlImage(stillUrl);
      } catch {
        stillImg = null;
      }
    }

    const motionData = await assetUrlManager.getMotionData(photo.assetId);
    let selectedUrls: string[] = [];
    if (motionData.urls.length > 1) {
      selectedUrls =
        mode === 'boomerang'
          ? selectBoomerangClipWindow(motionData.urls, motionData.durationMs, boomerangCycleMs, 8)
          : subsampleFrames(motionData.urls, 18);
    }

    const loadedMotionImgs: HTMLImageElement[] = [];
    for (const url of selectedUrls) {
      if (signal?.aborted) throw new Error('Export cancelled.');
      try {
        loadedMotionImgs.push(await loadHtmlImage(url));
      } catch {
        // Skip corrupted frame cleanly
      }
    }

    if (loadedMotionImgs.length > maxRecordedCount) {
      maxRecordedCount = loadedMotionImgs.length;
    }

    slotMediaMap.set(slot.id, {
      stillImg,
      motionImgs: loadedMotionImgs,
      recordedDurationMs: motionData.durationMs,
    });
  }

  // Determine synchronized timeline steps & frame delay
  let totalSteps: number;
  let frameDelayMs: number;

  if (mode === 'boomerang') {
    // Strictly 2-3 seconds per boomerang loop (forward -> reverse)
    const keyFrameCount = maxRecordedCount > 1 ? Math.max(4, Math.min(8, maxRecordedCount)) : 8;
    const pingPong = buildGifFrameIndices(keyFrameCount, 'boomerang');
    totalSteps = pingPong.length;
    frameDelayMs = Math.max(100, Math.round(boomerangCycleMs / totalSteps));
  } else {
    // GIF Sequence: all photos move simultaneously across full recorded countdown clips
    totalSteps = maxRecordedCount > 1 ? Math.max(10, Math.min(18, maxRecordedCount)) : 14;
    frameDelayMs = Math.max(90, Math.min(420, Math.round(options.gifFrameDurationMs || 180)));
  }

  // Safety guard: never exceed 15s total GIF loop
  if (totalSteps * frameDelayMs > 15000) {
    frameDelayMs = Math.floor(15000 / totalSteps);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const nativeW = snapshot.canvas.width;
  const nativeH = snapshot.canvas.height;
  const scaleX = width / nativeW;
  const scaleY = height / nativeH;

  const gif = GIFEncoder();

  for (let step = 0; step < totalSteps; step++) {
    if (signal?.aborted) throw new Error('Export cancelled.');

    ctx.clearRect(0, 0, width, height);

    // 1. Exact pre-rendered template background
    ctx.drawImage(bgCanvas, 0, 0, width, height);

    // 2. All photo slots in native template coordinates
    ctx.save();
    ctx.scale(scaleX, scaleY);

    for (const slot of template.slots) {
      const photo = snapshot.photos.find((p) => p.slotId === slot.id);
      const media = slotMediaMap.get(slot.id);

      let frameImg: HTMLImageElement | null = media?.stillImg ?? null;
      let motionTransform: SlotMotionTransform | undefined;

      if (media && media.motionImgs.length > 1) {
        const slotSequence = buildGifFrameIndices(media.motionImgs.length, mode);
        const mappedIdx = Math.min(
          slotSequence.length - 1,
          Math.floor((step / totalSteps) * slotSequence.length)
        );
        frameImg = media.motionImgs[slotSequence[mappedIdx]] ?? media.stillImg;
      } else if (photo && media?.stillImg) {
        // Gentle live motion for uploaded stills without recorded countdown frames
        motionTransform = computeSyntheticMotionTransform(step, totalSteps, mode, slot.index);
      }

      // Border width = 0 here because pixel-exact borders sit on overlayCanvas above
      await renderPhotoSlot(
        ctx,
        slot,
        photo,
        snapshot.frameStyle.borderRadius,
        0,
        snapshot.frameStyle.borderColor,
        frameImg,
        motionTransform
      );
    }

    ctx.restore();

    // 3. Exact pre-rendered Frame Theme Overlay + Slot Borders + Stickers/Props/Text/Shapes
    ctx.drawImage(overlayCanvas, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);
    const palette = quantize(imageData.data, 256);
    const index = applyPalette(imageData.data, palette);

    gif.writeFrame(index, width, height, {
      palette,
      delay: frameDelayMs,
      repeat: options.gifLoop ? 0 : -1,
    });

    // Yield to browser paint loop so progress bar animates smoothly
    await new Promise((r) => setTimeout(r, 0));

    const pct = 22 + Math.round(((step + 1) / totalSteps) * 74);
    onProgress?.({
      percent: pct,
      stage: `Encoding framed GIF ${step + 1} of ${totalSteps}…`,
    });
  }

  gif.finish();
  const bytes = gif.bytes();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'image/gif' });

  onProgress?.({ percent: 100, stage: 'GIF ready to download!' });

  return {
    blob,
    filename: `${sanitizeFileSlug(snapshot.name)}-${mode}.gif`,
    mimeType: 'image/gif',
    width,
    height,
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
