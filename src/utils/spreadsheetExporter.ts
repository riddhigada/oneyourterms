import * as XLSX from 'xlsx';
import type { ContentItem } from '../types/content';

export function exportCalendarToXlsx(items: ContentItem[], fileName = 'OYT_Content_Calendar.xlsx'): void {
  const customKeys = new Set<string>();
  const standardKeys = new Set([
    'Date',
    'Time',
    'Title',
    'Platform',
    'Content Type',
    'Status',
    'Series',
    'Sheet',
    'On-Screen Hook',
    'Spoken Hook',
    'Transcript / Script',
    'Caption',
    'Shot List & Visuals',
    'Links',
    'Notes',
  ]);

  for (const item of items) {
    for (const field of item.rawFields) {
      if (field.label && !standardKeys.has(field.label)) {
        customKeys.add(field.label);
      }
    }
  }

  const rows = items.map((item) => {
    const row: Record<string, string> = {
      Date: item.date || item.rawDate || '',
      Time: item.time || '',
      Title: item.title,
      Platform: item.platform,
      'Content Type': item.contentType,
      Status: item.status,
      Series: item.series || '',
      Sheet: item.sheetName || '',
      'On-Screen Hook': item.onScreenHook || '',
      'Spoken Hook': item.spokenHook || '',
      'Transcript / Script': item.transcript || '',
      Caption: item.caption || '',
      'Shot List & Visuals': item.shotList || '',
      Links: item.links || '',
      Notes: item.notes || '',
    };

    for (const key of customKeys) {
      const match = item.rawFields.find((f) => f.label === key);
      row[key] = match?.value ?? '';
    }

    return row;
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Content Calendar');
  XLSX.writeFile(workbook, fileName);
}
