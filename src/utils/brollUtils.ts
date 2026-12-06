import type { ContentItem, ReusableBRollShot } from '../types/content';
import { sortItemsChronologically } from './calendarUtils';

export interface VideoBRollEntry {
  item: ContentItem;
  shotText: string;
  scenes: string[];
  isVideoFormat: boolean;
}

export type BRollTimeWindow = 'next7' | 'next30' | 'upcoming' | 'all';
export type BRollFilmingFilter = 'all' | 'pending' | 'filmed';

export interface BRollFilterOptions {
  window: BRollTimeWindow;
  todayIso: string;
  format: string;
  series: string;
  filmingStatus: BRollFilmingFilter;
  search: string;
  filmedPostIds: Set<string>;
}

const VIDEO_FORMAT_PATTERN = /(reel|story|stories|short|video|vlog|tiktok)/i;
const SHOT_FIELD_PATTERN = /(shot\s*list|b-?roll|visual|camera|scene|filming)/i;

export const DEFAULT_REUSABLE_BROLL_SHOTS: ReusableBRollShot[] = [
  {
    id: 'oyt-broll-01',
    category: 'Desk & Cozy Lifestyle',
    title: 'Morning coffee pour beside open undated notebook',
    description: 'Slow vertical shot pouring iced or hot coffee next to an open OYT spread in soft morning window light.',
    framingTip: '45° desk angle · natural side window light · 60fps for gentle slow-mo',
    pairedWith: 'My Real Life · Daily Stories · Morning Reels',
    filmed: false,
  },
  {
    id: 'oyt-broll-02',
    category: 'Desk & Cozy Lifestyle',
    title: 'Slow tactile page flip across 120 GSM paper',
    description: 'Thumb flipping slowly through thick undated pages so viewers hear the crisp paper sound (ASMR-friendly).',
    framingTip: 'Overhead tight close-up · keep original room audio',
    pairedWith: 'Building OYT · Paper Quality Hooks · Aesthetic B-Roll Loops',
    filmed: false,
  },
  {
    id: 'oyt-broll-03',
    category: 'Desk & Cozy Lifestyle',
    title: 'Pen uncapping & writing 3 anchor priorities',
    description: 'Clean overhead shot uncapping a black gel pen and writing 3 realistic tasks on a quiet morning page.',
    framingTip: 'Top-down tripod · pastel stationery props at corners',
    pairedWith: 'One Page, One Problem · Make It Yours',
    filmed: false,
  },
  {
    id: 'oyt-broll-04',
    category: 'Paper, Pen & Print Tests',
    title: 'Gel pen, fineliner & pastel highlighter swatch test',
    description: 'Live stroke test using Indian favourites (gel pen, brush pen, pastel highlighter) across 100 GSM vs 120 GSM sheets.',
    framingTip: 'Tight macro frame · flip the page immediately to prove zero bleed-through',
    pairedWith: 'Building OYT · Stationery Enthusiast Reels',
    filmed: false,
  },
  {
    id: 'oyt-broll-05',
    category: 'Paper, Pen & Print Tests',
    title: 'Lay-flat binding test (no hand holding pages down)',
    description: 'Open the prototype flat on the desk, let go with both hands, and write near the inner margin effortlessly.',
    framingTip: 'Eye-level + overhead cut · emphasize flat spine',
    pairedWith: 'Building OYT · Print vs PDF Comparisons',
    filmed: false,
  },
  {
    id: 'oyt-broll-06',
    category: 'Paper, Pen & Print Tests',
    title: 'Swapping modular sections in & out',
    description: 'Hands removing an unused tracker page and clipping in a Finance + Wellness + Study mix instead.',
    framingTip: 'Overhead clean surface · crisp snap sound',
    pairedWith: 'Make It Yours · Interior-First Customization',
    filmed: false,
  },
  {
    id: 'oyt-broll-07',
    category: 'Planning & Sunday Resets',
    title: '10-minute Sunday Reset overhead timelapse',
    description: 'Speed-ramped clip showing a messy brain dump turning into 3 calm priorities for the week ahead.',
    framingTip: 'Overhead tripod · 4x speed · cup of chai or candle in frame',
    pairedWith: 'Save-This Map · Sunday Reset Reels · Stories',
    filmed: false,
  },
  {
    id: 'oyt-broll-08',
    category: 'Planning & Sunday Resets',
    title: 'Moving unfinished tasks forward with zero guilt',
    description: 'Calmly drawing a neat arrow next to two unchecked Friday tasks and copying them onto Monday’s undated box.',
    framingTip: 'Close-up hand movement · pair with Zero Guilt voiceover',
    pairedWith: 'Restart Anytime · Overwhelmed Professionals',
    filmed: false,
  },
  {
    id: 'oyt-broll-09',
    category: 'Planning & Sunday Resets',
    title: 'Shutting laptop on Friday + closing notebook',
    description: 'Satisfying end-of-week transition: closing laptop lid, ticking one small win, resting pen on closed cover.',
    framingTip: 'Medium side shot · warm golden-hour desk lighting',
    pairedWith: 'My Real Life · Friday Desk Reset',
    filmed: false,
  },
  {
    id: 'oyt-broll-10',
    category: '90-Day Habit & Evening Check-In',
    title: '9:00 PM warm desk lamp evening check-in',
    description: 'Cozy night lamp lighting as you open the habit tracker and shade in today’s completed habits.',
    framingTip: 'Warm tungsten desk lamp · intimate close-up framing',
    pairedWith: '90 Days, On My Terms (Days 1–90 Nightly Reels)',
    filmed: false,
  },
  {
    id: 'oyt-broll-11',
    category: '90-Day Habit & Evening Check-In',
    title: 'Low-energy day backup check-in (honest messy spread)',
    description: 'Showing an unpolished day where only 1 small backup habit (5-min stretch or water) got ticked—no fake perfection.',
    framingTip: 'Handheld POV · candid authentic feel',
    pairedWith: '90 Days, On My Terms · Empathetic Realism Hooks',
    filmed: false,
  },
  {
    id: 'oyt-broll-12',
    category: '90-Day Habit & Evening Check-In',
    title: 'Skincare, water & sleep quick lifestyle montage',
    description: '3 quick 1.5-second clips: filling water bottle, evening skincare bottle, checking off sleep tracker square.',
    framingTip: 'Quick rhythmic cuts · clean neutral backdrop',
    pairedWith: 'Wellness & Self-Care Pillar · Daily Stories',
    filmed: false,
  },
  {
    id: 'oyt-broll-13',
    category: 'Build-in-Public & Brand World',
    title: '2023 Excel tracker screen recording to paper notebook transition',
    description: 'Screen capture scrolling through the over-engineered 2023 Excel tracker, then matching cut to opening paper OYT spread.',
    framingTip: 'Clean screen record + physical desk cut on beat',
    pairedWith: 'Building OYT · Founder Origin Story',
    filmed: false,
  },
  {
    id: 'oyt-broll-14',
    category: 'Build-in-Public & Brand World',
    title: 'Pastel & Indian Textile theme moodboard spread',
    description: 'Panning across printed OYT pastel swatches (#EEC7C9, #D3C6DF, #B5D6EE, #C7D5B5, #F2E59C) and textile motif samples.',
    framingTip: 'Slow horizontal pan · zine collage aesthetic',
    pairedWith: 'Building OYT · Theme Voting Stories & Reels',
    filmed: false,
  },
  {
    id: 'oyt-broll-15',
    category: 'Build-in-Public & Brand World',
    title: 'Opening physical print vendor parcel on desk',
    description: 'Real first-reaction unboxing of printed prototype notebooks, inspecting cover texture, colour accuracy, and binding.',
    framingTip: 'Handheld POV or overhead · capture genuine reactions',
    pairedWith: 'Building OYT · Q1–Q3 Sample Testing Reels',
    filmed: false,
  },
];

