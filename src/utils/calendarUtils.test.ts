import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_CONTENT_ITEMS } from '../data/sampleContent';
import {
  buildMonthGrid,
  filterContentItems,
  getInitialCalendarMonth,
  getUpcomingTasks,
  isItemDone,
  mergeImportedItems,
  parseTimeToMinutes,
  sortItemsChronologically,
} from './calendarUtils';

test('filterContentItems filters accurately by search, status, platform, format, series (include & exclude), and date range', () => {
  const baseFilters = {
    search: '',
    status: 'all',
    platform: 'all',
    contentType: 'all',
    series: 'all',
    sheet: 'all',
    dateFrom: '',
    dateTo: '',
  };

  assert.equal(filterContentItems(SAMPLE_CONTENT_ITEMS, baseFilters).length, SAMPLE_CONTENT_ITEMS.length);

  const searchRes = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    search: 'polished for 3 years',
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].date, '2026-12-07');

  const typeRes = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    contentType: '90-Day Reel',
  });
  assert.equal(typeRes.length, 90);

  // Exclude format (filter out Story)
  const excludeStoryRes = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    contentType: '!Story',
  });
  assert.equal(excludeStoryRes.length, SAMPLE_CONTENT_ITEMS.length - 390);
  assert.ok(excludeStoryRes.every((i) => i.contentType !== 'Story'));

  // Include & exclude series
  const buildingOytRes = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    series: 'Building OYT',
  });
  assert.ok(buildingOytRes.length >= 10);
  assert.ok(buildingOytRes.every((i) => i.series === 'Building OYT'));

  const excludeBuildingOyt = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    series: '!Building OYT',
  });
  assert.equal(excludeBuildingOyt.length, SAMPLE_CONTENT_ITEMS.length - buildingOytRes.length);
  assert.ok(excludeBuildingOyt.every((i) => i.series !== 'Building OYT'));

  const platformRes = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    platform: 'Instagram Stories',
  });
  assert.equal(platformRes.length, 390);

  const dateRes = filterContentItems(SAMPLE_CONTENT_ITEMS, {
    ...baseFilters,
    dateFrom: '2026-12-08',
    dateTo: '2026-12-10',
  });
  assert.equal(dateRes.length, 6);
  assert.ok(dateRes.every((i) => i.date >= '2026-12-08' && i.date <= '2026-12-10'));
});

test('full OYT calendar starts Dec 7, 2026 and covers all 390 consecutive dates through Dec 31, 2027 with 2–3 posts/day', () => {
  assert.equal(SAMPLE_CONTENT_ITEMS.some((i) => i.date < '2026-12-07'), false);

  const byDate = new Map<string, typeof SAMPLE_CONTENT_ITEMS>();
  for (const item of SAMPLE_CONTENT_ITEMS) {
    const bucket = byDate.get(item.date) ?? [];
    bucket.push(item);
    byDate.set(item.date, bucket);
  }

  assert.equal(byDate.size, 390);
  assert.equal(SAMPLE_CONTENT_ITEMS.length, 870);

  // Dec 7–31, 2026: 2 posts/day (nothing on Dec 1–6)
  assert.equal(byDate.get('2026-12-06'), undefined);
  assert.equal(byDate.get('2026-12-07')?.length, 2);
  assert.equal(byDate.get('2026-12-31')?.length, 2);

  // Q1 Jan–Mar 2027: 3 posts/day (main feed + daily stories + 90 Days, On My Terms Reel)
  assert.equal(byDate.get('2027-01-01')?.length, 3);
  assert.equal(byDate.get('2027-02-14')?.length, 3);
  assert.equal(byDate.get('2027-03-31')?.length, 3);

  // Q2–Q4 Apr–Dec 2027: 2 posts/day
  assert.equal(byDate.get('2027-04-01')?.length, 2);
  assert.equal(byDate.get('2027-12-31')?.length, 2);

  // Fits comfortably inside browser localStorage 5MB quota
  const serializedBytes = Buffer.byteLength(JSON.stringify(SAMPLE_CONTENT_ITEMS), 'utf8');
  assert.ok(serializedBytes < 3_000_000, `Expected < 3MB serialized, got ${serializedBytes} bytes`);
});

test('parseTimeToMinutes and sortItemsChronologically order same-day posts in real AM/PM order', () => {
  assert.ok(parseTimeToMinutes('11:00 AM') < parseTimeToMinutes('12:30 PM'));
  assert.ok(parseTimeToMinutes('12:30 PM') < parseTimeToMinutes('06:00 PM'));
  assert.ok(parseTimeToMinutes('06:00 PM') < parseTimeToMinutes('09:00 PM'));

  const jan1Items = SAMPLE_CONTENT_ITEMS.filter((i) => i.date === '2027-01-01').reverse();
  const sorted = sortItemsChronologically(jan1Items);
  assert.deepEqual(
    sorted.map((i) => i.time),
    ['12:30 PM', '06:00 PM', '09:00 PM']
  );
});

test('getUpcomingTasks excludes Done items and prioritizes nearest upcoming dates', () => {
  const subset = SAMPLE_CONTENT_ITEMS.filter((i) => i.date >= '2026-12-06' && i.date <= '2026-12-08')
    .slice(0, 4)
    .map((item, idx) => (idx === 0 ? { ...item, status: 'Done' } : item));
  assert.equal(isItemDone(subset[0]), true);

  const upcoming = getUpcomingTasks(subset, '2026-12-06', 3);
  assert.equal(upcoming.length, 3);
  assert.equal(upcoming.some((i) => i.id === subset[0].id), false);
});

test('buildMonthGrid builds a valid Monday-first grid for December 2026', () => {
  const cells = buildMonthGrid(2026, 11); // December 2026
  assert.equal(cells.length % 7, 0);
  assert.equal(cells[0].isoDate, '2026-11-30');
  assert.equal(cells[0].inCurrentMonth, false);
  assert.equal(cells[1].isoDate, '2026-12-01');
  assert.equal(cells[1].inCurrentMonth, true);
  assert.ok(cells.some((c) => c.isoDate === '2026-12-31' && c.inCurrentMonth));
});

test('getInitialCalendarMonth selects the month of the nearest upcoming content item', () => {
  const initial = getInitialCalendarMonth(SAMPLE_CONTENT_ITEMS, '2026-12-06');
  assert.deepEqual(initial, { year: 2026, month: 11 });
});

test('mergeImportedItems appends safely without overwriting existing items or colliding IDs', () => {
  const existing = SAMPLE_CONTENT_ITEMS.slice(0, 2);
  const incoming = [
    { ...SAMPLE_CONTENT_ITEMS[0], title: 'New Imported Post' },
    { ...SAMPLE_CONTENT_ITEMS[2], id: 'brand-new-1', title: 'Second Imported Post' },
  ];

  const appended = mergeImportedItems(existing, incoming, 'append', 'batch1');
  assert.equal(appended.length, 4);
  assert.equal(appended[0].title, existing[0].title);
  assert.equal(appended[2].title, 'New Imported Post');
  assert.notEqual(appended[2].id, appended[0].id);

  const replaced = mergeImportedItems(existing, incoming, 'replace');
  assert.equal(replaced.length, 2);
  assert.equal(replaced[0].title, 'New Imported Post');
});
