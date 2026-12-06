export interface ChecklistTask {
  id: string;
  label: string;
  done: boolean;
}

export interface RawSpreadsheetField {
  label: string;
  value: string;
}

export interface ContentItem {
  id: string;
  /** Normalized YYYY-MM-DD date string if parseable, otherwise empty string */
  date: string;
  /** Original date text from the spreadsheet for display fallback */
  rawDate?: string;
  time?: string;
  title: string;
  platform: string;
  contentType: string;
  status: string;
  series?: string;
  onScreenHook?: string;
  spokenHook?: string;
  transcript?: string;
  caption?: string;
  shotList?: string;
  links?: string;
  notes?: string;
  sheetName?: string;
  rowNumber?: number;
  /** Every non-empty column from the original spreadsheet row in original order */
  rawFields: RawSpreadsheetField[];
  /** Interactive workflow checklist items persisted per content item */
  checklist: ChecklistTask[];
}

export interface CalendarSourceMeta {
  isSample: boolean;
  fileName: string;
  uploadedAt: string;
  sheetNames: string[];
  totalRows: number;
  userEdited?: boolean;
  calendarVersion?: number;
}

export interface StoredCalendarData {
  items: ContentItem[];
  meta: CalendarSourceMeta;
}

export interface ContentFilters {
  search: string;
  status: string;
  platform: string;
  contentType: string;
  series: string;
  sheet: string;
  dateFrom: string;
  dateTo: string;
}

export type DashboardViewMode = 'index' | 'calendar' | 'list' | 'broll' | 'brand-guide';

export type ImportMode = 'append' | 'replace';

export interface ParsedSpreadsheetResult {
  items: ContentItem[];
  sheetNames: string[];
  warnings: string[];
}

export interface ReusableBRollShot {
  id: string;
  category: string;
  title: string;
  description: string;
  framingTip: string;
  pairedWith: string;
  filmed: boolean;
  isCustom?: boolean;
}

export interface StoredBRollState {
  /** IDs of calendar ContentItems whose video B-roll has been filmed */
  filmedPostIds: string[];
  /** Reusable OYT B-roll bank shots (default + custom) with filmed status */
  bankShots: ReusableBRollShot[];
}

