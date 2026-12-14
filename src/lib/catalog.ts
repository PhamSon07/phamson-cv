import type { CatalogFilterState, ProfileData, WorkItem } from '../types/portfolio';

const SAFE_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

export function isSafeHref(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return SAFE_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export function normalizeSearchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

export function mergeCatalog(projects: WorkItem[], games: WorkItem[]): WorkItem[] {
  return [...games, ...projects].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    const yearDiff = Number(b.year) - Number(a.year);
    if (!Number.isNaN(yearDiff) && yearDiff !== 0) {
      return yearDiff;
    }
    return a.title.localeCompare(b.title, 'vi');
  });
}

export function filterWorks(items: WorkItem[], filter: CatalogFilterState): WorkItem[] {
  const normalizedQuery = normalizeSearchText(filter.query);

  return items.filter((item) => {
    if (filter.kind === 'playable') {
      if (item.playable.mode === 'none') {
        return false;
      }
    } else if (filter.kind !== 'all' && item.kind !== filter.kind) {
      return false;
    }
    if (filter.tag && !item.tags.includes(filter.tag)) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = normalizeSearchText(
      [item.title, item.tagline, item.description, ...item.tags, ...item.engineOrStack].join(' '),
    );
    return haystack.includes(normalizedQuery);
  });
}

export interface TagCount {
  tag: string;
  count: number;
}

export function collectTags(items: WorkItem[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const tag of item.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'vi'));
}

export function validateProfile(profile: ProfileData): string[] {
  const errors: string[] = [];
  if (!profile.name.trim()) {
    errors.push('profile.name must not be empty');
  }
  if (!profile.email.includes('@')) {
    errors.push('profile.email must be a valid email address');
  }
  for (const link of profile.contactLinks) {
    if (link.configured && !isSafeHref(link.url)) {
      errors.push(`contactLink "${link.id}" is marked configured but has an invalid URL`);
    }
  }
  return errors;
}

export function validateWorks(items: WorkItem[]): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  for (const item of items) {
    if (!item.id.trim()) {
      errors.push('work item id must not be empty');
    } else if (seenIds.has(item.id)) {
      errors.push(`duplicate work item id "${item.id}"`);
    } else {
      seenIds.add(item.id);
    }
    if (!item.title.trim()) {
      errors.push(`work item "${item.id}" must have a title`);
    }
    if (item.playable.mode === 'iframe' && !isSafeHref(item.playable.embedUrl ?? '')) {
      errors.push(`work item "${item.id}" uses iframe mode without a safe embedUrl`);
    }
    for (const link of item.links) {
      if (link.configured && !isSafeHref(link.url)) {
        errors.push(`work item "${item.id}" link "${link.label}" has an invalid URL`);
      }
    }
  }
  return errors;
}
