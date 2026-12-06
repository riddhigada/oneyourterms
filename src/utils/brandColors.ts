/**
 * OYT Brand Palette Tokens:
 * - Charcoal: #27252B
 * - Blush Pink: #EEC7C9 (Wellness, Stories, Self-care)
 * - Lavender: #D3C6DF (Reflection, Carousels, Evening routines)
 * - Sky Blue: #B5D6EE (Planning, Reels, Clarity)
 * - Mint Cream: #C7D5B5 (Growth, 90-Day Challenge, Resets, Done)
 * - Butter Yellow: #F2E59C (Sparkles, Save-This Maps, Highlights)
 */

export interface BrandAccentClasses {
  cardSurface: string;
  cardBorder: string;
  topBar: string;
  typeText: string;
}

export function getBrandAccentForItem(
  contentType: string,
  series?: string
): BrandAccentClasses {
  const typeLower = contentType.toLowerCase();
  const seriesLower = (series ?? '').toLowerCase();

  if (typeLower.includes('90-day') || seriesLower.includes('90 days')) {
    return {
      cardSurface: 'bg-[#F5F8F1]',
      cardBorder: 'border-[#C7D5B5]',
      topBar: 'bg-[#C7D5B5]',
      typeText: 'text-[#394D26]',
    };
  }

  if (typeLower.includes('map') || seriesLower.includes('save-this')) {
    return {
      cardSurface: 'bg-[#FEFBE9]',
      cardBorder: 'border-[#E8D98A]',
      topBar: 'bg-[#F2E59C]',
      typeText: 'text-[#665410]',
    };
  }

  if (typeLower.includes('carousel')) {
    return {
      cardSurface: 'bg-[#F7F3FA]',
      cardBorder: 'border-[#D3C6DF]',
      topBar: 'bg-[#D3C6DF]',
      typeText: 'text-[#4C3961]',
    };
  }

  if (typeLower.includes('story') || typeLower.includes('stories')) {
    return {
      cardSurface: 'bg-[#FDF4F5]',
      cardBorder: 'border-[#EEC7C9]',
      topBar: 'bg-[#EEC7C9]',
      typeText: 'text-[#733036]',
    };
  }

  if (typeLower.includes('reel') || typeLower.includes('short')) {
    return {
      cardSurface: 'bg-[#F2F8FC]',
      cardBorder: 'border-[#B5D6EE]',
      topBar: 'bg-[#B5D6EE]',
      typeText: 'text-[#1E4E6E]',
    };
  }

  return {
    cardSurface: 'bg-white',
    cardBorder: 'border-[#E6E3DE]',
    topBar: 'bg-[#D3C6DF]',
    typeText: 'text-[#5E5B66]',
  };
}
