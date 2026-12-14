import { useEffect, useRef } from 'react';
import { GameController, X } from '@phosphor-icons/react';
import type { WorkItem } from '../types/portfolio';
import { isSafeHref } from '../lib/catalog';
import { VectorDodgeCanvas } from './VectorDodgeCanvas';

interface GamePlayerDialogProps {
  item: WorkItem | null;
  onClose: () => void;
}

export function GamePlayerDialog({ item, onClose }: GamePlayerDialogProps) {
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

  const embedUrl = item.playable.embedUrl ?? '';
  const hasSafeEmbed = item.playable.mode === 'iframe' && isSafeHref(embedUrl);

  return (
    <dialog
      ref={dialogRef}
      className="site-dialog"
      aria-labelledby="player-dialog-title"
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
        <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <GameController
              size={20}
              weight="duotone"
              className="text-[var(--accent)]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2
                id="player-dialog-title"
                className="truncate text-base font-semibold text-[var(--ink)] sm:text-lg"
              >
                {item.title}
              </h2>
              <p className="font-mono-tech text-[11px] text-[var(--ink-2)]">
                {item.version} · Chơi trực tiếp trên trình duyệt
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khung chơi game"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--card)] text-[var(--ink)]"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {item.playable.mode === 'builtin-vector-dodge' && <VectorDodgeCanvas />}

          {hasSafeEmbed && (
            <iframe
              src={embedUrl}
              title={`Trình chơi game ${item.title}`}
              sandbox="allow-scripts allow-same-origin allow-pointer-lock"
              allow="fullscreen"
              className="aspect-[16/10] w-full rounded-[8px] border border-[var(--line)]"
            />
          )}

          {item.playable.mode === 'iframe' && !hasSafeEmbed && (
            <div className="rounded-[8px] border border-[var(--line)] bg-[var(--card)] p-6 text-center text-sm text-[var(--ink-2)]">
              Đường dẫn nhúng game chưa được cấu hình hợp lệ trong <code>src/data/games.json</code>.
            </div>
          )}

          {item.playable.note && (
            <p className="text-xs leading-relaxed text-[var(--ink-2)]">{item.playable.note}</p>
          )}
        </div>
      </div>
    </dialog>
  );
}
