import type { BackgroundConfig, TemplateSlot } from '../../types/project';
import {
  getReferencePreviewCanvasSize,
  getReferencePreviewSlots,
  REFERENCE_FRAME_THEMES,
  renderReferenceFrameThemeOverlay,
} from './referenceFrameThemes';

export type FrameThemeCategory = 'typography' | 'minimal' | 'retro' | 'party' | 'cute';

export interface FrameThemeDefinition {
  id: string;
  name: string;
  category: FrameThemeCategory;
  tagline: string;
  hasBrandText: boolean;
  recommendedBackground: BackgroundConfig;
  recommendedFrameStyle: {
    borderRadius: number;
    borderWidth: number;
    borderColor: string;
    overlayThemeId: string;
  };
}

export interface FrameOverlayRenderOptions {
  hideBrandMark?: boolean;
}

export const FRAME_THEME_CATEGORY_LABELS: Record<FrameThemeCategory | 'all', string> = {
  all: 'All',
  typography: 'Typography',
  minimal: 'Elegant',
  retro: 'Retro',
  party: 'Party',
  cute: 'Cute',
};

export const FRAME_THEMES: FrameThemeDefinition[] = [
  {
    id: 'none',
    name: 'Clean Classic',
    category: 'minimal',
    tagline: 'Minimal borderless frame without text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#FFF2DB',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 0,
      borderColor: '#FFFFFF',
      overlayThemeId: 'none',
    },
  },

  // ==================== FEATURED CUTE & EDITORIAL REFERENCE FRAMES ====================
  ...REFERENCE_FRAME_THEMES,

  // ==================== TYPOGRAPHY THEMES ====================
  {
    id: 'editorial-vogue',
    name: 'Editorial Cover',
    category: 'typography',
    tagline: 'Fashion magazine masthead & issue bar',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#F7F4EE',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 6,
      borderWidth: 3,
      borderColor: '#1E1D1B',
      overlayThemeId: 'editorial-vogue',
    },
  },
  {
    id: 'type-memories',
    name: 'Memories Editorial',
    category: 'typography',
    tagline: 'Oversized serif quote · no brand text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#FAF6F0',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 12,
      borderWidth: 3,
      borderColor: '#D6C7B2',
      overlayThemeId: 'type-memories',
    },
  },
  {
    id: 'type-daily-snap',
    name: 'The Daily Snap',
    category: 'typography',
    tagline: 'Vintage newspaper zine · no brand text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#F2EDE2',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 4,
      borderWidth: 3,
      borderColor: '#252320',
      overlayThemeId: 'type-daily-snap',
    },
  },
  {
    id: 'type-good-times',
    name: 'Good Times Poster',
    category: 'typography',
    tagline: 'Chunky pop display type · no brand text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#FFF4EA',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 20,
      borderWidth: 5,
      borderColor: '#292A35',
      overlayThemeId: 'type-good-times',
    },
  },
  {
    id: 'type-poetic-script',
    name: 'Poetic Script',
    category: 'typography',
    tagline: 'Handwritten keepsake note · no brand text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#FBF6EE',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 20,
      borderWidth: 3,
      borderColor: '#E0CFC0',
      overlayThemeId: 'type-poetic-script',
    },
  },
  {
    id: 'type-groovy-sunset',
    name: 'Stay Golden 70s',
    category: 'typography',
    tagline: 'Retro layered sunset type · no brand text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#FFF0DB',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 22,
      borderWidth: 4,
      borderColor: '#D95D39',
      overlayThemeId: 'type-groovy-sunset',
    },
  },
  {
    id: 'type-film-archive',
    name: 'Swiss Archive',
    category: 'typography',
    tagline: 'Clean monospace index · no brand text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#F3F5F8',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 6,
      borderWidth: 2,
      borderColor: '#262A34',
      overlayThemeId: 'type-film-archive',
    },
  },
  {
    id: 'retro-ticket',
    name: 'Cinema Ticket',
    category: 'typography',
    tagline: 'Perforated admit-one stub & serial code',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#F7E9CE',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 10,
      borderWidth: 3,
      borderColor: '#3A2E28',
      overlayThemeId: 'retro-ticket',
    },
  },
  {
    id: 'gallery-minimal',
    name: 'Museum Print',
    category: 'typography',
    tagline: 'Fine gallery mat with bottom archive plate',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FAF9F5',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 4,
      borderWidth: 2,
      borderColor: '#CFCAC0',
      overlayThemeId: 'gallery-minimal',
    },
  },

  // ==================== ELEGANT / MINIMAL THEMES ====================
  {
    id: 'pure-botanical-arch',
    name: 'Ivory Rose (No Text)',
    category: 'minimal',
    tagline: 'Champagne floral border · zero text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#FAF4EA',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 28,
      borderWidth: 4,
      borderColor: '#D6B786',
      overlayThemeId: 'pure-botanical-arch',
    },
  },
  {
    id: 'ivory-floral',
    name: 'Ivory Blossom',
    category: 'minimal',
    tagline: 'Spaced serif dividers & botanical blooms',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FAF4EA',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 28,
      borderWidth: 4,
      borderColor: '#D6B786',
      overlayThemeId: 'ivory-floral',
    },
  },
  {
    id: 'emerald-botanical',
    name: 'Emerald Gold',
    category: 'minimal',
    tagline: 'Forest green, sage foliage & bottom gold seal',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#163026',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 5,
      borderColor: '#D6B26E',
      overlayThemeId: 'emerald-botanical',
    },
  },
  {
    id: 'midnight-ribbon',
    name: 'Midnight Ribbon',
    category: 'minimal',
    tagline: 'Velvet noir, split header & satin ribbon',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#15161E',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 26,
      borderWidth: 3,
      borderColor: '#D8C2A2',
      overlayThemeId: 'midnight-ribbon',
    },
  },
  {
    id: 'sky-marble',
    name: 'Sky Marble Gold',
    category: 'minimal',
    tagline: 'Cloud wash, gold foil & airy footer type',
    hasBrandText: true,
    recommendedBackground: {
      type: 'gradient',
      color: '#D5EBFF',
      gradientColors: ['#CBE6FF', '#F8FBFF'],
      gradientAngle: 145,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 4,
      borderColor: '#D7B36C',
      overlayThemeId: 'sky-marble',
    },
  },

  // ==================== RETRO THEMES ====================
  {
    id: 'cinema-film',
    name: 'Vintage 35mm Film',
    category: 'retro',
    tagline: 'Vertical film edge code, camera & tape',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#EFE5D3',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 8,
      borderWidth: 4,
      borderColor: '#23211E',
      overlayThemeId: 'cinema-film',
    },
  },
  {
    id: 'y2k-cyber-cd',
    name: 'Y2K Cyber CD',
    category: 'retro',
    tagline: 'Chrome pill header & holographic disc',
    hasBrandText: true,
    recommendedBackground: {
      type: 'gradient',
      color: '#4259F0',
      gradientColors: ['#3A50EB', '#A56CFF'],
      gradientAngle: 140,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 18,
      borderWidth: 5,
      borderColor: '#DCE8FF',
      overlayThemeId: 'y2k-cyber-cd',
    },
  },
  {
    id: 'retro-os-gamer',
    name: 'Retro OS 98',
    category: 'retro',
    tagline: 'Pixel window bar, cursor & mini gamepad',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#C9D2FF',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 4,
      borderWidth: 4,
      borderColor: '#23263A',
      overlayThemeId: 'retro-os-gamer',
    },
  },
  {
    id: 'scrapbook-lofi',
    name: 'Lo-Fi Scrapbook',
    category: 'retro',
    tagline: 'Charcoal matte, cassette & kraft tape',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#1B1C25',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 10,
      borderWidth: 5,
      borderColor: '#F3ECE0',
      overlayThemeId: 'scrapbook-lofi',
    },
  },
  {
    id: 'espresso-check',
    name: 'Mocha Check',
    category: 'retro',
    tagline: 'Espresso check & circular cafe stamp',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FAF0E2',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 14,
      borderWidth: 4,
      borderColor: '#4A3525',
      overlayThemeId: 'espresso-check',
    },
  },

  // ==================== PARTY THEMES ====================
  {
    id: 'birthday-party',
    name: 'Birthday Confetti',
    category: 'party',
    tagline: 'Festive bunting flags, balloons & cake',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FFF6EB',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 4,
      borderColor: '#FFD170',
      overlayThemeId: 'birthday-party',
    },
  },
  {
    id: 'neon-disco',
    name: 'Neon Disco',
    category: 'party',
    tagline: 'Tilted neon marquee, disco ball & checks',
    hasBrandText: true,
    recommendedBackground: {
      type: 'gradient',
      color: '#140A26',
      gradientColors: ['#130824', '#261047'],
      gradientAngle: 165,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 20,
      borderWidth: 5,
      borderColor: '#FF5CE1',
      overlayThemeId: 'neon-disco',
    },
  },

  // ==================== CUTE THEMES ====================
  {
    id: 'pure-starry-clouds',
    name: 'Moonlight Clouds (No Text)',
    category: 'cute',
    tagline: 'Crescent moon & dreamy clouds · zero text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'gradient',
      color: '#1A3163',
      gradientColors: ['#172B57', '#25437E'],
      gradientAngle: 180,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 26,
      borderWidth: 4,
      borderColor: '#FBE4A2',
      overlayThemeId: 'pure-starry-clouds',
    },
  },
  {
    id: 'pure-sakura-garden',
    name: 'Sakura Mist (No Text)',
    category: 'cute',
    tagline: 'Cherry blossoms & Mt. Fuji · zero text',
    hasBrandText: false,
    recommendedBackground: {
      type: 'gradient',
      color: '#FFEAF2',
      gradientColors: ['#FFEAF2', '#FFF7FA'],
      gradientAngle: 180,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 4,
      borderColor: '#F7A8C4',
      overlayThemeId: 'pure-sakura-garden',
    },
  },
  {
    id: 'sakura-fuji',
    name: 'Sakura Spring',
    category: 'cute',
    tagline: 'Hanko stamp seal, sakura & Mt. Fuji',
    hasBrandText: true,
    recommendedBackground: {
      type: 'gradient',
      color: '#FFEAF2',
      gradientColors: ['#FFEAF2', '#FFF7FA'],
      gradientAngle: 180,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 4,
      borderColor: '#F7A8C4',
      overlayThemeId: 'sakura-fuji',
    },
  },
  {
    id: 'starry-kitty',
    name: 'Starry Night',
    category: 'cute',
    tagline: 'Stardust script, moon & sleepy kitty',
    hasBrandText: true,
    recommendedBackground: {
      type: 'gradient',
      color: '#1A3163',
      gradientColors: ['#172B57', '#25437E'],
      gradientAngle: 180,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 26,
      borderWidth: 4,
      borderColor: '#FBE4A2',
      overlayThemeId: 'starry-kitty',
    },
  },
  {
    id: 'ocean-reef',
    name: 'Ocean Whale',
    category: 'cute',
    tagline: 'Bubble display type, whale & starfish',
    hasBrandText: true,
    recommendedBackground: {
      type: 'gradient',
      color: '#D6F3FF',
      gradientColors: ['#C4ECFF', '#ECFAFF'],
      gradientAngle: 175,
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 24,
      borderWidth: 4,
      borderColor: '#6CC6F0',
      overlayThemeId: 'ocean-reef',
    },
  },
  {
    id: 'kawaii-pets',
    name: 'Kawaii Pets',
    category: 'cute',
    tagline: 'Blush ribbon badge, kitty, bear & paws',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FFE8EF',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 26,
      borderWidth: 4,
      borderColor: '#FFFFFF',
      overlayThemeId: 'kawaii-pets',
    },
  },
];

export function getFrameThemeById(id?: string): FrameThemeDefinition {
  if (!id) return FRAME_THEMES[0];
  return FRAME_THEMES.find((t) => t.id === id) ?? FRAME_THEMES[0];
}

// ============================================================================
// Geometry & Drawing Primitives
// ============================================================================

