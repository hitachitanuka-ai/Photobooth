import {
  Smile,
  Glasses,
  Type,
  Shapes,
  Layers,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
} from 'lucide-react';
import {
  ACCESSORY_ASSETS,
  STICKER_ASSETS,
  svgToDataUrl,
} from '../../constants/assets';
import { useEditorStore, type EditorToolTab } from '../../stores/useEditorStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { ShapeCanvasElement, TextCanvasElement } from '../../types/project';

export const TOOL_TABS: Array<{ id: EditorToolTab; label: string; icon: typeof Smile }> = [
  { id: 'stickers', label: 'Stickers', icon: Smile },
  { id: 'accessories', label: 'Props', icon: Glasses },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'shapes', label: 'Shapes', icon: Shapes },
  { id: 'layers', label: 'Layers', icon: Layers },
];

export function LeftToolPanel({ compact = false }: { compact?: boolean }) {
  const {
    project,
    addElement,
    duplicateElement,
    deleteElement,
    reorderElement,
    toggleElementVisibility,
    toggleElementLock,
  } = useProjectStore();
  const {
    activeTool,
    setActiveTool,
    selection,
    selectElement,
  } = useEditorStore();

  if (!project) return null;

  const handleAddDecorative = (
    assetKey: string,
    name: string,
    kind: 'sticker' | 'accessory',
    w: number,
    h: number
  ) => {
    const created = addElement({
      kind,
      assetKey,
      name,
      x: Math.round(project.canvas.width / 2),
      y: Math.round(project.canvas.height / 2),
      width: w,
      height: h,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      visible: true,
      locked: false,
    });
    if (created) selectElement(created.id);
  };

  const handleAddTextPreset = (preset: 'heading' | 'handwritten' | 'datestamp') => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    const base: Omit<TextCanvasElement, 'id' | 'zIndex'> =
      preset === 'heading'
        ? {
            kind: 'text',
            name: 'Title Text',
            text: 'BEST DAY EVER',
            fontFamily: 'Fredoka',
            fontSize: 64,
            fontWeight: '700',
            color: '#292A35',
            align: 'center',
            letterSpacing: 1,
            lineHeight: 1.15,
            shadowColor: 'rgba(255,255,255,0.6)',
            shadowBlur: 0,
            strokeColor: '#FFFFFF',
            strokeWidth: 4,
            x: Math.round(project.canvas.width / 2),
            y: Math.round(project.canvas.height - 95),
            width: Math.round(project.canvas.width * 0.8),
            height: 90,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            visible: true,
            locked: false,
          }
        : preset === 'handwritten'
          ? {
              kind: 'text',
              name: 'Handwritten Note',
              text: 'sweet memories ♡',
              fontFamily: 'Caveat',
              fontSize: 62,
              fontWeight: '700',
              color: '#D63B5C',
              align: 'center',
              letterSpacing: 0,
              lineHeight: 1.2,
              shadowColor: 'rgba(41,42,53,0.18)',
              shadowBlur: 0,
              strokeColor: '#FFFFFF',
              strokeWidth: 0,
              x: Math.round(project.canvas.width / 2),
              y: Math.round(project.canvas.height - 85),
              width: Math.round(project.canvas.width * 0.78),
              height: 80,
              rotation: -3,
              scaleX: 1,
              scaleY: 1,
              opacity: 1,
              visible: true,
              locked: false,
            }
          : {
              kind: 'text',
              name: 'Date Stamp',
              text: today.toUpperCase(),
              fontFamily: 'Space Mono',
              fontSize: 32,
              fontWeight: '700',
              color: '#FFB45B',
              align: 'center',
              letterSpacing: 3,
              lineHeight: 1.2,
              shadowColor: 'rgba(0,0,0,0.45)',
              shadowBlur: 6,
              strokeColor: '#292A35',
              strokeWidth: 1,
              x: Math.round(project.canvas.width / 2),
              y: Math.round(project.canvas.height - 70),
              width: Math.round(project.canvas.width * 0.7),
              height: 50,
              rotation: 0,
              scaleX: 1,
              scaleY: 1,
              opacity: 0.95,
              visible: true,
              locked: false,
            };

    const created = addElement(base);
    if (created) selectElement(created.id);
  };

  const handleAddShape = (
    shapeType: ShapeCanvasElement['shapeType'],
    fill: string,
    label: string
  ) => {
    const created = addElement({
      kind: 'shape',
      shapeType,
      name: label,
      fill,
      stroke: '#292A35',
      strokeWidth: 4,
      cornerRadius: shapeType === 'rect' ? 24 : 0,
      x: Math.round(project.canvas.width / 2),
      y: Math.round(project.canvas.height / 2),
      width: shapeType === 'pill' ? 280 : 160,
      height: shapeType === 'pill' ? 96 : 160,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      visible: true,
      locked: false,
    });
    if (created) selectElement(created.id);
  };

  const sortedLayers = [...project.elements].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <div className={`flex h-full bg-white ${compact ? 'flex-col' : 'border-r border-[#292A35]/10'}`}>
      {/* Vertical Tool Rail on Desktop */}
      {!compact && (
        <div className="w-[74px] shrink-0 border-r border-[#292A35]/8 py-3 px-1.5 flex flex-col gap-1 overflow-y-auto studio-scroll bg-[#FFFDF9]">
          {TOOL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTool === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTool(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-2xl text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF6B8A]/14 text-[#D63B5C]'
                    : 'text-[#5F6274] hover:bg-[#292A35]/5 hover:text-[#292A35]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Tool Drawer Body */}
      <div className={`${compact ? 'w-full' : 'w-[280px]'} flex-1 overflow-y-auto studio-scroll p-4 space-y-5`}>
        {/* STICKERS TAB */}
        {activeTool === 'stickers' && (
          <div className="space-y-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#292A35]">Stickers</h3>
              <p className="text-xs text-[#5F6274] mt-0.5">Tap any sticker to place it on your canvas.</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {STICKER_ASSETS.map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() =>
                    handleAddDecorative(st.key, st.name, 'sticker', st.defaultWidth, st.defaultHeight)
                  }
                  className="p-3 rounded-2xl border border-[#292A35]/10 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
                >
                  <img
                    src={svgToDataUrl(st.svg)}
                    alt={st.name}
                    className="w-12 h-12 object-contain"
                  />
                  <span className="text-[11px] font-semibold text-[#292A35]">{st.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ACCESSORIES TAB */}
        {activeTool === 'accessories' && (
          <div className="space-y-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#292A35]">Photobooth Props</h3>
              <p className="text-xs text-[#5F6274] mt-0.5">Glasses, crowns, ears, and speech tags.</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {ACCESSORY_ASSETS.map((acc) => (
                <button
                  key={acc.key}
                  type="button"
                  onClick={() =>
                    handleAddDecorative(acc.key, acc.name, 'accessory', acc.defaultWidth, acc.defaultHeight)
                  }
                  className="p-3 rounded-2xl border border-[#292A35]/10 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
                >
                  <img
                    src={svgToDataUrl(acc.svg)}
                    alt={acc.name}
                    className="w-16 h-11 object-contain"
                  />
                  <span className="text-[11px] font-semibold text-[#292A35]">{acc.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TEXT TAB */}
        {activeTool === 'text' && (
          <div className="space-y-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#292A35]">Typography</h3>
              <p className="text-xs text-[#5F6274] mt-0.5">Add editable titles, captions, or date stamps.</p>
            </div>
            <button
              type="button"
              onClick={() => handleAddTextPreset('heading')}
              className="w-full p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] text-left transition-colors cursor-pointer"
            >
              <div className="font-display text-xl font-bold text-[#292A35]">Add Headline</div>
              <div className="text-xs text-[#5F6274] mt-0.5">Bold playful title with optional outline</div>
            </button>
            <button
              type="button"
              onClick={() => handleAddTextPreset('handwritten')}
              className="w-full p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] text-left transition-colors cursor-pointer"
            >
              <div style={{ fontFamily: 'Caveat, cursive' }} className="text-2xl font-bold text-[#D63B5C]">
                Add Handwritten Note
              </div>
              <div className="text-xs text-[#5F6274] mt-0.5">Personal script caption for keepsakes</div>
            </button>
            <button
              type="button"
              onClick={() => handleAddTextPreset('datestamp')}
              className="w-full p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] text-left transition-colors cursor-pointer"
            >
              <div className="font-mono text-sm font-bold text-[#B8680B]">NOV 27, 2026</div>
              <div className="text-xs text-[#5F6274] mt-0.5">Classic film date stamp</div>
            </button>
          </div>
        )}

        {/* SHAPES TAB */}
        {activeTool === 'shapes' && (
          <div className="space-y-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#292A35]">Shapes</h3>
              <p className="text-xs text-[#5F6274] mt-0.5">Add graphic badges, banners, and accents.</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleAddShape('rect', '#FFD95C', 'Rounded Card')}
                className="p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FFD95C] border-2 border-[#292A35]" />
                <span className="text-xs font-semibold">Card</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddShape('circle', '#8CD8B5', 'Circle Badge')}
                className="p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#8CD8B5] border-2 border-[#292A35]" />
                <span className="text-xs font-semibold">Circle</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddShape('pill', '#79B9F2', 'Label Ribbon')}
                className="p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
              >
                <div className="w-14 h-7 rounded-full bg-[#79B9F2] border-2 border-[#292A35]" />
                <span className="text-xs font-semibold">Ribbon</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddShape('star', '#FFB45B', 'Star Shape')}
                className="p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 flex items-center justify-center text-2xl text-[#FFB45B]">★</div>
                <span className="text-xs font-semibold">Star</span>
              </button>
              <button
                type="button"
                onClick={() => handleAddShape('heart', '#FF6B8A', 'Heart Shape')}
                className="p-4 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] flex flex-col items-center gap-2 transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 flex items-center justify-center text-2xl text-[#FF6B8A]">♥</div>
                <span className="text-xs font-semibold">Heart</span>
              </button>
            </div>
          </div>
        )}

        {/* LAYERS TAB */}
        {activeTool === 'layers' && (
          <div className="space-y-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#292A35]">
                Layers ({sortedLayers.length})
              </h3>
              <p className="text-xs text-[#5F6274] mt-0.5">
                Reorder, hide, lock, duplicate, or remove elements.
              </p>
            </div>

            {sortedLayers.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#FFF9F0] border border-[#292A35]/8 text-center text-xs text-[#5F6274] leading-relaxed">
                No stickers, text, or shapes yet. Add decorations to manage their stacking order here.
              </div>
            ) : (
              <div className="space-y-2">
                {sortedLayers.map((el) => {
                  const isSel = selection.type === 'element' && selection.elementId === el.id;
                  return (
                    <div
                      key={el.id}
                      onClick={() => selectElement(el.id)}
                      className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        isSel
                          ? 'border-[#FF6B8A] bg-[#FFF9F0]'
                          : 'border-[#292A35]/10 hover:border-[#292A35]/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-[#292A35] truncate">
                          {el.kind === 'text' ? `"${el.text.slice(0, 18)}"` : el.name}
                        </span>
                        <span className="text-[10px] text-[#5F6274] capitalize shrink-0">{el.kind}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title="Bring forward"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderElement(el.id, 'up');
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Send backward"
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderElement(el.id, 'down');
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title={el.visible ? 'Hide layer' : 'Show layer'}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleElementVisibility(el.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
                        >
                          {el.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          title={el.locked ? 'Unlock layer' : 'Lock layer'}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleElementLock(el.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
                        >
                          {el.locked ? (
                            <Lock className="w-3.5 h-3.5 text-[#D63B5C]" />
                          ) : (
                            <Unlock className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="Duplicate"
                          onClick={(e) => {
                            e.stopPropagation();
                            const copy = duplicateElement(el.id);
                            if (copy) selectElement(copy.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#292A35]/8 text-[#5F6274] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteElement(el.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#D63B5C]/12 text-[#D63B5C] ml-auto cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
