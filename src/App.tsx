import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { BrandGuidePage } from './components/BrandGuidePage';
import { BRollPage } from './components/BRollPage';
import { CalendarGrid } from './components/CalendarGrid';
import { ContentDetailPage } from './components/ContentDetailPage';
import { ContentListView } from './components/ContentListView';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { ImportModal } from './components/ImportModal';
import { WhatsNextSummary } from './components/WhatsNextSummary';
import type {
  ContentFilters,
  ContentItem,
  DashboardViewMode,
  ImportMode,
  ReusableBRollShot,
  StoredBRollState,
  StoredCalendarData,
} from './types/content';
import { DEFAULT_REUSABLE_BROLL_SHOTS } from './utils/brollUtils';
import {
  filterContentItems,
  getAllStatuses,
  getDistinctValues,
  getInitialCalendarMonth,
  getTodayIso,
  getUpcomingTasks,
  isItemDone,
  mergeImportedItems,
  sortItemsChronologically,
} from './utils/calendarUtils';
import { exportCalendarToXlsx } from './utils/spreadsheetExporter';
import {
  createDefaultChecklist,
  parseSpreadsheetBuffer,
} from './utils/spreadsheetParser';
import {
  loadBRollState,
  loadCalendarData,
  resetCalendarData,
  saveBRollState,
  saveCalendarData,
} from './utils/storage';

interface UploadFeedback {
  type: 'success' | 'error';
  message: string;
  detail?: string;
}

const DEFAULT_FILTERS: ContentFilters = {
  search: '',
  status: 'all',
  platform: 'all',
  contentType: 'all',
  series: 'all',
  sheet: 'all',
  dateFrom: '',
  dateTo: '',
};

