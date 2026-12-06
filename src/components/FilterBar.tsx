import React from 'react';
import { Calendar as CalendarIcon, ListTodo, Search, X } from 'lucide-react';
import type { ContentFilters, DashboardViewMode } from '../types/content';

interface FilterBarProps {
  viewMode: DashboardViewMode;
  onChangeViewMode: (mode: DashboardViewMode) => void;
  filters: ContentFilters;
  onChangeFilters: (next: ContentFilters) => void;
  statuses: string[];
  platforms: string[];
  contentTypes: string[];
  seriesList: string[];
  sheets: string[];
  filteredCount: number;
  totalCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  viewMode,
  onChangeViewMode,
  filters,
  onChangeFilters,
  statuses,
  platforms,
  contentTypes,
  seriesList,
  sheets,
  filteredCount,
  totalCount,
}) => {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.platform !== 'all' ||
    filters.contentType !== 'all' ||
    filters.series !== 'all' ||
    filters.sheet !== 'all' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '';

  const clearAll = () => {
    onChangeFilters({
      search: '',
      status: 'all',
      platform: 'all',
      contentType: 'all',
      series: 'all',
      sheet: 'all',
      dateFrom: '',
      dateTo: '',
    });
  };

  return (
    <section aria-label="Calendar controls and filters" className="mb-6 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* View Mode Segmented Switcher */}
        <div
          role="group"
          aria-label="View mode"
          className="inline-flex items-center p-1 bg-[#EFECE7] rounded-lg self-start shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('calendar')}
            aria-pressed={viewMode === 'calendar'}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-white text-[#27252B] shadow-xs'
                : 'text-[#5E5B66] hover:text-[#27252B]'
            }`}
          >
            <CalendarIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Monthly Calendar</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-[#27252B] shadow-xs'
                : 'text-[#5E5B66] hover:text-[#27252B]'
            }`}
          >
            <ListTodo className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>List / To-Do</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 lg:max-w-md">
          <Search
            className="w-4 h-4 text-[#7D7986] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="content-search-input" className="sr-only">
            Search content calendar
          </label>
          <input
            id="content-search-input"
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            placeholder="Search titles, hooks, scripts, or notes..."
            className="w-full pl-10 pr-9 py-2 text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] placeholder:text-[#8C8894] focus:outline-none focus:border-[#27252B] transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, search: '' })}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7D7986] hover:text-[#27252B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <label htmlFor="filter-format" className="text-xs font-medium text-[#5E5B66]">
            Format
          </label>
          <select
            id="filter-format"
            value={filters.contentType}
            onChange={(e) => onChangeFilters({ ...filters, contentType: e.target.value })}
            className={`px-2.5 py-1.5 text-xs sm:text-sm bg-white border rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer ${
              filters.contentType.startsWith('!')
                ? 'border-[#EEC7C9] bg-[#FDF4F5]'
                : filters.contentType !== 'all'
                ? 'border-[#27252B]'
                : 'border-[#E6E3DE]'
            }`}
          >
            <option value="all">All formats</option>
            <optgroup label="Show only format">
              {contentTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </optgroup>
            <optgroup label="Filter out (hide)">
              {contentTypes.map((t) => (
                <option key={`hide-${t}`} value={`!${t}`}>
                  Exclude {t}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {seriesList.length > 0 && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="filter-series" className="text-xs font-medium text-[#5E5B66]">
              Series
            </label>
            <select
              id="filter-series"
              value={filters.series}
              onChange={(e) => onChangeFilters({ ...filters, series: e.target.value })}
              className={`px-2.5 py-1.5 text-xs sm:text-sm bg-white border rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer max-w-[195px] ${
                filters.series.startsWith('!')
                  ? 'border-[#EEC7C9] bg-[#FDF4F5]'
                  : filters.series !== 'all'
                  ? 'border-[#27252B]'
                  : 'border-[#E6E3DE]'
              }`}
            >
              <option value="all">All series</option>
              <optgroup label="Show only series">
                {seriesList.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Filter out (hide)">
                {seriesList.map((s) => (
                  <option key={`hide-${s}`} value={`!${s}`}>
                    Exclude {s}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <label htmlFor="filter-status" className="text-xs font-medium text-[#5E5B66]">
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => onChangeFilters({ ...filters, status: e.target.value })}
            className="px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer"
          >
            <option value="all">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <label htmlFor="filter-platform" className="text-xs font-medium text-[#5E5B66]">
            Platform
          </label>
          <select
            id="filter-platform"
            value={filters.platform}
            onChange={(e) => onChangeFilters({ ...filters, platform: e.target.value })}
            className="px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer"
          >
            <option value="all">All platforms</option>
            {platforms.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {sheets.length > 1 && (
          <div className="flex items-center gap-1.5">
            <label htmlFor="filter-sheet" className="text-xs font-medium text-[#5E5B66]">
              Sheet
            </label>
            <select
              id="filter-sheet"
              value={filters.sheet}
              onChange={(e) => onChangeFilters({ ...filters, sheet: e.target.value })}
              className="px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer"
            >
              <option value="all">All sheets</option>
              {sheets.map((sheet) => (
                <option key={sheet} value={sheet}>
                  {sheet}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <label htmlFor="filter-date-from" className="text-xs font-medium text-[#5E5B66]">
            From
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChangeFilters({ ...filters, dateFrom: e.target.value })}
            className="px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] tabular-nums focus:outline-none focus:border-[#27252B]"
          />
          <label htmlFor="filter-date-to" className="text-xs font-medium text-[#5E5B66] ml-1">
            To
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChangeFilters({ ...filters, dateTo: e.target.value })}
            className="px-2.5 py-1.5 text-xs sm:text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] tabular-nums focus:outline-none focus:border-[#27252B]"
          />
        </div>

        <div className="flex items-center gap-3 ml-auto text-xs text-[#5E5B66]">
          <span className="tabular-nums">
            Showing <strong className="font-semibold text-[#27252B]">{filteredCount}</strong> of{' '}
            {totalCount}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="font-medium text-[#27252B] underline underline-offset-2 hover:text-[#5E5B66] cursor-pointer whitespace-nowrap"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
