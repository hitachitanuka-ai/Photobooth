import type { FilterPresetId } from '../types/project';

export const HERO_COLLAGE_IMAGE = '/src/assets/images/hero_photobooth_collage_1795748378853.jpg';

export const SAMPLE_STUDIO_PHOTOS = [
  {
    id: 'sample-1',
    label: 'Peach Retro Shades',
    url: '/src/assets/images/studio_sample_1_1795748379112.jpg',
  },
  {
    id: 'sample-2',
    label: 'Sky Besties Peace',
    url: '/src/assets/images/studio_sample_2_1795748380984.jpg',
  },
  {
    id: 'sample-3',
    label: 'Mint Confetti Toss',
    url: '/src/assets/images/studio_sample_3_1795748379363.jpg',
  },
  {
    id: 'sample-4',
    label: 'Lavender Vintage Wink',
    url: '/src/assets/images/studio_sample_4_1795748382404.jpg',
  },
] as const;

export const SOLID_SWATCHES = [
  { name: 'Cream Paper', color: '#FFF2DB' },
  { name: 'Pure White', color: '#FFFFFF' },
  { name: 'Candy Pink', color: '#FF6B8A' },
  { name: 'Blush Rose', color: '#FFD1DC' },
  { name: 'Soft Peach', color: '#FFB45B' },
  { name: 'Buttercup', color: '#FFD95C' },
  { name: 'Mint Pop', color: '#8CD8B5' },
  { name: 'Sky Cloud', color: '#79B9F2' },
  { name: 'Lavender Mist', color: '#A998F5' },
  { name: 'Soft Lilac', color: '#E8E1FF' },
  { name: 'Studio Slate', color: '#292A35' },
  { name: 'Film Noir', color: '#14151A' },
];

export interface GradientPreset {
  id: string;
  name: string;
  colors: [string, string];
  angle: number;
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  { id: 'candy-sunset', name: 'Candy Sunset', colors: ['#FF6B8A', '#FFB45B'], angle: 135 },
  { id: 'peach-cream', name: 'Peach Cream', colors: ['#FFD95C', '#FFF2DB'], angle: 180 },
  { id: 'mint-sky', name: 'Mint Sky', colors: ['#8CD8B5', '#79B9F2'], angle: 135 },
  { id: 'lavender-blush', name: 'Lavender Blush', colors: ['#A998F5', '#FF6B8A'], angle: 145 },
  { id: 'cotton-candy', name: 'Cotton Candy', colors: ['#FFC2D4', '#C4E0FF'], angle: 120 },
  { id: 'sunshine-pop', name: 'Sunshine Pop', colors: ['#FFD95C', '#FF8FAB'], angle: 45 },
  { id: 'matcha-cream', name: 'Matcha Cream', colors: ['#B7E8CE', '#FFF6DC'], angle: 180 },
  { id: 'midnight-studio', name: 'Midnight Studio', colors: ['#292A35', '#4D4772'], angle: 160 },
];

export interface PatternPreset {
  id: string;
  name: string;
  defaultBase: string;
  defaultPatternColor: string;
}

export const PATTERN_PRESETS: PatternPreset[] = [
  { id: 'polka-dots', name: 'Polka Dots', defaultBase: '#FFF2DB', defaultPatternColor: '#FF6B8A' },
  { id: 'gingham', name: 'Pastel Gingham', defaultBase: '#FFFFFF', defaultPatternColor: '#FFB6C9' },
  { id: 'diagonal-stripes', name: 'Candy Stripes', defaultBase: '#FFF9F0', defaultPatternColor: '#79B9F2' },
  { id: 'checkerboard', name: 'Retro Check', defaultBase: '#FFFFFF', defaultPatternColor: '#FFD95C' },
  { id: 'confetti', name: 'Studio Confetti', defaultBase: '#FFF9F0', defaultPatternColor: '#A998F5' },
  { id: 'grid-paper', name: 'Notebook Grid', defaultBase: '#FFFFFF', defaultPatternColor: '#D6D9E2' },
];

export interface FilterPresetDefinition {
  id: FilterPresetId;
  name: string;
  cssPreview: string;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  sepia?: number;
  grayscale?: number;
}

