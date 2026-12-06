import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import type { DashboardViewMode } from '../types/content';

interface HeaderProps {
  activeView: DashboardViewMode;
  isDetailOpen: boolean;
  onSelectView: (view: DashboardViewMode) => void;
  onGoHome: () => void;
  onOpenImport: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardViewMode;
  label: string;
  mobileLabel: string;
  href: string;
  accentBorder: string;
}> = [
  { id: 'index', label: 'Index', mobileLabel: 'Index', href: '#/', accentBorder: 'border-[#F2E59C]' },
  { id: 'calendar', label: 'Calendar', mobileLabel: 'Calendar', href: '#/calendar', accentBorder: 'border-[#B5D6EE]' },
  { id: 'list', label: 'List View', mobileLabel: 'List', href: '#/list', accentBorder: 'border-[#D3C6DF]' },
  { id: 'broll', label: 'B-Roll Shots', mobileLabel: 'B-Roll', href: '#/broll', accentBorder: 'border-[#C7D5B5]' },
  { id: 'brand-guide', label: 'Brand Guide', mobileLabel: 'Brand', href: '#/brand-guide', accentBorder: 'border-[#EEC7C9]' },
];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  isDetailOpen,
  onSelectView,
  onGoHome,
  onOpenImport,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E6E3DE]">
      {/* OYT Signature Pastel Top Accent Strip */}
      <div className="h-1 w-full flex" aria-hidden="true">
        <div className="flex-1 bg-[#EEC7C9]" />
        <div className="flex-1 bg-[#D3C6DF]" />
        <div className="flex-1 bg-[#B5D6EE]" />
        <div className="flex-1 bg-[#C7D5B5]" />
        <div className="flex-1 bg-[#F2E59C]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: OYT Primary Colour Logo Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#27252B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#27252B] cursor-pointer transition-opacity hover:opacity-95"
          aria-label="OYT Content Studio Index"
        >
          <span className="font-editorial text-xl font-bold tracking-tight leading-none flex items-baseline">
            <span className="text-[#EEC7C9]">O</span>
            <span className="text-[#D3C6DF]">Y</span>
            <span className="text-[#B5D6EE]">T</span>
            <span className="text-white">.</span>
          </span>
          {/* Butter Yellow Sparkle & Mint Cream Heart from OYT Brand Identity */}
          <svg
            width="16"
            height="14"
            viewBox="0 0 16 14"
            fill="none"
            className="shrink-0 ml-0.5"
            aria-hidden="true"
          >
            <path
              d="M4.5 1L5.4 3.6L8 4.5L5.4 5.4L4.5 8L3.6 5.4L1 4.5L3.6 3.6L4.5 1Z"
              fill="#F2E59C"
            />
            <path
              d="M11.6 7.5C11.1 6.9 10 7.1 10 8.1C10 9.1 11.6 10.6 11.6 10.6C11.6 10.6 13.2 9.1 13.2 8.1C13.2 7.1 12.1 6.9 11.6 7.5Z"
              fill="#C7D5B5"
            />
          </svg>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E5B66]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = !isDetailOpen && activeView === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectView(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  isActive
                    ? `text-[#27252B] ${item.accentBorder}`
                    : 'border-transparent hover:text-[#27252B]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action Button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#27252B] rounded-lg hover:bg-[#3A3740] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27252B]"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#F2E59C] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Import Excel / CSV</span>
            <span className="sm:hidden">Import</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-[#EFECE7] px-2 py-1.5 text-xs font-medium text-[#5E5B66]"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = !isDetailOpen && activeView === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                onSelectView(item.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`px-2 py-1 border-b-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? `text-[#27252B] ${item.accentBorder}`
                  : 'border-transparent hover:text-[#27252B]'
              }`}
            >
              {item.mobileLabel}
            </a>
          );
        })}
      </nav>
    </header>
  );
};
