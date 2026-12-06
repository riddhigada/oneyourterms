import React from 'react';
import { ArrowRight, CheckCircle2, Circle, Plus, RotateCcw } from 'lucide-react';
import type { CalendarSourceMeta, ContentItem } from '../types/content';
import { getBrandAccentForItem } from '../utils/brandColors';
import { formatIsoDateShort, getChecklistProgress, isItemDone } from '../utils/calendarUtils';
import { StatusTag } from './StatusTag';

interface WhatsNextSummaryProps {
  upcomingItems: ContentItem[];
  totalCount: number;
  completedCount: number;
  meta: CalendarSourceMeta;
  onSelectItem: (id: string) => void;
  onToggleDone: (id: string) => void;
  onCreateNew: () => void;
  onResetSample: () => void;
}

export const WhatsNextSummary: React.FC<WhatsNextSummaryProps> = ({
  upcomingItems,
  totalCount,
  completedCount,
  meta,
  onSelectItem,
  onToggleDone,
  onCreateNew,
  onResetSample,
}) => {
  const remainingCount = Math.max(0, totalCount - completedCount);

  return (
    <section id="whats-next" aria-labelledby="whats-next-heading" className="mb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h1
            id="whats-next-heading"
            className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#27252B]"
            style={{ textWrap: 'balance' }}
          >
            What&apos;s Next
          </h1>
          <div className="mt-1.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-1 sm:gap-x-2.5 text-sm text-[#5E5B66]">
            <div className="flex items-center gap-2">
              <span className="tabular-nums font-medium text-[#27252B]">
                {remainingCount} upcoming
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{completedCount} completed</span>
            </div>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="truncate max-w-xs sm:max-w-md" title={meta.fileName}>
                {meta.fileName}
              </span>
              {(!meta.isSample || meta.userEdited) && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onResetSample}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] underline underline-offset-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Reset calendar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#27252B] bg-white border border-[#D3C6DF] hover:bg-[#F7F3FA] hover:border-[#27252B]/40 rounded-lg transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Post</span>
        </button>
      </div>

      {upcomingItems.length === 0 ? (
        <div className="bg-[#F5F8F1] border border-[#C7D5B5] rounded-xl px-6 py-8 text-center">
          <p className="font-editorial text-xl text-[#27252B]">All caught up for now.</p>
          <p className="mt-1.5 text-sm text-[#5E5B66]">
            Every item currently on your calendar is marked done. Import a new Excel sheet or add a post whenever you are ready.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {upcomingItems.map((item) => {
            const done = isItemDone(item);
            const progress = getChecklistProgress(item);
            const accent = getBrandAccentForItem(item.contentType, item.series);

            return (
              <article
                key={item.id}
                className={`group overflow-hidden border hover:border-[#27252B]/40 rounded-xl flex flex-col justify-between transition-colors ${accent.cardSurface} ${accent.cardBorder}`}
              >
                <div className={`h-1.5 w-full ${accent.topBar}`} aria-hidden="true" />

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5E5B66] mb-2">
                      <span className="font-mono tabular-nums">
                        {item.date ? formatIsoDateShort(item.date) : item.rawDate || 'Undated'}
                        {item.time ? ` · ${item.time}` : ''}
                      </span>
                      <StatusTag status={item.status} compact />
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className="text-left w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B] rounded cursor-pointer"
                    >
                      <h2 className="font-sans text-[15px] font-semibold leading-snug text-[#27252B] line-clamp-2">
                        {item.title}
                      </h2>
                    </button>

                    <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#5E5B66]">
                      <span>{item.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${accent.typeText}`}>{item.contentType}</span>
                      {progress.total > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {progress.done}/{progress.total} tasks
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#27252B]/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleDone(item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] transition-colors cursor-pointer py-1"
                      aria-label={done ? `Reopen ${item.title}` : `Mark ${item.title} as done`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#394D26]" aria-hidden="true" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#7D7986]" aria-hidden="true" />
                      )}
                      <span>{done ? 'Done' : 'Mark done'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#27252B] hover:underline underline-offset-2 cursor-pointer py-1"
                      aria-label={`Open details for ${item.title}`}
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
