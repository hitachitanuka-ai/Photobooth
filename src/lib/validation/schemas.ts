import { z } from 'zod';

const idRegex = /^[a-zA-Z0-9_-]+$/;

export const photoCropSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  scale: z.number().min(0.5).max(4),
  rotation: z.number().min(-360).max(360),
});

export const photoFiltersSchema = z.object({
  preset: z.enum([
    'none',
    'warm-film',
    'vintage',
    'soft-pastel',
    'crisp-bw',
    'vivid-pop',
    'cool-breeze',
    'golden-hour',
  ]),
  brightness: z.number().min(-50).max(50),
  contrast: z.number().min(-50).max(50),
  saturation: z.number().min(-100).max(100),
  warmth: z.number().min(-50).max(50),
});

export const backgroundConfigSchema = z.object({
  type: z.enum(['solid', 'gradient', 'pattern', 'image']),
  color: z.string().min(4).max(32),
  gradientColors: z.tuple([z.string(), z.string()]).optional(),
  gradientAngle: z.number().min(0).max(360).optional(),
  patternId: z.string().max(64).optional(),
  patternColor: z.string().max(32).optional(),
  imageAssetId: z.string().max(128).optional(),
  imageUrl: z.string().max(500).optional(),
  opacity: z.number().min(0).max(1),
  blur: z.number().min(0).max(40),
});

export const frameStylingSchema = z.object({
  spacing: z.number().min(0).max(120),
  padding: z.number().min(0).max(200),
  borderRadius: z.number().min(0).max(120),
  borderWidth: z.number().min(0).max(30),
  borderColor: z.string().min(4).max(32),
  overlayThemeId: z.string().max(64).optional(),
  hideBrandMark: z.boolean().optional(),
});

export const templateSlotSchema = z.object({
  id: z.string().min(1).max(64),
  index: z.number().int().min(0).max(7),
  x: z.number().min(0),
  y: z.number().min(0),
  width: z.number().positive(),
  height: z.number().positive(),
  fit: z.enum(['cover', 'contain']),
  rotation: z.number().optional(),
  borderRadius: z.number().min(0).optional(),
});

export const templateDefinitionSchema = z.object({
  id: z.string().min(1).max(80).regex(idRegex),
  name: z.string().min(1).max(80),
  category: z.enum([
    'vertical-strip',
    'horizontal-strip',
    'square-grid',
    'portrait-collage',
    'landscape-collage',
    'asymmetrical-collage',
  ]),
  frameCount: z.union([
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
  ]),
  canvas: z.object({
    width: z.number().min(200).max(6000),
    height: z.number().min(200).max(6000),
    orientation: z.enum(['portrait', 'landscape', 'square']),
  }),
  slots: z.array(templateSlotSchema).min(2).max(8),
  defaultBackground: backgroundConfigSchema,
  styling: frameStylingSchema,
  version: z.number().int().min(1),
});

export const projectPhotoSchema = z.object({
  id: z.string().min(1).max(128),
  slotId: z.string().min(1).max(64),
  assetId: z.string().min(1).max(128),
  crop: photoCropSchema,
  filters: photoFiltersSchema,
  opacity: z.number().min(0).max(1),
});

const baseElementSchema = z.object({
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(80),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().finite(),
  scaleX: z.number().finite(),
  scaleY: z.number().finite(),
  opacity: z.number().min(0).max(1),
  visible: z.boolean(),
  locked: z.boolean(),
  zIndex: z.number().int(),
});

export const canvasElementSchema = z.discriminatedUnion('kind', [
  baseElementSchema.extend({
    kind: z.literal('sticker'),
    assetKey: z.string().min(1).max(80),
    color: z.string().max(32).optional(),
  }),
  baseElementSchema.extend({
    kind: z.literal('accessory'),
    assetKey: z.string().min(1).max(80),
    color: z.string().max(32).optional(),
  }),
  baseElementSchema.extend({
    kind: z.literal('shape'),
    shapeType: z.enum(['rect', 'circle', 'pill', 'star', 'heart']),
    fill: z.string().max(32),
    stroke: z.string().max(32),
    strokeWidth: z.number().min(0).max(40),
    cornerRadius: z.number().min(0).max(200).optional(),
  }),
  baseElementSchema.extend({
    kind: z.literal('text'),
    text: z.string().max(300),
    fontFamily: z.string().min(1).max(80),
    fontSize: z.number().min(10).max(300),
    fontWeight: z.enum(['400', '600', '700']),
    color: z.string().max(32),
    align: z.enum(['left', 'center', 'right']),
    letterSpacing: z.number().min(-10).max(40),
    lineHeight: z.number().min(0.8).max(3),
    shadowColor: z.string().max(32),
    shadowBlur: z.number().min(0).max(40),
    strokeColor: z.string().max(32),
    strokeWidth: z.number().min(0).max(20),
  }),
]);

export const projectDocumentSchema = z.object({
  schemaVersion: z.number().int().min(1).max(10),
  id: z.string().min(1).max(128).regex(idRegex),
  ownerId: z.string().max(128).optional(),
  name: z.string().min(1).max(120),
  templateId: z.string().min(1).max(80),
  frameCount: z.union([
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
  ]),
  canvas: z.object({
    width: z.number().min(200).max(6000),
    height: z.number().min(200).max(6000),
    orientation: z.enum(['portrait', 'landscape', 'square']),
  }),
  background: backgroundConfigSchema,
  frameStyle: frameStylingSchema,
  photos: z.array(projectPhotoSchema).max(8),
  elements: z.array(canvasElementSchema).max(100),
  version: z.number().int().min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_FILE_SIZE = 15 * 1024 * 1024; // 15 MB per blueprint Section 16

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return {
      valid: false,
      error: `"${file.name}" is not supported. Please upload JPG, PNG, or WebP images.`,
    };
  }
  if (file.size > MAX_IMAGE_FILE_SIZE) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 15 MB limit.`,
    };
  }
  return { valid: true };
}
