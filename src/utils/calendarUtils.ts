import type { ContentFilters, ContentItem } from '../types/content';

export const DONE_STATUS_PATTERN = /^(done|published|posted|completed|live|shipped)$/i;

export function isItemDone(item: Pick<ContentItem, 'status'>): boolean {
  return DONE_STATUS_PATTERN.test(item.status.trim());
}

export const STANDARD_STATUSES = [
  'Idea',
  'Scripted',
  'In Progress',
  'Ready to Film',
  'Scheduled',
  'Done',
] as const;

export function getAllStatuses(items: ContentItem[]): string[] {
  const seen = new Map<string, string>();
  for (const status of STANDARD_STATUSES) {
    seen.set(status.toLowerCase(), status);
  }
  for (const item of items) {
    const trimmed = item.status.trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.set(trimmed.toLowerCase(), trimmed);
    }
  }
  return Array.from(seen.values());
}

export function getDistinctValues(items: ContentItem[], getter: (item: ContentItem) => string | undefined): string[] {
  const seen = new Map<string, string>();
  for (const item of items) {
    const value = getter(item)?.trim();
    if (value && !seen.has(value.toLowerCase())) {
      seen.set(value.toLowerCase(), value);
    }
  }
  return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
}

function matchesFilterValue(itemValue: string | undefined, filterValue: string | undefined): boolean {
  const normalizedFilter = (filterValue ?? 'all').trim().toLowerCase();
  if (!normalizedFilter || normalizedFilter === 'all') {
    return true;
  }
  const normalizedItem = (itemValue ?? '').trim().toLowerCase();
  if (normalizedFilter.startsWith('!')) {
    const excluded = normalizedFilter.slice(1).trim();
    return normalizedItem !== excluded;
  }
  return normalizedItem === normalizedFilter;
}

