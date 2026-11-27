import {
  FILTER_PRESETS,
  getDecorativeAssetByKey,
  svgToDataUrl,
} from '../../constants/assets';
import { getTemplateById } from '../templates/catalog';
import { renderFrameThemeOverlay } from '../frames/frameThemes';
import { assetUrlManager } from '../../services/indexeddb/db';
import type {
  BackgroundConfig,
  CanvasElement,
  PhotoFilters,
  ProjectDocument,
  ProjectPhoto,
  TemplateSlot,
} from '../../types/project';

export interface Size2D {
  width: number;
  height: number;
}

export interface Rect2D {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SlotMotionTransform {
  scaleMultiplier?: number;
  offsetXRatio?: number;
  offsetYRatio?: number;
}

/**
 * Computes source/destination cover crop metrics so an image fills a slot
 * cleanly without stretching (Blueprint Section 12.3).
 */
export function calculateCoverCrop(imageSize: Size2D, slotSize: Size2D): Rect2D {
  const imgRatio = imageSize.width / imageSize.height;
  const slotRatio = slotSize.width / slotSize.height;
  let drawWidth = slotSize.width;
  let drawHeight = slotSize.height;

  if (imgRatio > slotRatio) {
    drawHeight = slotSize.height;
    drawWidth = drawHeight * imgRatio;
  } else {
    drawWidth = slotSize.width;
    drawHeight = drawWidth / imgRatio;
  }

  return {
    x: (slotSize.width - drawWidth) / 2,
    y: (slotSize.height - drawHeight) / 2,
    width: drawWidth,
    height: drawHeight,
  };
}

export function calculateContainFit(imageSize: Size2D, slotSize: Size2D): Rect2D {
  const imgRatio = imageSize.width / imageSize.height;
  const slotRatio = slotSize.width / slotSize.height;
  let drawWidth = slotSize.width;
  let drawHeight = slotSize.height;

  if (imgRatio > slotRatio) {
    drawWidth = slotSize.width;
    drawHeight = drawWidth / imgRatio;
  } else {
    drawHeight = slotSize.height;
    drawWidth = drawHeight * imgRatio;
  }

  return {
    x: (slotSize.width - drawWidth) / 2,
    y: (slotSize.height - drawHeight) / 2,
    width: drawWidth,
    height: drawHeight,
  };
}

/**
 * Converts non-destructive PhotoFilters into a deterministic Canvas 2D filter string.
 */
export function buildCssFilterString(filters: PhotoFilters): string {
  const presetDef = FILTER_PRESETS.find((p) => p.id === filters.preset);
  const brightness = Math.max(0.3, 1 + filters.brightness / 100);
  const contrast = Math.max(0.3, 1 + filters.contrast / 100);
  const saturate = Math.max(0, 1 + filters.saturation / 100);
  const sepiaBase = presetDef?.sepia ?? 0;
  const sepiaWarm = filters.warmth > 0 ? (filters.warmth / 100) * 0.45 : 0;
  const sepia = Math.min(1, sepiaBase + sepiaWarm);
  const hueRotate = filters.warmth < 0 ? Math.round((filters.warmth / 50) * 18) : 0;
  const grayscale = presetDef?.grayscale ?? 0;

  const parts: string[] = [
    `brightness(${brightness.toFixed(3)})`,
    `contrast(${contrast.toFixed(3)})`,
    `saturate(${saturate.toFixed(3)})`,
  ];
  if (sepia > 0.01) parts.push(`sepia(${sepia.toFixed(3)})`);
  if (grayscale > 0.01) parts.push(`grayscale(${grayscale.toFixed(2)})`);
  if (hueRotate !== 0) parts.push(`hue-rotate(${hueRotate}deg)`);
  return parts.join(' ');
}

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function createPatternCanvas(
  patternId: string,
  baseColor: string,
  patternColor: string
): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  const ctx = tile.getContext('2d')!;

