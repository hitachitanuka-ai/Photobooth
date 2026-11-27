import type { TemplateSlot } from '../../types/project';
import type { FrameOverlayRenderOptions, FrameThemeDefinition } from './frameThemes';

export const REFERENCE_FRAME_THEMES: FrameThemeDefinition[] = [
  {
    id: 'receipt-happiness',
    name: 'Thermal Receipt',
    category: 'retro',
    tagline: 'Binder clip, bold stickers, crown & barcode',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#F5F6F8',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 6,
      borderWidth: 0,
      borderColor: '#1E1F24',
      overlayThemeId: 'receipt-happiness',
    },
  },
  {
    id: 'colorblock-hangtag',
    name: 'Colorblock Hangtag',
    category: 'cute',
    tagline: '01-04 color frames, hero bow, smiley & tag',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FFFBF2',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 22,
      borderWidth: 0,
      borderColor: '#0F8C58',
      overlayThemeId: 'colorblock-hangtag',
    },
  },
  {
    id: 'boarding-green',
    name: 'First Class Pass',
    category: 'typography',
    tagline: 'Forest air ticket, bold passport stamp & VIP tag',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FFFFFF',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 4,
      borderWidth: 3,
      borderColor: '#1B3E22',
      overlayThemeId: 'boarding-green',
    },
  },
  {
    id: 'boarding-maroon',
    name: 'Burgundy Air Ticket',
    category: 'typography',
    tagline: 'Maroon boarding pass, airmail stamp & camera',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FFFFFF',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 6,
      borderWidth: 2,
      borderColor: '#782E2D',
      overlayThemeId: 'boarding-maroon',
    },
  },
  {
    id: 'kawaii-pop-arcade',
    name: 'Kawaii Pop Arcade',
    category: 'cute',
    tagline: 'Yellow halftone, hero mochi mascots & bow',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#FFE36E',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 10,
      borderWidth: 6,
      borderColor: '#2E67B1',
      overlayThemeId: 'kawaii-pop-arcade',
    },
  },
  {
    id: 'photodump-zine',
    name: 'PHOTODUMP Zine',
    category: 'typography',
    tagline: 'Editorial zine, postage stamp & washi tape',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#EAE8E3',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 4,
      borderWidth: 0,
      borderColor: '#1F1E1C',
      overlayThemeId: 'photodump-zine',
    },
  },
  {
    id: 'vintage-news-music',
    name: 'Vintage Music Press',
    category: 'typography',
    tagline: 'Classic newspaper, blooming roses & vinyl disc',
    hasBrandText: true,
    recommendedBackground: {
      type: 'solid',
      color: '#F0EFEA',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 4,
      borderWidth: 3,
      borderColor: '#1A1A1A',
      overlayThemeId: 'vintage-news-music',
    },
  },
  {
    id: 'kpop-street-noir',
    name: 'K-Pop Street Noir',
    category: 'party',
    tagline: 'Obsidian scrapbook, crown, tapes & pop stickers',
    hasBrandText: false,
    recommendedBackground: {
      type: 'solid',
      color: '#151517',
      opacity: 1,
      blur: 0,
    },
    recommendedFrameStyle: {
      borderRadius: 6,
      borderWidth: 0,
      borderColor: '#FFFFFF',
      overlayThemeId: 'kpop-street-noir',
    },
  },
];

// ============================================================================
// Internal Geometry & Illustrated Ornament Helpers
// ============================================================================

interface RefMetrics {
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
  slots: TemplateSlot[];
}

function getRefMetrics(w: number, h: number, slots?: TemplateSlot[]): RefMetrics {
  const u = Math.min(w, h) / 1000;
  const list = slots ?? [];
  if (list.length === 0) {
    const padX = w * 0.085;
    const padTop = h * 0.16;
    const padBot = h * 0.16;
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
      slots: [],
    };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const s of list) {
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
    slots: list,
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  desiredSize: number,
  fontTemplate: (size: number) => string,
  minSize = 8
): number {
  let size = Math.max(minSize, desiredSize);
  ctx.font = fontTemplate(Math.round(size));
  const measured = ctx.measureText(text).width;
  if (measured > maxWidth && measured > 0) {
    size = Math.max(minSize, size * (maxWidth / measured));
  }
  return size;
}

function rRect(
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

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  vertical = false,
  color = '#1E1F24'
) {
  const weights = [
    2, 1, 3, 1, 1, 2, 1, 4, 1, 2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 4, 1, 1, 2, 3, 1, 2,
  ];
  const totalUnits = weights.reduce((a, b) => a + b, 0);
  ctx.save();
  ctx.fillStyle = color;
  let pos = 0;
  weights.forEach((unit, idx) => {
    const isBar = idx % 2 === 0;
    const span = (unit / totalUnits) * (vertical ? h : w);
    if (isBar) {
      if (vertical) {
        ctx.fillRect(x, y + pos, w, Math.max(0.8, span));
      } else {
        ctx.fillRect(x + pos, y, Math.max(0.8, span), h);
      }
    }
    pos += span;
  });
  ctx.restore();
}

function drawMiniQR(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color = '#1B1C20'
) {
  const grid = 9;
  const cell = size / grid;
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = color;
  const pattern = [
    '111010111',
    '101001101',
    '111010111',
    '000110000',
    '101101011',
    '010011100',
    '111010101',
    '101001010',
    '111011101',
  ];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (pattern[r][c] === '1') {
        ctx.fillRect(x + c * cell, y + r * cell, cell + 0.3, cell + 0.3);
      }
    }
  }
  ctx.restore();
}

function drawAirplane(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  angle = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(size * 0.55, 0);
  ctx.lineTo(size * 0.12, -size * 0.12);
  ctx.lineTo(-size * 0.15, -size * 0.52);
  ctx.lineTo(-size * 0.28, -size * 0.52);
  ctx.lineTo(-size * 0.12, -size * 0.12);
  ctx.lineTo(-size * 0.42, -size * 0.1);
  ctx.lineTo(-size * 0.54, -size * 0.26);
  ctx.lineTo(-size * 0.62, -size * 0.26);
  ctx.lineTo(-size * 0.54, 0);
  ctx.lineTo(-size * 0.62, size * 0.26);
  ctx.lineTo(-size * 0.54, size * 0.26);
  ctx.lineTo(-size * 0.42, size * 0.1);
  ctx.lineTo(-size * 0.12, size * 0.12);
  ctx.lineTo(-size * 0.28, size * 0.52);
  ctx.lineTo(-size * 0.15, size * 0.52);
  ctx.lineTo(size * 0.12, size * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStarSticker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke?: string,
  lineWidth = 0,
  rot = 0,
  dieCutWhite = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const trace = () => {
    ctx.beginPath();
    let a = -Math.PI / 2;
    const step = Math.PI / 5;
    ctx.moveTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      a += step;
      ctx.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
      a += step;
    }
    ctx.closePath();
  };

  if (dieCutWhite) {
    ctx.shadowColor = 'rgba(20, 22, 34, 0.2)';
    ctx.shadowBlur = outerR * 0.35;
    ctx.shadowOffsetY = outerR * 0.12;
    trace();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(3, outerR * 0.34);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.shadowColor = 'transparent';
  }

  trace();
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

function drawSparkle4(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke?: string,
  lw = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkleCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  primary: string,
  secondary: string,
  stroke?: string
) {
  drawSparkle4(ctx, cx, cy, r, primary, stroke, stroke ? r * 0.14 : 0);
  drawSparkle4(ctx, cx + r * 0.95, cy - r * 0.65, r * 0.55, secondary, stroke, stroke ? r * 0.1 : 0);
  drawSparkle4(ctx, cx - r * 0.8, cy + r * 0.72, r * 0.42, secondary);
}

function drawHeartSticker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke = '#292A35',
  lw = 0,
  rot = 0,
  dieCut = false,
  glossy = true
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const s = size * 0.5;
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.72);
    ctx.bezierCurveTo(-s * 1.15, -s * 0.1, -s * 1.15, -s * 1.05, -s * 0.45, -s * 1.05);
    ctx.bezierCurveTo(-s * 0.12, -s * 1.05, 0, -s * 0.68, 0, -s * 0.48);
    ctx.bezierCurveTo(0, -s * 0.68, s * 0.12, -s * 1.05, s * 0.45, -s * 1.05);
    ctx.bezierCurveTo(s * 1.15, -s * 1.05, s * 1.15, -s * 0.1, 0, s * 0.72);
    ctx.closePath();
  };

  if (dieCut) {
    ctx.shadowColor = 'rgba(20, 22, 34, 0.2)';
    ctx.shadowBlur = size * 0.22;
    ctx.shadowOffsetY = size * 0.08;
    trace();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(3, size * 0.22);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.shadowColor = 'transparent';
  }

  trace();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  if (glossy) {
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.36, -s * 0.56, s * 0.18, s * 0.1, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  thick: number,
  color: string,
  rot: number,
  pattern: 'plain' | 'stripes' | 'dots' | 'check' = 'plain',
  accentColor = 'rgba(255,255,255,0.45)'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const hw = len / 2;
  const hh = thick / 2;
  const jag = Math.max(2, thick * 0.16);

  ctx.beginPath();
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(hw, -hh);
  ctx.lineTo(hw - jag, -hh * 0.45);
  ctx.lineTo(hw + jag * 0.4, 0);
  ctx.lineTo(hw - jag * 0.8, hh * 0.5);
  ctx.lineTo(hw, hh);
  ctx.lineTo(-hw, hh);
  ctx.lineTo(-hw + jag * 0.7, hh * 0.45);
  ctx.lineTo(-hw - jag * 0.3, 0);
  ctx.lineTo(-hw + jag, -hh * 0.48);
  ctx.closePath();

  ctx.save();
  ctx.shadowColor = 'rgba(24, 24, 30, 0.14)';
  ctx.shadowBlur = thick * 0.25;
  ctx.shadowOffsetY = thick * 0.08;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();

  ctx.clip();
  if (pattern === 'stripes') {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = thick * 0.22;
    for (let x = -hw - thick; x <= hw + thick; x += thick * 0.65) {
      ctx.beginPath();
      ctx.moveTo(x, -hh - 2);
      ctx.lineTo(x + thick * 0.6, hh + 2);
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    ctx.fillStyle = accentColor;
    const step = thick * 0.55;
    for (let x = -hw + step * 0.5; x < hw; x += step) {
      ctx.beginPath();
      ctx.arc(x, (Math.round(x / step) % 2 === 0 ? -1 : 1) * hh * 0.28, thick * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'check') {
    const sq = thick * 0.5;
    const cols = Math.ceil(len / sq) + 2;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = accentColor;
          ctx.fillRect(-hw - sq + c * sq, -hh + r * sq, sq, sq);
        }
      }
    }
  }
  ctx.restore();
}

function drawRibbonBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  highlight: string,
  stroke: string,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const s = size;

  ctx.shadowColor = 'rgba(25, 25, 38, 0.2)';
  ctx.shadowBlur = s * 0.2;
  ctx.shadowOffsetY = s * 0.07;

  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.6, s * 0.07);
  ctx.lineJoin = 'round';

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * s * 0.1, s * 0.08);
    ctx.quadraticCurveTo(dir * s * 0.35, s * 0.55, dir * s * 0.58, s * 0.86);
    ctx.lineTo(dir * s * 0.35, s * 0.72);
    ctx.lineTo(dir * s * 0.24, s * 0.92);
    ctx.quadraticCurveTo(dir * s * 0.12, s * 0.52, 0, s * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dir * s * 0.46, -s * 0.64, dir * s * 1.0, -s * 0.35, dir * s * 0.86, s * 0.08);
    ctx.bezierCurveTo(dir * s * 0.76, s * 0.44, dir * s * 0.35, s * 0.34, 0, s * 0.08);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(dir * s * 0.24, -s * 0.02);
    ctx.quadraticCurveTo(dir * s * 0.52, -s * 0.15, dir * s * 0.6, -s * 0.04);
    ctx.strokeStyle = highlight;
    ctx.lineWidth = Math.max(1.2, s * 0.055);
    ctx.stroke();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.6, s * 0.07);
  }

  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.04, s * 0.23, s * 0.21, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-s * 0.06, -s * 0.04, s * 0.065, 0, Math.PI * 2);
  ctx.fillStyle = highlight;
  ctx.fill();
  ctx.restore();
}

