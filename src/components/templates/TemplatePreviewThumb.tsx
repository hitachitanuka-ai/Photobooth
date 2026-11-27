import { useMemo } from 'react';
import { createFrameThemeOverlayCanvas } from '../../lib/frames/frameThemes';
import type { BackgroundConfig, TemplateDefinition } from '../../types/project';

interface TemplatePreviewThumbProps {
  template: TemplateDefinition;
  maxWidth?: number;
  maxHeight?: number;
  sampleImages?: Array<string | undefined>;
  backgroundOverride?: BackgroundConfig;
  borderRadiusOverride?: number;
  borderWidthOverride?: number;
  borderColorOverride?: string;
  overlayThemeIdOverride?: string;
  hideBrandMarkOverride?: boolean;
}

export function getBackgroundPreviewStyle(bg: BackgroundConfig): React.CSSProperties {
  if (bg.type === 'gradient' && bg.gradientColors) {
    return {
      background: `linear-gradient(${bg.gradientAngle ?? 135}deg, ${bg.gradientColors[0]}, ${bg.gradientColors[1]})`,
    };
  }
  if (bg.type === 'pattern') {
    const base = bg.color || '#FFF9F0';
    const ink = bg.patternColor || '#FF6B8A';
    if (bg.patternId === 'gingham') {
      return {
        backgroundColor: base,
        backgroundImage: `linear-gradient(90deg, ${ink}38 50%, transparent 50%), linear-gradient(${ink}38 50%, transparent 50%)`,
        backgroundSize: '14px 14px',
      };
    }
    if (bg.patternId === 'diagonal-stripes') {
      return {
        backgroundColor: base,
        backgroundImage: `repeating-linear-gradient(-45deg, ${ink}44, ${ink}44 4px, transparent 4px, transparent 10px)`,
      };
    }
    if (bg.patternId === 'checkerboard') {
      return {
        backgroundColor: base,
        backgroundImage: `conic-gradient(${ink}55 90deg, transparent 90deg 180deg, ${ink}55 180deg 270deg, transparent 270deg)`,
        backgroundSize: '14px 14px',
      };
    }
    if (bg.patternId === 'grid-paper') {
      return {
        backgroundColor: base,
        backgroundImage: `linear-gradient(to right, ${ink}88 1px, transparent 1px), linear-gradient(to bottom, ${ink}88 1px, transparent 1px)`,
        backgroundSize: '12px 12px',
      };
    }
    if (bg.patternId === 'confetti') {
      return {
        backgroundColor: base,
        backgroundImage: `radial-gradient(${ink}99 1.5px, transparent 1.5px), radial-gradient(#FF6B8A88 1.5px, transparent 1.5px)`,
        backgroundSize: '14px 14px',
        backgroundPosition: '0 0, 7px 7px',
      };
    }
    return {
      backgroundColor: base,
      backgroundImage: `radial-gradient(${ink}66 1.5px, transparent 1.5px)`,
      backgroundSize: '10px 10px',
    };
  }
  return { backgroundColor: bg.color || '#FFF2DB' };
}

export function TemplatePreviewThumb({
  template,
  maxWidth = 176,
  maxHeight = 160,
  sampleImages = [],
  backgroundOverride,
  borderRadiusOverride,
  borderWidthOverride,
  borderColorOverride,
  overlayThemeIdOverride,
  hideBrandMarkOverride,
}: TemplatePreviewThumbProps) {
  const { width, height } = template.canvas;
  const scale = Math.min(maxWidth / width, maxHeight / height);
  const boxWidth = Math.max(36, Math.round(width * scale));
  const boxHeight = Math.max(36, Math.round(height * scale));

  const bg = backgroundOverride ?? template.defaultBackground;
  const bgStyle = getBackgroundPreviewStyle(bg);
  const radiusBase = borderRadiusOverride ?? template.styling.borderRadius;
  const borderW = borderWidthOverride ?? template.styling.borderWidth;
  const borderC = borderColorOverride ?? template.styling.borderColor;
  const scaledRadius = Math.max(2, Math.round(radiusBase * scale));

  const overlayUrl = useMemo(() => {
    if (!overlayThemeIdOverride || overlayThemeIdOverride === 'none') return null;
    const renderScale = 2;
    const w = Math.max(80, Math.round(boxWidth * renderScale));
    const h = Math.max(80, Math.round(boxHeight * renderScale));
    const sx = w / width;
    const sy = h / height;
    const scaledSlots = template.slots.map((s) => ({
      ...s,
      x: s.x * sx,
      y: s.y * sy,
      width: s.width * sx,
      height: s.height * sy,
    }));
    const canvas = createFrameThemeOverlayCanvas(w, h, overlayThemeIdOverride, scaledSlots, {
      hideBrandMark: hideBrandMarkOverride,
    });
    return canvas ? canvas.toDataURL('image/png') : null;
  }, [
    overlayThemeIdOverride,
    hideBrandMarkOverride,
    boxWidth,
    boxHeight,
    width,
    height,
    template.id,
  ]);

  return (
    <div
      className="relative rounded-lg overflow-hidden shadow-xs ring-1 ring-[#292A35]/10 mx-auto shrink-0"
      style={{
        width: `${boxWidth}px`,
        height: `${boxHeight}px`,
        ...bgStyle,
      }}
    >
      {template.slots.map((slot, idx) => {
        const leftPct = (slot.x / width) * 100;
        const topPct = (slot.y / height) * 100;
        const widthPct = (slot.width / width) * 100;
        const heightPct = (slot.height / height) * 100;
        const imgUrl = sampleImages[idx];

        return (
          <div
            key={slot.id}
            className="absolute overflow-hidden flex items-center justify-center"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
              borderRadius: `${scaledRadius}px`,
              backgroundColor: imgUrl ? 'transparent' : 'rgba(255,255,255,0.88)',
              border:
                borderW > 0
                  ? `${Math.max(1, Math.min(2, Math.round(borderW * scale)))}px solid ${borderC}`
                  : '1px solid rgba(41,42,53,0.08)',
            }}
          >
            {imgUrl ? (
              <img
                src={imgUrl}
                alt={`Frame ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <span className="text-[9px] font-bold text-[#292A35]/40 tabular-nums leading-none">
                {idx + 1}
              </span>
            )}
          </div>
        );
      })}

      {overlayUrl && (
        <img
          src={overlayUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
        />
      )}
    </div>
  );
}
