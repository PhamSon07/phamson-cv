import { describe, expect, it } from 'vitest';
import profileJson from '../data/profile.json';
import projectsJson from '../data/projects.json';
import gamesJson from '../data/games.json';
import type { ProfileData, WorkItem } from '../types/portfolio';
import {
  collectTags,
  filterWorks,
  isSafeHref,
  mergeCatalog,
  normalizeSearchText,
  validateProfile,
  validateWorks,
} from './catalog';

const profile = profileJson as ProfileData;
const projects = projectsJson as WorkItem[];
const games = gamesJson as WorkItem[];

describe('catalog safety and schema validation', () => {
  it('accepts safe URLs and rejects unsafe protocols', () => {
    expect(isSafeHref('https://phamson.cv')).toBe(true);
    expect(isSafeHref('mailto:admin@phamson.cv')).toBe(true);
    expect(isSafeHref('/games/demo/index.html')).toBe(true);

    expect(isSafeHref('')).toBe(false);
    expect(isSafeHref('javascript:alert(1)')).toBe(false);
    expect(isSafeHref('data:text/html,<h1>x</h1>')).toBe(false);
    expect(isSafeHref('//evil.example/x')).toBe(false);
  });

  it('validates bundled profile.json, projects.json and games.json without errors', () => {
    expect(validateProfile(profile)).toEqual([]);
    expect(validateWorks([...projects, ...games])).toEqual([]);
  });

  it('flags configured contact links with invalid URLs and duplicate IDs', () => {
    const brokenProfile: ProfileData = {
      ...profile,
      contactLinks: [
        {
          id: 'bad',
          label: 'Bad',
          handle: 'x',
          url: 'javascript:void(0)',
          icon: 'globe',
          configured: true,
        },
      ],
    };
    expect(validateProfile(brokenProfile).length).toBe(1);

    const dupItems = [games[0], { ...games[0] }];
    expect(validateWorks(dupItems).some((msg) => msg.includes('duplicate'))).toBe(true);
  });
});

describe('catalog merging and filtering', () => {
  const merged = mergeCatalog(projects, games);

  it('places featured items ahead of non-featured items', () => {
    expect(merged.length).toBe(projects.length + games.length);
    const firstNonFeaturedIndex = merged.findIndex((item) => !item.featured);
    if (firstNonFeaturedIndex !== -1) {
      expect(merged.slice(0, firstNonFeaturedIndex).every((item) => item.featured)).toBe(true);
    }
  });

  it('filters by kind, tag and Vietnamese diacritic-insensitive search query', () => {
    const onlyGames = filterWorks(merged, { kind: 'game', tag: null, query: '' });
    expect(onlyGames.every((item) => item.kind === 'game')).toBe(true);

    const onlyPlayable = filterWorks(merged, { kind: 'playable', tag: null, query: '' });
    expect(onlyPlayable.length).toBeGreaterThan(0);
    expect(onlyPlayable.every((item) => item.playable.mode !== 'none')).toBe(true);

    const diacriticQuery = filterWorks(merged, { kind: 'all', tag: null, query: 'du an' });
    expect(diacriticQuery.length).toBeGreaterThan(0);

    expect(normalizeSearchText('Đang Phát Triển')).toBe('dang phat trien');

    const canvasTag = filterWorks(merged, { kind: 'all', tag: 'Arcade', query: '' });
    expect(canvasTag.map((item) => item.id)).toContain('vector-dodge-demo');
  });

  it('collects tag counts accurately', () => {
    const tags = collectTags(merged);
    expect(tags.length).toBeGreaterThan(0);
    expect(tags.every((entry) => entry.count >= 1)).toBe(true);
  });
});