export function filterContentItems(items: ContentItem[], filters: ContentFilters): ContentItem[] {
  const query = filters.search.trim().toLowerCase();
  const statusFilter = filters.status.trim().toLowerCase();
  const platformFilter = filters.platform.trim().toLowerCase();
  const sheetFilter = filters.sheet.trim().toLowerCase();
  const dateFrom = filters.dateFrom.trim();
  const dateTo = filters.dateTo.trim();

  return items.filter((item) => {
    if (statusFilter && statusFilter !== 'all') {
      if (item.status.trim().toLowerCase() !== statusFilter) {
        return false;
      }
    }

    if (platformFilter && platformFilter !== 'all') {
      if (item.platform.trim().toLowerCase() !== platformFilter) {
        return false;
      }
    }

    if (!matchesFilterValue(item.contentType, filters.contentType)) {
      return false;
    }

    if (!matchesFilterValue(item.series, filters.series)) {
      return false;
    }

    if (sheetFilter && sheetFilter !== 'all') {
      if ((item.sheetName ?? '').trim().toLowerCase() !== sheetFilter) {
        return false;
      }
    }

    if (dateFrom) {
      if (!item.date || item.date < dateFrom) {
        return false;
      }
    }

    if (dateTo) {
      if (!item.date || item.date > dateTo) {
        return false;
      }
    }

    if (query) {
      const searchableParts = [
        item.title,
        item.platform,
        item.contentType,
        item.status,
        item.series ?? '',
        item.date,
        item.rawDate ?? '',
        item.onScreenHook ?? '',
        item.spokenHook ?? '',
        item.transcript ?? '',
        item.caption ?? '',
        item.shotList ?? '',
        item.notes ?? '',
        item.sheetName ?? '',
        ...item.rawFields.map((field) => `${field.label} ${field.value}`),
      ];
      const combined = searchableParts.join(' ').toLowerCase();
      if (!combined.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Parses common time strings like "11:00 AM", "12:30 PM", "06:00 PM", "21:00" into minutes from midnight.
 */
export function parseTimeToMinutes(timeStr?: string): number {
  if (!timeStr) return 24 * 60 + 1;
  const trimmed = timeStr.trim();
  const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(trimmed);
  if (!match) return 24 * 60;

  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = match[3]?.toLowerCase();

  if (meridiem === 'pm' && hours < 12) hours += 12;
  if (meridiem === 'am' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export function sortItemsChronologically(items: ContentItem[]): ContentItem[] {
  return [...items].sort((a, b) => {
    if (a.date && b.date) {
      const cmp = a.date.localeCompare(b.date);
      if (cmp !== 0) return cmp;
      const timeDiff = parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
      if (timeDiff !== 0) return timeDiff;
      return a.title.localeCompare(b.title);
    }
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.title.localeCompare(b.title);
  });
}

/**
 * Returns upcoming incomplete items prioritized by nearest date >= referenceDate,
 * followed by overdue incomplete items if needed, and undated incomplete items last.
 */
export function getUpcomingTasks(
  items: ContentItem[],
  referenceDateIso: string,
  limit = 4
): ContentItem[] {
  const pending = items.filter((item) => !isItemDone(item));
  const upcomingDated = sortItemsChronologically(
    pending.filter((item) => Boolean(item.date) && item.date >= referenceDateIso)
  );
  const pastDueDated = sortItemsChronologically(
    pending.filter((item) => Boolean(item.date) && item.date < referenceDateIso)
  );
  const undated = pending.filter((item) => !item.date);

  return [...upcomingDated, ...pastDueDated, ...undated].slice(0, limit);
}

export interface CalendarDayCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

/**
 * Builds a Monday-first 6-week (42 cells) or 5-week (35 cells) calendar grid for a given year & 0-indexed month.
 */
export function buildMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const firstDayOfMonth = new Date(Date.UTC(year, monthIndex, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  // Convert JS Sunday=0..Saturday=6 to Monday=0..Sunday=6
  const startOffset = (firstDayOfMonth.getUTCDay() + 6) % 7;
  const totalSlots = startOffset + daysInMonth > 35 ? 42 : 35;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalSlots; i++) {
    const dayOffset = i - startOffset;
    const cellDate = new Date(Date.UTC(year, monthIndex, 1 + dayOffset));
    const cellYear = cellDate.getUTCFullYear();
    const cellMonth = cellDate.getUTCMonth();
    const cellDay = cellDate.getUTCDate();

    cells.push({
      isoDate: `${cellYear}-${String(cellMonth + 1).padStart(2, '0')}-${String(cellDay).padStart(2, '0')}`,
      dayNumber: cellDay,
      inCurrentMonth: cellYear === year && cellMonth === monthIndex,
    });
  }

  return cells;
}

export function getInitialCalendarMonth(items: ContentItem[], todayIso: string): { year: number; month: number } {
  const dated = sortItemsChronologically(items.filter((item) => Boolean(item.date)));
  const target = dated.find((item) => item.date >= todayIso) ?? dated[0];

  if (target?.date) {
    const [y, m] = target.date.split('-').map(Number);
    if (!Number.isNaN(y) && !Number.isNaN(m)) {
      return { year: y, month: m - 1 };
    }
  }

  const [y, m] = todayIso.split('-').map(Number);
  return { year: y || 2026, month: (m || 12) - 1 };
}

export function formatIsoDateShort(isoDate: string): string {
  if (!isoDate) return 'Undated';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatIsoDateLong(isoDate: string): string {
  if (!isoDate) return 'Undated';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatMonthHeading(year: number, monthIndex: number): string {
  const date = new Date(Date.UTC(year, monthIndex, 1));
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getChecklistProgress(item: ContentItem): { done: number; total: number } {
  const total = item.checklist.length;
  const done = item.checklist.filter((step) => step.done).length;
  return { done, total };
}

/**
 * Merges newly imported spreadsheet rows into the existing calendar either by
 * replacing all items or appending new items with collision-safe IDs.
 */
export function mergeImportedItems(
  existing: ContentItem[],
  imported: ContentItem[],
  mode: 'append' | 'replace',
  batchPrefix = 'import'
): ContentItem[] {
  if (mode === 'replace') {
    return imported;
  }

  const existingIds = new Set(existing.map((item) => item.id));
  const safeImported = imported.map((item, idx) => {
    let nextId = item.id;
    if (existingIds.has(nextId)) {
      nextId = `${batchPrefix}-${idx + 1}-${item.id}`;
    }
    existingIds.add(nextId);
    return {
      ...item,
      id: nextId,
    };
  });

  return [...existing, ...safeImported];
}

