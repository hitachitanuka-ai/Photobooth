import { ArrowUpRight } from 'lucide-react';

export const SOCIAL_LINKS = {
  handle: '@rayalittlearchive',
  instagram: 'https://www.instagram.com/rayalittlearchive/',
  tiktok: 'https://www.tiktok.com/@rayalittlearchive',
} as const;

export function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
    </svg>
  );
}

interface SocialFollowLinksProps {
  variant?: 'buttons' | 'compact' | 'inline';
  className?: string;
}

export function SocialFollowLinks({
  variant = 'buttons',
  className = '',
}: SocialFollowLinksProps) {
  if (variant === 'inline') {
    return (
      <div className={`flex flex-wrap items-center gap-4 ${className}`}>
        <a
          href={SOCIAL_LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow @rayalittlearchive on Instagram"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5F6274] hover:text-[#D63B5C] transition-colors whitespace-nowrap"
        >
          <InstagramIcon className="w-4 h-4" />
          <span>Instagram</span>
        </a>
        <a
          href={SOCIAL_LINKS.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow @rayalittlearchive on TikTok"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5F6274] hover:text-[#292A35] transition-colors whitespace-nowrap"
        >
          <TikTokIcon className="w-4 h-4" />
          <span>TikTok</span>
        </a>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`grid grid-cols-2 gap-2 ${className}`}>
        <a
          href={SOCIAL_LINKS.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow @rayalittlearchive on Instagram"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-[#292A35]/12 text-[#292A35] text-xs font-semibold hover:border-[#FF6B8A] hover:text-[#D63B5C] transition-colors whitespace-nowrap"
        >
          <InstagramIcon className="w-3.5 h-3.5 text-[#D63B5C] shrink-0" />
          <span>Instagram</span>
          <ArrowUpRight className="w-3 h-3 opacity-55 shrink-0" />
        </a>
        <a
          href={SOCIAL_LINKS.tiktok}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow @rayalittlearchive on TikTok"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white border border-[#292A35]/12 text-[#292A35] text-xs font-semibold hover:border-[#292A35] hover:bg-[#292A35] hover:text-white transition-colors whitespace-nowrap"
        >
          <TikTokIcon className="w-3.5 h-3.5 shrink-0" />
          <span>TikTok</span>
          <ArrowUpRight className="w-3 h-3 opacity-55 shrink-0" />
        </a>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <a
        href={SOCIAL_LINKS.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow @rayalittlearchive on Instagram"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#292A35]/12 text-[#292A35] text-sm font-semibold hover:border-[#FF6B8A] hover:text-[#D63B5C] transition-colors whitespace-nowrap shrink-0"
      >
        <InstagramIcon className="w-4 h-4 text-[#D63B5C] shrink-0" />
        <span>Instagram</span>
        <ArrowUpRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
      </a>
      <a
        href={SOCIAL_LINKS.tiktok}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow @rayalittlearchive on TikTok"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#292A35] text-white text-sm font-semibold hover:bg-[#3B3D4D] transition-colors whitespace-nowrap shrink-0"
      >
        <TikTokIcon className="w-4 h-4 shrink-0" />
        <span>TikTok</span>
        <ArrowUpRight className="w-3.5 h-3.5 opacity-75 shrink-0" />
      </a>
    </div>
  );
}