export const FILTER_PRESETS: FilterPresetDefinition[] = [
  { id: 'none', name: 'Original', cssPreview: 'none', brightness: 0, contrast: 0, saturation: 0, warmth: 0 },
  { id: 'warm-film', name: 'Warm Film', cssPreview: 'contrast(1.06) saturate(1.1) sepia(0.18)', brightness: 4, contrast: 6, saturation: 10, warmth: 24, sepia: 0.16 },
  { id: 'vintage', name: 'Vintage 90s', cssPreview: 'contrast(0.95) sepia(0.35) saturate(0.85)', brightness: 2, contrast: -6, saturation: -15, warmth: 28, sepia: 0.34 },
  { id: 'soft-pastel', name: 'Soft Pastel', cssPreview: 'brightness(1.08) contrast(0.9) saturate(1.12)', brightness: 12, contrast: -12, saturation: 12, warmth: 8 },
  { id: 'crisp-bw', name: 'Crisp B&W', cssPreview: 'grayscale(1) contrast(1.18)', brightness: 2, contrast: 18, saturation: -100, warmth: 0, grayscale: 1 },
  { id: 'vivid-pop', name: 'Vivid Pop', cssPreview: 'contrast(1.12) saturate(1.32)', brightness: 3, contrast: 12, saturation: 32, warmth: 6 },
  { id: 'cool-breeze', name: 'Cool Breeze', cssPreview: 'brightness(1.04) saturate(0.95) hue-rotate(-8deg)', brightness: 4, contrast: 4, saturation: -6, warmth: -22 },
  { id: 'golden-hour', name: 'Golden Hour', cssPreview: 'brightness(1.05) saturate(1.22) sepia(0.22)', brightness: 6, contrast: 8, saturation: 22, warmth: 36, sepia: 0.2 },
];

export interface DecorativeAsset {
  key: string;
  name: string;
  kind: 'sticker' | 'accessory';
  defaultWidth: number;
  defaultHeight: number;
  svg: string;
}

