import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clapperboard,
  Code2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Globe,
  ListTodo,
  Plus,
} from 'lucide-react';
import type {
  CalendarSourceMeta,
  ContentFilters,
  ContentItem,
  DashboardViewMode,
  ReusableBRollShot,
} from '../types/content';
import { getBrandAccentForItem } from '../utils/brandColors';
import { extractVideoBRollItems } from '../utils/brollUtils';
import { formatIsoDateShort } from '../utils/calendarUtils';
import {
  buildFullPageUrl,
  buildGithubIframeHtml,
  buildGithubLinksHtml,
  buildHashRoute,
  normalizeBaseUrl,
  SITE_INDEX_LINKS,
} from '../utils/hashRouter';

interface IndexPageProps {
  items: ContentItem[];
  upcomingItems: ContentItem[];
  completedCount: number;
  meta: CalendarSourceMeta;
  filmedPostIds: string[];
  bankShots: ReusableBRollShot[];
  websiteUrl: string;
  onChangeWebsiteUrl: (url: string) => void;
  onNavigateView: (view: DashboardViewMode) => void;
  onNavigateFilteredList: (partialFilters: Partial<ContentFilters>) => void;
  onSelectPost: (postId: string) => void;
  onCreateNewPost: () => void;
  onOpenImport: () => void;
}

type GithubSnippetTab = 'links' | 'iframe' | 'deploy';