interface LayoutMetrics {
  w: number;
  h: number;
  u: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  topMargin: number;
  bottomMargin: number;
  leftMargin: number;
  rightMargin: number;
}

function getMetrics(w: number, h: number, slots?: TemplateSlot[]): LayoutMetrics {
  const u = Math.min(w, h) / 1000;
  if (!slots || slots.length === 0) {
    const padX = w * 0.085;
    const padTop = h * 0.12;
    const padBot = h * 0.12;
    return {
      w,
      h,
      u,
      minX: padX,
      minY: padTop,
      maxX: w - padX,
      maxY: h - padBot,
      topMargin: padTop,
      bottomMargin: padBot,
      leftMargin: padX,
      rightMargin: padX,
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const s of slots) {
    minX = Math.min(minX, s.x);
    minY = Math.min(minY, s.y);
    maxX = Math.max(maxX, s.x + s.width);
    maxY = Math.max(maxY, s.y + s.height);
  }

  return {
    w,
    h,
    u,
    minX,
    minY,
    maxX,
    maxY,
    topMargin: Math.max(0, minY),
    bottomMargin: Math.max(0, h - maxY),
    leftMargin: Math.max(0, minX),
    rightMargin: Math.max(0, w - maxX),
  };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  tracking: number
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * tracking;
  let cursor = cx - totalW / 2;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, cursor, cy);
    cursor += widths[idx] + tracking;
  });
  ctx.restore();
  return totalW;
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFiveStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke?: string,
  lineWidth = 0,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  let angle = -Math.PI / 2;
  const step = Math.PI / 5;
  ctx.moveTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
  for (let i = 0; i < 5; i++) {
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    angle += step;
    ctx.lineTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
    angle += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke?: string,
  lineWidth = 0,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.55, -size * 0.05, -size * 0.55, -size * 0.55, -size * 0.22, -size * 0.55);
  ctx.bezierCurveTo(-size * 0.06, -size * 0.55, 0, -size * 0.38, 0, -size * 0.28);
  ctx.bezierCurveTo(0, -size * 0.38, size * 0.06, -size * 0.55, size * 0.22, -size * 0.55);
  ctx.bezierCurveTo(size * 0.55, -size * 0.55, size * 0.55, -size * 0.05, 0, size * 0.35);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  wid: number,
  angle: number,
  fill: string,
  veinColor?: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (veinColor) {
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = Math.max(1, wid * 0.12);
    ctx.beginPath();
    ctx.moveTo(len * 0.08, 0);
    ctx.lineTo(len * 0.85, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  petalColor: string,
  petalBorder: string,
  centerColor: string,
  petals = 5,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.55, radius * 0.38, radius * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = petalColor;
    ctx.fill();
    ctx.strokeStyle = petalBorder;
    ctx.lineWidth = Math.max(1, radius * 0.07);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = centerColor;
  ctx.fill();
  ctx.restore();
}

function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color = '#FFB7CE'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.6);
  ctx.bezierCurveTo(-size * 0.65, size * 0.1, -size * 0.5, -size * 0.6, -size * 0.12, -size * 0.52);
  ctx.lineTo(0, -size * 0.34);
  ctx.lineTo(size * 0.12, -size * 0.52);
  ctx.bezierCurveTo(size * 0.5, -size * 0.6, size * 0.65, size * 0.1, 0, size * 0.6);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawPawPrint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.25, r * 0.55, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  const toes = [
    [-r * 0.52, -r * 0.22],
    [-r * 0.18, -r * 0.48],
    [r * 0.18, -r * 0.48],
    [r * 0.52, -r * 0.22],
  ];
  for (const [tx, ty] of toes) {
    ctx.beginPath();
    ctx.arc(tx, ty, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeaderText(
  ctx: CanvasRenderingContext2D,
  m: LayoutMetrics,
  title: string,
  opts: {
    font: string;
    color: string;
    strokeColor?: string;
    strokeWidth?: number;
    subtitle?: string;
    subtitleColor?: string;
    subtitleFont?: string;
    shadowColor?: string;
    shadowBlur?: number;
    yOverride?: number;
    rot?: number;
  }
) {
  const headerY = opts.yOverride ?? Math.max(m.u * 30, Math.min(m.topMargin * 0.48, m.u * 62));
  ctx.save();
  ctx.translate(m.w / 2, headerY);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = opts.font;
  if (opts.shadowBlur && opts.shadowColor) {
    ctx.shadowColor = opts.shadowColor;
    ctx.shadowBlur = opts.shadowBlur;
  }
  if (opts.strokeColor && opts.strokeWidth) {
    ctx.strokeStyle = opts.strokeColor;
    ctx.lineWidth = opts.strokeWidth;
    ctx.lineJoin = 'round';
    ctx.strokeText(title, 0, 0);
  }
  ctx.fillStyle = opts.color;
  ctx.fillText(title, 0, 0);

  if (opts.subtitle && m.topMargin >= m.u * 68) {
    ctx.shadowBlur = 0;
    ctx.font = opts.subtitleFont || `600 ${Math.round(m.u * 15)}px "Nunito Sans", sans-serif`;
    ctx.fillStyle = opts.subtitleColor || opts.color;
    ctx.fillText(opts.subtitle, 0, m.u * 25);
  }
  ctx.restore();
}

function drawFooterCaption(
  ctx: CanvasRenderingContext2D,
  m: LayoutMetrics,
  text: string,
  opts: {
    font: string;
    color: string;
    pillBg?: string;
    pillBorder?: string;
    pillBorderWidth?: number;
    x?: number;
    y?: number;
    rot?: number;
  }
) {
  const cx = opts.x ?? m.w / 2;
  const cy = opts.y ?? m.h - Math.max(m.u * 28, Math.min(m.bottomMargin * 0.46, m.u * 56));
  ctx.save();
  ctx.translate(cx, cy);
  if (opts.rot) ctx.rotate(opts.rot);
  ctx.font = opts.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (opts.pillBg) {
    const textW = ctx.measureText(text).width;
    const padX = m.u * 20;
    const boxH = m.u * 38;
    const boxW = textW + padX * 2;
    roundRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, m.u * 14);
    ctx.fillStyle = opts.pillBg;
    ctx.fill();
    if (opts.pillBorder) {
      ctx.strokeStyle = opts.pillBorder;
      ctx.lineWidth = opts.pillBorderWidth ?? m.u * 2.5;
      ctx.stroke();
    }
  }

  ctx.fillStyle = opts.color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawKraftTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  rot: number,
  text: string,
  textColor: string,
  font: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const hw = w / 2;
  const hh = h / 2;
  const teeth = 5;
  const toothDepth = Math.min(w * 0.04, h * 0.16);
  ctx.beginPath();
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(hw, -hh);
  for (let i = 0; i < teeth; i++) {
    const ty1 = -hh + ((i + 0.5) * h) / teeth;
    const ty2 = -hh + ((i + 1) * h) / teeth;
    ctx.lineTo(hw - toothDepth, ty1);
    ctx.lineTo(hw, ty2);
  }
  ctx.lineTo(-hw, hh);
  for (let i = teeth - 1; i >= 0; i--) {
    const ty1 = -hh + ((i + 0.5) * h) / teeth;
    const ty2 = -hh + (i * h) / teeth;
    ctx.lineTo(-hw + toothDepth, ty1);
    ctx.lineTo(-hw, ty2);
  }
  ctx.closePath();

  ctx.shadowColor = 'rgba(0,0,0,0.22)';
  ctx.shadowBlur = h * 0.22;
  ctx.shadowOffsetY = h * 0.08;
  ctx.fillStyle = '#E5D3B3';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(130,104,68,0.35)';
  ctx.lineWidth = Math.max(1, h * 0.03);
  ctx.stroke();

  if (text) {
    ctx.fillStyle = textColor;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, h * 0.03);
  }
  ctx.restore();
}

function drawVerticalEdgeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  clockwise = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(clockwise ? Math.PI / 2 : -Math.PI / 2);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

// ============================================================================
// NEW TYPOGRAPHY-FORWARD THEME RENDERERS
// ============================================================================

function drawEditorialVogue(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;
  const pad = u * 22;

  // Fine magazine outer hairline frame
  ctx.strokeStyle = 'rgba(30, 29, 27, 0.78)';
  ctx.lineWidth = u * 1.8;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Top editorial issue meta strip
  const topY = Math.max(u * 40, Math.min(m.topMargin * 0.5, u * 64));
  ctx.save();
  ctx.fillStyle = '#1E1D1B';
  ctx.font = `700 ${Math.round(u * 44)}px "Playfair Display", Georgia, serif`;
  drawSpacedText(ctx, hideBrand ? 'THE EDITION' : 'RAYASTUDIO', w / 2, topY - u * 4, u * 7);

  // Issue rules below masthead
  if (m.topMargin >= u * 66) {
    const ruleY = topY + u * 24;
    ctx.strokeStyle = 'rgba(30, 29, 27, 0.35)';
    ctx.lineWidth = u * 1.2;
    ctx.beginPath();
    ctx.moveTo(pad + u * 14, ruleY);
    ctx.lineTo(w - pad - u * 14, ruleY);
    ctx.stroke();

    ctx.font = `700 ${Math.round(u * 10.5)}px "Space Mono", monospace`;
    ctx.fillStyle = '#55514B';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('VOL. 04', pad + u * 18, ruleY + u * 12);
    ctx.textAlign = 'center';
    ctx.fillText('PHOTOBOOTH EDITION', w / 2, ruleY + u * 12);
    ctx.textAlign = 'right';
    ctx.fillText('2026', w - pad - u * 18, ruleY + u * 12);
  }

  // Bottom editorial caption
  const botY = h - Math.max(u * 32, Math.min(m.bottomMargin * 0.48, u * 54));
  ctx.font = `italic 600 ${Math.round(u * 21)}px "Playfair Display", Georgia, serif`;
  ctx.fillStyle = '#1E1D1B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('“Captured in Golden Hour”', w / 2, botY);
  ctx.restore();
}

function drawTypeMemories(ctx: CanvasRenderingContext2D, m: LayoutMetrics) {
  const { w, h, u } = m;

  // Delicate cream inner editorial border
  ctx.strokeStyle = 'rgba(138, 118, 96, 0.42)';
  ctx.lineWidth = u * 1.6;
  roundRect(ctx, u * 18, u * 18, w - u * 36, h - u * 36, u * 14);
  ctx.stroke();

  // Giant serif headline "MEMORIES"
  const topY = Math.max(u * 38, Math.min(m.topMargin * 0.5, u * 62));
  ctx.save();
  ctx.fillStyle = '#2B2622';
  ctx.font = `700 ${Math.round(u * 42)}px "Playfair Display", Georgia, serif`;
  drawSpacedText(ctx, 'MEMORIES', w / 2, topY, u * 10);

  // Subtle vertical side micro-typography
  if (m.leftMargin >= u * 36) {
    drawVerticalEdgeText(
      ctx,
      'EST. 2026  ·  KEEPSAKE',
      m.leftMargin * 0.46,
      h / 2,
      `600 ${Math.round(u * 11)}px "Space Mono", monospace`,
      'rgba(92, 80, 68, 0.58)',
      false
    );
  }
  if (m.rightMargin >= u * 36) {
    drawVerticalEdgeText(
      ctx,
      'LITTLE MOMENTS  ·  VOL. I',
      w - m.rightMargin * 0.46,
      h / 2,
      `600 ${Math.round(u * 11)}px "Space Mono", monospace`,
      'rgba(92, 80, 68, 0.58)',
      true
    );
  }

  // Bottom poetic tagline
  const botY = h - Math.max(u * 30, Math.min(m.bottomMargin * 0.48, u * 54));
  ctx.font = `600 ${Math.round(u * 13)}px "Nunito Sans", sans-serif`;
  ctx.fillStyle = '#6B5D50';
  drawSpacedText(ctx, 'COLLECTING MOMENTS THAT MATTER', w / 2, botY, u * 3);
  ctx.restore();
}

