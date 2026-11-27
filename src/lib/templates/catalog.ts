import type { FrameCount, TemplateCategory, TemplateDefinition, TemplateSlot } from '../../types/project';
import { templateDefinitionSchema } from '../validation/schemas';

function makeGridSlots(
  cols: number,
  rows: number,
  canvasWidth: number,
  canvasHeight: number,
  padding: number,
  spacing: number,
  bottomExtra = 0,
  count?: number,
  borderRadius = 20
): TemplateSlot[] {
  const total = count ?? cols * rows;
  const usableW = canvasWidth - padding * 2 - spacing * (cols - 1);
  const usableH = canvasHeight - padding * 2 - bottomExtra - spacing * (rows - 1);
  const slotW = Math.round(usableW / cols);
  const slotH = Math.round(usableH / rows);
  const slots: TemplateSlot[] = [];

  for (let i = 0; i < total; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    slots.push({
      id: `slot-${String(i + 1).padStart(2, '0')}`,
      index: i,
      x: Math.round(padding + col * (slotW + spacing)),
      y: Math.round(padding + row * (slotH + spacing)),
      width: slotW,
      height: slotH,
      fit: 'cover',
      borderRadius,
    });
  }
  return slots;
}

const RAW_TEMPLATES: TemplateDefinition[] = [
  // ===================== 2 SLOTS (3 variations) =====================
  {
    id: 'duo-vertical-strip',
    name: 'Duo Classic Strip',
    category: 'vertical-strip',
    frameCount: 2,
    canvas: { width: 1000, height: 1800, orientation: 'portrait' },
    slots: makeGridSlots(1, 2, 1000, 1800, 72, 48, 160, 2, 24),
    defaultBackground: { type: 'solid', color: '#FFF2DB', opacity: 1, blur: 0 },
    styling: { spacing: 48, padding: 72, borderRadius: 24, borderWidth: 0, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'duo-horizontal-postcard',
    name: 'Twin Postcard',
    category: 'horizontal-strip',
    frameCount: 2,
    canvas: { width: 1800, height: 1100, orientation: 'landscape' },
    slots: makeGridSlots(2, 1, 1800, 1100, 72, 44, 100, 2, 24),
    defaultBackground: { type: 'gradient', color: '#FF6B8A', gradientColors: ['#FF6B8A', '#FFB45B'], gradientAngle: 135, opacity: 1, blur: 0 },
    styling: { spacing: 44, padding: 72, borderRadius: 24, borderWidth: 8, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'duo-square-split',
    name: 'Square Polaroid Pair',
    category: 'square-grid',
    frameCount: 2,
    canvas: { width: 1400, height: 1400, orientation: 'square' },
    slots: [
      { id: 'slot-01', index: 0, x: 80, y: 120, width: 590, height: 960, fit: 'cover', borderRadius: 20 },
      { id: 'slot-02', index: 1, x: 730, y: 240, width: 590, height: 960, fit: 'cover', borderRadius: 20 },
    ],
    defaultBackground: { type: 'pattern', color: '#FFF9F0', patternId: 'polka-dots', patternColor: '#A998F5', opacity: 1, blur: 0 },
    styling: { spacing: 60, padding: 80, borderRadius: 20, borderWidth: 10, borderColor: '#FFFFFF' },
    version: 1,
  },

  // ===================== 3 SLOTS (3 variations) =====================
  {
    id: 'trio-film-strip',
    name: 'Trio Booth Strip',
    category: 'vertical-strip',
    frameCount: 3,
    canvas: { width: 900, height: 2200, orientation: 'portrait' },
    slots: makeGridSlots(1, 3, 900, 2200, 64, 42, 180, 3, 22),
    defaultBackground: { type: 'solid', color: '#FFD1DC', opacity: 1, blur: 0 },
    styling: { spacing: 42, padding: 64, borderRadius: 22, borderWidth: 0, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'trio-wide-cinema',
    name: 'Cinema Trio',
    category: 'horizontal-strip',
    frameCount: 3,
    canvas: { width: 2100, height: 1000, orientation: 'landscape' },
    slots: makeGridSlots(3, 1, 2100, 1000, 64, 36, 90, 3, 18),
    defaultBackground: { type: 'solid', color: '#292A35', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 64, borderRadius: 18, borderWidth: 4, borderColor: '#FFD95C' },
    version: 1,
  },
  {
    id: 'trio-hero-collage',
    name: 'Editorial Hero Trio',
    category: 'asymmetrical-collage',
    frameCount: 3,
    canvas: { width: 1500, height: 1500, orientation: 'square' },
    slots: [
      { id: 'slot-01', index: 0, x: 70, y: 70, width: 820, height: 1360, fit: 'cover', borderRadius: 24 },
      { id: 'slot-02', index: 1, x: 930, y: 70, width: 500, height: 660, fit: 'cover', borderRadius: 24 },
      { id: 'slot-03', index: 2, x: 930, y: 770, width: 500, height: 660, fit: 'cover', borderRadius: 24 },
    ],
    defaultBackground: { type: 'gradient', color: '#8CD8B5', gradientColors: ['#8CD8B5', '#79B9F2'], gradientAngle: 145, opacity: 1, blur: 0 },
    styling: { spacing: 40, padding: 70, borderRadius: 24, borderWidth: 8, borderColor: '#FFFFFF' },
    version: 1,
  },

  // ===================== 4 SLOTS (4 variations) =====================
  {
    id: 'playful-classic-04',
    name: 'Classic 4-Cut Strip',
    category: 'vertical-strip',
    frameCount: 4,
    canvas: { width: 900, height: 2400, orientation: 'portrait' },
    slots: makeGridSlots(1, 4, 900, 2400, 60, 36, 180, 4, 20),
    defaultBackground: { type: 'solid', color: '#FFF2DB', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 60, borderRadius: 20, borderWidth: 0, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'quad-square-grid',
    name: 'Pop 2×2 Grid',
    category: 'square-grid',
    frameCount: 4,
    canvas: { width: 1600, height: 1600, orientation: 'square' },
    slots: makeGridSlots(2, 2, 1600, 1600, 72, 40, 100, 4, 24),
    defaultBackground: { type: 'gradient', color: '#FF6B8A', gradientColors: ['#FFC2D4', '#C4E0FF'], gradientAngle: 120, opacity: 1, blur: 0 },
    styling: { spacing: 40, padding: 72, borderRadius: 24, borderWidth: 8, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'quad-portrait-card',
    name: 'Keepsake 4-Card',
    category: 'portrait-collage',
    frameCount: 4,
    canvas: { width: 1400, height: 1900, orientation: 'portrait' },
    slots: makeGridSlots(2, 2, 1400, 1900, 70, 36, 170, 4, 22),
    defaultBackground: { type: 'pattern', color: '#FFFFFF', patternId: 'gingham', patternColor: '#FFB6C9', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 70, borderRadius: 22, borderWidth: 8, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'quad-horizontal-ribbon',
    name: 'Panoramic 4-Strip',
    category: 'horizontal-strip',
    frameCount: 4,
    canvas: { width: 2200, height: 900, orientation: 'landscape' },
    slots: makeGridSlots(4, 1, 2200, 900, 56, 32, 80, 4, 18),
    defaultBackground: { type: 'solid', color: '#79B9F2', opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 56, borderRadius: 18, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },

  // ===================== 5 SLOTS (3 variations) =====================
  {
    id: 'five-spotlight-portrait',
    name: 'Spotlight 5 Collage',
    category: 'asymmetrical-collage',
    frameCount: 5,
    canvas: { width: 1400, height: 1900, orientation: 'portrait' },
    slots: [
      { id: 'slot-01', index: 0, x: 70, y: 70, width: 1260, height: 640, fit: 'cover', borderRadius: 24 },
      { id: 'slot-02', index: 1, x: 70, y: 746, width: 612, height: 470, fit: 'cover', borderRadius: 20 },
      { id: 'slot-03', index: 2, x: 718, y: 746, width: 612, height: 470, fit: 'cover', borderRadius: 20 },
      { id: 'slot-04', index: 3, x: 70, y: 1252, width: 612, height: 470, fit: 'cover', borderRadius: 20 },
      { id: 'slot-05', index: 4, x: 718, y: 1252, width: 612, height: 470, fit: 'cover', borderRadius: 20 },
    ],
    defaultBackground: { type: 'solid', color: '#FFF2DB', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 70, borderRadius: 22, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'five-landscape-story',
    name: 'Storyboard 5 Wide',
    category: 'landscape-collage',
    frameCount: 5,
    canvas: { width: 2000, height: 1300, orientation: 'landscape' },
    slots: [
      { id: 'slot-01', index: 0, x: 70, y: 70, width: 760, height: 1080, fit: 'cover', borderRadius: 22 },
      { id: 'slot-02', index: 1, x: 866, y: 70, width: 514, height: 522, fit: 'cover', borderRadius: 20 },
      { id: 'slot-03', index: 2, x: 1416, y: 70, width: 514, height: 522, fit: 'cover', borderRadius: 20 },
      { id: 'slot-04', index: 3, x: 866, y: 628, width: 514, height: 522, fit: 'cover', borderRadius: 20 },
      { id: 'slot-05', index: 4, x: 1416, y: 628, width: 514, height: 522, fit: 'cover', borderRadius: 20 },
    ],
    defaultBackground: { type: 'gradient', color: '#A998F5', gradientColors: ['#A998F5', '#FF6B8A'], gradientAngle: 145, opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 70, borderRadius: 20, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'five-square-mosaic',
    name: 'Mosaic 5 Square',
    category: 'square-grid',
    frameCount: 5,
    canvas: { width: 1600, height: 1600, orientation: 'square' },
    slots: [
      { id: 'slot-01', index: 0, x: 64, y: 64, width: 718, height: 680, fit: 'cover', borderRadius: 20 },
      { id: 'slot-02', index: 1, x: 818, y: 64, width: 718, height: 680, fit: 'cover', borderRadius: 20 },
      { id: 'slot-03', index: 2, x: 64, y: 780, width: 468, height: 680, fit: 'cover', borderRadius: 20 },
      { id: 'slot-04', index: 3, x: 566, y: 780, width: 468, height: 680, fit: 'cover', borderRadius: 20 },
      { id: 'slot-05', index: 4, x: 1068, y: 780, width: 468, height: 680, fit: 'cover', borderRadius: 20 },
    ],
    defaultBackground: { type: 'pattern', color: '#FFF9F0', patternId: 'confetti', patternColor: '#FFB45B', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 64, borderRadius: 20, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },

  // ===================== 6 SLOTS (3 variations) =====================
  {
    id: 'six-portrait-grid',
    name: 'Classic 2×3 Booth',
    category: 'portrait-collage',
    frameCount: 6,
    canvas: { width: 1400, height: 2100, orientation: 'portrait' },
    slots: makeGridSlots(2, 3, 1400, 2100, 68, 36, 150, 6, 20),
    defaultBackground: { type: 'solid', color: '#8CD8B5', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 68, borderRadius: 20, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'six-landscape-sheet',
    name: 'Contact Sheet 3×2',
    category: 'landscape-collage',
    frameCount: 6,
    canvas: { width: 2100, height: 1400, orientation: 'landscape' },
    slots: makeGridSlots(3, 2, 2100, 1400, 68, 36, 110, 6, 18),
    defaultBackground: { type: 'solid', color: '#292A35', opacity: 1, blur: 0 },
    styling: { spacing: 36, padding: 68, borderRadius: 18, borderWidth: 4, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'six-asym-magazine',
    name: 'Zine Spread 6',
    category: 'asymmetrical-collage',
    frameCount: 6,
    canvas: { width: 1600, height: 1800, orientation: 'portrait' },
    slots: [
      { id: 'slot-01', index: 0, x: 64, y: 64, width: 960, height: 780, fit: 'cover', borderRadius: 22 },
      { id: 'slot-02', index: 1, x: 1056, y: 64, width: 480, height: 374, fit: 'cover', borderRadius: 18 },
      { id: 'slot-03', index: 2, x: 1056, y: 470, width: 480, height: 374, fit: 'cover', borderRadius: 18 },
      { id: 'slot-04', index: 3, x: 64, y: 876, width: 468, height: 760, fit: 'cover', borderRadius: 20 },
      { id: 'slot-05', index: 4, x: 566, y: 876, width: 468, height: 760, fit: 'cover', borderRadius: 20 },
      { id: 'slot-06', index: 5, x: 1068, y: 876, width: 468, height: 760, fit: 'cover', borderRadius: 20 },
    ],
    defaultBackground: { type: 'gradient', color: '#FFD95C', gradientColors: ['#FFD95C', '#FFF2DB'], gradientAngle: 180, opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 64, borderRadius: 20, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },

  // ===================== 7 SLOTS (3 variations) =====================
  {
    id: 'seven-hero-poster',
    name: 'Lucky 7 Poster',
    category: 'asymmetrical-collage',
    frameCount: 7,
    canvas: { width: 1500, height: 2100, orientation: 'portrait' },
    slots: [
      { id: 'slot-01', index: 0, x: 64, y: 64, width: 1372, height: 640, fit: 'cover', borderRadius: 22 },
      { id: 'slot-02', index: 1, x: 64, y: 736, width: 436, height: 570, fit: 'cover', borderRadius: 18 },
      { id: 'slot-03', index: 2, x: 532, y: 736, width: 436, height: 570, fit: 'cover', borderRadius: 18 },
      { id: 'slot-04', index: 3, x: 1000, y: 736, width: 436, height: 570, fit: 'cover', borderRadius: 18 },
      { id: 'slot-05', index: 4, x: 64, y: 1338, width: 436, height: 570, fit: 'cover', borderRadius: 18 },
      { id: 'slot-06', index: 5, x: 532, y: 1338, width: 436, height: 570, fit: 'cover', borderRadius: 18 },
      { id: 'slot-07', index: 6, x: 1000, y: 1338, width: 436, height: 570, fit: 'cover', borderRadius: 18 },
    ],
    defaultBackground: { type: 'solid', color: '#FFE5EC', opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 64, borderRadius: 20, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'seven-wide-gallery',
    name: 'Gallery Wall 7',
    category: 'landscape-collage',
    frameCount: 7,
    canvas: { width: 2100, height: 1400, orientation: 'landscape' },
    slots: [
      { id: 'slot-01', index: 0, x: 60, y: 60, width: 640, height: 1200, fit: 'cover', borderRadius: 20 },
      { id: 'slot-02', index: 1, x: 732, y: 60, width: 414, height: 584, fit: 'cover', borderRadius: 18 },
      { id: 'slot-03', index: 2, x: 1178, y: 60, width: 414, height: 584, fit: 'cover', borderRadius: 18 },
      { id: 'slot-04', index: 3, x: 1624, y: 60, width: 416, height: 584, fit: 'cover', borderRadius: 18 },
      { id: 'slot-05', index: 4, x: 732, y: 676, width: 414, height: 584, fit: 'cover', borderRadius: 18 },
      { id: 'slot-06', index: 5, x: 1178, y: 676, width: 414, height: 584, fit: 'cover', borderRadius: 18 },
      { id: 'slot-07', index: 6, x: 1624, y: 676, width: 416, height: 584, fit: 'cover', borderRadius: 18 },
    ],
    defaultBackground: { type: 'pattern', color: '#FFFFFF', patternId: 'grid-paper', patternColor: '#D6D9E2', opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 60, borderRadius: 18, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'seven-square-feature',
    name: 'Scrapbook 7 Square',
    category: 'square-grid',
    frameCount: 7,
    canvas: { width: 1800, height: 1800, orientation: 'square' },
    slots: [
      { id: 'slot-01', index: 0, x: 60, y: 60, width: 824, height: 540, fit: 'cover', borderRadius: 20 },
      { id: 'slot-02', index: 1, x: 916, y: 60, width: 824, height: 540, fit: 'cover', borderRadius: 20 },
      { id: 'slot-03', index: 2, x: 60, y: 632, width: 538, height: 520, fit: 'cover', borderRadius: 18 },
      { id: 'slot-04', index: 3, x: 630, y: 632, width: 540, height: 520, fit: 'cover', borderRadius: 18 },
      { id: 'slot-05', index: 4, x: 1202, y: 632, width: 538, height: 520, fit: 'cover', borderRadius: 18 },
      { id: 'slot-06', index: 5, x: 60, y: 1184, width: 824, height: 516, fit: 'cover', borderRadius: 20 },
      { id: 'slot-07', index: 6, x: 916, y: 1184, width: 824, height: 516, fit: 'cover', borderRadius: 20 },
    ],
    defaultBackground: { type: 'gradient', color: '#B7E8CE', gradientColors: ['#B7E8CE', '#FFF6DC'], gradientAngle: 180, opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 60, borderRadius: 18, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },

  // ===================== 8 SLOTS (3 variations) =====================
  {
    id: 'eight-double-strip',
    name: 'Double 4-Cut Strip',
    category: 'portrait-collage',
    frameCount: 8,
    canvas: { width: 1500, height: 2200, orientation: 'portrait' },
    slots: makeGridSlots(2, 4, 1500, 2200, 64, 34, 140, 8, 18),
    defaultBackground: { type: 'solid', color: '#FFF2DB', opacity: 1, blur: 0 },
    styling: { spacing: 34, padding: 64, borderRadius: 18, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'eight-wide-contact',
    name: 'Retro 4×2 Contact Sheet',
    category: 'landscape-collage',
    frameCount: 8,
    canvas: { width: 2200, height: 1350, orientation: 'landscape' },
    slots: makeGridSlots(4, 2, 2200, 1350, 64, 32, 110, 8, 16),
    defaultBackground: { type: 'solid', color: '#A998F5', opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 64, borderRadius: 16, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
  {
    id: 'eight-party-collage',
    name: 'Party Memories 8',
    category: 'asymmetrical-collage',
    frameCount: 8,
    canvas: { width: 1800, height: 1800, orientation: 'square' },
    slots: [
      { id: 'slot-01', index: 0, x: 56, y: 56, width: 540, height: 540, fit: 'cover', borderRadius: 18 },
      { id: 'slot-02', index: 1, x: 628, y: 56, width: 544, height: 540, fit: 'cover', borderRadius: 18 },
      { id: 'slot-03', index: 2, x: 1204, y: 56, width: 540, height: 540, fit: 'cover', borderRadius: 18 },
      { id: 'slot-04', index: 3, x: 56, y: 628, width: 828, height: 520, fit: 'cover', borderRadius: 20 },
      { id: 'slot-05', index: 4, x: 916, y: 628, width: 828, height: 520, fit: 'cover', borderRadius: 20 },
      { id: 'slot-06', index: 5, x: 56, y: 1180, width: 540, height: 520, fit: 'cover', borderRadius: 18 },
      { id: 'slot-07', index: 6, x: 628, y: 1180, width: 544, height: 520, fit: 'cover', borderRadius: 18 },
      { id: 'slot-08', index: 7, x: 1204, y: 1180, width: 540, height: 520, fit: 'cover', borderRadius: 18 },
    ],
    defaultBackground: { type: 'pattern', color: '#FFF9F0', patternId: 'checkerboard', patternColor: '#FFD95C', opacity: 1, blur: 0 },
    styling: { spacing: 32, padding: 56, borderRadius: 18, borderWidth: 6, borderColor: '#FFFFFF' },
    version: 1,
  },
];

// Validate every template definition at load time (Blueprint Section 10.3)
export const TEMPLATE_CATALOG: TemplateDefinition[] = RAW_TEMPLATES.map((tpl) => {
  const parsed = templateDefinitionSchema.parse(tpl);
  if (parsed.slots.length !== parsed.frameCount) {
    throw new Error(`Template ${parsed.id} slot count mismatch`);
  }
  return parsed;
});

export const DEFAULT_TEMPLATE_ID = 'playful-classic-04';

export function getTemplateById(templateId: string): TemplateDefinition {
  return (
    TEMPLATE_CATALOG.find((t) => t.id === templateId) ??
    TEMPLATE_CATALOG.find((t) => t.id === DEFAULT_TEMPLATE_ID) ??
    TEMPLATE_CATALOG[0]
  );
}

export function filterTemplates(options: {
  frameCount?: FrameCount | 'all';
  category?: TemplateCategory | 'all';
  query?: string;
}): TemplateDefinition[] {
  return TEMPLATE_CATALOG.filter((tpl) => {
    if (options.frameCount && options.frameCount !== 'all' && tpl.frameCount !== options.frameCount) {
      return false;
    }
    if (options.category && options.category !== 'all' && tpl.category !== options.category) {
      return false;
    }
    if (options.query && options.query.trim().length > 0) {
      const q = options.query.toLowerCase();
      return tpl.name.toLowerCase().includes(q) || tpl.category.toLowerCase().includes(q);
    }
    return true;
  });
}

export const TEMPLATE_CATEGORY_LABELS: Record<TemplateCategory, string> = {
  'vertical-strip': 'Vertical Strip',
  'horizontal-strip': 'Horizontal Strip',
  'square-grid': 'Square Grid',
  'portrait-collage': 'Portrait Collage',
  'landscape-collage': 'Landscape Collage',
  'asymmetrical-collage': 'Asymmetrical Collage',
};
