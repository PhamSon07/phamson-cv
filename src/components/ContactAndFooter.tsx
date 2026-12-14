import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from '@phosphor-icons/react';
import type { ProfileData } from '../types/portfolio';
import { isSafeHref } from '../lib/catalog';
import { ContactIcon } from './ContactIcon';

interface ContactAndFooterProps {
  profile: ProfileData;
}

export function ContactAndFooter({ profile }: ContactAndFooterProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      {/* Windrow Support / Contact Callout Section */}
      <section id="lien-he" className="wr-wrap scroll-mt-8 py-[110px] text-center sm:py-[140px]">
        <span className="inline-block rounded-[6px] bg-[var(--accent)] px-3 py-[5px] text-[13px] font-medium text-white">
          Kênh liên hệ
        </span>

        <h2
          className="mt-[24px] font-semibold tracking-[-0.032em] text-[var(--ink)]"
          style={{ fontSize: 'clamp(34px, 4vw, 52px)', lineHeight: 1.06 }}
        >
          Trao đổi dự án &amp;{' '}
          <em
            className="font-script pl-[0.06em] text-[1.18em] font-medium italic tracking-normal"
            style={{ WebkitTextStroke: '0.4px currentColor' }}
          >
            liên hệ?
          </em>
        </h2>

        <p className="mx-auto mt-4 max-w-[46ch] text-[16px] text-[var(--ink-2)]">
          Gửi thư trực tiếp tới{' '}
          <strong className="font-medium text-[var(--ink)]">{profile.email}</strong> hoặc mở các
          liên kết mạng xã hội và trang phát hành game bên dưới.
        </p>

        <div className="mt-[26px] flex flex-wrap items-center justify-center gap-3">
          <a href={`mailto:${profile.email}`} className="wr-btn-accent">
            <span>Gửi email: {profile.email}</span>
            <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
          </a>

          <button type="button" onClick={handleCopy} className="wr-btn-outline cursor-pointer">
            {copied ? (
              <>
                <Check size={15} weight="bold" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy size={15} weight="duotone" aria-hidden="true" />
                <span>Sao chép địa chỉ</span>
              </>
            )}
          </button>
        </div>

        {/* Structured Contact Links Directory */}
        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
          {profile.contactLinks.map((link) => {
            const usable = link.configured && isSafeHref(link.url);
            const isMail = link.url.startsWith('mailto:');

            if (usable) {
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={isMail ? undefined : '_blank'}
                  rel={isMail ? undefined : 'noopener noreferrer'}
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--card)] px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-[var(--accent)]">
                      <ContactIcon icon={link.icon} size={19} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[var(--ink)]">{link.label}</p>
                      <p className="font-mono-tech truncate text-[12px] text-[var(--ink-2)]">
                        {link.handle}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    weight="bold"
                    className="shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                </a>
              );
            }

            return (
              <div
                key={link.id}
                className="flex items-center justify-between gap-3 rounded-[10px] border border-dashed border-[var(--line)] bg-white px-4 py-3.5 opacity-80"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="text-[var(--ink-3)]">
                    <ContactIcon icon={link.icon} size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--ink-2)]">{link.label}</p>
                    <p className="truncate text-[12px] text-[var(--ink-3)]">{link.handle}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--card)] px-2 py-0.5 text-[11px] text-[var(--ink-3)]">
                  Chưa gắn
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Windrow Atmospheric Horizon Band + Giant Script Wordmark + Footer */}
      <section className="wr-field">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <svg
            viewBox="0 0 1600 700"
            className="h-full w-full"
            preserveAspectRatio="xMidYMax slice"
          >
            <defs>
              <linearGradient id="meadow-far" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#35865d" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#1b5435" stopOpacity="0.96" />
              </linearGradient>
              <linearGradient id="meadow-near" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#266d45" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#133d25" stopOpacity="1" />
              </linearGradient>
              <radialGradient id="foot-cloud" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="320" cy="240" rx="340" ry="110" fill="url(#foot-cloud)" />
            <ellipse cx="1220" cy="210" rx="380" ry="120" fill="url(#foot-cloud)" />
            <path
              d="M0 535 Q420 500 820 534 T1600 520 L1600 700 L0 700 Z"
              fill="url(#meadow-far)"
            />
            <path
              d="M0 585 Q500 550 980 586 T1600 572 L1600 700 L0 700 Z"
              fill="url(#meadow-near)"
            />
          </svg>
        </div>

        <div className="wr-field-mark" aria-hidden="true">
          {profile.domain}
        </div>

        <footer className="relative z-10 pb-[26px]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-end gap-5 px-6 md:grid-cols-[1fr_auto]">
            <div className="flex flex-wrap gap-[26px]">
              <a
                href="#gioi-thieu"
                className="text-[14.5px] text-white/95 transition-opacity hover:opacity-70"
              >
                Giới thiệu
              </a>
              <a
                href="#du-an-game"
                className="text-[14.5px] text-white/95 transition-opacity hover:opacity-70"
              >
                Dự án &amp; Game
              </a>
              <a
                href="#ky-nang"
                className="text-[14.5px] text-white/95 transition-opacity hover:opacity-70"
              >
                Kỹ năng
              </a>
              <a
                href="#lien-he"
                className="text-[14.5px] text-white/95 transition-opacity hover:opacity-70"
              >
                Liên hệ
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1 text-[14.5px] text-white/95 transition-opacity hover:opacity-70"
              >
                <span>{profile.email}</span>
                <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
              </a>
            </div>

            <div className="text-left md:text-right">
              <div className="mb-3 flex justify-start gap-5 text-white md:justify-end">
                {profile.contactLinks
                  .filter((link) => link.configured && isSafeHref(link.url))
                  .map((link) => {
                    const isMail = link.url.startsWith('mailto:');
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        aria-label={link.label}
                        target={isMail ? undefined : '_blank'}
                        rel={isMail ? undefined : 'noopener noreferrer'}
                        className="opacity-95 transition-all hover:-translate-y-0.5 hover:opacity-75"
                      >
                        <ContactIcon icon={link.icon} size={18} />
                      </a>
                    );
                  })}
              </div>
              <p className="text-[13.5px] text-white/90">
                {profile.name} © {new Date().getFullYear()} · {profile.domain}
              </p>
            </div>
          </div>
        </footer>
      </section>
    </>
  );
}
