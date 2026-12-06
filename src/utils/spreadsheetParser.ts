import * as XLSX from 'xlsx';
import type {
  ChecklistTask,
  ContentItem,
  ParsedSpreadsheetResult,
  RawSpreadsheetField,
} from '../types/content';
import { isItemDone } from './calendarUtils';

const MONTH_NAMES: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const KNOWN_HEADER_KEYWORDS = [
  'date',
  'day',
  'title',
  'topic',
  'platform',
  'channel',
  'type',
  'format',
  'status',
  'stage',
  'script',
  'transcript',
  'hook',
  'caption',
  'series',
  'notes',
  'shot',
  'link',
  'url',
  'time',
  'slide',
  'frame',
  'pillar',
  'post',
  'episode',
  'about',
];

const GUIDE_SHEET_PATTERN = /^(start here|readme|instructions|how to use|changes|sources|guide|overview)/i;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(year: number, month: number, day: number): string {
  if (year < 1990 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return '';
  }
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return '';
  }
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/**
 * Converts Excel serial date numbers or common text date formats to YYYY-MM-DD.
 */
export function parseFlexibleDate(value: unknown, fallbackYear = 2026): string {
  if (value === null || value === undefined || value === '') return '';

  // Excel serial date number (e.g. 46363 -> 2026-12-07)
  if (typeof value === 'number' && Number.isFinite(value) && value >= 25569 && value <= 73050) {
    const utcMs = Math.round((value - 25569) * 86400 * 1000);
    const d = new Date(utcMs);
    return toIsoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return toIsoDate(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate());
  }

  const raw = String(value).trim();
  if (!raw) return '';

  // Pure numeric string that looks like an Excel serial date
  if (/^\d{5}(\.\d+)?$/.test(raw)) {
    const num = Number(raw);
    if (num >= 25569 && num <= 73050) {
      return parseFlexibleDate(num, fallbackYear);
    }
  }

  // ISO YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(raw);
  if (isoMatch) {
    return toIsoDate(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  // Strip optional leading weekday like "Mon, " or "Monday "
  const cleaned = raw
    .replace(/^(mon|monday|tue|tues|tuesday|wed|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday)[,.\s]+/i, '')
    .trim();

  // "7 Dec 2026" or "07 Dec 26" or "7 Dec"
  const dmyText = /^(\d{1,2})(?:st|nd|rd|th)?[\s\-/]+([a-zA-Z]+)(?:[\s,\-/]+(\d{2,4}))?/.exec(cleaned);
  if (dmyText) {
    const day = Number(dmyText[1]);
    const month = MONTH_NAMES[dmyText[2].toLowerCase()];
    if (month) {
      let year = fallbackYear;
      if (dmyText[3]) {
        year = Number(dmyText[3]);
        if (year < 100) year += 2000;
      }
      return toIsoDate(year, month, day);
    }
  }

  // "Dec 7, 2026" or "December 7 2026" or "Dec 7"
  const mdyText = /^([a-zA-Z]+)[\s\-/]+(\d{1,2})(?:st|nd|rd|th)?(?:[\s,\-/]+(\d{2,4}))?/.exec(cleaned);
  if (mdyText) {
    const month = MONTH_NAMES[mdyText[1].toLowerCase()];
    const day = Number(mdyText[2]);
    if (month) {
      let year = fallbackYear;
      if (mdyText[3]) {
        year = Number(mdyText[3]);
        if (year < 100) year += 2000;
      }
      return toIsoDate(year, month, day);
    }
  }

  // Numeric DD/MM/YYYY or MM/DD/YYYY
  const slashMatch = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/.exec(cleaned);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    let year = Number(slashMatch[3]);
    if (year < 100) year += 2000;

    // If first part > 12, it must be DD/MM/YYYY; if second part > 12, it's MM/DD/YYYY; default DD/MM/YYYY for India/intl calendars
    if (a > 12) {
      return toIsoDate(year, b, a);
    }
    if (b > 12) {
      return toIsoDate(year, a, b);
    }
    return toIsoDate(year, b, a);
  }

  return '';
}

function normalizeCellValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return toIsoDate(val.getUTCFullYear(), val.getUTCMonth() + 1, val.getUTCDate());
  }
  return String(val).replace(/\r\n/g, '\n').trim();
}

