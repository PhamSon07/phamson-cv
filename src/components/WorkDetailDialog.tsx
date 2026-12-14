import { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Code,
  DownloadSimple,
  GameController,
  Play,
  X,
} from '@phosphor-icons/react';
import type { WorkItem, WorkLinkKind } from '../types/portfolio';
import { isSafeHref } from '../lib/catalog';
import { CoverArtwork } from './CoverArtwork';

interface WorkDetailDialogProps {
  item: WorkItem | null;
  onClose: () => void;
  onLaunchPlayable: (item: WorkItem) => void;
}

function LinkIcon({ kind }: { kind: WorkLinkKind }) {
  switch (kind) {
    case 'download':
      return <DownloadSimple size={16} weight="duotone" aria-hidden="true" />;
    case 'source':
      return <Code size={16} weight="duotone" aria-hidden="true" />;
    case 'play':
      return <GameController size={16} weight="duotone" aria-hidden="true" />;
    default:
      return <BookOpen size={16} weight="duotone" aria-hidden="true" />;
  }
}

export function WorkDetailDialog({ item, onClose, onLaunchPlayable }: WorkDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  if (!item) {
    return null;
  }

  const isPlayable = item.playable.mode !== 'none';

  return (
    <dialog
      ref={dialogRef}
      className="site-dialog"
      aria-labelledby="detail-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[calc(100dvh-32px)] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-6 py-4">
          <div className="min-w-0">
            <p className="font-mono-tech text-xs text-[var(--accent)]">
              {item.kind === 'game' ? 'GAME' : 'PROJECT'} · {item.year} · {item.version}
            </p>
            <h2
              id="detail-dialog-title"
              className="truncate text-lg font-semibold text-[var(--ink)] sm:text-xl"
            >
              {item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại chi tiết"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--card)] text-[var(--ink)]"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-6">
          <div className="aspect-[16/8] w-full overflow-hidden rounded-[10px] border border-[var(--line)]">
            <CoverArtwork style={item.coverStyle} imageUrl={item.coverImage} title={item.title} />
          </div>

          <div className="space-y-3">
            <p className="text-[15px] leading-[1.65] text-[var(--ink)]">{item.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {item.engineOrStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono-tech rounded-[6px] bg-[var(--pill-cool)] px-2.5 py-1 text-xs font-medium text-[var(--ink)]"
                >
                  {tech}
                </span>
              ))}
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--card)] px-2.5 py-1 text-xs text-[var(--ink-2)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {item.highlights.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[var(--ink)]">Điểm chính</h3>
              <ul className="space-y-1.5 text-[14.5px] text-[var(--ink-2)]">
                {item.highlights.map((point) => (
                  <li key={point} className="flex gap-2">
                    <span className="font-mono-tech text-[var(--accent)]">&gt;</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.controlsOrInstall.length > 0 && (
            <div className="space-y-2 rounded-[10px] bg-[var(--card)] p-4">
              <h3 className="font-mono-tech text-xs tracking-wider text-[var(--ink-2)] uppercase">
                {item.kind === 'game' ? 'Điều khiển & Cài đặt' : 'Cách chạy / Cài đặt'}
              </h3>
              <ul className="space-y-1.5 text-[14px] text-[var(--ink-2)]">
                {item.controlsOrInstall.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[var(--ink)]">Liên kết &amp; Bản dựng</h3>
            <div className="flex flex-wrap gap-2.5">
              {isPlayable && (
                <button
                  type="button"
                  onClick={() => onLaunchPlayable(item)}
                  className="wr-btn-accent cursor-pointer"
                >
                  <Play size={16} weight="fill" aria-hidden="true" />
                  <span>Mở khung chơi thử trên web</span>
                </button>
              )}

              {item.links.map((link) => {
                const usable = link.configured && isSafeHref(link.url);
                if (usable) {
                  return (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wr-btn-outline"
                    >
                      <LinkIcon kind={link.kind} />
                      <span>{link.label}</span>
                      <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                    </a>
                  );
                }
                return (
                  <span
                    key={link.label}
                    className="inline-flex items-center gap-2 rounded-[8px] border border-dashed border-[var(--line)] px-4 py-2.5 text-xs text-[var(--ink-3)]"
                  >
                    <LinkIcon kind={link.kind} />
                    <span>{link.label}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