export default function App() {
  const todayIso = useMemo(() => getTodayIso(), []);
  const [calendarData, setCalendarData] = useState<StoredCalendarData>(() =>
    loadCalendarData()
  );
  const [brollState, setBRollState] = useState<StoredBRollState>(() =>
    loadBRollState(DEFAULT_REUSABLE_BROLL_SHOTS)
  );
  const [viewMode, setViewMode] = useState<DashboardViewMode>('calendar');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [openInEditMode, setOpenInEditMode] = useState(false);
  const [filters, setFilters] = useState<ContentFilters>(DEFAULT_FILTERS);
  const [visibleMonth, setVisibleMonth] = useState(() =>
    getInitialCalendarMonth(calendarData.items, todayIso)
  );
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<UploadFeedback | null>(null);

  useEffect(() => {
    saveCalendarData(calendarData);
  }, [calendarData]);

  useEffect(() => {
    saveBRollState(brollState);
  }, [brollState]);

  const allStatuses = useMemo(
    () => getAllStatuses(calendarData.items),
    [calendarData.items]
  );

  const distinctStatusesInItems = useMemo(
    () => getDistinctValues(calendarData.items, (item) => item.status),
    [calendarData.items]
  );

  const platforms = useMemo(
    () => getDistinctValues(calendarData.items, (item) => item.platform),
    [calendarData.items]
  );

  const contentTypes = useMemo(
    () => getDistinctValues(calendarData.items, (item) => item.contentType),
    [calendarData.items]
  );

  const seriesList = useMemo(
    () => getDistinctValues(calendarData.items, (item) => item.series),
    [calendarData.items]
  );

  const sheets = useMemo(
    () => getDistinctValues(calendarData.items, (item) => item.sheetName),
    [calendarData.items]
  );

  const filteredItems = useMemo(
    () => filterContentItems(calendarData.items, filters),
    [calendarData.items, filters]
  );

  const orderedForDetailNav = useMemo(
    () =>
      sortItemsChronologically(
        filteredItems.length > 0 ? filteredItems : calendarData.items
      ),
    [filteredItems, calendarData.items]
  );

  const upcomingItems = useMemo(
    () => getUpcomingTasks(calendarData.items, todayIso, 4),
    [calendarData.items, todayIso]
  );

  const completedCount = useMemo(
    () => calendarData.items.filter((item) => isItemDone(item)).length,
    [calendarData.items]
  );

  const selectedItem = useMemo(
    () => calendarData.items.find((item) => item.id === selectedItemId) ?? null,
    [calendarData.items, selectedItemId]
  );

  const selectedIndex = useMemo(() => {
    if (!selectedItemId) return -1;
    return orderedForDetailNav.findIndex((item) => item.id === selectedItemId);
  }, [orderedForDetailNav, selectedItemId]);

  const handleFileImport = async (file: File, mode: ImportMode) => {
    setIsUploading(true);
    setFeedback(null);

    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseSpreadsheetBuffer(buffer, file.name);
      const batchPrefix = `imp-${Date.now().toString(36)}`;
      const mergedItems = mergeImportedItems(
        calendarData.items,
        parsed.items,
        mode,
        batchPrefix
      );
      const mergedSheets = Array.from(
        new Set([
          ...(mode === 'append' ? calendarData.meta.sheetNames : []),
          ...parsed.sheetNames,
        ])
      );

      const nextData: StoredCalendarData = {
        items: mergedItems,
        meta: {
          isSample: false,
          userEdited: true,
          calendarVersion: calendarData.meta.calendarVersion ?? 3,
          fileName:
            mode === 'append'
              ? `${calendarData.meta.fileName} + ${file.name}`
              : file.name,
          uploadedAt: new Date().toISOString(),
          sheetNames: mergedSheets,
          totalRows: mergedItems.length,
        },
      };

      setCalendarData(nextData);
      setFilters(DEFAULT_FILTERS);
      setSelectedItemId(null);
      setOpenInEditMode(false);
      setIsImportModalOpen(false);
      if (viewMode === 'brand-guide') {
        setViewMode('calendar');
      }
      setVisibleMonth(getInitialCalendarMonth(parsed.items, todayIso));

      const actionVerb = mode === 'append' ? 'Added' : 'Loaded';
      const sheetSummary =
        parsed.sheetNames.length > 1
          ? ` across ${parsed.sheetNames.length} sheets (${parsed.sheetNames.join(', ')})`
          : '';
      setFeedback({
        type: 'success',
        message: `${actionVerb} ${parsed.items.length} content ${
          parsed.items.length === 1 ? 'item' : 'items'
        } from "${file.name}"${sheetSummary}.`,
        detail: parsed.warnings.join(' '),
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not read that spreadsheet. Please upload a valid .xlsx or .csv file.';
      setFeedback({
        type: 'error',
        message: msg,
      });
      setIsImportModalOpen(false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleExportXlsx = () => {
    exportCalendarToXlsx(calendarData.items, 'OYT_Content_Calendar_Updated.xlsx');
    setIsImportModalOpen(false);
    setFeedback({
      type: 'success',
      message: `Exported ${calendarData.items.length} items to OYT_Content_Calendar_Updated.xlsx.`,
    });
  };

  const handleCreateNewPost = () => {
    const newId = `oyt-custom-${Date.now()}`;
    const newItem: ContentItem = {
      id: newId,
      date: todayIso,
      rawDate: todayIso,
      time: '12:30 PM',
      title: 'Untitled OYT Post',
      platform: 'Instagram Reels',
      contentType: 'Reel',
      status: 'Idea',
      series: 'Building OYT',
      onScreenHook: '',
      spokenHook: '',
      transcript: '',
      caption: '',
      shotList: '',
      links: '',
      notes: '',
      sheetName: 'Reels',
      rawFields: [
        { label: 'Date', value: todayIso },
        { label: 'Platform', value: 'Instagram Reels' },
        { label: 'Content Type', value: 'Reel' },
        { label: 'Status', value: 'Idea' },
      ],
      checklist: createDefaultChecklist(newId, false),
    };

    setCalendarData((prev) => ({
      items: [newItem, ...prev.items],
      meta: {
        ...prev.meta,
        userEdited: true,
        totalRows: prev.items.length + 1,
      },
    }));
    setSelectedItemId(newId);
    setOpenInEditMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveItem = (updated: ContentItem) => {
    setCalendarData((prev) => ({
      items: prev.items.map((item) => (item.id === updated.id ? updated : item)),
      meta: {
        ...prev.meta,
        userEdited: true,
      },
    }));
    setOpenInEditMode(false);
  };

  const handleDeleteItem = (id: string) => {
    setCalendarData((prev) => {
      const nextItems = prev.items.filter((item) => item.id !== id);
      return {
        items: nextItems,
        meta: {
          ...prev.meta,
          userEdited: true,
          totalRows: nextItems.length,
        },
      };
    });
    setSelectedItemId(null);
    setOpenInEditMode(false);
    setFeedback({
      type: 'success',
      message: 'Post removed from your calendar.',
    });
  };

  const handleResetSample = () => {
    const sample = resetCalendarData();
    setCalendarData(sample);
    setFilters(DEFAULT_FILTERS);
    setSelectedItemId(null);
    setOpenInEditMode(false);
    setVisibleMonth(getInitialCalendarMonth(sample.items, todayIso));
    setFeedback({
      type: 'success',
      message: 'Restored the default OYT Dec 2026 – Dec 2027 calendar.',
    });
  };

  const handleUpdateStatus = (id: string, nextStatus: string) => {
    setCalendarData((prev) => ({
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        return { ...item, status: nextStatus };
      }),
      meta: { ...prev.meta, userEdited: true },
    }));
  };

  const handleToggleDone = (id: string) => {
    setCalendarData((prev) => ({
      items: prev.items.map((item) => {
        if (item.id !== id) return item;
        const currentlyDone = isItemDone(item);
        return {
          ...item,
          status: currentlyDone ? 'In Progress' : 'Done',
        };
      }),
      meta: { ...prev.meta, userEdited: true },
    }));
  };

  const handleToggleChecklistTask = (itemId: string, taskId: string) => {
    setCalendarData((prev) => ({
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const nextChecklist = item.checklist.map((task) =>
          task.id === taskId ? { ...task, done: !task.done } : task
        );
        return { ...item, checklist: nextChecklist };
      }),
      meta: { ...prev.meta, userEdited: true },
    }));
  };

  const handleAddChecklistTask = (itemId: string, label: string) => {
    setCalendarData((prev) => ({
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const newTask = {
          id: `${itemId}-custom-${Date.now()}`,
          label,
          done: false,
        };
        return { ...item, checklist: [...item.checklist, newTask] };
      }),
      meta: { ...prev.meta, userEdited: true },
    }));
  };

  const handleDeleteChecklistTask = (itemId: string, taskId: string) => {
    setCalendarData((prev) => ({
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          checklist: item.checklist.filter((task) => task.id !== taskId),
        };
      }),
      meta: { ...prev.meta, userEdited: true },
    }));
  };

  // B-Roll Bank handlers
  const handleTogglePostFilmed = (postId: string) => {
    setBRollState((prev) => {
      const exists = prev.filmedPostIds.includes(postId);
      return {
        ...prev,
        filmedPostIds: exists
          ? prev.filmedPostIds.filter((id) => id !== postId)
          : [...prev.filmedPostIds, postId],
      };
    });
  };

  const handleToggleBankShotFilmed = (shotId: string) => {
    setBRollState((prev) => ({
      ...prev,
      bankShots: prev.bankShots.map((shot) =>
        shot.id === shotId ? { ...shot, filmed: !shot.filmed } : shot
      ),
    }));
  };

  const handleAddBankShot = (shot: Omit<ReusableBRollShot, 'id' | 'filmed' | 'isCustom'>) => {
    const newShot: ReusableBRollShot = {
      ...shot,
      id: `oyt-broll-custom-${Date.now()}`,
      filmed: false,
      isCustom: true,
    };
    setBRollState((prev) => ({
      ...prev,
      bankShots: [newShot, ...prev.bankShots],
    }));
  };

  const handleDeleteBankShot = (shotId: string) => {
    setBRollState((prev) => ({
      ...prev,
      bankShots: prev.bankShots.filter((s) => s.id !== shotId),
    }));
  };

  const handleSelectItem = (id: string) => {
    setOpenInEditMode(false);
    setSelectedItemId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNavView = (mode: DashboardViewMode) => {
    setSelectedItemId(null);
    setOpenInEditMode(false);
    setViewMode(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBrandGuide = () => {
    setSelectedItemId(null);
    setOpenInEditMode(false);
    setViewMode('brand-guide');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#27252B]">
      <Header
        activeView={viewMode}
        isDetailOpen={Boolean(selectedItem)}
        onSelectView={handleSelectNavView}
        onGoHome={() => {
          setSelectedItemId(null);
          setOpenInEditMode(false);
          setViewMode('calendar');
        }}
        onOpenImport={() => setIsImportModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Upload / Action Feedback Banner */}
        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`mb-6 flex items-start justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
              feedback.type === 'error'
                ? 'bg-[#FDF4F5] border-[#EEC7C9] text-[#733036]'
                : 'bg-[#F5F8F1] border-[#C7D5B5] text-[#2F441E]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="font-medium">{feedback.message}</p>
                {feedback.detail && (
                  <p className="text-xs opacity-85 mt-0.5">{feedback.detail}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss message"
              className="p-0.5 hover:opacity-75 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {selectedItem ? (
          <ContentDetailPage
            item={selectedItem}
            allStatuses={allStatuses}
            initialEditing={openInEditMode}
            hasPrev={selectedIndex > 0}
            hasNext={selectedIndex >= 0 && selectedIndex < orderedForDetailNav.length - 1}
            onBack={() => {
              setSelectedItemId(null);
              setOpenInEditMode(false);
            }}
            onPrev={() => {
              if (selectedIndex > 0) {
                setOpenInEditMode(false);
                setSelectedItemId(orderedForDetailNav[selectedIndex - 1].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onNext={() => {
              if (selectedIndex >= 0 && selectedIndex < orderedForDetailNav.length - 1) {
                setOpenInEditMode(false);
                setSelectedItemId(orderedForDetailNav[selectedIndex + 1].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onSaveItem={handleSaveItem}
            onDeleteItem={handleDeleteItem}
            onChangeStatus={handleUpdateStatus}
            onToggleDone={handleToggleDone}
            onToggleChecklistTask={handleToggleChecklistTask}
            onAddChecklistTask={handleAddChecklistTask}
            onDeleteChecklistTask={handleDeleteChecklistTask}
            onOpenBrandGuide={handleOpenBrandGuide}
          />
        ) : viewMode === 'broll' ? (
          <BRollPage
            items={calendarData.items}
            todayIso={todayIso}
            filmedPostIds={brollState.filmedPostIds}
            bankShots={brollState.bankShots}
            onTogglePostFilmed={handleTogglePostFilmed}
            onToggleBankShotFilmed={handleToggleBankShotFilmed}
            onAddBankShot={handleAddBankShot}
            onDeleteBankShot={handleDeleteBankShot}
            onSelectPost={handleSelectItem}
          />
        ) : viewMode === 'brand-guide' ? (
          <BrandGuidePage />
        ) : (
          <>
            <WhatsNextSummary
              upcomingItems={upcomingItems}
              totalCount={calendarData.items.length}
              completedCount={completedCount}
              meta={calendarData.meta}
              onSelectItem={handleSelectItem}
              onToggleDone={handleToggleDone}
              onCreateNew={handleCreateNewPost}
              onResetSample={handleResetSample}
            />

            <FilterBar
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              filters={filters}
              onChangeFilters={setFilters}
              statuses={distinctStatusesInItems}
              platforms={platforms}
              contentTypes={contentTypes}
              seriesList={seriesList}
              sheets={sheets}
              filteredCount={filteredItems.length}
              totalCount={calendarData.items.length}
            />

            {viewMode === 'calendar' ? (
              <CalendarGrid
                items={filteredItems}
                year={visibleMonth.year}
                month={visibleMonth.month}
                todayIso={todayIso}
                onChangeMonth={(year, month) => setVisibleMonth({ year, month })}
                onSelectItem={handleSelectItem}
              />
            ) : (
              <ContentListView
                items={filteredItems}
                onSelectItem={handleSelectItem}
                onToggleDone={handleToggleDone}
                onClearFilters={() => setFilters(DEFAULT_FILTERS)}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-[#E6E3DE] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7D7986]">
          <span>On Your Terms (OYT.) · Customize your life on your terms.</span>
          <span>All edits, B-roll progress &amp; Excel imports save automatically in your browser.</span>
        </div>
      </footer>

      <ImportModal
        isOpen={isImportModalOpen}
        isUploading={isUploading}
        existingCount={calendarData.items.length}
        onClose={() => setIsImportModalOpen(false)}
        onImportFile={handleFileImport}
        onExportXlsx={handleExportXlsx}
      />
    </div>
  );
}
