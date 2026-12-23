import { useMemo, useState } from 'react';
import { Calculator, CheckCircle, WarningCircle } from '@phosphor-icons/react';
import {
  analyzeSchema,
  computeClosure,
  formatAttrCompact,
  formatAttrSet,
  formatFd,
  parseAttributesInput,
  parseFdsInput,
} from '../lib/fdSolver';
import type { FdLabPreset } from '../types/study';

interface FdLabPageProps {
  initialPreset: FdLabPreset | null;
}

const LAB_EXAMPLES: Array<{ label: string; attrs: string; fds: string; target: string }> = [
  {
    label: '3NF không BCNF (AB→C, C→A)',
    attrs: 'A, B, C',
    fds: 'AB -> C, C -> A',
    target: 'BC',
  },
  {
    label: 'Phân rã BCNF (A→B, B→C)',
    attrs: 'A, B, C, D',
    fds: 'A -> B, B -> C',
    target: 'AD',
  },
  {
    label: 'Vi phạm 2NF (A↔B, C→D)',
    attrs: 'A, B, C, D',
    fds: 'A <-> B, C -> D',
    target: 'AC',
  },
  {
    label: '4 khóa đối xứng',
    attrs: 'A, B, C, D',
    fds: 'AB -> C, BC -> D, CD -> A, AD -> B',
    target: 'AB',
  },
  {
    label: 'Phủ tối thiểu có thừa vế trái',
    attrs: 'A, B, C, D, E',
    fds: 'AB -> C, A -> C, C -> D, AD -> E, E -> B',
    target: 'AD',
  },
];

