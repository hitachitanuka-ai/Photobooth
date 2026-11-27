import { ArrowRight } from 'lucide-react';
import { SOCIAL_LINKS, SocialFollowLinks } from '../../components/social/SocialFollowLinks';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import { DEFAULT_TEMPLATE_ID } from '../../lib/templates/catalog';

const FAQ_ITEMS = [
  {
    q: 'Why is my camera unavailable or blocked?',
    a: 'If your browser blocks camera access or no webcam is attached, RayaStudio automatically lets you switch to Upload Photos. You can drag and drop up to 8 JPG, PNG, or WebP files (up to 15 MB each) or load sample studio portraits to explore the editor.',
  },
  {
    q: 'What happens if I switch from a 6-slot template to a 3-slot template?',
    a: 'Your photos are never silently discarded. When moving to a template with fewer slots, a confirmation dialog lets you select exactly which photos to keep and in what order.',
  },
  {
    q: 'Are filters and crops permanent?',
    a: 'No. Editing is non-destructive — your original captured or uploaded photo blob remains untouched while crop, zoom, rotation, and color filters are saved as editable parameters.',
  },
  {
    q: 'What is the difference between GIF Sequence and GIF Boomerang?',
    a: 'GIF Sequence loops your photos in order (1 → 2 → 3 → 4 → repeat). GIF Boomerang plays forward then smoothly reverses without duplicating endpoints (1 → 2 → 3 → 4 → 3 → 2 → repeat). For crispest print quality, export PNG or JPG up to 3000 px.',
  },
  {
    q: 'Do I need an account to download?',
    a: 'No. Guest access works immediately and all PNG, JPG, and GIF downloads are 100% free with zero watermarks. Connect a Google account in Settings only if you want your projects synced across devices.',
  },
];

export function HelpPage() {
  const { navigate } = useAppStore();
  const { createProject } = useProjectStore();

  const handleStart = async () => {
    const proj = await createProject(DEFAULT_TEMPLATE_ID, 'My Photobooth');
    navigate({ name: 'capture', projectId: proj.id });
  };

  return (
    <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#292A35] mb-1.5">
          Help Center
        </h1>
        <p className="text-sm sm:text-base text-[#5F6274]">
          Quick answers for capturing photos, editing layers, switching templates, and exporting.
        </p>
      </div>

      <div className="space-y-4">
        {FAQ_ITEMS.map((item, idx) => (
          <section
            key={item.q}
            className="bg-white rounded-3xl border border-[#292A35]/10 p-6"
          >
            <h2 className="font-display text-lg font-bold text-[#292A35] mb-2">
              {String(idx + 1).padStart(2, '0')}. {item.q}
            </h2>
            <p className="text-sm text-[#5F6274] leading-relaxed">{item.a}</p>
          </section>
        ))}
      </div>

      <section className="bg-white rounded-3xl border border-[#292A35]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-[#D63B5C] mb-1">
            Official Socials · {SOCIAL_LINKS.handle}
          </p>
          <h2 className="font-display text-lg font-bold text-[#292A35]">
            Follow us on Instagram &amp; TikTok
          </h2>
          <p className="text-xs text-[#5F6274] mt-0.5">
            Tag {SOCIAL_LINKS.handle} when you share your RayaStudio strips and catch new template drops.
          </p>
        </div>
        <SocialFollowLinks variant="buttons" />
      </section>

      <div className="bg-[#FFF2DB] rounded-3xl border border-[#FFB45B]/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#292A35]">Ready to create?</h3>
          <p className="text-xs text-[#5F6274] mt-0.5">
            Jump right into Capture Studio or browse all 22 customizable layouts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate({ name: 'templates' })}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#292A35]/12 text-[#292A35] text-sm font-semibold hover:border-[#FF6B8A] hover:text-[#D63B5C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse Templates
          </button>
          <button
            type="button"
            onClick={() => void handleStart()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Creating
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
