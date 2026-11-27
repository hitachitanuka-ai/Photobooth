import { CloudAlert, Copy, DownloadCloud, UploadCloud } from 'lucide-react';
import { useProjectStore } from '../../stores/useProjectStore';

export function ConflictModal() {
  const {
    project,
    conflictCloudProject,
    resolveConflictKeepCloud,
    resolveConflictKeepLocalCopy,
    resolveConflictOverwriteCloud,
  } = useProjectStore();

  if (!conflictCloudProject || !project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="conflict-title"
      className="fixed inset-0 z-50 bg-[#292A35]/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#292A35]/10 shadow-xl">
        <div className="w-11 h-11 rounded-2xl bg-[#FFB45B]/20 text-[#B8680B] flex items-center justify-center mb-4">
          <CloudAlert className="w-6 h-6" />
        </div>
        <h3 id="conflict-title" className="text-lg font-bold text-[#292A35] mb-1.5">
          Cloud version is newer
        </h3>
        <p className="text-sm text-[#5F6274] leading-relaxed mb-5">
          This project was updated in the cloud (v{conflictCloudProject.version}) since your last sync. Choose how to resolve without losing work:
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => void resolveConflictKeepLocalCopy()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-[#292A35]/12 hover:border-[#FF6B8A] hover:bg-[#FFF9F0] text-left transition-colors cursor-pointer"
          >
            <Copy className="w-5 h-5 text-[#FF6B8A] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#292A35]">Keep local as a copy</div>
              <div className="text-xs text-[#5F6274]">Save your edits as a new project and preserve cloud version</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => void resolveConflictKeepCloud()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-[#292A35]/12 hover:border-[#79B9F2] hover:bg-[#F5FAFF] text-left transition-colors cursor-pointer"
          >
            <DownloadCloud className="w-5 h-5 text-[#3B82C4] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#292A35]">Use cloud version</div>
              <div className="text-xs text-[#5F6274]">Load cloud v{conflictCloudProject.version} into the editor</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => void resolveConflictOverwriteCloud()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-[#292A35]/12 hover:border-[#292A35]/30 text-left transition-colors cursor-pointer"
          >
            <UploadCloud className="w-5 h-5 text-[#5F6274] shrink-0" />
            <div>
              <div className="text-sm font-bold text-[#292A35]">Overwrite cloud with local</div>
              <div className="text-xs text-[#5F6274]">Push your current browser edits to cloud</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
