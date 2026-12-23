import { useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { CHEATSHEET_SECTIONS } from '../data/cheatsheet';
import type { ChapterId } from '../types/study';

interface CheatsheetPageProps {
  onPracticeChapter: (chapter: ChapterId) => void;
}

export function CheatsheetPage({ onPracticeChapter }: CheatsheetPageProps) {
  const [selected, setSelected] = useState<ChapterId | 'all'>('all');

  const visible =
    selected === 'all'
      ? CHEATSHEET_SECTIONS
      : CHEATSHEET_SECTIONS.filter((s) => s.chapter === selected);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Sổ tay tóm tắt 5 nhóm lý thuyết CSDL PTIT</h1>
          <p className="page-desc">
            Tra cứu nhanh ký hiệu ERD, quy tắc ánh xạ, thuật toán bao đóng, Đại số quan hệ và điều
            kiện 1NF-BCNF trước giờ vào phòng thi.
          </p>
        </div>
      </header>

      <div className="row-wrap">
        <button
          type="button"
          className={`btn btn-sm ${selected === 'all' ? 'btn-accent' : ''}`}
          onClick={() => setSelected('all')}
        >
          Tất cả 5 nhóm
        </button>
        {CHEATSHEET_SECTIONS.map((s) => (
          <button
            key={s.chapter}
            type="button"
            className={`btn btn-sm ${selected === s.chapter ? 'btn-accent' : ''}`}
            onClick={() => setSelected(s.chapter)}
          >
            {s.groupLabel}
          </button>
        ))}
      </div>

      <div className="stack" style={{ gap: 14 }}>
        {visible.map((sec) => (
          <section key={sec.chapter} className="card stack" style={{ gap: 12 }}>
            <div className="row-between" style={{ flexWrap: 'wrap' }}>
              <div className="row-wrap">
                <span className="chip chip-accent">{sec.groupLabel}</span>
                <h2 style={{ margin: 0, fontSize: 17 }}>{sec.title}</h2>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onPracticeChapter(sec.chapter)}
              >
                Luyện câu nhóm này
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="grid-2">
              {sec.items.map((item) => (
                <div key={item.heading} className="exp-block">
                  <div className="exp-block-label">{item.heading}</div>
                  <ul className="exp-steps" style={{ fontSize: 13.5 }}>
                    {item.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
