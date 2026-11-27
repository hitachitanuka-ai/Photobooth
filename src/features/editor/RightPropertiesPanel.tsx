import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Camera,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  Trash2,
  Upload,
  MoveHorizontal,
  MoveVertical,
} from 'lucide-react';
import { FILTER_PRESETS, TEXT_FONT_OPTIONS } from '../../constants/assets';
import { validateImageFile } from '../../lib/validation/schemas';
import { assetUrlManager, saveLocalAsset } from '../../services/indexeddb/db';
import { useEditorStore } from '../../stores/useEditorStore';
import { useProjectStore } from '../../stores/useProjectStore';
import { useAppStore } from '../../stores/useAppStore';

const QUICK_INK_COLORS = [
  '#292A35',
  '#FFFFFF',
  '#FF6B8A',
  '#FFB45B',
  '#FFD95C',
  '#8CD8B5',
  '#79B9F2',
  '#A998F5',
];

function InspectorColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#5F6274]">{label}</span>
        <label className="inline-flex items-center gap-2 px-2 py-1 rounded-xl border border-[#292A35]/12 bg-[#FFF9F0] cursor-pointer">
          <span
            className="w-4 h-4 rounded-md ring-1 ring-[#292A35]/15 shrink-0"
            style={{ backgroundColor: value }}
          />
          <span className="font-mono text-[11px] text-[#292A35] uppercase">{value}</span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="sr-only"
          />
        </label>
      </div>
      <div className="flex items-center gap-1.5">
        {QUICK_INK_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            title={hex}
            onClick={() => onChange(hex)}
            className={`w-6 h-6 rounded-lg border transition-transform hover:scale-110 cursor-pointer ${
              value.toLowerCase() === hex.toLowerCase()
                ? 'border-[#FF6B8A] ring-2 ring-[#FF6B8A]/25'
                : 'border-[#292A35]/15'
            }`}
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
    </div>
  );
}

