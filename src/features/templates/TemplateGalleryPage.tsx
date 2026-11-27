import { useMemo, useState } from 'react';
import { ArrowRight, Image as ImageIcon, Search, Sparkles, LayoutGrid, X } from 'lucide-react';
import {
  DEFAULT_TEMPLATE_ID,
  filterTemplates,
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORY_LABELS,
} from '../../lib/templates/catalog';
import {
  FRAME_THEME_CATEGORY_LABELS,
  FRAME_THEMES,
  getFrameThemePreviewDataUrl,
  type FrameThemeCategory,
} from '../../lib/frames/frameThemes';
import { SAMPLE_STUDIO_PHOTOS } from '../../constants/assets';
import { TemplatePreviewThumb } from '../../components/templates/TemplatePreviewThumb';
import { useAppStore } from '../../stores/useAppStore';
import { useProjectStore } from '../../stores/useProjectStore';
import type { FrameCount, TemplateCategory } from '../../types/project';

const SLOT_OPTIONS: Array<FrameCount | 'all'> = ['all', 2, 3, 4, 5, 6, 7, 8];
const CATEGORY_OPTIONS: Array<TemplateCategory | 'all'> = [
  'all',
  'vertical-strip',
  'horizontal-strip',
  'square-grid',
  'portrait-collage',
  'landscape-collage',
  'asymmetrical-collage',
];
const THEME_CATEGORY_OPTIONS: Array<FrameThemeCategory | 'all'> = [
  'all',
  'typography',
  'minimal',
  'retro',
  'party',
  'cute',
];