export function FdLabPage({ initialPreset }: FdLabPageProps) {
  const [attrsRaw, setAttrsRaw] = useState(() =>
    initialPreset ? initialPreset.attributes.join(', ') : 'A, B, C, D',
  );
  const [fdsRaw, setFdsRaw] = useState(() =>
    initialPreset ? initialPreset.fds.join(', ') : 'AB -> C, C -> D, D -> B',
  );
  const [targetRaw, setTargetRaw] = useState(() =>
    initialPreset ? (initialPreset.target ?? initialPreset.attributes[0] ?? 'A') : 'AB',
  );

  const parsed = useMemo(() => {
    const attrs = parseAttributesInput(attrsRaw);
    const { fds, errors } = parseFdsInput(fdsRaw, attrs);
    const analysis = analyzeSchema(attrs, fds);
    const targetAttrs = parseAttributesInput(targetRaw, analysis.attributes);
    const unknownTargetAttrs = targetAttrs.filter((a) => !analysis.attributes.includes(a));
    const closureRes = targetAttrs.length > 0 ? computeClosure(targetAttrs, fds) : null;
    const isTargetSuperkey = Boolean(
      closureRes &&
      unknownTargetAttrs.length === 0 &&
      analysis.attributes.length > 0 &&
      analysis.attributes.every((a) => closureRes.closure.includes(a)),
    );
    const missingFromClosure = closureRes
      ? analysis.attributes.filter((a) => !closureRes.closure.includes(a))
      : [];
    return {
      attrs,
      fds,
      errors,
      analysis,
      targetAttrs,
      unknownTargetAttrs,
      closureRes,
      isTargetSuperkey,
      missingFromClosure,
    };
  }, [attrsRaw, fdsRaw, targetRaw]);

  const { analysis, closureRes, errors, unknownTargetAttrs, isTargetSuperkey, missingFromClosure } =
    parsed;

  return (
    <div className="stack" style={{ gap: 18 }}>
      <header className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Máy tính Phụ thuộc hàm, Bao đóng & Chuẩn hóa</h1>
          <p className="page-desc">
            Nhập lược đồ quan hệ R và tập phụ thuộc hàm F để tự kiểm tra từng bước bao đóng X⁺, tìm
            toàn bộ khóa ứng viên, phủ tối thiểu, dạng chuẩn 1NF-BCNF và phân rã BCNF.
          </p>
        </div>
      </header>

      <section className="card stack" style={{ gap: 12 }}>
        <div className="row-wrap">
          <span className="text-sm muted">Ví dụ nhanh:</span>
          {LAB_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setAttrsRaw(ex.attrs);
                setFdsRaw(ex.fds);
                setTargetRaw(ex.target);
              }}
            >
              {ex.label}
            </button>
          ))}
        </div>

        <div className="grid-2">
          <div>
            <label
              htmlFor="lab-attrs"
              className="text-sm muted"
              style={{ display: 'block', marginBottom: 4 }}
            >
              Tập thuộc tính R (phân tách bằng dấu phẩy hoặc viết liền chữ hoa)
            </label>
            <input
              id="lab-attrs"
              className="input mono"
              value={attrsRaw}
              placeholder="A, B, C, D"
              onChange={(e) => setAttrsRaw(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="lab-target"
              className="text-sm muted"
              style={{ display: 'block', marginBottom: 4 }}
            >
              Tập thuộc tính X cần tính bao đóng X⁺
            </label>
            <input
              id="lab-target"
              className="input mono"
              value={targetRaw}
              placeholder="AB"
              onChange={(e) => setTargetRaw(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="lab-fds"
            className="text-sm muted"
            style={{ display: 'block', marginBottom: 4 }}
          >
            Tập phụ thuộc hàm F (dùng -&gt; hoặc →, &lt;-&gt; hoặc ↔, phân tách bằng dấu phẩy hoặc
            xuống dòng)
          </label>
          <textarea
            id="lab-fds"
            className="textarea mono"
            value={fdsRaw}
            placeholder="AB -> C, C -> D, D -> B"
            onChange={(e) => setFdsRaw(e.target.value)}
          />
        </div>

        {errors.length > 0 && (
          <div className="exp-source-note">
            {errors.map((err, i) => (
              <div key={i} className="row" style={{ gap: 6 }}>
                <WarningCircle size={15} aria-hidden="true" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {analysis.attributes.length > 0 && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Left: Closure Steps + Covers */}
          <div className="stack">
            <section className="card stack">
              <div className="row-between">
                <strong className="row" style={{ gap: 6 }}>
                  <Calculator size={17} aria-hidden="true" />
                  Tính bao đóng ({closureRes ? formatAttrCompact(closureRes.input) : '?'})⁺
                </strong>
                {closureRes && (
                  <span className="chip chip-accent mono">{formatAttrSet(closureRes.closure)}</span>
                )}
              </div>
              {closureRes ? (
                <>
                  <ol className="exp-steps mono" style={{ fontSize: 13 }}>
                    {closureRes.steps.map((s) => (
                      <li key={s.step}>{s.note}</li>
                    ))}
                  </ol>
                  <div className="text-sm row-wrap">
                    {unknownTargetAttrs.length > 0 ? (
                      <span className="chip chip-warning">
                        <WarningCircle size={14} weight="fill" aria-hidden="true" />
                        Chứa thuộc tính ngoài lược đồ R: {formatAttrSet(unknownTargetAttrs)}
                      </span>
                    ) : isTargetSuperkey ? (
                      <span className="chip chip-success">
                        <CheckCircle size={14} weight="fill" aria-hidden="true" />
                        Là siêu khóa của R (bao đóng bằng toàn bộ R)
                      </span>
                    ) : (
                      <span className="chip">
                        Không phải siêu khóa (thiếu {formatAttrSet(missingFromClosure)})
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-sm muted">Nhập tập thuộc tính X để tính bao đóng.</div>
              )}
            </section>

            <section className="card stack">
              <strong>Phủ tối thiểu & Phủ chuẩn tắc</strong>
              <div className="exp-block">
                <div className="exp-block-label">Phủ tối thiểu (vế phải đơn - Elmasri)</div>
                <div className="mono text-sm">
                  {analysis.minimalCover.length > 0
                    ? `{ ${analysis.minimalCover.map(formatFd).join(', ')} }`
                    : '∅'}
                </div>
              </div>
              <div className="exp-block">
                <div className="exp-block-label">Phủ chuẩn tắc (gộp vế trái - Silberschatz)</div>
                <div className="mono text-sm">
                  {analysis.canonicalCover.length > 0
                    ? `{ ${analysis.canonicalCover.map(formatFd).join(', ')} }`
                    : '∅'}
                </div>
              </div>
            </section>
          </div>

          {/* Right: Candidate Keys + Normal Forms + BCNF Decomp */}
          <div className="stack">
            <section className="card stack">
              <div className="row-between">
                <strong>Tìm khóa ứng viên của R({analysis.attributes.join(', ')})</strong>
                <span className="chip chip-success mono">{analysis.candidateKeys.length} khóa</span>
              </div>

              <div className="text-sm stack" style={{ gap: 6 }}>
                <div>
                  <span className="muted">Tập nguồn TN (bắt buộc trong mọi khóa): </span>
                  <code className="mono">
                    {analysis.sourceAttrs.length ? formatAttrSet(analysis.sourceAttrs) : '∅'}
                  </code>
                </div>
                <div>
                  <span className="muted">Tập trung gian TG (ở cả 2 vế): </span>
                  <code className="mono">
                    {analysis.middleAttrs.length ? formatAttrSet(analysis.middleAttrs) : '∅'}
                  </code>
                </div>
                <div>
                  <span className="muted">Chỉ ở vế phải (không cần thêm vào khóa): </span>
                  <code className="mono">
                    {analysis.rhsOnlyAttrs.length ? formatAttrSet(analysis.rhsOnlyAttrs) : '∅'}
                  </code>
                </div>
              </div>

              <div className="exp-block">
                <div className="exp-block-label">Tập khóa ứng viên</div>
                <div className="row-wrap">
                  {analysis.candidateKeys.map((k) => (
                    <span
                      key={k.join('')}
                      className="chip chip-accent mono"
                      style={{ fontWeight: 700 }}
                    >
                      {formatAttrCompact(k)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-sm row-wrap" style={{ gap: 12 }}>
                <span>
                  Thuộc tính khóa (prime):{' '}
                  <code className="mono">{formatAttrSet(analysis.primeAttrs)}</code>
                </span>
                <span>
                  Không khóa:{' '}
                  <code className="mono">
                    {analysis.nonPrimeAttrs.length ? formatAttrSet(analysis.nonPrimeAttrs) : '∅'}
                  </code>
                </span>
              </div>
            </section>

            <section className="card stack">
              <div className="row-between">
                <strong>Kiểm tra Dạng chuẩn (giả sử đã ở 1NF)</strong>
                <span className="chip chip-accent mono" style={{ fontWeight: 700, fontSize: 13 }}>
                  Cao nhất: {analysis.highestNF}
                </span>
              </div>

              <div className="exp-block">
                <div className="exp-block-label">
                  2NF {analysis.violations2NF.length === 0 ? '(ĐẠT)' : '(VI PHẠM)'}
                </div>
                {analysis.violations2NF.length === 0 ? (
                  <div className="text-sm" style={{ color: 'var(--success)' }}>
                    Không có thuộc tính không khóa nào phụ thuộc bộ phận vào 1 phần khóa ứng viên.
                  </div>
                ) : (
                  <ul className="exp-steps mono" style={{ fontSize: 13 }}>
                    {analysis.violations2NF.map((v, i) => (
                      <li key={i}>
                        {formatAttrCompact(v.lhs)} → {v.rhsAttr} (vế trái là tập con thực sự của
                        khóa {formatAttrCompact(v.key)})
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="exp-block">
                <div className="exp-block-label">
                  3NF {analysis.violations3NF.length === 0 ? '(ĐẠT)' : '(VI PHẠM)'}
                </div>
                {analysis.violations3NF.length === 0 ? (
                  <div className="text-sm" style={{ color: 'var(--success)' }}>
                    Mọi FD không tầm thường X → A đều có X là siêu khóa hoặc A là thuộc tính khóa.
                  </div>
                ) : (
                  <ul className="exp-steps mono" style={{ fontSize: 13 }}>
                    {analysis.violations3NF.map((v, i) => (
                      <li key={i}>
                        {formatAttrCompact(v.lhs)} → {v.rhsAttr} ({formatAttrCompact(v.lhs)} không
                        là siêu khóa và {v.rhsAttr} không phải thuộc tính khóa)
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="exp-block">
                <div className="exp-block-label">
                  BCNF {analysis.violationsBCNF.length === 0 ? '(ĐẠT)' : '(VI PHẠM)'}
                </div>
                {analysis.violationsBCNF.length === 0 ? (
                  <div className="text-sm" style={{ color: 'var(--success)' }}>
                    Mọi FD không tầm thường đều có vế trái là siêu khóa.
                  </div>
                ) : (
                  <ul className="exp-steps mono" style={{ fontSize: 13 }}>
                    {analysis.violationsBCNF.map((v, i) => (
                      <li key={i}>
                        {formatAttrCompact(v.lhs)} → {v.rhsAttr} ({formatAttrCompact(v.lhs)} không
                        là siêu khóa)
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {analysis.highestNF !== 'BCNF' && (
                <div className="exp-block">
                  <div className="exp-block-label">Gợi ý phân rã không mất mát về BCNF</div>
                  <div className="row-wrap mono text-sm">
                    {analysis.bcnfDecomposition.map((rel, i) => (
                      <span key={i} className="chip">
                        R{i + 1}({rel.attributes.join(', ')})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
