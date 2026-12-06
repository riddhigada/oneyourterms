export interface BrandSwatch {
  name: string;
  hex: string;
  role: string;
  textDark: boolean;
}

export interface VocabularyRule {
  use: string;
  avoid: string;
}

export interface ContentPillarRow {
  pillar: string;
  lifestyleAngle: string;
  pairedProduct: string;
}

export interface AudienceRow {
  audience: string;
  need: string;
  oytValue: string;
}

export interface CompetitorGapRow {
  brand: string;
  strength: string;
  gap: string;
}

export interface CatalogueItem {
  name: string;
  details: string;
}

export const OYT_BRAND_FOUNDATION = {
  brandName: 'On Your Terms (OYT.)',
  tagline: 'Customize your life on your terms',
  subTagline: 'plan · reflect · reset',
  promise: 'A journal that fits your life and not a life you have to fit into a journal.',
  oneLiner:
    'OYT is a flexible planner and journaling system for people who want structure, reflection and better routines without being forced into one fixed method.',
  philosophy:
    'Empathetic Realism recognises that routines happen inside real weeks: energy changes, priorities move and plans sometimes fall apart. Zero Guilt means a missed day is not treated as a failure or a broken identity. OYT provides a way back in.',
  vision:
    'To make planning feel personal, gentle and possible for people living real, changing lives—where a missed day is a moment to begin again, not a reason to quit.',
  mission:
    'We create flexible planners, journals and trackers across paper and digital formats that help people organise what matters and return to a practice at any point—offering structure, choice and room to reset without guilt or one fixed method.',
  emotionalOutcome: 'The user feels supported, capable and free to make the system their own.',
  keyDistinction:
    'Interior-first customization plus beginner-friendly guidance, 100–120 GSM pen-friendly paper target, and zero-guilt flexibility.',
  strategicStack: [
    {
      title: 'Customise',
      description: 'Choose sections, page quantities and aesthetics, with guided presets so choice stays simple.',
    },
    {
      title: 'Know how to use it',
      description: 'Short instructions, worked examples, gentle prompts and an easy onboarding path.',
    },
    {
      title: 'Start again easily',
      description: 'Undated options, flexible pages, weekly resets and zero-guilt restart points.',
    },
  ],
  problemsSolved: [
    'Rigid planners that assume every week is equally predictable.',
    'Fixed interiors that force customers to pay for pages they never use.',
    'Blank journals that leave beginners unsure where to start.',
    'Streak-heavy systems that turn missed days into shame.',
    'Pretty products whose 80–90 GSM paper or layout does not hold up to gel pens and highlighters.',
  ],
};

export const OYT_COLOR_PALETTE: BrandSwatch[] = [
  {
    name: 'Charcoal / Black',
    hex: '#27252B',
    role: 'Primary text, dark logo, UI borders, high-contrast editorial typography',
    textDark: false,
  },
  {
    name: 'Blush Pink',
    hex: '#EEC7C9',
    role: 'Logo "O", wellness, self-care, daily stories and warm human accents',
    textDark: true,
  },
  {
    name: 'Lavender',
    hex: '#D3C6DF',
    role: 'Logo "Y", reflection, evening routines and swipeable carousels',
    textDark: true,
  },
  {
    name: 'Sky Blue',
    hex: '#B5D6EE',
    role: 'Logo "T", planning, time management, reels and mental clarity',
    textDark: true,
  },
  {
    name: 'Mint Cream',
    hex: '#C7D5B5',
    role: 'Logo hearts, growth, habit tracking, 90-day check-ins and fresh resets',
    textDark: true,
  },
  {
    name: 'Butter Yellow',
    hex: '#F2E59C',
    role: 'Logo sparkles, optimistic highlights, save-this maps and small callouts',
    textDark: true,
  },
];