  if (patternId === 'polka-dots') {
    tile.width = 64;
    tile.height = 64;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = patternColor;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(16, 16, 7, 0, Math.PI * 2);
    ctx.arc(48, 48, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (patternId === 'gingham') {
    tile.width = 64;
    tile.height = 64;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = patternColor;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(0, 0, 32, 64);
    ctx.fillRect(0, 0, 64, 32);
  } else if (patternId === 'diagonal-stripes') {
    tile.width = 56;
    tile.height = 56;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 56, 56);
    ctx.strokeStyle = patternColor;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-14, 56);
    ctx.lineTo(56, -14);
    ctx.moveTo(14, 70);
    ctx.lineTo(70, 14);
    ctx.stroke();
  } else if (patternId === 'checkerboard') {
    tile.width = 64;
    tile.height = 64;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = patternColor;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillRect(32, 32, 32, 32);
  } else if (patternId === 'confetti') {
    tile.width = 96;
    tile.height = 96;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 96, 96);
    const palette = [patternColor, '#FF6B8A', '#FFD95C', '#8CD8B5', '#79B9F2'];
    const dots = [
      [14, 18, 10, 5, 0.4],
      [62, 12, 8, 4, -0.5],
      [38, 52, 9, 4, 0.9],
      [78, 66, 10, 5, 0.2],
      [18, 80, 7, 4, -0.3],
    ];
    dots.forEach(([x, y, w, h, rot], idx) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = palette[idx % palette.length];
      ctx.globalAlpha = 0.65;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    });
  } else {
    // grid-paper
    tile.width = 48;
    tile.height = 48;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 48, 48);
    ctx.strokeStyle = patternColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, 0);
    ctx.lineTo(48, 48);
    ctx.lineTo(0, 48);
    ctx.stroke();
  }

  return tile;
}

export async function renderBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundConfig,
  transparent = false
): Promise<void> {
  if (transparent) return;

  ctx.save();
  ctx.globalAlpha = bg.opacity ?? 1;

  if (bg.type === 'solid') {
    ctx.fillStyle = bg.color || '#FFF2DB';
    ctx.fillRect(0, 0, width, height);
  } else if (bg.type === 'gradient') {
    const angleRad = (((bg.gradientAngle ?? 135) - 90) * Math.PI) / 180;
    const cx = width / 2;
    const cy = height / 2;
    const diag = Math.hypot(width, height) / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(angleRad) * diag,
      cy - Math.sin(angleRad) * diag,
      cx + Math.cos(angleRad) * diag,
      cy + Math.sin(angleRad) * diag
    );
    const [c1, c2] = bg.gradientColors ?? [bg.color || '#FF6B8A', '#FFB45B'];
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (bg.type === 'pattern') {
    const tile = createPatternCanvas(
      bg.patternId || 'polka-dots',
      bg.color || '#FFF2DB',
      bg.patternColor || '#FF6B8A'
    );
    const pattern = ctx.createPattern(tile, 'repeat');
    ctx.fillStyle = pattern || bg.color || '#FFF2DB';
    ctx.fillRect(0, 0, width, height);
  } else if (bg.type === 'image') {
    ctx.fillStyle = bg.color || '#FFF2DB';
    ctx.fillRect(0, 0, width, height);
    let src = bg.imageUrl ?? null;
    if (!src && bg.imageAssetId) {
      src = await assetUrlManager.getUrl(bg.imageAssetId, false);
    }
    if (src) {
      try {
        const img = await loadHtmlImage(src);
        const cover = calculateCoverCrop(
          { width: img.naturalWidth, height: img.naturalHeight },
          { width, height }
        );
        if (bg.blur > 0) {
          ctx.filter = `blur(${bg.blur}px)`;
        }
        ctx.drawImage(img, cover.x, cover.y, cover.width, cover.height);
        ctx.filter = 'none';
      } catch {
        // Fallback already filled with base color
      }
    }
  }

  ctx.restore();
}

