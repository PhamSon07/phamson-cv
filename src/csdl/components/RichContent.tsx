import { MagnifyingGlassPlus } from '@phosphor-icons/react';
import { resolveCsdlAssetUrl } from '../lib/assetUrl';
import { parseRichSegments } from '../lib/quizEngine';

interface RichContentProps {
  text: string;
  onZoomImage?: (src: string, alt: string) => void;
  compact?: boolean;
}

export function RichContent({ text, onZoomImage, compact = false }: RichContentProps) {
  const segments = parseRichSegments(text);

  if (compact) {
    return (
      <span className="rich-compact">
        {segments.map((seg, i) => {
          if (seg.type === 'text') {
            return (
              <span key={i} style={{ whiteSpace: 'pre-wrap' }}>
                {seg.content}
              </span>
            );
          }
          return (
            <span key={i} className="erd-img-inline-wrap">
              <img
                className="erd-img"
                src={resolveCsdlAssetUrl(seg.src)}
                alt={seg.alt}
                width={seg.width}
                height={seg.height}
                style={{
                  maxHeight: 150,
                  width: 'auto',
                  maxWidth: '100%',
                }}
              />
            </span>
          );
        })}
      </span>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {segments.map((seg, i) => {
        if (seg.type === 'text') {
          return (
            <span key={i} style={{ whiteSpace: 'pre-wrap' }}>
              {seg.content}
            </span>
          );
        }
        return (
          <figure key={i} className="erd-figure">
            {onZoomImage ? (
              <button
                type="button"
                className="erd-img-wrap"
                aria-label="Phóng to hình ảnh lược đồ ERD"
                onClick={() => onZoomImage(resolveCsdlAssetUrl(seg.src), seg.alt)}
              >
                <img
                  className="erd-img"
                  src={resolveCsdlAssetUrl(seg.src)}
                  alt={seg.alt}
                  width={seg.width}
                  height={seg.height}
                  style={{
                    maxHeight: 380,
                    width: 'auto',
                    maxWidth: '100%',
                  }}
                />
              </button>
            ) : (
              <div className="erd-img-wrap" style={{ cursor: 'default' }}>
                <img
                  className="erd-img"
                  src={resolveCsdlAssetUrl(seg.src)}
                  alt={seg.alt}
                  width={seg.width}
                  height={seg.height}
                  style={{
                    maxHeight: 380,
                    width: 'auto',
                    maxWidth: '100%',
                  }}
                />
              </div>
            )}
            {onZoomImage && (
              <figcaption className="erd-zoom-hint">
                <MagnifyingGlassPlus size={13} aria-hidden="true" />
                Nhấn vào ảnh để phóng to lược đồ
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}
