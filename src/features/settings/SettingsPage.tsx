import { useState } from 'react';
import { Cloud, LogOut, ShieldCheck, Trash2, User } from 'lucide-react';
import { clearAllLocalData } from '../../services/indexeddb/db';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';

export function SettingsPage() {
  const { identity, connectGoogleAccount, disconnectAccount, notify } = useAppStore();
  const { loadProjectsList } = useProjectStore();
  const [confirmClear, setConfirmClear] = useState(false);

  const handleClearLocal = async () => {
    await clearAllLocalData();
    await loadProjectsList();
    setConfirmClear(false);
    notify('Cleared all local drafts and cached photos from this browser.', 'info');
  };

  return (
    <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#292A35] mb-1">
          Settings & Privacy
        </h1>
        <p className="text-sm text-[#5F6274]">
          Manage your studio identity, cross-device cloud sync, and private local storage.
        </p>
      </div>

      {/* Account & Cloud Sync */}
      <section className="bg-white rounded-3xl border border-[#292A35]/10 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF2DB] text-[#D63B5C] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#292A35] truncate">
                {identity?.mode === 'connected' ? identity.displayName : 'Guest Session'}
              </h2>
              <p className="text-xs text-[#5F6274]">
                {identity?.mode === 'connected'
                  ? `${identity.email} · Connected account (Cloud sync active)`
                  : 'Local guest session · Projects remain on this device unless you link Google'}
              </p>
            </div>
          </div>

          {identity?.mode === 'connected' ? (
            <button
              type="button"
              onClick={() => void disconnectAccount()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#292A35]/15 text-xs font-semibold text-[#292A35] hover:bg-[#FFF9F0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void connectGoogleAccount()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF6B8A] text-white text-xs font-semibold hover:bg-[#E85272] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              Connect Google Account
            </button>
          )}
        </div>

        <p className="text-xs text-[#5F6274] leading-relaxed bg-[#FFF9F0] p-4 rounded-2xl">
          <strong>Cross-device note:</strong> An anonymous guest session is stored strictly in this browser and does not transfer automatically to another device. Link a Google account to synchronize your project designs securely across sessions and devices.
        </p>
      </section>

      {/* Privacy Principles */}
      <section className="bg-white rounded-3xl border border-[#292A35]/10 p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#207751]" />
          <h2 className="font-display text-lg font-bold text-[#292A35]">Privacy by Design</h2>
        </div>
        <ul className="space-y-2 text-sm text-[#5F6274] list-disc pl-5">
          <li>Your original captured and uploaded photos stay private in your browser’s IndexedDB storage.</li>
          <li>Cloud-synced project documents are strictly isolated to your authenticated user ID — a project ID alone never grants access.</li>
          <li>Image rendering and PNG/JPG/GIF exports run directly inside your browser without sending photos to third-party processors.</li>
        </ul>
      </section>

      {/* Local Data Control */}
      <section className="bg-white rounded-3xl border border-[#292A35]/10 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#292A35]">Local Browser Cache</h2>
            <p className="text-xs text-[#5F6274] mt-0.5">
              Remove all locally stored projects and original photo blobs from IndexedDB on this device.
            </p>
          </div>
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#D63B5C]/30 text-xs font-semibold text-[#D63B5C] hover:bg-[#D63B5C]/8 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Local Cache
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-[#5F6274] hover:bg-[#292A35]/6 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleClearLocal()}
                className="px-4 py-2 rounded-xl bg-[#D63B5C] text-white text-xs font-semibold hover:bg-[#B82D4B] cursor-pointer"
              >
                Confirm Clear
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
