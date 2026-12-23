export interface FunctionalDependency {
  lhs: string[];
  rhs: string[];
}

export interface ClosureStep {
  step: number;
  current: string[];
  appliedFd?: FunctionalDependency;
  added?: string[];
  note: string;
}

export interface ClosureResult {
  input: string[];
  closure: string[];
  steps: ClosureStep[];
}

export interface Violation2NF {
  lhs: string[];
  rhsAttr: string;
  key: string[];
}

export interface ViolationNF {
  lhs: string[];
  rhsAttr: string;
}

export interface BcnfRelation {
  attributes: string[];
  fds: FunctionalDependency[];
}

export interface SchemaAnalysis {
  attributes: string[];
  fds: FunctionalDependency[];
  sourceAttrs: string[];
  rhsOnlyAttrs: string[];
  middleAttrs: string[];
  candidateKeys: string[][];
  primeAttrs: string[];
  nonPrimeAttrs: string[];
  minimalCover: FunctionalDependency[];
  canonicalCover: FunctionalDependency[];
  highestNF: '1NF' | '2NF' | '3NF' | 'BCNF';
  violations2NF: Violation2NF[];
  violations3NF: ViolationNF[];
  violationsBCNF: ViolationNF[];
  bcnfDecomposition: BcnfRelation[];
}

function uniqueSorted(items: Iterable<string>): string[] {
  return Array.from(new Set(items)).sort();
}

function isSubset(sub: readonly string[], sup: ReadonlySet<string>): boolean {
  return sub.every((a) => sup.has(a));
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const sa = uniqueSorted(a);
  const sb = uniqueSorted(b);
  return sa.every((v, i) => v === sb[i]);
}

export function formatAttrSet(attrs: readonly string[]): string {
  return `{${uniqueSorted(attrs).join(', ')}}`;
}

export function formatAttrCompact(attrs: readonly string[]): string {
  const sorted = uniqueSorted(attrs);
  const multiChar = sorted.some((a) => a.length > 1);
  return multiChar ? sorted.join(', ') : sorted.join('');
}

export function formatFd(fd: FunctionalDependency): string {
  return `${formatAttrCompact(fd.lhs)} → ${formatAttrCompact(fd.rhs)}`;
}

export function parseAttributesInput(raw: string, knownAttributes?: readonly string[]): string[] {
  const cleaned = raw
    .trim()
    .replace(/^R\s*\(/i, '')
    .replace(/\)$/, '')
    .trim();
  if (!cleaned) return [];
  const knownMultiChar = (knownAttributes ?? []).some((a) => a.length > 1);
  const knownSet = new Set((knownAttributes ?? []).map((a) => a.toUpperCase()));
  if (
    cleaned.includes(',') ||
    cleaned.includes(' ') ||
    cleaned.includes(';') ||
    knownMultiChar ||
    knownSet.has(cleaned.toUpperCase())
  ) {
    const tokens = cleaned
      .split(/[\s,;]+/)
      .map((t) => t.trim().toUpperCase())
      .filter((t) => /^[A-Z][A-Z0-9_]*$/.test(t));
    return uniqueSorted(tokens);
  }
  const letters = cleaned.toUpperCase().match(/[A-Z]/g) ?? [];
  return uniqueSorted(letters);
}

function tokenizeSide(side: string, knownMultiChar: boolean): string[] {
  const trimmed = side
    .trim()
    .replace(/[{}()]/g, '')
    .trim();
  if (!trimmed) return [];
  const looksLikeNamedAttr =
    /^[A-Za-z][A-Za-z0-9_]*$/.test(trimmed) &&
    (/[0-9_]/.test(trimmed) || (/[A-Z]/.test(trimmed) && /[a-z]/.test(trimmed)));
  if (knownMultiChar || /[\s,]/.test(trimmed) || looksLikeNamedAttr) {
    return uniqueSorted(
      trimmed
        .split(/[\s,]+/)
        .map((t) => t.trim().toUpperCase())
        .filter((t) => /^[A-Z][A-Z0-9_]*$/.test(t)),
    );
  }
  return uniqueSorted(trimmed.toUpperCase().match(/[A-Z]/g) ?? []);
}

