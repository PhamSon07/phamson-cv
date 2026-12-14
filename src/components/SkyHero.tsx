import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowUpRight, Check, List, X } from '@phosphor-icons/react';
import type { KindFilter, ProfileData } from '../types/portfolio';

interface SkyHeroProps {
  profile: ProfileData;
  activeFilter: KindFilter;
  counts: Record<KindFilter, number>;
  onSelectFilter: (kind: KindFilter) => void;
  onPlayFeatured: () => void;
  hasPlayable: boolean;
}

const FILTER_CHIPS: Array<{ value: KindFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'game', label: 'Game tự phát triển' },
  { value: 'project', label: 'Dự án phần mềm' },
  { value: 'playable', label: 'Chơi trên web' },
];

export function SkyHero({
  profile,
  activeFilter,
  counts,
  onSelectFilter,
  onPlayFeatured,
  hasPlayable,
}: SkyHeroProps) {
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleChipKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') {
      return;
    }
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + step + FILTER_CHIPS.length) % FILTER_CHIPS.length;
    onSelectFilter(FILTER_CHIPS[nextIndex].value);
  }

  return (
    <section className="wr-hero">
      {/* Procedural atmospheric clouds over bright aqua sky (no external stock images) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <svg viewBox="0 0 1600 840" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="cloud-a" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#eef7f9" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#9fd8e2" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cloud-b" cx="48%" cy="42%" r="52%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#dceff4" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#9fd8e2" stopOpacity="0" />
            </radialGradient>
            <filter id="cloud-soft" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="24" />
            </filter>
          </defs>
          <g filter="url(#cloud-soft)">
            <ellipse cx="290" cy="490" rx="340" ry="185" fill="url(#cloud-a)" />
            <ellipse cx="520" cy="430" rx="260" ry="165" fill="url(#cloud-b)" />
            <ellipse cx="780" cy="520" rx="370" ry="190" fill="url(#cloud-a)" />
            <ellipse cx="1160" cy="445" rx="320" ry="180" fill="url(#cloud-a)" />
            <ellipse cx="1430" cy="530" rx="310" ry="180" fill="url(#cloud-b)" />
            <ellipse cx="180" cy="610" rx="280" ry="150" fill="url(#cloud-a)" />
            <ellipse cx="1010" cy="590" rx="340" ry="170" fill="url(#cloud-a)" />
          </g>
        </svg>
      </div>

      <div className="wr-hero-scrim" aria-hidden="true" />

      <div className="relative z-10">
        <header className="wr-topnav gap-3">
          <nav
            aria-label="Điều hướng chính"
            className="hidden items-center gap-5 whitespace-nowrap lg:flex xl:gap-[30px]"
          >
            <a href="#gioi-thieu" className="wr-navlink">
              Giới thiệu
            </a>
            <a href="#du-an-game" className="wr-navlink wr-navlink-active">
              Dự án &amp; Game
            </a>
            <a href="#ky-nang" className="wr-navlink">
              Kỹ năng
            </a>
            <a href="#lien-he" className="wr-navlink">
              Liên hệ
            </a>
          </nav>

          <a
            href="#top"
            className="wr-logo justify-self-start whitespace-nowrap lg:justify-self-center"
          >
            {profile.domain}
          </a>

          <div className="flex items-center justify-self-end gap-2.5 sm:gap-3.5">
            <a
              href={`mailto:${profile.email}`}
              className="hidden whitespace-nowrap text-[15px] text-white/95 transition-opacity hover:opacity-80 xl:inline"
            >
              {profile.email}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="wr-btn-ghost hidden cursor-pointer items-center gap-1.5 whitespace-nowrap sm:inline-flex"
            >
              {copied ? (
                <>
                  <Check size={14} weight="bold" aria-hidden="true" />
                  <span>Đã sao chép</span>
                </>
              ) : (
                <span>Sao chép email</span>
              )}
            </button>

            {hasPlayable && (
              <button
                type="button"
                onClick={onPlayFeatured}
                className="wr-btn-white cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">Chơi thử</span>
                <span className="hidden sm:inline">Chơi thử game</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="hero-mobile-nav"
              aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/60 text-white lg:hidden"
            >
              {mobileMenuOpen ? (
                <X size={19} weight="bold" aria-hidden="true" />
              ) : (
                <List size={19} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <nav
            id="hero-mobile-nav"
            aria-label="Điều hướng di động"
            className="mx-6 mb-4 flex flex-col gap-1 rounded-[14px] border border-white/30 bg-[#0b5f70]/85 p-3 text-white backdrop-blur-md lg:hidden"
          >
            <a
              href="#gioi-thieu"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10"
            >
              Giới thiệu
            </a>
            <a
              href="#du-an-game"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10"
            >
              Dự án &amp; Game
            </a>
            <a
              href="#ky-nang"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10"
            >
              Kỹ năng
            </a>
            <a
              href="#lien-he"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10"
            >
              Liên hệ ({profile.email})
            </a>
          </nav>
        )}

        <div id="top" className="px-6 pt-[66px] text-center text-white sm:pt-[78px]">
          <h1
            className="mx-auto font-semibold tracking-[-0.03em]"
            style={{ fontSize: 'clamp(38px, 4.4vw, 58px)', lineHeight: 1.06 }}
          >
            Dự án &amp;{' '}
            <em className="font-script px-[0.06em] text-[1.18em] font-medium italic tracking-normal">
              game
            </em>{' '}
            của {profile.name}.
          </h1>

          <p
            className="mx-auto mt-[18px] max-w-[46ch] text-[17px] leading-[1.5]"
            style={{ color: 'rgba(255, 255, 255, 0.94)' }}
          >
            {profile.bio}
          </p>

          <div className="mt-10 flex justify-center">
            <nav role="radiogroup" aria-label="Lọc danh mục dự án và game" className="wr-chips">
              {FILTER_CHIPS.map((chip, index) => {
                const isOn = activeFilter === chip.value;
                return (
                  <button
                    key={chip.value}
                    type="button"
                    role="radio"
                    aria-checked={isOn}
                    tabIndex={isOn ? 0 : -1}
                    onKeyDown={(e) => handleChipKeyDown(e, index)}
                    onClick={() => onSelectFilter(chip.value)}
                    className={`wr-chip cursor-pointer ${isOn ? 'wr-chip-active' : ''}`}
                  >
                    <span>{chip.label}</span>
                    <span className="font-mono-tech text-xs opacity-70">{counts[chip.value]}</span>
                  </button>
                );
              })}
              <a href="#lien-he" className="wr-chip">
                <span>Liên hệ</span>
                <ArrowUpRight size={13} weight="bold" className="opacity-80" aria-hidden="true" />
              </a>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