export const STICKER_ASSETS: DecorativeAsset[] = [
  {
    key: 'star-burst',
    name: 'Gold Star',
    kind: 'sticker',
    defaultWidth: 160,
    defaultHeight: 160,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 8l14.5 31.8L109 44.2 83.8 68l6.4 34.4L60 85.6 29.8 102.4 36.2 68 11 44.2l34.5-4.4z" fill="#FFD95C" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><circle cx="48" cy="58" r="4" fill="#292A35"/><circle cx="72" cy="58" r="4" fill="#292A35"/><path d="M53 69c3.5 4 10.5 4 14 0" fill="none" stroke="#292A35" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'candy-heart',
    name: 'Candy Heart',
    kind: 'sticker',
    defaultWidth: 150,
    defaultHeight: 140,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 110"><path d="M60 98C26 75 10 56 10 35c0-15 12-26 26-26 10 0 19 6 24 14 5-8 14-14 24-14 14 0 26 11 26 26 0 21-16 40-50 63z" fill="#FF6B8A" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><path d="M27 34c1-9 8-14 15-14" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.8"/></svg>`,
  },
  {
    key: 'sparkle-trio',
    name: 'Sparkles',
    kind: 'sticker',
    defaultWidth: 160,
    defaultHeight: 160,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M54 14l8 26 26 8-26 8-8 26-8-26-26-8 26-8z" fill="#FFD95C" stroke="#292A35" stroke-width="4" stroke-linejoin="round"/><path d="M94 64l4 13 13 4-13 4-4 13-4-13-13-4 13-4z" fill="#FF6B8A" stroke="#292A35" stroke-width="3.5" stroke-linejoin="round"/><path d="M28 76l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#79B9F2" stroke="#292A35" stroke-width="3" stroke-linejoin="round"/></svg>`,
  },
  {
    key: 'rainbow-arc',
    name: 'Pastel Rainbow',
    kind: 'sticker',
    defaultWidth: 200,
    defaultHeight: 130,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 115"><path d="M20 95a70 70 0 0 1 140 0" fill="none" stroke="#FF6B8A" stroke-width="18" stroke-linecap="round"/><path d="M38 95a52 52 0 0 1 104 0" fill="none" stroke="#FFD95C" stroke-width="18" stroke-linecap="round"/><path d="M56 95a34 34 0 0 1 68 0" fill="none" stroke="#8CD8B5" stroke-width="18" stroke-linecap="round"/><path d="M74 95a16 16 0 0 1 32 0" fill="none" stroke="#79B9F2" stroke-width="16" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'daisy-smile',
    name: 'Happy Daisy',
    kind: 'sticker',
    defaultWidth: 160,
    defaultHeight: 160,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g fill="#FFFFFF" stroke="#292A35" stroke-width="4"><circle cx="60" cy="24" r="16"/><circle cx="88" cy="36" r="16"/><circle cx="96" cy="64" r="16"/><circle cx="82" cy="90" r="16"/><circle cx="54" cy="96" r="16"/><circle cx="28" cy="82" r="16"/><circle cx="24" cy="52" r="16"/><circle cx="38" cy="28" r="16"/></g><circle cx="60" cy="60" r="24" fill="#FFD95C" stroke="#292A35" stroke-width="4"/><circle cx="52" cy="56" r="3.5" fill="#292A35"/><circle cx="68" cy="56" r="3.5" fill="#292A35"/><path d="M52 67c4 5 12 5 16 0" fill="none" stroke="#292A35" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'sweet-cherry',
    name: 'Cherries',
    kind: 'sticker',
    defaultWidth: 150,
    defaultHeight: 160,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 128"><path d="M40 76C42 46 58 26 78 18c-8 20-4 40 6 60" fill="none" stroke="#3D8B68" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 18c16 0 28 10 26 22-14 4-24-4-26-22z" fill="#8CD8B5" stroke="#292A35" stroke-width="4" stroke-linejoin="round"/><circle cx="38" cy="88" r="22" fill="#FF6B8A" stroke="#292A35" stroke-width="4.5"/><circle cx="84" cy="92" r="22" fill="#FF6B8A" stroke="#292A35" stroke-width="4.5"/><circle cx="31" cy="81" r="5" fill="#FFFFFF" opacity="0.8"/><circle cx="77" cy="85" r="5" fill="#FFFFFF" opacity="0.8"/></svg>`,
  },
  {
    key: 'washi-tape',
    name: 'Washi Tape',
    kind: 'sticker',
    defaultWidth: 220,
    defaultHeight: 72,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 72"><path d="M12 12h196l-8 12 8 12-8 12 8 12H12l8-12-8-12 8-12z" fill="#A998F5" fill-opacity="0.82" stroke="#292A35" stroke-width="3.5" stroke-linejoin="round"/><circle cx="48" cy="36" r="6" fill="#FFFFFF" opacity="0.7"/><circle cx="88" cy="36" r="6" fill="#FFFFFF" opacity="0.7"/><circle cx="128" cy="36" r="6" fill="#FFFFFF" opacity="0.7"/><circle cx="168" cy="36" r="6" fill="#FFFFFF" opacity="0.7"/></svg>`,
  },
  {
    key: 'dream-cloud',
    name: 'Fluffy Cloud',
    kind: 'sticker',
    defaultWidth: 190,
    defaultHeight: 120,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 110"><path d="M44 92h94a24 24 0 0 0 4-47.6A36 36 0 0 0 72 34a28 28 0 0 0-42 20.5A22 22 0 0 0 44 92z" fill="#FFFFFF" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><circle cx="76" cy="64" r="3.5" fill="#292A35"/><circle cx="104" cy="64" r="3.5" fill="#292A35"/><path d="M84 72c3 3.5 9 3.5 12 0" fill="none" stroke="#292A35" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'party-bolt',
    name: 'Pop Bolt',
    kind: 'sticker',
    defaultWidth: 130,
    defaultHeight: 170,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 150"><path d="M64 10L18 82h34L42 140l50-76H58z" fill="#FFB45B" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/></svg>`,
  },
  {
    key: 'music-groove',
    name: 'Music Note',
    kind: 'sticker',
    defaultWidth: 140,
    defaultHeight: 150,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 130"><path d="M46 96V30l52-12v66" fill="none" stroke="#292A35" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 46l52-12" stroke="#292A35" stroke-width="7"/><ellipse cx="34" cy="98" rx="18" ry="13" fill="#79B9F2" stroke="#292A35" stroke-width="5"/><ellipse cx="86" cy="86" rx="18" ry="13" fill="#FF6B8A" stroke="#292A35" stroke-width="5"/></svg>`,
  },
  {
    key: 'disco-ball',
    name: 'Disco Ball',
    kind: 'sticker',
    defaultWidth: 150,
    defaultHeight: 165,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 132"><line x1="60" y1="2" x2="60" y2="24" stroke="#292A35" stroke-width="4"/><circle cx="60" cy="72" r="46" fill="#C9D6FF" stroke="#292A35" stroke-width="4.5"/><path d="M16 72h88M22 50h76M22 94h76M60 26v92M38 30c-12 24-12 60 0 84M82 30c12 24 12 60 0 84" fill="none" stroke="#626AA6" stroke-width="2.5"/><rect x="44" y="42" width="14" height="14" rx="2" fill="#FFFFFF" opacity="0.85"/><rect x="64" y="64" width="14" height="14" rx="2" fill="#FF8EE4" opacity="0.75"/><path d="M22 24l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFD95C"/><path d="M98 32l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#FF6B8A"/></svg>`,
  },
  {
    key: 'retro-camera',
    name: 'Film Camera',
    kind: 'sticker',
    defaultWidth: 175,
    defaultHeight: 135,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect x="14" y="30" width="132" height="78" rx="14" fill="#F6EFE2" stroke="#292A35" stroke-width="5"/><rect x="14" y="54" width="132" height="38" fill="#292A35"/><rect x="34" y="18" width="44" height="16" rx="6" fill="#D5C8B3" stroke="#292A35" stroke-width="4.5"/><rect x="108" y="22" width="20" height="10" rx="4" fill="#FF6B8A" stroke="#292A35" stroke-width="4"/><circle cx="80" cy="70" r="26" fill="#E8E4DC" stroke="#292A35" stroke-width="5"/><circle cx="80" cy="70" r="16" fill="#3B4254"/><circle cx="74" cy="64" r="5" fill="#FFFFFF" opacity="0.75"/><circle cx="128" cy="42" r="5" fill="#FFD95C"/></svg>`,
  },
  {
    key: 'cassette-tape',
    name: 'Lo-Fi Tape',
    kind: 'sticker',
    defaultWidth: 185,
    defaultHeight: 125,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><rect x="12" y="14" width="156" height="92" rx="12" fill="#2B2C38" stroke="#181922" stroke-width="5"/><rect x="24" y="24" width="132" height="46" rx="6" fill="#F8E7C9"/><rect x="24" y="24" width="132" height="14" rx="4" fill="#FF885B"/><rect x="44" y="45" width="92" height="20" rx="10" fill="#2B2C38"/><circle cx="62" cy="55" r="8" fill="#FFF2DB"/><circle cx="118" cy="55" r="8" fill="#FFF2DB"/><path d="M44 106l10-20h72l10 20z" fill="#46485C"/><circle cx="66" cy="96" r="4" fill="#FFF2DB"/><circle cx="114" cy="96" r="4" fill="#FFF2DB"/></svg>`,
  },
  {
    key: 'sakura-flower',
    name: 'Sakura Bloom',
    kind: 'sticker',
    defaultWidth: 150,
    defaultHeight: 150,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g fill="#FFB8CE" stroke="#D96B91" stroke-width="3"><path d="M60 58 C46 34 48 14 60 10 C64 16 64 16 60 10 C72 14 74 34 60 58 Z"/><path d="M60 58 C84 44 104 46 108 58 C104 70 84 72 60 58 Z"/><path d="M60 58 C82 76 90 96 80 104 C68 106 58 88 60 58 Z"/><path d="M60 58 C38 76 30 96 40 104 C52 106 62 88 60 58 Z"/><path d="M60 58 C36 44 16 46 12 58 C16 70 36 72 60 58 Z"/></g><circle cx="60" cy="58" r="10" fill="#FFE08A" stroke="#D96B91" stroke-width="2.5"/></svg>`,
  },
  {
    key: 'cute-cat',
    name: 'Peeking Kitty',
    kind: 'sticker',
    defaultWidth: 165,
    defaultHeight: 145,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 130"><path d="M26 56L20 18l32 22c14-5 32-5 46 0l32-22-6 38c10 12 12 30 4 44-10 16-30 22-53 22s-43-6-53-22c-8-14-6-32 4-44z" fill="#FFFDF9" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><path d="M26 26l18 13-16 8z" fill="#FFB6C9"/><path d="M124 26l-18 13 16 8z" fill="#FFB6C9"/><ellipse cx="52" cy="70" rx="5.5" ry="6.5" fill="#292A35"/><ellipse cx="98" cy="70" rx="5.5" ry="6.5" fill="#292A35"/><ellipse cx="38" cy="82" rx="9" ry="5" fill="#FFB6C9" opacity="0.75"/><ellipse cx="112" cy="82" rx="9" ry="5" fill="#FFB6C9" opacity="0.75"/><path d="M70 76l5 5 5-5M63 85c4 5 10 5 12 0 2 5 8 5 12 0" fill="none" stroke="#292A35" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    key: 'crescent-moon',
    name: 'Dreamy Moon',
    kind: 'sticker',
    defaultWidth: 145,
    defaultHeight: 145,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M78 16A44 44 0 1 0 104 82 34 34 0 1 1 78 16z" fill="#FFE074" stroke="#292A35" stroke-width="4.5" stroke-linejoin="round"/><path d="M90 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFFFFF" stroke="#292A35" stroke-width="2.5"/><circle cx="48" cy="64" r="3.5" fill="#292A35"/><path d="M54 74c3 3 7 3 10 0" fill="none" stroke="#292A35" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'birthday-cake',
    name: 'Party Cake',
    kind: 'sticker',
    defaultWidth: 155,
    defaultHeight: 160,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 144"><rect x="24" y="66" width="92" height="58" rx="12" fill="#FFF2DB" stroke="#292A35" stroke-width="4.5"/><path d="M24 76c12 12 24 12 36 0 12 12 24 12 36 0 10 10 16 10 20 6V66H24z" fill="#FF8FAB" stroke="#292A35" stroke-width="4" stroke-linejoin="round"/><rect x="44" y="34" width="10" height="32" rx="4" fill="#79B9F2" stroke="#292A35" stroke-width="3.5"/><rect x="65" y="28" width="10" height="38" rx="4" fill="#FFD95C" stroke="#292A35" stroke-width="3.5"/><rect x="86" y="34" width="10" height="32" rx="4" fill="#8CD8B5" stroke="#292A35" stroke-width="3.5"/><path d="M49 20c5 6 5 12 0 14-5-2-5-8 0-14zM70 14c5 6 5 12 0 14-5-2-5-8 0-14zM91 20c5 6 5 12 0 14-5-2-5-8 0-14z" fill="#FFB45B" stroke="#292A35" stroke-width="2.5"/><rect x="16" y="122" width="108" height="10" rx="5" fill="#D5D8E4" stroke="#292A35" stroke-width="4"/></svg>`,
  },
  {
    key: 'pixel-gamepad',
    name: 'Retro Gamepad',
    kind: 'sticker',
    defaultWidth: 175,
    defaultHeight: 120,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 116"><path d="M46 28h78c20 0 34 16 34 38 0 18-10 30-22 30-10 0-16-8-22-16H56c-6 8-12 16-22 16-12 0-22-12-22-30 0-22 14-38 34-38z" fill="#C4C9FF" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><path d="M44 48v24M32 60h24" stroke="#292A35" stroke-width="7" stroke-linecap="round"/><circle cx="118" cy="54" r="6" fill="#FF6B8A" stroke="#292A35" stroke-width="3"/><circle cx="132" cy="64" r="6" fill="#FFD95C" stroke="#292A35" stroke-width="3"/><rect x="74" y="58" width="10" height="5" rx="2" fill="#292A35"/><rect x="88" y="58" width="10" height="5" rx="2" fill="#292A35"/></svg>`,
  },
];

