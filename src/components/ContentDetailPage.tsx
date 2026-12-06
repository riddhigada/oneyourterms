import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  ExternalLink,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { ContentItem, RawSpreadsheetField } from '../types/content';
import { getBrandAccentForItem } from '../utils/brandColors';
import {
  formatIsoDateLong,
  getChecklistProgress,
  isItemDone,
} from '../utils/calendarUtils';
import { StatusTag } from './StatusTag';

interface ContentDetailPageProps {
  item: ContentItem;
  allStatuses: string[];
  initialEditing?: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onBack: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSaveItem: (updated: ContentItem) => void;
  onDeleteItem: (id: string) => void;
  onChangeStatus: (id: string, nextStatus: string) => void;
  onToggleDone: (id: string) => void;
  onToggleChecklistTask: (itemId: string, taskId: string) => void;
  onAddChecklistTask: (itemId: string, label: string) => void;
  onDeleteChecklistTask: (itemId: string, taskId: string) => void;
  onOpenBrandGuide?: () => void;
}

interface EditDraft {
  title: string;
  date: string;
  time: string;
  platform: string;
  contentType: string;
  series: string;
  status: string;
  sheetName: string;
  transcript: string;
  onScreenHook: string;
  spokenHook: string;
  caption: string;
  shotList: string;
  links: string;
  notes: string;
  rawFields: RawSpreadsheetField[];
}