function drawSmileySticker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke = '#292A35',
  rot = 0,
  dieCut = true,
  wink = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  if (dieCut) {
    ctx.shadowColor = 'rgba(20, 22, 34, 0.22)';
    ctx.shadowBlur = r * 0.32;
    ctx.shadowOffsetY = r * 0.12;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
  }

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.5, r * 0.11);
  ctx.stroke();

  // Left eye
  ctx.fillStyle = stroke;
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.16, r * 0.11, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Right eye (normal or cute wink!)
  if (wink) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.5, r * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(r * 0.3, -r * 0.1, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(r * 0.3, -r * 0.16, r * 0.11, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 107, 138, 0.58)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.54, r * 0.08, r * 0.16, r * 0.095, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.54, r * 0.08, r * 0.16, r * 0.095, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy smile
  ctx.beginPath();
  ctx.arc(0, r * 0.06, r * 0.4, 0.16 * Math.PI, 0.84 * Math.PI);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(1.5, r * 0.11);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawSpeechPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bg: string,
  fg: string,
  border: string,
  rot: number,
  fontSize: number,
  tailDir: 'none' | 'bl' | 'br' = 'none'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.font = `800 ${Math.round(fontSize)}px "Fredoka", sans-serif`;
  const tw = ctx.measureText(text).width;
  const pw = tw + fontSize * 1.3;
  const ph = fontSize * 1.75;

  ctx.shadowColor = 'rgba(20, 22, 34, 0.22)';
  ctx.shadowBlur = fontSize * 0.35;
  ctx.shadowOffsetY = fontSize * 0.12;

  if (tailDir !== 'none') {
    const tx = tailDir === 'bl' ? -pw * 0.24 : pw * 0.24;
    ctx.beginPath();
    ctx.moveTo(tx - fontSize * 0.24, ph * 0.36);
    ctx.lineTo(tx + (tailDir === 'bl' ? -fontSize * 0.38 : fontSize * 0.38), ph * 0.84);
    ctx.lineTo(tx + fontSize * 0.26, ph * 0.4);
    ctx.closePath();
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(1.8, fontSize * 0.15);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  rRect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(1.8, fontSize * 0.15);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, fontSize * 0.04);
  ctx.restore();
}

function drawRoundStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  topText: string,
  centerText: string,
  botText: string,
  color: string,
  rot: number,
  alpha = 0.84,
  backingFill?: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  if (backingFill) {
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.04, 0, Math.PI * 2);
    ctx.fillStyle = backingFill;
    ctx.fill();
  }

  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  ctx.lineWidth = Math.max(1.8, r * 0.075);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = Math.max(1.1, r * 0.035);
  ctx.setLineDash([r * 0.14, r * 0.09]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.lineWidth = Math.max(1.3, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(-r * 0.82, -r * 0.26);
  ctx.lineTo(r * 0.82, -r * 0.26);
  ctx.moveTo(-r * 0.82, r * 0.26);
  ctx.lineTo(r * 0.82, r * 0.26);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(r * 0.22)}px "Space Mono", monospace`;
  ctx.fillText(topText, 0, -r * 0.52);
  ctx.font = `900 ${Math.round(r * 0.28)}px "Nunito Sans", sans-serif`;
  ctx.fillText(centerText, 0, r * 0.02);
  ctx.font = `700 ${Math.round(r * 0.2)}px "Space Mono", monospace`;
  ctx.fillText(botText, 0, r * 0.52);
  ctx.restore();
}

function drawFluffyCloud(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill = '#FFFFFF',
  stroke = '#292A35',
  lw = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size;
  ctx.beginPath();
  ctx.arc(-s * 0.42, s * 0.1, s * 0.34, Math.PI * 0.5, Math.PI * 1.45);
  ctx.arc(-s * 0.12, -s * 0.16, s * 0.38, Math.PI * 1.05, Math.PI * 1.9);
  ctx.arc(s * 0.3, -s * 0.06, s * 0.34, Math.PI * 1.25, Math.PI * 0.12);
  ctx.arc(s * 0.48, s * 0.14, s * 0.26, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawBinderClip(ctx: CanvasRenderingContext2D, cx: number, topY: number, size: number) {
  ctx.save();
  ctx.translate(cx, topY);
  const bw = size * 1.75;
  const bh = size * 0.52;
  const grad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, bh);
  grad.addColorStop(0, '#E8ECF2');
  grad.addColorStop(0.45, '#BCC3CF');
  grad.addColorStop(0.7, '#F5F7FA');
  grad.addColorStop(1, '#8D95A3');
  ctx.shadowColor = 'rgba(20, 24, 34, 0.28)';
  ctx.shadowBlur = size * 0.24;
  ctx.shadowOffsetY = size * 0.1;
  rRect(ctx, -bw / 2, 0, bw, bh, size * 0.12);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#5B6270';
  ctx.lineWidth = Math.max(1.2, size * 0.045);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.beginPath();
  ctx.moveTo(-bw * 0.44, bh * 0.32);
  ctx.lineTo(bw * 0.44, bh * 0.32);
  ctx.stroke();

  ctx.fillStyle = '#6D7482';
  rRect(ctx, -bw * 0.36, bh * 0.58, bw * 0.72, bh * 0.2, size * 0.06);
  ctx.fill();
  ctx.restore();
}

function drawBotanicalRoseCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const leaves: Array<[number, number, number, number]> = [
    [-r * 0.9, -r * 0.22, -2.55, r * 0.72],
    [r * 0.88, -r * 0.3, -0.48, r * 0.66],
    [-r * 0.2, r * 0.92, 1.85, r * 0.68],
    [r * 0.7, r * 0.68, 0.72, r * 0.56],
  ];
  for (const [lx, ly, la, ls] of leaves) {
    ctx.save();
    ctx.translate(lx * 0.55, ly * 0.55);
    ctx.rotate(la);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(ls * 0.52, -ls * 0.42, ls, 0);
    ctx.quadraticCurveTo(ls * 0.52, ls * 0.42, 0, 0);
    ctx.closePath();
    ctx.fillStyle = '#F0EFEA';
    ctx.fill();
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = Math.max(1.2, r * 0.09);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ls * 0.14, 0);
    ctx.lineTo(ls * 0.82, 0);
    ctx.lineWidth = Math.max(0.8, r * 0.05);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#F0EFEA';
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = Math.max(1.3, r * 0.095);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.44, Math.sin(a) * r * 0.44, r * 0.47, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#F7F6F1';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  for (let t = 0; t <= Math.PI * 4.2; t += 0.25) {
    const sr = (t / (Math.PI * 4.2)) * r * 0.42;
    const sx = Math.cos(t) * sr;
    const sy = Math.sin(t) * sr;
    if (t === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = Math.max(1.1, r * 0.085);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawVinylDisc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(0,0,0,0.26)';
  ctx.shadowBlur = r * 0.24;

  // Crisp white sticker halo so vinyl pops cleanly off photo edge
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.07, 0, Math.PI * 2);
  ctx.fillStyle = '#F0EFEA';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1B1B1D';
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = Math.max(1, r * 0.045);
  for (const frac of [0.84, 0.68, 0.52]) {
    ctx.beginPath();
    ctx.arc(0, 0, r * frac, -0.95, 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * frac, Math.PI - 0.95, Math.PI + 0.22);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = '#EFE9DC';
  ctx.fill();
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = Math.max(1, r * 0.045);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = '#1A1A1A';
  ctx.fill();
  ctx.restore();
}

function drawMiniCameraDoodle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  bodyCol: string,
  accentCol: string,
  rot = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const w = size;
  const h = size * 0.72;
  ctx.shadowColor = 'rgba(20, 22, 34, 0.22)';
  ctx.shadowBlur = size * 0.18;

  rRect(ctx, -w / 2 - size * 0.1, -h / 2 - size * 0.16, w + size * 0.2, h + size * 0.26, size * 0.18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  rRect(ctx, -w * 0.26, -h / 2 - size * 0.11, w * 0.42, size * 0.15, size * 0.05);
  ctx.fillStyle = accentCol;
  ctx.fill();
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = Math.max(1.4, size * 0.055);
  ctx.stroke();

  rRect(ctx, -w / 2, -h / 2, w, h, size * 0.14);
  ctx.fillStyle = bodyCol;
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, size * 0.03, h * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, size * 0.03, h * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#292A35';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-h * 0.06, -h * 0.02, h * 0.065, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(w * 0.31, -h * 0.24, size * 0.065, 0, Math.PI * 2);
  ctx.fillStyle = '#FF5C77';
  ctx.fill();
  ctx.restore();
}

function drawLuggageTag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tw: number,
  th: number,
  code: string,
  bg: string,
  fg: string,
  accent: string,
  rot: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  ctx.shadowColor = 'rgba(20, 22, 34, 0.24)';
  ctx.shadowBlur = th * 0.24;
  ctx.shadowOffsetY = th * 0.08;

  const hw = tw / 2;
  const hh = th / 2;
  const chamf = th * 0.36;
  ctx.beginPath();
  ctx.moveTo(-hw + chamf, -hh);
  ctx.lineTo(hw, -hh);
  ctx.lineTo(hw, hh);
  ctx.lineTo(-hw + chamf, hh);
  ctx.lineTo(-hw, 0);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = fg;
  ctx.lineWidth = Math.max(1.5, th * 0.06);
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.fillRect(hw - tw * 0.14, -hh + th * 0.06, tw * 0.1, th - th * 0.12);

  ctx.beginPath();
  ctx.arc(-hw + chamf * 0.72, 0, th * 0.12, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-hw + chamf * 0.5, 0);
  ctx.quadraticCurveTo(-hw - tw * 0.12, -hh * 0.55, -hw - tw * 0.2, -hh * 0.12);
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.4, th * 0.065);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = `800 ${Math.round(th * 0.44)}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, tw * 0.04, th * 0.03);
  ctx.restore();
}