export const OYT_TYPOGRAPHY = [
  {
    family: 'Times New Roman MT Condensed',
    role: 'Main Headings & On-Screen Hooks',
    rule: 'Context-setting covers, Reels 1–2 line hooks, section headers and punchy titles.',
  },
  {
    family: 'Inria Serif',
    role: 'Body Copy & Notes',
    rule: 'Readable paragraphs, explanations, carousel body slides, captions and journal notes.',
  },
  {
    family: 'Amsterdam One',
    role: 'Creative Accent Script',
    rule: 'Use sparingly for 1–3 words (stamps, short callouts); never for long body copy.',
  },
];

export const OYT_GRAPHIC_LANGUAGE = {
  style:
    'Monochrome black-and-white halftone or grain photographic cutouts in a modern zine and scrapbook collage style.',
  layering:
    'Layer everyday objects—coffee cups, laptops, hands, flowers, clocks and stationery—over solid pastel backgrounds or real journal spreads.',
  avoid: 'Avoid flat neon vectors, glossy 3D icons and generic full-colour stock stickers.',
  printNote:
    'Print Check: Verify the warm accent swatch and muted grey tint labels before sending physical print files to a printer.',
};

export const OYT_TONE_QUALITIES = [
  {
    quality: 'Empathetic realism',
    practice: 'Name the real situation: busy weeks, missed days, low energy and changing priorities.',
  },
  {
    quality: 'Zero guilt',
    practice: 'Offer a return path. Never frame a missed day as a moral failure or broken streak.',
  },
  {
    quality: 'Grounded & frank',
    practice: 'Use plain language, concrete examples and useful next steps—warm without being sugary.',
  },
  {
    quality: 'Flexible & supportive',
    practice: 'Speak with the user, not at the user. Invite choice rather than prescribing one rigid routine.',
  },
  {
    quality: 'Gen Z & Gen Alpha aware',
    practice: 'Conversational, lightly humorous and current—never forced slang, corporate jargon or trend-chasing.',
  },
  {
    quality: 'Build-in-public honesty',
    practice: 'Show real use, missed days, the 2023 Excel-to-paper evolution and real pen/paper tests—not staged perfection.',
  },
];

export const OYT_VOCABULARY_RULES: VocabularyRule[] = [
  { use: 'flow / rhythm', avoid: 'must / strict schedule' },
  { use: 'reset / restart', avoid: 'failed / fell off / broke your streak' },
  { use: 'custom / your terms', avoid: 'one-size-fits-all / fixed' },
  { use: 'check-in / track', avoid: 'chore / mandatory log' },
  { use: 'real day / quiet week', avoid: 'perfect routine / hustle' },
];

export const OYT_DOS = [
  'Offer flexible, undated structure and explain gently how a beginner can start.',
  'Make room for work, study, wellbeing, rest and everyday real life.',
  'Use gentle prompts, clear choices and small, realistic next steps.',
  'Treat a mid-week or Sunday reset as part of the system—not proof the system failed.',
  'Share honest behind-the-scenes progress, prototype polls and real pen/paper tests.',
];

export const OYT_DONTS = [
  'Do not shame a missed day or make a streak count the measure of success.',
  'Do not insist that one routine or 5 AM schedule fits every person.',
  'Do not promise instant transformation or use hustle/guilt pressure.',
  'Do not stuff products with extra trackers just because they exist.',
  'Do not use neon vectors, glossy 3D icons or aesthetics that clash with OYT’s calm pastel zine world.',
];

export const OYT_CONTENT_PILLARS: ContentPillarRow[] = [
  {
    pillar: 'Everyday Lifestyle',
    lifestyleAngle: 'What I eat in a day; cozy morning/evening routines; realistic desk resets',
    pairedProduct: 'Meal / Nutrition Tracker · Daily Routine Tracker',
  },
  {
    pillar: 'Planning & Organizing',
    lifestyleAngle: 'A day when nothing goes as planned; 10-minute Sunday resets',
    pairedProduct: 'Undated Daily Planner · Weekly Reset Planner',
  },
  {
    pillar: 'Wellness & Self-Care',
    lifestyleAngle: 'Weekly workout rhythm; skincare routine; hydration & sleep check-ins',
    pairedProduct: 'Fitness Tracker · Skincare Tracker · Water & Sleep Trackers',
  },
  {
    pillar: 'Personal Growth',
    lifestyleAngle: 'Monthly goal setting; honest end-of-month reflection without hustle',
    pairedProduct: 'Goal-Setting Journal · Monthly Reflection Journal',
  },
  {
    pillar: 'Building OYT',
    lifestyleAngle: '2023 Excel-to-paper evolution; 100–120 GSM pen tests; prototype polls',
    pairedProduct: 'Modular Core Journal & behind-the-scenes layouts',
  },
];

