import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_CONTENT_ITEMS } from '../data/sampleContent';
import {
  DEFAULT_REUSABLE_BROLL_SHOTS,
  extractVideoBRollItems,
  filterVideoBRollItems,
  splitShotListIntoScenes,
} from './brollUtils';

test('splitShotListIntoScenes splits arrow-delimited and multi-line shot lists cleanly', () => {
  const scenes = splitShotListIntoScenes(
    '0:00-0:04: Excel screen record -> 0:04-0:15: Desk A-roll -> 0:15-0:26: Prototype flip'
  );
  assert.equal(scenes.length, 3);
  assert.equal(scenes[0], '0:00-0:04: Excel screen record');
  assert.equal(scenes[2], '0:15-0:26: Prototype flip');
});

test('extractVideoBRollItems extracts all video and shot-list items chronologically', () => {
  const entries = extractVideoBRollItems(SAMPLE_CONTENT_ITEMS);
  assert.ok(entries.length >= 600);
  assert.ok(entries[0].item.date <= entries[entries.length - 1].item.date);
  const ep1 = entries.find((e) => e.item.title.includes('Building OYT Ep. 01'));
  assert.ok(ep1);
  assert.ok(ep1.scenes.length >= 3);
});

test('filterVideoBRollItems filters by time window, exclude format/series, and filmed status', () => {
  const entries = extractVideoBRollItems(SAMPLE_CONTENT_ITEMS);
  const filmedSet = new Set<string>([entries[10].item.id]);

  const next7 = filterVideoBRollItems(entries, {
    window: 'next7',
    todayIso: '2026-12-06',
    format: 'all',
    series: 'all',
    filmingStatus: 'all',
    search: '',
    filmedPostIds: filmedSet,
  });
  assert.ok(next7.length >= 10);
  assert.ok(next7.every((e) => e.item.date >= '2026-12-06' && e.item.date <= '2026-12-13'));

  const noStories = filterVideoBRollItems(entries, {
    window: 'next7',
    todayIso: '2026-12-06',
    format: '!Story',
    series: 'all',
    filmingStatus: 'all',
    search: '',
    filmedPostIds: filmedSet,
  });
  assert.ok(noStories.length < next7.length);
  assert.ok(noStories.every((e) => e.item.contentType !== 'Story'));

  const onlyFilmed = filterVideoBRollItems(entries, {
    window: 'all',
    todayIso: '2026-12-06',
    format: 'all',
    series: 'all',
    filmingStatus: 'filmed',
    search: '',
    filmedPostIds: filmedSet,
  });
  assert.equal(onlyFilmed.length, 1);
  assert.equal(onlyFilmed[0].item.id, entries[10].item.id);
});

test('DEFAULT_REUSABLE_BROLL_SHOTS provides curated OYT filming setups across 5 categories', () => {
  assert.equal(DEFAULT_REUSABLE_BROLL_SHOTS.length, 15);
  const categories = new Set(DEFAULT_REUSABLE_BROLL_SHOTS.map((s) => s.category));
  assert.equal(categories.size, 5);
});
