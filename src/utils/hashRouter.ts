import type { ContentFilters, DashboardViewMode } from '../types/content';

export interface ParsedHashRoute {
  view: DashboardViewMode;
  selectedPostId: string | null;
  queryFilters: Partial<ContentFilters>;
}

const VALID_VIEWS = new Set<DashboardViewMode>([
  'index',
  'calendar',
  'list',
  'broll',
  'brand-guide',
]);

/**
 * Parses a browser location hash (e.g. "#/calendar", "#/list?series=Building+OYT", "#/post/oyt-1")
 * into view state so deep links work reliably on static hosts like GitHub Pages.
 */
export function parseHashRoute(rawHash: string): ParsedHashRoute {
  const trimmed = (rawHash ?? '').trim();
  const withoutHash = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  const [rawPath = '', rawQuery = ''] = withoutHash.split('?');
  const cleanedPath = rawPath.replace(/^\/+/, '').replace(/\/+$/, '');

  const queryFilters: Partial<ContentFilters> = {};
  if (rawQuery) {
    const params = new URLSearchParams(rawQuery);
    const search = params.get('search');
    const status = params.get('status');
    const platform = params.get('platform');
    const format = params.get('format') ?? params.get('contentType');
    const series = params.get('series');
    const sheet = params.get('sheet');
    const dateFrom = params.get('from') ?? params.get('dateFrom');
    const dateTo = params.get('to') ?? params.get('dateTo');

    if (search) queryFilters.search = search;
    if (status) queryFilters.status = status;
    if (platform) queryFilters.platform = platform;
    if (format) queryFilters.contentType = format;
    if (series) queryFilters.series = series;
    if (sheet) queryFilters.sheet = sheet;
    if (dateFrom) queryFilters.dateFrom = dateFrom;
    if (dateTo) queryFilters.dateTo = dateTo;
  }

  if (!cleanedPath || cleanedPath === 'index' || cleanedPath === 'home') {
    return { view: 'index', selectedPostId: null, queryFilters };
  }

  if (cleanedPath.startsWith('post/')) {
    const encodedId = cleanedPath.slice('post/'.length);
    if (encodedId) {
      try {
        return {
          view: 'calendar',
          selectedPostId: decodeURIComponent(encodedId),
          queryFilters,
        };
      } catch {
        return {
          view: 'calendar',
          selectedPostId: encodedId,
          queryFilters,
        };
      }
    }
  }

  if (VALID_VIEWS.has(cleanedPath as DashboardViewMode)) {
    return {
      view: cleanedPath as DashboardViewMode,
      selectedPostId: null,
      queryFilters,
    };
  }

  return { view: 'index', selectedPostId: null, queryFilters };
}

/**
 * Builds a canonical hash link (e.g. "#/calendar", "#/list?series=Building+OYT", "#/post/abc").
 */
export function buildHashRoute(options: {
  view?: DashboardViewMode;
  postId?: string | null;
  filters?: Partial<ContentFilters>;
}): string {
  if (options.postId) {
    return `#/post/${encodeURIComponent(options.postId)}`;
  }

  const view = options.view ?? 'index';
  const basePath = view === 'index' ? '#/' : `#/${view}`;

  if (!options.filters) {
    return basePath;
  }

  const params = new URLSearchParams();
  if (options.filters.search) params.set('search', options.filters.search);
  if (options.filters.status && options.filters.status !== 'all') {
    params.set('status', options.filters.status);
  }
  if (options.filters.platform && options.filters.platform !== 'all') {
    params.set('platform', options.filters.platform);
  }
  if (options.filters.contentType && options.filters.contentType !== 'all') {
    params.set('format', options.filters.contentType);
  }
  if (options.filters.series && options.filters.series !== 'all') {
    params.set('series', options.filters.series);
  }
  if (options.filters.sheet && options.filters.sheet !== 'all') {
    params.set('sheet', options.filters.sheet);
  }
  if (options.filters.dateFrom) params.set('from', options.filters.dateFrom);
  if (options.filters.dateTo) params.set('to', options.filters.dateTo);

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

/**
 * Normalizes a GitHub Pages or custom website base URL (removes trailing hash/query/slashes).
 */
export function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return '';

  // Remove any hash or query appended by mistake
  const withoutHash = trimmed.split('#')[0].split('?')[0].trim();
  if (!withoutHash) return '';

  // Allow relative paths or full http(s) URLs; reject unsafe protocols
  if (/^(javascript|data|vbscript):/i.test(withoutHash)) {
    return '';
  }

  const withProtocol =
    /^https?:\/\//i.test(withoutHash) || withoutHash.startsWith('/') || withoutHash.startsWith('./')
      ? withoutHash
      : `https://${withoutHash}`;

  return withProtocol.replace(/\/+$/, '');
}

/**
 * Builds a full deep link for a given hash route using a base website URL.
 */
export function buildFullPageUrl(baseUrl: string, hashRoute: string): string {
  const cleanHash = hashRoute.startsWith('#') ? hashRoute : `#/${hashRoute.replace(/^\/+/, '')}`;
  const cleanBase = normalizeBaseUrl(baseUrl);
  if (!cleanBase) return cleanHash;
  return `${cleanBase}/${cleanHash}`;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export interface SiteIndexLink {
  id: DashboardViewMode;
  label: string;
  shortDesc: string;
  hash: string;
}

export const SITE_INDEX_LINKS: SiteIndexLink[] = [
  {
    id: 'index',
    label: 'OYT. Content Studio Index',
    shortDesc: 'Home directory linking all pages',
    hash: '#/',
  },
  {
    id: 'calendar',
    label: 'Monthly Calendar',
    shortDesc: 'Dec 7, 2026 – Dec 31, 2027 schedule grid',
    hash: '#/calendar',
  },
  {
    id: 'list',
    label: 'List & To-Do Queue',
    shortDesc: 'Searchable list with format & series filters',
    hash: '#/list',
  },
  {
    id: 'broll',
    label: 'B-Roll Shot Planner',
    shortDesc: 'Video shot checklists & reusable B-roll bank',
    hash: '#/broll',
  },
  {
    id: 'brand-guide',
    label: 'OYT Brand Guidelines',
    shortDesc: 'Colors, voice rules, typography & catalog',
    hash: '#/brand-guide',
  },
];

/**
 * Generates clean, copy-ready HTML navigation links that the user can paste
 * directly into their GitHub Pages website's index.html.
 */
export function buildGithubLinksHtml(baseUrl: string): string {
  const linkItems = SITE_INDEX_LINKS.map((link) => {
    const href = escapeHtmlAttr(buildFullPageUrl(baseUrl, link.hash));
    return `    <li>\n      <a href="${href}">${link.label}</a> — ${link.shortDesc}\n    </li>`;
  }).join('\n');

  return `<section aria-label="OYT Content Studio Links">
  <h2>On Your Terms (OYT.) — Content Studio</h2>
  <ul>
${linkItems}
  </ul>
</section>`;
}

/**
 * Generates a responsive iframe embed snippet for embedding any OYT Studio page
 * directly inside a GitHub Pages HTML file.
 */
export function buildGithubIframeHtml(baseUrl: string, initialHash = '#/'): string {
  const src = escapeHtmlAttr(buildFullPageUrl(baseUrl, initialHash));
  return `<iframe
  src="${src}"
  title="On Your Terms (OYT.) Content Studio"
  style="width: 100%; min-height: 820px; border: 1px solid #E6E3DE; border-radius: 12px;"
  loading="lazy"
></iframe>`;
}
