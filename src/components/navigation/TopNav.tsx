import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function TopNav() {
  const { route, navigate } = useAppStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleStartCreating = () => {
    setMobileMenuOpen(false);
    navigate({ name: 'choose-grid' });
  };

  const navItems = [
    { label: 'Templates', active: route.name === 'templates', onClick: () => navigate({ name: 'templates' }) },
    { label: 'Projects', active: route.name === 'projects', onClick: () => navigate({ name: 'projects' }) },
    { label: 'Settings', active: route.name === 'settings', onClick: () => navigate({ name: 'settings' }) },
    { label: 'Help', active: route.name === 'help', onClick: () => navigate({ name: 'help' }) },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9F0]/92 backdrop-blur-md border-b border-[#292A35]/8">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => navigate({ name: 'landing' })}
          className="font-display text-xl font-bold tracking-tight text-[#292A35] hover:text-[#FF6B8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          RayaStudio
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#5F6274]">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                item.active
                  ? 'text-[#292A35]'
                  : 'text-[#5F6274] hover:text-[#292A35]'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 right-0 bottom-0.5 h-0.5 rounded-full bg-[#FF6B8A] transition-opacity ${
                  item.active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void handleStartCreating()}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start Creating
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden w-11 h-11 rounded-xl flex items-center justify-center text-[#292A35] hover:bg-[#292A35]/6 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#292A35]/8 bg-[#FFF9F0] px-5 py-4 space-y-1.5 shadow-lg">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                item.onClick();
              }}
              className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#FFF2DB] text-[#292A35]'
                  : 'text-[#5F6274] hover:bg-white'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void handleStartCreating()}
            className="w-full mt-2 px-4 py-3 rounded-xl bg-[#FF6B8A] text-white text-sm font-semibold hover:bg-[#E85272] transition-colors cursor-pointer"
          >
            Start Creating
          </button>
        </div>
      )}
    </header>
  );
}
