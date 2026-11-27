export type Orientation = 'portrait' | 'landscape' | 'square';

export type FrameCount = 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type TemplateCategory =
  | 'vertical-strip'
  | 'horizontal-strip'
  | 'square-grid'
  | 'portrait-collage'
  | 'landscape-collage'
  | 'asymmetrical-collage';

export interface TemplateSlot {
  id: string;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fit: 'cover' | 'contain';
  rotation?: number;
  borderRadius?: number;
}

export interface FrameStyling {
  spacing: number;
  padding: number;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  overlayThemeId?: string;
  hideBrandMark?: boolean;
}

export type BackgroundType = 'solid' | 'gradient' | 'pattern' | 'image';

export interface BackgroundConfig {
  type: BackgroundType;
  color: string;
  gradientColors?: [string, string];
  gradientAngle?: number;
  patternId?: string;
  patternColor?: string;
  imageAssetId?: string;
  imageUrl?: string;
  opacity: number;
  blur: number;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: TemplateCategory;
  frameCount: FrameCount;
  canvas: {
    width: number;
    height: number;
    orientation: Orientation;
  };
  slots: TemplateSlot[];
  defaultBackground: BackgroundConfig;
  styling: FrameStyling;
  version: number;
}

export interface PhotoCrop {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export type FilterPresetId =
  | 'none'
  | 'warm-film'
  | 'vintage'
  | 'soft-pastel'
  | 'crisp-bw'
  | 'vivid-pop'
  | 'cool-breeze'
  | 'golden-hour';

export interface PhotoFilters {
  preset: FilterPresetId;
  brightness: number; // -50 to 50
  contrast: number; // -50 to 50
  saturation: number; // -100 to 100
  warmth: number; // -50 to 50
}

export interface ProjectPhoto {
  id: string;
  slotId: string;
  assetId: string;
  crop: PhotoCrop;
  filters: PhotoFilters;
  opacity: number; // 0 to 1
}

export type ElementKind = 'sticker' | 'accessory' | 'text' | 'shape';

export interface BaseCanvasElement {
  id: string;
  kind: ElementKind;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
}

export interface StickerCanvasElement extends BaseCanvasElement {
  kind: 'sticker' | 'accessory';
  assetKey: string;
  color?: string;
}

export interface ShapeCanvasElement extends BaseCanvasElement {
  kind: 'shape';
  shapeType: 'rect' | 'circle' | 'pill' | 'star' | 'heart';
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius?: number;
}

export interface TextCanvasElement extends BaseCanvasElement {
  kind: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: '400' | '600' | '700';
  color: string;
  align: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  shadowColor: string;
  shadowBlur: number;
  strokeColor: string;
  strokeWidth: number;
}

export type CanvasElement =
  | StickerCanvasElement
  | ShapeCanvasElement
  | TextCanvasElement;

export interface ProjectDocument {
  schemaVersion: number;
  id: string;
  ownerId?: string;
  name: string;
  templateId: string;
  frameCount: FrameCount;
  canvas: {
    width: number;
    height: number;
    orientation: Orientation;
  };
  background: BackgroundConfig;
  frameStyle: FrameStyling;
  photos: ProjectPhoto[];
  elements: CanvasElement[];
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type ExportFormat = 'png' | 'jpg' | 'gif-sequence' | 'gif-boomerang';

export type ResolutionPreset = 'standard' | 'high' | 'ultra' | 'custom';

export interface ExportOptions {
  format: ExportFormat;
  resolutionPreset: ResolutionPreset;
  customWidth?: number;
  customHeight?: number;
  jpgQuality: number; // 0.6 to 1
  transparentBackground: boolean;
  gifFrameDurationMs: number; // 100 to 1200
  boomerangDurationMs?: number; // 2000 to 3000 (2-3s per boomerang cycle)
  gifLoop: boolean;
  gifWidth: number; // 360 to 720
}

export type SyncStatus = 'local-only' | 'saving' | 'synced' | 'offline' | 'conflict' | 'error';

export type AppRoute =
  | { name: 'landing' }
  | { name: 'templates' }
  | { name: 'choose-grid'; projectId?: string }
  | { name: 'choose-frame'; frameCount: FrameCount; projectId?: string }
  | { name: 'capture'; projectId?: string; slotIndex?: number }
  | { name: 'review'; projectId: string }
  | { name: 'editor'; projectId: string }
  | { name: 'preview'; projectId: string }
  | { name: 'export'; projectId: string }
  | { name: 'projects' }
  | { name: 'settings' }
  | { name: 'help' };

export interface UserIdentity {
  mode: 'guest' | 'connected';
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}
