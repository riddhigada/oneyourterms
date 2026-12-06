import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ContentItem } from '../types/content';
import { getBrandAccentForItem } from '../utils/brandColors';
import {
  buildMonthGrid,
  formatIsoDateShort,
  formatMonthHeading,
  isItemDone,
  sortItemsChronologically,
} from '../utils/calendarUtils';
import { StatusTag } from './StatusTag';

interface CalendarGridProps {
  items: ContentItem[];
  year: number;
  month: number;
  todayIso: string;
  onChangeMonth: (year: number, month: number) => void;
  onSelectItem: (id: string) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  items,
  year,
  month,
  todayIso,
  onChangeMonth,
  onSelectItem,
}) => {
  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, ContentItem[]>();
    for (const item of sortItemsChronologically(items)) {
      if (!item.date) continue;
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    return map;
  }, [items]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;

  const itemsInVisibleMonth = useMemo(
    () => sortItemsChronologically(items.filter((i) => i.date.startsWith(monthPrefix))),
    [items, monthPrefix]
  );

  const undatedItems = useMemo(
    () => items.filter((item) => !item.date),
    [items]
  );

  const firstDatedItem = useMemo(
    () => sortItemsChronologically(items.filter((item) => Boolean(item.date)))[0],
    [items]
  );

  const handlePrevMonth = () => {
    if (month === 0) {
      onChangeMonth(year - 1, 11);
    } else {
      onChangeMonth(year, month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      onChangeMonth(year + 1, 0);
    } else {
      onChangeMonth(year, month + 1);
    }
  };

  const handleJumpToday = () => {
    const [y, m] = todayIso.split('-').map(Number);
    onChangeMonth(y, m - 1);
  };

  const handleJumpToFirstItem = () => {
    if (!firstDatedItem?.date) return;
    const [y, m] = firstDatedItem.date.split('-').map(Number);
    onChangeMonth(y, m - 1);
  };

  return (
    <div className="space-y-6">
      {/* Month Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#E6E3DE] rounded-xl px-4 sm:px-5 py-3.5">
        <div className="flex items-baseline gap-3">
          <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#27252B]">
            {formatMonthHeading(year, month)}
          </h2>
          <span className="text-xs sm:text-sm text-[#5E5B66] tabular-nums">
            {itemsInVisibleMonth.length}{' '}
            {itemsInVisibleMonth.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Subtle OYT Content Type Legend + Month Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden xl:flex items-center gap-3 text-xs text-[#5E5B66]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#B5D6EE] border border-[#8BBCE0]" aria-hidden="true" />
              Reels
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#D3C6DF] border border-[#B5A1C8]" aria-hidden="true" />
              Carousels
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#EEC7C9] border border-[#DDA4A7]" aria-hidden="true" />
              Stories
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#C7D5B5] border border-[#A5BA8B]" aria-hidden="true" />
              90-Day
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#F2E59C] border border-[#DFCE6E]" aria-hidden="true" />
              Maps
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-2 text-[#5E5B66] hover:text-[#27252B] hover:bg-[#F7F3FA] rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleJumpToday}
              className="px-3 py-1.5 text-xs sm:text-sm font-medium text-[#27252B] bg-[#FAF9F7] border border-[#E6E3DE] hover:bg-[#F2F8FC] hover:border-[#B5D6EE] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-2 text-[#5E5B66] hover:text-[#27252B] hover:bg-[#F7F3FA] rounded-lg transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Helpful notice if visible month is empty while other months have content */}
      {itemsInVisibleMonth.length === 0 && firstDatedItem && (
        <div className="bg-white border border-[#E6E3DE] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#5E5B66]">
            No scheduled items in {formatMonthHeading(year, month)}.
          </p>
          <button
            type="button"
            onClick={handleJumpToFirstItem}
            className="text-sm font-medium text-[#27252B] underline underline-offset-2 hover:text-[#5E5B66] self-start sm:self-auto cursor-pointer"
          >
            Jump to {formatIsoDateShort(firstDatedItem.date)}
          </button>
        </div>
      )}

      {/* Desktop & Tablet 7-Column Calendar Grid */}
      <div className="hidden md:block bg-white border border-[#E6E3DE] rounded-xl overflow-hidden">
        <div className="grid grid-cols-7 border-b border-[#E6E3DE] bg-[#F7F3FA]/65">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="px-3 py-2.5 text-xs font-semibold text-[#4C3961] tracking-wide"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-[#EFECE7]">
          {cells.map((cell) => {
            const dayItems = itemsByDate.get(cell.isoDate) ?? [];
            const isToday = cell.isoDate === todayIso;

            return (
              <div
                key={cell.isoDate}
                className={`min-h-[156px] p-2 flex flex-col ${
                  cell.inCurrentMonth ? 'bg-white' : 'bg-[#FAF9F7]/70'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 text-xs font-mono tabular-nums rounded-full ${
                      isToday
                        ? 'bg-[#27252B] text-[#F2E59C] font-semibold'
                        : cell.inCurrentMonth
                        ? 'text-[#27252B] font-medium'
                        : 'text-[#A09CA8]'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  {dayItems.length > 1 && (
                    <span className="text-[10px] font-mono text-[#7D7986] tabular-nums">
                      {dayItems.length} posts
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  {dayItems.map((item) => {
                    const done = isItemDone(item);
                    const accent = getBrandAccentForItem(item.contentType, item.series);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectItem(item.id)}
                        className={`w-full text-left px-2 py-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#27252B] ${
                          done
                            ? 'bg-[#F5F8F1] border-[#C7D5B5] hover:border-[#27252B]/40 opacity-80'
                            : `${accent.cardSurface} ${accent.cardBorder} hover:border-[#27252B]/50`
                        }`}
                        aria-label={`${item.title} on ${formatIsoDateShort(item.date)}`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className={`text-[10px] font-semibold truncate ${accent.typeText}`}>
                            {item.time ? `${item.time} · ` : ''}
                            {item.contentType}
                          </span>
                          <StatusTag status={item.status} compact />
                        </div>
                        <p
                          className={`text-[11px] font-medium leading-snug line-clamp-2 ${
                            done ? 'text-[#5E5B66] line-through' : 'text-[#27252B]'
                          }`}
                        >
                          {item.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Monthly Agenda View */}
      <div className="md:hidden space-y-2.5">
        {itemsInVisibleMonth.length === 0 ? (
          <div className="bg-white border border-[#E6E3DE] rounded-xl p-6 text-center text-sm text-[#5E5B66]">
            No posts scheduled for {formatMonthHeading(year, month)}.
          </div>
        ) : (
          itemsInVisibleMonth.map((item) => {
            const done = isItemDone(item);
            const accent = getBrandAccentForItem(item.contentType, item.series);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item.id)}
                className={`w-full text-left border hover:border-[#27252B]/40 rounded-xl p-4 transition-colors cursor-pointer ${accent.cardSurface} ${accent.cardBorder}`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-mono tabular-nums text-[#5E5B66]">
                    {formatIsoDateShort(item.date)}
                    {item.time ? ` · ${item.time}` : ''}
                  </span>
                  <StatusTag status={item.status} compact />
                </div>
                <p
                  className={`text-sm font-semibold leading-snug ${
                    done ? 'text-[#5E5B66] line-through' : 'text-[#27252B]'
                  }`}
                >
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-[#5E5B66]">
                  {item.platform} · <span className={`font-medium ${accent.typeText}`}>{item.contentType}</span>
                </p>
              </button>
            );
          })
        )}
      </div>

      {/* Undated / Unscheduled Items Section */}
      {undatedItems.length > 0 && (
        <section
          aria-labelledby="undated-heading"
          className="bg-white border border-[#E6E3DE] rounded-xl p-5"
        >
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3
              id="undated-heading"
              className="font-editorial text-lg font-semibold text-[#27252B]"
            >
              Undated &amp; Flexible Ideas
            </h3>
            <span className="text-xs text-[#5E5B66] tabular-nums">
              {undatedItems.length} {undatedItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <div className="divide-y divide-[#EFECE7]">
            {undatedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item.id)}
                className="w-full py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-[#FAF9F7] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#27252B] truncate">{item.title}</p>
                  <p className="text-xs text-[#5E5B66] mt-0.5">
                    {item.platform} · {item.contentType}
                    {item.rawDate ? ` · ${item.rawDate}` : ''}
                  </p>
                </div>
                <StatusTag status={item.status} compact />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
