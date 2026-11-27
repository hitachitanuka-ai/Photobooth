import type { ProjectDocument, ProjectPhoto, TemplateDefinition } from '../../types/project';

export interface TemplateSwitchAnalysis {
  requiresConfirmation: boolean;
  overflowCount: number;
  currentPhotoCount: number;
  targetSlotCount: number;
}

/**
 * Evaluates whether switching to targetTemplate would exceed the target slot count
 * so the app NEVER silently discards photos (Blueprint Section 10.3 & Rule 6).
 */
export function analyzeTemplateSwitch(
  project: ProjectDocument,
  targetTemplate: TemplateDefinition
): TemplateSwitchAnalysis {
  const currentPhotoCount = project.photos.length;
  const targetSlotCount = targetTemplate.frameCount;
  const overflowCount = Math.max(0, currentPhotoCount - targetSlotCount);

  return {
    requiresConfirmation: overflowCount > 0,
    overflowCount,
    currentPhotoCount,
    targetSlotCount,
  };
}

/**
 * Remaps selected/existing photos into targetTemplate slots without altering
 * original asset references or non-destructive filter settings, and scales
 * existing decorations proportionally to fit the new canvas bounds.
 */
export function applyTemplateToProject(
  project: ProjectDocument,
  targetTemplate: TemplateDefinition,
  keepPhotoIds?: string[],
  applyDefaultBackground = false
): ProjectDocument {
  const keptPhotos: ProjectPhoto[] = keepPhotoIds
    ? keepPhotoIds
        .map((id) => project.photos.find((p) => p.id === id))
        .filter((p): p is ProjectPhoto => Boolean(p))
    : project.photos.slice(0, targetTemplate.frameCount);

  const remappedPhotos: ProjectPhoto[] = keptPhotos
    .slice(0, targetTemplate.frameCount)
    .map((photo, idx) => ({
      ...photo,
      slotId: targetTemplate.slots[idx].id,
      crop: {
        ...photo.crop,
        x: 0,
        y: 0,
      },
    }));

  const scaleXRatio = targetTemplate.canvas.width / project.canvas.width;
  const scaleYRatio = targetTemplate.canvas.height / project.canvas.height;
  const uniformScale = Math.min(scaleXRatio, scaleYRatio);

  const remappedElements = project.elements.map((el) => ({
    ...el,
    x: Math.round(el.x * scaleXRatio),
    y: Math.round(el.y * scaleYRatio),
    width: Math.max(24, Math.round(el.width * uniformScale)),
    height: Math.max(24, Math.round(el.height * uniformScale)),
  }));

  return {
    ...project,
    templateId: targetTemplate.id,
    frameCount: targetTemplate.frameCount,
    canvas: { ...targetTemplate.canvas },
    frameStyle: {
      ...targetTemplate.styling,
      ...(project.frameStyle.overlayThemeId
        ? {
            overlayThemeId: project.frameStyle.overlayThemeId,
            hideBrandMark: project.frameStyle.hideBrandMark,
            borderColor: project.frameStyle.borderColor,
            borderWidth: project.frameStyle.borderWidth,
            borderRadius: project.frameStyle.borderRadius,
          }
        : {}),
    },
    background: applyDefaultBackground ? { ...targetTemplate.defaultBackground } : project.background,
    photos: remappedPhotos,
    elements: remappedElements,
    updatedAt: new Date().toISOString(),
  };
}