export const IndexPage: React.FC<IndexPageProps> = ({
  items,
  upcomingItems,
  completedCount,
  meta,
  filmedPostIds,
  bankShots,
  websiteUrl,
  onChangeWebsiteUrl,
  onNavigateView,
  onNavigateFilteredList,
  onSelectPost,
  onCreateNewPost,
  onOpenImport,
}) => {
  const [snippetTab, setSnippetTab] = useState<GithubSnippetTab>('links');
  const [embedStartHash, setEmbedStartHash] = useState<string>('#/calendar');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const currentOriginBase = useMemo(() => {
    if (typeof window === 'undefined') return 'https://yourusername.github.io/oyt-calendar';
    const pathWithoutIndex = window.location.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '');
    return `${window.location.origin}${pathWithoutIndex}`;
  }, []);

  const effectiveBaseUrl = useMemo(() => {
    const cleaned = normalizeBaseUrl(websiteUrl);
    return cleaned || currentOriginBase;
  }, [websiteUrl, currentOriginBase]);

  const distinctDaysCount = useMemo(() => {
    const dates = new Set(items.map((i) => i.date).filter(Boolean));
    return dates.size;
  }, [items]);

  const videoBRollStats = useMemo(() => {
    const videoShots = extractVideoBRollItems(items);
    const filmedSet = new Set(filmedPostIds);
    const filmedVideos = videoShots.filter((s) => filmedSet.has(s.item.id)).length;
    const filmedBank = bankShots.filter((s) => s.filmed).length;
    return {
      totalVideoShots: videoShots.length,
      filmedVideos,
      totalBank: bankShots.length,
      filmedBank,
    };
  }, [items, filmedPostIds, bankShots]);

  const topSeries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = item.series?.trim();
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6);
  }, [items]);

  const topFormats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = item.contentType?.trim();
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5);
  }, [items]);

  const githubLinksSnippet = useMemo(
    () => buildGithubLinksHtml(effectiveBaseUrl),
    [effectiveBaseUrl]
  );

  const githubIframeSnippet = useMemo(
    () => buildGithubIframeHtml(effectiveBaseUrl, embedStartHash),
    [effectiveBaseUrl, embedStartHash]
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  };

  const remainingCount = Math.max(0, items.length - completedCount);

  const directoryCards: Array<{
    number: string;
    id: DashboardViewMode;
    title: string;
    description: string;
    metaLine: string;
    hash: string;
    topBar: string;
    iconBg: string;
    iconColor: string;
    icon: React.ReactNode;
  }> = [
    {
      number: '01',
      id: 'calendar',
      title: 'Monthly Calendar',
      description:
        'Browse every post day-by-day across Dec 2026 – Dec 2027 with morning and evening slots, color-coded by OYT format.',
      metaLine: `${items.length} posts · ${distinctDaysCount} active days`,
      hash: '#/calendar',
      topBar: 'bg-[#B5D6EE]',
      iconBg: 'bg-[#F2F8FC]',
      iconColor: 'text-[#1E4E6E]',
      icon: <Calendar className="w-5 h-5" aria-hidden="true" />,
    },
    {
      number: '02',
      id: 'list',
      title: 'List & To-Do Queue',
      description:
        'Search scripts, include or hide formats and series, filter by date range, and check off posts as you finish them.',
      metaLine: `${remainingCount} upcoming · ${completedCount} completed`,
      hash: '#/list',
      topBar: 'bg-[#D3C6DF]',
      iconBg: 'bg-[#F7F3FA]',
      iconColor: 'text-[#4C3961]',
      icon: <ListTodo className="w-5 h-5" aria-hidden="true" />,
    },
    {
      number: '03',
      id: 'broll',
      title: 'B-Roll Shot Planner',
      description:
        'See every video shot list extracted from your calendar alongside your reusable OYT B-Roll Bank and framing notes.',
      metaLine: `${videoBRollStats.totalVideoShots} video shoots · ${videoBRollStats.filmedBank}/${videoBRollStats.totalBank} bank shots filmed`,
      hash: '#/broll',
      topBar: 'bg-[#C7D5B5]',
      iconBg: 'bg-[#F5F8F1]',
      iconColor: 'text-[#394D26]',
      icon: <Clapperboard className="w-5 h-5" aria-hidden="true" />,
    },
    {
      number: '04',
      id: 'brand-guide',
      title: 'OYT Brand Guidelines',
      description:
        'Reference the official OYT pastel palette, typography hierarchy, zero-guilt voice rules, product catalog, and Q1–Q4 rollout.',
      metaLine: 'Colors, typography, voice & 4-collection map',
      hash: '#/brand-guide',
      topBar: 'bg-[#EEC7C9]',
      iconBg: 'bg-[#FDF4F5]',
      iconColor: 'text-[#733036]',
      icon: <BookOpen className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  const normalizedCustomUrl = normalizeBaseUrl(websiteUrl);

  return (
    <div className="space-y-10">
      {/* Hero & Studio Overview */}
      <section className="bg-white border border-[#E6E3DE] rounded-2xl overflow-hidden">
        <div className="h-1.5 w-full flex" aria-hidden="true">
          <div className="flex-1 bg-[#EEC7C9]" />
          <div className="flex-1 bg-[#D3C6DF]" />
          <div className="flex-1 bg-[#B5D6EE]" />
          <div className="flex-1 bg-[#C7D5B5]" />
          <div className="flex-1 bg-[#F2E59C]" />
        </div>

        <div className="p-6 sm:p-9 lg:p-10">
          <p className="text-xs font-medium tracking-wide text-[#5E5B66]">
            On Your Terms (OYT.) · Content Studio Index
          </p>

          <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#27252B] leading-tight [text-wrap:balance]">
                Every OYT page, linked in one calm hub.
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#5E5B66] leading-relaxed">
                Open your monthly schedule, filtered to-do list, B-roll filming checklist, or
                brand guidelines directly—or copy ready-to-paste links and embeds for your
                GitHub-hosted website.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="#/calendar"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('calendar');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B]"
              >
                <span>Open Monthly Calendar</span>
                <ArrowRight className="w-4 h-4 text-[#F2E59C]" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onCreateNewPost}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#27252B] bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg hover:bg-[#F3EFEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>New Post</span>
              </button>

              <button
                type="button"
                onClick={onOpenImport}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#27252B] bg-white border border-[#E6E3DE] rounded-lg hover:bg-[#FAF9F7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#5E5B66]" aria-hidden="true" />
                <span>Import / Export</span>
              </button>
            </div>
          </div>

          {/* Unboxed Typographic Studio Metrics Strip */}
          <div className="mt-7 pt-5 border-t border-[#EFECE7] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#5E5B66] tabular-nums">
            <span>
              <strong className="font-semibold text-[#27252B]">{items.length}</strong> scheduled
              posts
            </span>
            <span aria-hidden="true" className="text-[#CBC7BF]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#27252B]">{distinctDaysCount}</strong> days
              mapped
            </span>
            <span aria-hidden="true" className="text-[#CBC7BF]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#27252B]">{completedCount}</strong> completed
            </span>
            <span aria-hidden="true" className="text-[#CBC7BF]">
              ·
            </span>
            <span>
              <strong className="font-semibold text-[#27252B]">
                {videoBRollStats.totalVideoShots}
              </strong>{' '}
              video shot lists
            </span>
            <span aria-hidden="true" className="text-[#CBC7BF]">
              ·
            </span>
            <span className="truncate max-w-full sm:max-w-md" title={meta.fileName}>
              Source: <strong className="font-medium text-[#27252B]">{meta.fileName}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Core Pages Directory (4-Card Grid) */}
      <section aria-labelledby="directory-heading">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2
              id="directory-heading"
              className="font-editorial text-2xl font-semibold text-[#27252B]"
            >
              Pages Directory
            </h2>
            <p className="text-sm text-[#5E5B66] mt-0.5">
              Every section has its own clean link for bookmarking and GitHub Pages navigation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {directoryCards.map((card) => (
            <a
              key={card.id}
              href={card.hash}
              onClick={(e) => {
                e.preventDefault();
                onNavigateView(card.id);
              }}
              className="group bg-white border border-[#E6E3DE] rounded-2xl overflow-hidden flex flex-col justify-between transition-all hover:border-[#27252B]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B]"
            >
              <div>
                <div className={`h-1.5 w-full ${card.topBar}`} aria-hidden="true" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0`}
                    >
                      {card.icon}
                    </div>
                    <span className="font-mono text-xs text-[#7D7986]">{card.hash}</span>
                  </div>

                  <h3 className="mt-4 font-editorial text-xl font-semibold text-[#27252B] group-hover:underline decoration-[#27252B]/40 underline-offset-4">
                    {card.number}. {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5E5B66] leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className="px-6 py-3.5 border-t border-[#EFECE7] bg-[#FAF9F7]/60 flex items-center justify-between gap-3 text-xs">
                <span className="text-[#5E5B66] tabular-nums">{card.metaLine}</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#27252B] whitespace-nowrap shrink-0">
                  <span>Open page</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Quick Series / Format Deep Links + Coming Up First */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left: Series & Format Quick Links */}
        <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#27252B]">
              Jump by Series or Format
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5B66] mt-1">
              Direct filtered links straight into your List View queue.
            </p>

            {/* Series list */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#7D7986] mb-2">Content Series</p>
              <div className="divide-y divide-[#EFECE7] border-t border-b border-[#EFECE7]">
                {topSeries.map(([seriesName, count]) => {
                  const href = buildHashRoute({
                    view: 'list',
                    filters: { series: seriesName },
                  });
                  return (
                    <a
                      key={seriesName}
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateFilteredList({ series: seriesName });
                      }}
                      className="py-2.5 flex items-center justify-between gap-3 text-sm text-[#27252B] hover:bg-[#FAF9F7] px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <span className="font-medium truncate">{seriesName}</span>
                      <span className="inline-flex items-center gap-2 text-xs text-[#5E5B66] tabular-nums shrink-0">
                        <span>{count} posts</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#7D7986]" aria-hidden="true" />
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Formats list */}
            <div className="mt-5">
              <p className="text-xs font-medium text-[#7D7986] mb-2">Formats</p>
              <div className="flex flex-wrap gap-2">
                {topFormats.map(([formatName, count]) => {
                  const href = buildHashRoute({
                    view: 'list',
                    filters: { contentType: formatName },
                  });
                  return (
                    <a
                      key={formatName}
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateFilteredList({ contentType: formatName });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#27252B] bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg hover:border-[#27252B]/40 hover:bg-[#F3EFEA] transition-colors whitespace-nowrap"
                    >
                      <span>{formatName}</span>
                      <span className="text-[#7D7986] tabular-nums">({count})</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#EFECE7] flex items-center justify-between text-xs text-[#5E5B66]">
            <span>Want to hide Daily Stories?</span>
            <a
              href={buildHashRoute({ view: 'list', filters: { contentType: '!Story' } })}
              onClick={(e) => {
                e.preventDefault();
                onNavigateFilteredList({ contentType: '!Story' });
              }}
              className="font-medium text-[#27252B] hover:underline whitespace-nowrap"
            >
              Open Feed Posts Only →
            </a>
          </div>
        </div>

        {/* Right: Coming Up First */}
        <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#27252B]">
                  Coming Up First
                </h2>
                <p className="text-xs sm:text-sm text-[#5E5B66] mt-1">
                  Click any post to open its script, hooks, shot list, and checklist.
                </p>
              </div>
              <a
                href="#/calendar"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateView('calendar');
                }}
                className="text-xs font-medium text-[#27252B] hover:underline whitespace-nowrap shrink-0"
              >
                Full calendar →
              </a>
            </div>

            {upcomingItems.length === 0 ? (
              <div className="mt-6 py-10 text-center text-sm text-[#5E5B66] bg-[#FAF9F7] rounded-xl border border-[#EFECE7]">
                All scheduled posts are marked done. Take a breather or add a new idea.
              </div>
            ) : (
              <div className="mt-5 divide-y divide-[#EFECE7] border-t border-b border-[#EFECE7]">
                {upcomingItems.map((item) => {
                  const accent = getBrandAccentForItem(item.contentType, item.series);
                  const postHref = buildHashRoute({ postId: item.id });
                  return (
                    <a
                      key={item.id}
                      href={postHref}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectPost(item.id);
                      }}
                      className="py-3 flex items-start justify-between gap-3 hover:bg-[#FAF9F7] px-2 -mx-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E5B66] tabular-nums">
                          <span className="font-medium text-[#27252B]">
                            {item.date ? formatIsoDateShort(item.date) : item.rawDate || 'Undated'}
                          </span>
                          {item.time && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{item.time}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className={`font-medium ${accent.typeText}`}>
                            {item.contentType}
                          </span>
                          {item.series && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{item.series}</span>
                            </>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-[#27252B] truncate">
                          {item.title}
                        </p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#7D7986] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-[#EFECE7] flex items-center justify-between text-xs text-[#5E5B66]">
            <span>Deep links stay valid when shared or bookmarked.</span>
            <a
              href="#/list"
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('list');
              }}
              className="font-medium text-[#27252B] hover:underline whitespace-nowrap"
            >
              Browse all {items.length} posts →
            </a>
          </div>
        </div>
      </section>

      {/* Link & Host on Your GitHub Website */}
      <section
        aria-labelledby="github-website-heading"
        className="bg-white border border-[#E6E3DE] rounded-2xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-[#EFECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#27252B]">
              <Globe className="w-4 h-4 text-[#5E5B66]" aria-hidden="true" />
              <h2 id="github-website-heading" className="font-editorial text-xl font-semibold">
                Link to Your GitHub Website
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5E5B66] mt-1">
              Add your GitHub Pages URL below to generate direct links and copy-ready HTML for your
              hosted site.
            </p>
          </div>
          {normalizedCustomUrl && (
            <a
              href={normalizedCustomUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#27252B] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Visit your site</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="p-6 space-y-6">
          {/* GitHub Website Base URL Input */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label
                htmlFor="github-website-url"
                className="block text-xs font-medium text-[#5E5B66] mb-1.5"
              >
                Your GitHub Pages / Website URL
              </label>
              <input
                id="github-website-url"
                type="url"
                value={websiteUrl}
                onChange={(e) => onChangeWebsiteUrl(e.target.value)}
                placeholder="https://yourusername.github.io/oyt-calendar"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] placeholder:text-[#9A96A3] focus:outline-none focus:border-[#27252B] font-mono"
              />
            </div>
            {websiteUrl && (
              <button
                type="button"
                onClick={() => onChangeWebsiteUrl('')}
                className="px-3.5 py-2 text-xs font-medium text-[#5E5B66] bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg hover:text-[#27252B] hover:border-[#27252B]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Use current URL
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Direct Page Links Table */}
            <div>
              <p className="text-xs font-medium text-[#5E5B66] mb-2.5">
                Direct Links for Every Page
              </p>
              <div className="divide-y divide-[#EFECE7] border border-[#EFECE7] rounded-xl overflow-hidden">
                {SITE_INDEX_LINKS.map((link) => {
                  const fullUrl = buildFullPageUrl(effectiveBaseUrl, link.hash);
                  const isCopied = copiedKey === `url-${link.id}`;
                  return (
                    <div
                      key={link.id}
                      className="px-3.5 py-2.5 bg-[#FAF9F7]/40 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <a
                          href={link.hash}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigateView(link.id);
                          }}
                          className="text-xs font-semibold text-[#27252B] hover:underline"
                        >
                          {link.label}
                        </a>
                        <p className="font-mono text-[11px] text-[#7D7986] truncate" title={fullUrl}>
                          {fullUrl}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(`url-${link.id}`, fullUrl)}
                        aria-label={`Copy link for ${link.label}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#27252B] bg-white border border-[#E6E3DE] rounded-md hover:border-[#27252B]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#394D26]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#5E5B66]" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Ready-to-Paste Code Snippets / GitHub Pages Checklist */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div
                  role="tablist"
                  aria-label="GitHub website integration options"
                  className="inline-flex items-center gap-1 p-1 bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={snippetTab === 'links'}
                    onClick={() => setSnippetTab('links')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      snippetTab === 'links'
                        ? 'bg-white text-[#27252B] shadow-xs'
                        : 'text-[#5E5B66] hover:text-[#27252B]'
                    }`}
                  >
                    HTML Links
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={snippetTab === 'iframe'}
                    onClick={() => setSnippetTab('iframe')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      snippetTab === 'iframe'
                        ? 'bg-white text-[#27252B] shadow-xs'
                        : 'text-[#5E5B66] hover:text-[#27252B]'
                    }`}
                  >
                    Embed (iframe)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={snippetTab === 'deploy'}
                    onClick={() => setSnippetTab('deploy')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      snippetTab === 'deploy'
                        ? 'bg-white text-[#27252B] shadow-xs'
                        : 'text-[#5E5B66] hover:text-[#27252B]'
                    }`}
                  >
                    GitHub Pages Setup
                  </button>
                </div>

                {snippetTab !== 'deploy' && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        snippetTab === 'links' ? 'html-links' : 'html-iframe',
                        snippetTab === 'links' ? githubLinksSnippet : githubIframeSnippet
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedKey === (snippetTab === 'links' ? 'html-links' : 'html-iframe') ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C7D5B5]" aria-hidden="true" />
                        <span>Copied HTML</span>
                      </>
                    ) : (
                      <>
                        <Code2 className="w-3.5 h-3.5 text-[#F2E59C]" aria-hidden="true" />
                        <span>Copy HTML</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {snippetTab === 'links' && (
                <pre className="p-4 bg-[#27252B] text-[#FAF9F7] rounded-xl text-xs font-mono whitespace-pre-wrap break-words leading-relaxed">
                  <code>{githubLinksSnippet}</code>
                </pre>
              )}

              {snippetTab === 'iframe' && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#5E5B66]">
                    <label htmlFor="embed-page-select" className="font-medium whitespace-nowrap">
                      Start view:
                    </label>
                    <select
                      id="embed-page-select"
                      value={embedStartHash}
                      onChange={(e) => setEmbedStartHash(e.target.value)}
                      className="px-2.5 py-1 bg-[#FAF9F7] border border-[#E6E3DE] rounded-md text-xs text-[#27252B]"
                    >
                      {SITE_INDEX_LINKS.map((link) => (
                        <option key={link.id} value={link.hash}>
                          {link.label} ({link.hash})
                        </option>
                      ))}
                    </select>
                  </div>
                  <pre className="p-4 bg-[#27252B] text-[#FAF9F7] rounded-xl text-xs font-mono whitespace-pre-wrap break-words leading-relaxed">
                    <code>{githubIframeSnippet}</code>
                  </pre>
                </div>
              )}

              {snippetTab === 'deploy' && (
                <div className="p-4 bg-[#FAF9F7] border border-[#EFECE7] rounded-xl space-y-3 text-xs sm:text-sm text-[#5E5B66]">
                  <p className="font-medium text-[#27252B]">
                    This project is pre-configured for GitHub Pages:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                    <li>
                      Push this project to your GitHub repository (it includes relative asset paths
                      and a GitHub Pages workflow).
                    </li>
                    <li>
                      In GitHub, open <strong className="text-[#27252B]">Settings → Pages</strong>{' '}
                      and set <strong className="text-[#27252B]">Source</strong> to{' '}
                      <strong className="text-[#27252B]">GitHub Actions</strong>.
                    </li>
                    <li>
                      Once live, paste your GitHub Pages URL above—or drop the{' '}
                      <strong className="text-[#27252B]">HTML Links</strong> or{' '}
                      <strong className="text-[#27252B]">Embed</strong> snippet into your main
                      website&apos;s <span className="font-mono text-xs">index.html</span>.
                    </li>
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
