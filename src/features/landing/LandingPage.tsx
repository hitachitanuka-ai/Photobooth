import { ArrowRight, Camera, Layers, Download, Sparkles } from 'lucide-react';
import { HERO_COLLAGE_IMAGE, SAMPLE_STUDIO_PHOTOS } from '../../constants/assets';
import { DEFAULT_TEMPLATE_ID, TEMPLATE_CATALOG, TEMPLATE_CATEGORY_LABELS } from '../../lib/templates/catalog';
import { TemplatePreviewThumb } from '../../components/templates/TemplatePreviewThumb';
import { SOCIAL_LINKS, SocialFollowLinks } from '../../components/social/SocialFollowLinks';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import { saveAssetFromUrl } from '../../services/indexeddb/db';

const FEATURED_TEMPLATE_IDS = [
  'playful-classic-04',
  'duo-horizontal-postcard',
  'trio-hero-collage',
  'quad-square-grid',
  'six-portrait-grid',
  'eight-double-strip',
];

export function LandingPage() {
  const { navigate, notify } = useAppStore();
  const { createProject, assignPhotoToSlot } = useProjectStore();

  // Use the 3 crisp single-portrait sample images for clean card previews
  const previewSampleUrls = SAMPLE_STUDIO_PHOTOS.slice(0, 3).map((s) => s.url);
  const repeatedPreviewSamples = [
    ...previewSampleUrls,
    ...previewSampleUrls,
    ...previewSampleUrls,
  ];

  const handleStartNew = async (templateId = DEFAULT_TEMPLATE_ID) => {
    const project = await createProject(templateId, 'My Photobooth');
    navigate({ name: 'capture', projectId: project.id });
  };

  const handleTryDemoInEditor = async () => {
    const project = await createProject('playful-classic-04', 'Studio Demo Strip');
    const tpl = TEMPLATE_CATALOG.find((t) => t.id === 'playful-classic-04')!;
    try {
      for (let i = 0; i < 4; i++) {
        const stored = await saveAssetFromUrl(project.id, SAMPLE_STUDIO_PHOTOS[i].url);
        assignPhotoToSlot(tpl.slots[i].id, stored.id);
      }
      notify('Loaded 4 studio sample photos into your editor!', 'success');
      navigate({ name: 'editor', projectId: project.id });
    } catch {
      navigate({ name: 'capture', projectId: project.id });
    }
  };

  const featuredTemplates = FEATURED_TEMPLATE_IDS.map((id) =>
    TEMPLATE_CATALOG.find((t) => t.id === id)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      {/* Split-Screen Editorial Hero */}
      <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 pt-10 pb-14 lg:pt-14 lg:pb-18">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#D63B5C] mb-3">
              Free online photobooth · No sign-up required · Zero watermarks
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[#292A35] leading-[1.08] [text-wrap:balance] mb-5">
              Snap, decorate, and print-ready your photo strips in minutes.
            </h1>
            <p className="text-base sm:text-lg text-[#5F6274] leading-relaxed max-w-xl mb-8">
              Capture photos sequentially with your camera or upload favorites from your gallery. Arrange 2 to 8 slots, add stickers, filters, and typography, then export crisp PNG, JPG, or looping GIF boomerangs for free.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate({ name: 'choose-grid' })}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#FF6B8A] text-white font-semibold text-base hover:bg-[#E85272] shadow-sm active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-5 h-5" />
                Start Creating
              </button>
              <button
                type="button"
                onClick={() => void handleTryDemoInEditor()}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border border-[#292A35]/14 text-[#292A35] font-semibold text-base hover:border-[#FF6B8A] hover:text-[#D63B5C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try Editor with Samples
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] rounded-3xl overflow-hidden border border-[#292A35]/10 bg-[#FFF2DB] shadow-xs">
              <img
                src={HERO_COLLAGE_IMAGE}
                alt="Printed glossy photobooth strips, pastel frames, star stickers, and retro sunglasses arranged on a bright studio desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Highlights Strip */}
        <div className="mt-12 pt-10 border-t border-[#292A35]/8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          <div>
            <div className="w-10 h-10 rounded-2xl bg-[#FF6B8A]/14 text-[#D63B5C] flex items-center justify-center mb-3">
              <Camera className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#292A35] mb-1">
              01. Sequential Capture
            </h2>
            <p className="text-sm text-[#5F6274] leading-relaxed">
              Countdown timers (3s, 5s, 10s), per-slot retake, or batch upload up to 8 images.
            </p>
          </div>
          <div>
            <div className="w-10 h-10 rounded-2xl bg-[#FFB45B]/20 text-[#B8680B] flex items-center justify-center mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#292A35] mb-1">
              02. 22 Templates (2–8 Slots)
            </h2>
            <p className="text-sm text-[#5F6274] leading-relaxed">
              Strips, grids, and editorial collages with safe switching that never silently drops photos.
            </p>
          </div>
          <div>
            <div className="w-10 h-10 rounded-2xl bg-[#A998F5]/20 text-[#5B45C7] flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#292A35] mb-1">
              03. Non-Destructive Editor
            </h2>
            <p className="text-sm text-[#5F6274] leading-relaxed">
              Per-photo filters, crop, patterns, stickers, accessories, text styling, layers, and undo/redo.
            </p>
          </div>
          <div>
            <div className="w-10 h-10 rounded-2xl bg-[#8CD8B5]/25 text-[#207751] flex items-center justify-center mb-3">
              <Download className="w-5 h-5" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#292A35] mb-1">
              04. Free PNG, JPG & GIF
            </h2>
            <p className="text-sm text-[#5F6274] leading-relaxed">
              Export up to 3000px static prints or Sequence and Boomerang GIFs with zero watermarks.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Template Gallery Preview */}
      <section className="bg-white border-y border-[#292A35]/8 py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#292A35] mb-1.5">
                Start with a ready-made layout
              </h2>
              <p className="text-sm sm:text-base text-[#5F6274]">
                Every layout from 2 to 8 frames is fully customizable in the creative editor.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'templates' })}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D63B5C] hover:text-[#292A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View all {TEMPLATE_CATALOG.length} templates
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => void handleStartNew(tpl.id)}
                className="group text-left bg-[#FFF9F0] hover:bg-[#FFF2DB] border border-[#292A35]/10 hover:border-[#FF6B8A]/50 rounded-3xl p-5 transition-all flex flex-col justify-between cursor-pointer"
              >
                <div className="h-[196px] flex items-center justify-center overflow-hidden rounded-2xl bg-white/60 border border-[#292A35]/6 mb-4">
                  <div className="transition-transform duration-200 group-hover:scale-[1.03]">
                    <TemplatePreviewThumb
                      template={tpl}
                      maxWidth={192}
                      maxHeight={168}
                      sampleImages={repeatedPreviewSamples}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display font-bold text-base text-[#292A35] truncate group-hover:text-[#D63B5C] transition-colors">
                      {tpl.name}
                    </div>
                    <div className="text-xs text-[#5F6274] mt-0.5 tabular-nums">
                      {tpl.frameCount} slots · {TEMPLATE_CATEGORY_LABELS[tpl.category]}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5F6274] group-hover:text-[#D63B5C] group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Community & Social Follow Banner */}
      <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 pt-12 pb-4">
        <div className="bg-[#FFF2DB] border border-[#FFB45B]/30 rounded-3xl px-6 py-7 sm:px-9 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-xs font-bold text-[#D63B5C] mb-1">
              Follow {SOCIAL_LINKS.handle}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#292A35]">
              Share your RayaStudio shots &amp; catch new frame drops!
            </h2>
            <p className="text-sm text-[#5F6274] mt-1 max-w-xl">
              Follow our official Instagram and TikTok for fresh photobooth frame releases, styling ideas, and community highlights.
            </p>
          </div>
          <SocialFollowLinks variant="buttons" />
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="mt-auto bg-[#FFF9F0] py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-5 text-sm text-[#5F6274]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-[#292A35]">RayaStudio</span>
            <span className="text-xs text-[#5F6274]/80">by {SOCIAL_LINKS.handle}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button type="button" onClick={() => navigate({ name: 'templates' })} className="hover:text-[#292A35] cursor-pointer">
              Templates
            </button>
            <button type="button" onClick={() => navigate({ name: 'projects' })} className="hover:text-[#292A35] cursor-pointer">
              My Projects
            </button>
            <button type="button" onClick={() => navigate({ name: 'settings' })} className="hover:text-[#292A35] cursor-pointer">
              Privacy & Sync
            </button>
            <button type="button" onClick={() => navigate({ name: 'help' })} className="hover:text-[#292A35] cursor-pointer">
              Help Center
            </button>
          </div>
          <SocialFollowLinks variant="inline" />
        </div>
      </footer>
    </div>
  );
}