export function parseFdsInput(
  raw: string,
  attributes?: readonly string[],
): { fds: FunctionalDependency[]; errors: string[] } {
  const knownMultiChar = (attributes ?? []).some((a) => a.length > 1);
  const cleaned = raw
    .trim()
    .replace(/^F\s*=\s*/i, '')
    .replace(/^\{/, '')
    .replace(/\}$/, '');
  if (!cleaned) return { fds: [], errors: [] };

  const parts = cleaned
    .split(/[,\n;]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const fds: FunctionalDependency[] = [];
  const errors: string[] = [];

  for (const part of parts) {
    const biParts = part.split(/↔|<->/);
    if (biParts.length > 1) {
      if (biParts.length !== 2 || /→|->/.test(biParts[0]) || /→|->/.test(biParts[1])) {
        errors.push(`Cú pháp mũi tên không hợp lệ (chỉ dùng 1 mũi tên mỗi mục): "${part}"`);
        continue;
      }
      const lhs = tokenizeSide(biParts[0] ?? '', knownMultiChar);
      const rhs = tokenizeSide(biParts[1] ?? '', knownMultiChar);
      if (!lhs.length || !rhs.length) {
        errors.push(`Không đọc được phụ thuộc hàm hai chiều: "${part}"`);
        continue;
      }
      fds.push({ lhs, rhs }, { lhs: rhs, rhs: lhs });
    } else if (part.includes('→') || part.includes('->')) {
      const uniParts = part.split(/→|->/);
      if (uniParts.length !== 2) {
        errors.push(`Cú pháp mũi tên nối tiếp không hợp lệ (hãy tách bằng dấu phẩy): "${part}"`);
        continue;
      }
      const lhs = tokenizeSide(uniParts[0] ?? '', knownMultiChar);
      const rhs = tokenizeSide(uniParts[1] ?? '', knownMultiChar);
      if (!lhs.length || !rhs.length) {
        errors.push(`Không đọc được phụ thuộc hàm: "${part}"`);
        continue;
      }
      fds.push({ lhs, rhs });
    } else {
      errors.push(`Thiếu dấu mũi tên (-> hoặc →) ở mục: "${part}"`);
    }
  }

  return { fds, errors };
}

export function computeClosure(
  target: readonly string[],
  fds: readonly FunctionalDependency[],
): ClosureResult {
  const initial = uniqueSorted(target);
  const current = new Set<string>(initial);
  const steps: ClosureStep[] = [
    {
      step: 0,
      current: uniqueSorted(current),
      note: `Khởi tạo X⁽⁰⁾ = ${formatAttrSet(initial)}`,
    },
  ];

  let stepNum = 1;
  let changed = true;
  while (changed) {
    changed = false;
    for (const fd of fds) {
      if (isSubset(fd.lhs, current) && !isSubset(fd.rhs, current)) {
        const added = fd.rhs.filter((a) => !current.has(a));
        for (const a of added) current.add(a);
        const snap = uniqueSorted(current);
        steps.push({
          step: stepNum,
          current: snap,
          appliedFd: fd,
          added: uniqueSorted(added),
          note: `Áp dụng ${formatFd(fd)}: thêm ${formatAttrSet(added)} -> ${formatAttrSet(snap)}`,
        });
        stepNum += 1;
        changed = true;
      }
    }
  }

  return {
    input: initial,
    closure: uniqueSorted(current),
    steps,
  };
}

export function fdImpliedBy(
  fds: readonly FunctionalDependency[],
  lhs: readonly string[],
  rhs: readonly string[],
): boolean {
  const cl = new Set(computeClosure(lhs, fds).closure);
  return isSubset(rhs, cl);
}

export function findCandidateKeys(
  attributes: readonly string[],
  fds: readonly FunctionalDependency[],
): string[][] {
  const U = uniqueSorted(attributes);
  if (U.length === 0) return [];
  const allNonTrivialRhs = new Set<string>();
  for (const fd of fds) {
    for (const a of fd.rhs) {
      if (!fd.lhs.includes(a)) allNonTrivialRhs.add(a);
    }
  }
  const must = U.filter((a) => !allNonTrivialRhs.has(a));
  const rest = U.filter((a) => allNonTrivialRhs.has(a));

  const keys: string[][] = [];

  const checkCandidate = (cand: string[]) => {
    if (keys.some((k) => k.every((a) => cand.includes(a)))) return;
    const clSet = new Set(computeClosure(cand, fds).closure);
    if (U.every((a) => clSet.has(a))) {
      keys.push(uniqueSorted(cand));
    }
  };

  // BFS by subset size over 'rest' guarantees minimality
  const maxDepth = Math.min(rest.length, 12);
  const combine = (startIdx: number, targetLen: number, picked: string[]) => {
    if (picked.length === targetLen) {
      checkCandidate([...must, ...picked]);
      return;
    }
    for (let i = startIdx; i < rest.length; i += 1) {
      const nextCand = [...must, ...picked, rest[i]];
      // Prune branches that already contain an existing candidate key
      if (keys.some((k) => k.every((a) => nextCand.includes(a)))) continue;
      picked.push(rest[i]);
      combine(i + 1, targetLen, picked);
      picked.pop();
    }
  };

  for (let size = 0; size <= maxDepth; size += 1) {
    combine(0, size, []);
  }

  return keys.sort((a, b) => a.length - b.length || a.join('').localeCompare(b.join('')));
}

export function computeCovers(fds: readonly FunctionalDependency[]): {
  minimalCover: FunctionalDependency[];
  canonicalCover: FunctionalDependency[];
} {
  // 1. Decompose RHS to singletons and drop trivial FDs
  const atomic: FunctionalDependency[] = [];
  for (const fd of fds) {
    for (const a of uniqueSorted(fd.rhs)) {
      if (fd.lhs.includes(a)) continue;
      const lhsSorted = uniqueSorted(fd.lhs);
      const exists = atomic.some((x) => sameSet(x.lhs, lhsSorted) && x.rhs[0] === a);
      if (!exists) atomic.push({ lhs: lhsSorted, rhs: [a] });
    }
  }

  // 2. Remove extraneous attributes on LHS
  const reduced: FunctionalDependency[] = [];
  for (const fd of atomic) {
    let curLhs = [...fd.lhs];
    if (curLhs.length > 1) {
      for (const a of [...curLhs]) {
        const trial = curLhs.filter((x) => x !== a);
        if (trial.length > 0 && fdImpliedBy(atomic, trial, fd.rhs)) {
          curLhs = trial;
        }
      }
    }
    const sortedLhs = uniqueSorted(curLhs);
    const exists = reduced.some((x) => sameSet(x.lhs, sortedLhs) && x.rhs[0] === fd.rhs[0]);
    if (!exists) reduced.push({ lhs: sortedLhs, rhs: [...fd.rhs] });
  }

  // 3. Remove redundant FDs
  const minimal = [...reduced];
  let idx = 0;
  while (idx < minimal.length) {
    const target = minimal[idx];
    const without = minimal.filter((_, i) => i !== idx);
    if (fdImpliedBy(without, target.lhs, target.rhs)) {
      minimal.splice(idx, 1);
    } else {
      idx += 1;
    }
  }

  // 4. Union same LHS for Silberschatz canonical cover
  const grouped = new Map<string, { lhs: string[]; rhs: Set<string> }>();
  for (const fd of minimal) {
    const key = fd.lhs.join('|');
    const entry = grouped.get(key) ?? { lhs: fd.lhs, rhs: new Set<string>() };
    for (const a of fd.rhs) entry.rhs.add(a);
    grouped.set(key, entry);
  }
  const canonical: FunctionalDependency[] = Array.from(grouped.values()).map((g) => ({
    lhs: g.lhs,
    rhs: uniqueSorted(g.rhs),
  }));

  return { minimalCover: minimal, canonicalCover: canonical };
}

function projectFdsOnto(
  subAttrs: readonly string[],
  allFds: readonly FunctionalDependency[],
): FunctionalDependency[] {
  const subSet = new Set(subAttrs);
  const projected: FunctionalDependency[] = [];
  const n = subAttrs.length;
  // For schemas up to 10 attrs in a sub-relation, exact projection via closure of non-empty subsets
  const limit = Math.min(n, 10);
  const totalMasks = 1 << limit;
  for (let mask = 1; mask < totalMasks; mask += 1) {
    const lhs: string[] = [];
    for (let i = 0; i < limit; i += 1) {
      if (mask & (1 << i)) lhs.push(subAttrs[i]);
    }
    const cl = computeClosure(lhs, allFds).closure;
    const rhs = cl.filter((a) => subSet.has(a) && !lhs.includes(a));
    if (rhs.length > 0) {
      projected.push({ lhs, rhs });
    }
  }
  // When a sub-relation exceeds 10 attributes, also test every explicit FD LHS contained in subAttrs
  if (n > 10) {
    for (const fd of allFds) {
      if (fd.lhs.length > 0 && fd.lhs.every((a) => subSet.has(a))) {
        const cl = computeClosure(fd.lhs, allFds).closure;
        const rhs = cl.filter((a) => subSet.has(a) && !fd.lhs.includes(a));
        if (rhs.length > 0) {
          projected.push({ lhs: uniqueSorted(fd.lhs), rhs });
        }
      }
    }
  }
  return computeCovers(projected).canonicalCover;
}

export function decomposeBCNF(
  attributes: readonly string[],
  fds: readonly FunctionalDependency[],
): BcnfRelation[] {
  const U = uniqueSorted(attributes);
  if (U.length <= 2) {
    return [{ attributes: U, fds: projectFdsOnto(U, fds) }];
  }

  const queue: string[][] = [U];
  const result: BcnfRelation[] = [];
  let guard = 0;

  while (queue.length > 0 && guard < 32) {
    guard += 1;
    const rel = queue.shift()!;
    const relFds = projectFdsOnto(rel, fds);
    const relKeys = findCandidateKeys(rel, relFds);

    const violatingFds = relFds.filter(
      (fd) => !relKeys.some((k) => k.every((a) => fd.lhs.includes(a))),
    );

    // Prefer a sink violating FD whose RHS does not feed the LHS of another violating FD
    // (helps preserve dependencies such as splitting B->C before A->B in A->B->C).
    const violating =
      violatingFds.find(
        (cand) =>
          !violatingFds.some(
            (other) => other !== cand && cand.rhs.some((a) => other.lhs.includes(a)),
          ),
      ) ??
      violatingFds[0] ??
      null;

    if (!violating) {
      result.push({ attributes: rel, fds: relFds });
    } else {
      const r1 = uniqueSorted([...violating.lhs, ...violating.rhs]);
      const rhsOnly = violating.rhs.filter((a) => !violating!.lhs.includes(a));
      const r2 = uniqueSorted(rel.filter((a) => !rhsOnly.includes(a)));
      if (r1.length < rel.length && r2.length < rel.length) {
        queue.push(r1, r2);
      } else {
        result.push({ attributes: rel, fds: relFds });
      }
    }
  }

  // Never silently drop remaining relations if the iteration guard is reached
  while (queue.length > 0) {
    const rel = queue.shift()!;
    result.push({ attributes: rel, fds: projectFdsOnto(rel, fds) });
  }

  return result;
}

export function analyzeSchema(
  attributesInput: readonly string[],
  fds: readonly FunctionalDependency[],
): SchemaAnalysis {
  const inferred = new Set<string>(attributesInput);
  for (const fd of fds) {
    for (const a of fd.lhs) inferred.add(a);
    for (const a of fd.rhs) inferred.add(a);
  }
  const attributes = uniqueSorted(inferred);

  const allLhs = new Set<string>();
  const allRhs = new Set<string>();
  for (const fd of fds) {
    const nonTrivialRhs = fd.rhs.filter((a) => !fd.lhs.includes(a));
    if (nonTrivialRhs.length === 0) continue;
    for (const a of fd.lhs) allLhs.add(a);
    for (const a of nonTrivialRhs) allRhs.add(a);
  }

  const sourceAttrs = attributes.filter((a) => !allRhs.has(a));
  const rhsOnlyAttrs = attributes.filter((a) => allRhs.has(a) && !allLhs.has(a));
  const middleAttrs = attributes.filter((a) => allLhs.has(a) && allRhs.has(a));

  const candidateKeys = findCandidateKeys(attributes, fds);
  const primeSet = new Set<string>(candidateKeys.flat());
  const primeAttrs = uniqueSorted(primeSet);
  const nonPrimeAttrs = attributes.filter((a) => !primeSet.has(a));

  const atomicFds: Array<{ lhs: string[]; rhsAttr: string }> = [];
  for (const fd of fds) {
    const lhsSorted = uniqueSorted(fd.lhs);
    for (const a of uniqueSorted(fd.rhs)) {
      if (lhsSorted.includes(a)) continue;
      if (!atomicFds.some((x) => sameSet(x.lhs, lhsSorted) && x.rhsAttr === a)) {
        atomicFds.push({ lhs: lhsSorted, rhsAttr: a });
      }
    }
  }

  // Exact 2NF check over F+: check closures of proper subsets of every candidate key
  const violations2NF: Violation2NF[] = [];
  if (nonPrimeAttrs.length > 0) {
    for (const key of candidateKeys) {
      if (key.length < 2) continue;
      const recordedForKey = new Map<string, string[][]>();

      const recordPartial = (lhs: string[], rhsAttr: string) => {
        const existingForAttr = recordedForKey.get(rhsAttr) ?? [];
        if (existingForAttr.some((prev) => prev.every((a) => lhs.includes(a)))) {
          return;
        }
        existingForAttr.push(lhs);
        recordedForKey.set(rhsAttr, existingForAttr);
        if (!violations2NF.some((v) => sameSet(v.lhs, lhs) && v.rhsAttr === rhsAttr)) {
          violations2NF.push({ lhs, rhsAttr, key });
        }
      };

      if (key.length <= 10) {
        // Test proper non-empty subsets in increasing cardinality to find minimal partial LHS
        const testBySize = (start: number, targetLen: number, picked: string[]) => {
          if (picked.length === targetLen) {
            const clSet = new Set(computeClosure(picked, fds).closure);
            for (const np of nonPrimeAttrs) {
              if (clSet.has(np)) {
                recordPartial([...picked], np);
              }
            }
            return;
          }
          for (let i = start; i < key.length; i += 1) {
            picked.push(key[i]);
            testBySize(i + 1, targetLen, picked);
            picked.pop();
          }
        };
        for (let size = 1; size < key.length; size += 1) {
          testBySize(0, size, []);
        }
      } else {
        // For very large keys (>10 attrs), checking maximal proper subsets K \ {k_i} is O(|K|)
        // and mathematically necessary & sufficient to detect every non-prime partial dependency
        for (let i = 0; i < key.length; i += 1) {
          const subset = key.filter((_, idx) => idx !== i);
          const clSet = new Set(computeClosure(subset, fds).closure);
          for (const np of nonPrimeAttrs) {
            if (clSet.has(np)) {
              recordPartial(subset, np);
            }
          }
        }
      }
    }
  }

  const violations3NF: ViolationNF[] = [];
  const violationsBCNF: ViolationNF[] = [];

  for (const { lhs, rhsAttr } of atomicFds) {
    const isSuperkey = candidateKeys.some((k) => k.every((a) => lhs.includes(a)));
    const isPrime = primeSet.has(rhsAttr);

    if (!isSuperkey && !isPrime) {
      violations3NF.push({ lhs, rhsAttr });
    }
    if (!isSuperkey) {
      violationsBCNF.push({ lhs, rhsAttr });
    }
  }

  let highestNF: SchemaAnalysis['highestNF'] = 'BCNF';
  if (violations2NF.length > 0) highestNF = '1NF';
  else if (violations3NF.length > 0) highestNF = '2NF';
  else if (violationsBCNF.length > 0) highestNF = '3NF';

  const { minimalCover, canonicalCover } = computeCovers(fds);
  const bcnfDecomposition =
    highestNF === 'BCNF' ? [{ attributes, fds: canonicalCover }] : decomposeBCNF(attributes, fds);

  return {
    attributes,
    fds: [...fds],
    sourceAttrs,
    rhsOnlyAttrs,
    middleAttrs,
    candidateKeys,
    primeAttrs,
    nonPrimeAttrs,
    minimalCover,
    canonicalCover,
    highestNF,
    violations2NF,
    violations3NF,
    violationsBCNF,
    bcnfDecomposition,
  };
}
