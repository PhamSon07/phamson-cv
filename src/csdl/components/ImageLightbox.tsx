import { useEffect, useState } from 'react';
import { MagnifyingGlassMinus, MagnifyingGlassPlus, X } from '@phosphor-icons/react';

interface ImageLightboxProps {
  src: string;
  alt: string;
  onClose: () => void;
}

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const [scale, setScale] = useState<number>(1);
  const [naturalWidth, setNaturalWidth] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setScale((s) => Math.min(2.5, Math.round((s + 0.25) * 100) / 100));
      } else if (e.key === '-') {
        e.preventDefault();
        setScale((s) => Math.max(0.75, Math.round((s - 0.25) * 100) / 100));
      } else if (e.key === '0') {
        e.preventDefault();
        setScale(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const imgStyle =
    naturalWidth && scale !== 1
      ? {
          width: `${Math.round(naturalWidth * scale)}px`,
          height: 'auto',
          maxWidth: 'none',
        }
      : {
          maxWidth: '100%',
          height: 'auto',
        };

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
    >
      <div className="lightbox-panel" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-head">
          <span className="text-sm" style={{ fontWeight: 600 }}>
            {alt}
          </span>
          <div className="row">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setScale((s) => Math.max(0.75, Math.round((s - 0.25) * 100) / 100))}
              aria-label="Thu nhỏ ảnh"
            >
              <MagnifyingGlassMinus size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-sm mono"
              onClick={() => setScale(1)}
              title="Đặt lại 100%"
            >
              {Math.round(scale * 100)}%
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setScale((s) => Math.min(2.5, Math.round((s + 0.25) * 100) / 100))}
              aria-label="Phóng to ảnh"
            >
              <MagnifyingGlassPlus size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onClose}
              aria-label="Đóng xem ảnh"
              autoFocus
            >
              <X size={16} aria-hidden="true" />
              Đóng
            </button>
          </div>
        </div>
        <div className="lightbox-body">
          <img
            className="lightbox-img"
            src={src}
            alt={alt}
            onLoad={(e) => setNaturalWidth(e.currentTarget.naturalWidth || null)}
            style={imgStyle}
          />
        </div>
      </div>
    </div>
  );
}