export const OYT_QUARTERLY_ROLLOUT = [
  {
    quarter: 'Q1 – Q2 (Jan – Jun 2027)',
    goal: 'Education & Trust',
    promo: 'Zero Selling (Pure Value)',
    focus:
      'Why journaling works, realistic daily lifestyle vlogs, founder build-in-public story, 90 Days On My Terms daily check-in, and customizing a routine without guilt.',
  },
  {
    quarter: 'Q3 (Jul – Sep 2027)',
    goal: 'Website Launch',
    promo: 'Semi-Promotional (Soft CTAs)',
    focus:
      'Website walkthroughs, Print vs. PDF comparisons, showing how to customize presets on the site, and real community product demos.',
  },
  {
    quarter: 'Q4 (Oct – Dec 2027)',
    goal: 'Full Launch & Sales',
    promo: 'Full Promotion (Direct Offers)',
    focus:
      '2027/2028 dated & undated planners, Navratri & Diwali festive gifting editions, bundle offers and peak Oct–Dec buying season campaigns.',
  },
];

export const OYT_REELS_TEMPLATE = [
  { step: '1. Title', detail: 'Clear topic + series name so the viewer knows the exact problem solved.' },
  { step: '2. On-Screen Hook', detail: '1–2 short lines in Times New Roman MT Condensed designed to stop the scroll and relate immediately.' },
  { step: '3. Spoken Hook', detail: 'First 2–3 seconds of voiceover naming the real tension or relatable everyday moment.' },
  { step: '4. Full Spoken Transcript', detail: 'Conversational, empathetic, zero-guilt storytelling + a small gentle next step or comment prompt.' },
];

export const OYT_AUDIENCES: AudienceRow[] = [
  {
    audience: 'Overwhelmed professionals & Gen Z',
    need: 'Work, personal routines, rest and wellbeing in one calm place.',
    oytValue: 'Priorities, weekly resets, routines, finance and reflection without hustle pressure.',
  },
  {
    audience: 'Self-development beginners',
    need: 'A practical start and a non-judgmental way to continue.',
    oytValue: 'Guided prompts, small goals, habit support and easy restart points.',
  },
  {
    audience: 'Stationery enthusiasts',
    need: 'Tactile quality, visual cohesion and personal choice.',
    oytValue: '100–120 GSM paper target, curated themes, accessories and interior-first customization.',
  },
  {
    audience: 'Students',
    need: 'Study, assignment, exam and reading support that adapts to changing terms.',
    oytValue: 'Academic planning, study trackers, reading pages and flexible notes.',
  },
  {
    audience: 'Wellness enthusiasts',
    need: 'A gentle way to notice mood, sleep, movement and self-care.',
    oytValue: 'Wellness pages and trackers supporting reflection without medicalising the routine.',
  },
  {
    audience: 'Readers, travellers & gifting buyers',
    need: 'Products with a clear use case and expressive aesthetic.',
    oytValue: 'Reading, travel, memory and themed editions across entry PDF to custom print tiers.',
  },
];

export const OYT_COMPETITIVE_GAPS: CompetitorGapRow[] = [
  {
    brand: 'Odd Giraffe',
    strength: 'Giftable, aesthetic, design-led planners and cover personalisation.',
    gap: '"Pretty Cover, Wasted Pages" trap—fixed interiors at ₹1,500+ leave buyers paying for unused pages.',
  },
  {
    brand: 'Factor Notes',
    strength: 'Accessible, playful stationery variety (trackers at ₹225–₹399).',
    gap: '"Too Many Separate Pads" problem—users juggle 4–5 loose pads instead of one unified daily system.',
  },
  {
    brand: 'The Journal Lab',
    strength: 'Combines planning with wellness and reflection.',
    gap: 'Fixed layouts and 90 GSM paper can limit customization and gel-pen/highlighter comfort.',
  },
  {
    brand: 'myPaperclip',
    strength: 'Minimal, functional and professional notebooks.',
    gap: 'Utilitarian corporate feel and thinner 80 GSM paper prone to bleed-through and ghosting.',
  },
];