function drawTypeDailySnap(ctx: CanvasRenderingContext2D, m: LayoutMetrics) {
  const { w, h, u } = m;
  const pad = u * 20;

  // Classic newsprint double border
  ctx.strokeStyle = '#252320';
  ctx.lineWidth = u * 3;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  ctx.lineWidth = u * 1;
  ctx.strokeRect(pad + u * 6, pad + u * 6, w - (pad + u * 6) * 2, h - (pad + u * 6) * 2);

  // Masthead "THE DAILY SNAP"
  const topY = Math.max(u * 42, Math.min(m.topMargin * 0.45, u * 60));
  ctx.save();
  ctx.fillStyle = '#1F1D1A';
  ctx.font = `700 ${Math.round(u * 34)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE DAILY SNAP', w / 2, topY);

  // Newspaper dateline rules
  const barY = topY + u * 22;
  ctx.strokeStyle = '#252320';
  ctx.lineWidth = u * 1.4;
  ctx.beginPath();
  ctx.moveTo(pad + u * 14, barY - u * 7);
  ctx.lineTo(w - pad - u * 14, barY - u * 7);
  ctx.moveTo(pad + u * 14, barY + u * 8);
  ctx.lineTo(w - pad - u * 14, barY + u * 8);
  ctx.stroke();

  ctx.font = `700 ${Math.round(u * 10)}px "Space Mono", monospace`;
  ctx.fillStyle = '#3C3833';
  ctx.fillText('SPECIAL ISSUE   ★   PHOTOBOOTH EDITION   ★   FREE', w / 2, barY + u * 0.5);

  // Bottom headline bar
  const botY = h - Math.max(u * 34, Math.min(m.bottomMargin * 0.48, u * 54));
  ctx.font = `700 italic ${Math.round(u * 19)}px "Playfair Display", Georgia, serif`;
  ctx.fillStyle = '#1F1D1A';
  ctx.fillText('EXTRA! EXTRA! BEST DAY EVER', w / 2, botY);
  ctx.restore();
}

function drawTypeGoodTimes(ctx: CanvasRenderingContext2D, m: LayoutMetrics) {
  const { w, h, u } = m;

  // Chunky retro poster outer frame
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = u * 5;
  roundRect(ctx, u * 16, u * 16, w - u * 32, h - u * 32, u * 22);
  ctx.stroke();

  // Layered bold shadow headline "GOOD TIMES"
  const topY = Math.max(u * 40, Math.min(m.topMargin * 0.5, u * 62));
  ctx.save();
  ctx.font = `700 ${Math.round(u * 42)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Hard retro offset shadow
  ctx.fillStyle = '#292A35';
  ctx.fillText('GOOD TIMES', w / 2 + u * 4, topY + u * 4);
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = u * 5.5;
  ctx.lineJoin = 'round';
  ctx.strokeText('GOOD TIMES', w / 2, topY);
  ctx.fillStyle = '#FF6B8A';
  ctx.fillText('GOOD TIMES', w / 2, topY);
  ctx.restore();

  // Pop starburst corner accents
  drawFiveStar(ctx, u * 52, u * 50, u * 18, u * 8.5, '#FFD95C', '#292A35', u * 2.5, -0.2);
  drawFiveStar(ctx, w - u * 52, u * 50, u * 18, u * 8.5, '#79B9F2', '#292A35', u * 2.5, 0.25);

  // Chunky pop pill footer
  drawFooterCaption(ctx, m, '★  MAIN CHARACTER ENERGY  ★', {
    font: `700 ${Math.round(u * 15)}px "Fredoka", sans-serif`,
    color: '#292A35',
    pillBg: '#FFD95C',
    pillBorder: '#292A35',
    pillBorderWidth: u * 3,
  });
}

function drawTypePoeticScript(ctx: CanvasRenderingContext2D, m: LayoutMetrics) {
  const { w, h, u } = m;

  // Soft hairline stationery border
  ctx.strokeStyle = 'rgba(168, 144, 124, 0.45)';
  ctx.lineWidth = u * 1.5;
  roundRect(ctx, u * 20, u * 20, w - u * 40, h - u * 40, u * 18);
  ctx.stroke();

  // Giant poetic corner quotation marks
  ctx.save();
  ctx.fillStyle = 'rgba(196, 152, 134, 0.42)';
  ctx.font = `700 ${Math.round(u * 68)}px "Playfair Display", Georgia, serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText('“', u * 30, u * 14);
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'right';
  ctx.fillText('”', w - u * 30, h - u * 4);

  // Flowing handwritten header
  const topY = Math.max(u * 38, Math.min(m.topMargin * 0.5, u * 60));
  ctx.fillStyle = '#5B3E36';
  ctx.font = `700 ${Math.round(u * 44)}px "Caveat", cursive`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('forever & always', w / 2, topY);

  // Handwritten footer with delicate underline
  const botY = h - Math.max(u * 32, Math.min(m.bottomMargin * 0.48, u * 54));
  ctx.font = `700 ${Math.round(u * 26)}px "Caveat", cursive`;
  ctx.fillStyle = '#A8565E';
  ctx.fillText('a moment worth keeping ♡', w / 2, botY);
  ctx.restore();
}

function drawTypeGroovySunset(ctx: CanvasRenderingContext2D, m: LayoutMetrics) {
  const { w, h, u } = m;

  // Double retro sunset border
  ctx.strokeStyle = '#E0603A';
  ctx.lineWidth = u * 4.5;
  roundRect(ctx, u * 16, u * 16, w - u * 32, h - u * 32, u * 26);
  ctx.stroke();

  ctx.strokeStyle = '#F2B441';
  ctx.lineWidth = u * 2.5;
  roundRect(ctx, u * 26, u * 26, w - u * 52, h - u * 52, u * 20);
  ctx.stroke();

  // Triple-layered 70s retro shadow headline "STAY GOLDEN"
  const topY = Math.max(u * 42, Math.min(m.topMargin * 0.5, u * 62));
  ctx.save();
  ctx.font = `700 italic ${Math.round(u * 40)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F2B441';
  ctx.fillText('STAY GOLDEN', w / 2 + u * 6, topY + u * 6);
  ctx.fillStyle = '#E8853F';
  ctx.fillText('STAY GOLDEN', w / 2 + u * 3, topY + u * 3);
  ctx.fillStyle = '#C63D2F';
  ctx.fillText('STAY GOLDEN', w / 2, topY);
  ctx.restore();

  // 70s sparkles
  drawFourPointSparkle(ctx, u * 52, h - u * 44, u * 15, '#E0603A');
  drawFourPointSparkle(ctx, w - u * 52, h - u * 44, u * 15, '#F2B441');

  // Groovy footer
  const botY = h - Math.max(u * 30, Math.min(m.bottomMargin * 0.48, u * 54));
  ctx.save();
  ctx.font = `700 ${Math.round(u * 14)}px "Space Mono", monospace`;
  ctx.fillStyle = '#8C3B24';
  drawSpacedText(ctx, 'GOOD ENERGY  ☀  KEEP SMILING', w / 2, botY, u * 2);
  ctx.restore();
}

function drawTypeFilmArchive(ctx: CanvasRenderingContext2D, m: LayoutMetrics) {
  const { w, h, u } = m;
  const pad = u * 20;

  // Swiss architectural crop marks at 4 corners
  ctx.save();
  ctx.strokeStyle = '#262A34';
  ctx.lineWidth = u * 2.2;
  const mark = u * 22;
  // TL
  ctx.beginPath();
  ctx.moveTo(pad, pad + mark);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + mark, pad);
  // TR
  ctx.moveTo(w - pad - mark, pad);
  ctx.lineTo(w - pad, pad);
  ctx.lineTo(w - pad, pad + mark);
  // BL
  ctx.moveTo(pad, h - pad - mark);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(pad + mark, h - pad);
  // BR
  ctx.moveTo(w - pad - mark, h - pad);
  ctx.lineTo(w - pad, h - pad);
  ctx.lineTo(w - pad, h - pad - mark);
  ctx.stroke();

  // Top Swiss grid metadata
  const topY = Math.max(u * 38, Math.min(m.topMargin * 0.48, u * 56));
  ctx.fillStyle = '#1E222B';
  ctx.font = `700 ${Math.round(u * 18)}px "Space Mono", monospace`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('ARCHIVE // 001', pad + u * 20, topY);
  ctx.textAlign = 'right';
  ctx.font = `400 ${Math.round(u * 13)}px "Space Mono", monospace`;
  ctx.fillStyle = '#5F6675';
  ctx.fillText('35MM CONTACT', w - pad - u * 20, topY);

  // Hairline rule under header
  ctx.strokeStyle = 'rgba(38, 42, 52, 0.2)';
  ctx.lineWidth = u * 1.2;
  ctx.beginPath();
  ctx.moveTo(pad + u * 20, topY + u * 16);
  ctx.lineTo(w - pad - u * 20, topY + u * 16);
  ctx.stroke();

  // Bottom index caption
  const botY = h - Math.max(u * 32, Math.min(m.bottomMargin * 0.48, u * 50));
  ctx.fillStyle = '#262A34';
  ctx.font = `700 ${Math.round(u * 13)}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('● CAPTURED WITH LOVE', pad + u * 20, botY);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#6C7382';
  ctx.fillText('FRAME 01—04', w - pad - u * 20, botY);
  ctx.restore();
}

function drawRetroTicket(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;
  const pad = u * 18;

  // Classic vintage theater ticket outer border with notched inner corners
  ctx.save();
  ctx.strokeStyle = '#3A2E28';
  ctx.lineWidth = u * 3.5;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Dashed ticket perforation lines top & bottom
  const topLineY = Math.max(u * 58, m.topMargin - u * 12);
  const botLineY = h - Math.max(u * 58, m.bottomMargin - u * 12);
  ctx.setLineDash([u * 8, u * 6]);
  ctx.strokeStyle = 'rgba(58, 46, 40, 0.55)';
  ctx.lineWidth = u * 2;
  ctx.beginPath();
  ctx.moveTo(pad + u * 10, topLineY);
  ctx.lineTo(w - pad - u * 10, topLineY);
  ctx.moveTo(pad + u * 10, botLineY);
  ctx.lineTo(w - pad - u * 10, botLineY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ticket stub punch notches on left/right edges
  for (const ny of [topLineY, botLineY]) {
    ctx.beginPath();
    ctx.arc(pad, ny, u * 10, -Math.PI / 2, Math.PI / 2);
    ctx.fillStyle = '#F7E9CE';
    ctx.fill();
    ctx.strokeStyle = '#3A2E28';
    ctx.lineWidth = u * 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w - pad, ny, u * 10, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.fill();
    ctx.stroke();
  }

  // Top ticket banner
  const topY = (pad + topLineY) / 2;
  ctx.fillStyle = '#B8392E';
  ctx.font = `700 ${Math.round(u * 21)}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    hideBrand ? '★  ADMIT ONE · PHOTOBOOTH  ★' : '★  ADMIT ONE · RAYASTUDIO  ★',
    w / 2,
    topY
  );

  // Bottom serial & mini barcode
  const botY = (botLineY + (h - pad)) / 2;
  ctx.fillStyle = '#3A2E28';
  ctx.font = `700 ${Math.round(u * 13)}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('NO. 0824-26', pad + u * 22, botY);

  // Mini barcode bars bottom-right
  const barX0 = w - pad - u * 114;
  const barWidths = [3, 1.5, 4, 2, 1.5, 3.5, 2, 4.5, 1.5, 3, 2, 3.5];
  let bx = barX0;
  barWidths.forEach((bw, idx) => {
    ctx.fillRect(bx, botY - u * 11, bw * u * 1.4, u * 22);
    bx += (bw + (idx % 2 === 0 ? 2.2 : 1.5)) * u * 1.4;
  });
  ctx.restore();
}

function drawGalleryMinimal(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;
  const pad = u * 22;

  // Subtle recessed museum mat line
  ctx.strokeStyle = 'rgba(41, 42, 53, 0.16)';
  ctx.lineWidth = u * 1.5;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Clean bottom gallery exhibition plate (leaves top completely open & airy!)
  const botY = h - Math.max(u * 32, Math.min(m.bottomMargin * 0.48, u * 52));
  ctx.save();
  ctx.fillStyle = '#292A35';
  ctx.font = `700 ${Math.round(u * 13)}px "Space Mono", monospace`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(
    hideBrand ? 'EXHIBITION NO. 01' : 'RAYASTUDIO  —  EXHIBITION 01',
    pad + u * 16,
    botY
  );

  ctx.font = `500 ${Math.round(u * 12)}px "Nunito Sans", sans-serif`;
  ctx.fillStyle = '#6E707D';
  ctx.textAlign = 'right';
  ctx.fillText('ARCHIVE PRINT · 2026', w - pad - u * 16, botY);
  ctx.restore();
}

// ============================================================================
// EXISTING + VARIED BRANDED & PURE-DECORATIVE THEME RENDERERS
// ============================================================================

function drawIvoryFloral(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const inset1 = u * 16;
  const inset2 = u * 26;
  ctx.strokeStyle = 'rgba(198, 165, 114, 0.72)';
  ctx.lineWidth = u * 2.2;
  roundRect(ctx, inset1, inset1, w - inset1 * 2, h - inset1 * 2, u * 18);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(198, 165, 114, 0.35)';
  ctx.lineWidth = u * 1.2;
  roundRect(ctx, inset2, inset2, w - inset2 * 2, h - inset2 * 2, u * 12);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(198, 165, 114, 0.65)';
  ctx.lineWidth = u * 2.2;
  ctx.beginPath();
  ctx.moveTo(u * 24, h - u * 44);
  ctx.bezierCurveTo(w * 0.22, h - u * 10, w * 0.45, h - u * 54, w * 0.68, h - u * 18);
  ctx.stroke();

  const drawFloralCorner = (cx: number, cy: number, flipX: number, flipY: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flipX, flipY);
    drawLeaf(ctx, u * 8, u * 12, u * 72, u * 16, 0.35, '#7E9674', '#586D50');
    drawLeaf(ctx, u * 12, u * 18, u * 64, u * 14, 1.12, '#6A8362', '#4D6147');
    drawLeaf(ctx, u * 26, u * 6, u * 52, u * 12, 0.08, '#9FB496', '#728A68');
    drawLeaf(ctx, u * 6, u * 34, u * 50, u * 11, 1.48, '#9FB496', '#728A68');
    drawBlossom(ctx, u * 30, u * 34, u * 28, '#FFFBF4', '#D7B98A', '#E8B968', 5, 0.2);
    drawBlossom(ctx, u * 66, u * 18, u * 20, '#DCEAF7', '#89A8C9', '#E8B968', 5, 0.6);
    drawBlossom(ctx, u * 20, u * 74, u * 17, '#FFFBF4', '#D7B98A', '#E8B968', 5, 0.9);
    ctx.restore();
  };

  drawFloralCorner(u * 12, h - u * 12, 1, -1);
  drawFloralCorner(w - u * 12, u * 12, -1, 1);

  const bowY = h - Math.max(u * 24, m.bottomMargin * 0.45);
  ctx.save();
  ctx.translate(w / 2, bowY);
  ctx.strokeStyle = '#9BB5CE';
  ctx.fillStyle = '#DCEAF7';
  ctx.lineWidth = u * 2.2;
  ctx.beginPath();
  ctx.ellipse(-u * 18, 0, u * 16, u * 9, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(u * 18, 0, u * 16, u * 9, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, u * 5.5, 0, Math.PI * 2);
  ctx.fillStyle = '#9BB5CE';
  ctx.fill();
  ctx.restore();

  drawFourPointSparkle(ctx, u * 62, u * 58, u * 15, '#D4AE6E');
  drawFourPointSparkle(ctx, w - u * 64, h - u * 58, u * 14, '#D4AE6E');
  drawFourPointSparkle(ctx, w - u * 48, h - u * 92, u * 8, '#D4AE6E');

  if (!hideBrand) {
    // Varied Brand Style: wide-tracked spaced uppercase flanked by champagne hairlines
    const headerY = Math.max(u * 34, Math.min(m.topMargin * 0.46, u * 56));
    ctx.save();
    ctx.fillStyle = '#2A2724';
    ctx.font = `700 ${Math.round(u * 24)}px "Playfair Display", Georgia, serif`;
    const textW = drawSpacedText(ctx, 'RAYA STUDIO', w / 2, headerY, u * 6);
    ctx.strokeStyle = 'rgba(198, 165, 114, 0.78)';
    ctx.lineWidth = u * 1.6;
    const lineLen = Math.max(u * 18, Math.min(u * 64, (w - textW) / 2 - u * 72));
    if (lineLen > u * 12) {
      ctx.beginPath();
      ctx.moveTo(w / 2 - textW / 2 - u * 16 - lineLen, headerY);
      ctx.lineTo(w / 2 - textW / 2 - u * 16, headerY);
      ctx.moveTo(w / 2 + textW / 2 + u * 16, headerY);
      ctx.lineTo(w / 2 + textW / 2 + u * 16 + lineLen, headerY);
      ctx.stroke();
    }
    if (m.topMargin >= u * 68) {
      ctx.font = `600 italic ${Math.round(u * 13)}px "Playfair Display", Georgia, serif`;
      ctx.fillStyle = '#7C6D59';
      ctx.textAlign = 'center';
      ctx.fillText('Capture Your Best Moment', w / 2, headerY + u * 22);
    }
    ctx.restore();
  }
}

function drawEmeraldBotanical(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const g1 = ctx.createLinearGradient(0, 0, w, h);
  g1.addColorStop(0, '#F0D594');
  g1.addColorStop(0.5, '#C89E52');
  g1.addColorStop(1, '#F2DC9F');

  ctx.strokeStyle = g1;
  ctx.lineWidth = u * 3;
  roundRect(ctx, u * 18, u * 18, w - u * 36, h - u * 36, u * 22);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(232, 200, 128, 0.45)';
  ctx.lineWidth = u * 1.4;
  roundRect(ctx, u * 30, u * 30, w - u * 60, h - u * 60, u * 16);
  ctx.stroke();

  const drawFoliageCluster = (cx: number, cy: number, flipX: number, flipY: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flipX, flipY);
    const leaves: Array<[number, number, number, number, number, string]> = [
      [u * 4, u * 4, u * 96, u * 20, 0.22, '#2B5340'],
      [u * 8, u * 12, u * 88, u * 18, 0.65, '#3E6B53'],
      [u * 14, u * 6, u * 78, u * 16, 1.18, '#4E7D61'],
      [u * 36, u * 4, u * 66, u * 14, 0.08, '#7AA082'],
      [u * 4, u * 38, u * 68, u * 15, 1.45, '#688F71'],
      [u * 26, u * 24, u * 54, u * 12, 0.44, '#95B596'],
      [u * 18, u * 42, u * 48, u * 11, 0.96, '#84A886'],
    ];
    for (const [lx, ly, len, wid, ang, col] of leaves) {
      drawLeaf(ctx, lx, ly, len, wid, ang, col, 'rgba(240, 213, 148, 0.35)');
    }
    ctx.restore();
  };

  drawFoliageCluster(u * 8, u * 8, 1, 1);
  drawFoliageCluster(w - u * 8, h - u * 8, -1, -1);

  drawFourPointSparkle(ctx, w - u * 56, u * 56, u * 16, '#EED08B');
  drawFourPointSparkle(ctx, u * 56, h - u * 56, u * 14, '#EED08B');
  drawFourPointSparkle(ctx, w - u * 90, u * 44, u * 7, '#EED08B');

  if (!hideBrand) {
    // Varied Brand Style: embossed metallic gold oval monogram crest at BOTTOM center!
    const botY = h - Math.max(u * 32, Math.min(m.bottomMargin * 0.48, u * 54));
    ctx.save();
    const plateW = u * 260;
    const plateH = u * 38;
    roundRect(ctx, w / 2 - plateW / 2, botY - plateH / 2, plateW, plateH, plateH / 2);
    ctx.fillStyle = '#142A21';
    ctx.fill();
    ctx.strokeStyle = '#E6C67E';
    ctx.lineWidth = u * 2;
    ctx.stroke();

    ctx.fillStyle = '#F2DC9F';
    ctx.font = `700 ${Math.round(u * 15)}px "Playfair Display", Georgia, serif`;
    drawSpacedText(ctx, 'RAYASTUDIO · EST. 2026', w / 2, botY, u * 2.2);
    ctx.restore();
  }
}

function drawMidnightRibbon(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  ctx.strokeStyle = 'rgba(222, 200, 166, 0.45)';
  ctx.lineWidth = u * 1.8;
  roundRect(ctx, u * 18, u * 18, w - u * 36, h - u * 36, u * 20);
  ctx.stroke();

  ctx.save();
  const ribbonGrad = ctx.createLinearGradient(w * 0.45, h, w, h - u * 160);
  ribbonGrad.addColorStop(0, '#CBB18D');
  ribbonGrad.addColorStop(0.45, '#F5E7CE');
  ribbonGrad.addColorStop(0.75, '#B89B75');
  ribbonGrad.addColorStop(1, '#EFE0C6');

  ctx.strokeStyle = ribbonGrad;
  ctx.lineWidth = u * 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.46, h + u * 8);
  ctx.bezierCurveTo(w * 0.62, h - u * 56, w * 0.78, h - u * 12, w * 0.88, h - u * 64);
  ctx.bezierCurveTo(w * 0.96, h - u * 105, w - u * 14, h - u * 136, w + u * 12, h - u * 172);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 252, 244, 0.65)';
  ctx.lineWidth = u * 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.48, h + u * 2);
  ctx.bezierCurveTo(w * 0.63, h - u * 62, w * 0.78, h - u * 18, w * 0.88, h - u * 70);
  ctx.stroke();
  ctx.restore();

  drawFourPointSparkle(ctx, w - u * 64, u * 62, u * 15, '#F5E7CE');
  drawFourPointSparkle(ctx, u * 58, h - u * 60, u * 11, '#D8C2A2');
  drawFourPointSparkle(ctx, u * 84, h - u * 44, u * 6, '#F5E7CE');

  if (!hideBrand) {
    // Varied Brand Style: asymmetric editorial split top bar (italic left + edition right)
    const headerY = Math.max(u * 36, Math.min(m.topMargin * 0.48, u * 58));
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `italic 700 ${Math.round(u * 30)}px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = '#F7EFE2';
    ctx.fillText('RayaStudio', u * 44, headerY);

    ctx.textAlign = 'right';
    ctx.font = `600 ${Math.round(u * 12)}px "Space Mono", monospace`;
    ctx.fillStyle = 'rgba(245, 231, 206, 0.72)';
    ctx.fillText('NOIR EDITION', w - u * 44, headerY);
    ctx.restore();
  }
}

