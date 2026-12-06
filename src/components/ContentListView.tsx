import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Circle } from 'lucide-react';
import type { ContentItem } from '../types/content';
import { getBrandAccentForItem } from '../utils/brandColors';
import {
  formatIsoDateShort,
  getChecklistProgress,
  isItemDone,
  sortItemsChronologically,
} from '../utils/calendarUtils';
import { StatusTag } from './StatusTag';

interface ContentListViewProps {
  items: ContentItem[];
  onSelectItem: (id: string) => void;
  onToggleDone: (id: string) => void;
  onClearFilters: () => void;
}

const PAGE_SIZE = 40;

export const ContentListView: React.FC<ContentListViewProps> = ({
  items,
  onSelectItem,
  onToggleDone,
  onClearFilters,
}) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sorted = useMemo(() => sortItemsChronologically(items), [items]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [items.length]);

  if (sorted.length === 0) {
    return (
      <div className="bg-white border border-[#E6E3DE] rounded-xl px-6 py-12 text-center">
        <p className="font-editorial text-xl text-[#27252B]">No matching content items</p>
        <p className="mt-1.5 text-sm text-[#5E5B66]">
          Try broadening your search or clearing one of your active filters.
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] transition-colors cursor-pointer"
        >
          Clear filters
        </button>
      </div>
    );
  }

  const displayed = sorted.slice(0, visibleCount);
  const remaining = sorted.length - displayed.length;

  return (
    <div className="bg-white border border-[#E6E3DE] rounded-xl overflow-hidden">
      <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-[#E6E3DE] bg-[#F7F3FA]/65 text-xs font-semibold text-[#4C3961]">
        <div className="col-span-2">Date</div>
        <div className="col-span-5">Title / Topic</div>
        <div className="col-span-3">Platform &amp; Type</div>
        <div className="col-span-2 text-right">Status</div>
      </div>

      <ul className="divide-y divide-[#EFECE7]">
        {displayed.map((item) => {
          const done = isItemDone(item);
          const progress = getChecklistProgress(item);
          const accent = getBrandAccentForItem(item.contentType, item.series);

          return (
            <li
              key={item.id}
              className="group flex items-start md:grid md:grid-cols-12 md:items-center gap-3 md:gap-4 px-4 sm:px-5 py-4 hover:bg-[#FAF9F7]/90 transition-colors"
            >
              {/* Completion Checkbox + Date */}
              <div className="flex items-center gap-3 md:col-span-2 shrink-0 pt-0.5 md:pt-0">
                <button
                  type="button"
                  onClick={() => onToggleDone(item.id)}
                  aria-label={done ? `Mark ${item.title} as not done` : `Mark ${item.title} as done`}
                  aria-pressed={done}
                  className="p-1 -m-1 text-[#7D7986] hover:text-[#27252B] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B] rounded"
                >
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#394D26]" aria-hidden="true" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#A09CA8]" aria-hidden="true" />
                  )}
                </button>
                <div className="hidden md:block min-w-0">
                  <div className="text-xs font-mono tabular-nums text-[#27252B] font-medium">
                    {item.date ? formatIsoDateShort(item.date) : item.rawDate || 'Undated'}
                  </div>
                  {item.time && (
                    <div className="text-[11px] font-mono tabular-nums text-[#7D7986]">
                      {item.time}
                    </div>
                  )}
                </div>
              </div>

              {/* Clickable Item Content */}
              <button
                type="button"
                onClick={() => onSelectItem(item.id)}
                className="flex-1 md:col-span-10 md:grid md:grid-cols-10 md:items-center gap-3 md:gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B] rounded min-w-0"
              >
                {/* Title & Series */}
                <div className="md:col-span-5 min-w-0">
                  <div className="md:hidden flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-mono tabular-nums text-[#5E5B66]">
                      {item.date ? formatIsoDateShort(item.date) : item.rawDate || 'Undated'}
                      {item.time ? ` · ${item.time}` : ''}
                    </span>
                    <StatusTag status={item.status} compact />
                  </div>

                  <p
                    className={`text-sm sm:text-[15px] font-semibold leading-snug ${
                      done ? 'text-[#7D7986] line-through' : 'text-[#27252B]'
                    }`}
                  >
                    {item.title}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5E5B66]">
                    {item.series && <span>{item.series}</span>}
                    {item.series && progress.total > 0 && <span aria-hidden="true">·</span>}
                    {progress.total > 0 && (
                      <span className="tabular-nums">
                        {progress.done}/{progress.total} tasks
                      </span>
                    )}
                    {item.sheetName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.sheetName}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Platform & Type */}
                <div className="mt-1.5 md:mt-0 md:col-span-3 flex flex-wrap items-center gap-x-1.5 text-xs sm:text-sm text-[#5E5B66]">
                  <span className="text-[#27252B] font-medium">{item.platform}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`font-medium ${accent.typeText}`}>{item.contentType}</span>
                </div>

                {/* Desktop Status & Chevron */}
                <div className="hidden md:flex md:col-span-2 items-center justify-end gap-2">
                  <StatusTag status={item.status} />
                  <ChevronRight
                    className="w-4 h-4 text-[#A09CA8] group-hover:text-[#27252B] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {remaining > 0 && (
        <div className="px-5 py-4 border-t border-[#EFECE7] bg-[#FAF9F7]/70 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#5E5B66] tabular-nums">
            Showing {displayed.length} of {sorted.length} posts
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="px-3.5 py-1.5 text-xs font-medium text-[#27252B] bg-white border border-[#E6E3DE] hover:border-[#27252B]/45 rounded-lg transition-colors cursor-pointer"
            >
              Show {Math.min(PAGE_SIZE, remaining)} more
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(sorted.length)}
              className="px-3 py-1.5 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] cursor-pointer"
            >
              Show all
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