export async function renderPhotoSlot(
  ctx: CanvasRenderingContext2D,
  slot: TemplateSlot,
  photo: ProjectPhoto | undefined,
  frameBorderRadius: number,
  frameBorderWidth: number,
  frameBorderColor: string,
  preloadedImage?: HTMLImageElement | null,
  motionTransform?: SlotMotionTransform
): Promise<void> {
  const radius = frameBorderRadius ?? slot.borderRadius ?? 20;

  ctx.save();
  if (slot.rotation) {
    ctx.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
    ctx.rotate((slot.rotation * Math.PI) / 180);
    ctx.translate(-(slot.x + slot.width / 2), -(slot.y + slot.height / 2));
  }

  // Clip slot area
  drawRoundedRectPath(ctx, slot.x, slot.y, slot.width, slot.height, radius);
  ctx.save();
  ctx.clip();

  if (!photo) {
    ctx.fillStyle = 'rgba(41, 42, 53, 0.08)';
    ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
    ctx.fillStyle = 'rgba(41, 42, 53, 0.35)';
    ctx.font = '600 28px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Slot ${slot.index + 1}`, slot.x + slot.width / 2, slot.y + slot.height / 2);
  } else {
    let img = preloadedImage ?? null;
    if (!img) {
      const url = await assetUrlManager.getUrl(photo.assetId, false);
      if (url) {
        try {
          img = await loadHtmlImage(url);
        } catch {
          img = null;
        }
      }
    }

    if (img) {
      const fitRect =
        slot.fit === 'contain'
          ? calculateContainFit(
              { width: img.naturalWidth, height: img.naturalHeight },
              { width: slot.width, height: slot.height }
            )
          : calculateCoverCrop(
              { width: img.naturalWidth, height: img.naturalHeight },
              { width: slot.width, height: slot.height }
            );

      ctx.globalAlpha = photo.opacity ?? 1;
      ctx.filter = buildCssFilterString(photo.filters);

      const motionDx = (motionTransform?.offsetXRatio ?? 0) * slot.width;
      const motionDy = (motionTransform?.offsetYRatio ?? 0) * slot.height;
      const motionScale = motionTransform?.scaleMultiplier ?? 1;

      const cx = slot.x + slot.width / 2 + (photo.crop.x || 0) + motionDx;
      const cy = slot.y + slot.height / 2 + (photo.crop.y || 0) + motionDy;
      ctx.translate(cx, cy);
      ctx.rotate(((photo.crop.rotation || 0) * Math.PI) / 180);
      ctx.scale((photo.crop.scale || 1) * motionScale, (photo.crop.scale || 1) * motionScale);

      ctx.drawImage(
        img,
        -fitRect.width / 2,
        -fitRect.height / 2,
        fitRect.width,
        fitRect.height
      );
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(slot.x, slot.y, slot.width, slot.height);
    }
  }

  ctx.restore();

  if (frameBorderWidth > 0) {
    drawRoundedRectPath(ctx, slot.x, slot.y, slot.width, slot.height, radius);
    ctx.strokeStyle = frameBorderColor;
    ctx.lineWidth = frameBorderWidth;
    ctx.stroke();
  }

  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerR: number,
  innerR: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawHeart(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.9);
  ctx.bezierCurveTo(w * 0.1, h * 0.62, 0, h * 0.35, w * 0.25, h * 0.15);
  ctx.bezierCurveTo(w * 0.4, h * 0.04, w * 0.5, h * 0.22, w / 2, h * 0.3);
  ctx.bezierCurveTo(w * 0.5, h * 0.22, w * 0.6, h * 0.04, w * 0.75, h * 0.15);
  ctx.bezierCurveTo(w, h * 0.35, w * 0.9, h * 0.62, w / 2, h * 0.9);
  ctx.closePath();
}

