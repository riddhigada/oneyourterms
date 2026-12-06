import { SAMPLE_CONTENT_ITEMS } from '../data/sampleContent';
import type {
  CalendarSourceMeta,
  ContentItem,
  ReusableBRollShot,
  StoredBRollState,
  StoredCalendarData,
} from '../types/content';

const STORAGE_KEY = 'oyt_content_calendar_v1';
const CURRENT_CALENDAR_VERSION = 4;

export function getDefaultCalendarData(): StoredCalendarData {
  const sheetNames = Array.from(
    new Set(
      SAMPLE_CONTENT_ITEMS.map((item) => item.sheetName).filter((s): s is string => Boolean(s))
    )
  );
  const meta: CalendarSourceMeta = {
    isSample: true,
    fileName: 'OYT Content Calendar (Dec 7, 2026 – Dec 31, 2027)',
    uploadedAt: '',
    sheetNames,
    totalRows: SAMPLE_CONTENT_ITEMS.length,
    userEdited: false,
    calendarVersion: CURRENT_CALENDAR_VERSION,
  };
  return {
    items: SAMPLE_CONTENT_ITEMS.map((item) => ({
      ...item,
      rawFields: item.rawFields.map((f) => ({ ...f })),
      checklist: item.checklist.map((c) => ({ ...c })),
    })),
    meta,
  };
}

export function loadCalendarData(): StoredCalendarData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultCalendarData();

    const parsed = JSON.parse(raw) as Partial<StoredCalendarData>;
    if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0 || !parsed.meta) {
      return getDefaultCalendarData();
    }

    // Automatically upgrade legacy 4-item unedited sample data to the full Dec 2026–Dec 2027 OYT calendar
    if (
      parsed.meta.isSample &&
      !parsed.meta.userEdited &&
      (parsed.meta.calendarVersion ?? 1) < CURRENT_CALENDAR_VERSION
    ) {
      return getDefaultCalendarData();
    }

    const items: ContentItem[] = parsed.items.map((item, idx) => ({
      ...item,
      id: item.id || `item-${idx + 1}`,
      date: typeof item.date === 'string' ? item.date : '',
      title: typeof item.title === 'string' ? item.title : `Untitled Item ${idx + 1}`,
      platform: typeof item.platform === 'string' ? item.platform : 'General',
      contentType: typeof item.contentType === 'string' ? item.contentType : 'Post',
      status: typeof item.status === 'string' ? item.status : 'Planned',
      rawFields: Array.isArray(item.rawFields) ? item.rawFields : [],
      checklist: Array.isArray(item.checklist) ? item.checklist : [],
    }));

    return {
      items,
      meta: {
        isSample: Boolean(parsed.meta.isSample),
        fileName: parsed.meta.fileName || 'Uploaded Calendar',
        uploadedAt: parsed.meta.uploadedAt || '',
        sheetNames: Array.isArray(parsed.meta.sheetNames) ? parsed.meta.sheetNames : [],
        totalRows: items.length,
        userEdited: Boolean(parsed.meta.userEdited),
        calendarVersion: parsed.meta.calendarVersion ?? CURRENT_CALENDAR_VERSION,
      },
    };
  } catch {
    return getDefaultCalendarData();
  }
}

export function saveCalendarData(data: StoredCalendarData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors silently so UI stays responsive
  }
}

export function resetCalendarData(): StoredCalendarData {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  return getDefaultCalendarData();
}

const BROLL_STORAGE_KEY = 'oyt_broll_bank_v1';

export function getDefaultBRollState(defaultShots: ReusableBRollShot[]): StoredBRollState {
  return {
    filmedPostIds: [],
    bankShots: defaultShots.map((s) => ({ ...s })),
  };
}

export function loadBRollState(defaultShots: ReusableBRollShot[]): StoredBRollState {
  try {
    const raw = window.localStorage.getItem(BROLL_STORAGE_KEY);
    if (!raw) return getDefaultBRollState(defaultShots);
    const parsed = JSON.parse(raw) as Partial<StoredBRollState>;
    const filmedPostIds = Array.isArray(parsed.filmedPostIds)
      ? parsed.filmedPostIds.filter((id): id is string => typeof id === 'string')
      : [];
    const bankShots =
      Array.isArray(parsed.bankShots) && parsed.bankShots.length > 0
        ? parsed.bankShots
        : defaultShots.map((s) => ({ ...s }));
    return { filmedPostIds, bankShots };
  } catch {
    return getDefaultBRollState(defaultShots);
  }
}

export function saveBRollState(state: StoredBRollState): void {
  try {
    window.localStorage.setItem(BROLL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

const WEBSITE_URL_STORAGE_KEY = 'oyt_github_website_url_v1';

export function loadWebsiteUrl(): string {
  try {
    return window.localStorage.getItem(WEBSITE_URL_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveWebsiteUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (!trimmed) {
      window.localStorage.removeItem(WEBSITE_URL_STORAGE_KEY);
    } else {
      window.localStorage.setItem(WEBSITE_URL_STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage errors
  }
}