function drawSkyMarble(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  ctx.save();
  ctx.fillStyle = 'rgba(116, 178, 236, 0.34)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.36, 0);
  ctx.bezierCurveTo(w * 0.22, u * 58, u * 64, u * 82, 0, h * 0.24);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, h);
  ctx.lineTo(w * 0.62, h);
  ctx.bezierCurveTo(w * 0.78, h - u * 54, w - u * 58, h - u * 86, w, h * 0.74);
  ctx.closePath();
  ctx.fill();

  const goldGrad = ctx.createLinearGradient(0, 0, w, h);
  goldGrad.addColorStop(0, '#E8C57B');
  goldGrad.addColorStop(0.5, '#C49A4B');
  goldGrad.addColorStop(1, '#F2D896');

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = u * 3.5;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.24);
  ctx.bezierCurveTo(u * 68, u * 84, w * 0.24, u * 54, w * 0.38, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w * 0.56, h);
  ctx.bezierCurveTo(w * 0.74, h - u * 48, w - u * 56, h - u * 88, w, h * 0.72);
  ctx.stroke();

  const orbX = w - u * 62;
  const orbY = u * 62;
  const orbR = u * 32;
  const orbGrad = ctx.createLinearGradient(orbX - orbR, orbY - orbR, orbX + orbR, orbY + orbR);
  orbGrad.addColorStop(0, '#F7DF9C');
  orbGrad.addColorStop(0.45, '#D2A653');
  orbGrad.addColorStop(0.55, '#86BFEF');
  orbGrad.addColorStop(1, '#DCEEFF');
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();
  ctx.strokeStyle = '#C99E4E';
  ctx.lineWidth = u * 2.2;
  ctx.stroke();

  drawFourPointSparkle(ctx, u * 52, h - u * 56, u * 14, '#D6AD5E');
  drawFourPointSparkle(ctx, orbX - u * 44, orbY + u * 22, u * 9, '#D6AD5E');

  if (!hideBrand) {
    // Varied Brand Style: airy gold-star bottom signature leaving the sky top open
    const botY = h - Math.max(u * 30, Math.min(m.bottomMargin * 0.46, u * 52));
    ctx.fillStyle = '#2B4A6F';
    ctx.font = `700 ${Math.round(u * 18)}px "Playfair Display", Georgia, serif`;
    drawSpacedText(ctx, '✦  RAYASTUDIO  ✦', w / 2, botY, u * 4);
  }
  ctx.restore();
}

