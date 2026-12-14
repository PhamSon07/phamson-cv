import { useState } from 'react';
import { MagnifyingGlass, Play, X } from '@phosphor-icons/react';
import type { CatalogFilterState, WorkItem, WorkStatus } from '../types/portfolio';
import { collectTags, filterWorks } from '../lib/catalog';
import { CoverArtwork } from './CoverArtwork';

interface ShowcaseGridProps {
  items: WorkItem[];
  featuredId: string | null;
  filter: CatalogFilterState;
  onChangeFilter: (next: CatalogFilterState) => void;
  onOpenDetail: (item: WorkItem) => void;
  onOpenPlayer: (item: WorkItem) => void;
}

const STATUS_SHORT: Record<WorkStatus, string> = {
  released: 'Phát hành',
  demo: 'Bản demo',
  'in-progress': 'Đang phát triển',
};

const INITIAL_VISIBLE = 6;

export function ShowcaseGrid({
  items,
  featuredId,
  filter,
  onChangeFilter,
  onOpenDetail,
  onOpenPlayer,
}: ShowcaseGridProps) {
  const [showAll, setShowAll] = useState(false);

  const isDefaultView = filter.kind === 'all' && !filter.tag && !filter.query.trim();
  const baseItems = isDefaultView ? items.filter((item) => item.id !== featuredId) : items;
  const filteredItems = filterWorks(baseItems, filter);
  const visibleItems = showAll ? filteredItems : filteredItems.slice(0, INITIAL_VISIBLE);
  const hasMore = filteredItems.length > visibleItems.length;
  const allTags = collectTags(items);

  return (
    <section id="du-an-game" className="wr-wrap scroll-mt-10 pt-8">
      {/* Subtle search & tag bar harmonizing with Windrow palette */}
      <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={filter.tag === null}
            onClick={() => onChangeFilter({ ...filter, tag: null })}
            className="cursor-pointer rounded-full px-3 py-1 text-[13px] font-medium transition-colors"
            style={{
              backgroundColor: filter.tag === null ? 'var(--ink)' : 'var(--card)',
              color: filter.tag === null ? '#ffffff' : 'var(--ink-2)',
            }}
          >
            Mọi thẻ
          </button>
          {allTags.slice(0, 7).map(({ tag }) => {
            const pressed = filter.tag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={pressed}
                onClick={() => onChangeFilter({ ...filter, tag: pressed ? null : tag })}
                className="cursor-pointer rounded-full px-3 py-1 text-[13px] font-medium transition-colors"
                style={{
                  backgroundColor: pressed ? 'var(--accent)' : 'var(--card)',
                  color: pressed ? '#ffffff' : 'var(--ink-2)',
                }}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <MagnifyingGlass
            size={15}
            weight="bold"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--ink-3)]"
          />
          <input
            type="search"
            value={filter.query}
            onChange={(event) => onChangeFilter({ ...filter, query: event.target.value })}
            placeholder="Tìm game, dự án, ngôn ngữ..."
            aria-label="Tìm kiếm dự án và game"
            className="w-full rounded-[8px] border border-[var(--line)] bg-[#ffffff] py-2 pr-8 pl-9 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-3)]"
          />
          {filter.query && (
            <button
              type="button"
              onClick={() => onChangeFilter({ ...filter, query: '' })}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-[var(--ink-2)]"
            >
              <X size={14} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-[14px] bg-[var(--card)] px-6 py-14 text-center">
          <p className="text-[18px] font-semibold text-[var(--ink)]">
            Không có dự án hay game nào khớp bộ lọc hiện tại.
          </p>
          <p className="text-[14.5px] text-[var(--ink-2)]">
            Thử bỏ bớt thẻ lọc hoặc xóa từ khóa tìm kiếm.
          </p>
          <button
            type="button"
            onClick={() => onChangeFilter({ kind: 'all', tag: null, query: '' })}
            className="wr-btn-outline mt-2 cursor-pointer"
          >
            Xem toàn bộ danh mục
          </button>
        </div>
      ) : (
        <>
          <div className="wr-grid">
            {visibleItems.map((item, index) => {
              const isBleed = index % 2 === 1;
              const isPlayable = item.playable.mode !== 'none';
              const kindLabel = item.kind === 'game' ? 'Game' : 'Dự án';

              return (
                <article key={item.id} className={`wr-post ${isBleed ? 'wr-post-bleed' : ''}`}>
                  <div className="wr-post-cover">
                    <div className="wr-tags">
                      <span
                        className={`wr-tag ${item.kind === 'game' ? 'wr-tag-warm' : 'wr-tag-cool'}`}
                      >
                        {kindLabel}
                      </span>
                      {item.isSample && <span className="wr-tag">Mục mẫu</span>}
                    </div>
                    <CoverArtwork
                      style={item.coverStyle}
                      imageUrl={item.coverImage}
                      title={item.title}
                    />
                  </div>

                  <div className="wr-post-txt">
                    <h3
                      className={`text-[19.5px] leading-[1.32] font-semibold tracking-[-0.018em] text-balance ${
                        isBleed ? 'text-white' : 'text-[var(--ink)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="cursor-pointer text-left hover:underline"
                      >
                        {item.title}
                      </button>
                    </h3>

                    <p
                      className={`line-clamp-2 text-[14px] leading-[1.5] ${
                        isBleed ? 'text-white/85' : 'text-[var(--ink-2)]'
                      }`}
                    >
                      {item.tagline}
                    </p>

                    <div
                      className={`${
                        isBleed ? 'mt-0 text-white/85' : 'mt-auto text-[var(--ink-2)]'
                      } flex flex-wrap items-center justify-between gap-2 pt-2 text-[14px]`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span>{item.year}</span>
                        <span
                          className="h-1 w-1 rounded-full"
                          style={{
                            backgroundColor: isBleed ? 'rgba(255,255,255,0.72)' : 'var(--ink-3)',
                          }}
                          aria-hidden="true"
                        />
                        <span>{STATUS_SHORT[item.status]}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isPlayable && (
                          <button
                            type="button"
                            onClick={() => onOpenPlayer(item)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--accent)] px-2.5 py-1 text-[12.5px] font-medium text-white transition-colors hover:bg-[var(--accent-deep)]"
                          >
                            <Play size={12} weight="fill" aria-hidden="true" />
                            <span>Chơi</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          className={`cursor-pointer text-[13px] font-medium underline-offset-4 hover:underline ${
                            isBleed ? 'text-white' : 'text-[var(--accent)]'
                          }`}
                        >
                          Chi tiết
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-[64px]">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="wr-btn-outline cursor-pointer"
              >
                Xem thêm ({filteredItems.length - visibleItems.length})
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
