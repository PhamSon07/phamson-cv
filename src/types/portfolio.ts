export type ContactIconId =
  'email' | 'github' | 'itch' | 'discord' | 'youtube' | 'facebook' | 'globe';

export interface ContactLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  icon: ContactIconId;
  configured: boolean;
}

export interface FocusArea {
  label: string;
  detail: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface ProfileData {
  name: string;
  handle: string;
  domain: string;
  role: string;
  location: string;
  availability: string;
  email: string;
  avatarInitials: string;
  avatarUrl: string;
  bio: string;
  extendedBio: string;
  focusAreas: FocusArea[];
  skills: SkillGroup[];
  contactLinks: ContactLink[];
}

export type WorkKind = 'game' | 'project';
export type WorkStatus = 'released' | 'demo' | 'in-progress';
export type CoverStyle =
  'vector-arena' | 'sky-ribbon' | 'warm-glow' | 'deep-aqua' | 'runtime-console' | 'sage-field';
export type CardVariant = 'standard' | 'bleed';
export type WorkLinkKind = 'download' | 'source' | 'play' | 'docs';

export interface WorkLink {
  label: string;
  url: string;
  kind: WorkLinkKind;
  configured: boolean;
}

export interface PlayableConfig {
  mode: 'none' | 'builtin-vector-dodge' | 'iframe';
  embedUrl?: string;
  aspectRatio?: string;
  note?: string;
}

export interface WorkItem {
  id: string;
  kind: WorkKind;
  title: string;
  tagline: string;
  description: string;
  year: string;
  version: string;
  status: WorkStatus;
  featured: boolean;
  isSample: boolean;
  cardVariant: CardVariant;
  engineOrStack: string[];
  tags: string[];
  coverStyle: CoverStyle;
  coverImage: string;
  highlights: string[];
  controlsOrInstall: string[];
  playable: PlayableConfig;
  links: WorkLink[];
}

export type KindFilter = 'all' | WorkKind | 'playable';

export interface CatalogFilterState {
  kind: KindFilter;
  tag: string | null;
  query: string;
}