function drawCinemaFilm(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const railW = Math.max(u * 26, Math.min(m.leftMargin * 0.62, u * 46));
  ctx.fillStyle = '#1E1D1B';
  ctx.fillRect(0, 0, railW, h);
  ctx.fillRect(w - railW, 0, railW, h);

  ctx.fillRect(0, 0, w, u * 12);
  ctx.fillRect(0, h - u * 12, w, u * 12);

  const holeW = railW * 0.5;
  const holeH = holeW * 1.35;
  const stepY = holeH * 1.95;
  const startY = u * 24;
  ctx.fillStyle = '#EFE5D3';
  for (let y = startY; y < h - holeH - u * 16; y += stepY) {
    roundRect(ctx, (railW - holeW) / 2, y, holeW, holeH, holeW * 0.22);
    ctx.fill();
    roundRect(ctx, w - railW + (railW - holeW) / 2, y, holeW, holeH, holeW * 0.22);
    ctx.fill();
  }

  // Varied Brand Style: authentic glowing amber 35mm vertical film-edge code!
  ctx.save();
  ctx.font = `700 ${Math.round(u * 13)}px "Space Mono", monospace`;
  ctx.fillStyle = 'rgba(35, 33, 30, 0.55)';
  ctx.textAlign = 'right';
  ctx.fillText('35MM · ISO 400', w - railW - u * 14, u * 34);
  if (!hideBrand) {
    drawVerticalEdgeText(
      ctx,
      'RAYASTUDIO 400TX  ▸  36A',
      railW + u * 13,
      h * 0.48,
      `700 ${Math.round(u * 12)}px "Space Mono", monospace`,
      '#C97B2E',
      false
    );
  }
  ctx.restore();

  // Retro camera doodle bottom-left
  const camX = railW + u * 54;
  const camY = h - u * 44;
  ctx.save();
  ctx.translate(camX, camY);
  ctx.rotate(-0.08);
  roundRect(ctx, -u * 48, -u * 30, u * 96, u * 60, u * 10);
  ctx.fillStyle = '#23211E';
  ctx.fill();
  ctx.strokeStyle = '#F7F1E5';
  ctx.lineWidth = u * 2.5;
  ctx.stroke();
  roundRect(ctx, -u * 46, -u * 28, u * 92, u * 18, u * 7);
  ctx.fillStyle = '#D9D2C5';
  ctx.fill();
  roundRect(ctx, -u * 34, -u * 36, u * 18, u * 8, u * 3);
  ctx.fillStyle = '#23211E';
  ctx.fill();
  roundRect(ctx, u * 18, -u * 24, u * 18, u * 10, u * 3);
  ctx.fillStyle = '#FFE3A3';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, u * 6, u * 21, 0, Math.PI * 2);
  ctx.fillStyle = '#E5DEC9';
  ctx.fill();
  ctx.strokeStyle = '#23211E';
  ctx.lineWidth = u * 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, u * 6, u * 13, 0, Math.PI * 2);
  ctx.fillStyle = '#2D303A';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-u * 4, u * 2, u * 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
  ctx.restore();

  drawKraftTape(
    ctx,
    w - railW - u * 92,
    h - u * 38,
    u * 156,
    u * 38,
    -0.07,
    'Good Vibes',
    '#23211E',
    `700 ${Math.round(u * 18)}px "Fredoka", sans-serif`
  );

  if (!hideBrand) {
    drawHeaderText(ctx, m, 'RAYASTUDIO', {
      font: `700 ${Math.round(u * 28)}px "Space Mono", monospace`,
      color: '#1E1D1B',
    });
  }
}

function drawY2KCyberCD(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const chromeGrad = ctx.createLinearGradient(0, 0, w, h);
  chromeGrad.addColorStop(0, '#E9F2FF');
  chromeGrad.addColorStop(0.28, '#95B5FF');
  chromeGrad.addColorStop(0.55, '#F4E3FF');
  chromeGrad.addColorStop(0.82, '#7EA4FF');
  chromeGrad.addColorStop(1, '#FFFFFF');

  ctx.strokeStyle = chromeGrad;
  ctx.lineWidth = u * 8;
  roundRect(ctx, u * 16, u * 16, w - u * 32, h - u * 32, u * 26);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = u * 2;
  roundRect(ctx, u * 28, u * 28, w - u * 56, h - u * 56, u * 20);
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(u * 50 + i * u * 18, u * 48, u * 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? '#FF87D0' : i === 1 ? '#FFE17D' : '#85F4FF';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = u * 1.4;
    ctx.stroke();
  }

  const cdX = w - u * 58;
  const cdY = h - u * 72;
  const cdR = u * 48;
  ctx.save();
  ctx.translate(cdX, cdY);
  const cdGrad = ctx.createLinearGradient(-cdR, -cdR, cdR, cdR);
  cdGrad.addColorStop(0, '#E3F5FF');
  cdGrad.addColorStop(0.22, '#99E8FF');
  cdGrad.addColorStop(0.45, '#E2A6FF');
  cdGrad.addColorStop(0.68, '#FFE3A8');
  cdGrad.addColorStop(1, '#B3D6FF');

  ctx.beginPath();
  ctx.arc(0, 0, cdR, 0, Math.PI * 2);
  ctx.fillStyle = cdGrad;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = u * 2.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, cdR * 0.94, -0.9, -0.35);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, cdR * 0.94, 2.1, 2.7);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, cdR * 0.34, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = u * 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, cdR * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#4B57E8';
  ctx.fill();
  ctx.restore();

  drawFourPointSparkle(ctx, u * 50, h - u * 78, u * 18, '#FFFFFF', '#4F64F2', u * 2);
  drawFourPointSparkle(ctx, w - u * 48, u * 56, u * 14, '#FFFFFF', '#7E5DF5', u * 1.5);
  drawFourPointSparkle(ctx, w - u * 104, h - u * 44, u * 10, '#E3F6FF');

  const sq = u * 12;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(u * 34 + c * sq, h - u * 40 + r * sq, sq, sq);
      }
    }
  }

  if (!hideBrand) {
    // Varied Brand Style: glossy chrome Y2K cyber pill badge
    const headerY = Math.max(u * 34, Math.min(m.topMargin * 0.48, u * 56));
    drawFooterCaption(ctx, m, '✦ RAYASTUDIO // 2000 ✦', {
      font: `700 italic ${Math.round(u * 18)}px "Space Mono", monospace`,
      color: '#2B357A',
      pillBg: 'rgba(235, 244, 255, 0.92)',
      pillBorder: '#FFFFFF',
      pillBorderWidth: u * 2.5,
      y: headerY,
    });
  }

  drawFooterCaption(ctx, m, 'Capture Your Moment', {
    font: `700 ${Math.round(u * 15)}px "Space Mono", monospace`,
    color: '#2B357A',
    pillBg: '#EEF5FF',
    pillBorder: '#2B357A',
    pillBorderWidth: u * 2.5,
  });
}

function drawRetroOSGamer(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const tile = u * 16;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillRect(u * 14 + c * tile, h - u * 14 - (r + 1) * tile, tile, tile);
        ctx.fillRect(w - u * 14 - (c + 1) * tile, h - u * 14 - (r + 1) * tile, tile, tile);
      }
    }
  }

  const pad = u * 14;
  const barH = Math.max(u * 42, Math.min(m.topMargin * 0.72, u * 58));

  ctx.strokeStyle = '#23263A';
  ctx.lineWidth = u * 4;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  const barGrad = ctx.createLinearGradient(pad, pad, w - pad, pad);
  barGrad.addColorStop(0, '#9FB4FF');
  barGrad.addColorStop(1, '#D3B8FF');
  ctx.fillStyle = barGrad;
  ctx.fillRect(pad + u * 2, pad + u * 2, w - pad * 2 - u * 4, barH);

  ctx.strokeStyle = '#23263A';
  ctx.lineWidth = u * 3.5;
  ctx.beginPath();
  ctx.moveTo(pad, pad + barH);
  ctx.lineTo(w - pad, pad + barH);
  ctx.stroke();

  ctx.save();
  ctx.fillStyle = '#1E2136';
  ctx.font = `700 ${Math.round(barH * 0.46)}px "Space Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    hideBrand ? 'Photobooth_98.exe' : 'RayaStudio_98.exe',
    pad + u * 16,
    pad + barH / 2 + u * 1
  );
  ctx.restore();

  const btnS = barH * 0.58;
  const btnGap = u * 6;
  const btnY = pad + (barH - btnS) / 2;
  const symbols = ['–', '□', '×'];
  symbols.forEach((sym, i) => {
    const bx = w - pad - u * 12 - (3 - i) * btnS - (2 - i) * btnGap;
    ctx.fillStyle = '#EEF1FF';
    ctx.fillRect(bx, btnY, btnS, btnS);
    ctx.strokeStyle = '#23263A';
    ctx.lineWidth = u * 2.5;
    ctx.strokeRect(bx, btnY, btnS, btnS);
    ctx.fillStyle = '#23263A';
    ctx.font = `700 ${Math.round(btnS * 0.72)}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sym, bx + btnS / 2, btnY + btnS / 2 + u * 1);
  });

  drawMiniHeart(ctx, u * 32, h * 0.62, u * 38, '#FF73A8', '#23263A', u * 3);

  const curX = w - u * 38;
  const curY = h * 0.58;
  ctx.save();
  ctx.translate(curX, curY);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, u * 40);
  ctx.lineTo(u * 11, u * 30);
  ctx.lineTo(u * 18, u * 44);
  ctx.lineTo(u * 25, u * 41);
  ctx.lineTo(u * 18, u * 27);
  ctx.lineTo(u * 30, u * 27);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#23263A';
  ctx.lineWidth = u * 3;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  const gpX = w - u * 72;
  const gpY = h - u * 44;
  ctx.save();
  ctx.translate(gpX, gpY);
  ctx.rotate(-0.12);
  roundRect(ctx, -u * 38, -u * 22, u * 76, u * 44, u * 18);
  ctx.fillStyle = '#E0E4FF';
  ctx.fill();
  ctx.strokeStyle = '#23263A';
  ctx.lineWidth = u * 3;
  ctx.stroke();
  ctx.fillStyle = '#4B558A';
  ctx.fillRect(-u * 24, -u * 4, u * 18, u * 6);
  ctx.fillRect(-u * 18, -u * 10, u * 6, u * 18);
  ctx.beginPath();
  ctx.arc(u * 14, u * 4, u * 5, 0, Math.PI * 2);
  ctx.fillStyle = '#FF73A8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(u * 24, -u * 4, u * 5, 0, Math.PI * 2);
  ctx.fillStyle = '#73C7FF';
  ctx.fill();
  ctx.restore();

  drawFooterCaption(ctx, m, 'Capture Your Moment', {
    font: `700 ${Math.round(u * 15)}px "Space Mono", monospace`,
    color: '#1E2136',
    pillBg: '#FFFFFF',
    pillBorder: '#23263A',
    pillBorderWidth: u * 3,
  });
}