export async function renderEditorElement(
  ctx: CanvasRenderingContext2D,
  element: CanvasElement
): Promise<void> {
  if (!element.visible) return;

  ctx.save();
  ctx.globalAlpha = element.opacity ?? 1;
  ctx.translate(element.x, element.y);
  ctx.rotate((element.rotation * Math.PI) / 180);
  ctx.scale(element.scaleX, element.scaleY);

  if (element.kind === 'sticker' || element.kind === 'accessory') {
    const asset = getDecorativeAssetByKey(element.assetKey);
    if (asset) {
      const img = await loadHtmlImage(svgToDataUrl(asset.svg));
      ctx.drawImage(img, -element.width / 2, -element.height / 2, element.width, element.height);
    }
  } else if (element.kind === 'shape') {
    const hw = element.width / 2;
    const hh = element.height / 2;
    ctx.fillStyle = element.fill;
    ctx.strokeStyle = element.stroke;
    ctx.lineWidth = element.strokeWidth;

    if (element.shapeType === 'circle') {
      ctx.beginPath();
      ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
      ctx.fill();
      if (element.strokeWidth > 0) ctx.stroke();
    } else if (element.shapeType === 'star') {
      drawStar(ctx, 0, 0, 5, Math.min(hw, hh), Math.min(hw, hh) * 0.45);
      ctx.fill();
      if (element.strokeWidth > 0) ctx.stroke();
    } else if (element.shapeType === 'heart') {
      ctx.save();
      ctx.translate(-hw, -hh);
      drawHeart(ctx, element.width, element.height);
      ctx.fill();
      if (element.strokeWidth > 0) ctx.stroke();
      ctx.restore();
    } else {
      const r =
        element.shapeType === 'pill'
          ? Math.min(hw, hh)
          : element.cornerRadius ?? 18;
      drawRoundedRectPath(ctx, -hw, -hh, element.width, element.height, r);
      ctx.fill();
      if (element.strokeWidth > 0) ctx.stroke();
    }
  } else if (element.kind === 'text') {
    ctx.font = `${element.fontWeight} ${element.fontSize}px "${element.fontFamily}", sans-serif`;
    ctx.fillStyle = element.color;
    ctx.textAlign = element.align;
    ctx.textBaseline = 'middle';

    if (element.shadowBlur > 0) {
      ctx.shadowColor = element.shadowColor || 'rgba(41,42,53,0.35)';
      ctx.shadowBlur = element.shadowBlur;
      ctx.shadowOffsetY = Math.round(element.shadowBlur * 0.25);
    }

    const lines = element.text.split('\n');
    const lh = element.fontSize * (element.lineHeight || 1.2);
    const totalH = lh * lines.length;
    const startY = -totalH / 2 + lh / 2;
    const anchorX =
      element.align === 'left'
        ? -element.width / 2
        : element.align === 'right'
          ? element.width / 2
          : 0;

    lines.forEach((line, i) => {
      const yPos = startY + i * lh;
      if (element.strokeWidth > 0) {
        ctx.strokeStyle = element.strokeColor || '#FFFFFF';
        ctx.lineWidth = element.strokeWidth * 2;
        ctx.lineJoin = 'round';
        ctx.strokeText(line, anchorX, yPos);
      }
      ctx.fillText(line, anchorX, yPos);
    });
  }

  ctx.restore();
}

/**
 * Dedicated viewport-independent renderer (Blueprint Section 13.4).
 * Always renders directly from the immutable ProjectDocument snapshot at target resolution.
 */
