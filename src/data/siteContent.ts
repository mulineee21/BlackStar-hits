import type { BandMember } from './bandData';

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  description: string;
  location: string;
  year: string;
  cameraNote: string;
}

export interface BandSectionContent {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  members: BandMember[];
}

export interface MusicTrack {
  id: string;
  number: string;
  title: string;
  originalArtist: string;
  year?: string;
  tuning?: string;
  bpm?: number;
  soundcloudUrl: string;
}

export interface MusicChapter {
  id: string;
  index: string;
  decade: string;
  title: string;
  subtitle: string;
  description: string;
  vinylLabel: string;
  tracks: MusicTrack[];
}

export interface SiteContent {
  heroImage: string;
  band: BandSectionContent;
  gallery: GalleryPhoto[];
  setlist: MusicChapter[];
}

export function isSiteContent(value: unknown): value is SiteContent {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const content = value as Record<string, unknown>;
  if (!isImagePath(content.heroImage)) return false;
  if (!Array.isArray(content.setlist) || content.setlist.length !== 3) return false;
  const chapterIds = new Set<string>();
  if (
    !content.setlist.every((item) => {
      if (!isMusicChapter(item)) return false;
      if (chapterIds.has(item.id)) return false;
      chapterIds.add(item.id);
      return true;
    })
  ) {
    return false;
  }

  const band = content.band;
  if (typeof band !== 'object' || band === null || Array.isArray(band)) return false;
  const section = band as Record<string, unknown>;
  if (
    !isText(section.eyebrow, 120) ||
    !isText(section.title, 160) ||
    !isText(section.highlight, 100) ||
    !isText(section.description, 1000) ||
    !Array.isArray(section.members) ||
    section.members.length === 0 ||
    section.members.length > 30 ||
    !section.members.every(isBandMember)
  ) {
    return false;
  }

  if (!Array.isArray(content.gallery) || content.gallery.length > 200) return false;
  const ids = new Set<string>();
  return content.gallery.every((item) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return false;
    const photo = item as Record<string, unknown>;
    if (
      !isId(photo.id) ||
      ids.has(photo.id) ||
      !isImagePath(photo.src) ||
      !isText(photo.title, 120) ||
      !isText(photo.description, 1000) ||
      !isText(photo.location, 120) ||
      !isText(photo.year, 30) ||
      !isText(photo.cameraNote, 160)
    ) {
      return false;
    }
    ids.add(photo.id);
    return true;
  });
}

function isBandMember(value: unknown): value is BandMember {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const member = value as Record<string, unknown>;
  return (
    isId(member.id) &&
    isText(member.name, 120) &&
    (member.alias === undefined || typeof member.alias === 'string' && member.alias.length <= 120) &&
    isText(member.role, 120) &&
    isText(member.eraNote, 160) &&
    isText(member.bio, 2000) &&
    Array.isArray(member.gear) &&
    member.gear.length <= 30 &&
    member.gear.every((item) => isText(item, 180)) &&
    isText(member.influences, 240) &&
    (member.image === undefined || isImagePath(member.image)) &&
    (member.imageAlt === undefined || typeof member.imageAlt === 'string' && member.imageAlt.length <= 200) &&
    typeof member.accentColor === 'string' &&
    /^#[0-9a-f]{6}$/i.test(member.accentColor) &&
    ['photo', 'guitar-svg', 'drums-svg'].includes(String(member.visualType))
  );
}

function isMusicChapter(value: unknown): value is MusicChapter {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const chapter = value as Record<string, unknown>;
  if (
    !isId(chapter.id) ||
    !isText(chapter.index, 20) ||
    !isText(chapter.decade, 60) ||
    !isText(chapter.title, 160) ||
    !isText(chapter.subtitle, 160) ||
    !isText(chapter.description, 1000) ||
    !isText(chapter.vinylLabel, 100) ||
    !Array.isArray(chapter.tracks) ||
    chapter.tracks.length > 100
  ) {
    return false;
  }

  const trackIds = new Set<string>();
  const trackNumbers = new Set<string>();
  return chapter.tracks.every((item) => {
    if (!isMusicTrack(item)) return false;
    if (trackIds.has(item.id) || trackNumbers.has(item.number)) return false;
    trackIds.add(item.id);
    trackNumbers.add(item.number);
    return true;
  });
}

function isMusicTrack(value: unknown): value is MusicTrack {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const track = value as Record<string, unknown>;
  return (
    isId(track.id) &&
    isText(track.number, 20) &&
    isText(track.title, 120) &&
    isText(track.originalArtist, 120) &&
    (track.year === undefined || track.year === '' || isText(track.year, 30)) &&
    (track.tuning === undefined || track.tuning === '' || isText(track.tuning, 80)) &&
    (track.bpm === undefined ||
      track.bpm === 0 ||
      typeof track.bpm === 'number' &&
      Number.isInteger(track.bpm) &&
      track.bpm >= 1 &&
      track.bpm <= 400) &&
    typeof track.soundcloudUrl === 'string' &&
    track.soundcloudUrl.length <= 2000 &&
    (track.soundcloudUrl === '' || isSoundCloudTrackUrl(track.soundcloudUrl))
  );
}

export function isSoundCloudTrackUrl(value: string): boolean {
  try {
    const url = new URL(value);
    const allowedHosts = ['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com'];
    const isShortLink = url.hostname === 'on.soundcloud.com';
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      (allowedHosts.includes(url.hostname) || isShortLink) &&
      url.pathname.split('/').filter(Boolean).length >= (isShortLink ? 1 : 2)
    );
  } catch {
    return false;
  }
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function isImagePath(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^(?:img|uploads)\/[A-Za-z0-9._-]+$/.test(value) &&
    !value.includes('..')
  );
}