function drawTicketSideNotches(
  ctx: CanvasRenderingContext2D,
  w: number,
  y: number,
  r: number,
  lineColor: string
) {
  ctx.save();
  ctx.strokeStyle = lineColor;
  ctx.setLineDash([r * 0.6, r * 0.5]);
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(r * 1.2, y);
  ctx.lineTo(w - r * 1.2, y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#E3E5EA';
  ctx.beginPath();
  ctx.arc(0, y, r, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w, y, r, Math.PI / 2, Math.PI * 1.5);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// 1. THERMAL RECEIPT — Crisp Hierarchy, Binder Clip & Bold Varied Stickers
// ============================================================================

function drawReceiptHappiness(
  ctx: CanvasRenderingContext2D,
  m: RefMetrics,
  hideBrand: boolean
) {
  const { w, h, u } = m;

  const toothW = u * 26;
  const toothH = u * 12;
  ctx.save();

  // Top & bottom serrated thermal paper cutouts
  ctx.fillStyle = '#D5D7DD';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= w + toothW; x += toothW) {
    ctx.lineTo(x + toothW / 2, toothH);
    ctx.lineTo(x + toothW, 0);
  }
  ctx.lineTo(w, 0);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + toothW; x += toothW) {
    ctx.lineTo(x + toothW / 2, h - toothH);
    ctx.lineTo(x + toothW, h);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Subtle paper crease sheen
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
  sheen.addColorStop(0.35, 'rgba(170,176,190,0.07)');
  sheen.addColorStop(0.7, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(1, 'rgba(165,172,188,0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, toothH, w, h - toothH * 2);

  // Header strictly bounded inside [toothH .. m.minY - 8u]
  const headerAvail = Math.max(u * 40, m.minY - toothH - u * 8);
  const clipSize = clamp(headerAvail * 0.34, u * 24, u * 44);
  drawBinderClip(ctx, w / 2, toothH * 0.35, clipSize);

  const afterClipY = toothH * 0.35 + clipSize * 0.58;
  const remHeader = Math.max(u * 26, m.minY - afterClipY - u * 8);
  const hasFullSub = remHeader >= u * 64;

  // Thin crisp receipt rule cleanly below clip
  ctx.strokeStyle = '#2A2B30';
  ctx.lineWidth = u * 1.5;
  ctx.beginPath();
  ctx.moveTo(u * 36, afterClipY + u * 4);
  ctx.lineTo(w - u * 36, afterClipY + u * 4);
  ctx.stroke();

  // Chunky "Receipt" title strictly inside header zone
  const titleSize = fitFontSize(
    ctx,
    'Receipt',
    w - u * 90,
    clamp(remHeader * (hasFullSub ? 0.44 : 0.62), u * 28, u * 118),
    (s) => `900 ${s}px "Fredoka", sans-serif`
  );
  const titleY = afterClipY + (hasFullSub ? remHeader * 0.36 : remHeader * 0.54);
  ctx.fillStyle = '#18191D';
  ctx.font = `900 ${Math.round(titleSize)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Receipt', w / 2, titleY);

  if (hasFullSub) {
    const sub = hideBrand ? 'Date: 26/11/2026' : 'RayaStudio · 26/11/2026';
    const subFs = fitFontSize(
      ctx,
      sub,
      w - u * 84,
      clamp(remHeader * 0.14, u * 12, u * 34),
      (s) => `600 ${s}px "Space Mono", monospace`
    );
    ctx.font = `600 ${Math.round(subFs)}px "Space Mono", monospace`;
    ctx.fillStyle = '#3C3E46';
    ctx.fillText(sub, w / 2, titleY + titleSize * 0.64);

    const dashY = m.minY - u * 9;
    ctx.setLineDash([u * 6, u * 5]);
    ctx.strokeStyle = 'rgba(42, 43, 48, 0.45)';
    ctx.lineWidth = u * 1.4;
    ctx.beginPath();
    ctx.moveTo(u * 36, dashY);
    ctx.lineTo(w - u * 36, dashY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ===== VARIED-SCALE COLLISION-FREE ORNAMENTS =====
  const firstSlot = m.slots[0];
  const lastSlot = m.slots[m.slots.length - 1];

  // MEDIUM-LARGE: Hand-drawn sketchy brown crown perched cleanly on top-left corner of Photo 1
  if (firstSlot) {
    const crX = firstSlot.x + u * 24;
    const crY = firstSlot.y + u * 8;
    ctx.save();
    ctx.translate(crX, crY);
    ctx.rotate(-0.3);
    ctx.shadowColor = 'rgba(20, 22, 34, 0.18)';
    ctx.shadowBlur = u * 9;
    const crown = () => {
      ctx.beginPath();
      ctx.moveTo(-u * 34, u * 18);
      ctx.lineTo(-u * 39, -u * 20);
      ctx.lineTo(-u * 13, u * 2);
      ctx.lineTo(0, -u * 26);
      ctx.lineTo(u * 13, u * 2);
      ctx.lineTo(u * 39, -u * 20);
      ctx.lineTo(u * 34, u * 18);
      ctx.closePath();
    };
    crown();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = u * 13;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    crown();
    ctx.strokeStyle = '#6E3524';
    ctx.lineWidth = u * 4.8;
    ctx.stroke();
    ctx.restore();

    // SMALL: Crisp twin sketchy stars tucked neatly at top-right corner of Photo 1
    const stX = firstSlot.x + firstSlot.width - u * 16;
    const stY = firstSlot.y + u * 12;
    ctx.save();
    ctx.translate(stX, stY);
    ctx.rotate(0.2);
    drawStarSticker(ctx, 0, 0, u * 22, u * 9.5, '#FFFFFF', '#2D3042', u * 3.4, 0, true);
    drawStarSticker(ctx, -u * 28, -u * 12, u * 12, u * 5.2, '#FFE88A', '#2D3042', u * 2.6, -0.3, true);
    ctx.restore();
  }

  // HERO (EXTRA LARGE): Chunky die-cut monogram sticker ("R·S" or "YAY!") bridging cleanly between Photo 1 & 2!
  if (m.slots.length >= 2) {
    const s0 = m.slots[0];
    const s1 = m.slots[1];
    const midX = (s0.x + s0.width * 0.5 + s1.x + s1.width * 0.5) / 2;
    const midY = (s0.y + s0.height + s1.y) / 2;
    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(-0.07);
    ctx.shadowColor = 'rgba(18, 20, 30, 0.28)';
    ctx.shadowBlur = u * 12;
    const badgeTxt = hideBrand ? 'YAY!' : 'R·S';
    ctx.font = `900 ${Math.round(u * 50)}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = u * 16;
    ctx.lineJoin = 'round';
    ctx.strokeText(badgeTxt, 0, 0);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#181A22';
    ctx.fillText(badgeTxt, 0, 0);
    ctx.restore();
  }

  // Bottom corners of last photo (cleanly kept ABOVE m.maxY so footer stays spotless!)
  if (lastSlot) {
    // MEDIUM: Glossy coral heart sticker hugging lower-left corner
    drawHeartSticker(
      ctx,
      lastSlot.x + u * 22,
      lastSlot.y + lastSlot.height - u * 16,
      u * 40,
      '#FF6B8A',
      '#292A35',
      u * 3,
      -0.22,
      true
    );

    // MEDIUM: Curly gray doodle ribbon + tiny sparkles cleanly at lower-right corner
    const curlX = lastSlot.x + lastSlot.width - u * 16;
    const curlY = lastSlot.y + lastSlot.height - u * 14;
    ctx.save();
    ctx.translate(curlX, curlY);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = u * 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-u * 26, -u * 10);
    ctx.bezierCurveTo(-u * 8, -u * 30, u * 14, -u * 10, -u * 2, u * 8);
    ctx.bezierCurveTo(-u * 14, u * 20, u * 14, u * 24, u * 26, u * 4);
    ctx.stroke();
    ctx.strokeStyle = '#7A808E';
    ctx.lineWidth = u * 4.5;
    ctx.stroke();
    ctx.restore();

    drawSparkleCluster(ctx, curlX - u * 42, curlY - u * 4, u * 14, '#FFFFFF', '#FFE066', '#2D3042');
  }

  // ===== CLEAN, COLLISION-FREE RECEIPT FOOTER =====
  const botTop = m.maxY + u * 14;
  const botBottom = h - toothH - u * 10;
  const botH = Math.max(u * 40, botBottom - botTop);

  ctx.setLineDash([u * 6, u * 5]);
  ctx.strokeStyle = 'rgba(42, 43, 48, 0.45)';
  ctx.lineWidth = u * 1.4;
  ctx.beginPath();
  ctx.moveTo(u * 36, botTop);
  ctx.lineTo(w - u * 36, botTop);
  ctx.stroke();
  ctx.setLineDash([]);

  if (botH >= u * 116) {
    const itemFs = clamp(botH * 0.088, u * 12, u * 32);
    const rowStep = itemFs * 1.45;
    ctx.fillStyle = '#18191D';
    ctx.font = `700 ${Math.round(itemFs * 1.05)}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★  ★  ★  ★  ★', w / 2, botTop + rowStep * 0.68);

    const items = [
      ['Happiness', '$1.99'],
      ['Fun & Laughs', '$1.99'],
      ['Memories', '$1.99'],
    ];
    ctx.font = `600 ${Math.round(itemFs)}px "Space Mono", monospace`;
    items.forEach(([label, price], idx) => {
      const ly = botTop + rowStep * 1.65 + idx * rowStep;
      ctx.fillStyle = '#18191D';
      ctx.textAlign = 'left';
      ctx.fillText(label, u * 42, ly);
      ctx.textAlign = 'right';
      ctx.fillText(price, w - u * 42, ly);
    });

    const bcH = clamp(botH - rowStep * 4.7, u * 20, u * 72);
    drawBarcode(ctx, w * 0.2, botBottom - bcH, w * 0.6, bcH, false, '#18191D');
  } else {
    const midY = botTop + botH * 0.24;
    ctx.fillStyle = '#18191D';
    ctx.font = `700 ${Math.round(clamp(botH * 0.2, u * 12, u * 30))}px "Nunito Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Enjoy your happiness! ♡', w / 2, midY);
    const bcH = clamp(botH * 0.46, u * 18, u * 48);
    drawBarcode(ctx, w * 0.2, botBottom - bcH, w * 0.6, bcH, false, '#18191D');
  }

  ctx.restore();
}

// ============================================================================
// 2. FIRST CLASS BOARDING PASS — Forest Green + Hero Passport Stamp & VIP Tag
// ============================================================================

function drawBoardingGreen(
  ctx: CanvasRenderingContext2D,
  m: RefMetrics,
  hideBrand: boolean
) {
  const { w, h, u } = m;
  const green = '#1B3E22';
  const gold = '#D8A236';

  // Strictly fit top bar cleanly inside m.topMargin so it NEVER collides with Photo 1!
  const topBarH = clamp(m.topMargin - u * 16, u * 44, u * 136);
  const botBarH = clamp(m.bottomMargin * 0.34, u * 36, u * 112);

  ctx.save();
  // Deep forest green top banner
  ctx.fillStyle = green;
  ctx.fillRect(0, 0, w, topBarH);
  ctx.fillStyle = gold;
  ctx.fillRect(0, topBarH - u * 4, w, u * 4);

  // Airplane icon + subtle dotted trail in header
  const planeSize = clamp(topBarH * 0.5, u * 22, u * 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.setLineDash([u * 4, u * 4]);
  ctx.lineWidth = u * 1.8;
  ctx.beginPath();
  ctx.moveTo(u * 14, topBarH * 0.72);
  ctx.quadraticCurveTo(u * 28, topBarH * 0.64, u * 44, topBarH * 0.52);
  ctx.stroke();
  ctx.setLineDash([]);
  drawAirplane(ctx, u * 58, topBarH * 0.48, planeSize, '#FFFFFF', -0.45);

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  const airlineTitle = hideBrand ? 'AIRLINE AIR TICKET' : 'RAYASTUDIO AIR TICKET';
  const airlineFs = fitFontSize(
    ctx,
    airlineTitle,
    w - u * 138,
    clamp(topBarH * 0.34, u * 16, u * 44),
    (s) => `700 ${s}px "Nunito Sans", sans-serif`
  );
  ctx.font = `700 ${Math.round(airlineFs)}px "Nunito Sans", sans-serif`;
  ctx.fillText(airlineTitle, w - u * 24, topBarH * 0.36);

  ctx.font = `600 ${Math.round(clamp(topBarH * 0.21, u * 10, u * 26))}px "Space Mono", monospace`;
  ctx.fillStyle = '#F7D788';
  ctx.fillText('★ FIRST CLASS ★', w - u * 24, topBarH * 0.69);

  // Left vertical barcode + SURNAME/NAME box strictly confined to m.leftMargin!
  if (m.leftMargin >= u * 36) {
    const stripW = Math.min(m.leftMargin * 0.56, u * 34);
    const stripX = (m.leftMargin - stripW) / 2;
    const bcTop = m.minY;
    const bcH = Math.min(u * 150, (m.maxY - m.minY) * 0.3);
    drawBarcode(ctx, stripX, bcTop, stripW, bcH, true, '#1E1F24');

    const boxTop = bcTop + bcH + u * 16;
    const boxH = Math.max(0, m.maxY - boxTop);
    if (boxH > u * 74) {
      ctx.strokeStyle = '#1E1F24';
      ctx.lineWidth = u * 1.6;
      ctx.strokeRect(stripX, boxTop, stripW, boxH);
      ctx.save();
      ctx.translate(stripX + stripW / 2, boxTop + boxH * 0.5);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#1E1F24';
      ctx.font = `600 ${Math.round(Math.min(u * 11.5, stripW * 0.44))}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SURNAME / NAME', 0, 0);
      ctx.restore();
    }
  }

  // ===== VARIED-SCALE COLLISION-FREE TRAVEL ORNAMENTS =====
  const firstSlot = m.slots[0];
  const lastSlot = m.slots[m.slots.length - 1];

  // HERO (EXTRA LARGE): Big authentic circular Forest-Green Passport Stamp cleanly inside top-right corner of Photo 1!
  if (firstSlot) {
    const stampR = clamp(Math.min(firstSlot.width, firstSlot.height) * 0.17, u * 34, u * 50);
    drawRoundStamp(
      ctx,
      firstSlot.x + firstSlot.width - stampR * 0.72,
      firstSlot.y + stampR * 0.92,
      stampR,
      'FIRST CLASS',
      'APPROVED',
      '★ 2026 ★',
      green,
      0.2,
      0.86,
      'rgba(255, 253, 246, 0.86)'
    );

    // SMALL: Crisp fluffy cloud + tiny gold glint tucked cleanly inside bottom-left corner of Photo 1 (away from left SURNAME box!)
    drawFluffyCloud(
      ctx,
      firstSlot.x + u * 36,
      firstSlot.y + firstSlot.height - u * 18,
      u * 26,
      '#FFFFFF',
      green,
      u * 2.2
    );
    drawSparkle4(
      ctx,
      firstSlot.x + u * 66,
      firstSlot.y + firstSlot.height - u * 28,
      u * 10,
      gold,
      green,
      u * 1.4
    );
  }

  // MEDIUM-SMALL: Delicate dotted flight trail cleanly nestled inside the horizontal gap between slots
  if (m.slots.length >= 2) {
    const s0 = m.slots[0];
    const s1 = m.slots[1];
    const gapH = s1.y - (s0.y + s0.height);
    if (gapH >= u * 18) {
      const gapY = (s0.y + s0.height + s1.y) / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(27, 62, 34, 0.55)';
      ctx.setLineDash([u * 6, u * 5]);
      ctx.lineWidth = u * 2;
      ctx.beginPath();
      ctx.moveTo(m.minX + u * 18, gapY + u * 3);
      ctx.quadraticCurveTo((m.minX + m.maxX) / 2, gapY - u * 6, m.maxX - u * 32, gapY);
      ctx.stroke();
      ctx.setLineDash([]);
      drawAirplane(ctx, m.maxX - u * 20, gapY, u * 20, green, 0.08);
      ctx.restore();
    }
  }

  // MEDIUM-LARGE: Cute angled VIP Luggage Tag cleanly at bottom-right of last photo (100% clear of left SURNAME box & bottom GATE boxes!)
  if (lastSlot) {
    drawLuggageTag(
      ctx,
      lastSlot.x + lastSlot.width - u * 48,
      lastSlot.y + lastSlot.height - u * 22,
      u * 96,
      u * 40,
      'VIP ✈',
      '#FFF8E7',
      green,
      gold,
      -0.14
    );
  }

  // Perforated tear-stub scallops + twin GATE / SEAT boxes cleanly inside bottom margin
  const spaceAboveFooter = h - botBarH - m.maxY;
  if (spaceAboveFooter >= u * 58) {
    drawTicketSideNotches(ctx, w, m.maxY + u * 12, u * 11, 'rgba(27, 62, 34, 0.25)');
    const boxY = m.maxY + u * 26;
    const boxH = clamp(spaceAboveFooter - u * 42, u * 46, u * 195);
    const gap = u * 20;
    const boxW = (w - u * 56 - gap) / 2;
    const drawGateBox = (bx: number, label: string, val: string) => {
      rRect(ctx, bx, boxY, boxW, boxH, u * 10);
      ctx.fillStyle = '#FAFCF9';
      ctx.fill();
      ctx.strokeStyle = green;
      ctx.lineWidth = u * 2.2;
      ctx.stroke();
      ctx.fillStyle = '#526356';
      ctx.font = `600 ${Math.round(clamp(boxH * 0.21, u * 10, u * 32))}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + boxW / 2, boxY + boxH * 0.27);
      ctx.fillStyle = '#18191D';
      ctx.font = `800 ${Math.round(clamp(boxH * 0.44, u * 20, u * 72))}px "Nunito Sans", sans-serif`;
      ctx.fillText(val, bx + boxW / 2, boxY + boxH * 0.68);
    };
    drawGateBox(u * 28, 'GATE', 'D88');
    drawGateBox(u * 28 + boxW + gap, 'SEAT', '08A');
  }

  // Forest green bottom bar
  ctx.fillStyle = green;
  ctx.fillRect(0, h - botBarH, w, botBarH);
  ctx.fillStyle = gold;
  ctx.fillRect(0, h - botBarH, w, u * 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${Math.round(clamp(botBarH * 0.48, u * 16, u * 46))}px "Nunito Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BOARDING PASS', w / 2, h - botBarH / 2 + u * 1);
  ctx.restore();
}

// ============================================================================
// 3. PHOTODUMP EDITORIAL ZINE — Breathable Editorial Layout + Hero Postage Stamp
// ============================================================================

function drawPhotodumpZine(ctx: CanvasRenderingContext2D, m: RefMetrics) {
  const { w, h, u } = m;
  const pad = u * 26;
  const ink = '#1F1E1C';
  const accentRust = '#C84B31';

  ctx.save();
  // Warm paper patina
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.2)');
  sheen.addColorStop(0.5, 'rgba(130,120,100,0.04)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.16)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Adaptive Editorial Masthead strictly confined inside [10u .. m.minY - 10u]!
  const topAvail = Math.max(u * 38, m.minY - u * 10);
  const topRuleY = Math.min(u * 14, topAvail * 0.14);

  ctx.strokeStyle = ink;
  ctx.lineWidth = u * 2;
  ctx.beginPath();
  ctx.moveTo(pad, topRuleY);
  ctx.lineTo(w - pad, topRuleY);
  ctx.stroke();
  ctx.lineWidth = u * 0.9;
  ctx.beginPath();
  ctx.moveTo(pad, topRuleY + u * 4.5);
  ctx.lineTo(w - pad, topRuleY + u * 4.5);
  ctx.stroke();

  const innerTop = topRuleY + u * 8;
  const innerH = Math.max(u * 26, m.minY - innerTop - u * 10);
  const showThreeTier = innerH >= u * 118;
  const showTwoTier = innerH >= u * 66;

  // Giant bold "PHOTODUMP"
  const titleSize = fitFontSize(
    ctx,
    'PHOTODUMP',
    w - pad * 2 - u * 54,
    clamp(innerH * (showThreeTier ? 0.36 : showTwoTier ? 0.48 : 0.72), u * 24, u * 132),
    (s) => `900 ${s}px "Fredoka", sans-serif`
  );
  const titleY = innerTop + (showThreeTier ? innerH * 0.23 : showTwoTier ? innerH * 0.34 : innerH * 0.5);
  ctx.fillStyle = '#141414';
  ctx.font = `900 ${Math.round(titleSize)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PHOTODUMP', w / 2, titleY);

  // Subtle hand-drawn rust highlighter swoosh under title
  ctx.strokeStyle = 'rgba(200, 75, 49, 0.72)';
  ctx.lineWidth = u * 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.32, titleY + titleSize * 0.4);
  ctx.quadraticCurveTo(w * 0.5, titleY + titleSize * 0.32, w * 0.68, titleY + titleSize * 0.42);
  ctx.stroke();

  // Micro flanking sparkles
  drawSparkle4(ctx, pad + u * 18, titleY - u * 2, u * 12, accentRust);
  drawSparkle4(ctx, w - pad - u * 18, titleY + u * 2, u * 11, ink);

  if (showTwoTier) {
    const stripY = innerTop + (showThreeTier ? innerH * 0.56 : innerH * 0.76);
    const stripFs = fitFontSize(
      ctx,
      'SPECIAL EDITION   ✳   SPECIAL EDITION   ✳   SPECIAL EDITION',
      w - pad * 2,
      clamp(innerH * 0.085, u * 10, u * 26),
      (s) => `700 ${s}px "Space Mono", monospace`
    );
    const stripHalf = Math.max(u * 9, stripFs * 0.9);
    ctx.strokeStyle = '#2B2A28';
    ctx.lineWidth = u * 1.4;
    ctx.beginPath();
    ctx.moveTo(pad, stripY - stripHalf);
    ctx.lineTo(w - pad, stripY - stripHalf);
    ctx.moveTo(pad, stripY + stripHalf);
    ctx.lineTo(w - pad, stripY + stripHalf);
    ctx.stroke();

    ctx.font = `700 ${Math.round(stripFs)}px "Space Mono", monospace`;
    ctx.fillStyle = '#232220';
    ctx.fillText('SPECIAL EDITION   ✳   SPECIAL EDITION   ✳   SPECIAL EDITION', w / 2, stripY);
  }

  if (showThreeTier) {
    const subY = innerTop + innerH * 0.86;
    const subText = 'THE ART OF EMBRACING STILLNESS IN YOUR LIFE';
    const subFs = fitFontSize(
      ctx,
      subText,
      w - pad * 2,
      clamp(innerH * 0.14, u * 14, u * 44),
      (s) => `700 ${s}px "Playfair Display", Georgia, serif`
    );
    ctx.fillStyle = '#2C2B28';
    ctx.font = `700 ${Math.round(subFs)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(subText, w / 2, subY);
  }

  // ===== VARIED-SCALE COLLISION-FREE EDITORIAL COLLAGE ACCENTS =====

  // MEDIUM 1: Diagonal striped cream washi tape cleanly holding top-left corner
  drawWashiTape(
    ctx,
    m.minX + u * 24,
    m.minY + u * 12,
    u * 92,
    u * 23,
    'rgba(227, 211, 184, 0.9)',
    -0.55,
    'stripes',
    'rgba(255,255,255,0.58)'
  );

  // MEDIUM 2: Diagonal sage polka-dot washi tape cleanly holding bottom-right corner
  drawWashiTape(
    ctx,
    m.maxX - u * 24,
    m.maxY - u * 12,
    u * 92,
    u * 23,
    'rgba(176, 196, 173, 0.9)',
    -0.55,
    'dots',
    'rgba(255,255,255,0.68)'
  );

  // HERO (EXTRA LARGE): Oversized tactile Vintage Postage Stamp cleanly anchored inside top-right corner!
  ctx.save();
  const sw = u * 66;
  const sh = u * 78;
  ctx.translate(m.maxX - sw * 0.48, m.minY + sh * 0.56);
  ctx.rotate(0.12);
  ctx.shadowColor = 'rgba(20, 20, 20, 0.2)';
  ctx.shadowBlur = u * 10;
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = ink;
  ctx.setLineDash([u * 4.5, u * 3.5]);
  ctx.lineWidth = u * 2.2;
  ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
  ctx.setLineDash([]);
  ctx.fillStyle = accentRust;
  ctx.fillRect(-sw * 0.38, -sh * 0.38, sw * 0.76, sh * 0.56);
  drawHeartSticker(ctx, 0, -sh * 0.1, u * 24, '#FAF6EE', accentRust, 0, 0, false, false);
  ctx.fillStyle = ink;
  ctx.font = `700 ${Math.round(u * 10.5)}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2026 ♡', 0, sh * 0.34);
  ctx.restore();

  // MEDIUM 3: Bold die-cut starburst sticker right at the center 4-way intersection!
  if (m.slots.length >= 4) {
    const cx = (m.minX + m.maxX) / 2;
    const cy = (m.minY + m.maxY) / 2;
    drawStarSticker(ctx, cx, cy, u * 28, u * 14, ink, '#EAE8E3', u * 3.5, 0.18, true);
    ctx.fillStyle = '#EAE8E3';
    ctx.font = `800 ${Math.round(u * 14)}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♡', cx, cy + u * 1);
  }

  // SMALL: Clean handwritten "fav! ♡" sticker tucked INSIDE bottom-left photo edge (zero overlap with drop-cap below!)
  drawSpeechPill(
    ctx,
    m.minX + u * 42,
    m.maxY - u * 24,
    'fav! ♡',
    '#FFFDF8',
    accentRust,
    ink,
    -0.1,
    u * 14,
    'none'
  );

  // Clean bottom editorial drop-cap paragraph block strictly inside [m.maxY + 14u .. h - 10u]
  const botTop = m.maxY + u * 16;
  const botAvail = h - botTop - u * 14;
  if (botAvail >= u * 34) {
    const capSize = clamp(botAvail * 0.76, u * 28, u * 108);
    ctx.fillStyle = '#242321';
    ctx.fillRect(pad, botTop, capSize, capSize);
    ctx.fillStyle = '#EAE8E3';
    ctx.font = `700 ${Math.round(capSize * 0.72)}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('W', pad + capSize / 2, botTop + capSize / 2 + u * 1);

    const line1 = 'hile movement often steals the spotlight, stillness reveals truth.';
    const line2 = 'Framed in light, these quiet moments remain untouched by time.';
    const textX = pad + capSize + u * 14;
    const maxLineW = w - pad - textX;
    const bodyFs = fitFontSize(
      ctx,
      line1,
      maxLineW,
      clamp(botAvail * 0.22, u * 11, u * 30),
      (s) => `italic 500 ${s}px "Playfair Display", Georgia, serif`
    );
    ctx.fillStyle = '#33312E';
    ctx.font = `italic 500 ${Math.round(bodyFs)}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText(line1, textX, botTop + capSize * 0.28);
    ctx.fillText(line2, textX, botTop + capSize * 0.74);
  }
  ctx.restore();
}

// ============================================================================
// 4. VINTAGE MUSIC PRESS — Blooming Roses, Hero Vinyl Disc & Zero Clashes
// ============================================================================

function drawVintageNewsMusic(
  ctx: CanvasRenderingContext2D,
  m: RefMetrics,
  hideBrand: boolean
) {
  const { w, h, u } = m;
  const pad = u * 22;

  ctx.save();
  const paper = ctx.createLinearGradient(0, 0, w, h);
  paper.addColorStop(0, 'rgba(255,253,245,0.22)');
  paper.addColorStop(1, 'rgba(130,122,106,0.08)');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  // Adaptive Masthead strictly confined inside [10u .. m.minY - 12u]!
  const mastTop = Math.min(u * 22, m.topMargin * 0.09);
  const mastH = clamp(m.topMargin * 0.36, u * 28, u * 108);
  const boxW = clamp(w * 0.2, u * 72, u * 190);

  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = u * 2;

  // Left & right masthead boxes
  ctx.strokeRect(pad, mastTop, boxW, mastH);
  ctx.strokeRect(w - pad - boxW, mastTop, boxW, mastH);

  ctx.fillStyle = '#1A1A1A';
  ctx.font = `700 ${Math.round(clamp(mastH * 0.26, u * 9, u * 28))}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BREAKING', pad + boxW / 2, mastTop + mastH * 0.34);
  ctx.fillText('NEWS', pad + boxW / 2, mastTop + mastH * 0.7);
  ctx.fillText('SPECIAL', w - pad - boxW / 2, mastTop + mastH * 0.34);
  ctx.fillText('EDITION', w - pad - boxW / 2, mastTop + mastH * 0.7);

  // Center ornate serif masthead
  const brandTxt = hideBrand ? 'The Daily Press' : 'RayaManner';
  const brandFs = fitFontSize(
    ctx,
    brandTxt,
    w - pad * 2 - boxW * 2 - u * 22,
    clamp(mastH * 0.62, u * 20, u * 78),
    (s) => `700 ${s}px "Playfair Display", Georgia, serif`
  );
  ctx.font = `700 ${Math.round(brandFs)}px "Playfair Display", Georgia, serif`;
  ctx.fillText(brandTxt, w / 2, mastTop + mastH * 0.36);

  const tagTxt = 'Capture the Moment, Make the News!';
  const tagFs = fitFontSize(
    ctx,
    tagTxt,
    w - pad * 2 - boxW * 2 - u * 16,
    clamp(mastH * 0.24, u * 9, u * 24),
    (s) => `italic 600 ${s}px "Playfair Display", Georgia, serif`
  );
  ctx.font = `italic 600 ${Math.round(tagFs)}px "Playfair Display", Georgia, serif`;
  ctx.fillText(tagTxt, w / 2, mastTop + mastH * 0.82);

  const mastRuleY = mastTop + mastH + u * 8;
  ctx.beginPath();
  ctx.moveTo(pad, mastRuleY);
  ctx.lineTo(w - pad, mastRuleY);
  ctx.stroke();

  // Giant calligraphic script headline "Risk It All" ONLY when generous room exists above photos!
  const remAbovePhotos = m.minY - mastRuleY - u * 12;
  if (remAbovePhotos >= u * 48) {
    const scriptY = mastRuleY + remAbovePhotos * 0.48;
    const scriptFs = clamp(remAbovePhotos * 0.78, u * 32, u * 128);
    ctx.font = `700 ${Math.round(scriptFs)}px "Caveat", cursive`;
    ctx.fillText('Risk It All', w / 2, scriptY);
    ctx.font = `700 ${Math.round(scriptFs * 0.46)}px serif`;
    ctx.fillText('♪', w * 0.2, scriptY - u * 2);
    ctx.fillText('♫', w * 0.8, scriptY + u * 2);
    ctx.beginPath();
    ctx.moveTo(pad, m.minY - u * 12);
    ctx.lineTo(w - pad, m.minY - u * 12);
    ctx.stroke();
  }

  // Ornate vintage monochrome chain frame around photo bounding box
  const fx = Math.max(pad, m.minX - u * 5);
  const fy = Math.max(mastRuleY + u * 6, m.minY - u * 5);
  const fw = Math.min(w - pad * 2, m.maxX - m.minX + u * 10);
  const fh = Math.min(h - fy - u * 44, m.maxY - m.minY + u * 10);
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = u * 2.4;
  ctx.strokeRect(fx, fy, fw, fh);
  ctx.setLineDash([u * 6, u * 3.5]);
  ctx.lineWidth = u * 1.4;
  ctx.strokeRect(fx - u * 4.5, fy - u * 4.5, fw + u * 9, fh + u * 9);
  ctx.setLineDash([]);

  // ===== VARIED-SCALE COLLISION-FREE MUSIC PRESS ORNAMENTS =====
  // HERO 1 (LARGE): Lush monochrome botanical rose clusters blooming at TOP-LEFT & TOP-RIGHT corners (safely below mastRuleY!)
  const roseR = clamp(Math.min(fw, fh) * 0.068, u * 20, u * 28);
  drawBotanicalRoseCluster(ctx, fx + roseR * 0.45, fy + roseR * 0.52, roseR, -0.32);
  drawBotanicalRoseCluster(ctx, fx + fw - roseR * 0.45, fy + roseR * 0.52, roseR, 1.15);

  // HERO 2 (EXTRA LARGE): Retro glossy Vinyl Record peeking cleanly inside bottom-right photo corner (100% clear of quote strip below!)
  const vinylR = clamp(Math.min(fw, fh) * 0.115, u * 34, u * 48);
  drawVinylDisc(ctx, fx + fw - vinylR * 0.82, fy + fh - vinylR * 0.88, vinylR);

  // MEDIUM: Authentic tilted vintage ink stamp ("NO.1 HIT ★") cleanly placed at BOTTOM-LEFT corner (far from roses & vinyl!)
  const stampR = clamp(Math.min(fw, fh) * 0.088, u * 28, u * 38);
  drawRoundStamp(
    ctx,
    fx + stampR * 1.05,
    fy + fh - stampR * 0.95,
    stampR,
    'MUSIC ARCHIVE',
    'NO.1 HIT',
    '★ ★ ★',
    '#1A1A1A',
    -0.2,
    0.84,
    'rgba(240, 239, 234, 0.84)'
  );

  // MICRO: Floating monochrome music notes & tiny sparkle along mid-right border
  ctx.fillStyle = '#1A1A1A';
  ctx.font = `700 ${Math.round(u * 22)}px serif`;
  ctx.textAlign = 'center';
  ctx.fillText('♫', fx + fw - u * 18, fy + fh * 0.42);
  ctx.font = `700 ${Math.round(u * 16)}px serif`;
  ctx.fillText('♪', fx + u * 18, fy + fh * 0.5);
  drawSparkle4(ctx, fx + fw - u * 30, fy + fh * 0.3, u * 9, '#F0EFEA', '#1A1A1A', u * 1.8);

  // Dark editorial quote strip + mini QR pull-quote cleanly inside bottom margin
  const botSpace = Math.max(u * 48, h - m.maxY - u * 16);
  const capBarY = m.maxY + u * 10;
  const capBarH = clamp(botSpace * 0.25, u * 20, u * 52);
  ctx.fillStyle = '#1A1A1A';
  ctx.fillRect(pad, capBarY, w - pad * 2, capBarH);
  ctx.fillStyle = '#F0EFEA';
  const stripFs = fitFontSize(
    ctx,
    "I'LL REMEMBER THIS MOMENT 'TIL THE END OF TIME",
    (w - pad * 2) * 0.68,
    clamp(capBarH * 0.52, u * 9, u * 24),
    (s) => `italic 600 ${s}px "Playfair Display", Georgia, serif`
  );
  ctx.font = `italic 600 ${Math.round(stripFs)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.fillText("I'LL REMEMBER THIS MOMENT 'TIL THE END OF TIME", pad + u * 10, capBarY + capBarH / 2);
  ctx.textAlign = 'right';
  ctx.font = `600 ${Math.round(clamp(capBarH * 0.46, u * 8.5, u * 22))}px "Space Mono", monospace`;
  ctx.fillText('VOL. XXVI · NO. 003', w - pad - u * 10, capBarY + capBarH / 2);

  const footTop = capBarY + capBarH + u * 10;
  const footRem = h - footTop - u * 12;
  if (footRem >= u * 24) {
    const qrS = clamp(footRem, u * 26, u * 116);
    drawMiniQR(ctx, pad, footTop, qrS, '#1A1A1A');
    ctx.strokeStyle = '#1A1A1A';
    ctx.lineWidth = u * 1.6;
    const qBoxX = pad + qrS + u * 12;
    const qBoxW = w - pad - qBoxX;
    ctx.strokeRect(qBoxX, footTop, qBoxW, qrS);
    const pullTxt = "“It's crazy, but it's true — framed forever.”";
    const pullFs = fitFontSize(
      ctx,
      pullTxt,
      qBoxW - u * 20,
      clamp(qrS * 0.36, u * 11, u * 34),
      (s) => `italic 700 ${s}px "Playfair Display", Georgia, serif`
    );
    ctx.fillStyle = '#1A1A1A';
    ctx.font = `italic 700 ${Math.round(pullFs)}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(pullTxt, qBoxX + qBoxW / 2, footTop + qrS / 2);
  }
  ctx.restore();
}

// ============================================================================
// 5. BURGUNDY / MAROON AIR TICKET — Adaptive Header + Hero Airmail Stamp & Camera
// ============================================================================

function drawBoardingMaroon(
  ctx: CanvasRenderingContext2D,
  m: RefMetrics,
  hideBrand: boolean
) {
  const { w, h, u } = m;
  const maroon = '#782E2D';
  const warmGold = '#E4B254';

  const topBarH = clamp(m.topMargin * 0.28, u * 36, u * 104);
  const botBarH = clamp(m.bottomMargin * 0.62, u * 40, u * 116);

  ctx.save();
  // Maroon top banner
  ctx.fillStyle = maroon;
  ctx.fillRect(0, 0, w, topBarH);
  ctx.fillStyle = '#FFFFFF';
  const airFs = clamp(topBarH * 0.46, u * 16, u * 44);
  ctx.font = `800 ${Math.round(airFs)}px "Nunito Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const airBrand = hideBrand ? 'CLOUD AIR' : 'RAYA AIR';
  ctx.fillText(airBrand, u * 28, topBarH / 2);
  const airW = ctx.measureText(airBrand).width;
  drawAirplane(ctx, u * 46 + airW, topBarH / 2, clamp(topBarH * 0.48, u * 18, u * 46), '#FFFFFF', -0.25);

  const stubX = w * 0.7;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.setLineDash([u * 5, u * 4]);
  ctx.lineWidth = u * 1.8;
  ctx.beginPath();
  ctx.moveTo(stubX, u * 6);
  ctx.lineTo(stubX, topBarH - u * 6);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(clamp(topBarH * 0.38, u * 14, u * 36))}px "Nunito Sans", sans-serif`;
  ctx.fillText('TYO ✈ SEL', stubX + (w - stubX) / 2, topBarH / 2);

  // Boarding pass route section cleanly between top bar & photo grid
  const routeAvail = m.minY - topBarH;
  if (routeAvail >= u * 48) {
    const midY = topBarH + routeAvail * 0.38;
    ctx.fillStyle = '#18191D';
    ctx.font = `800 ${Math.round(clamp(routeAvail * 0.44, u * 28, u * 96))}px "Nunito Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TYO', w * 0.2, midY);
    drawAirplane(ctx, w * 0.36, midY, clamp(routeAvail * 0.3, u * 22, u * 62), maroon, 0);
    ctx.fillText('SEL', w * 0.52, midY);

    const qrSize = clamp(routeAvail * 0.58, u * 34, u * 114);
    drawMiniQR(
      ctx,
      stubX + (w - stubX - qrSize) / 2,
      topBarH + (routeAvail - qrSize) / 2,
      qrSize,
      '#18191D'
    );

    if (routeAvail >= u * 78) {
      const bcH = clamp(routeAvail * 0.16, u * 16, u * 34);
      drawBarcode(ctx, u * 28, topBarH + routeAvail * 0.68, u * 124, bcH, false, '#18191D');
      ctx.fillStyle = '#52555E';
      const metaTxt = 'FLIGHT RS 6815 · GATE 15 · SEAT 18A';
      const metaFs = fitFontSize(
        ctx,
        metaTxt,
        stubX - u * 180,
        clamp(routeAvail * 0.095, u * 10, u * 24),
        (s) => `700 ${s}px "Space Mono", monospace`
      );
      ctx.font = `700 ${Math.round(metaFs)}px "Space Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(metaTxt, u * 166, topBarH + routeAvail * 0.76);
    }

    drawTicketSideNotches(ctx, w, m.minY - u * 8, u * 10, 'rgba(120, 46, 45, 0.25)');
  }

  // ===== VARIED-SCALE COLLISION-FREE TRAVEL SCRAPBOOK ACCENTS =====

  // MEDIUM 1: Striped warm cream washi tape cleanly across top-left photo corner
  drawWashiTape(
    ctx,
    m.minX + u * 26,
    m.minY + u * 12,
    u * 88,
    u * 22,
    'rgba(244, 212, 184, 0.92)',
    -0.55,
    'stripes',
    'rgba(120, 46, 45, 0.28)'
  );

  // HERO (EXTRA LARGE): Oversized circular Burgundy Air-Mail Stamp cleanly inside top-right corner!
  const stampR = clamp(Math.min(m.maxX - m.minX, m.maxY - m.minY) * 0.125, u * 36, u * 48);
  drawRoundStamp(
    ctx,
    m.maxX - stampR * 0.78,
    m.minY + stampR * 0.92,
    stampR,
    'AIR MAIL',
    'TYO✈SEL',
    'MEMORIES',
    maroon,
    0.2,
    0.86,
    'rgba(255, 252, 248, 0.86)'
  );

  // SMALL: Crisp circular Airplane Pin Badge neatly at the center crossroads of a 2x2 grid
  if (m.slots.length >= 4) {
    const cx = (m.minX + m.maxX) / 2;
    const cy = (m.minY + m.maxY) / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(20, 22, 34, 0.22)';
    ctx.shadowBlur = u * 8;
    ctx.beginPath();
    ctx.arc(cx, cy, u * 23, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = maroon;
    ctx.lineWidth = u * 2.6;
    ctx.stroke();
    drawAirplane(ctx, cx, cy, u * 24, maroon, -0.32);
    ctx.restore();
  }

  // MEDIUM-LARGE: Cute retro Instant Camera die-cut sticker cleanly at bottom-left photo corner (inside photo bounds, away from vertical side label!)
  drawMiniCameraDoodle(
    ctx,
    m.minX + u * 44,
    m.maxY - u * 24,
    u * 58,
    '#FCE7D6',
    maroon,
    -0.14
  );

  // SMALL & MICRO: Glossy maroon-coral heart + tiny gold star cleanly at bottom-right photo corner
  drawHeartSticker(ctx, m.maxX - u * 24, m.maxY - u * 22, u * 34, '#D94B5A', '#FFFFFF', u * 2.2, 0.2, true);
  drawStarSticker(ctx, m.maxX - u * 54, m.maxY - u * 10, u * 13, u * 6, warmGold, maroon, u * 1.8, -0.2, true);

  // Vertical side stamp cleanly centered in left margin (away from corners!)
  if (m.leftMargin >= u * 28) {
    ctx.save();
    ctx.translate(m.leftMargin * 0.46, m.minY + (m.maxY - m.minY) * 0.52);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#18191D';
    ctx.font = `800 ${Math.round(clamp(m.leftMargin * 0.36, u * 10, u * 13))}px "Nunito Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(hideBrand ? 'BOARDING PASS ──' : 'RAYASTUDIO ──', 0, 0);
    ctx.restore();
  }

  // Maroon bottom footer bar
  ctx.fillStyle = maroon;
  ctx.fillRect(0, h - botBarH, w, botBarH);
  const fy = h - botBarH / 2;
  const fLbl = clamp(botBarH * 0.21, u * 9.5, u * 24);
  const fVal = clamp(botBarH * 0.28, u * 12, u * 32);
  const fOff = botBarH * 0.19;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `600 ${Math.round(fLbl)}px "Space Mono", monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('DESTINATION', u * 26, fy - fOff);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(fVal)}px "Nunito Sans", sans-serif`;
  ctx.fillText('TOKYO · SEOUL', u * 26, fy + fOff);

  drawAirplane(ctx, w * 0.44, fy, clamp(botBarH * 0.4, u * 17, u * 42), '#FFFFFF', -0.4);
  ctx.font = `600 ${Math.round(fLbl)}px "Space Mono", monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('DATE', w * 0.49, fy - fOff);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(fVal)}px "Nunito Sans", sans-serif`;
  ctx.fillText('NOV 26, 2026', w * 0.49, fy + fOff);

  ctx.textAlign = 'right';
  ctx.font = `600 ${Math.round(fLbl)}px "Space Mono", monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('PHOTOBOOTH', w - u * 26, fy - fOff);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(fVal)}px "Nunito Sans", sans-serif`;
  ctx.fillText(hideBrand ? 'FIRST CLASS' : 'RAYASTUDIO', w - u * 26, fy + fOff);
  ctx.restore();
}

// ============================================================================
// 6. KAWAII POP ARCADE YELLOW — Hero Mochi Mascots, Big Bow & Airy Purikura Joy
// ============================================================================

function drawMochiPuffMascot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  withStar = false,
  waving = false
) {
  ctx.save();
  ctx.translate(cx, cy);

  if (withStar) {
    drawStarSticker(ctx, 0, r * 0.44, r * 1.05, r * 0.52, '#FFE14D', '#292A35', r * 0.08, -0.15, true);
  }

  // Soft sticker drop-shadow
  ctx.shadowColor = 'rgba(28, 30, 48, 0.2)';
  ctx.shadowBlur = r * 0.26;
  ctx.shadowOffsetY = r * 0.1;

  // Rosy feet
  ctx.fillStyle = '#E63D67';
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = r * 0.08;
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, r * 0.72, r * 0.32, r * 0.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(r * 0.42, r * 0.72, r * 0.32, r * 0.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arms
  ctx.fillStyle = '#FFA8C5';
  ctx.beginPath();
  ctx.ellipse(-r * 0.86, waving ? -r * 0.28 : -r * 0.08, r * 0.26, r * 0.2, -0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(r * 0.86, -r * 0.08, r * 0.26, r * 0.2, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Round pink mochi body
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFA8C5';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  // Gloss highlight
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.48, r * 0.25, r * 0.12, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fill();

  // Sparkly kawaii eyes
  for (const ex of [-r * 0.26, r * 0.26]) {
    ctx.beginPath();
    ctx.ellipse(ex, -r * 0.14, r * 0.12, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1E2133';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, -r * 0.24, r * 0.072, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  // Rosy cheeks
  ctx.fillStyle = '#FF6F9C';
  ctx.beginPath();
  ctx.ellipse(-r * 0.52, r * 0.12, r * 0.17, r * 0.095, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.52, r * 0.12, r * 0.17, r * 0.095, 0, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.beginPath();
  ctx.arc(0, r * 0.16, r * 0.13, 0.08, Math.PI - 0.08);
  ctx.fillStyle = '#E04F76';
  ctx.fill();
  ctx.strokeStyle = '#292A35';
  ctx.lineWidth = r * 0.065;
  ctx.stroke();
  ctx.restore();
}

function drawKawaiiPopArcade(
  ctx: CanvasRenderingContext2D,
  m: RefMetrics,
  hideBrand: boolean
) {
  const { w, h, u } = m;

  ctx.save();
  // Warm halftone polka dots around outer frame only
  ctx.fillStyle = 'rgba(224, 150, 26, 0.32)';
  const step = u * 18;
  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      const insideSlots =
        x > m.minX - u * 4 && x < m.maxX + u * 4 && y > m.minY - u * 4 && y < m.maxY + u * 4;
      if (insideSlots) continue;
      ctx.beginPath();
      ctx.arc(x, y, u * 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cleanly spaced pastel confetti sprinkles in open margin areas
  const sprinkles: Array<[number, number, string, number]> = [
    [u * 82, u * 24, '#FF5CA2', 0.45],
    [w * 0.28, u * 20, '#4BA3FF', -0.45],
    [w * 0.72, u * 22, '#7FE3B2', 0.55],
    [w - u * 24, h * 0.28, '#FF5CA2', -0.35],
    [w - u * 26, h * 0.68, '#4BA3FF', 0.5],
    [w * 0.28, h - u * 20, '#7FE3B2', -0.25],
    [w * 0.78, h - u * 20, '#FF5CA2', 0.4],
  ];
  for (const [cx, cy, col, rot] of sprinkles) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    rRect(ctx, -u * 8, -u * 3.5, u * 16, u * 7, u * 3.5);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }

  // Cobalt-blue stitched striped border around each photo slot
  for (const s of m.slots) {
    ctx.save();
    ctx.strokeStyle = '#2E67B1';
    ctx.lineWidth = u * 9;
    ctx.strokeRect(s.x, s.y, s.width, s.height);
    ctx.strokeStyle = '#8CC4FF';
    ctx.setLineDash([u * 6, u * 6]);
    ctx.lineWidth = u * 4;
    ctx.strokeRect(s.x, s.y, s.width, s.height);
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Retro script header "✦ RayaMatics ✦" centered slightly left of hero mascot so zero clash!
  const headerText = hideBrand ? '✦ Photomatics ✦' : '✦ RayaMatics ✦';
  const topY = clamp(m.topMargin * 0.48, u * 26, u * 52);
  const headerFs = fitFontSize(
    ctx,
    headerText,
    w - u * 210,
    clamp(m.topMargin * 0.62, u * 24, u * 38),
    (s) => `700 ${s}px "Caveat", cursive`
  );
  ctx.fillStyle = '#1E2133';
  ctx.font = `700 ${Math.round(headerFs)}px "Caveat", cursive`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = u * 6;
  ctx.lineJoin = 'round';
  ctx.strokeText(headerText, w * 0.46, topY);
  ctx.fillText(headerText, w * 0.46, topY);

  // Vertical hot-pink pop lettering strictly in clean left corridor between bow & bottom mascot!
  if (m.leftMargin >= u * 38) {
    const letters = ['☆', 'K', 'I', 'R', 'A', '☆'];
    const bandTop = m.minY + u * 62;
    const bandBot = m.maxY - u * 86;
    const span = bandBot - bandTop;
    if (span >= u * 120) {
      const stepY = span / (letters.length - 1);
      const lfs = clamp(Math.min(m.leftMargin * 0.64, stepY * 0.68), u * 18, u * 28);
      ctx.font = `900 ${Math.round(lfs)}px "Fredoka", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      letters.forEach((ch, idx) => {
        const ly = bandTop + idx * stepY;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = u * 7;
        ctx.lineJoin = 'round';
        ctx.strokeText(ch, m.leftMargin * 0.5, ly);
        ctx.fillStyle = '#E82E7A';
        ctx.fillText(ch, m.leftMargin * 0.5, ly);
      });
    }
  }

  // ===== VARIED-SCALE COLLISION-FREE KAWAII ORNAMENTS =====

  // HERO 1 (EXTRA LARGE): Big expressive waving pink Mochi Mascot hugging top-right corner!
  drawMochiPuffMascot(ctx, m.maxX - u * 16, Math.max(u * 56, m.minY + u * 12), u * 48, false, true);

  // MEDIUM-LARGE: Big puffy pink Ribbon Bow perched cleanly on top-left corner of Photo 1!
  drawRibbonBow(
    ctx,
    m.minX + u * 22,
    m.minY + u * 10,
    u * 46,
    '#FF7AB5',
    '#FFD2E8',
    '#292A35',
    -0.28
  );

  // HERO 2 (LARGE): Adorable Mochi Mascot riding a glowing Golden Star cleanly at bottom-left!
  drawMochiPuffMascot(
    ctx,
    Math.max(u * 56, m.minX + u * 16),
    m.maxY - u * 16,
    u * 34,
    true,
    false
  );

  // MEDIUM: Playful tilted hot-pink comic speech bubble ("CUTE! ♡") hugging bottom-right corner!
  drawSpeechPill(
    ctx,
    m.maxX - u * 46,
    m.maxY - u * 22,
    'CUTE! ♡',
    '#FF5CA2',
    '#FFFFFF',
    '#FFFFFF',
    0.08,
    u * 17,
    'bl'
  );

  // SMALL & MICRO: One fluffy kawaii cloud + crisp sparkle cluster along clean right mid-edge
  drawFluffyCloud(ctx, m.maxX - u * 12, m.minY + (m.maxY - m.minY) * 0.52, u * 28, '#FFFFFF', '#2E67B1', u * 2.4);
  drawSparkleCluster(ctx, w - u * 30, m.minY + (m.maxY - m.minY) * 0.36, u * 14, '#FFFFFF', '#FFE14D', '#2E67B1');

  // Bottom hot-pink bubble badge cleanly centered inside m.bottomMargin
  const botY = h - clamp(m.bottomMargin * 0.44, u * 22, u * 40);
  const botText = '★ KIRA KIRA WORLD ★';
  const botFs = fitFontSize(
    ctx,
    botText,
    w - u * 80,
    u * 21,
    (s) => `800 ${s}px "Fredoka", sans-serif`
  );
  ctx.font = `800 ${Math.round(botFs)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = u * 8;
  ctx.lineJoin = 'round';
  ctx.strokeText(botText, w / 2, botY);
  ctx.fillStyle = '#E82E7A';
  ctx.fillText(botText, w / 2, botY);
  ctx.restore();
}

// ============================================================================
// 7. COLORBLOCK HANGTAG CARD — Bold Hero Bow/Smiley, Clean 2-Corner Rule
// ============================================================================

function drawColorblockHangtag(
  ctx: CanvasRenderingContext2D,
  m: RefMetrics,
  hideBrand: boolean
) {
  const { w, h, u } = m;
  const royalBlue = '#1D54B5';
  const slotPalette = ['#0F8C58', '#E63E26', '#F6B628', '#2B6CE0'];
  const badgePalette = ['#E63E26', '#F6B628', '#0F8C58', '#FF6B8A'];

  ctx.save();
  // Royal cobalt blue outer wrapper leaving rounded cream hangtag card inside
  const outerPad = u * 14;
  ctx.strokeStyle = royalBlue;
  ctx.lineWidth = outerPad * 2;
  ctx.strokeRect(0, 0, w, h);

  ctx.strokeStyle = royalBlue;
  ctx.lineWidth = u * 4;
  rRect(ctx, outerPad, outerPad, w - outerPad * 2, h - outerPad * 2, u * 24);
  ctx.stroke();

  // Adaptive Header strictly confined inside [outerPad .. m.minY - 10u]!
  const headerAvail = Math.max(u * 42, m.minY - outerPad - u * 10);
  const showPunch = headerAvail >= u * 72;

  let logoAreaTop = outerPad + u * 6;
  if (showPunch) {
    const holeW = u * 62;
    const holeH = u * 15;
    const holeY = outerPad + u * 12;
    ctx.fillStyle = royalBlue;
    rRect(ctx, w / 2 - holeW / 2, holeY, holeW, holeH, holeH / 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w / 2, holeY + holeH * 0.25, u * 10.5, 0, Math.PI * 2);
    ctx.fill();

    // Cute curved red hangtag ribbon thread
    ctx.strokeStyle = '#E63E26';
    ctx.lineWidth = u * 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w / 2 - u * 3, holeY + u * 2);
    ctx.quadraticCurveTo(w / 2 - u * 16, outerPad * 0.35, w / 2 + u * 8, 0);
    ctx.stroke();

    logoAreaTop = holeY + holeH + u * 8;
  }

  const logoAvailH = Math.max(u * 28, m.minY - logoAreaTop - u * 10);
  const brandTitle = hideBrand ? 'GoodVibes' : 'RayaStudio';
  const showVol = logoAvailH >= u * 64;
  const logoFs = fitFontSize(
    ctx,
    brandTitle,
    w - outerPad * 2 - u * 120,
    clamp(logoAvailH * (showVol ? 0.54 : 0.7), u * 24, u * 116),
    (s) => `900 ${s}px "Fredoka", sans-serif`
  );
  const logoY = logoAreaTop + logoAvailH * (showVol ? 0.4 : 0.5);

  ctx.font = `900 ${Math.round(logoFs)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#E63E26';
  ctx.lineWidth = Math.max(u * 5.5, logoFs * 0.22);
  ctx.lineJoin = 'round';
  ctx.strokeText(brandTitle, w / 2, logoY);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(brandTitle, w / 2, logoY);

  // Micro flanking sparkle & mini heart cleanly beside logo
  drawSparkle4(ctx, outerPad + u * 36, logoY, u * 14, '#F6B628', '#292A35', u * 1.8);
  drawHeartSticker(ctx, w - outerPad - u * 38, logoY, u * 26, '#FF6B8A', '#292A35', u * 2, 0.2, true);

  if (showVol) {
    ctx.fillStyle = '#292A35';
    ctx.font = `700 ${Math.round(clamp(logoAvailH * 0.16, u * 12, u * 34))}px "Nunito Sans", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText('vol. 1 ✦', Math.min(w - u * 32, m.maxX), m.minY - u * 16);
  }

  // ===== PER-SLOT COLORBLOCK FRAMES WITH CLEAN 2-CORNER VARIED-SCALE RULE =====
  m.slots.forEach((slot, idx) => {
    const frameCol = slotPalette[idx % slotPalette.length];
    const badgeCol = badgePalette[idx % badgePalette.length];
    const starCol = slotPalette[(idx + 2) % slotPalette.length];
    const minSide = Math.min(slot.width, slot.height);
    const bw = clamp(minSide * 0.055, u * 10, u * 16);
    const rad = u * 22;

    ctx.save();
    rRect(ctx, slot.x, slot.y, slot.width, slot.height, rad);
    ctx.strokeStyle = frameCol;
    ctx.lineWidth = bw;
    ctx.stroke();

    // Corner 1: Bold chunky numbered circle badge (01, 02, 03...) with crisp white die-cut rim
    const badgeR = clamp(minSide * 0.11, u * 20, u * 28);
    const leftSide = idx % 2 === 0;
    const bx = leftSide ? slot.x + badgeR * 0.85 : slot.x + slot.width - badgeR * 0.85;
    const by = slot.y + badgeR * 0.42;

    ctx.shadowColor = 'rgba(20, 22, 34, 0.22)';
    ctx.shadowBlur = u * 9;
    ctx.beginPath();
    ctx.arc(bx, by, badgeR + u * 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.beginPath();
    ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = badgeCol;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${Math.round(badgeR * 0.94)}px "Fredoka", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1).padStart(2, '0'), bx, by + u * 1);

    // Corner 2 (Diagonally Opposite — Bottom corner): Varied HERO / MEDIUM illustrated sticker!
    const ox = leftSide ? slot.x + slot.width - badgeR * 0.65 : slot.x + badgeR * 0.65;
    const oy = slot.y + slot.height - badgeR * 0.42;

    if (idx % 4 === 0) {
      // HERO LARGE Puffy Pink Ribbon Bow!
      drawRibbonBow(ctx, ox, oy, badgeR * 1.65, '#FF6B8A', '#FFD3DF', '#292A35', -0.22);
    } else if (idx % 4 === 1) {
      // HERO LARGE Winking Sunny Smiley Sticker!
      drawSmileySticker(ctx, ox, oy, badgeR * 1.12, '#FFE14D', '#292A35', 0.16, true, true);
    } else if (idx % 4 === 2) {
      // MEDIUM-LARGE Glossy Coral Heart!
      drawHeartSticker(ctx, ox, oy, badgeR * 1.7, '#E63E26', '#292A35', u * 2.5, 0.18, true);
    } else {
      // MEDIUM Chunky Star Sticker!
      drawStarSticker(ctx, ox, oy, badgeR * 0.98, badgeR * 0.46, starCol, '#292A35', u * 2.4, idx * 0.35, true);
    }
    ctx.restore();
  });

  // Clean bottom hashtag footer with subtle flanking stars
  const botY = h - clamp(m.bottomMargin * 0.48, outerPad + u * 18, u * 96);
  const hashFs = fitFontSize(
    ctx,
    '#thenewlovelanguage',
    w - outerPad * 2 - u * 120,
    clamp(m.bottomMargin * 0.28, u * 14, u * 42),
    (s) => `800 ${s}px "Nunito Sans", sans-serif`
  );
  ctx.fillStyle = '#292A35';
  ctx.font = `800 ${Math.round(hashFs)}px "Nunito Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('#thenewlovelanguage', w / 2, botY);
  drawStarSticker(ctx, outerPad + u * 40, botY, u * 14, u * 6.5, '#0F8C58', undefined, 0, 0.2);
  drawStarSticker(ctx, w - outerPad - u * 40, botY, u * 14, u * 6.5, '#E63E26', undefined, 0, -0.2);

  ctx.restore();
}

// ============================================================================
// 8. K-POP STREET SCRAPBOOK NOIR — Clean Zones, Hero Crown & Punchy Pop Stickers
// ============================================================================

function drawKpopStreetNoir(ctx: CanvasRenderingContext2D, m: RefMetrics) {
  const { w, h, u } = m;

  ctx.save();
  // Cleanly placed vibrant neon confetti dots in outer breathing space
  const dots: Array<[number, number, string, number]> = [
    [u * 22, h * 0.2, '#3B6CE6', u * 4],
    [w - u * 24, h * 0.22, '#FF5CA2', u * 4.5],
    [u * 24, h * 0.72, '#189A55', u * 4],
    [w - u * 22, h * 0.76, '#FFD83D', u * 4.5],
  ];
  for (const [dx, dy, col, dr] of dots) {
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  }

  // ===== NON-OVERLAPPING HEADER ZONE (strictly inside 0 .. m.minY - 8u) =====
  const topY = clamp(m.topMargin * 0.48, u * 28, u * 122);

  // Left: Chunky white cutout "POP!" strictly left of w * 0.36
  const popFs = fitFontSize(
    ctx,
    'POP!',
    w * 0.28,
    clamp(m.topMargin * 0.54, u * 28, u * 108),
    (s) => `900 ${s}px "Fredoka", sans-serif`
  );
  ctx.save();
  ctx.translate(m.minX + w * 0.13, topY);
  ctx.rotate(-0.07);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${Math.round(popFs)}px "Fredoka", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POP!', 0, 0);
  ctx.restore();

  // Right-center: Tilted ripped emerald green washi tape "HAPPY MOMENT" cleanly spaced from "POP!"
  const tapeW = clamp(w * 0.48, u * 150, u * 460);
  const tapeH = clamp(m.topMargin * 0.36, u * 24, u * 78);
  const tapeCx = Math.min(w - tapeW * 0.54 - u * 14, w * 0.66);
  drawWashiTape(ctx, tapeCx, topY + u * 2, tapeW, tapeH, '#189A55', -0.04, 'plain');
  ctx.save();
  ctx.translate(tapeCx, topY + u * 2);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#111214';
  const hmFs = fitFontSize(
    ctx,
    'HAPPY MOMENT',
    tapeW * 0.84,
    clamp(tapeH * 0.48, u * 11, u * 34),
    (s) => `800 ${s}px "Space Mono", monospace`
  );
  ctx.font = `800 ${Math.round(hmFs)}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HAPPY MOMENT', 0, 0);
  ctx.restore();

  // ===== VARIED-SCALE COLLISION-FREE STREET POP STICKERS =====
  const firstSlot = m.slots[0];
  const lastSlot = m.slots[m.slots.length - 1];

  if (firstSlot) {
    // HERO 1 (EXTRA LARGE): Chunky Sunny Yellow Doodle Crown perched boldly on top-left corner of Photo 1!
    ctx.save();
    ctx.translate(firstSlot.x + u * 34, firstSlot.y + u * 10);
    ctx.rotate(-0.22);
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = u * 10;
    ctx.beginPath();
    ctx.moveTo(-u * 34, u * 18);
    ctx.lineTo(-u * 40, -u * 20);
    ctx.lineTo(-u * 13, u * 1);
    ctx.lineTo(0, -u * 27);
    ctx.lineTo(u * 13, u * 1);
    ctx.lineTo(u * 40, -u * 20);
    ctx.lineTo(u * 34, u * 18);
    ctx.closePath();
    ctx.fillStyle = '#FFD83D';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#151517';
    ctx.lineWidth = u * 4;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // MEDIUM 1: Crisp B&W Checkered Racing Washi Tape diagonally across top-right corner of Photo 1!
    drawWashiTape(
      ctx,
      firstSlot.x + firstSlot.width - u * 18,
      firstSlot.y + u * 14,
      u * 92,
      u * 24,
      '#FFFFFF',
      0.58,
      'check',
      '#151517'
    );
  }

  // CENTER DIVIDER: Crisp row of 5 cherry-red stars + HERO LARGE Sunny Smiley on right-center!
  const starRowY =
    m.slots.length >= 2
      ? (m.slots[0].y + m.slots[0].height + m.slots[1].y) / 2
      : m.minY + (m.maxY - m.minY) * 0.5;
  for (let i = 0; i < 5; i++) {
    drawStarSticker(
      ctx,
      m.minX + u * 36 + i * u * 30,
      starRowY,
      u * 13,
      u * 6,
      '#E6393A',
      '#151517',
      u * 2,
      i * 0.14
    );
  }
  drawSmileySticker(ctx, m.maxX - u * 46, starRowY, u * 27, '#FFD83D', '#151517', 0.14, true, true);

  // LEFT MARGIN: Clean Sunny Yellow Zigzag Doodle (middle-left, far from corners!)
  if (m.leftMargin >= u * 30) {
    ctx.save();
    ctx.strokeStyle = '#FFD83D';
    ctx.lineWidth = u * 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(u * 14, h * 0.36);
    ctx.lineTo(m.leftMargin - u * 4, h * 0.38);
    ctx.lineTo(u * 12, h * 0.41);
    ctx.lineTo(m.leftMargin - u * 4, h * 0.44);
    ctx.lineTo(u * 16, h * 0.47);
    ctx.stroke();
    ctx.restore();
  }

  // RIGHT MARGIN: Crisp Cobalt Blue Squiggle Doodle (upper-middle right, completely clear of all stickers!)
  if (m.rightMargin >= u * 30) {
    ctx.save();
    ctx.strokeStyle = '#3B6CE6';
    ctx.lineWidth = u * 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(w - m.rightMargin + u * 4, h * 0.28);
    ctx.lineTo(w - u * 12, h * 0.3);
    ctx.lineTo(w - m.rightMargin + u * 6, h * 0.33);
    ctx.lineTo(w - u * 12, h * 0.36);
    ctx.lineTo(w - m.rightMargin + u * 8, h * 0.39);
    ctx.stroke();
    ctx.restore();
  }

  // LOWER PHOTO CORNERS (cleanly kept inside/on photo corners, strictly ABOVE footer tapes!)
  if (lastSlot) {
    // MEDIUM-LARGE: Glossy Sunny Yellow Puffy Heart hugging lower-left corner!
    drawHeartSticker(
      ctx,
      lastSlot.x + u * 26,
      lastSlot.y + lastSlot.height - u * 22,
      u * 48,
      '#FFD83D',
      '#151517',
      u * 2.8,
      -0.18,
      true
    );

    // MEDIUM: Tilted Hot-Pink "BESTIE! ★" speech pill hugging lower-right corner!
    drawSpeechPill(
      ctx,
      lastSlot.x + lastSlot.width - u * 48,
      lastSlot.y + lastSlot.height - u * 22,
      'BESTIE! ★',
      '#FF5CA2',
      '#FFFFFF',
      '#151517',
      0.08,
      u * 15,
      'bl'
    );
  }

  // MICRO: Crisp white sparkle glint at mid-left
  drawSparkleCluster(ctx, u * 30, h * 0.62, u * 12, '#FFFFFF', '#4CE0FF');

  // ===== CLEAN NON-OVERLAPPING FOOTER ZONE (strictly inside m.maxY + 12u .. h - 10u) =====
  const footH = Math.max(u * 48, h - m.maxY);
  const footCenterY = m.maxY + footH * 0.54;

  // Left: Ripped cobalt blue date tape
  const dateW = clamp(w * 0.37, u * 120, u * 350);
  const dateH = clamp(footH * 0.38, u * 24, u * 78);
  const dateCx = u * 22 + dateW / 2;
  drawWashiTape(ctx, dateCx, footCenterY, dateW, dateH, '#3B6CE6', 0.04, 'plain');
  ctx.save();
  ctx.translate(dateCx, footCenterY);
  ctx.rotate(0.04);
  ctx.fillStyle = '#FFFFFF';
  const dtFs = fitFontSize(
    ctx,
    'NOV 26 · 2026',
    dateW * 0.84,
    clamp(dateH * 0.44, u * 10, u * 28),
    (s) => `700 ${s}px "Space Mono", monospace`
  );
  ctx.font = `700 ${Math.round(dtFs)}px "Space Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NOV 26 · 2026', 0, 0);
  ctx.restore();

  // HERO 2 (LARGE — Bottom-Right): Cherry-red handwritten quote sticker box "You Are My Yellow"
  const redBoxW = clamp(w * 0.48, u * 156, u * 460);
  const redBoxH = clamp(footH * 0.52, u * 34, u * 108);
  const redCx = w - u * 22 - redBoxW / 2;
  ctx.save();
  ctx.translate(redCx, footCenterY);
  ctx.rotate(-0.025);
  ctx.fillStyle = '#E6393A';
  rRect(ctx, -redBoxW / 2, -redBoxH / 2, redBoxW, redBoxH, u * 7);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = u * 2.8;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  const yFs = fitFontSize(
    ctx,
    'You Are My Yellow',
    redBoxW * 0.88,
    clamp(redBoxH * 0.56, u * 16, u * 54),
    (s) => `700 ${s}px "Caveat", cursive`
  );
  ctx.font = `700 ${Math.round(yFs)}px "Caveat", cursive`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('You Are My Yellow', 0, u * 1);
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// Dispatcher + Generous Gallery Preview Slot Geometry
// ============================================================================

export function renderReferenceFrameThemeOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  themeId: string,
  slots?: TemplateSlot[],
  options?: FrameOverlayRenderOptions
): boolean {
  const m = getRefMetrics(width, height, slots);
  const hideBrand = Boolean(options?.hideBrandMark);

  switch (themeId) {
    case 'receipt-happiness':
      drawReceiptHappiness(ctx, m, hideBrand);
      return true;
    case 'boarding-green':
      drawBoardingGreen(ctx, m, hideBrand);
      return true;
    case 'photodump-zine':
      drawPhotodumpZine(ctx, m);
      return true;
    case 'vintage-news-music':
      drawVintageNewsMusic(ctx, m, hideBrand);
      return true;
    case 'boarding-maroon':
      drawBoardingMaroon(ctx, m, hideBrand);
      return true;
    case 'kawaii-pop-arcade':
      drawKawaiiPopArcade(ctx, m, hideBrand);
      return true;
    case 'colorblock-hangtag':
      drawColorblockHangtag(ctx, m, hideBrand);
      return true;
    case 'kpop-street-noir':
      drawKpopStreetNoir(ctx, m);
      return true;
    default:
      return false;
  }
}

/**
 * Returns tailored logical canvas dimensions for gallery previews so tall strips,
 * editorial posters, and square collages showcase natural, varied silhouettes.
 */
export function getReferencePreviewCanvasSize(
  themeId: string
): { w: number; h: number } | null {
  switch (themeId) {
    case 'receipt-happiness':
    case 'colorblock-hangtag':
    case 'boarding-green':
    case 'kpop-street-noir':
      return { w: 190, h: 320 };
    case 'boarding-maroon':
    case 'photodump-zine':
    case 'vintage-news-music':
      return { w: 230, h: 320 };
    case 'kawaii-pop-arcade':
      return { w: 260, h: 260 };
    default:
      return null;
  }
}

/**
 * Tailored gallery preview slot geometry with generous margins so headers,
 * hero ornaments, corner stickers, and footers breathe cleanly.
 */
export function getReferencePreviewSlots(
  themeId: string,
  w: number,
  h: number
): TemplateSlot[] | null {
  if (themeId === 'colorblock-hangtag') {
    return [
      { id: 'p1', index: 0, x: 22, y: 66, width: w - 44, height: 66, fit: 'cover' },
      { id: 'p2', index: 1, x: 22, y: 142, width: w - 44, height: 66, fit: 'cover' },
      { id: 'p3', index: 2, x: 22, y: 218, width: w - 44, height: 66, fit: 'cover' },
    ];
  }
  if (themeId === 'boarding-green') {
    return [
      { id: 'p1', index: 0, x: 34, y: 38, width: w - 46, height: 60, fit: 'cover' },
      { id: 'p2', index: 1, x: 34, y: 108, width: w - 46, height: 60, fit: 'cover' },
      { id: 'p3', index: 2, x: 34, y: 178, width: w - 46, height: 60, fit: 'cover' },
    ];
  }
  if (themeId === 'boarding-maroon') {
    const gap = 8;
    const sw = (w - 44 - gap) / 2;
    return [
      { id: 'p1', index: 0, x: 26, y: 92, width: sw, height: 80, fit: 'cover' },
      { id: 'p2', index: 1, x: 26 + sw + gap, y: 92, width: sw, height: 80, fit: 'cover' },
      { id: 'p3', index: 2, x: 26, y: 180, width: sw, height: 80, fit: 'cover' },
      { id: 'p4', index: 3, x: 26 + sw + gap, y: 180, width: sw, height: 80, fit: 'cover' },
    ];
  }
  if (themeId === 'photodump-zine') {
    const gap = 8;
    const sw = (w - 40 - gap) / 2;
    return [
      { id: 'p1', index: 0, x: 20, y: 98, width: sw, height: 78, fit: 'cover' },
      { id: 'p2', index: 1, x: 20 + sw + gap, y: 98, width: sw, height: 78, fit: 'cover' },
      { id: 'p3', index: 2, x: 20, y: 184, width: sw, height: 78, fit: 'cover' },
      { id: 'p4', index: 3, x: 20 + sw + gap, y: 184, width: sw, height: 78, fit: 'cover' },
    ];
  }
  if (themeId === 'receipt-happiness') {
    return [
      { id: 'p1', index: 0, x: 18, y: 66, width: w - 36, height: 82, fit: 'cover' },
      { id: 'p2', index: 1, x: 18, y: 164, width: w - 36, height: 82, fit: 'cover' },
    ];
  }
  if (themeId === 'kpop-street-noir') {
    return [
      { id: 'p1', index: 0, x: 20, y: 48, width: w - 40, height: 102, fit: 'cover' },
      { id: 'p2', index: 1, x: 20, y: 166, width: w - 40, height: 102, fit: 'cover' },
    ];
  }
  if (themeId === 'kawaii-pop-arcade') {
    const gap = 8;
    const leftW = Math.round((w - 64 - gap) * 0.58);
    const rightW = w - 64 - gap - leftW;
    const rightH = Math.round((h - 84 - gap) / 2);
    return [
      { id: 'p1', index: 0, x: 38, y: 42, width: leftW, height: rightH * 2 + gap, fit: 'cover' },
      { id: 'p2', index: 1, x: 38 + leftW + gap, y: 42, width: rightW, height: rightH, fit: 'cover' },
      { id: 'p3', index: 2, x: 38 + leftW + gap, y: 42 + rightH + gap, width: rightW, height: rightH, fit: 'cover' },
    ];
  }
  if (themeId === 'vintage-news-music') {
    return [
      { id: 'p1', index: 0, x: 22, y: 84, width: w - 44, height: 170, fit: 'cover' },
    ];
  }
  return null;
}