export function RightPropertiesPanel({ compact = false }: { compact?: boolean }) {
  const { navigate, notify } = useAppStore();
  const {
    project,
    assignPhotoToSlot,
    removePhotoFromSlot,
    updatePhotoCrop,
    updatePhotoFilters,
    updatePhotoOpacity,
    updateElement,
    duplicateElement,
    deleteElement,
    pushCheckpoint,
  } = useProjectStore();
  const { selection, selectElement, clearSelection } = useEditorStore();
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPhotoThumb, setSelectedPhotoThumb] = useState<string | null>(null);

  const selectedPhoto =
    project && selection.type === 'photo'
      ? project.photos.find((p) => p.slotId === selection.slotId)
      : undefined;

  useEffect(() => {
    if (!selectedPhoto) {
      setSelectedPhotoThumb(null);
      return;
    }
    let alive = true;
    void assetUrlManager.getUrl(selectedPhoto.assetId, true).then((url) => {
      if (alive) setSelectedPhotoThumb(url);
    });
    return () => {
      alive = false;
    };
  }, [selectedPhoto?.assetId]);

  if (!project) return null;

  const containerClass = compact
    ? 'w-full bg-white h-full overflow-y-auto studio-scroll p-4 space-y-5'
    : 'w-72 shrink-0 bg-white border-l border-[#292A35]/10 h-full overflow-y-auto studio-scroll p-4 space-y-5';

  // 1. PHOTO SLOT CONTEXTUAL CONTROLS
  if (selection.type === 'photo') {
    const slotId = selection.slotId;
    const photo = selectedPhoto;

    const handleReplace = async (file: File) => {
      const check = validateImageFile(file);
      if (!check.valid) {
        notify(check.error || 'Unsupported file', 'error');
        return;
      }
      const stored = await saveLocalAsset(project.id, file);
      assignPhotoToSlot(slotId, stored.id);
      notify('Slot photo updated.', 'success');
    };

    return (
      <aside className={containerClass}>
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#292A35]">Photo Settings</h3>
          <span className="text-xs font-semibold text-[#5F6274] uppercase tabular-nums">{slotId}</span>
        </div>

        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleReplace(file);
            e.target.value = '';
          }}
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => replaceInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF6B8A] text-white text-xs font-semibold hover:bg-[#E85272] transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            {photo ? 'Replace' : 'Upload'}
          </button>
          <button
            type="button"
            title="Capture with camera"
            onClick={() => navigate({ name: 'capture', projectId: project.id })}
            className="px-3 py-2 rounded-xl border border-[#292A35]/14 text-[#292A35] hover:bg-[#FFF9F0] cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          {photo && (
            <button
              type="button"
              title="Remove photo"
              onClick={() => removePhotoFromSlot(slotId)}
              className="px-3 py-2 rounded-xl border border-[#D63B5C]/30 text-[#D63B5C] hover:bg-[#D63B5C]/10 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {!photo ? (
          <p className="text-xs text-[#5F6274] leading-relaxed bg-[#FFF9F0] p-3.5 rounded-2xl">
            This slot is empty. Upload an image or tap the camera button to capture a photo.
          </p>
        ) : (
          <>
            {/* Filter Presets with Live Filtered Thumbnails */}
            <div className="space-y-2.5 pt-2 border-t border-[#292A35]/8">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#292A35]">Filter Presets</h4>
                <button
                  type="button"
                  onClick={() =>
                    updatePhotoFilters(
                      slotId,
                      { preset: 'none', brightness: 0, contrast: 0, saturation: 0, warmth: 0 },
                      true
                    )
                  }
                  className="text-[11px] font-semibold text-[#D63B5C] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FILTER_PRESETS.map((preset) => {
                  const active = photo.filters.preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        updatePhotoFilters(
                          slotId,
                          {
                            preset: preset.id,
                            brightness: preset.brightness,
                            contrast: preset.contrast,
                            saturation: preset.saturation,
                            warmth: preset.warmth,
                          },
                          true
                        )
                      }
                      className={`p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#FF6B8A] bg-[#FFF9F0] ring-1 ring-[#FF6B8A]/25'
                          : 'border-[#292A35]/10 hover:border-[#292A35]/25'
                      }`}
                    >
                      <div className="h-11 w-full rounded-lg overflow-hidden bg-[#FFF2DB] mb-1">
                        {selectedPhotoThumb && (
                          <img
                            src={selectedPhotoThumb}
                            alt={preset.name}
                            referrerPolicy="no-referrer"
                            style={{ filter: preset.cssPreview }}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div
                        className={`text-[11px] font-semibold truncate px-0.5 ${
                          active ? 'text-[#D63B5C]' : 'text-[#292A35]'
                        }`}
                      >
                        {preset.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Manual Adjustments */}
            <div className="space-y-3 pt-2 border-t border-[#292A35]/8">
              <h4 className="text-xs font-bold text-[#292A35]">Adjustments</h4>
              {(
                [
                  { key: 'brightness', label: 'Brightness', min: -50, max: 50 },
                  { key: 'contrast', label: 'Contrast', min: -50, max: 50 },
                  { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
                  { key: 'warmth', label: 'Warmth', min: -50, max: 50 },
                ] as const
              ).map((adj) => (
                <label key={adj.key} className="block space-y-1.5">
                  <div className="flex justify-between text-xs text-[#5F6274]">
                    <span>{adj.label}</span>
                    <span className="tabular-nums font-semibold text-[#292A35]">
                      {photo.filters[adj.key]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={adj.min}
                    max={adj.max}
                    value={photo.filters[adj.key]}
                    onPointerDown={() => pushCheckpoint()}
                    onChange={(e) =>
                      updatePhotoFilters(slotId, { [adj.key]: Number(e.target.value) }, false)
                    }
                    className="w-full"
                  />
                </label>
              ))}

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs text-[#5F6274]">
                  <span>Opacity</span>
                  <span className="tabular-nums font-semibold text-[#292A35]">
                    {Math.round(photo.opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={Math.round(photo.opacity * 100)}
                  onPointerDown={() => pushCheckpoint()}
                  onChange={(e) => updatePhotoOpacity(slotId, Number(e.target.value) / 100, false)}
                  className="w-full"
                />
              </label>
            </div>

            {/* Crop & Reposition */}
            <div className="space-y-3 pt-2 border-t border-[#292A35]/8">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#292A35]">Crop & Position</h4>
                <button
                  type="button"
                  onClick={() => updatePhotoCrop(slotId, { x: 0, y: 0, scale: 1, rotation: 0 }, true)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5F6274] hover:text-[#292A35] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs text-[#5F6274]">
                  <span>Zoom</span>
                  <span className="tabular-nums font-semibold text-[#292A35]">
                    {Math.round(photo.crop.scale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={250}
                  value={Math.round(photo.crop.scale * 100)}
                  onPointerDown={() => pushCheckpoint()}
                  onChange={(e) => updatePhotoCrop(slotId, { scale: Number(e.target.value) / 100 }, false)}
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs text-[#5F6274]">
                  <span>Horizontal Pan</span>
                  <span className="tabular-nums font-semibold text-[#292A35]">
                    {Math.round(photo.crop.x)}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-240}
                  max={240}
                  value={Math.round(photo.crop.x)}
                  onPointerDown={() => pushCheckpoint()}
                  onChange={(e) => updatePhotoCrop(slotId, { x: Number(e.target.value) }, false)}
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs text-[#5F6274]">
                  <span>Vertical Pan</span>
                  <span className="tabular-nums font-semibold text-[#292A35]">
                    {Math.round(photo.crop.y)}px
                  </span>
                </div>
                <input
                  type="range"
                  min={-240}
                  max={240}
                  value={Math.round(photo.crop.y)}
                  onPointerDown={() => pushCheckpoint()}
                  onChange={(e) => updatePhotoCrop(slotId, { y: Number(e.target.value) }, false)}
                  className="w-full"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs text-[#5F6274]">
                  <span>Rotation</span>
                  <span className="tabular-nums font-semibold text-[#292A35]">
                    {Math.round(photo.crop.rotation)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={Math.round(photo.crop.rotation)}
                  onPointerDown={() => pushCheckpoint()}
                  onChange={(e) => updatePhotoCrop(slotId, { rotation: Number(e.target.value) }, false)}
                  className="w-full"
                />
              </label>
            </div>
          </>
        )}
      </aside>
    );
  }

  // 2. CANVAS ELEMENT CONTEXTUAL CONTROLS
  if (selection.type === 'element') {
    const el = project.elements.find((e) => e.id === selection.elementId);
    if (!el) return null;

    return (
      <aside className={containerClass}>
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-[#292A35] capitalize">
            {el.kind} Properties
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Duplicate element"
              onClick={() => {
                const copy = duplicateElement(el.id);
                if (copy) selectElement(copy.id);
              }}
              className="p-1.5 rounded-lg hover:bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Delete element"
              onClick={() => {
                deleteElement(el.id);
                clearSelection();
              }}
              className="p-1.5 rounded-lg hover:bg-[#D63B5C]/12 text-[#D63B5C] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {el.kind === 'text' && (
          <div className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#292A35]">Text Content</span>
              <textarea
                rows={2}
                value={el.text}
                onChange={(e) => updateElement(el.id, { text: e.target.value }, true)}
                className="w-full rounded-xl border border-[#292A35]/15 px-3 py-2 text-sm text-[#292A35] focus:border-[#FF6B8A]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-[#292A35]">Font Family</span>
              <select
                value={el.fontFamily}
                onChange={(e) => updateElement(el.id, { fontFamily: e.target.value }, true)}
                className="w-full rounded-xl border border-[#292A35]/15 px-3 py-2 text-xs font-semibold text-[#292A35] bg-white"
              >
                {TEXT_FONT_OPTIONS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-xs text-[#5F6274]">Size</span>
                <input
                  type="number"
                  min={14}
                  max={220}
                  value={el.fontSize}
                  onChange={(e) =>
                    updateElement(el.id, { fontSize: Math.max(12, Number(e.target.value)) }, true)
                  }
                  className="w-full rounded-xl border border-[#292A35]/15 px-2.5 py-1.5 text-xs font-semibold tabular-nums"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#5F6274]">Weight</span>
                <select
                  value={el.fontWeight}
                  onChange={(e) =>
                    updateElement(el.id, { fontWeight: e.target.value as '400' | '600' | '700' }, true)
                  }
                  className="w-full rounded-xl border border-[#292A35]/15 px-2 py-1.5 text-xs font-semibold bg-white"
                >
                  <option value="400">Regular</option>
                  <option value="600">SemiBold</option>
                  <option value="700">Bold</option>
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#5F6274]">Alignment</span>
              <div className="inline-flex p-1 rounded-xl bg-[#292A35]/5 gap-1">
                {(
                  [
                    { val: 'left', icon: AlignLeft },
                    { val: 'center', icon: AlignCenter },
                    { val: 'right', icon: AlignRight },
                  ] as const
                ).map((a) => {
                  const Icon = a.icon;
                  return (
                    <button
                      key={a.val}
                      type="button"
                      onClick={() => updateElement(el.id, { align: a.val }, true)}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        el.align === a.val ? 'bg-white text-[#292A35] shadow-xs' : 'text-[#5F6274]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
            </div>

            <InspectorColorField
              label="Text Color"
              value={el.color}
              onChange={(c) => updateElement(el.id, { color: c }, true)}
            />

            <InspectorColorField
              label="Outline Color"
              value={el.strokeColor}
              onChange={(c) => updateElement(el.id, { strokeColor: c }, true)}
            />

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-[#5F6274]">
                <span>Outline Width</span>
                <span className="tabular-nums font-semibold text-[#292A35]">{el.strokeWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                value={el.strokeWidth}
                onPointerDown={() => pushCheckpoint()}
                onChange={(e) => updateElement(el.id, { strokeWidth: Number(e.target.value) }, false)}
                className="w-full"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-[#5F6274]">
                <span>Letter Spacing</span>
                <span className="tabular-nums font-semibold text-[#292A35]">{el.letterSpacing}px</span>
              </div>
              <input
                type="range"
                min={-4}
                max={16}
                value={el.letterSpacing}
                onPointerDown={() => pushCheckpoint()}
                onChange={(e) => updateElement(el.id, { letterSpacing: Number(e.target.value) }, false)}
                className="w-full"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-[#5F6274]">
                <span>Shadow Blur</span>
                <span className="tabular-nums font-semibold text-[#292A35]">{el.shadowBlur}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                value={el.shadowBlur}
                onPointerDown={() => pushCheckpoint()}
                onChange={(e) => updateElement(el.id, { shadowBlur: Number(e.target.value) }, false)}
                className="w-full"
              />
            </label>
          </div>
        )}

        {el.kind === 'shape' && (
          <div className="space-y-3.5">
            <InspectorColorField
              label="Fill Color"
              value={el.fill}
              onChange={(c) => updateElement(el.id, { fill: c }, true)}
            />
            <InspectorColorField
              label="Stroke Color"
              value={el.stroke}
              onChange={(c) => updateElement(el.id, { stroke: c }, true)}
            />
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-[#5F6274]">
                <span>Stroke Width</span>
                <span className="tabular-nums font-semibold text-[#292A35]">{el.strokeWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={el.strokeWidth}
                onPointerDown={() => pushCheckpoint()}
                onChange={(e) => updateElement(el.id, { strokeWidth: Number(e.target.value) }, false)}
                className="w-full"
              />
            </label>
          </div>
        )}

        <div className="space-y-3 pt-3 border-t border-[#292A35]/8">
          <h4 className="text-xs font-bold text-[#292A35]">Transform & Alignment</h4>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateElement(el.id, { scaleX: el.scaleX * -1 }, true)}
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#292A35]/12 text-xs font-semibold hover:bg-[#FFF9F0] cursor-pointer"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              Flip H
            </button>
            <button
              type="button"
              onClick={() => updateElement(el.id, { scaleY: el.scaleY * -1 }, true)}
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#292A35]/12 text-xs font-semibold hover:bg-[#FFF9F0] cursor-pointer"
            >
              <FlipVertical2 className="w-3.5 h-3.5" />
              Flip V
            </button>
            <button
              type="button"
              onClick={() =>
                updateElement(el.id, { x: Math.round(project.canvas.width / 2) }, true)
              }
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#292A35]/12 text-xs font-semibold hover:bg-[#FFF9F0] cursor-pointer"
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
              Center X
            </button>
            <button
              type="button"
              onClick={() =>
                updateElement(el.id, { y: Math.round(project.canvas.height / 2) }, true)
              }
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#292A35]/12 text-xs font-semibold hover:bg-[#FFF9F0] cursor-pointer"
            >
              <MoveVertical className="w-3.5 h-3.5" />
              Center Y
            </button>
          </div>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs text-[#5F6274]">
              <span>Rotation</span>
              <span className="tabular-nums font-semibold text-[#292A35]">
                {Math.round(el.rotation)}°
              </span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              value={Math.round(el.rotation)}
              onPointerDown={() => pushCheckpoint()}
              onChange={(e) => updateElement(el.id, { rotation: Number(e.target.value) }, false)}
              className="w-full"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between text-xs text-[#5F6274]">
              <span>Opacity</span>
              <span className="tabular-nums font-semibold text-[#292A35]">
                {Math.round(el.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={Math.round(el.opacity * 100)}
              onPointerDown={() => pushCheckpoint()}
              onChange={(e) => updateElement(el.id, { opacity: Number(e.target.value) / 100 }, false)}
              className="w-full"
            />
          </label>
        </div>
      </aside>
    );
  }

  // 3. EMPTY SELECTION OVERVIEW
  return (
    <aside className={containerClass}>
      <h3 className="font-display font-bold text-base text-[#292A35]">Inspector</h3>
      <p className="text-xs text-[#5F6274] leading-relaxed">
        Click any <strong>photo slot</strong> on the canvas to adjust crop and filters, or select a <strong>sticker, shape, or text layer</strong> to style and align it.
      </p>
      <div className="p-4 rounded-2xl bg-[#FFF9F0] border border-[#292A35]/8 space-y-2.5 text-xs">
        <div className="flex justify-between">
          <span className="text-[#5F6274]">Canvas Size</span>
          <span className="font-bold text-[#292A35] tabular-nums">
            {project.canvas.width} × {project.canvas.height}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#5F6274]">Photo Slots</span>
          <span className="font-bold text-[#292A35] tabular-nums">
            {project.photos.length} / {project.frameCount}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#5F6274]">Decoration Layers</span>
          <span className="font-bold text-[#292A35] tabular-nums">{project.elements.length}</span>
        </div>
      </div>
    </aside>
  );
}