function drawScrapbookLofi(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  drawKraftTape(
    ctx,
    w / 2 - u * 16,
    Math.max(u * 34, Math.min(m.topMargin * 0.5, u * 56)),
    u * 250,
    u * 46,
    -0.045,
    hideBrand ? 'Our Memories ♡' : 'RayaStudio ♡',
    '#1F1E24',
    `700 ${Math.round(u * 28)}px "Caveat", cursive`
  );

  const casX = w - u * 72;
  const casY = u * 52;
  ctx.save();
  ctx.translate(casX, casY);
  ctx.rotate(0.14);
  roundRect(ctx, -u * 48, -u * 30, u * 96, u * 60, u * 8);
  ctx.fillStyle = '#2B2C38';
  ctx.fill();
  ctx.strokeStyle = '#E8D6B5';
  ctx.lineWidth = u * 2.5;
  ctx.stroke();
  roundRect(ctx, -u * 38, -u * 22, u * 76, u * 30, u * 4);
  ctx.fillStyle = '#F5E7CE';
  ctx.fill();
  ctx.fillStyle = '#FF7E5F';
  ctx.fillRect(-u * 38, -u * 14, u * 76, u * 8);
  for (const rx of [-u * 16, u * 16]) {
    ctx.beginPath();
    ctx.arc(rx, u * 1, u * 9, 0, Math.PI * 2);
    ctx.fillStyle = '#1B1C25';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx, u * 1, u * 4, 0, Math.PI * 2);
    ctx.fillStyle = '#F5E7CE';
    ctx.fill();
  }
  ctx.restore();

  drawFiveStar(ctx, u * 46, u * 64, u * 18, u * 8, '#F5E1B8', '#1B1C25', u * 2, -0.2);
  drawFiveStar(ctx, u * 52, h - u * 72, u * 15, u * 6.5, 'transparent', '#F5E1B8', u * 2.5, 0.25);
  drawFiveStar(ctx, u * 34, h - u * 36, u * 12, u * 5.5, '#F5E1B8', undefined, 0, 0.1);

  drawKraftTape(
    ctx,
    w - u * 104,
    h - Math.max(u * 34, Math.min(m.bottomMargin * 0.48, u * 52)),
    u * 186,
    u * 44,
    -0.06,
    'Smile Always :)',
    '#1F1E24',
    `700 ${Math.round(u * 23)}px "Caveat", cursive`
  );
}