export function splitShotListIntoScenes(shotText: string): string[] {
  const cleaned = shotText.trim();
  if (!cleaned) return [];

  // Split on arrows (-> or →) or newlines
  const rawParts = cleaned
    .split(/\s*(?:->|→|\n+)\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  return rawParts.length > 0 ? rawParts : [cleaned];
}

export function getShotTextForItem(item: ContentItem): string {
  if (item.shotList && item.shotList.trim()) {
    return item.shotList.trim();
  }
  const matchingField = item.rawFields.find(
    (f) => SHOT_FIELD_PATTERN.test(f.label) && f.value.trim() !== ''
  );
  if (matchingField) {
    return matchingField.value.trim();
  }
  return '';
}

export function isVideoContentItem(item: ContentItem): boolean {
  return (
    VIDEO_FORMAT_PATTERN.test(item.contentType) ||
    VIDEO_FORMAT_PATTERN.test(item.platform)
  );
}

/**
 * Extracts all video items (and any items that specify a shot list / B-roll) in chronological order.
 */
export function extractVideoBRollItems(items: ContentItem[]): VideoBRollEntry[] {
  const sorted = sortItemsChronologically(items);
  const results: VideoBRollEntry[] = [];

  for (const item of sorted) {
    const isVideo = isVideoContentItem(item);
    const shotText = getShotTextForItem(item);

    // Focus strictly on video formats (Reels, 90-Day Reels, Stories, Shorts, Videos)
    // or any imported post whose shot list explicitly mentions filming/B-roll/video.
    const hasVideoCue = /(b-?roll|a-?roll|film|clip|video|camera|timelapse|footage)/i.test(shotText);
    if (isVideo || hasVideoCue) {
      results.push({
        item,
        shotText,
        scenes: splitShotListIntoScenes(shotText),
        isVideoFormat: isVideo,
      });
    }
  }

  return results;
}

function addDaysToIso(isoDate: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function matchesIncludeOrExclude(value: string | undefined, filter: string): boolean {
  const normalized = filter.trim().toLowerCase();
  if (!normalized || normalized === 'all') return true;
  const val = (value ?? '').trim().toLowerCase();
  if (normalized.startsWith('!')) {
    return val !== normalized.slice(1).trim();
  }
  return val === normalized;
}

export function filterVideoBRollItems(
  entries: VideoBRollEntry[],
  options: BRollFilterOptions
): VideoBRollEntry[] {
  const query = options.search.trim().toLowerCase();
  const maxDate =
    options.window === 'next7'
      ? addDaysToIso(options.todayIso, 7)
      : options.window === 'next30'
      ? addDaysToIso(options.todayIso, 30)
      : '';

  return entries.filter((entry) => {
    const { item, shotText } = entry;

    if (options.window === 'next7' || options.window === 'next30') {
      if (!item.date || item.date < options.todayIso || item.date > maxDate) {
        return false;
      }
    } else if (options.window === 'upcoming') {
      if (!item.date || item.date < options.todayIso) {
        return false;
      }
    }

    if (!matchesIncludeOrExclude(item.contentType, options.format)) {
      return false;
    }

    if (!matchesIncludeOrExclude(item.series, options.series)) {
      return false;
    }

    const isFilmed = options.filmedPostIds.has(item.id);
    if (options.filmingStatus === 'filmed' && !isFilmed) return false;
    if (options.filmingStatus === 'pending' && isFilmed) return false;

    if (query) {
      const hay = [
        item.title,
        item.series ?? '',
        item.contentType,
        item.platform,
        shotText,
        item.onScreenHook ?? '',
        item.notes ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }

    return true;
  });
}
