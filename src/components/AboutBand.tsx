import { GameController, MapPin, Wrench } from '@phosphor-icons/react';
import type { ProfileData } from '../types/portfolio';

interface AboutBandProps {
  profile: ProfileData;
  gameCount: number;
  projectCount: number;
}

export function AboutBand({ profile, gameCount, projectCount }: AboutBandProps) {
  return (
    <section id="gioi-thieu" className="wr-wrap scroll-mt-10 pt-20">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <article className="rounded-[14px] bg-[var(--card)] p-7 sm:p-9 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-block rounded-[6px] bg-[var(--pill-cool)] px-3 py-1 text-[13px] font-medium text-[var(--ink)]">
              Giới thiệu
            </span>
            <span className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--ink-2)]">
              <MapPin size={15} weight="duotone" aria-hidden="true" />
              <span>{profile.location}</span>
            </span>
          </div>

          <h2 className="mt-5 text-[26px] leading-[1.22] font-semibold tracking-[-0.024em] text-[var(--ink)] sm:text-[30px]">
            {profile.name} ({profile.role})
          </h2>

          <p className="mt-3.5 text-[15.5px] leading-[1.6] text-[var(--ink-2)]">{profile.bio}</p>
          <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-2)]">
            {profile.extendedBio}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {profile.focusAreas.map((area, index) => (
              <div
                key={area.label}
                className="rounded-[10px] border border-[var(--line)] bg-white p-4"
              >
                <div className="flex items-center gap-2 text-[14.5px] font-semibold text-[var(--ink)]">
                  {index === 0 ? (
                    <GameController
                      size={18}
                      weight="duotone"
                      className="text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Wrench
                      size={18}
                      weight="duotone"
                      className="text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{area.label}</span>
                </div>
                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--ink-2)]">
                  {area.detail}
                </p>
              </div>
            ))}
          </div>
        </article>

        <aside
          id="ky-nang"
          className="flex scroll-mt-10 flex-col justify-between gap-6 rounded-[14px] bg-[var(--card)] p-7 sm:p-9 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block rounded-[6px] bg-[var(--pill-warm)] px-3 py-1 text-[13px] font-medium text-[var(--ink)]">
                Công nghệ &amp; Công cụ
              </span>
              <span className="font-mono-tech text-xs text-[var(--ink-3)]">
                {gameCount} game · {projectCount} dự án
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {profile.skills.map((group) => (
                <div key={group.group}>
                  <h3 className="text-[13px] font-semibold tracking-wide text-[var(--ink-2)] uppercase">
                    {group.group}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-[6px] border border-[var(--line)] bg-white px-2.5 py-1 text-[13px] text-[var(--ink)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="border-t border-[var(--line)] pt-4 text-[13px] text-[var(--ink-2)]">
            Sửa thông tin cá nhân và danh sách kênh liên hệ trong{' '}
            <code className="font-mono-tech text-[12px] text-[var(--ink)]">
              src/data/profile.json
            </code>
            .
          </p>
        </aside>
      </div>
    </section>
  );
}
