import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Check,
  CheckCircle2,
  Circle,
  Clapperboard,
  Film,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { ContentItem, ReusableBRollShot } from '../types/content';
import { getBrandAccentForItem } from '../utils/brandColors';
import {
  extractVideoBRollItems,
  filterVideoBRollItems,
  type BRollFilmingFilter,
  type BRollTimeWindow,
} from '../utils/brollUtils';
import { formatIsoDateShort, getDistinctValues } from '../utils/calendarUtils';

interface BRollPageProps {
  items: ContentItem[];
  todayIso: string;
  filmedPostIds: string[];
  bankShots: ReusableBRollShot[];
  onTogglePostFilmed: (postId: string) => void;
  onToggleBankShotFilmed: (shotId: string) => void;
  onAddBankShot: (shot: Omit<ReusableBRollShot, 'id' | 'filmed' | 'isCustom'>) => void;
  onDeleteBankShot: (shotId: string) => void;
  onSelectPost: (postId: string) => void;
}

const PAGE_SIZE = 30;

const CATEGORY_COLORS: Record<string, { border: string; bg: string; label: string }> = {
  'Desk & Cozy Lifestyle': { border: 'border-[#EEC7C9]', bg: 'bg-[#FDF4F5]', label: 'text-[#8C454D]' },
  'Paper, Pen & Print Tests': { border: 'border-[#B5D6EE]', bg: 'bg-[#F2F8FC]', label: 'text-[#2B597A]' },
  'Planning & Sunday Resets': { border: 'border-[#F2E59C]', bg: 'bg-[#FDFBF0]', label: 'text-[#7A6A1F]' },
  '90-Day Habit & Evening Check-In': { border: 'border-[#C7D5B5]', bg: 'bg-[#F5F8F1]', label: 'text-[#445B2D]' },
  'Build-in-Public & Brand World': { border: 'border-[#D3C6DF]', bg: 'bg-[#F7F4FA]', label: 'text-[#5C4A72]' },
};

const BANK_CATEGORIES = [
  'Desk & Cozy Lifestyle',
  'Paper, Pen & Print Tests',
  'Planning & Sunday Resets',
  '90-Day Habit & Evening Check-In',
  'Build-in-Public & Brand World',
];