function drawEspressoCheck(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const sq = u * 24;
  const cols = Math.ceil(w / sq);
  const rows = Math.ceil(h / sq);
  ctx.save();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isEdge = r < 1 || r >= rows - 1 || c < 1 || c >= cols - 1;
      if (!isEdge) continue;
      ctx.fillStyle = (r + c) % 2 === 0 ? '#4A3525' : '#FAF0E2';
      ctx.fillRect(c * sq, r * sq, sq + 0.5, sq + 0.5);
    }
  }

  ctx.strokeStyle = '#4A3525';
  ctx.lineWidth = u * 3;
  ctx.strokeRect(sq, sq, w - sq * 2, h - sq * 2);

  const smX = w - u * 52;
  const smY = u * 52;
  ctx.beginPath();
  ctx.arc(smX, smY, u * 26, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF7EA';
  ctx.fill();
  ctx.strokeStyle = '#4A3525';
  ctx.lineWidth = u * 3.5;
  ctx.stroke();
  ctx.fillStyle = '#4A3525';
  ctx.beginPath();
  ctx.arc(smX - u * 8, smY - u * 6, u * 3.2, 0, Math.PI * 2);
  ctx.arc(smX + u * 8, smY - u * 6, u * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(smX, smY + u * 2, u * 11, 0.2, Math.PI - 0.2);
  ctx.strokeStyle = '#4A3525';
  ctx.lineWidth = u * 3;
  ctx.lineCap = 'round';
  ctx.stroke();

  drawFiveStar(ctx, u * 52, u * 58, u * 22, u * 10, '#FFF7EA', '#4A3525', u * 3.2, -0.2);
  drawMiniHeart(ctx, w - u * 50, h - u * 52, u * 34, '#6B4E37', '#FFF7EA', u * 3, 0.15);

  if (!hideBrand) {
    // Varied Brand Style: circular coffee-shop stamp seal in bottom-left!
    const stX = u * 68;
    const stY = h - u * 62;
    ctx.save();
    ctx.translate(stX, stY);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.arc(0, 0, u * 36, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF0E2';
    ctx.fill();
    ctx.strokeStyle = '#4A3525';
    ctx.lineWidth = u * 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, u * 29, 0, Math.PI * 2);
    ctx.lineWidth = u * 1.4;
    ctx.stroke();
    ctx.fillStyle = '#4A3525';
    ctx.font = `700 ${Math.round(u * 12)}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RAYA', 0, -u * 7);
    ctx.font = `700 ${Math.round(u * 10)}px "Space Mono", monospace`;
    ctx.fillText('STUDIO', 0, u * 8);
    ctx.restore();
  }
  ctx.restore();

  drawHeaderText(ctx, m, 'good coffee & good times', {
    font: `700 ${Math.round(u * 24)}px "Caveat", cursive`,
    color: '#4A3525',
    strokeColor: '#FAF0E2',
    strokeWidth: u * 4,
    yOverride: Math.max(sq + u * 22, m.topMargin * 0.56),
  });
}

function drawBirthdayParty(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  // Festive colorful bunting pennant flags along top edge
  const flagCount = 8;
  const flagCols = ['#FF6B8A', '#FFD95C', '#79B9F2', '#8CD8B5', '#FFB45B', '#C98CFF'];
  ctx.save();
  for (let i = 0; i < flagCount; i++) {
    const x1 = (i * w) / flagCount;
    const x2 = ((i + 1) * w) / flagCount;
    const xm = (x1 + x2) / 2;
    ctx.beginPath();
    ctx.moveTo(x1, 0);
    ctx.lineTo(x2, 0);
    ctx.lineTo(xm, u * 22);
    ctx.closePath();
    ctx.fillStyle = flagCols[i % flagCols.length];
    ctx.fill();
  }
  ctx.restore();

  const spots: Array<[number, number, number]> = [
    [u * 42, u * 46, 0.4],
    [w - u * 44, u * 132, -0.3],
    [u * 30, h * 0.34, 0.9],
    [w - u * 30, h * 0.48, -0.7],
    [u * 185, h - u * 28, 0.2],
    [w * 0.52, h - u * 26, -0.4],
    [w - u * 170, h - u * 28, 0.6],
  ];
  spots.forEach(([cx, cy, rot], idx) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = flagCols[idx % flagCols.length];
    roundRect(ctx, -u * 9, -u * 4, u * 18, u * 8, u * 3);
    ctx.fill();
    ctx.restore();
  });

  const drawBalloon = (bx: number, by: number, rx: number, ry: number, col: string) => {
    ctx.save();
    ctx.strokeStyle = '#6B5C54';
    ctx.lineWidth = u * 2;
    ctx.beginPath();
    ctx.moveTo(bx, by + ry);
    ctx.quadraticCurveTo(bx - u * 8, by + ry + u * 24, bx + u * 6, by + ry + u * 46);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = '#292A35';
    ctx.lineWidth = u * 2.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(bx - rx * 0.32, by - ry * 0.28, rx * 0.18, ry * 0.28, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();
    ctx.restore();
  };

  drawBalloon(u * 42, h * 0.56, u * 24, u * 30, '#79B9F2');
  drawBalloon(u * 66, h * 0.65, u * 20, u * 25, '#FFB45B');

  ctx.save();
  ctx.translate(w - u * 56, u * 58);
  ctx.rotate(0.32);
  ctx.beginPath();
  ctx.moveTo(0, -u * 40);
  ctx.lineTo(u * 28, u * 24);
  ctx.lineTo(-u * 28, u * 24);
  ctx.closePath();
  ctx.fillStyle = '#FF7EA4';
  ctx.fill();
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = u * 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#FFD95C';
  ctx.lineWidth = u * 7;
  ctx.beginPath();
  ctx.moveTo(-u * 14, 0);
  ctx.lineTo(u * 18, u * 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -u * 42, u * 9, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD95C';
  ctx.fill();
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = u * 2.2;
  ctx.stroke();
  ctx.restore();

  const ckX = w - u * 70;
  const ckY = h - u * 44;
  ctx.save();
  ctx.translate(ckX, ckY);
  roundRect(ctx, -u * 38, -u * 14, u * 76, u * 42, u * 8);
  ctx.fillStyle = '#FFE3A8';
  ctx.fill();
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = u * 2.6;
  ctx.stroke();
  roundRect(ctx, -u * 38, -u * 16, u * 76, u * 18, u * 8);
  ctx.fillStyle = '#FF8FB1';
  ctx.fill();
  ctx.stroke();
  for (const cx of [-u * 18, 0, u * 18]) {
    ctx.fillStyle = '#79B9F2';
    ctx.fillRect(cx - u * 3.5, -u * 34, u * 7, u * 18);
    ctx.strokeRect(cx - u * 3.5, -u * 34, u * 7, u * 18);
    ctx.beginPath();
    ctx.ellipse(cx, -u * 42, u * 4.5, u * 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD95C';
    ctx.fill();
  }
  ctx.restore();

  if (!hideBrand) {
    drawHeaderText(ctx, m, 'RayaStudio!', {
      font: `700 ${Math.round(u * 36)}px "Fredoka", sans-serif`,
      color: '#FFD95C',
      strokeColor: '#292A35',
      strokeWidth: u * 6,
      yOverride: Math.max(u * 42, Math.min(m.topMargin * 0.56, u * 66)),
      rot: -0.03,
    });
  }

  drawFooterCaption(ctx, m, "Let's Celebrate!", {
    font: `700 ${Math.round(u * 24)}px "Caveat", cursive`,
    color: '#D63B5C',
    x: u * 116,
    rot: -0.06,
  });
}

function drawNeonDisco(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  const sq = u * 18;
  const cols = Math.ceil(w / sq);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#9D6BFF' : '#120822';
      ctx.fillRect(c * sq, h - (2 - r) * sq, sq + 0.5, sq + 0.5);
    }
  }

  ctx.save();
  ctx.shadowColor = '#3CF2FF';
  ctx.shadowBlur = u * 14;
  ctx.strokeStyle = '#6CF7FF';
  ctx.lineWidth = u * 3.5;
  roundRect(ctx, u * 16, u * 16, w - u * 32, h - sq * 2 - u * 22, u * 22);
  ctx.stroke();
  ctx.restore();

  const dbX = w - u * 56;
  const dbY = u * 58;
  const dbR = u * 38;
  ctx.save();
  ctx.translate(dbX, dbY);
  const ballGrad = ctx.createRadialGradient(-dbR * 0.3, -dbR * 0.3, dbR * 0.1, 0, 0, dbR);
  ballGrad.addColorStop(0, '#FFFFFF');
  ballGrad.addColorStop(0.55, '#D7CCFF');
  ballGrad.addColorStop(1, '#715BA6');
  ctx.beginPath();
  ctx.arc(0, 0, dbR, 0, Math.PI * 2);
  ctx.fillStyle = ballGrad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(20, 10, 38, 0.35)';
  ctx.lineWidth = u * 1.5;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-dbR, i * dbR * 0.32);
    ctx.lineTo(dbR, i * dbR * 0.32);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(i) * dbR * 0.32 + u * 2, dbR, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = u * 2;
  ctx.beginPath();
  ctx.arc(0, 0, dbR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(u * 58, u * 56);
  ctx.rotate(-0.18);
  ctx.shadowColor = '#FFD95C';
  ctx.shadowBlur = u * 12;
  ctx.strokeStyle = '#FFE37A';
  ctx.lineWidth = u * 4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 24, u * 14);
  ctx.lineTo(-u * 28, -u * 12);
  ctx.lineTo(-u * 10, u * 2);
  ctx.lineTo(0, -u * 18);
  ctx.lineTo(u * 10, u * 2);
  ctx.lineTo(u * 28, -u * 12);
  ctx.lineTo(u * 24, u * 14);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = '#FF4FD8';
  ctx.shadowBlur = u * 14;
  drawMiniHeart(ctx, w - u * 52, h - sq * 2 - u * 54, u * 36, 'rgba(255, 79, 216, 0.25)', '#FF6FE2', u * 3.5);
  ctx.restore();

  drawFourPointSparkle(ctx, u * 44, h * 0.52, u * 13, '#6CF7FF');
  drawFourPointSparkle(ctx, w - u * 40, h * 0.42, u * 11, '#FF6FE2');

  if (!hideBrand) {
    // Varied Brand Style: tilted neon marquee sign with glowing underline tube
    const ny = Math.max(u * 36, Math.min(m.topMargin * 0.48, u * 58));
    ctx.save();
    ctx.translate(w / 2, ny);
    ctx.rotate(-0.04);
    ctx.shadowColor = '#FF4FD8';
    ctx.shadowBlur = u * 18;
    ctx.font = `700 ${Math.round(u * 40)}px "Caveat", cursive`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#FF4FD8';
    ctx.lineWidth = u * 4;
    ctx.strokeText('RayaStudio', 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('RayaStudio', 0, 0);
    // Glowing neon tube underline
    ctx.strokeStyle = '#6CF7FF';
    ctx.shadowColor = '#6CF7FF';
    ctx.lineWidth = u * 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-u * 84, u * 18);
    ctx.quadraticCurveTo(0, u * 12, u * 88, u * 18);
    ctx.stroke();
    ctx.restore();
  }

  drawFooterCaption(ctx, m, 'Good Vibes Only', {
    font: `700 ${Math.round(u * 16)}px "Fredoka", sans-serif`,
    color: '#FFFFFF',
    pillBg: 'rgba(139, 61, 255, 0.85)',
    pillBorder: '#6CF7FF',
    pillBorderWidth: u * 2.2,
    y: h - sq * 2 - u * 18,
  });
}

function drawSakuraFuji(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  ctx.strokeStyle = 'rgba(240, 148, 179, 0.65)';
  ctx.lineWidth = u * 2.5;
  roundRect(ctx, u * 16, u * 16, w - u * 32, h - u * 32, u * 20);
  ctx.stroke();

  ctx.save();
  const fjBaseY = h - u * 14;
  const fjPeakX = w - u * 108;
  const fjPeakY = h - u * 78;
  ctx.beginPath();
  ctx.moveTo(fjPeakX - u * 96, fjBaseY);
  ctx.quadraticCurveTo(fjPeakX - u * 32, fjPeakY + u * 28, fjPeakX - u * 12, fjPeakY);
  ctx.lineTo(fjPeakX + u * 12, fjPeakY);
  ctx.quadraticCurveTo(fjPeakX + u * 32, fjPeakY + u * 28, fjPeakX + u * 96, fjBaseY);
  ctx.closePath();
  const fujiGrad = ctx.createLinearGradient(fjPeakX, fjPeakY, fjPeakX, fjBaseY);
  fujiGrad.addColorStop(0, '#8FA2D9');
  fujiGrad.addColorStop(1, '#CBD4F2');
  ctx.fillStyle = fujiGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(fjPeakX - u * 12, fjPeakY);
  ctx.lineTo(fjPeakX + u * 12, fjPeakY);
  ctx.lineTo(fjPeakX + u * 26, fjPeakY + u * 22);
  ctx.lineTo(fjPeakX + u * 12, fjPeakY + u * 15);
  ctx.lineTo(fjPeakX, fjPeakY + u * 24);
  ctx.lineTo(fjPeakX - u * 12, fjPeakY + u * 15);
  ctx.lineTo(fjPeakX - u * 26, fjPeakY + u * 22);
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  const tgX = u * 68;
  const tgY = h - u * 16;
  ctx.fillStyle = '#D94343';
  ctx.fillRect(tgX - u * 24, tgY - u * 56, u * 8, u * 56);
  ctx.fillRect(tgX + u * 16, tgY - u * 56, u * 8, u * 56);
  ctx.fillRect(tgX - u * 34, tgY - u * 44, u * 68, u * 7);
  ctx.beginPath();
  ctx.moveTo(tgX - u * 42, tgY - u * 62);
  ctx.quadraticCurveTo(tgX, tgY - u * 54, tgX + u * 42, tgY - u * 62);
  ctx.lineTo(tgX + u * 38, tgY - u * 52);
  ctx.quadraticCurveTo(tgX, tgY - u * 46, tgX - u * 38, tgY - u * 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2A2226';
  ctx.fillRect(tgX - u * 4, tgY - u * 54, u * 8, u * 11);
  ctx.restore();

  drawBlossom(ctx, u * 48, u * 48, u * 30, '#FFB7CE', '#E57A9E', '#FFE28A', 5, 0.2);
  drawBlossom(ctx, u * 86, u * 32, u * 18, '#FFD1E0', '#E57A9E', '#FFE28A', 5, 0.8);
  drawBlossom(ctx, w - u * 46, u * 46, u * 24, '#FFB7CE', '#E57A9E', '#FFE28A', 5, 0.5);
  drawBlossom(ctx, w - u * 44, h - u * 42, u * 24, '#FFB7CE', '#E57A9E', '#FFE28A', 5, 0.1);

  drawSakuraPetal(ctx, u * 36, h * 0.42, u * 14, 0.5);
  drawSakuraPetal(ctx, w - u * 34, h * 0.36, u * 12, -0.7);
  drawSakuraPetal(ctx, w - u * 40, h * 0.68, u * 13, 0.9);
  drawSakuraPetal(ctx, u * 44, h * 0.72, u * 11, -0.3);

  if (!hideBrand) {
    // Varied Brand Style: traditional vermilion Japanese hanko stamp box + delicate footer script
    ctx.save();
    const sealX = w - u * 44;
    const sealY = h * 0.52;
    roundRect(ctx, sealX - u * 16, sealY - u * 30, u * 32, u * 60, u * 5);
    ctx.fillStyle = '#D94343';
    ctx.fill();
    ctx.strokeStyle = '#FFF5F8';
    ctx.lineWidth = u * 1.8;
    roundRect(ctx, sealX - u * 12, sealY - u * 26, u * 24, u * 52, u * 3);
    ctx.stroke();
    ctx.fillStyle = '#FFF5F8';
    ctx.font = `700 ${Math.round(u * 10)}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ['R', 'A', 'Y', 'A'].forEach((ch, idx) => {
      ctx.fillText(ch, sealX, sealY - u * 17 + idx * u * 11.5);
    });
    ctx.restore();

    drawFooterCaption(ctx, m, '~ RayaStudio', {
      font: `700 italic ${Math.round(u * 26)}px "Caveat", cursive`,
      color: '#B8456A',
      x: w / 2 - u * 12,
    });
  }
}

function drawStarryKitty(
  ctx: CanvasRenderingContext2D,
  m: LayoutMetrics,
  hideBrand: boolean,
  pureCloudsOnly = false
) {
  const { w, h, u } = m;

  const mnX = w - u * 56;
  const mnY = u * 54;
  ctx.save();
  ctx.translate(mnX, mnY);
  ctx.beginPath();
  ctx.arc(0, 0, u * 28, 0.35, Math.PI * 1.65);
  ctx.arc(u * 10, -u * 4, u * 22, Math.PI * 1.55, 0.45, true);
  ctx.closePath();
  ctx.fillStyle = '#FFE282';
  ctx.fill();
  ctx.strokeStyle = '#C99B38';
  ctx.lineWidth = u * 2.2;
  ctx.stroke();
  ctx.restore();

  drawFiveStar(ctx, u * 52, u * 52, u * 16, u * 7.5, '#FFE282', '#C99B38', u * 1.8, -0.2);
  drawFourPointSparkle(ctx, u * 38, h * 0.38, u * 12, '#FFF3C4');
  drawFourPointSparkle(ctx, w - u * 36, h * 0.44, u * 11, '#FFE282');
  drawFourPointSparkle(ctx, u * 46, h * 0.68, u * 9, '#FFF3C4');
  drawFourPointSparkle(ctx, w - u * 44, h * 0.74, u * 13, '#FFF3C4');

  const drawCloud = (cx: number, cy: number, scale: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#F6F4FF';
    ctx.beginPath();
    ctx.arc(-u * 36, 0, u * 24, 0, Math.PI * 2);
    ctx.arc(0, -u * 12, u * 32, 0, Math.PI * 2);
    ctx.arc(u * 38, -u * 2, u * 26, 0, Math.PI * 2);
    ctx.arc(u * 68, u * 8, u * 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawCloud(u * 64, h - u * 8, 1);
  drawCloud(w - u * 78, h - u * 8, 0.9);

  if (pureCloudsOnly) {
    drawCloud(w * 0.5, h - u * 2, 0.75);
    return;
  }

  const ktX = u * 76;
  const ktY = h - u * 34;
  ctx.save();
  ctx.translate(ktX, ktY);
  ctx.fillStyle = '#F5DFC6';
  ctx.strokeStyle = '#3B2F2F';
  ctx.lineWidth = u * 2.4;
  ctx.beginPath();
  ctx.moveTo(-u * 22, -u * 8);
  ctx.lineTo(-u * 28, -u * 28);
  ctx.lineTo(-u * 8, -u * 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(u * 22, -u * 8);
  ctx.lineTo(u * 28, -u * 28);
  ctx.lineTo(u * 8, -u * 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, u * 28, u * 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF5E6';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-u * 10, u * 1, u * 5, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(u * 10, u * 1, u * 5, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 145, 175, 0.6)';
  ctx.beginPath();
  ctx.arc(-u * 17, u * 6, u * 4, 0, Math.PI * 2);
  ctx.arc(u * 17, u * 6, u * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (!hideBrand) {
    drawHeaderText(ctx, m, '⋆ RayaStudio ⋆', {
      font: `700 ${Math.round(u * 38)}px "Caveat", cursive`,
      color: '#FFF6DC',
      shadowColor: 'rgba(255, 226, 130, 0.45)',
      shadowBlur: u * 10,
    });
  }

  drawFooterCaption(ctx, m, 'Good Night · Good Vibes', {
    font: `700 ${Math.round(u * 15)}px "Fredoka", sans-serif`,
    color: '#FFF6DC',
    x: w - u * 134,
  });
}

function drawOceanReef(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  ctx.save();
  ctx.fillStyle = 'rgba(104, 193, 240, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h - u * 28);
  const waves = 10;
  for (let i = 0; i < waves; i++) {
    const x2 = ((i + 0.5) * w) / waves;
    const x3 = ((i + 1) * w) / waves;
    ctx.quadraticCurveTo(x2, h - u * 44, x3, h - u * 26);
    if (i === waves - 1) ctx.lineTo(w, h);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const whX = w - u * 64;
  const whY = u * 52;
  ctx.save();
  ctx.translate(whX, whY);
  ctx.strokeStyle = '#6CC6F0';
  ctx.lineWidth = u * 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-u * 4, -u * 22);
  ctx.quadraticCurveTo(-u * 16, -u * 38, -u * 26, -u * 32);
  ctx.moveTo(-u * 4, -u * 22);
  ctx.quadraticCurveTo(u * 8, -u * 38, u * 18, -u * 32);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, u * 34, u * 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#539BE6';
  ctx.fill();
  ctx.strokeStyle = '#1E4A7A';
  ctx.lineWidth = u * 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(u * 28, 0);
  ctx.lineTo(u * 46, -u * 14);
  ctx.lineTo(u * 42, u * 4);
  ctx.lineTo(u * 46, u * 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-u * 8, u * 10, u * 20, u * 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#EAF7FF';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-u * 16, -u * 2, u * 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#1E4A7A';
  ctx.fill();
  ctx.restore();

  const bubbles: Array<[number, number, number]> = [
    [u * 42, u * 48, u * 16],
    [u * 66, u * 66, u * 9],
    [u * 32, h * 0.45, u * 11],
    [w - u * 32, h * 0.56, u * 12],
    [u * 38, h * 0.74, u * 8],
  ];
  for (const [bx, by, br] of bubbles) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fill();
    ctx.strokeStyle = '#58B0E0';
    ctx.lineWidth = u * 1.8;
    ctx.stroke();
  }

  drawFiveStar(ctx, u * 56, h - u * 36, u * 22, u * 10, '#FF8A80', '#C64A42', u * 2.4, -0.2);
  drawFiveStar(ctx, w - u * 54, h - u * 34, u * 18, u * 8.5, '#FFD966', '#C28D22', u * 2.2, 0.3);

  if (!hideBrand) {
    // Varied Brand Style: bouncy layered ocean bubble letters
    const ty = Math.max(u * 36, Math.min(m.topMargin * 0.5, u * 58));
    ctx.save();
    ctx.font = `700 ${Math.round(u * 34)}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#6CC6F0';
    ctx.fillText('RAYASTUDIO', w / 2 + u * 3, ty + u * 4);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = u * 6;
    ctx.lineJoin = 'round';
    ctx.strokeText('RAYASTUDIO', w / 2, ty);
    ctx.fillStyle = '#1E5B94';
    ctx.fillText('RAYASTUDIO', w / 2, ty);
    ctx.restore();
  }
}

function drawKawaiiPets(ctx: CanvasRenderingContext2D, m: LayoutMetrics, hideBrand: boolean) {
  const { w, h, u } = m;

  ctx.save();
  ctx.setLineDash([u * 10, u * 8]);
  ctx.strokeStyle = 'rgba(232, 126, 158, 0.55)';
  ctx.lineWidth = u * 2.5;
  roundRect(ctx, u * 16, u * 16, w - u * 32, h - u * 32, u * 24);
  ctx.stroke();
  ctx.restore();

  const catX = w - u * 66;
  const catY = u * 52;
  ctx.save();
  ctx.translate(catX, catY);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#4B3A3F';
  ctx.lineWidth = u * 2.6;
  ctx.beginPath();
  ctx.moveTo(-u * 22, -u * 8);
  ctx.lineTo(-u * 28, -u * 30);
  ctx.lineTo(-u * 6, -u * 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(u * 22, -u * 8);
  ctx.lineTo(u * 28, -u * 30);
  ctx.lineTo(u * 6, -u * 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, u * 28, u * 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4B3A3F';
  ctx.beginPath();
  ctx.arc(-u * 10, -u * 1, u * 3.2, 0, Math.PI * 2);
  ctx.arc(u * 10, -u * 1, u * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FF94B2';
  ctx.beginPath();
  ctx.arc(-u * 17, u * 5, u * 4.5, 0, Math.PI * 2);
  ctx.arc(u * 17, u * 5, u * 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, u * 3, u * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const bearX = u * 64;
  const bearY = h - u * 40;
  ctx.save();
  ctx.translate(bearX, bearY);
  ctx.fillStyle = '#C9966E';
  ctx.strokeStyle = '#4B3A3F';
  ctx.lineWidth = u * 2.6;
  ctx.beginPath();
  ctx.arc(-u * 20, -u * 18, u * 11, 0, Math.PI * 2);
  ctx.arc(u * 20, -u * 18, u * 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, u * 28, u * 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, u * 6, u * 12, u * 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF2DF';
  ctx.fill();
  ctx.fillStyle = '#4B3A3F';
  ctx.beginPath();
  ctx.arc(-u * 10, -u * 3, u * 3.2, 0, Math.PI * 2);
  ctx.arc(u * 10, -u * 3, u * 3.2, 0, Math.PI * 2);
  ctx.arc(0, u * 3, u * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawPawPrint(ctx, u * 32, h * 0.56, u * 12, '#B58376', -0.2);
  drawPawPrint(ctx, w - u * 34, h * 0.52, u * 12, '#B58376', 0.25);
  drawMiniHeart(ctx, u * 38, u * 54, u * 20, '#FF8FB1', '#4B3A3F', u * 2, -0.2);
  drawMiniHeart(ctx, w - u * 38, h * 0.34, u * 18, '#FFB5C8', '#4B3A3F', u * 1.8, 0.2);

  if (!hideBrand) {
    // Varied Brand Style: blush pastel pill ribbon badge
    const ty = Math.max(u * 34, Math.min(m.topMargin * 0.48, u * 54));
    drawFooterCaption(ctx, m, '♡ RayaStudio ♡', {
      font: `700 ${Math.round(u * 22)}px "Fredoka", sans-serif`,
      color: '#4B3A3F',
      pillBg: '#FFFFFF',
      pillBorder: '#F29BB5',
      pillBorderWidth: u * 2.6,
      y: ty,
    });
  }

  drawFooterCaption(ctx, m, 'Have a Nice Day ♡', {
    font: `700 ${Math.round(u * 23)}px "Caveat", cursive`,
    color: '#9C4860',
    x: w - u * 116,
  });
}

// ============================================================================
// Public Overlay Rendering & Caching API
// ============================================================================

export function renderFrameThemeOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  themeId?: string,
  slots?: TemplateSlot[],
  options?: FrameOverlayRenderOptions
): void {
  if (!themeId || themeId === 'none') return;
  const m = getMetrics(width, height, slots);
  const hideBrand = Boolean(options?.hideBrandMark);
  ctx.save();
  try {
    if (renderReferenceFrameThemeOverlay(ctx, width, height, themeId, slots, options)) {
      return;
    }
    switch (themeId) {
      case 'editorial-vogue':
        drawEditorialVogue(ctx, m, hideBrand);
        break;
      case 'type-memories':
        drawTypeMemories(ctx, m);
        break;
      case 'type-daily-snap':
        drawTypeDailySnap(ctx, m);
        break;
      case 'type-good-times':
        drawTypeGoodTimes(ctx, m);
        break;
      case 'type-poetic-script':
        drawTypePoeticScript(ctx, m);
        break;
      case 'type-groovy-sunset':
        drawTypeGroovySunset(ctx, m);
        break;
      case 'type-film-archive':
        drawTypeFilmArchive(ctx, m);
        break;
      case 'retro-ticket':
        drawRetroTicket(ctx, m, hideBrand);
        break;
      case 'gallery-minimal':
        drawGalleryMinimal(ctx, m, hideBrand);
        break;
      case 'pure-botanical-arch':
        drawIvoryFloral(ctx, m, true);
        break;
      case 'ivory-floral':
        drawIvoryFloral(ctx, m, hideBrand);
        break;
      case 'emerald-botanical':
        drawEmeraldBotanical(ctx, m, hideBrand);
        break;
      case 'midnight-ribbon':
        drawMidnightRibbon(ctx, m, hideBrand);
        break;
      case 'sky-marble':
        drawSkyMarble(ctx, m, hideBrand);
        break;
      case 'cinema-film':
        drawCinemaFilm(ctx, m, hideBrand);
        break;
      case 'y2k-cyber-cd':
        drawY2KCyberCD(ctx, m, hideBrand);
        break;
      case 'retro-os-gamer':
        drawRetroOSGamer(ctx, m, hideBrand);
        break;
      case 'scrapbook-lofi':
        drawScrapbookLofi(ctx, m, hideBrand);
        break;
      case 'espresso-check':
        drawEspressoCheck(ctx, m, hideBrand);
        break;
      case 'birthday-party':
        drawBirthdayParty(ctx, m, hideBrand);
        break;
      case 'neon-disco':
        drawNeonDisco(ctx, m, hideBrand);
        break;
      case 'pure-sakura-garden':
        drawSakuraFuji(ctx, m, true);
        break;
      case 'sakura-fuji':
        drawSakuraFuji(ctx, m, hideBrand);
        break;
      case 'pure-starry-clouds':
        drawStarryKitty(ctx, m, true, true);
        break;
      case 'starry-kitty':
        drawStarryKitty(ctx, m, hideBrand, false);
        break;
      case 'ocean-reef':
        drawOceanReef(ctx, m, hideBrand);
        break;
      case 'kawaii-pets':
        drawKawaiiPets(ctx, m, hideBrand);
        break;
      default:
        break;
    }
  } finally {
    ctx.restore();
  }
}

export function createFrameThemeOverlayCanvas(
  width: number,
  height: number,
  themeId?: string,
  slots?: TemplateSlot[],
  options?: FrameOverlayRenderOptions
): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !themeId || themeId === 'none') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  renderFrameThemeOverlay(ctx, canvas.width, canvas.height, themeId, slots, options);
  return canvas;
}

const previewCache = new Map<string, string>();

/**
 * Generates a crisp memoized miniature preview card (240x300) showing the theme's
 * recommended background, sample photo window, and exact vector overlay.
 */
export function getFrameThemePreviewDataUrl(themeId: string, hideBrandMark = false): string {
  const cacheKey = `${themeId}:${hideBrandMark ? '1' : '0'}`;
  const cached = previewCache.get(cacheKey);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  const theme = getFrameThemeById(themeId);
  const dims = getReferencePreviewCanvasSize(theme.id) ?? { w: 240, h: 300 };
  const { w, h } = dims;
  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(dpr, dpr);

  const bg = theme.recommendedBackground;
  if (bg.type === 'gradient' && bg.gradientColors) {
    const ang = (((bg.gradientAngle ?? 135) - 90) * Math.PI) / 180;
    const diag = Math.hypot(w, h) / 2;
    const grad = ctx.createLinearGradient(
      w / 2 - Math.cos(ang) * diag,
      h / 2 - Math.sin(ang) * diag,
      w / 2 + Math.cos(ang) * diag,
      h / 2 + Math.sin(ang) * diag
    );
    grad.addColorStop(0, bg.gradientColors[0]);
    grad.addColorStop(1, bg.gradientColors[1]);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = bg.color || '#FFF2DB';
  }
  ctx.fillRect(0, 0, w, h);

  const previewSlots: TemplateSlot[] = getReferencePreviewSlots(theme.id, w, h) ?? [
    {
      id: 'preview-slot',
      index: 0,
      x: 28,
      y: 46,
      width: w - 56,
      height: h - 92,
      fit: 'cover',
    },
  ];
  const rad = Math.min(18, Math.round(theme.recommendedFrameStyle.borderRadius * 0.45));

  for (const slot of previewSlots) {
    roundRect(ctx, slot.x, slot.y, slot.width, slot.height, rad);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();

    ctx.save();
    roundRect(ctx, slot.x, slot.y, slot.width, slot.height, rad);
    ctx.clip();
    const headR = Math.max(7, Math.min(20, Math.min(slot.width, slot.height) * 0.14));
    ctx.fillStyle = 'rgba(41, 42, 53, 0.065)';
    ctx.beginPath();
    ctx.arc(slot.x + slot.width * 0.5, slot.y + slot.height * 0.37, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      slot.x + slot.width * 0.5,
      slot.y + slot.height * 0.9,
      headR * 2.2,
      headR * 1.75,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    if (theme.recommendedFrameStyle.borderWidth > 0) {
      roundRect(ctx, slot.x, slot.y, slot.width, slot.height, rad);
      ctx.strokeStyle = theme.recommendedFrameStyle.borderColor;
      ctx.lineWidth = Math.max(1.5, theme.recommendedFrameStyle.borderWidth * 0.45);
      ctx.stroke();
    }
  }

  renderFrameThemeOverlay(ctx, w, h, theme.id, previewSlots, { hideBrandMark });

  const dataUrl = canvas.toDataURL('image/png');
  previewCache.set(cacheKey, dataUrl);
  return dataUrl;
}