export async function renderCompositionToCanvas(
  project: ProjectDocument,
  options: {
    targetWidth?: number;
    targetHeight?: number;
    transparentBackground?: boolean;
  } = {}
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const template = getTemplateById(project.templateId);
  const nativeW = project.canvas.width;
  const nativeH = project.canvas.height;
  const targetW = options.targetWidth ?? nativeW;
  const targetH = options.targetHeight ?? Math.round((targetW / nativeW) * nativeH);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize offscreen 2D canvas context.');

  const scaleX = targetW / nativeW;
  const scaleY = targetH / nativeH;
  ctx.scale(scaleX, scaleY);

  // 1. Background
  await renderBackground(
    ctx,
    nativeW,
    nativeH,
    project.background,
    Boolean(options.transparentBackground)
  );

  // 2. Photo Slots
  for (const slot of template.slots) {
    const photo = project.photos.find((p) => p.slotId === slot.id);
    await renderPhotoSlot(
      ctx,
      slot,
      photo,
      project.frameStyle.borderRadius,
      project.frameStyle.borderWidth,
      project.frameStyle.borderColor
    );
  }

  // 2.5 Frame Theme Overlay (aspect-adaptive decorative vector frame)
  if (project.frameStyle.overlayThemeId && project.frameStyle.overlayThemeId !== 'none') {
    renderFrameThemeOverlay(
      ctx,
      nativeW,
      nativeH,
      project.frameStyle.overlayThemeId,
      template.slots,
      { hideBrandMark: project.frameStyle.hideBrandMark }
    );
  }

  // 3. Sorted Decorations & Typography
  const sortedElements = [...project.elements].sort((a, b) => a.zIndex - b.zIndex);
  for (const el of sortedElements) {
    await renderEditorElement(ctx, el);
  }

  return canvas;
}

/**
 * Renders ONLY the composition background layer at target resolution
 * so animated GIFs and live frame previews share identical backdrops.
 */
export async function renderCompositionBackgroundCanvas(
  project: ProjectDocument,
  options: {
    targetWidth?: number;
    targetHeight?: number;
  } = {}
): Promise<HTMLCanvasElement> {
  const nativeW = project.canvas.width;
  const nativeH = project.canvas.height;
  const targetW = options.targetWidth ?? nativeW;
  const targetH = options.targetHeight ?? Math.round((targetW / nativeW) * nativeH);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize offscreen 2D canvas context.');

  ctx.scale(targetW / nativeW, targetH / nativeH);
  await renderBackground(ctx, nativeW, nativeH, project.background, false);
  return canvas;
}

/**
 * Renders ONLY the transparent top layers (optional slot borders + Frame Theme Overlay
 * + all stickers, props, shapes, and typography) so moving photo slots can play smoothly
 * underneath the exact selected frame template.
 */
export async function renderCompositionOverlayCanvas(
  project: ProjectDocument,
  options: {
    targetWidth?: number;
    targetHeight?: number;
    includeSlotBorders?: boolean;
  } = {}
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const template = getTemplateById(project.templateId);
  const nativeW = project.canvas.width;
  const nativeH = project.canvas.height;
  const targetW = options.targetWidth ?? nativeW;
  const targetH = options.targetHeight ?? Math.round((targetW / nativeW) * nativeH);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize offscreen 2D canvas context.');

  ctx.scale(targetW / nativeW, targetH / nativeH);

  // Optional slot borders rendered cleanly above moving photos
  if (options.includeSlotBorders && project.frameStyle.borderWidth > 0) {
    for (const slot of template.slots) {
      const radius = project.frameStyle.borderRadius ?? slot.borderRadius ?? 20;
      ctx.save();
      if (slot.rotation) {
        ctx.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
        ctx.rotate((slot.rotation * Math.PI) / 180);
        ctx.translate(-(slot.x + slot.width / 2), -(slot.y + slot.height / 2));
      }
      drawRoundedRectPath(ctx, slot.x, slot.y, slot.width, slot.height, radius);
      ctx.strokeStyle = project.frameStyle.borderColor;
      ctx.lineWidth = project.frameStyle.borderWidth;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Frame Theme Overlay (aspect-adaptive decorative vector frame)
  if (project.frameStyle.overlayThemeId && project.frameStyle.overlayThemeId !== 'none') {
    renderFrameThemeOverlay(
      ctx,
      nativeW,
      nativeH,
      project.frameStyle.overlayThemeId,
      template.slots,
      { hideBrandMark: project.frameStyle.hideBrandMark }
    );
  }

  // Sorted Decorations & Typography
  const sortedElements = [...project.elements].sort((a, b) => a.zIndex - b.zIndex);
  for (const el of sortedElements) {
    await renderEditorElement(ctx, el);
  }

  return canvas;
}
