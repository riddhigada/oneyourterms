import React, { useRef, useState } from 'react';
import { Download, FileSpreadsheet, PlusCircle, RefreshCw, Upload, X } from 'lucide-react';
import type { ImportMode } from '../types/content';

interface ImportModalProps {
  isOpen: boolean;
  isUploading: boolean;
  existingCount: number;
  onClose: () => void;
  onImportFile: (file: File, mode: ImportMode) => void;
  onExportXlsx: () => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  isUploading,
  existingCount,
  onClose,
  onImportFile,
  onExportXlsx,
}) => {
  const [mode, setMode] = useState<ImportMode>('append');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFile = (file?: File) => {
    if (!file) return;
    onImportFile(file, mode);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#27252B]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="bg-white border border-[#E6E3DE] rounded-2xl w-full max-w-lg overflow-hidden shadow-lg">
        {/* OYT Signature Pastel Top Bar */}
        <div className="h-1.5 w-full flex">
          <div className="flex-1 bg-[#EEC7C9]" />
          <div className="flex-1 bg-[#D3C6DF]" />
          <div className="flex-1 bg-[#B5D6EE]" />
          <div className="flex-1 bg-[#C7D5B5]" />
          <div className="flex-1 bg-[#F2E59C]" />
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2
                id="import-modal-title"
                className="font-editorial text-2xl font-semibold text-[#27252B]"
              >
                Import from Excel or CSV
              </h2>
              <p className="mt-1 text-sm text-[#5E5B66]">
                Upload any <span className="font-mono text-xs">.xlsx</span>,{' '}
                <span className="font-mono text-xs">.xls</span>, or{' '}
                <span className="font-mono text-xs">.csv</span> sheet. All columns and multi-sheet tabs are read automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close import dialog"
              className="p-1.5 text-[#5E5B66] hover:text-[#27252B] hover:bg-[#FAF9F7] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Import Mode Selector */}
          <fieldset className="mb-5">
            <legend className="text-xs font-semibold text-[#5E5B66] mb-2">
              How should these rows be imported?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('append')}
                aria-pressed={mode === 'append'}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  mode === 'append'
                    ? 'bg-[#F5F8F1] border-[#8FA876] text-[#27252B]'
                    : 'bg-[#FAF9F7] border-[#E6E3DE] text-[#5E5B66] hover:border-[#27252B]/35'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#27252B]">
                  <PlusCircle className="w-4 h-4 text-[#394D26] shrink-0" aria-hidden="true" />
                  <span>Add to calendar</span>
                </div>
                <p className="mt-1 text-xs text-[#5E5B66]">
                  Keep your {existingCount} current posts and append new Excel rows directly.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('replace')}
                aria-pressed={mode === 'replace'}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  mode === 'replace'
                    ? 'bg-[#F2F8FC] border-[#78A9CE] text-[#27252B]'
                    : 'bg-[#FAF9F7] border-[#E6E3DE] text-[#5E5B66] hover:border-[#27252B]/35'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-sm text-[#27252B]">
                  <RefreshCw className="w-4 h-4 text-[#1E4E6E] shrink-0" aria-hidden="true" />
                  <span>Replace calendar</span>
                </div>
                <p className="mt-1 text-xs text-[#5E5B66]">
                  Start fresh with only the items inside your uploaded spreadsheet.
                </p>
              </button>
            </div>
          </fieldset>

          {/* Dropzone / File Picker */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
              isDragging
                ? 'border-[#27252B] bg-[#F7F3FA]'
                : 'border-[#D3C6DF] bg-[#FAF9F7]/70'
            }`}
          >
            <input
              ref={inputRef}
              id="calendar-file-upload"
              type="file"
              accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
              onChange={handleInputChange}
              className="sr-only"
              aria-hidden="true"
              tabIndex={-1}
            />
            <FileSpreadsheet
              className="w-8 h-8 mx-auto text-[#5E5B66] mb-2.5"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-[#27252B]">
              Drag &amp; drop your Excel or CSV file here
            </p>
            <p className="mt-1 text-xs text-[#5E5B66]">
              Supports Date, Title, Platform, Type, Status, Hooks, Transcript, Caption, Shot List, Links, Notes, and any custom columns.
            </p>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>
                {isUploading
                  ? 'Reading spreadsheet...'
                  : mode === 'append'
                  ? 'Choose file to add'
                  : 'Choose file to replace'}
              </span>
            </button>
          </div>

          {/* Footer: Export Backup */}
          <div className="mt-5 pt-4 border-t border-[#EFECE7] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExportXlsx}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#5E5B66] hover:text-[#27252B] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export current calendar (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#5E5B66] hover:text-[#27252B] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