export const ACCESSORY_ASSETS: DecorativeAsset[] = [
  {
    key: 'retro-shades',
    name: 'Pink Shades',
    kind: 'accessory',
    defaultWidth: 260,
    defaultHeight: 100,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 100"><path d="M16 32c0-10 10-16 36-16h44c14 0 22 8 24 20h20c2-12 10-20 24-20h44c26 0 36 6 36 16l-6 28c-4 16-18 24-40 24h-26c-20 0-32-12-36-30h-12c-4 18-16 30-36 30H62c-22 0-36-8-40-24z" fill="#FF6B8A" fill-opacity="0.82" stroke="#292A35" stroke-width="6" stroke-linejoin="round"/><path d="M40 34l18 24M172 34l18 24" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.65"/></svg>`,
  },
  {
    key: 'star-glasses',
    name: 'Star Glasses',
    kind: 'accessory',
    defaultWidth: 260,
    defaultHeight: 120,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120"><path d="M62 14l14 28 31 5-22 22 5 31-28-15-28 15 5-31-22-22 31-5z" fill="#FFD95C" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><path d="M198 14l14 28 31 5-22 22 5 31-28-15-28 15 5-31-22-22 31-5z" fill="#FFD95C" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><path d="M98 54h64" stroke="#292A35" stroke-width="8" stroke-linecap="round"/></svg>`,
  },
  {
    key: 'golden-crown',
    name: 'Studio Crown',
    kind: 'accessory',
    defaultWidth: 210,
    defaultHeight: 140,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130"><path d="M24 106L16 38l48 34 36-50 36 50 48-34-8 68z" fill="#FFD95C" stroke="#292A35" stroke-width="6" stroke-linejoin="round"/><circle cx="16" cy="34" r="9" fill="#FF6B8A" stroke="#292A35" stroke-width="4"/><circle cx="100" cy="20" r="10" fill="#79B9F2" stroke="#292A35" stroke-width="4"/><circle cx="184" cy="34" r="9" fill="#8CD8B5" stroke="#292A35" stroke-width="4"/><rect x="26" y="96" width="148" height="16" rx="8" fill="#FFB45B" stroke="#292A35" stroke-width="5"/></svg>`,
  },
  {
    key: 'party-hat',
    name: 'Party Hat',
    kind: 'accessory',
    defaultWidth: 160,
    defaultHeight: 210,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 210"><path d="M80 28L26 184c36 14 72 14 108 0z" fill="#79B9F2" stroke="#292A35" stroke-width="6" stroke-linejoin="round"/><path d="M46 126l68-14M36 158l88-18" stroke="#FFD95C" stroke-width="10" stroke-linecap="round"/><circle cx="80" cy="24" r="16" fill="#FF6B8A" stroke="#292A35" stroke-width="5"/></svg>`,
  },
  {
    key: 'bunny-ears',
    name: 'Bunny Ears',
    kind: 'accessory',
    defaultWidth: 220,
    defaultHeight: 180,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 180"><ellipse cx="72" cy="84" rx="28" ry="70" transform="rotate(-14 72 84)" fill="#FFFFFF" stroke="#292A35" stroke-width="6"/><ellipse cx="72" cy="86" rx="14" ry="48" transform="rotate(-14 72 86)" fill="#FFB6C9"/><ellipse cx="148" cy="84" rx="28" ry="70" transform="rotate(14 148 84)" fill="#FFFFFF" stroke="#292A35" stroke-width="6"/><ellipse cx="148" cy="86" rx="14" ry="48" transform="rotate(14 148 86)" fill="#FFB6C9"/></svg>`,
  },
  {
    key: 'ribbon-bow',
    name: 'Ribbon Bow',
    kind: 'accessory',
    defaultWidth: 200,
    defaultHeight: 120,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><path d="M98 60L32 22c-16 24-16 52 0 76z" fill="#FF6B8A" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><path d="M102 60l66-38c16 24 16 52 0 76z" fill="#FF6B8A" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="60" r="18" fill="#FFB45B" stroke="#292A35" stroke-width="5"/></svg>`,
  },
  {
    key: 'bubble-yay',
    name: 'YAY! Bubble',
    kind: 'accessory',
    defaultWidth: 210,
    defaultHeight: 140,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 140"><path d="M36 16h138c14 0 24 10 24 24v48c0 14-10 24-24 24H82l-30 20 8-20H36c-14 0-24-10-24-24V40c0-14 10-24 24-24z" fill="#FFD95C" stroke="#292A35" stroke-width="5" stroke-linejoin="round"/><text x="105" y="76" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="40" font-weight="700" fill="#292A35">YAY!</text></svg>`,
  },
  {
    key: 'bubble-besties',
    name: 'BESTIES Tag',
    kind: 'accessory',
    defaultWidth: 240,
    defaultHeight: 110,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110"><rect x="10" y="16" width="220" height="78" rx="39" fill="#8CD8B5" stroke="#292A35" stroke-width="5"/><text x="120" y="68" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="34" font-weight="700" fill="#292A35">BESTIES</text></svg>`,
  },
];

export const ALL_DECORATIVE_ASSETS = [...STICKER_ASSETS, ...ACCESSORY_ASSETS];

export function getDecorativeAssetByKey(key: string): DecorativeAsset | undefined {
  return ALL_DECORATIVE_ASSETS.find((item) => item.key === key);
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const TEXT_FONT_OPTIONS = [
  { label: 'Fredoka (Playful)', value: 'Fredoka' },
  { label: 'Nunito Sans (Clean)', value: 'Nunito Sans' },
  { label: 'Caveat (Handwritten)', value: 'Caveat' },
  { label: 'Playfair Display (Editorial)', value: 'Playfair Display' },
  { label: 'Space Mono (Date Stamp)', value: 'Space Mono' },
] as const;
