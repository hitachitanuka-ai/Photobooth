import { useEffect, useMemo, useRef, useState } from 'react';
import Konva from 'konva';
import {
  Stage,
  Layer,
  Rect,
  Group,
  Image as KonvaImage,
  Text as KonvaText,
  Ellipse,
  Star,
  Path,
  Transformer,
  Line,
} from 'react-konva';
import {
  buildCssFilterString,
  calculateContainFit,
  calculateCoverCrop,
  createPatternCanvas,
  loadHtmlImage,
} from '../../lib/canvas/renderEngine';
import { getTemplateById } from '../../lib/templates/catalog';
import { createFrameThemeOverlayCanvas } from '../../lib/frames/frameThemes';
import {
  getDecorativeAssetByKey,
  svgToDataUrl,
} from '../../constants/assets';
import { assetUrlManager } from '../../services/indexeddb/db';
import { useEditorStore } from '../../stores/useEditorStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type {
  CanvasElement,
  ProjectPhoto,
  TemplateSlot,
} from '../../types/project';

function useFilteredPhotoImage(photo: ProjectPhoto | undefined) {
  const [canvasImg, setCanvasImg] = useState<HTMLCanvasElement | HTMLImageElement | null>(null);
  const filterKey = photo ? buildCssFilterString(photo.filters) : 'none';

  useEffect(() => {
    if (!photo) {
      setCanvasImg(null);
      return;
    }
    let cancelled = false;

    void (async () => {
      const url = await assetUrlManager.getUrl(photo.assetId, false);
      if (!url || cancelled) return;
      try {
        const raw = await loadHtmlImage(url);
        if (cancelled) return;

        if (filterKey === 'brightness(1.000) contrast(1.000) saturate(1.000)') {
          setCanvasImg(raw);
          return;
        }

        const scale = Math.min(1, 1200 / Math.max(raw.naturalWidth, raw.naturalHeight));
        const w = Math.max(1, Math.round(raw.naturalWidth * scale));
        const h = Math.max(1, Math.round(raw.naturalHeight * scale));
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d');
        if (ctx) {
          ctx.filter = filterKey;
          ctx.drawImage(raw, 0, 0, w, h);
          setCanvasImg(off);
        } else {
          setCanvasImg(raw);
        }
      } catch {
        if (!cancelled) setCanvasImg(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [photo?.assetId, filterKey]);

  return canvasImg;
}

function useSvgImage(assetKey: string) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const asset = getDecorativeAssetByKey(assetKey);
    if (!asset) return;
    let cancelled = false;
    void loadHtmlImage(svgToDataUrl(asset.svg))
      .then((loaded) => {
        if (!cancelled) setImg(loaded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [assetKey]);

  return img;
}

function PhotoSlotNode({
  slot,
  photo,
  borderRadius,
  borderWidth,
  borderColor,
  isSelected,
  onSelect,
}: {
  slot: TemplateSlot;
  photo: ProjectPhoto | undefined;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const img = useFilteredPhotoImage(photo);
  const radius = Math.max(0, Math.min(borderRadius, slot.width / 2, slot.height / 2));

  const imgDims = useMemo(() => {
    if (!img) return null;
    const natW = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
    const natH = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
    if (!natW || !natH) return null;
    return slot.fit === 'contain'
      ? calculateContainFit({ width: natW, height: natH }, { width: slot.width, height: slot.height })
      : calculateCoverCrop({ width: natW, height: natH }, { width: slot.width, height: slot.height });
  }, [img, slot.width, slot.height, slot.fit]);

  return (
    <Group
      x={slot.x}
      y={slot.y}
      rotation={slot.rotation || 0}
      onMouseEnter={(e) => {
        const stage = e.target.getStage();
        if (stage) stage.container().style.cursor = 'pointer';
      }}
      onMouseLeave={(e) => {
        const stage = e.target.getStage();
        if (stage) stage.container().style.cursor = 'default';
      }}
      onClick={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onTap={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
    >
      <Group
        clipFunc={(ctx) => {
          ctx.beginPath();
          ctx.moveTo(radius, 0);
          ctx.arcTo(slot.width, 0, slot.width, slot.height, radius);
          ctx.arcTo(slot.width, slot.height, 0, slot.height, radius);
          ctx.arcTo(0, slot.height, 0, 0, radius);
          ctx.arcTo(0, 0, slot.width, 0, radius);
          ctx.closePath();
        }}
      >
        <Rect
          width={slot.width}
          height={slot.height}
          fill={photo ? '#E5E7EB' : 'rgba(41, 42, 53, 0.06)'}
        />

        {photo && img && imgDims ? (
          <KonvaImage
            image={img}
            x={slot.width / 2 + (photo.crop.x || 0)}
            y={slot.height / 2 + (photo.crop.y || 0)}
            width={imgDims.width}
            height={imgDims.height}
            offsetX={imgDims.width / 2}
            offsetY={imgDims.height / 2}
            scaleX={photo.crop.scale || 1}
            scaleY={photo.crop.scale || 1}
            rotation={photo.crop.rotation || 0}
            opacity={photo.opacity ?? 1}
          />
        ) : (
          <KonvaText
            text={`Slot ${slot.index + 1}\nClick to add photo`}
            width={slot.width}
            height={slot.height}
            align="center"
            verticalAlign="middle"
            fontFamily="Fredoka"
            fontSize={Math.max(20, Math.round(Math.min(slot.width, slot.height) * 0.072))}
            fill="rgba(41,42,53,0.4)"
            lineHeight={1.4}
          />
        )}
      </Group>

      {(borderWidth > 0 || isSelected) && (
        <Rect
          width={slot.width}
          height={slot.height}
          cornerRadius={radius}
          stroke={isSelected ? '#FF6B8A' : borderColor}
          strokeWidth={isSelected ? Math.max(6, borderWidth) : borderWidth}
          dash={isSelected ? [14, 10] : undefined}
          listening={false}
        />
      )}
    </Group>
  );
}

function DecorativeElementNode({
  element,
  onSelect,
  onChange,
  onDragMoveGuide,
  onDragEndGuide,
  nodeRef,
}: {
  element: CanvasElement;
  onSelect: () => void;
  onChange: (patch: Partial<CanvasElement>, recordHistory: boolean) => void;
  onDragMoveGuide: (x: number, y: number) => void;
  onDragEndGuide: () => void;
  nodeRef: (node: Konva.Node | null) => void;
}) {
  const svgImg = useSvgImage(
    element.kind === 'sticker' || element.kind === 'accessory' ? element.assetKey : ''
  );

  if (!element.visible) return null;

  const commonProps = {
    ref: nodeRef,
    id: element.id,
    x: element.x,
    y: element.y,
    rotation: element.rotation,
    scaleX: element.scaleX,
    scaleY: element.scaleY,
    opacity: element.opacity,
    draggable: !element.locked,
    onMouseEnter: (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      if (stage) stage.container().style.cursor = element.locked ? 'not-allowed' : 'move';
    },
    onMouseLeave: (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      if (stage) stage.container().style.cursor = 'default';
    },
    onClick: (e: Konva.KonvaEventObject<MouseEvent>) => {
      e.cancelBubble = true;
      onSelect();
    },
    onTap: (e: Konva.KonvaEventObject<Event>) => {
      e.cancelBubble = true;
      onSelect();
    },
    onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => {
      onDragMoveGuide(e.target.x(), e.target.y());
    },
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
      onDragEndGuide();
      onChange({ x: Math.round(e.target.x()), y: Math.round(e.target.y()) }, true);
    },
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
      const node = e.target;
      const sx = node.scaleX();
      const sy = node.scaleY();
      const flipX = sx < 0 ? -1 : 1;
      const flipY = sy < 0 ? -1 : 1;

      if (element.kind === 'text') {
        const nextFontSize = Math.max(12, Math.min(260, Math.round(element.fontSize * Math.abs(sy))));
        const nextWidth = Math.max(60, Math.round(element.width * Math.abs(sx)));
        node.scaleX(flipX);
        node.scaleY(flipY);
        onChange(
          {
            x: Math.round(node.x()),
            y: Math.round(node.y()),
            width: nextWidth,
            fontSize: nextFontSize,
            rotation: Math.round(node.rotation()),
            scaleX: flipX,
            scaleY: flipY,
          } as Partial<CanvasElement>,
          true
        );
      } else {
        const nextWidth = Math.max(24, Math.round(element.width * Math.abs(sx)));
        const nextHeight = Math.max(24, Math.round(element.height * Math.abs(sy)));
        node.scaleX(flipX);
        node.scaleY(flipY);
        onChange(
          {
            x: Math.round(node.x()),
            y: Math.round(node.y()),
            width: nextWidth,
            height: nextHeight,
            rotation: Math.round(node.rotation()),
            scaleX: flipX,
            scaleY: flipY,
          },
          true
        );
      }
    },
  };

  if (element.kind === 'sticker' || element.kind === 'accessory') {
    return (
      <KonvaImage
        {...commonProps}
        image={svgImg ?? undefined}
        width={element.width}
        height={element.height}
        offsetX={element.width / 2}
        offsetY={element.height / 2}
      />
    );
  }

  if (element.kind === 'shape') {
    if (element.shapeType === 'circle') {
      return (
        <Ellipse
          {...commonProps}
          radiusX={element.width / 2}
          radiusY={element.height / 2}
          fill={element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
      );
    }
    if (element.shapeType === 'star') {
      const r = Math.min(element.width, element.height) / 2;
      return (
        <Star
          {...commonProps}
          numPoints={5}
          innerRadius={r * 0.45}
          outerRadius={r}
          fill={element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
      );
    }
    if (element.shapeType === 'heart') {
      return (
        <Path
          {...commonProps}
          data="M 50 90 C 10 62 0 35 25 15 C 40 4 50 22 50 30 C 50 22 60 4 75 15 C 100 35 90 62 50 90 Z"
          scaleX={(element.width / 100) * element.scaleX}
          scaleY={(element.height / 100) * element.scaleY}
          offsetX={50}
          offsetY={50}
          fill={element.fill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
      );
    }
    const radius =
      element.shapeType === 'pill'
        ? Math.min(element.width, element.height) / 2
        : element.cornerRadius ?? 18;
    return (
      <Rect
        {...commonProps}
        width={element.width}
        height={element.height}
        offsetX={element.width / 2}
        offsetY={element.height / 2}
        cornerRadius={radius}
        fill={element.fill}
        stroke={element.stroke}
        strokeWidth={element.strokeWidth}
      />
    );
  }

  if (element.kind !== 'text') return null;

  const lineCount = Math.max(1, element.text.split('\n').length);

  return (
    <KonvaText
      {...commonProps}
      text={element.text}
      width={element.width}
      offsetX={element.width / 2}
      offsetY={(lineCount * element.fontSize * element.lineHeight) / 2}
      fontFamily={element.fontFamily}
      fontSize={element.fontSize}
      fontStyle={element.fontWeight === '400' ? 'normal' : 'bold'}
      fill={element.color}
      align={element.align}
      letterSpacing={element.letterSpacing}
      lineHeight={element.lineHeight}
      shadowColor={element.shadowBlur > 0 ? element.shadowColor : undefined}
      shadowBlur={element.shadowBlur}
      shadowOffsetY={element.shadowBlur > 0 ? Math.round(element.shadowBlur * 0.25) : 0}
      stroke={element.strokeWidth > 0 ? element.strokeColor : undefined}
      strokeWidth={element.strokeWidth}
    />
  );
}

export function CanvasStage() {
  const { project, updateElement } = useProjectStore();
  const { selection, zoom, showGuides, selectPhoto, selectElement, clearSelection } = useEditorStore();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeMapRef = useRef<Map<string, Konva.Node>>(new Map());

  const [viewport, setViewport] = useState({ width: 640, height: 640 });
  const [snapGuide, setSnapGuide] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [bgImage, setBgImage] = useState<HTMLCanvasElement | HTMLImageElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setViewport({
          width: Math.max(260, entry.contentRect.width),
          height: Math.max(300, entry.contentRect.height),
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load & pre-blur background image so live canvas matches final export
  useEffect(() => {
    if (!project || project.background.type !== 'image') {
      setBgImage(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      let src = project.background.imageUrl ?? null;
      if (!src && project.background.imageAssetId) {
        src = await assetUrlManager.getUrl(project.background.imageAssetId, false);
      }
      if (!src || cancelled) return;
      try {
        const loaded = await loadHtmlImage(src);
        if (cancelled) return;
        const blur = project.background.blur || 0;
        if (blur <= 0) {
          setBgImage(loaded);
          return;
        }
        const scale = Math.min(1, 1000 / Math.max(loaded.naturalWidth, loaded.naturalHeight));
        const off = document.createElement('canvas');
        off.width = Math.max(1, Math.round(loaded.naturalWidth * scale));
        off.height = Math.max(1, Math.round(loaded.naturalHeight * scale));
        const ctx = off.getContext('2d');
        if (ctx) {
          ctx.filter = `blur(${Math.round(blur * scale)}px)`;
          ctx.drawImage(loaded, 0, 0, off.width, off.height);
          setBgImage(off);
        } else {
          setBgImage(loaded);
        }
      } catch {
        if (!cancelled) setBgImage(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    project?.background.type,
    project?.background.imageAssetId,
    project?.background.imageUrl,
    project?.background.blur,
  ]);

  const patternTile = useMemo(() => {
    if (!project || project.background.type !== 'pattern') return null;
    return createPatternCanvas(
      project.background.patternId || 'polka-dots',
      project.background.color || '#FFF2DB',
      project.background.patternColor || '#FF6B8A'
    );
  }, [
    project?.background.type,
    project?.background.patternId,
    project?.background.color,
    project?.background.patternColor,
  ]);

  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    if (selection.type === 'element' && project) {
      const el = project.elements.find((e) => e.id === selection.elementId);
      const node = nodeMapRef.current.get(selection.elementId);
      if (el && !el.locked && el.visible && node) {
        tr.nodes([node]);
        tr.getLayer()?.batchDraw();
        return;
      }
    }
    tr.nodes([]);
    tr.getLayer()?.batchDraw();
  }, [selection, project?.elements]);

  const template = project ? getTemplateById(project.templateId) : null;
  const nativeW = project?.canvas.width ?? 1000;
  const nativeH = project?.canvas.height ?? 1000;

  const frameOverlayCanvas = useMemo(() => {
    const themeId = project?.frameStyle.overlayThemeId;
    if (!project || !template || !themeId || themeId === 'none') return null;
    return createFrameThemeOverlayCanvas(nativeW, nativeH, themeId, template.slots, {
      hideBrandMark: project.frameStyle.hideBrandMark,
    });
  }, [
    project?.frameStyle.overlayThemeId,
    project?.frameStyle.hideBrandMark,
    nativeW,
    nativeH,
    template?.id,
  ]);

  if (!project || !template) return null;

  const fitScale = Math.min(
    (viewport.width - 56) / nativeW,
    (viewport.height - 56) / nativeH
  );
  const displayScale = Math.max(0.12, fitScale * zoom);
  const stageW = Math.round(nativeW * displayScale);
  const stageH = Math.round(nativeH * displayScale);

  const sortedElements = [...project.elements].sort((a, b) => a.zIndex - b.zIndex);

  const bg = project.background;
  const gradAngleRad = (((bg.gradientAngle ?? 135) - 90) * Math.PI) / 180;
  const diag = Math.hypot(nativeW, nativeH) / 2;
  const cx = nativeW / 2;
  const cy = nativeH / 2;

  const bgImageCover = bgImage
    ? calculateCoverCrop(
        {
          width: bgImage instanceof HTMLImageElement ? bgImage.naturalWidth : bgImage.width,
          height: bgImage instanceof HTMLImageElement ? bgImage.naturalHeight : bgImage.height,
        },
        { width: nativeW, height: nativeH }
      )
    : null;

  return (
    <div
      ref={containerRef}
      className="flex-1 h-full studio-canvas-bg overflow-auto flex items-center justify-center p-6 select-none"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) clearSelection();
      }}
    >
      <div
        className="rounded-xl shadow-[0_14px_40px_-10px_rgba(41,42,53,0.18)] ring-1 ring-[#292A35]/10 bg-white overflow-hidden shrink-0"
        style={{ width: stageW, height: stageH }}
      >
        <Stage
          width={stageW}
          height={stageH}
          scaleX={displayScale}
          scaleY={displayScale}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage() || e.target.name() === 'bg-rect') {
              clearSelection();
            }
          }}
        >
          {/* Layer 1: Background */}
          <Layer>
            {bg.type === 'solid' && (
              <Rect
                name="bg-rect"
                width={nativeW}
                height={nativeH}
                fill={bg.color || '#FFF2DB'}
                opacity={bg.opacity}
              />
            )}
            {bg.type === 'gradient' && (
              <Rect
                name="bg-rect"
                width={nativeW}
                height={nativeH}
                opacity={bg.opacity}
                fillLinearGradientStartPoint={{
                  x: cx - Math.cos(gradAngleRad) * diag,
                  y: cy - Math.sin(gradAngleRad) * diag,
                }}
                fillLinearGradientEndPoint={{
                  x: cx + Math.cos(gradAngleRad) * diag,
                  y: cy + Math.sin(gradAngleRad) * diag,
                }}
                fillLinearGradientColorStops={[
                  0,
                  bg.gradientColors?.[0] || '#FF6B8A',
                  1,
                  bg.gradientColors?.[1] || '#FFB45B',
                ]}
              />
            )}
            {bg.type === 'pattern' && (
              <Rect
                name="bg-rect"
                width={nativeW}
                height={nativeH}
                opacity={bg.opacity}
                fillPatternImage={(patternTile as unknown as HTMLImageElement) ?? undefined}
                fillPatternRepeat="repeat"
              />
            )}
            {bg.type === 'image' && (
              <>
                <Rect name="bg-rect" width={nativeW} height={nativeH} fill={bg.color || '#FFF2DB'} />
                {bgImage && bgImageCover && (
                  <KonvaImage
                    name="bg-rect"
                    image={bgImage}
                    x={bgImageCover.x}
                    y={bgImageCover.y}
                    width={bgImageCover.width}
                    height={bgImageCover.height}
                    opacity={bg.opacity}
                  />
                )}
              </>
            )}
          </Layer>

          {/* Layer 2: Photo Slots */}
          <Layer>
            {template.slots.map((slot) => {
              const photo = project.photos.find((p) => p.slotId === slot.id);
              const isSelected = selection.type === 'photo' && selection.slotId === slot.id;
              return (
                <PhotoSlotNode
                  key={slot.id}
                  slot={slot}
                  photo={photo}
                  borderRadius={project.frameStyle.borderRadius}
                  borderWidth={project.frameStyle.borderWidth}
                  borderColor={project.frameStyle.borderColor}
                  isSelected={isSelected}
                  onSelect={() => selectPhoto(slot.id)}
                />
              );
            })}
          </Layer>

          {/* Layer 2.5: Frame Theme Decorative Overlay (never intercepts pointer clicks) */}
          {frameOverlayCanvas && (
            <Layer listening={false}>
              <KonvaImage
                image={frameOverlayCanvas}
                width={nativeW}
                height={nativeH}
                listening={false}
              />
            </Layer>
          )}

          {/* Layer 3: Decorations & Typography */}
          <Layer>
            {sortedElements.map((el) => (
              <DecorativeElementNode
                key={el.id}
                element={el}
                nodeRef={(node) => {
                  if (node) nodeMapRef.current.set(el.id, node);
                  else nodeMapRef.current.delete(el.id);
                }}
                onSelect={() => selectElement(el.id)}
                onChange={(patch, record) => updateElement(el.id, patch, record)}
                onDragMoveGuide={(x, y) => {
                  if (!showGuides) return;
                  setSnapGuide({
                    v: Math.abs(x - nativeW / 2) < 24,
                    h: Math.abs(y - nativeH / 2) < 24,
                  });
                }}
                onDragEndGuide={() => setSnapGuide({ v: false, h: false })}
              />
            ))}

            {showGuides && snapGuide.v && (
              <Line
                points={[nativeW / 2, 0, nativeW / 2, nativeH]}
                stroke="#FF6B8A"
                strokeWidth={3}
                dash={[12, 8]}
                listening={false}
              />
            )}
            {showGuides && snapGuide.h && (
              <Line
                points={[0, nativeH / 2, nativeW, nativeH / 2]}
                stroke="#FF6B8A"
                strokeWidth={3}
                dash={[12, 8]}
                listening={false}
              />
            )}

            <Transformer
              ref={transformerRef}
              borderStroke="#FF6B8A"
              borderStrokeWidth={2}
              anchorStroke="#FF6B8A"
              anchorFill="#FFFFFF"
              anchorSize={12}
              anchorCornerRadius={4}
              rotateAnchorOffset={28}
              boundBoxFunc={(oldBox, newBox) => {
                if (newBox.width < 20 || newBox.height < 20) return oldBox;
                return newBox;
              }}
            />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
