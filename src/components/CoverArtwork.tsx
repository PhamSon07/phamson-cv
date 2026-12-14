import type { CoverStyle } from '../types/portfolio';

interface CoverArtworkProps {
  style: CoverStyle;
  imageUrl?: string;
  title: string;
}

export function CoverArtwork({ style, imageUrl = '', title }: CoverArtworkProps) {
  if (imageUrl.trim()) {
    return (
      <img
        src={imageUrl}
        alt={`Ảnh minh họa cho ${title}`}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    );
  }

  if (style === 'vector-arena') {
    return (
      <svg
        viewBox="0 0 480 280"
        className="h-full w-full"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="va-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f2830" />
            <stop offset="100%" stopColor="#171a1c" />
          </linearGradient>
        </defs>
        <rect width="480" height="280" fill="url(#va-bg)" />
        <g stroke="#4fc0d4" strokeOpacity="0.16" strokeWidth="1">
          <path d="M0 40H480M0 80H480M0 120H480M0 160H480M0 200H480M0 240H480" />
          <path d="M60 0V280M120 0V280M180 0V280M240 0V280M300 0V280M360 0V280M420 0V280" />
        </g>
        <circle
          cx="240"
          cy="144"
          r="76"
          fill="none"
          stroke="#4fc0d4"
          strokeOpacity="0.32"
          strokeDasharray="6 6"
        />
        <polygon points="240,108 260,156 240,145 220,156" fill="#4fc0d4" />
        <rect x="96" y="64" width="24" height="24" rx="5" fill="#f0d9a6" fillOpacity="0.9" />
        <rect x="352" y="82" width="18" height="18" rx="4" fill="#bfe6ec" fillOpacity="0.8" />
        <rect x="334" y="186" width="28" height="28" rx="6" fill="#f0d9a6" fillOpacity="0.82" />
        <rect x="132" y="184" width="16" height="16" rx="4" fill="#4fc0d4" fillOpacity="0.68" />
        <text
          x="20"
          y="262"
          fill="#bfe6ec"
          fillOpacity="0.82"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="1.6"
        >
          HTML5 CANVAS // 60 FPS
        </text>
      </svg>
    );
  }

  if (style === 'sky-ribbon') {
    return (
      <div className="wr-sky-a relative h-full w-full overflow-hidden" aria-hidden="true">
        <div
          className="wr-ribbon-loop"
          style={{ width: '210px', height: '210px', top: '-46px', right: '-34px' }}
        />
        <div
          className="wr-ribbon-loop"
          style={{
            width: '150px',
            height: '150px',
            bottom: '-40px',
            left: '28px',
            borderWidth: '11px',
            borderColor: 'rgba(255,255,255,0.28)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            top: '54%',
            left: '54%',
            background:
              'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.92), rgba(255,255,255,0.34) 46%, rgba(255,255,255,0.08) 78%)',
          }}
        />
      </div>
    );
  }

  if (style === 'warm-glow') {
    return (
      <div className="wr-blur-a relative h-full w-full overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 480 400"
          className="h-full w-full opacity-55"
          preserveAspectRatio="xMidYMid slice"
        >
          <g stroke="#ffffff" strokeOpacity="0.22" fill="none" strokeWidth="1.2">
            <polygon points="240,78 334,158 240,214 146,158" fill="#ffffff" fillOpacity="0.08" />
            <path d="M240 78V214M146 158L334 158" />
            <circle cx="240" cy="146" r="108" strokeDasharray="4 6" />
          </g>
        </svg>
      </div>
    );
  }

  if (style === 'deep-aqua') {
    return (
      <div className="wr-sky-b relative h-full w-full overflow-hidden" aria-hidden="true">
        <svg viewBox="0 0 480 400" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <g fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#bfe6ec" fillOpacity="0.24">
            <text x="26" y="84">
              0x00401000 48 83 EC 28 E8 1F 04 00 00
            </text>
            <text x="26" y="112">
              0x00401009 8B 44 24 30 48 8D 0D 84 12
            </text>
            <text x="26" y="140">
              0x00401012 FF 15 A0 20 00 00 85 C0 74
            </text>
            <text x="26" y="168">
              0x0040101B 48 8B 5C 24 40 48 83 C4 28
            </text>
          </g>
          <path
            d="M24 226 L116 226 L142 192 L168 242 L194 206 L224 226 L332 226 L358 184 L384 236 L410 226 L458 226"
            fill="none"
            stroke="#bfe6ec"
            strokeOpacity="0.72"
            strokeWidth="2.5"
          />
          <circle cx="358" cy="184" r="5" fill="#f0d9a6" />
        </svg>
      </div>
    );
  }

  if (style === 'runtime-console') {
    return (
      <div
        className="relative h-full w-full p-3.5"
        style={{ backgroundColor: '#1b1f21' }}
        aria-hidden="true"
      >
        <div
          className="mt-7 h-2 w-1/2 rounded"
          style={{ backgroundColor: 'rgba(255,255,255,0.16)' }}
        />
        <div
          className="relative mt-2.5 h-[56%] overflow-hidden rounded-md"
          style={{ background: 'linear-gradient(160deg, #354c54, #1f2b30)' }}
        >
          <div
            className="absolute top-1/2 left-1/2 h-3/4 w-2/5 -translate-x-1/2 -translate-y-1/2 rounded-md border"
            style={{
              background: 'linear-gradient(145deg, #1f93ac, #0b5f70)',
              borderColor: 'rgba(191,230,236,0.35)',
            }}
          />
          <div
            className="absolute right-2 bottom-2 h-6 w-12 rounded"
            style={{ backgroundColor: 'rgba(240,217,166,0.35)' }}
          />
        </div>
        <div className="mt-2.5 grid gap-1.5">
          <span
            className="block h-1.5 w-[70%] rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
          />
          <span
            className="block h-1.5 w-[46%] rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="wr-sky-c relative h-full w-full overflow-hidden" aria-hidden="true">
      <div
        className="wr-ribbon-loop"
        style={{
          width: '230px',
          height: '230px',
          bottom: '-82px',
          right: '-30px',
          borderWidth: '13px',
        }}
      />
      <svg
        viewBox="0 0 480 280"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect
          x="36"
          y="58"
          width="176"
          height="104"
          rx="10"
          fill="#ffffff"
          fillOpacity="0.28"
          stroke="#ffffff"
          strokeOpacity="0.45"
        />
        <rect x="52" y="78" width="94" height="10" rx="5" fill="#14181a" fillOpacity="0.35" />
        <rect x="52" y="98" width="132" height="8" rx="4" fill="#14181a" fillOpacity="0.2" />
        <rect x="52" y="116" width="106" height="8" rx="4" fill="#14181a" fillOpacity="0.18" />
        <rect
          x="228"
          y="58"
          width="216"
          height="164"
          rx="10"
          fill="#14181a"
          fillOpacity="0.16"
          stroke="#ffffff"
          strokeOpacity="0.35"
        />
        <rect x="246" y="78" width="120" height="10" rx="5" fill="#ffffff" fillOpacity="0.65" />
        <rect x="246" y="102" width="172" height="96" rx="6" fill="#0b7d8c" fillOpacity="0.32" />
      </svg>
    </div>
  );
}