export const OYT_CATALOGUE: Record<'planners' | 'journals' | 'trackers' | 'themes', CatalogueItem[]> = {
  planners: [
    { name: 'Yearly', details: 'Annual goals, year-at-a-glance, milestones, bucket list and year-end review.' },
    { name: 'Wellness', details: 'Fitness, meals, self-care, mental wellness, appointments and personal development.' },
    { name: 'Finance', details: 'Budget, income & expenses, savings, debt, bills, subscriptions and financial goals.' },
    { name: 'Reading', details: 'Reading goals, TBR, reviews, challenges, wishlist and reading schedule.' },
    { name: 'Travel', details: 'Itinerary, budget, packing, destination research and travel memories.' },
    { name: 'Life', details: 'Daily/weekly/monthly planning, life vision, household, meals, cleaning, events and projects.' },
    { name: 'Academic', details: 'Study timetable, exams, assignments, semester, class schedule and research.' },
    { name: 'Work', details: 'Projects, priorities, meetings, deadlines, workload, clients and career development.' },
    { name: 'Wedding', details: 'Budget, vendors, guests, RSVP, venue, ceremony, decor, seating and invitations.' },
    { name: 'Time Management', details: 'Time blocking, weekly schedule, Pomodoro, priority matrix, routines and time audit.' },
  ],
  journals: [
    { name: 'Gratitude', details: 'Daily gratitude, three good things, appreciation and gentle prompts.' },
    { name: 'Dream', details: 'Dream log, recurring themes, sleep-to-dream notes and lucid dream notes.' },
    { name: 'Spiritual', details: 'Prayer, scripture, meditation, mindfulness and spiritual reflections.' },
    { name: 'Worry', details: 'Brain dump, worry-to-action, reframing and letting-go pages.' },
    { name: 'Manifestation', details: 'Intentions, affirmations, future-self, visualization and scripting.' },
    { name: 'Pregnancy', details: 'Milestones, appointments, letters, memories and preparations.' },
    { name: 'Daily & Reflective', details: 'Diary, one-line-a-day, morning pages, evening reflection and personal growth.' },
    { name: 'Emotional & Mindfulness', details: 'Mood, stress, triggers, mindfulness and self-compassion.' },
    { name: 'Learning & Academic', details: 'Learning log, class reflections, research and language learning.' },
    { name: 'Reading & Commonplace', details: 'Book reviews, quotes, passages and reading reflections.' },
    { name: 'Travel & Memory', details: 'Travel diary, scrapbook, life events, family and heritage memories.' },
    { name: 'Creative & Hobby', details: 'Art, writing, poetry, ideas, music, film, recipes and food.' },
    { name: 'Relationships & Life Chapters', details: 'Friendship, relationships, parenthood, grief and remembrance.' },
  ],
  trackers: [
    { name: 'Habit & Challenge', details: 'Daily/weekly/monthly habits, routines, 30/75/90-day challenges and custom calendars.' },
    { name: 'Mood', details: 'Daily mood, emotion wheel, patterns, triggers and energy levels.' },
    { name: 'Water & Sleep', details: 'Water intake, hydration progress, bedtime, wake time, sleep duration and quality.' },
    { name: 'Health & Fitness', details: 'Workouts, movement, steps, meals, measurements and milestones.' },
    { name: 'Finance', details: 'Spending, expenses, budget, savings, debt, bills and subscriptions.' },
    { name: 'Productivity & Time', details: 'Time audit, Pomodoro, task completion, screen time and deep work.' },
    { name: 'Study & Reading', details: 'Study hours, subjects, exam preparation, assignments and books read.' },
    { name: 'Project & Work', details: 'Milestones, tasks, deliverables, deadlines and meeting follow-ups.' },
    { name: 'Home & Lifestyle', details: 'Cleaning, meals, groceries, decluttering, plants and pets.' },
    { name: 'Personal Care', details: 'Skincare, haircare and self-care rituals.' },
    { name: 'Other', details: 'Routines, appointments, travel savings, seasonal notes, creative practice and social connection.' },
  ],
  themes: [
    { name: 'Indian Textile', details: 'Block print, Bandhani, Ajrakh, Kalamkari, Ikat, Patola, Phulkari, Kantha, Madhubani/Warli.' },
    { name: 'Bhagwan / Devotional', details: 'Krishna, Shiva, Ganesha, Lakshmi, Saraswati, Durga, epics, temples, diyas and mandalas.' },
    { name: 'Pastel', details: 'Pastel pink, lavender, sky blue, mint, butter yellow, soft gradients and calm tones.' },
    { name: 'Minimalist', details: 'Monochrome, neutral beige, clean lines, grids and Scandinavian simplicity.' },
    { name: 'Flower / Floral', details: 'Roses, peonies, tulips, sunflowers, daisies, lotus, lilies, wildflowers and cherry blossom.' },
    { name: 'Festive', details: 'Diwali & Indian festivals, Christmas, Halloween, Easter, New Year, birthdays and celebrations.' },
    { name: 'Cosy / Lifestyle', details: 'Cottagecore, coffee shops, cafes, baking, kitchens, slow living and home interiors.' },
    { name: 'Celestial / Moon', details: 'Moon phases, sun, stars, constellations, zodiac, galaxy, planets and aurora.' },
    { name: 'Vintage', details: 'Retro 70s/80s/90s, antique botanical, old maps, postcards, dark academia and cottagecore.' },
    { name: 'Nature', details: 'Forest, mountains, ocean, desert, mushrooms, botanical gardens and herbs.' },
    { name: 'Academic / Literary', details: 'Dark or light academia, libraries, books, manuscripts, poetry and handwritten notes.' },
    { name: 'Professional / Elegant', details: 'Corporate minimal, black & gold, classic serif, leather, linen and muted earth tones.' },
    { name: 'Basic / Everyday', details: 'Classic stationery, simple icons, functional grids, pastel basics and neutral layouts.' },
    { name: 'Abstract', details: 'Geometric shapes, fluid forms, line art, gradients, brush strokes and collage.' },
    { name: 'Seasonal', details: 'Spring garden, summer/tropical, autumn, winter/snow and monsoon.' },
    { name: 'Fruit & Food', details: 'Citrus, berries, cherries, peaches, watermelon, coffee, tea, bakery and picnic.' },
    { name: 'Animal', details: 'Cats, dogs, birds, butterflies, wildlife, safari, farm, ocean and woodland creatures.' },
    { name: 'Colourful', details: 'Rainbow, colour-block, bold geometric, playful doodles and expressive accents.' },
    { name: 'Workout / Sporty', details: 'Gym, strength, yoga, pilates, running, team games and active wellness.' },
    { name: 'Architecture & Places', details: 'Indian heritage, forts, palaces, European streets, cafes, city maps and skylines.' },
    { name: 'Travel & Adventure', details: 'Passport stamps, tickets, airplanes, trains, road trips, camping, mountains and beaches.' },
    { name: 'Ocean / Marine', details: 'Seashells, coral, waves, tides, sailboats, lighthouses and underwater life.' },
    { name: 'Art & Craft', details: 'Watercolour, botanical illustration, pencil sketches, collage, embroidery and needlework.' },
    { name: 'Romantic', details: 'Love letters, hearts, roses, soft blush, wedding romance and Parisian romance.' },
    { name: 'Gothic / Moody', details: 'Dark florals, gothic architecture, black & burgundy, witchy motifs and moonlit nights.' },
    { name: 'Princess / Fairytale', details: 'Castle, crown, tiara, jewels, fairy garden, mermaid and unicorn worlds.' },
    { name: 'Modern / Digital', details: 'Tech, Y2K, Memphis design, gradients, holographic and modern editorial.' },
  ],
};
