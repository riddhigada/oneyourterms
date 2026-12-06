import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFullPageUrl,
  buildGithubIframeHtml,
  buildGithubLinksHtml,
  buildHashRoute,
  normalizeBaseUrl,
  parseHashRoute,
} from './hashRouter';

test('parseHashRoute resolves root and named section routes cleanly', () => {
  assert.deepEqual(parseHashRoute(''), { view: 'index', selectedPostId: null, queryFilters: {} });
  assert.deepEqual(parseHashRoute('#/'), { view: 'index', selectedPostId: null, queryFilters: {} });
  assert.deepEqual(parseHashRoute('#/calendar'), {
    view: 'calendar',
    selectedPostId: null,
    queryFilters: {},
  });
  assert.deepEqual(parseHashRoute('#/list'), {
    view: 'list',
    selectedPostId: null,
    queryFilters: {},
  });
  assert.deepEqual(parseHashRoute('#/broll'), {
    view: 'broll',
    selectedPostId: null,
    queryFilters: {},
  });
  assert.deepEqual(parseHashRoute('#/brand-guide'), {
    view: 'brand-guide',
    selectedPostId: null,
    queryFilters: {},
  });
});

test('parseHashRoute extracts post IDs and list query filters including exclude syntax', () => {
  const postRoute = parseHashRoute('#/post/oyt-dec-07-1');
  assert.equal(postRoute.selectedPostId, 'oyt-dec-07-1');

  const listRoute = parseHashRoute('#/list?series=Building+OYT&format=!Story&search=paper');
  assert.equal(listRoute.view, 'list');
  assert.equal(listRoute.selectedPostId, null);
  assert.equal(listRoute.queryFilters.series, 'Building OYT');
  assert.equal(listRoute.queryFilters.contentType, '!Story');
  assert.equal(listRoute.queryFilters.search, 'paper');
});

test('buildHashRoute creates canonical links for pages, filters, and posts', () => {
  assert.equal(buildHashRoute({ view: 'index' }), '#/');
  assert.equal(buildHashRoute({ view: 'calendar' }), '#/calendar');
  assert.equal(
    buildHashRoute({
      view: 'list',
      filters: { series: '90 Days, On My Terms', contentType: '90-Day Reel' },
    }),
    '#/list?format=90-Day+Reel&series=90+Days%2C+On+My+Terms'
  );
  assert.equal(buildHashRoute({ postId: 'oyt/post 1' }), '#/post/oyt%2Fpost%201');
});

test('normalizeBaseUrl cleans trailing slashes, hashes, and blocks unsafe protocols', () => {
  assert.equal(
    normalizeBaseUrl('https://myuser.github.io/oyt-studio/#/calendar'),
    'https://myuser.github.io/oyt-studio'
  );
  assert.equal(normalizeBaseUrl('myuser.github.io/oyt/'), 'https://myuser.github.io/oyt');
  assert.equal(normalizeBaseUrl('javascript:alert(1)'), '');
  assert.equal(
    buildFullPageUrl('https://myuser.github.io/oyt/', '#/broll'),
    'https://myuser.github.io/oyt/#/broll'
  );
});

test('buildGithubLinksHtml and buildGithubIframeHtml generate valid escaped snippets', () => {
  const html = buildGithubLinksHtml('https://myuser.github.io/oyt-calendar');
  assert.ok(html.includes('href="https://myuser.github.io/oyt-calendar/#/calendar"'));
  assert.ok(html.includes('href="https://myuser.github.io/oyt-calendar/#/broll"'));
  assert.ok(html.includes('href="https://myuser.github.io/oyt-calendar/#/brand-guide"'));

  const iframe = buildGithubIframeHtml('https://myuser.github.io/oyt-calendar', '#/calendar');
  assert.ok(iframe.includes('src="https://myuser.github.io/oyt-calendar/#/calendar"'));
  assert.ok(iframe.includes('<iframe'));
});
