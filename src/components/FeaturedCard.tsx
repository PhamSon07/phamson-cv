import { Play, Sparkle } from '@phosphor-icons/react';
import type { WorkItem, WorkStatus } from '../types/portfolio';
import { CoverArtwork } from './CoverArtwork';

interface FeaturedCardProps {
  item: WorkItem;
  onOpenDetail: (item: WorkItem) => void;
  onOpenPlayer: (item: WorkItem) => void;
}

const STATUS_TEXT: Record<WorkStatus, string> = {
  released: 'Đã phát hành',
  demo: 'Bản demo trực tiếp',
  'in-progress': 'Đang phát triển',
};

export function FeaturedCard({ item, onOpenDetail, onOpenPlayer }: FeaturedCardProps) {
  const isPlayable = item.playable.mode !== 'none';

  return (
    <div className="wr-wrap wr-featured-wrap">
      <article className="wr-featured">
        <div className="wr-featured-media">
          <div className="wr-tags">
            <span className="wr-tag">Nổi bật</span>
            <span className={`wr-tag ${item.kind === 'game' ? 'wr-tag-cool' : 'wr-tag-warm'}`}>
              {item.kind === 'game' ? 'Game tự phát triển' : 'Dự án phần mềm'}
            </span>
          </div>

          <div className="wr-app">
            <div className="p-3.5 sm:px-4">
              <div className="flex items-center gap-1.5 text-[13px] text-[#eef3f4]">
                <span>
                  {item.title.split(':')[0]} · {item.version}
                </span>
                <Sparkle size={12} weight="fill" color="#f0d9a6" aria-hidden="true" />
              </div>

              <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-[6px] bg-[#0f2229]">
                <CoverArtwork
                  style={item.coverStyle}
                  imageUrl={item.coverImage}
                  title={item.title}
                />
              </div>

              <div
                className="mt-3 h-2 rounded"
                style={{
                  background:
                    'linear-gradient(90deg, var(--accent) 0 42%, rgba(255, 255, 255, 0.14) 42%)',
                }}
              />
            </div>

            <div className="wr-app-side border-l border-white/10 p-3.5">
              <div className="mb-2.5 h-2 w-[82%] rounded bg-white/12" />
              <div className="mb-2.5 h-2 w-[64%] rounded bg-white/12" />

              <div className="mt-3.5 rounded-lg bg-white/[0.06] p-2.5 text-[10.5px] leading-[1.45] text-[#eef3f4]/80">
                {item.tagline}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {item.engineOrStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/20 px-2 py-0.5 text-[9.5px] text-[#eef3f4]/75"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-3.5 mb-2 h-2 w-[74%] rounded bg-white/12" />
              <div className="h-2 w-[52%] rounded bg-white/12" />
            </div>
          </div>
        </div>

        <div className="wr-featured-body">
          <div className="flex flex-wrap items-center gap-2.5 text-[14px] text-[var(--ink-2)]">
            <span>{item.year}</span>
            <span className="h-1 w-1 rounded-full bg-[var(--ink-3)]" aria-hidden="true" />
            <span>{STATUS_TEXT[item.status]}</span>
            {item.isSample && (
              <>
                <span className="h-1 w-1 rounded-full bg-[var(--ink-3)]" aria-hidden="true" />
                <span className="font-mono-tech text-xs">Mục mẫu</span>
              </>
            )}
          </div>

          <h2 className="mt-[18px] text-[26px] leading-[1.22] font-semibold tracking-[-0.024em] text-balance text-[var(--ink)] sm:text-[30px]">
            {item.title}
          </h2>

          <p className="mt-4 text-[15px] leading-[1.58] text-[var(--ink-2)]">{item.tagline}</p>

          <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
            {isPlayable && (
              <button
                type="button"
                onClick={() => onOpenPlayer(item)}
                className="wr-btn-accent cursor-pointer"
              >
                <Play size={15} weight="fill" aria-hidden="true" />
                <span>Chơi thử trên web</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="wr-btn-outline cursor-pointer"
            >
              Xem chi tiết
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