function createDraftFromItem(item: ContentItem): EditDraft {
  return {
    title: item.title,
    date: item.date,
    time: item.time ?? '',
    platform: item.platform,
    contentType: item.contentType,
    series: item.series ?? '',
    status: item.status,
    sheetName: item.sheetName ?? '',
    transcript: item.transcript ?? '',
    onScreenHook: item.onScreenHook ?? '',
    spokenHook: item.spokenHook ?? '',
    caption: item.caption ?? '',
    shotList: item.shotList ?? '',
    links: item.links ?? '',
    notes: item.notes ?? '',
    rawFields: item.rawFields.map((f) => ({ ...f })),
  };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function renderTextWithBrackets(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (/^\[[^\]]+\]$/.test(part)) {
      return (
        <mark
          key={idx}
          className="bg-[#F2E59C]/75 text-[#27252B] px-1 py-0.5 rounded font-medium"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function extractLinkLines(linksText: string): Array<{ label: string; href: string | null }> {
  return linksText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const urlMatch = /(https?:\/\/[^\s]+)/i.exec(line);
      return {
        label: line,
        href: urlMatch ? urlMatch[1] : null,
      };
    });
}

export const ContentDetailPage: React.FC<ContentDetailPageProps> = ({
  item,
  allStatuses,
  initialEditing = false,
  hasPrev,
  hasNext,
  onBack,
  onPrev,
  onNext,
  onSaveItem,
  onDeleteItem,
  onChangeStatus,
  onToggleDone,
  onToggleChecklistTask,
  onAddChecklistTask,
  onDeleteChecklistTask,
  onOpenBrandGuide,
}) => {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [draft, setDraft] = useState<EditDraft>(() => createDraftFromItem(item));
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [newTaskLabel, setNewTaskLabel] = useState('');

  // Reset edit draft cleanly whenever switching to another content item
  useEffect(() => {
    setDraft(createDraftFromItem(item));
    setIsEditing(initialEditing);
    setSavedNotice(false);
  }, [item.id, initialEditing]);

  const done = isItemDone(item);
  const accent = getBrandAccentForItem(item.contentType, item.series);
  const progress = getChecklistProgress(item);
  const progressPct =
    progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  const linkLines = useMemo(
    () => (item.links ? extractLinkLines(item.links) : []),
    [item.links]
  );

  const handleStartEdit = () => {
    setDraft(createDraftFromItem(item));
    setIsEditing(true);
    setSavedNotice(false);
  };

  const handleCancelEdit = () => {
    setDraft(createDraftFromItem(item));
    setIsEditing(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = draft.title.trim() || item.title;
    const cleanedRawFields = draft.rawFields
      .map((f) => ({ label: f.label.trim(), value: f.value.trim() }))
      .filter((f) => f.label || f.value);

    // Keep matching canonical fields in rawFields synced if they exist
    const syncPairs: Array<[RegExp, string]> = [
      [/^date$/i, draft.date],
      [/^time$/i, draft.time],
      [/^title$/i, cleanedTitle],
      [/^platform$/i, draft.platform.trim() || 'Instagram'],
      [/^content type$/i, draft.contentType.trim() || 'Post'],
      [/^status$/i, draft.status.trim() || 'Planned'],
      [/^series$/i, draft.series.trim()],
    ];

    const syncedRawFields = cleanedRawFields.map((field) => {
      for (const [pattern, nextValue] of syncPairs) {
        if (pattern.test(field.label) && nextValue) {
          return { ...field, value: nextValue };
        }
      }
      return field;
    });

    const updatedItem: ContentItem = {
      ...item,
      title: cleanedTitle,
      date: draft.date.trim(),
      rawDate: draft.date.trim() || item.rawDate,
      time: draft.time.trim() || undefined,
      platform: draft.platform.trim() || 'Instagram',
      contentType: draft.contentType.trim() || 'Post',
      series: draft.series.trim() || undefined,
      status: draft.status.trim() || 'Planned',
      sheetName: draft.sheetName.trim() || undefined,
      transcript: draft.transcript.trim() || undefined,
      onScreenHook: draft.onScreenHook.trim() || undefined,
      spokenHook: draft.spokenHook.trim() || undefined,
      caption: draft.caption.trim() || undefined,
      shotList: draft.shotList.trim() || undefined,
      links: draft.links.trim() || undefined,
      notes: draft.notes.trim() || undefined,
      rawFields: syncedRawFields,
    };

    onSaveItem(updatedItem);
    setIsEditing(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleRawFieldChange = (
    idx: number,
    key: 'label' | 'value',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      rawFields: prev.rawFields.map((field, i) =>
        i === idx ? { ...field, [key]: value } : field
      ),
    }));
  };

  const handleAddRawField = () => {
    setDraft((prev) => ({
      ...prev,
      rawFields: [...prev.rawFields, { label: '', value: '' }],
    }));
  };

  const handleRemoveRawField = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      rawFields: prev.rawFields.filter((_, i) => i !== idx),
    }));
  };

  const handleCopyTranscript = async () => {
    if (!item.transcript) return;
    const ok = await copyTextToClipboard(item.transcript);
    if (ok) {
      setCopiedTranscript(true);
      window.setTimeout(() => setCopiedTranscript(false), 2200);
    }
  };

  const handleCopyCaption = async () => {
    if (!item.caption) return;
    const ok = await copyTextToClipboard(item.caption);
    if (ok) {
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 2200);
    }
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskLabel.trim();
    if (!trimmed) return;
    onAddChecklistTask(item.id, trimmed);
    setNewTaskLabel('');
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5E5B66] hover:text-[#27252B] transition-colors cursor-pointer py-1.5"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Calendar</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {!isEditing && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#27252B] bg-[#F7F3FA] border border-[#D3C6DF] hover:border-[#27252B]/45 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Post</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPrev}
            disabled={!hasPrev}
            aria-label="Previous content item"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#5E5B66] bg-white border border-[#E6E3DE] rounded-lg hover:text-[#27252B] hover:border-[#27252B]/35 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            aria-label="Next content item"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#5E5B66] bg-white border border-[#E6E3DE] rounded-lg hover:text-[#27252B] hover:border-[#27252B]/35 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EEF4E8] border border-[#C7D5B5] text-sm font-medium text-[#2F441E]"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Changes saved to your browser calendar.</span>
        </div>
      )}

      {isEditing ? (
        /* ==================== FULL EDIT MODE FORM ==================== */
        <form onSubmit={handleSaveEdit} className="space-y-6">
          <div className="bg-white border border-[#D3C6DF] rounded-2xl overflow-hidden">
            <div className={`h-1.5 w-full ${accent.topBar}`} aria-hidden="true" />
            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE7]">
                <div>
                  <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#27252B]">
                    Edit Content Details
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5E5B66] mt-0.5">
                    Update any field below — including title, transcript, hooks, caption, visuals, notes, or custom spreadsheet columns.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#5E5B66] bg-[#FAF9F7] border border-[#E6E3DE] hover:text-[#27252B] rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#27252B] hover:bg-[#3A3740] rounded-lg transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#F2E59C]" aria-hidden="true" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {/* Title & Core Metadata */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="edit-title"
                    className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                  >
                    Title / Topic
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    required
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-base font-medium bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label
                      htmlFor="edit-date"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Date
                    </label>
                    <input
                      id="edit-date"
                      type="date"
                      value={draft.date}
                      onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] tabular-nums focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-time"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Time
                    </label>
                    <input
                      id="edit-time"
                      type="text"
                      placeholder="e.g. 12:30 PM"
                      value={draft.time}
                      onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-platform"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Platform
                    </label>
                    <input
                      id="edit-platform"
                      type="text"
                      value={draft.platform}
                      onChange={(e) => setDraft({ ...draft, platform: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-type"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Content Type
                    </label>
                    <input
                      id="edit-type"
                      type="text"
                      value={draft.contentType}
                      onChange={(e) => setDraft({ ...draft, contentType: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="edit-status"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Status
                    </label>
                    <select
                      id="edit-status"
                      value={draft.status}
                      onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    >
                      {allStatuses.map((statusOption) => (
                        <option key={statusOption} value={statusOption}>
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="edit-series"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Series / Pillar
                    </label>
                    <input
                      id="edit-series"
                      type="text"
                      placeholder="e.g. Building OYT"
                      value={draft.series}
                      onChange={(e) => setDraft({ ...draft, series: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-sheet"
                      className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                    >
                      Sheet / Tab Group
                    </label>
                    <input
                      id="edit-sheet"
                      type="text"
                      placeholder="e.g. Reels"
                      value={draft.sheetName}
                      onChange={(e) => setDraft({ ...draft, sheetName: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                  </div>
                </div>
              </div>

              {/* Transcript & Script */}
              <div>
                <label
                  htmlFor="edit-transcript"
                  className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                >
                  Transcript &amp; Script
                </label>
                <textarea
                  id="edit-transcript"
                  rows={8}
                  value={draft.transcript}
                  onChange={(e) => setDraft({ ...draft, transcript: e.target.value })}
                  placeholder="Write or paste your full spoken script or carousel slide text..."
                  className="w-full px-3.5 py-3 text-[15px] leading-relaxed bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                />
              </div>

              {/* Hooks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-onscreen-hook"
                    className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                  >
                    On-Screen Hook
                  </label>
                  <textarea
                    id="edit-onscreen-hook"
                    rows={3}
                    value={draft.onScreenHook}
                    onChange={(e) => setDraft({ ...draft, onScreenHook: e.target.value })}
                    placeholder="1–2 short lines shown on screen..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-spoken-hook"
                    className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                  >
                    Spoken Hook
                  </label>
                  <textarea
                    id="edit-spoken-hook"
                    rows={3}
                    value={draft.spokenHook}
                    onChange={(e) => setDraft({ ...draft, spokenHook: e.target.value })}
                    placeholder="Opening 2–3 seconds spoken hook..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
              </div>

              {/* Caption */}
              <div>
                <label
                  htmlFor="edit-caption"
                  className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                >
                  Caption
                </label>
                <textarea
                  id="edit-caption"
                  rows={5}
                  value={draft.caption}
                  onChange={(e) => setDraft({ ...draft, caption: e.target.value })}
                  placeholder="Write post caption and hashtags..."
                  className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                />
              </div>

              {/* Shot List & Visuals */}
              <div>
                <label
                  htmlFor="edit-shotlist"
                  className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                >
                  Shot List &amp; Visual Direction
                </label>
                <textarea
                  id="edit-shotlist"
                  rows={4}
                  value={draft.shotList}
                  onChange={(e) => setDraft({ ...draft, shotList: e.target.value })}
                  placeholder="Shots, B-roll, slide design notes, or story frames..."
                  className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                />
              </div>

              {/* Links & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-links"
                    className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                  >
                    Links &amp; Assets (one per line)
                  </label>
                  <textarea
                    id="edit-links"
                    rows={3}
                    value={draft.links}
                    onChange={(e) => setDraft({ ...draft, links: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-notes"
                    className="block text-xs font-semibold text-[#5E5B66] mb-1.5"
                  >
                    Notes
                  </label>
                  <textarea
                    id="edit-notes"
                    rows={3}
                    value={draft.notes}
                    onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                    placeholder="Reminders, audio ideas, or prep notes..."
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                  />
                </div>
              </div>

              {/* Additional / Custom Spreadsheet Fields Editor */}
              <div className="pt-4 border-t border-[#EFECE7]">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-editorial text-lg font-semibold text-[#27252B]">
                      All Other &amp; Custom Fields
                    </h2>
                    <p className="text-xs text-[#5E5B66]">
                      Edit any extra spreadsheet column or add new fields for this item.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddRawField}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#27252B] bg-[#F5F8F1] border border-[#C7D5B5] hover:border-[#27252B]/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add field</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {draft.rawFields.map((field, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start"
                    >
                      <input
                        type="text"
                        aria-label={`Field name ${idx + 1}`}
                        placeholder="Field name (e.g. Audio Track)"
                        value={field.label}
                        onChange={(e) =>
                          handleRawFieldChange(idx, 'label', e.target.value)
                        }
                        className="sm:col-span-4 px-3 py-2 text-xs sm:text-sm font-medium bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                      />
                      <div className="sm:col-span-8 flex items-center gap-2">
                        <input
                          type="text"
                          aria-label={`Field value ${idx + 1}`}
                          placeholder="Field value"
                          value={field.value}
                          onChange={(e) =>
                            handleRawFieldChange(idx, 'value', e.target.value)
                          }
                          className="flex-1 px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:bg-white focus:border-[#27252B]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveRawField(idx)}
                          aria-label={`Remove field ${field.label || idx + 1}`}
                          className="p-2 text-[#7D7986] hover:text-[#6E2C31] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Save & Delete Actions */}
              <div className="pt-5 border-t border-[#EFECE7] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#733036] hover:underline underline-offset-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Delete post</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2 text-sm font-medium text-[#5E5B66] bg-[#FAF9F7] border border-[#E6E3DE] hover:text-[#27252B] rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#27252B] hover:bg-[#3A3740] rounded-lg transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-[#F2E59C]" aria-hidden="true" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      ) : (
        /* ==================== READ / WORKSPACE MODE ==================== */
        <>
          {/* Editorial Item Header with OYT Pastel Wash */}
          <header
            className={`rounded-2xl border overflow-hidden mb-8 ${accent.cardSurface} ${accent.cardBorder}`}
          >
            <div className={`h-1.5 w-full ${accent.topBar}`} aria-hidden="true" />
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#5E5B66] mb-3">
                <span className="font-mono tabular-nums text-[#27252B]">
                  {item.date ? formatIsoDateLong(item.date) : item.rawDate || 'Undated'}
                </span>
                {item.time && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.time}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{item.platform}</span>
                <span aria-hidden="true">·</span>
                <span className={`font-medium ${accent.typeText}`}>{item.contentType}</span>
                {item.series && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{item.series}</span>
                  </>
                )}
              </div>

              <h1
                className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#27252B] leading-tight max-w-3xl"
                style={{ textWrap: 'balance' }}
              >
                {item.title}
              </h1>

              {/* Status & Quick Done Controls */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <StatusTag status={item.status} />

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="detail-status-select"
                    className="text-xs font-medium text-[#5E5B66]"
                  >
                    Status
                  </label>
                  <select
                    id="detail-status-select"
                    value={item.status}
                    onChange={(e) => onChangeStatus(item.id, e.target.value)}
                    className="px-3 py-1.5 text-sm bg-white border border-[#E6E3DE] rounded-lg text-[#27252B] focus:outline-none focus:border-[#27252B] cursor-pointer"
                  >
                    {allStatuses.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleDone(item.id)}
                  aria-pressed={done}
                  className={`inline-flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    done
                      ? 'bg-[#EEF4E8] text-[#2F441E] border-[#C7D5B5] hover:bg-[#E2ECD7]'
                      : 'bg-[#27252B] text-white border-[#27252B] hover:bg-[#3A3740]'
                  }`}
                >
                  {done ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Completed</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#C7D5B5]" aria-hidden="true" />
                      <span>Mark Done</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Main Content + Interactive Checklist Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Primary Content Column */}
            <div className="lg:col-span-8 space-y-8">
              {/* Prominent Transcript / Script Section */}
              <section
                aria-labelledby="transcript-heading"
                className="bg-white border border-[#E6E3DE] rounded-xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2
                      id="transcript-heading"
                      className="font-editorial text-2xl font-semibold text-[#27252B]"
                    >
                      Transcript &amp; Script
                    </h2>
                    {item.transcript && /\[[^\]]+\]/.test(item.transcript) && (
                      <p className="mt-1 text-xs text-[#5E5B66]">
                        Highlighted{' '}
                        <span className="bg-[#F2E59C]/75 px-1 rounded">[brackets]</span> mark
                        personal details to fill in before recording.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      aria-label="Edit transcript"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    {item.transcript && (
                      <button
                        type="button"
                        onClick={handleCopyTranscript}
                        className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#27252B] bg-[#F2F8FC] border border-[#B5D6EE] hover:border-[#27252B]/45 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {copiedTranscript ? (
                          <>
                            <Check className="w-4 h-4 text-[#2F441E]" aria-hidden="true" />
                            <span>Copied Transcript</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            <span>Copy Transcript</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {item.transcript ? (
                  <div className="text-[16px] leading-[1.75] text-[#27252B] whitespace-pre-line max-w-[65ch]">
                    {renderTextWithBrackets(item.transcript)}
                  </div>
                ) : (
                  <p className="text-sm text-[#5E5B66]">
                    No transcript yet. Click <strong>Edit</strong> above to add your script.
                  </p>
                )}
              </section>

              {/* Hooks Section */}
              {(item.onScreenHook || item.spokenHook) && (
                <section aria-labelledby="hooks-heading" className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      id="hooks-heading"
                      className="font-editorial text-xl font-semibold text-[#27252B]"
                    >
                      Hooks
                    </h2>
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="text-xs font-medium text-[#5E5B66] hover:text-[#27252B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" aria-hidden="true" />
                      Edit
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {item.onScreenHook && (
                      <div className="bg-[#FDF4F5] border border-[#EEC7C9] rounded-xl p-5">
                        <h3 className="text-xs font-semibold text-[#733036] mb-2">
                          On-Screen Hook
                        </h3>
                        <p className="text-[15px] leading-relaxed text-[#27252B] whitespace-pre-line">
                          {renderTextWithBrackets(item.onScreenHook)}
                        </p>
                      </div>
                    )}
                    {item.spokenHook && (
                      <div className="bg-[#F7F3FA] border border-[#D3C6DF] rounded-xl p-5">
                        <h3 className="text-xs font-semibold text-[#4C3961] mb-2">
                          Spoken Hook
                        </h3>
                        <p className="text-[15px] leading-relaxed text-[#27252B] whitespace-pre-line">
                          {renderTextWithBrackets(item.spokenHook)}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Caption Section */}
              {item.caption && (
                <section
                  aria-labelledby="caption-heading"
                  className="bg-white border border-[#E6E3DE] rounded-xl p-6"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <h2
                      id="caption-heading"
                      className="font-editorial text-xl font-semibold text-[#27252B]"
                    >
                      Caption
                    </h2>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleStartEdit}
                        aria-label="Edit caption"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyCaption}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5E5B66] hover:text-[#27252B] bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg transition-colors cursor-pointer"
                      >
                        {copiedCaption ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#2F441E]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy Caption</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#27252B] whitespace-pre-line">
                    {renderTextWithBrackets(item.caption)}
                  </p>
                </section>
              )}

              {/* Shot List / Visuals & Notes */}
              {(item.shotList || item.notes) && (
                <div className="space-y-6">
                  {item.shotList && (
                    <section
                      aria-labelledby="shots-heading"
                      className="bg-white border border-[#E6E3DE] rounded-xl p-6"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h2
                          id="shots-heading"
                          className="font-editorial text-xl font-semibold text-[#27252B]"
                        >
                          Shot List &amp; Visual Direction
                        </h2>
                        <button
                          type="button"
                          onClick={handleStartEdit}
                          className="text-xs font-medium text-[#5E5B66] hover:text-[#27252B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          Edit
                        </button>
                      </div>
                      <p className="text-[15px] leading-relaxed text-[#27252B] whitespace-pre-line">
                        {renderTextWithBrackets(item.shotList)}
                      </p>
                    </section>
                  )}

                  {item.notes && (
                    <section
                      aria-labelledby="notes-heading"
                      className="bg-[#FEFBE9] border border-[#E8D98A] rounded-xl p-6"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h2
                          id="notes-heading"
                          className="font-editorial text-xl font-semibold text-[#27252B]"
                        >
                          Notes
                        </h2>
                        <button
                          type="button"
                          onClick={handleStartEdit}
                          className="text-xs font-medium text-[#5E5B66] hover:text-[#27252B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          Edit
                        </button>
                      </div>
                      <p className="text-[15px] leading-relaxed text-[#27252B] whitespace-pre-line">
                        {renderTextWithBrackets(item.notes)}
                      </p>
                    </section>
                  )}
                </div>
              )}

              {/* Links Section */}
              {linkLines.length > 0 && (
                <section
                  aria-labelledby="links-heading"
                  className="bg-white border border-[#E6E3DE] rounded-xl p-6"
                >
                  <h2
                    id="links-heading"
                    className="font-editorial text-xl font-semibold text-[#27252B] mb-3"
                  >
                    Links &amp; Assets
                  </h2>
                  <ul className="space-y-2">
                    {linkLines.map((link, idx) => (
                      <li key={idx} className="text-sm break-all">
                        {link.href ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[#1E4E6E] hover:underline underline-offset-2"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="text-[#27252B]">{link.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* All Spreadsheet Row Fields */}
              {item.rawFields.length > 0 && (
                <section
                  aria-labelledby="all-fields-heading"
                  className="bg-white border border-[#E6E3DE] rounded-xl p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                    <div>
                      <h2
                        id="all-fields-heading"
                        className="font-editorial text-xl font-semibold text-[#27252B]"
                      >
                        All Spreadsheet Fields
                      </h2>
                      {(item.sheetName || item.rowNumber) && (
                        <span className="text-xs text-[#5E5B66] font-mono tabular-nums">
                          {item.sheetName ? `Sheet: ${item.sheetName}` : ''}
                          {item.sheetName && item.rowNumber ? ' · ' : ''}
                          {item.rowNumber ? `Row ${item.rowNumber}` : ''}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="text-xs font-medium text-[#5E5B66] hover:text-[#27252B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" aria-hidden="true" />
                      Edit fields
                    </button>
                  </div>

                  <dl className="divide-y divide-[#EFECE7]">
                    {item.rawFields.map((field, idx) => (
                      <div
                        key={`${field.label}-${idx}`}
                        className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                      >
                        <dt className="sm:col-span-4 text-xs font-semibold text-[#5E5B66]">
                          {field.label}
                        </dt>
                        <dd className="sm:col-span-8 text-sm text-[#27252B] whitespace-pre-line break-words">
                          {field.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>

            {/* Right Column: Interactive Task Checklist */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <section
                aria-labelledby="checklist-heading"
                className="bg-white border border-[#E6E3DE] rounded-xl overflow-hidden"
              >
                <div className="h-1.5 w-full bg-[#C7D5B5]" aria-hidden="true" />
                <div className="p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <h2
                      id="checklist-heading"
                      className="font-editorial text-xl font-semibold text-[#27252B]"
                    >
                      Task Checklist
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-[#5E5B66]">
                      {progress.done}/{progress.total}
                    </span>
                  </div>

                  <div
                    className="h-1.5 w-full bg-[#EFECE7] rounded-full overflow-hidden mb-5"
                    role="progressbar"
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Checklist completion progress"
                  >
                    <div
                      className="h-full bg-[#5F7A46] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <ul className="space-y-2.5 mb-5">
                    {item.checklist.map((task) => (
                      <li
                        key={task.id}
                        className="group flex items-start justify-between gap-2 text-sm"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleChecklistTask(item.id, task.id)}
                          aria-pressed={task.done}
                          className="flex items-start gap-2.5 text-left flex-1 py-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B] rounded"
                        >
                          {task.done ? (
                            <CheckCircle2
                              className="w-4 h-4 text-[#394D26] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="w-4 h-4 text-[#A09CA8] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`leading-snug ${
                              task.done ? 'text-[#7D7986] line-through' : 'text-[#27252B]'
                            }`}
                          >
                            {task.label}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteChecklistTask(item.id, task.id)}
                          aria-label={`Remove task ${task.label}`}
                          className="p-1 text-[#A09CA8] opacity-60 hover:opacity-100 hover:text-[#6E2C31] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <form onSubmit={handleAddTaskSubmit} className="flex items-center gap-2">
                    <label htmlFor="new-checklist-task" className="sr-only">
                      Add a checklist step
                    </label>
                    <input
                      id="new-checklist-task"
                      type="text"
                      value={newTaskLabel}
                      onChange={(e) => setNewTaskLabel(e.target.value)}
                      placeholder="Add a step..."
                      className="flex-1 px-3 py-2 text-xs sm:text-sm bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg text-[#27252B] placeholder:text-[#8C8894] focus:outline-none focus:bg-white focus:border-[#27252B]"
                    />
                    <button
                      type="submit"
                      aria-label="Add checklist step"
                      className="inline-flex items-center justify-center p-2 bg-[#27252B] text-white rounded-lg hover:bg-[#3A3740] transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              </section>

              {/* OYT Brand Guidelines Quick Reference Card */}
              <section
                aria-labelledby="detail-brand-ref-heading"
                className="bg-white border border-[#E6E3DE] rounded-xl overflow-hidden mt-4"
              >
                <div className="h-1 w-full flex" aria-hidden="true">
                  <div className="flex-1 bg-[#EEC7C9]" />
                  <div className="flex-1 bg-[#D3C6DF]" />
                  <div className="flex-1 bg-[#B5D6EE]" />
                  <div className="flex-1 bg-[#C7D5B5]" />
                  <div className="flex-1 bg-[#F2E59C]" />
                </div>
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      id="detail-brand-ref-heading"
                      className="text-xs font-semibold uppercase tracking-wider text-[#27252B]"
                    >
                      OYT Brand Quick Guide
                    </h2>
                    {onOpenBrandGuide && (
                      <button
                        type="button"
                        onClick={onOpenBrandGuide}
                        className="text-xs font-medium text-[#2B597A] hover:underline cursor-pointer"
                      >
                        Full guide →
                      </button>
                    )}
                  </div>
                  <div className="space-y-2 text-xs text-[#5E5B66]">
                    <div>
                      <span className="font-semibold text-[#27252B]">Voice: </span>
                      Empathetic realism · Zero guilt · Frank &amp; friendly.
                    </div>
                    <div>
                      <span className="font-semibold text-[#27252B]">Fonts: </span>
                      Times New Roman MT Condensed (hooks) · Inria Serif (body) · Amsterdam One (1–3 word accent).
                    </div>
                    <div>
                      <span className="font-semibold text-[#2F441E]">Use: </span>
                      flow, rhythm, reset, your terms, check-in, quiet week.
                    </div>
                    <div>
                      <span className="font-semibold text-[#8C454D]">Avoid: </span>
                      strict schedule, broke your streak, hustle, failed.
                    </div>
                    <div className="pt-1 flex items-center gap-1.5" aria-label="OYT brand swatches">
                      {['#27252B', '#EEC7C9', '#D3C6DF', '#B5D6EE', '#C7D5B5', '#F2E59C'].map((hex) => (
                        <span
                          key={hex}
                          title={hex}
                          className="w-4 h-4 rounded-sm border border-black/10 inline-block"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <span className="text-[11px] text-[#7D7986] ml-1">Zine collage · 100–120 GSM</span>
                    </div>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};