function detectHeaderRowIndex(rows: unknown[][]): number {
  let bestIndex = 0;
  let bestScore = -1;

  const limit = Math.min(rows.length, 12);
  for (let i = 0; i < limit; i++) {
    const row = rows[i] ?? [];
    const nonEmpty = row.map(normalizeCellValue).filter(Boolean);
    if (nonEmpty.length < 2) continue;

    let keywordMatches = 0;
    let shortHeaderCells = 0;
    for (const cell of nonEmpty) {
      const lower = cell.toLowerCase();
      if (cell.length <= 42) shortHeaderCells++;
      if (KNOWN_HEADER_KEYWORDS.some((kw) => lower === kw || lower.includes(kw))) {
        keywordMatches++;
      }
    }

    const score = keywordMatches * 5 + shortHeaderCells;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return bestIndex;
}

function inferYearFromContext(rows: unknown[][], sheetName: string): number {
  const sampleText = [
    sheetName,
    ...rows.slice(0, 4).flat().map(normalizeCellValue),
  ].join(' ');
  const match = /\b(202\d)\b/.exec(sampleText);
  if (match) return Number(match[1]);
  return 2026;
}

interface ColumnMap {
  date: number[];
  time: number[];
  title: number[];
  platform: number[];
  contentType: number[];
  status: number[];
  series: number[];
  onScreenHook: number[];
  spokenHook: number[];
  transcript: number[];
  caption: number[];
  shotList: number[];
  links: number[];
  notes: number[];
}

function mapColumns(headers: string[]): ColumnMap {
  const map: ColumnMap = {
    date: [],
    time: [],
    title: [],
    platform: [],
    contentType: [],
    status: [],
    series: [],
    onScreenHook: [],
    spokenHook: [],
    transcript: [],
    caption: [],
    shotList: [],
    links: [],
    notes: [],
  };

  headers.forEach((rawHeader, idx) => {
    const h = rawHeader.toLowerCase().trim();
    if (!h) return;

    if (/\b(date|publish date|post date|due date|shoot date|scheduled)\b/.test(h) || h === 'day') {
      map.date.push(idx);
    } else if (/\b(time|posting time|slot|publish time)\b/.test(h)) {
      map.time.push(idx);
    } else if (
      /\b(title|topic|headline|subject|idea|what it's about|what it is|episode|theme|post name|content title)\b/.test(h)
    ) {
      map.title.push(idx);
    } else if (/\b(platform|channel|social|network)\b/.test(h)) {
      map.platform.push(idx);
    } else if (/\b(content type|format|type|deliverable|medium)\b/.test(h)) {
      map.contentType.push(idx);
    } else if (/\b(status|stage|state|progress)\b/.test(h)) {
      map.status.push(idx);
    } else if (/\b(series|pillar|category|campaign|collection|bucket)\b/.test(h)) {
      map.series.push(idx);
    } else if (/\b(on[- ]?screen hook|visual hook|big text)\b/.test(h)) {
      map.onScreenHook.push(idx);
    } else if (/\b(spoken hook|verbal hook|audio hook|hook)\b/.test(h)) {
      map.spokenHook.push(idx);
    } else if (
      /\b(transcript|script|voiceover|spoken|dialogue|full text|monologue|copy)\b/.test(h)
    ) {
      map.transcript.push(idx);
    } else if (/\b(caption|hashtags|cta|description|small text)\b/.test(h)) {
      map.caption.push(idx);
    } else if (/\b(shot list|shots|b-?roll|visual|filming|slide|frame|sticker|image)\b/.test(h)) {
      map.shotList.push(idx);
    } else if (/\b(link|url|drive|asset|reference|file)\b/.test(h)) {
      map.links.push(idx);
    } else if (/\b(note|comment|remark|detail|prompt|summary|goal)\b/.test(h)) {
      map.notes.push(idx);
    }
  });

  return map;
}

function joinColumns(row: unknown[], indices: number[], headers: string[]): string {
  const parts: string[] = [];
  for (const idx of indices) {
    const val = normalizeCellValue(row[idx]);
    if (!val) continue;
    if (indices.length > 1) {
      parts.push(`${headers[idx]}:\n${val}`);
    } else {
      parts.push(val);
    }
  }
  return parts.join('\n\n');
}

function inferTypeFromSheetName(sheetName: string): string {
  const lower = sheetName.toLowerCase();
  if (lower.includes('reel')) return 'Reel';
  if (lower.includes('carousel')) return 'Carousel';
  if (lower.includes('stor')) return 'Story';
  if (lower.includes('90 day')) return '90-Day Reel';
  if (lower.includes('b-roll') || lower.includes('batch')) return 'B-Roll / Batch';
  return 'Post';
}

export function createDefaultChecklist(itemId: string, done: boolean): ChecklistTask[] {
  const steps = [
    'Review hooks & transcript',
    'Prep props, shots, or slides',
    'Film or design asset',
    'Edit & finalize caption',
    'Schedule & publish',
  ];
  return steps.map((label, idx) => ({
    id: `${itemId}-step-${idx + 1}`,
    label,
    done,
  }));
}

function parseSheetRows(
  sheetName: string,
  rows: unknown[][]
): ContentItem[] {
  if (rows.length < 2) return [];

  const headerIdx = detectHeaderRowIndex(rows);
  const headerRow = rows[headerIdx] ?? [];
  const headers = headerRow.map((cell, idx) => {
    const cleaned = normalizeCellValue(cell);
    return cleaned || `Column ${idx + 1}`;
  });

  const colMap = mapColumns(headers);
  const fallbackYear = inferYearFromContext(rows, sheetName);
  const items: ContentItem[] = [];

  for (let r = headerIdx + 1; r < rows.length; r++) {
    const row = rows[r] ?? [];
    const rawFields: RawSpreadsheetField[] = [];

    for (let c = 0; c < Math.max(headers.length, row.length); c++) {
      const cellRaw = row[c];
      let val = normalizeCellValue(cellRaw);
      if (!val) continue;

      const label = headers[c] ?? `Column ${c + 1}`;
      // If this column is a date column and came through as an Excel serial number, render it cleanly
      if (colMap.date.includes(c) && typeof cellRaw === 'number') {
        const parsed = parseFlexibleDate(cellRaw, fallbackYear);
        if (parsed) val = parsed;
      }

      rawFields.push({ label, value: val });
    }

    // Skip empty or section-divider rows (only 1 non-empty cell that looks like a sub-banner with no date/transcript)
    if (rawFields.length === 0) continue;
    if (rawFields.length === 1 && rawFields[0].value.length < 60 && colMap.date.length > 0) {
      continue;
    }

    // Extract date
    let date = '';
    let rawDate = '';
    for (const dateIdx of colMap.date) {
      const cell = row[dateIdx];
      const text = normalizeCellValue(cell);
      if (!text) continue;
      if (!rawDate) rawDate = text;
      const parsed = parseFlexibleDate(cell, fallbackYear);
      if (parsed) {
        date = parsed;
        break;
      }
    }

    // Extract title with graceful fallback to first meaningful text column
    let title = '';
    for (const titleIdx of colMap.title) {
      const text = normalizeCellValue(row[titleIdx]);
      if (text) {
        title = text;
        break;
      }
    }
    if (!title) {
      const fallbackField = rawFields.find(
        (f) => f.value !== rawDate && f.value !== date && f.value.length > 1
      );
      title = fallbackField?.value ?? rawFields[0]?.value ?? `Untitled Row ${r + 1}`;
    }

    const platform =
      joinColumns(row, colMap.platform.slice(0, 1), headers) || 'Instagram';
    const contentType =
      joinColumns(row, colMap.contentType.slice(0, 1), headers) ||
      inferTypeFromSheetName(sheetName);
    const status =
      joinColumns(row, colMap.status.slice(0, 1), headers) || 'Planned';
    const time = joinColumns(row, colMap.time.slice(0, 1), headers) || undefined;
    const series = joinColumns(row, colMap.series.slice(0, 1), headers) || undefined;
    const onScreenHook = joinColumns(row, colMap.onScreenHook, headers) || undefined;
    const spokenHook = joinColumns(row, colMap.spokenHook, headers) || undefined;
    const transcript = joinColumns(row, colMap.transcript, headers) || undefined;
    const caption = joinColumns(row, colMap.caption, headers) || undefined;
    const shotList = joinColumns(row, colMap.shotList, headers) || undefined;
    const links = joinColumns(row, colMap.links, headers) || undefined;
    const notes = joinColumns(row, colMap.notes, headers) || undefined;

    const id = `${sheetName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-r${r + 1}-${items.length + 1}`;
    const alreadyDone = isItemDone({ status });

    items.push({
      id,
      date,
      rawDate: rawDate || undefined,
      time,
      title,
      platform,
      contentType,
      status,
      series,
      onScreenHook,
      spokenHook,
      transcript,
      caption,
      shotList,
      links,
      notes,
      sheetName,
      rowNumber: r + 1,
      rawFields,
      checklist: createDefaultChecklist(id, alreadyDone),
    });
  }

  return items;
}

/**
 * Parses an ArrayBuffer from an uploaded .xlsx, .xls, or .csv file into normalized ContentItem records.
 */
export function parseSpreadsheetBuffer(
  buffer: ArrayBuffer | Uint8Array,
  fileName: string
): ParsedSpreadsheetResult {
  const workbook = XLSX.read(buffer, { type: 'array', raw: true });
  const allSheetNames = workbook.SheetNames ?? [];
  const warnings: string[] = [];

  if (allSheetNames.length === 0) {
    throw new Error('The uploaded file contains no readable sheets.');
  }

  const parsedBySheet: Array<{ name: string; items: ContentItem[]; isGuide: boolean }> = [];
  const guideSheetsWithContent: string[] = [];

  for (const sheetName of allSheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });
    const isGuide = GUIDE_SHEET_PATTERN.test(sheetName.trim());
    if (isGuide && rows.length > 0) {
      guideSheetsWithContent.push(sheetName);
    }
    const parsed = parseSheetRows(sheetName, rows);
    if (parsed.length > 0) {
      parsedBySheet.push({
        name: sheetName,
        items: parsed,
        isGuide,
      });
    }
  }

  // Prefer non-guide sheets when a multi-sheet workbook includes both a "Start Here" sheet and content sheets
  const nonGuideSheets = parsedBySheet.filter((s) => !s.isGuide);
  const chosenSheets = nonGuideSheets.length > 0 ? nonGuideSheets : parsedBySheet;

  if (nonGuideSheets.length > 0 && guideSheetsWithContent.length > 0) {
    warnings.push(
      `Skipped reference sheet${guideSheetsWithContent.length > 1 ? 's' : ''}: ${guideSheetsWithContent.join(', ')}.`
    );
  }

  const items = chosenSheets.flatMap((s) => s.items);
  const usedSheetNames = chosenSheets.map((s) => s.name);

  if (items.length === 0) {
    throw new Error(
      `No content rows were found in "${fileName}". Make sure the file has a header row and at least one data row.`
    );
  }

  return {
    items,
    sheetNames: usedSheetNames,
    warnings,
  };
}
