import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  MessageSquareHeart,
  Palette,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import {
  OYT_AUDIENCES,
  OYT_BRAND_FOUNDATION,
  OYT_CATALOGUE,
  OYT_COLOR_PALETTE,
  OYT_COMPETITIVE_GAPS,
  OYT_CONTENT_PILLARS,
  OYT_DONTS,
  OYT_DOS,
  OYT_GRAPHIC_LANGUAGE,
  OYT_QUARTERLY_ROLLOUT,
  OYT_REELS_TEMPLATE,
  OYT_TONE_QUALITIES,
  OYT_TYPOGRAPHY,
  OYT_VOCABULARY_RULES,
} from '../data/brandGuidelines';

type CatalogueTab = keyof typeof OYT_CATALOGUE;

const CATALOGUE_TABS: Array<{ id: CatalogueTab; label: string }> = [
  { id: 'planners', label: `Planners (${OYT_CATALOGUE.planners.length})` },
  { id: 'journals', label: `Journals (${OYT_CATALOGUE.journals.length})` },
  { id: 'trackers', label: `Trackers (${OYT_CATALOGUE.trackers.length})` },
  { id: 'themes', label: `Theme Families (${OYT_CATALOGUE.themes.length})` },
];

export const BrandGuidePage: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [catalogueTab, setCatalogueTab] = useState<CatalogueTab>('planners');

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = hex;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1800);
  };

  return (
    <section aria-labelledby="brand-guide-heading" className="space-y-8">
      {/* Hero Brand Foundation Card */}
      <div className="bg-white border border-[#E6E3DE] rounded-2xl overflow-hidden">
        <div className="h-1.5 w-full flex" aria-hidden="true">
          <div className="flex-1 bg-[#EEC7C9]" />
          <div className="flex-1 bg-[#D3C6DF]" />
          <div className="flex-1 bg-[#B5D6EE]" />
          <div className="flex-1 bg-[#C7D5B5]" />
          <div className="flex-1 bg-[#F2E59C]" />
        </div>
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-medium uppercase tracking-wider text-[#7D7986]">
                Brand Foundation &amp; Positioning · {OYT_BRAND_FOUNDATION.subTagline}
              </p>
              <h1
                id="brand-guide-heading"
                className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[#27252B]"
              >
                {OYT_BRAND_FOUNDATION.brandName}
              </h1>
              <p className="font-editorial italic text-lg sm:text-xl text-[#4D4954]">
                &ldquo;{OYT_BRAND_FOUNDATION.promise}&rdquo;
              </p>
            </div>
            <div className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-xl px-4 py-3 text-xs text-[#5E5B66] max-w-xs">
              <div className="font-semibold text-[#27252B] mb-0.5">Tagline</div>
              <div>{OYT_BRAND_FOUNDATION.tagline}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#FDF4F5] border border-[#EEC7C9] rounded-xl p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8C454D] mb-1.5">
                Core Philosophy
              </h2>
              <p className="text-xs sm:text-sm text-[#27252B] leading-relaxed">
                {OYT_BRAND_FOUNDATION.philosophy}
              </p>
            </div>
            <div className="bg-[#F7F4FA] border border-[#D3C6DF] rounded-xl p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5C4A72] mb-1.5">
                Vision
              </h2>
              <p className="text-xs sm:text-sm text-[#27252B] leading-relaxed">
                {OYT_BRAND_FOUNDATION.vision}
              </p>
            </div>
            <div className="bg-[#F2F8FC] border border-[#B5D6EE] rounded-xl p-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#2B597A] mb-1.5">
                Mission
              </h2>
              <p className="text-xs sm:text-sm text-[#27252B] leading-relaxed">
                {OYT_BRAND_FOUNDATION.mission}
              </p>
            </div>
          </div>

          {/* Strategic Stack */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#EFECE7]">
            {OYT_BRAND_FOUNDATION.strategicStack.map((pillar, idx) => (
              <div key={pillar.title} className="flex items-start gap-3">
                <span className="font-mono text-xs font-bold bg-[#27252B] text-[#F2E59C] w-6 h-6 rounded-md inline-flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#27252B]">{pillar.title}</div>
                  <p className="text-xs text-[#5E5B66] mt-0.5 leading-relaxed">{pillar.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Identity: Colors, Logos, Typography & Graphic Language */}
      <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-[#27252B]" aria-hidden="true" />
          <h2 className="font-editorial text-2xl font-bold text-[#27252B]">
            Visual Identity System
          </h2>
        </div>

        {/* Click-to-Copy Swatches */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D7986]">
              Brand Colour Palette (Click any swatch to copy hex)
            </h3>
            <span className="text-xs text-[#7D7986]">100–120 GSM Print Target</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {OYT_COLOR_PALETTE.map((swatch) => {
              const isCopied = copiedHex === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => handleCopyHex(swatch.hex)}
                  className="text-left border border-[#E6E3DE] rounded-xl overflow-hidden hover:border-[#27252B] transition-colors cursor-pointer group"
                >
                  <div
                    className="h-20 p-2.5 flex items-end justify-between"
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <span
                      className={`font-mono text-xs font-bold ${
                        swatch.textDark ? 'text-[#27252B]' : 'text-white'
                      }`}
                    >
                      {swatch.hex}
                    </span>
                    <span
                      className={`p-1 rounded bg-white/85 text-[#27252B] transition-opacity ${
                        isCopied ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                      }`}
                    >
                      {isCopied ? (
                        <Check className="w-3 h-3 text-[#2F441E]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                  <div className="p-2.5 bg-white">
                    <div className="text-xs font-semibold text-[#27252B]">{swatch.name}</div>
                    <p className="text-[11px] text-[#5E5B66] mt-0.5 leading-snug">{swatch.role}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Logo System */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2">
          <div className="border border-[#E6E3DE] rounded-xl p-4 bg-[#FAF9F7] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-center py-4 bg-white border border-[#EFECE7] rounded-lg">
              <span className="font-editorial text-3xl font-bold tracking-tight">
                <span className="text-[#EEC7C9]">O</span>
                <span className="text-[#D3C6DF]">Y</span>
                <span className="text-[#B5D6EE]">T</span>
                <span className="text-[#27252B]">.</span>
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#27252B]">Primary Colour Logo</div>
              <p className="text-xs text-[#5E5B66] mt-0.5">
                Light backgrounds, profile images, website headers and pastel packaging.
              </p>
            </div>
          </div>

          <div className="border border-[#E6E3DE] rounded-xl p-4 bg-[#FAF9F7] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-center py-4 bg-white border border-[#EFECE7] rounded-lg">
              <span className="font-editorial text-3xl font-bold tracking-tight text-[#27252B]">
                OYT.
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#27252B]">Monochrome Dark Logo</div>
              <p className="text-xs text-[#5E5B66] mt-0.5">
                Solid #27252B wordmark for print interiors, invoices, stamps and editorial spreads.
              </p>
            </div>
          </div>

          <div className="border border-[#E6E3DE] rounded-xl p-4 bg-[#FAF9F7] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-center py-4 bg-[#27252B] rounded-lg">
              <span className="font-editorial text-3xl font-bold tracking-tight text-white">
                OYT.
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#27252B]">Reversed White Logo</div>
              <p className="text-xs text-[#5E5B66] mt-0.5">
                White OYT on #27252B or dark photography for carousel covers, sleeves and video end cards.
              </p>
            </div>
          </div>
        </div>

        {/* Typography & Graphic Language */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-[#EFECE7]">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D7986]">
              Typography Hierarchy
            </h3>
            {OYT_TYPOGRAPHY.map((t) => (
              <div key={t.family} className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-editorial text-base font-bold text-[#27252B]">{t.family}</span>
                  <span className="text-[11px] font-medium text-[#5C4A72]">{t.role}</span>
                </div>
                <p className="text-xs text-[#5E5B66] mt-1">{t.rule}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D7986]">
              Graphic Language &amp; Zine Aesthetic
            </h3>
            <div className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-lg p-4 space-y-2.5 text-xs sm:text-sm text-[#27252B] leading-relaxed">
              <p>
                <strong className="font-semibold">Collage Style:</strong> {OYT_GRAPHIC_LANGUAGE.style}
              </p>
              <p>
                <strong className="font-semibold">Layering:</strong> {OYT_GRAPHIC_LANGUAGE.layering}
              </p>
              <p className="text-[#8C454D]">
                <strong className="font-semibold">Avoid:</strong> {OYT_GRAPHIC_LANGUAGE.avoid}
              </p>
              <p className="text-xs text-[#7A6A1F] bg-[#FDFBF0] border border-[#F2E59C] rounded-md px-3 py-2">
                {OYT_GRAPHIC_LANGUAGE.printNote}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Brand Voice, Vocabulary & Verbal Rules */}
      <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <MessageSquareHeart className="w-5 h-5 text-[#27252B]" aria-hidden="true" />
          <h2 className="font-editorial text-2xl font-bold text-[#27252B]">
            Brand Voice, Vocabulary &amp; Verbal Rules
          </h2>
        </div>

        {/* Tone Qualities */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OYT_TONE_QUALITIES.map((item) => (
            <div key={item.quality} className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-xl p-3.5">
              <div className="text-sm font-semibold text-[#27252B]">{item.quality}</div>
              <p className="text-xs text-[#5E5B66] mt-1 leading-relaxed">{item.practice}</p>
            </div>
          ))}
        </div>

        {/* Use vs Avoid Vocabulary Table */}
        <div className="overflow-x-auto border border-[#E6E3DE] rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF9F7] border-b border-[#E6E3DE]">
                <th className="py-2.5 px-4 font-semibold text-[#2F441E]">Prefer these OYT words (Use)</th>
                <th className="py-2.5 px-4 font-semibold text-[#8C454D]">Avoid these words</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7]">
              {OYT_VOCABULARY_RULES.map((row) => (
                <tr key={row.use}>
                  <td className="py-2.5 px-4 font-medium text-[#27252B] bg-[#F5F8F1]/40">
                    {row.use}
                  </td>
                  <td className="py-2.5 px-4 text-[#5E5B66] line-through decoration-[#EEC7C9] decoration-2">
                    {row.avoid}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Do's and Don'ts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#F5F8F1] border border-[#C7D5B5] rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#2F441E] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              OYT Do&apos;s
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#27252B]">
              {OYT_DOS.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <span className="text-[#445B2D] font-bold">·</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FDF4F5] border border-[#EEC7C9] rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C454D] flex items-center gap-1.5">
              <XCircle className="w-4 h-4" aria-hidden="true" />
              OYT Don&apos;ts
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#27252B]">
              {OYT_DONTS.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <span className="text-[#8C454D] font-bold">·</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Content Pillars, Quarterly Rollout & Mandatory Reels Format */}
      <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#27252B]" aria-hidden="true" />
          <h2 className="font-editorial text-2xl font-bold text-[#27252B]">
            Content Pillars, Rollout &amp; Reels Structure
          </h2>
        </div>

        {/* Content Pillars Table */}
        <div className="overflow-x-auto border border-[#E6E3DE] rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FAF9F7] border-b border-[#E6E3DE] text-[#5E5B66]">
                <th className="py-2.5 px-4 font-semibold">Content Pillar</th>
                <th className="py-2.5 px-4 font-semibold">Everyday Lifestyle Angle</th>
                <th className="py-2.5 px-4 font-semibold">Paired OYT Product / Tracker</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE7]">
              {OYT_CONTENT_PILLARS.map((row) => (
                <tr key={row.pillar}>
                  <td className="py-2.5 px-4 font-semibold text-[#27252B] whitespace-nowrap">
                    {row.pillar}
                  </td>
                  <td className="py-2.5 px-4 text-[#5E5B66]">{row.lifestyleAngle}</td>
                  <td className="py-2.5 px-4 text-[#2B597A] font-medium">{row.pairedProduct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quarterly Rollout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {OYT_QUARTERLY_ROLLOUT.map((q) => (
            <div key={q.quarter} className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-xl p-4 space-y-1.5">
              <div className="text-xs font-mono font-semibold text-[#5C4A72]">{q.quarter}</div>
              <div className="text-sm font-bold text-[#27252B]">{q.goal}</div>
              <div className="text-xs font-medium text-[#7A6A1F] bg-[#FDFBF0] border border-[#F2E59C] rounded px-2 py-0.5 inline-block">
                {q.promo}
              </div>
              <p className="text-xs text-[#5E5B66] leading-relaxed pt-1">{q.focus}</p>
            </div>
          ))}
        </div>

        {/* Mandatory Reels Format & Sustainable Pace */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-[#EFECE7]">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D7986]">
              Mandatory OYT Reels Structure
            </h3>
            <div className="space-y-2">
              {OYT_REELS_TEMPLATE.map((item) => (
                <div key={item.step} className="bg-[#F2F8FC] border border-[#B5D6EE] rounded-lg p-3">
                  <div className="text-xs font-bold text-[#2B597A]">{item.step}</div>
                  <p className="text-xs text-[#27252B] mt-0.5">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D7986]">
              Sustainable Weekly Posting Pace
            </h3>
            <div className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-xl p-4 space-y-3 text-xs sm:text-sm text-[#27252B]">
              <p className="leading-relaxed">
                <strong>Avoid Day-1 Burnout:</strong> Start with a repeatable weekly batch cadence
                blending higher-effort &ldquo;day in the life&rdquo; vlogs with low-lift aesthetic
                B-roll loops and screen recordings.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-white border border-[#B5D6EE] rounded-lg p-2.5 text-center">
                  <div className="text-base font-bold text-[#27252B]">4–6</div>
                  <div className="text-[11px] text-[#5E5B66]">Reels / week</div>
                </div>
                <div className="bg-white border border-[#D3C6DF] rounded-lg p-2.5 text-center">
                  <div className="text-base font-bold text-[#27252B]">2</div>
                  <div className="text-[11px] text-[#5E5B66]">Carousels / week</div>
                </div>
                <div className="bg-white border border-[#EEC7C9] rounded-lg p-2.5 text-center">
                  <div className="text-base font-bold text-[#27252B]">3–5</div>
                  <div className="text-[11px] text-[#5E5B66]">Story frames / day</div>
                </div>
              </div>
              <p className="text-xs text-[#5E5B66]">
                During Q1 (Jan 1 – Mar 31, 2027), add the nightly 9:00 PM{' '}
                <strong>90 Days, On My Terms</strong> daily check-in Reel.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Audience & Market Whitespace */}
      <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-[#27252B]" aria-hidden="true" />
          <h2 className="font-editorial text-2xl font-bold text-[#27252B]">
            Audience &amp; Market Whitespace
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {OYT_AUDIENCES.map((a) => (
            <div key={a.audience} className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-xl p-4 space-y-1.5">
              <div className="text-sm font-semibold text-[#27252B]">{a.audience}</div>
              <p className="text-xs text-[#5E5B66]">
                <strong className="text-[#27252B]">Need:</strong> {a.need}
              </p>
              <p className="text-xs text-[#445B2D]">
                <strong>OYT Value:</strong> {a.oytValue}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[#EFECE7]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D7986]">
            Where the Market Is Vulnerable (Directional Scan)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {OYT_COMPETITIVE_GAPS.map((c) => (
              <div key={c.brand} className="border border-[#E6E3DE] rounded-xl p-4 space-y-1">
                <div className="text-sm font-bold text-[#27252B]">{c.brand}</div>
                <p className="text-xs text-[#5E5B66]">
                  <strong>Observed strength:</strong> {c.strength}
                </p>
                <p className="text-xs text-[#8C454D]">
                  <strong>Gap OYT solves:</strong> {c.gap}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Architecture & Collection Map */}
      <div className="bg-white border border-[#E6E3DE] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#27252B]" aria-hidden="true" />
            <h2 className="font-editorial text-2xl font-bold text-[#27252B]">
              Product Architecture &amp; Collection Map
            </h2>
          </div>
          <div
            role="tablist"
            aria-label="Product catalogue collections"
            className="inline-flex flex-wrap items-center p-1 bg-[#EFECE7] rounded-lg gap-0.5"
          >
            {CATALOGUE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={catalogueTab === tab.id}
                onClick={() => setCatalogueTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  catalogueTab === tab.id
                    ? 'bg-white text-[#27252B] shadow-xs'
                    : 'text-[#5E5B66] hover:text-[#27252B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#5E5B66]">
          OYT uses one modular page library to create personalized combinations—choose a planner,
          journal or tracker, pair a visual theme, and combine only the pages that fit your real life.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OYT_CATALOGUE[catalogueTab].map((entry) => (
            <div
              key={entry.name}
              className="bg-[#FAF9F7] border border-[#E6E3DE] rounded-xl p-3.5 space-y-1"
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold text-[#27252B]">
                <BookOpen className="w-3.5 h-3.5 text-[#7D7986] shrink-0" aria-hidden="true" />
                <span>{entry.name}</span>
              </div>
              <p className="text-xs text-[#5E5B66] leading-relaxed">{entry.details}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