export function TemplateGalleryPage() {
  const { navigate } = useAppStore();
  const { createProject } = useProjectStore();
  const [galleryTab, setGalleryTab] = useState<'themes' | 'layouts'>('themes');

  // Slot Layouts filters
  const [slotFilter, setSlotFilter] = useState<FrameCount | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<TemplateCategory | 'all'>('all');
  const [showSamples, setShowSamples] = useState(true);

  // Frame Themes filters
  const [themeCategory, setThemeCategory] = useState<FrameThemeCategory | 'all'>('all');
  const [brandFilter, setBrandFilter] = useState<'all' | 'branded' | 'brandless'>('all');

  const [query, setQuery] = useState('');

  const previewSampleUrls = useMemo(() => {
    const clean = SAMPLE_STUDIO_PHOTOS.slice(0, 3).map((s) => s.url);
    return [...clean, ...clean, ...clean];
  }, []);

  const filteredLayouts = useMemo(
    () =>
      filterTemplates({
        frameCount: slotFilter,
        category: categoryFilter,
        query,
      }),
    [slotFilter, categoryFilter, query]
  );

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FRAME_THEMES.filter((t) => {
      if (themeCategory !== 'all' && t.category !== themeCategory) return false;
      if (brandFilter === 'branded' && !t.hasBrandText) return false;
      if (brandFilter === 'brandless' && t.hasBrandText) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.tagline.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [themeCategory, brandFilter, query]);

  const hasActiveLayoutFilter =
    slotFilter !== 'all' || categoryFilter !== 'all' || query.trim() !== '';
  const hasActiveThemeFilter =
    themeCategory !== 'all' || brandFilter !== 'all' || query.trim() !== '';

  const handleUseLayout = async (templateId: string, name: string) => {
    const proj = await createProject(templateId, name);
    navigate({ name: 'capture', projectId: proj.id });
  };

  const PREFERRED_LAYOUT_BY_THEME: Record<string, string> = {
    'receipt-happiness': 'duo-vertical-strip',
    'colorblock-hangtag': 'trio-film-strip',
    'boarding-green': 'trio-film-strip',
    'boarding-maroon': 'quad-portrait-card',
    'kawaii-pop-arcade': 'trio-hero-collage',
    'photodump-zine': 'quad-portrait-card',
    'vintage-news-music': 'quad-portrait-card',
    'kpop-street-noir': 'duo-vertical-strip',
  };

  const handleUseTheme = async (themeId: string, name: string) => {
    const layoutId = PREFERRED_LAYOUT_BY_THEME[themeId] ?? DEFAULT_TEMPLATE_ID;
    const proj = await createProject(layoutId, name, themeId);
    navigate({ name: 'capture', projectId: proj.id });
  };

  return (
    <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#292A35] mb-1.5">
            Template Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#5F6274]">
            Explore {FRAME_THEMES.length} themed & typography frames (with or without RayaStudio text) and {TEMPLATE_CATALOG.length} photo slot layouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {galleryTab === 'layouts' && (
            <button
              type="button"
              onClick={() => setShowSamples((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showSamples
                  ? 'bg-[#FFF2DB] border-[#FFB45B]/60 text-[#292A35]'
                  : 'bg-white border-[#292A35]/14 text-[#5F6274] hover:text-[#292A35]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#D63B5C]" />
              {showSamples ? 'Showing Sample Photos' : 'Preview with Photos'}
            </button>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#5F6274] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={galleryTab === 'themes' ? 'Search themes & typography…' : 'Search layouts…'}
              aria-label="Search templates"
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white border border-[#292A35]/14 text-sm text-[#292A35] placeholder:text-[#5F6274]/70 focus:border-[#FF6B8A]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#5F6274] hover:text-[#292A35] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mode Switcher: Frame Themes vs Slot Layouts */}
      <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#292A35]/6 mb-5">
        <button
          type="button"
          onClick={() => setGalleryTab('themes')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            galleryTab === 'themes'
              ? 'bg-white text-[#292A35] shadow-xs'
              : 'text-[#5F6274] hover:text-[#292A35]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#FF6B8A]" />
          Frame Themes & Typography
          <span className="text-xs text-[#5F6274] font-semibold tabular-nums">
            ({FRAME_THEMES.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setGalleryTab('layouts')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
            galleryTab === 'layouts'
              ? 'bg-white text-[#292A35] shadow-xs'
              : 'text-[#5F6274] hover:text-[#292A35]'
          }`}
        >
          <LayoutGrid className="w-4 h-4 text-[#5F6274]" />
          Photo Slot Layouts
          <span className="text-xs text-[#5F6274] font-semibold tabular-nums">
            ({TEMPLATE_CATALOG.length})
          </span>
        </button>
      </div>

      {galleryTab === 'themes' ? (
        <>
          {/* Frame Themes Filter Bar */}
          <div className="bg-white rounded-3xl border border-[#292A35]/10 p-4 sm:p-5 mb-7 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-[#5F6274] w-16 shrink-0">Theme</span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#292A35]/5">
                {THEME_CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setThemeCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      themeCategory === cat
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    {FRAME_THEME_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-[#5F6274] w-16 shrink-0">Branding</span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#292A35]/5">
                {(
                  [
                    { id: 'all', label: 'All Frames' },
                    { id: 'branded', label: 'With “RayaStudio”' },
                    { id: 'brandless', label: 'Without “RayaStudio”' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBrandFilter(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      brandFilter === item.id
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#292A35]/8 flex items-center justify-between text-xs text-[#5F6274] tabular-nums">
              <span>
                Showing <strong className="text-[#292A35]">{filteredThemes.length}</strong> of {FRAME_THEMES.length} frame themes
              </span>
              {hasActiveThemeFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setThemeCategory('all');
                    setBrandFilter('all');
                    setQuery('');
                  }}
                  className="font-semibold text-[#D63B5C] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {filteredThemes.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#292A35]/10 p-12 text-center">
              <h2 className="font-display text-xl font-bold text-[#292A35] mb-2">
                No matching frame themes
              </h2>
              <p className="text-sm text-[#5F6274] mb-5">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setThemeCategory('all');
                  setBrandFilter('all');
                  setQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredThemes.map((theme) => {
                const previewUrl = getFrameThemePreviewDataUrl(theme.id, false);
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => void handleUseTheme(theme.id, theme.name)}
                    className="group bg-white hover:bg-[#FFF9F0] border border-[#292A35]/10 hover:border-[#FF6B8A]/50 rounded-3xl p-4 text-left transition-all flex flex-col justify-between cursor-pointer"
                  >
                    <div className="h-[268px] rounded-2xl bg-[#FFF9F0] group-hover:bg-white/80 border border-[#292A35]/6 flex items-center justify-center overflow-hidden mb-3.5 p-3.5 transition-colors">
                      {previewUrl && (
                        <img
                          src={previewUrl}
                          alt={theme.name}
                          className="h-full w-auto max-w-full rounded-lg shadow-xs ring-1 ring-[#292A35]/10 object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <div className="font-display font-bold text-base text-[#292A35] truncate group-hover:text-[#D63B5C] transition-colors">
                          {theme.name}
                        </div>
                        <div className="text-xs text-[#5F6274] mt-0.5 truncate">
                          {FRAME_THEME_CATEGORY_LABELS[theme.category]} ·{' '}
                          {theme.hasBrandText ? 'RayaStudio text' : 'No brand text'}
                        </div>
                        <div className="text-[11px] text-[#5F6274]/80 mt-0.5 truncate">
                          {theme.tagline}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#5F6274] group-hover:text-[#D63B5C] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          {/* Slot Layouts Filter Bar */}
          <div className="bg-white rounded-3xl border border-[#292A35]/10 p-4 sm:p-5 mb-7 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-[#5F6274] w-14 shrink-0">Slots</span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#292A35]/5">
                {SLOT_OPTIONS.map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    onClick={() => setSlotFilter(opt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      slotFilter === opt
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    {opt === 'all' ? 'All Slots' : `${opt} Photos`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-[#5F6274] w-14 shrink-0">Layout</span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#292A35]/5">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-white text-[#292A35] shadow-xs'
                        : 'text-[#5F6274] hover:text-[#292A35]'
                    }`}
                  >
                    {cat === 'all' ? 'All Layouts' : TEMPLATE_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#292A35]/8 flex items-center justify-between text-xs text-[#5F6274] tabular-nums">
              <span>
                Showing <strong className="text-[#292A35]">{filteredLayouts.length}</strong> of {TEMPLATE_CATALOG.length} layouts
              </span>
              {hasActiveLayoutFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setSlotFilter('all');
                    setCategoryFilter('all');
                    setQuery('');
                  }}
                  className="font-semibold text-[#D63B5C] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {filteredLayouts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#292A35]/10 p-12 text-center">
              <h2 className="font-display text-xl font-bold text-[#292A35] mb-2">
                No matching templates
              </h2>
              <p className="text-sm text-[#5F6274] mb-5">
                Try clearing your search or picking a different slot count.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSlotFilter('all');
                  setCategoryFilter('all');
                  setQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredLayouts.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => void handleUseLayout(tpl.id, tpl.name)}
                  className="group bg-white hover:bg-[#FFF9F0] border border-[#292A35]/10 hover:border-[#FF6B8A]/50 rounded-3xl p-4 text-left transition-all flex flex-col justify-between cursor-pointer"
                >
                  <div className="h-[188px] rounded-2xl bg-[#FFF9F0] group-hover:bg-white/80 border border-[#292A35]/6 flex items-center justify-center overflow-hidden mb-3.5 transition-colors">
                    <div className="transition-transform duration-200 group-hover:scale-[1.03]">
                      <TemplatePreviewThumb
                        template={tpl}
                        maxWidth={184}
                        maxHeight={164}
                        sampleImages={showSamples ? previewSampleUrls : []}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#292A35] truncate group-hover:text-[#D63B5C] transition-colors">
                        {tpl.name}
                      </div>
                      <div className="text-xs text-[#5F6274] mt-0.5 tabular-nums truncate">
                        {tpl.frameCount} slots · {TEMPLATE_CATEGORY_LABELS[tpl.category]}
                      </div>
                      <div className="text-[11px] text-[#5F6274]/75 mt-0.5 tabular-nums">
                        {tpl.canvas.width} × {tpl.canvas.height} px
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5F6274] group-hover:text-[#D63B5C] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