export const BRollPage: React.FC<BRollPageProps> = ({
  items,
  todayIso,
  filmedPostIds,
  bankShots,
  onTogglePostFilmed,
  onToggleBankShotFilmed,
  onAddBankShot,
  onDeleteBankShot,
  onSelectPost,
}) => {
  const [activeTab, setActiveTab] = useState<'calendar-shots' | 'reusable-bank'>('calendar-shots');
  const [timeWindow, setTimeWindow] = useState<BRollTimeWindow>('next30');
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [seriesFilter, setSeriesFilter] = useState<string>('all');
  const [filmingFilter, setFilmingFilter] = useState<BRollFilmingFilter>('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reusable bank filters + add form
  const [bankCategoryFilter, setBankCategoryFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState(BANK_CATEGORIES[0]);
  const [newDescription, setNewDescription] = useState('');
  const [newFramingTip, setNewFramingTip] = useState('');
  const [newPairedWith, setNewPairedWith] = useState('');

  const filmedSet = useMemo(() => new Set(filmedPostIds), [filmedPostIds]);

  const allVideoEntries = useMemo(() => extractVideoBRollItems(items), [items]);

  const availableFormats = useMemo(
    () => getDistinctValues(allVideoEntries.map((e) => e.item), (i) => i.contentType),
    [allVideoEntries]
  );

  const availableSeries = useMemo(
    () => getDistinctValues(allVideoEntries.map((e) => e.item), (i) => i.series),
    [allVideoEntries]
  );

  const next30Total = useMemo(
    () =>
      filterVideoBRollItems(allVideoEntries, {
        window: 'next30',
        todayIso,
        format: 'all',
        series: 'all',
        filmingStatus: 'all',
        search: '',
        filmedPostIds: filmedSet,
      }),
    [allVideoEntries, todayIso, filmedSet]
  );

  const next30FilmedCount = useMemo(
    () => next30Total.filter((e) => filmedSet.has(e.item.id)).length,
    [next30Total, filmedSet]
  );

  const filteredEntries = useMemo(
    () =>
      filterVideoBRollItems(allVideoEntries, {
        window: timeWindow,
        todayIso,
        format: formatFilter,
        series: seriesFilter,
        filmingStatus: filmingFilter,
        search,
        filmedPostIds: filmedSet,
      }),
    [allVideoEntries, timeWindow, todayIso, formatFilter, seriesFilter, filmingFilter, search, filmedSet]
  );

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  const bankFilmedCount = useMemo(
    () => bankShots.filter((s) => s.filmed).length,
    [bankShots]
  );

  const bankCategoriesPresent = useMemo(() => {
    const set = new Set<string>(BANK_CATEGORIES);
    for (const shot of bankShots) {
      if (shot.category) set.add(shot.category);
    }
    return Array.from(set);
  }, [bankShots]);

  const groupedBankShots = useMemo(() => {
    const filtered =
      bankCategoryFilter === 'all'
        ? bankShots
        : bankShots.filter((s) => s.category === bankCategoryFilter);

    const groups = new Map<string, ReusableBRollShot[]>();
    for (const shot of filtered) {
      const list = groups.get(shot.category) ?? [];
      list.push(shot);
      groups.set(shot.category, list);
    }
    return Array.from(groups.entries());
  }, [bankShots, bankCategoryFilter]);

  const handleAddShotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddBankShot({
      category: newCategory,
      title: newTitle.trim(),
      description: newDescription.trim() || 'Custom OYT B-roll clip for upcoming reels & stories.',
      framingTip: newFramingTip.trim() || 'Natural daylight · steady framing',
      pairedWith: newPairedWith.trim() || 'Reels & Daily Stories',
    });
    setNewTitle('');
    setNewDescription('');
    setNewFramingTip('');
    setNewPairedWith('');
    setShowAddForm(false);
  };

  return (
    <section aria-labelledby="broll-page-heading" className="space-y-6">
      {/* Page Header + Compact Summary Strip */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#7D7986] mb-1">
            Filming Prep &amp; Shot Lists
          </p>
          <h1
            id="broll-page-heading"
            className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[#27252B]"
          >
            B-Roll Shot Planner
          </h1>
          <p className="text-sm text-[#5E5B66] mt-1 max-w-2xl">
            See every B-roll clip needed for your upcoming Reels, 90-Day check-ins, and Stories—plus
            a reusable batch-filming bank so you never scramble for footage on busy days.
          </p>
        </div>

        {/* 3 Clean Metric Cards */}
        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          <div className="bg-white border border-[#B5D6EE] rounded-xl px-3.5 py-2.5 min-w-[110px]">
            <div className="text-[11px] font-medium text-[#2B597A]">Next 30 Days</div>
            <div className="text-lg font-bold text-[#27252B] tabular-nums mt-0.5">
              {next30Total.length}
              <span className="text-xs font-normal text-[#7D7986] ml-1">videos</span>
            </div>
          </div>
          <div className="bg-white border border-[#C7D5B5] rounded-xl px-3.5 py-2.5 min-w-[110px]">
            <div className="text-[11px] font-medium text-[#445B2D]">30d Filmed</div>
            <div className="text-lg font-bold text-[#27252B] tabular-nums mt-0.5">
              {next30FilmedCount}/{next30Total.length}
            </div>
          </div>
          <div className="bg-white border border-[#D3C6DF] rounded-xl px-3.5 py-2.5 min-w-[110px]">
            <div className="text-[11px] font-medium text-[#5C4A72]">Bank Ready</div>
            <div className="text-lg font-bold text-[#27252B] tabular-nums mt-0.5">
              {bankFilmedCount}/{bankShots.length}
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="B-Roll sections"
          className="inline-flex items-center p-1 bg-[#EFECE7] rounded-lg self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'calendar-shots'}
            onClick={() => setActiveTab('calendar-shots')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'calendar-shots'
                ? 'bg-white text-[#27252B] shadow-xs'
                : 'text-[#5E5B66] hover:text-[#27252B]'
            }`}
          >
            <Clapperboard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Upcoming Video Shots</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reusable-bank'}
            onClick={() => setActiveTab('reusable-bank')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'reusable-bank'
                ? 'bg-white text-[#27252B] shadow-xs'
                : 'text-[#5E5B66] hover:text-[#27252B]'
            }`}
          >
            <Film className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Reusable B-Roll Bank ({bankShots.length})</span>
          </button>
        </div>

        {activeTab === 'reusable-bank' && (
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 text-[#F2E59C]" aria-hidden="true" />
            <span>Add Custom B-Roll Shot</span>
          </button>
        )}
      </div>

      {/* TAB 1: Calendar Video Shot Lists */}
      {activeTab === 'calendar-shots' ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white border border-[#E6E3DE] rounded-xl p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Time Window Buttons */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Time window">
                {(
                  [
                    { id: 'next7', label: 'Next 7 days' },
                    { id: 'next30', label: 'Next 30 days' },
                    { id: 'upcoming', label: 'All upcoming' },
                    { id: 'all', label: 'Full calendar' },
                  ] as Array<{ id: BRollTimeWindow; label: string }>
                ).map((win) => (
                  <button
                    key={win.id}
                    type="button"
                    onClick={() => {
                      setTimeWindow(win.id);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      timeWindow === win.id
                        ? 'bg-[#27252B] text-white border-[#27252B]'
                        : 'bg-[#FAF9F7] text-[#5E5B66] border-[#E6E3DE] hover:border-[#27252B]/40 hover:text-[#27252B]'
                    }`}
                  >
                    {win.label}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative flex-1 lg:max-w-sm">
                <Search
                  className="w-4 h-4 text-[#7D7986] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Search shots, props, titles, or scenes..."
                  aria-label="Search B-roll shots"
                  className="w-full pl-9 pr-8 py-1.5 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] placeholder:text-[#8C8894] focus:outline-none focus:bg-white focus:border-[#27252B]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear B-roll search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#7D7986] hover:text-[#27252B] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="flex items-center gap-1.5">
                <label htmlFor="broll-format-filter" className="text-xs font-medium text-[#5E5B66]">
                  Format
                </label>
                <select
                  id="broll-format-filter"
                  value={formatFilter}
                  onChange={(e) => {
                    setFormatFilter(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer"
                >
                  <option value="all">All formats</option>
                  <optgroup label="Show only">
                    {availableFormats.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Exclude (hide)">
                    {availableFormats.map((f) => (
                      <option key={`ex-${f}`} value={`!${f}`}>
                        Exclude {f}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label htmlFor="broll-series-filter" className="text-xs font-medium text-[#5E5B66]">
                  Series
                </label>
                <select
                  id="broll-series-filter"
                  value={seriesFilter}
                  onChange={(e) => {
                    setSeriesFilter(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer max-w-[190px]"
                >
                  <option value="all">All series</option>
                  <optgroup label="Show only">
                    {availableSeries.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Exclude (hide)">
                    {availableSeries.map((s) => (
                      <option key={`ex-${s}`} value={`!${s}`}>
                        Exclude {s}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label htmlFor="broll-filming-filter" className="text-xs font-medium text-[#5E5B66]">
                  Footage
                </label>
                <select
                  id="broll-filming-filter"
                  value={filmingFilter}
                  onChange={(e) => setFilmingFilter(e.target.value as BRollFilmingFilter)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer"
                >
                  <option value="all">All shots</option>
                  <option value="pending">Need to film</option>
                  <option value="filmed">Already filmed</option>
                </select>
              </div>

              <span className="ml-auto text-xs text-[#5E5B66] tabular-nums">
                Showing <strong className="text-[#27252B]">{visibleEntries.length}</strong> of{' '}
                {filteredEntries.length} video plans
              </span>
            </div>
          </div>

          {/* Video Shot Cards */}
          {visibleEntries.length === 0 ? (
            <div className="bg-white border border-[#E6E3DE] rounded-xl p-10 text-center">
              <Camera className="w-6 h-6 text-[#7D7986] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-[#27252B]">
                No video B-roll items match those filters.
              </p>
              <p className="text-xs text-[#7D7986] mt-1">
                Try expanding the date window to &ldquo;All upcoming&rdquo; or clearing the search filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleEntries.map(({ item, scenes, shotText }) => {
                const isFilmed = filmedSet.has(item.id);
                const accent = getBrandAccentForItem(item.contentType, item.series);

                return (
                  <article
                    key={item.id}
                    className={`bg-white border rounded-xl overflow-hidden transition-colors ${
                      isFilmed ? 'border-[#C7D5B5] bg-[#FAFBF8]' : 'border-[#E6E3DE]'
                    }`}
                  >
                    <div className={`h-1 w-full ${accent.topBar}`} aria-hidden="true" />
                    <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5B66]">
                          <span className="font-mono font-medium text-[#27252B]">
                            {item.date ? formatIsoDateShort(item.date) : item.rawDate || 'Undated'}
                            {item.time ? ` · ${item.time}` : ''}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-medium ${accent.typeText}`}>{item.contentType}</span>
                          {item.series && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#5E5B66]">{item.series}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{item.platform}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectPost(item.id)}
                          className="group inline-flex items-start gap-1.5 text-left cursor-pointer"
                        >
                          <h2
                            className={`text-sm sm:text-base font-semibold leading-snug group-hover:underline ${
                              isFilmed ? 'text-[#5E5B66] line-through' : 'text-[#27252B]'
                            }`}
                          >
                            {item.title}
                          </h2>
                          <ArrowUpRight
                            className="w-4 h-4 text-[#7D7986] group-hover:text-[#27252B] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        </button>

                        {/* Extracted B-Roll / Scene Checklist */}
                        <div className={`rounded-lg border p-3 ${accent.cardSurface} ${accent.cardBorder}`}>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5E5B66] mb-1.5">
                            B-Roll &amp; Visual Shots Needed
                          </div>
                          {scenes.length > 1 ? (
                            <ol className="space-y-1.5 text-xs sm:text-sm text-[#27252B]">
                              {scenes.map((scene, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="font-mono text-[11px] font-semibold text-[#5E5B66] bg-white/80 border border-[#E6E3DE] rounded px-1.5 py-0.5 shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <span className="leading-relaxed">{scene}</span>
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="text-xs sm:text-sm text-[#27252B] leading-relaxed">
                              {shotText || 'No shot list added yet — click the title above to add B-roll notes in Edit Post.'}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Actions */}
                      <div className="flex sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-end gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onTogglePostFilmed(item.id)}
                          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                            isFilmed
                              ? 'bg-[#C7D5B5]/40 border-[#94B076] text-[#2F441E]'
                              : 'bg-white border-[#E6E3DE] text-[#27252B] hover:border-[#27252B]'
                          }`}
                        >
                          {isFilmed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#3D5926]" aria-hidden="true" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-[#7D7986]" aria-hidden="true" />
                          )}
                          <span>{isFilmed ? 'B-Roll Filmed' : 'Mark Filmed'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectPost(item.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] cursor-pointer whitespace-nowrap"
                        >
                          <span>Open Script &amp; Details</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {filteredEntries.length > visibleCount && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-4 py-2 text-xs sm:text-sm font-medium bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] hover:border-[#27252B] cursor-pointer"
                  >
                    Show {Math.min(PAGE_SIZE, filteredEntries.length - visibleCount)} more
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredEntries.length)}
                    className="px-3 py-2 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] underline underline-offset-2 cursor-pointer"
                  >
                    Show all ({filteredEntries.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: Reusable OYT B-Roll Bank */
        <div className="space-y-5">
          {/* Add Custom Shot Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddShotSubmit}
              className="bg-white border border-[#27252B] rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-lg font-bold text-[#27252B]">
                  Add Custom B-Roll Shot to Bank
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  aria-label="Close custom shot form"
                  className="p-1 text-[#7D7986] hover:text-[#27252B] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="custom-broll-title" className="block text-xs font-medium text-[#5E5B66] mb-1">
                    Shot Title *
                  </label>
                  <input
                    id="custom-broll-title"
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Unboxing pastel sticker sheet on sunlit desk"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
                <div>
                  <label htmlFor="custom-broll-category" className="block text-xs font-medium text-[#5E5B66] mb-1">
                    Category
                  </label>
                  <select
                    id="custom-broll-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  >
                    {BANK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="custom-broll-desc" className="block text-xs font-medium text-[#5E5B66] mb-1">
                    What to film
                  </label>
                  <textarea
                    id="custom-broll-desc"
                    rows={2}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Describe the exact movement, props, or journal page shown..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
                <div>
                  <label htmlFor="custom-broll-tip" className="block text-xs font-medium text-[#5E5B66] mb-1">
                    Lighting / Framing Tip
                  </label>
                  <input
                    id="custom-broll-tip"
                    type="text"
                    value={newFramingTip}
                    onChange={(e) => setNewFramingTip(e.target.value)}
                    placeholder="e.g., Overhead tripod · warm lamp"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
                <div>
                  <label htmlFor="custom-broll-paired" className="block text-xs font-medium text-[#5E5B66] mb-1">
                    Best Paired Series / Formats
                  </label>
                  <input
                    id="custom-broll-paired"
                    type="text"
                    value={newPairedWith}
                    onChange={(e) => setNewPairedWith(e.target.value)}
                    placeholder="e.g., Building OYT · Daily Stories"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-2 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] cursor-pointer"
                >
                  Save to B-Roll Bank
                </button>
              </div>
            </form>
          )}

          {/* Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBankCategoryFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                bankCategoryFilter === 'all'
                  ? 'bg-[#27252B] text-white border-[#27252B]'
                  : 'bg-white text-[#5E5B66] border-[#E6E3DE] hover:text-[#27252B]'
              }`}
            >
              All setups ({bankShots.length})
            </button>
            {bankCategoriesPresent.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setBankCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  bankCategoryFilter === cat
                    ? 'bg-[#27252B] text-white border-[#27252B]'
                    : 'bg-white text-[#5E5B66] border-[#E6E3DE] hover:text-[#27252B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grouped Bank Shots */}
          <div className="space-y-6">
            {groupedBankShots.map(([category, shots]) => {
              const style = CATEGORY_COLORS[category] ?? {
                border: 'border-[#E6E3DE]',
                bg: 'bg-[#FAF9F7]',
                label: 'text-[#5E5B66]',
              };
              const filmedInGroup = shots.filter((s) => s.filmed).length;

              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[#E6E3DE] pb-2">
                    <h2 className="font-editorial text-lg font-bold text-[#27252B]">{category}</h2>
                    <span className="text-xs text-[#7D7986] tabular-nums">
                      {filmedInGroup} of {shots.length} captured
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {shots.map((shot) => (
                      <article
                        key={shot.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                          shot.filmed
                            ? 'bg-[#F5F8F1] border-[#C7D5B5]'
                            : `bg-white ${style.border}`
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              className={`text-sm font-semibold leading-snug ${
                                shot.filmed ? 'text-[#5E5B66] line-through' : 'text-[#27252B]'
                              }`}
                            >
                              {shot.title}
                            </h3>
                            {shot.isCustom && (
                              <button
                                type="button"
                                onClick={() => onDeleteBankShot(shot.id)}
                                aria-label={`Delete ${shot.title}`}
                                className="p-1 text-[#7D7986] hover:text-[#8C454D] cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-[#5E5B66] leading-relaxed">
                            {shot.description}
                          </p>
                          <div className={`rounded-lg px-2.5 py-2 text-[11px] ${style.bg} text-[#27252B]`}>
                            <span className={`font-semibold ${style.label}`}>Framing: </span>
                            {shot.framingTip}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#E6E3DE]/70 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[#7D7986] truncate" title={shot.pairedWith}>
                            {shot.pairedWith}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleBankShotFilmed(shot.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer shrink-0 ${
                              shot.filmed
                                ? 'bg-[#C7D5B5]/50 border-[#94B076] text-[#2F441E]'
                                : 'bg-white border-[#E6E3DE] text-[#27252B] hover:border-[#27252B]'
                            }`}
                          >
                            {shot.filmed ? (
                              <Check className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <Circle className="w-3 h-3 text-[#7D7986]" aria-hidden="true" />
                            )}
                            <span>{shot.filmed ? 'Captured' : 'Mark Ready'}</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
