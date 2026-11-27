import { useEffect, useState } from 'react';
import { Check, AlertCircle, X } from 'lucide-react';
import { assetUrlManager } from '../../services/indexeddb/db';
import type { ProjectPhoto, TemplateDefinition } from '../../types/project';

interface TemplateSwitchModalProps {
  targetTemplate: TemplateDefinition;
  photos: ProjectPhoto[];
  onConfirm: (keepPhotoIds: string[]) => void;
  onCancel: () => void;
}

export function TemplateSwitchModal({
  targetTemplate,
  photos,
  onConfirm,
  onCancel,
}: TemplateSwitchModalProps) {
  const limit = targetTemplate.frameCount;
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    photos.slice(0, limit).map((p) => p.id)
  );
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    void Promise.all(
      photos.map(async (p) => {
        const url = await assetUrlManager.getUrl(p.assetId, true);
        return [p.id, url] as const;
      })
    ).then((pairs) => {
      if (!active) return;
      const map: Record<string, string> = {};
      for (const [id, url] of pairs) {
        if (url) map[id] = url;
      }
      setThumbs(map);
    });
    return () => {
      active = false;
    };
  }, [photos]);

  const togglePhoto = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= limit) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="switch-template-title"
      className="fixed inset-0 z-50 bg-[#292A35]/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#292A35]/10 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FFB45B]/20 text-[#B8680B] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="switch-template-title" className="text-lg font-bold text-[#292A35]">
                Choose {limit} photos to keep
              </h3>
              <p className="text-sm text-[#5F6274]">
                “{targetTemplate.name}” has {limit} slots, and you currently have {photos.length} photos.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onCancel}
            className="p-2 rounded-xl text-[#5F6274] hover:bg-[#292A35]/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 my-5 max-h-64 overflow-y-auto studio-scroll pr-1">
          {photos.map((photo, idx) => {
            const isSelected = selectedIds.includes(photo.id);
            const orderNum = selectedIds.indexOf(photo.id) + 1;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => togglePhoto(photo.id)}
                className={`relative aspect-[3/4] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#FF6B8A] ring-2 ring-[#FF6B8A]/25'
                    : 'border-transparent opacity-60 hover:opacity-90'
                }`}
              >
                {thumbs[photo.id] ? (
                  <img
                    src={thumbs[photo.id]}
                    alt={`Photo ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#FFF2DB] flex items-center justify-center text-xs text-[#5F6274]">
                    Photo {idx + 1}
                  </div>
                )}
                <div
                  className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isSelected
                      ? 'bg-[#FF6B8A] text-white'
                      : 'bg-white/85 text-[#292A35]'
                  }`}
                >
                  {isSelected ? orderNum : <Check className="w-3.5 h-3.5 opacity-30" />}
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[#5F6274] mb-5">
          Selected <strong className="text-[#292A35] tabular-nums">{selectedIds.length}</strong> of{' '}
          <strong className="text-[#292A35] tabular-nums">{limit}</strong> slots. Your original photos remain in local storage until you delete the project.
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#5F6274] hover:bg-[#292A35]/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => onConfirm(selectedIds)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#FF6B8A] text-white hover:bg-[#E85272] disabled:opacity-40 transition-colors cursor-pointer"
          >
            Switch Template
          </button>
        </div>
      </div>
    </div>
  );
}
