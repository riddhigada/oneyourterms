import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import { parseFlexibleDate, parseSpreadsheetBuffer } from './spreadsheetParser';

test('parseFlexibleDate handles ISO, Excel serials, text dates, and DD/MM/YYYY', () => {
  assert.equal(parseFlexibleDate('2026-12-07'), '2026-12-07');
  assert.equal(parseFlexibleDate('Mon, 7 Dec 2026'), '2026-12-07');
  assert.equal(parseFlexibleDate('Dec 7, 2026'), '2026-12-07');
  assert.equal(parseFlexibleDate('14/01/2027'), '2027-01-14');
  // Excel serial number 46363 -> 2026-12-07
  assert.equal(parseFlexibleDate(46363), '2026-12-07');
  assert.equal(parseFlexibleDate('not a date'), '');
});

test('parseSpreadsheetBuffer parses CSV with custom columns and preserves all raw fields', () => {
  const csv = [
    'Date,Time,Title,Platform,Content Type,Status,Spoken Hook,Full Spoken Transcript,Caption,Custom Metric',
    '2026-12-15,12:30 PM,"Sunday Reset Routine",Instagram Reels,Reel,Scripted,"Sunday resets should take 10 minutes","Full script text goes right here.","Save for Sunday!",120 GSM',
    '2026-12-18,09:00 PM,"90-Day Habit Kickoff",YouTube Shorts,90-Day Reel,Done,"Day 1 starts gentle","Let us check in for day one.","Join in!",Zero Guilt',
  ].join('\n');

  const bytes = new TextEncoder().encode(csv);
  const result = parseSpreadsheetBuffer(bytes, 'test-calendar.csv');

  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].date, '2026-12-15');
  assert.equal(result.items[0].title, 'Sunday Reset Routine');
  assert.equal(result.items[0].platform, 'Instagram Reels');
  assert.equal(result.items[0].contentType, 'Reel');
  assert.equal(result.items[0].status, 'Scripted');
  assert.equal(result.items[0].spokenHook, 'Sunday resets should take 10 minutes');
  assert.equal(result.items[0].transcript, 'Full script text goes right here.');
  assert.equal(result.items[0].caption, 'Save for Sunday!');
  assert.ok(
    result.items[0].rawFields.some(
      (f) => f.label === 'Custom Metric' && f.value === '120 GSM'
    )
  );
  // Done item should start with completed checklist items
  assert.equal(result.items[1].checklist.every((step) => step.done), true);
  assert.equal(result.items[0].checklist.every((step) => !step.done), true);
});

test('parseSpreadsheetBuffer parses multi-sheet XLSX with title banners and skips Start Here guide sheet', () => {
  const wb = XLSX.utils.book_new();

  const startHere = XLSX.utils.aoa_to_sheet([
    ['OYT Content Calendar Guide', ''],
    ['Read this first', 'Instructions for sheets'],
  ]);
  XLSX.utils.book_append_sheet(wb, startHere, 'Start Here');

  const reels = XLSX.utils.aoa_to_sheet([
    ['OYT Reels Sheet · Q1 2027', '', '', '', ''],
    ['Date', 'Title', 'Platform', 'Status', 'Full Script'],
    [46388, 'Day 1: 90 Days On My Terms', 'Instagram', 'Scheduled', 'Welcome to day one.'],
    ['2027-01-03', 'Paper Test #2', 'Instagram', 'Idea', 'Testing fountain pen ink.'],
  ]);
  XLSX.utils.book_append_sheet(wb, reels, 'Reels');

  const buffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  const result = parseSpreadsheetBuffer(buffer, 'OYT_Calendar.xlsx');

  assert.deepEqual(result.sheetNames, ['Reels']);
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].date, '2027-01-01');
  assert.equal(result.items[0].title, 'Day 1: 90 Days On My Terms');
  assert.equal(result.items[0].contentType, 'Reel');
  assert.equal(result.items[0].transcript, 'Welcome to day one.');
  assert.equal(result.warnings.length, 1);
});
