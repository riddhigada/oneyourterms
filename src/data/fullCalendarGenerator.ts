import type { ContentItem } from '../types/content';
import { createDefaultChecklist } from '../utils/spreadsheetParser';

interface TopicBlueprint {
  title: string;
  series: string;
  onScreenHook: string;
  spokenHook?: string;
  transcript: string;
  caption: string;
  shotList: string;
  notes: string;
  platform?: string;
  status?: string;
  extraFields?: Array<{ label: string; value: string }>;
}

const DEC_LEADUP_TOPICS: Record<string, TopicBlueprint> = {
  '2026-12-01': {
    title: 'My Real Life: Why December is my reset month (before January pressure hits)',
    series: 'My Real Life',
    status: 'Done',
    onScreenHook: 'Everyone waits for Jan 1.\nI am starting quietly on Dec 1.',
    spokenHook: 'December does not have to be a write-off month before a stressful January overhaul.',
    transcript: `December does not have to be a write-off month before a stressful January overhaul.

Today I am opening one clean undated page and listing three gentle things I want to test before 2027 starts: a simpler morning check-in, an honest spending log, and a journal setup I will actually enjoy using.

Tell me one small habit you want to test this December with zero pressure.`,
    caption: `Starting December gently instead of waiting for midnight on Jan 1.\n\n#MyRealLife #OnYourTerms #DecemberReset`,
    shotList: `Morning window light pouring coffee beside an open undated notebook.`,
    notes: 'Published Dec 1 opener—sets the calm zero-guilt tone for the lead-up month.',
  },
  '2026-12-02': {
    title: 'Building OYT Ep. 00: Why I am building a customizable journal brand in public',
    series: 'Building OYT',
    status: 'Done',
    onScreenHook: 'A journal that fits your life—not a life you have to fit into a journal.',
    spokenHook: 'Welcome to day one of building On Your Terms right here in public with you.',
    transcript: `Welcome to day one of building On Your Terms right here in public with you.

Most planners force you into one rigid template and make you feel guilty the second you miss three days. OYT is my attempt to build the exact opposite: customisable interiors, thick pen-friendly paper, and undated resets you can return to anytime.

Stick around—you'll be voting on paper weight, layouts, and visual themes with me every week.`,
    caption: `Meet On Your Terms (OYT.)—building a flexible planner and journaling system in public from scratch.\n\n#BuildingOYT #BuildInPublic #OYT`,
    shotList: `Founder desk intro holding blank paper samples and rough sketches.`,
    notes: 'Brand introduction Reel—zero selling.',
  },
  '2026-12-03': {
    title: 'One Page, One Problem: How to start journaling when blank pages intimidate you',
    series: 'One Page, One Problem',
    status: 'Done',
    onScreenHook: 'Staring at a blank notebook page? Start with 3 half-sentences.',
    transcript: `Slide 1: Staring at a Blank Page? Try 3 Half-Sentences.\nSlide 2: "Right now my head feels..."\nSlide 3: "One small thing that would help today is..."\nSlide 4: "One thing I am letting go of tonight is..."\nSlide 5: Close the notebook. That counts as a full journaling session.`,
    caption: `You never need two pages of poetic prose to journal. Save these 3 half-sentences for tonight.\n\n#OnePageOneProblem #JournalingForBeginners #OYT`,
    shotList: `Blush & Lavender zine collage carousel slides.`,
    notes: 'Beginner-friendly entry prompt.',
  },
  '2026-12-04': {
    title: 'My Real Life: A realistic Friday desk reset (no aesthetic perfection)',
    series: 'My Real Life',
    status: 'Done',
    onScreenHook: '5-minute Friday reset before shutting the laptop.',
    spokenHook: 'Before closing my laptop for the weekend, I spend five minutes moving unfinished tasks without guilt.',
    transcript: `Before closing my laptop for the weekend, I spend five minutes moving unfinished tasks without guilt.

Three things that actually got done go on a tiny wins line. Anything unfinished moves cleanly into next week's undated box—not carried around in my head all Saturday.`,
    caption: `Five minutes on Friday afternoon saves two hours of Sunday scaries.\n\n#MyRealLife #FridayReset #GentleProductivity`,
    shotList: `Overhead desk close-up ticking 3 items and closing notebook.`,
    notes: 'Relatable working-week wrap-up.',
  },
  '2026-12-05': {
    title: 'Make It Yours: 3 ways to organize your week by energy instead of strict hours',
    series: 'Make It Yours',
    status: 'Done',
    onScreenHook: 'Stop scheduling every 30-minute block if your energy changes daily.',
    transcript: `Hourly time-blocking looks neat until one meeting runs late and the entire page collapses.

Try sorting your tasks into three simple buckets instead: High-Focus (1 item), Medium Energy (2 items), and Low-Energy Errands (as many tiny wins as you want).`,
    caption: `Plan around real human energy, not a robot's timetable.\n\n#MakeItYours #EnergyPlanning #OYT`,
    shotList: `Drawing 3 soft pastel boxes with Sky Blue, Lavender, and Mint highlighters.`,
    notes: 'Great practical planning tip.',
  },
  '2026-12-06': {
    title: 'Save-This Map: The Zero-Guilt Sunday Reset Cheat Sheet (10 minutes flat)',
    series: 'Save-This Map',
    status: 'Ready to Film',
    onScreenHook: 'Save this 10-minute Sunday Reset map for a calmer Monday.',
    transcript: `Slide 1 (Cover): Save-This Map: The 10-Minute Zero-Guilt Sunday Reset.\nSlide 2: Minute 1–3 · Brain Dump everything floating in your head.\nSlide 3: Minute 4–6 · Pick ONLY 3 anchor priorities for the week.\nSlide 4: Minute 7–8 · Check calendar commitments & energy dips.\nSlide 5: Minute 9–10 · Pick 1 tiny rest ritual for mid-week.\nSlide 6: Bookmark this map for every Sunday evening.`,
    caption: `Sunday 11 AM Save-This Map: a realistic 10-minute Sunday reset that never feels like a second job.\n\nSave for tonight!\n\n#SaveThisMap #SundayReset #OnYourTerms`,
    shotList: `Butter Yellow (#F2E59C) & Sky Blue (#B5D6EE) editorial flowchart slides.`,
    notes: 'Today’s flagship Sunday 11 AM Save-This Map.',
  },
  '2026-12-07': {
    title: 'Building OYT Ep. 01: The Excel tracker I polished for 3 years and never used',
    series: 'Building OYT',
    status: 'Ready to Film',
    onScreenHook: 'I spent 3 years perfecting an Excel habit tracker.\nI actually used it for 11 days.',
    spokenHook: 'In 2023 I built the prettiest Excel tracker of my life—formulas, colours, everything—and then I never used it.',
    transcript: `In 2023 I built the prettiest Excel tracker of my life—formulas, colours, everything—and then I completely ignored it.

Because the second I missed a Tuesday, the whole sheet felt ruined. I spent more time fixing conditional formatting than living my actual week.

In 2027 I am finally building the journal and tracker I would actually use: On Your Terms (OYT). Customisable planners, journals, trackers and themes that fit real weeks—including low-energy days and mid-week resets.

No streaks to break. No paying for 80 pages you never touch.

Tell me in the comments: which planner page do you always abandon by February? [Insert poll count] of you are already voting on layouts with me.`,
    caption: `Three years of polishing spreadsheets instead of actually using them. Welcome to Building OYT, Episode 01.\n\nWhich planner page do you always leave blank?\n\n#OnYourTerms #OYTJournal #BuildInPublic #ZeroGuiltPlanning`,
    shotList: `0:00–0:04: Screen recording of 2023 Excel tracker -> 0:04–0:15: Desk A-roll -> 0:15–0:26: Undated prototype flip-through -> 0:26–0:35: Audience prompt.`,
    notes: 'Dec Lead-up anchor story. Zero selling.',
    extraFields: [{ label: 'Paired OYT Page', value: 'Modular Core Journal & Weekly Reset' }],
  },
  '2026-12-08': {
    title: 'Why rigid planners make you quit by January 14 (and how to restart anytime)',
    series: 'Restart Anytime',
    status: 'In Progress',
    onScreenHook: 'You did not fail your planner.\nYour planner failed your real week.',
    spokenHook: 'Slide 1 hook: A missed Tuesday is not a broken identity.',
    transcript: `Slide 1 (Cover): You did not fail your planner. Your planner failed your real week.\nSlide 2 (The Trap): Most dated planners assume every week has identical energy and zero surprises.\nSlide 3 (The Guilt Spiral): Miss 3 days -> flip past blank dated pages -> abandon the notebook by Jan 14.\nSlide 4 (The OYT Shift): Undated layouts mean a quiet week leaves zero blank guilt behind.\nSlide 5 (The 2-Minute Reset): Pick up on any random Thursday with 3 priorities and 1 gentle check-in.\nSlide 6 (Save-This Prompt): Screenshot this slide for your next messy week.`,
    caption: `If your shelf has three half-used January planners, this is for you. Swipe for the 2-minute mid-week reset.\n\n#RestartAnytime #ZeroGuilt #OYT`,
    shotList: `Monochrome halftone cutouts layered over Blush (#EEC7C9), Lavender (#D3C6DF), and Mint (#C7D5B5) slides.`,
    notes: 'Tue 12:30 PM Carousel.',
  },
  '2026-12-09': {
    title: 'Building OYT Ep. 02: Why I hate paying ₹1,500 for fixed interiors I barely use',
    series: 'Building OYT',
    status: 'Scripted',
    onScreenHook: 'Pretty cover. 200 pages.\nAnd I only actually use 40 of them.',
    spokenHook: 'Every aesthetic planner I bought looked great on my desk, until I realized half the pages were things I never track.',
    transcript: `Every aesthetic planner I bought looked great on my desk—until I realized half the pages were things I never actually track.

So with OYT, we're flipping the order: interior-first customization. You pick the sections you genuinely use—work, study, skincare, finance, reading, or rest—and skip everything else.

Comment the 3 sections you'd put in your dream journal right now.`,
    caption: `A journal should fit your life—not a life you have to fit into a journal. What are your non-negotiable 3 pages?\n\n#BuildingOYT #CustomJournal`,
    shotList: `Flipping unused fixed pages -> sorting OYT modular section cards on desk.`,
    notes: 'Wed 12:30 PM Reel.',
  },
  '2026-12-10': {
    title: 'One Page, One Problem: Brain-dumping when your head feels too loud at 11 PM',
    series: 'One Page, One Problem',
    status: 'Scripted',
    onScreenHook: 'Your brain at 11 PM is not a to-do list.\nGive it one messy page.',
    transcript: `Slide 1: One Page, One Problem: Overthinking at 11 PM.\nSlide 2: Trying to sleep while rehearsing tomorrow's errands.\nSlide 3: Split one page into 3 boxes: "Out of my head", "Can wait till tomorrow", and "1 tiny next step".\nSlide 4: Your brain rests once thoughts are safely parked on paper.\nSlide 5: Zero neat handwriting required.`,
    caption: `Save this 3-box page layout for the nights your brain refuses to log off.\n\n#OnePageOneProblem #WorryJournal #OYT`,
    shotList: `Lavender (#D3C6DF) evening palette with hand-drawn 3-box diagram.`,
    notes: 'Thu 12:30 PM Carousel.',
  },
  '2026-12-11': {
    title: 'My Real Life: Setting up my 2027 Ideal Me & Vision Board (zero 5 AM hustle)',
    series: 'My Real Life',
    platform: 'YouTube Shorts',
    status: 'Scripted',
    onScreenHook: 'Setting up my 2027 journal with ZERO 5 AM routines.',
    spokenHook: 'Before my 90-day challenge starts on January 1st, here are the exact four pages going into my own 2027 setup.',
    transcript: `Before my 90-day challenge starts on January 1st, here are the exact four pages going into my own 2027 setup.

1) Ideal Me page—how an ordinary Tuesday should feel.
2) Quarterly Vision Board instead of one overwhelming year.
3) Just [insert 3 real habits] instead of twelve checkboxes I'll dread.
4) Undated Weekly Reset page for messy weeks.

Who's setting up their 2027 pages with me?`,
    caption: `No miracle-morning pressure—just four grounded pages I'm excited to open on Jan 1.\n\n#MyRealLife #2027Setup #90DaysOnMyTerms`,
    shotList: `Overhead tripod shots writing "Ideal Me" and pasting 4 quarterly vision cutouts.`,
    notes: 'Cross-post to Instagram Reels & YouTube Shorts.',
  },
  '2026-12-12': {
    title: 'Building OYT Ep. 03: 100 GSM vs 120 GSM paper & pen bleed-through test',
    series: 'Building OYT',
    status: 'Idea',
    onScreenHook: 'Does your favourite highlighter bleed through?\nTesting 80 vs 100 vs 120 GSM.',
    transcript: `A journal can have the cutest cover in the world, but if your gel pen ghosts through the back, you'll stop opening it.

Today I'm testing 80, 100, and 120 GSM paper samples with everyday gel pens, fineliners, and pastel highlighters. Flipping the page right now—vote in my Stories today on 100 vs 120 GSM!`,
    caption: `Paper quality as proof, not hype. Building OYT Ep. 03: real pen & highlighter bleed-through test!\n\n#BuildingOYT #PaperTest #120GSM`,
    shotList: `Daylight close-up pen swatch lines -> uncut page flip test.`,
    notes: 'Paired directly with Dec 12 Story Poll.',
  },
  '2026-12-13': {
    title: 'Save-This Map: Which journal or tracker actually fits your life right now?',
    series: 'Save-This Map',
    status: 'Idea',
    onScreenHook: 'Save this map before buying a 2027 planner.',
    transcript: `Slide 1: Pick Your 2027 System by Real Need.\nSlide 2: Overwhelmed -> Undated Weekly Reset + Top 3.\nSlide 3: Habits -> 3-Habit Tracker + Water & Sleep.\nSlide 4: Mental Clutter -> Worry Brain Dump + 3-Line Reflection.\nSlide 5: Money & Study -> Spend Log + Assignment Tracker.\nSlide 6: Full visual cheat-sheet to bookmark.`,
    caption: `Sunday 11 AM Save-This Map: pick only the pages you'll actually open in 2027.\n\n#SaveThisMap #PlannerGuide #OYT`,
    shotList: `Butter Yellow & Sky Blue cheat-sheet grid.`,
    notes: 'Sunday 11 AM Map.',
  },
  '2026-12-23': {
    title: '90 Days, On My Terms: Announcing the Jan 1 – Mar 31 daily 9 PM check-in',
    series: '90 Days, On My Terms',
    status: 'Idea',
    onScreenHook: 'Starting Jan 1 at 9 PM: 90 Days, On My Terms.',
    spokenHook: 'Not 75 Hard. Not a punishment challenge. Just 90 real days of showing up on our own terms.',
    transcript: `Starting January 1st at 9 PM, I'm posting one short check-in every night for 90 days—using my real OYT habit tracker.

Pick 3 realistic habits, allow low-energy versions on tough days, and if you miss a day, you do NOT restart at Day 1. Comment "IN" to join me!`,
    caption: `The zero-guilt alternative to extreme January challenges. Every night at 9 PM from Jan 1 to Mar 31—comment "IN" for Day 1!\n\n#90DaysOnMyTerms #ZeroGuiltChallenge`,
    shotList: `Warm direct-to-camera invite + fresh 90-day spread close-up.`,
    notes: 'Official 90-Day Challenge announcement.',
  },
  '2026-12-27': {
    title: 'Save-This Map: Your 90-Day Habit Starter Kit (3 habits + low-energy backups)',
    series: 'Save-This Map',
    status: 'Idea',
    onScreenHook: 'Build your 90-Day habit list in 3 minutes (with low-energy backups).',
    transcript: `Slide 1: 90 Days, On My Terms Starter Kit.\nSlide 2: Pick max 3 daily anchors.\nSlide 3: Write a Low-Energy Minimum for each.\nSlide 4: Missed days never reset your counter.\nSlide 5: Copy this tracker grid before Jan 1.`,
    caption: `Save this starter map before Jan 1! Write your 3 habits + low-energy backups so you're ready for Day 1 at 9 PM.\n\n#90DaysOnMyTerms #SaveThisMap`,
    shotList: `Mint Cream & Butter Yellow table pairing Full Habit vs Low-Energy Backup.`,
    notes: 'Final Sunday prep before Jan 1.',
  },
};

const STORY_PROMPTS = [
  {
    happening: 'Desk check-in: sketching modular page layouts over morning chai/coffee.',
    detail: 'Close-up of today’s pen swatch and spacing test on 120 GSM ivory paper.',
    sticker: 'Poll: "Dated pages" vs "Undated flexible pages"',
  },
  {
    happening: 'Filming today’s 12:30 PM post—showing the real messy tripod setup.',
    detail: 'Macro shot of the journal spread featured in today’s feed post.',
    sticker: 'Question Box: "What one tracker page do you wish existed?"',
  },
  {
    happening: 'Behind-the-scenes packaging & pastel colour swatch review.',
    detail: 'Comparing Blush Pink, Lavender, Sky Blue, Mint, and Butter Yellow print proofs.',
    sticker: 'Poll: "Soft pastel covers" vs "Indian textile prints"',
  },
  {
    happening: 'Mid-week honest energy check-in—showing my real half-filled weekly page.',
    detail: 'Close-up of my "Moved to Next Week (Zero Guilt)" box.',
    sticker: 'Slider: "How is your energy level today?"',
  },
  {
    happening: 'Testing everyday stationery: gel pens, fineliners, and pastel highlighters.',
    detail: 'Back-of-the-page ghosting check in natural window light.',
    sticker: 'Poll: "120 GSM thick paper" vs "100 GSM lighter notebook"',
  },
  {
    happening: 'Evening routine wind-down: 2-minute skincare, water & sleep log.',
    detail: 'Soft lamp-lit close-up of today’s habit tracker row.',
    sticker: 'Question Box: "One small win from your day today?"',
  },
  {
    happening: 'Sunday reset prep: laying out next week’s 3 real priorities.',
    detail: 'Overhead shot of the clean blank spread ready for Monday.',
    sticker: 'Poll: "Doing a Sunday reset tonight?" -> Yes / Monday morning!',
  },
];

const REEL_TOPICS_BY_QUARTER: Record<string, Array<{ title: string; series: string; hook: string; body: string }>> = {
  DEC: [
    {
      title: 'Make It Yours: How to customize a weekly spread in 4 minutes (no art skills)',
      series: 'Make It Yours',
      hook: 'You do not need calligraphy to love opening your planner.',
      body: 'One black pen, one pastel highlighter, and four calm boxes: Top 3, Flexible Tasks, Energy Check-In, and Moved to Next Week (Zero Guilt).',
    },
    {
      title: 'Building OYT Ep. 04: Turning your Story poll votes into our first cover sketches',
      series: 'Building OYT',
      hook: '[Insert %] of you voted for this paper & theme combo.',
      body: 'Walking through the exact poll split from Stories and showing Option A vs Option B printed right on my desk.',
    },
    {
      title: 'My Real Life: Combining skincare, haircare & sleep tracking into one calm page',
      series: 'My Real Life',
      hook: 'Why I stopped juggling 4 separate tracker pads on my nightstand.',
      body: 'Putting skincare, hair wash days, hydration, and sleep into one unified binder section right behind my weekly reset.',
    },
    {
      title: 'One Page, One Problem: 3 honest prompts to close 2026 without hustle guilt',
      series: 'One Page, One Problem',
      hook: 'Skip the 10-page year-end audit. Try 3 honest questions instead.',
      body: 'What quietly gave me energy? What drained me? What one gentle rhythm am I carrying into January?',
    },
    {
      title: 'Building OYT Ep. 05: Testing binding styles—spiral vs lay-flat vs modular rings',
      series: 'Building OYT',
      hook: 'Which binding actually survives daily writing on both sides of the page?',
      body: 'Live wrist-comfort test comparing lay-flat stitch, wire-o spiral, and reorderable ring binders.',
    },
    {
      title: 'My Real Life: Packing my 2027 desk & final page check before Day 1',
      series: 'My Real Life',
      hook: 'No midnight perfection pressure. Just ready for Day 1.',
      body: 'Clipping in my 3 real habits and undated weekly reset spread ahead of Jan 1 at 9 PM.',
    },
    {
      title: 'Restart Anytime: What to do when December gets chaotic and you skip 5 days',
      series: 'Restart Anytime',
      hook: 'Skipped 5 days of journaling? Open the next blank page—zero catch-up needed.',
      body: 'Showing my own real 4-day gap this week and restarting cleanly in 30 seconds.',
    },
    {
      title: 'Building OYT Ep. 06: Sneak peek at our Indian Textile & Minimalist theme boards',
      series: 'Building OYT',
      hook: 'Block print, Bandhani & clean pastel grids—vote on our launch themes.',
      body: 'Flipping through mood boards combining Indian textile heritage with calm everyday stationery.',
    },
  ],
  Q1: [
    {
      title: 'Building OYT: Locking Product #1 interior presets from your community votes',
      series: 'Building OYT',
      hook: 'You picked the top 5 interior modules—here is how they fit together.',
      body: 'Walking through our Work + Wellness + Study + Finance + Reflection modular starter mixes before sending files to print.',
    },
    {
      title: 'My Real Life: Honest week-in-the-life routine using my own prototype pages',
      series: 'My Real Life',
      hook: 'Real weeks are uneven—here is how my prototype held up this week.',
      body: 'Showing busy workdays, a low-energy Wednesday, and the Sunday reset spread in real lighting.',
    },
    {
      title: 'One Page, One Problem: Fixing scattered expenses with a 60-second weekly spend log',
      series: 'One Page, One Problem',
      hook: 'Hate complicated budget apps? Try one calm spending check-in page.',
      body: 'Tracking fixed bills, everyday spends, and one mindful pause note—no financial guilt.',
    },
    {
      title: 'Building OYT: Unboxing physical print sample #1 & calling for 10 honest testers',
      series: 'Building OYT',
      hook: 'Our first physical OYT sample just landed on my desk.',
      body: 'Live unboxing checking 120 GSM opacity, spine lay-flat, and inviting community testers to use it for 3 weeks.',
    },
    {
      title: 'Make It Yours: How students & working pros build totally different OYT interiors',
      series: 'Make It Yours',
      hook: 'Same cover size. Two completely different daily layouts inside.',
      body: 'Comparing a student exam/reading mix side-by-side with a working professional wellness/priority mix.',
    },
    {
      title: 'Restart Anytime: The 3-minute reset when mid-month burnout hits',
      series: 'Restart Anytime',
      hook: 'Feeling behind mid-month? Shrink the week down to 3 calm anchors.',
      body: 'Dropping non-essential tasks cleanly and picking one grounding habit to rebuild momentum gently.',
    },
  ],
  Q2: [
    {
      title: 'Building OYT: Designing the interior-first journal customizer website in public',
      series: 'Building OYT',
      hook: 'Watch me design a website where you choose every page inside your journal.',
      body: 'Screen recording early wireframes for guided presets, section pickers, and live page previews (no selling yet).',
    },
    {
      title: 'Building OYT: Real tester feedback—3 layout fixes we made before final print',
      series: 'Building OYT',
      hook: '3 things our early testers asked us to fix in Prototype #1.',
      body: 'Sharing honest critiques on margin width, writing space, and tracker clarity—and the improved v2 spreads.',
    },
    {
      title: 'Make It Yours: Print vs Digital PDF—choosing the format that fits your bag & budget',
      series: 'Make It Yours',
      hook: '120 GSM physical pages vs instant tablet PDF: how to pick yours.',
      body: 'Comparing tactile writing comfort with instant printable/digital flexibility across OYT tiers.',
    },
    {
      title: 'My Real Life: Maintaining habits after the 90-day challenge ended (zero guilt)',
      series: 'My Real Life',
      hook: 'What actually stuck after 90 days—and what I intentionally dropped.',
      body: 'Honest post-challenge rhythm update showing how my pages adapted for a new quarter.',
    },
    {
      title: 'One Page, One Problem: Planning messy summer/monsoon weeks with low energy',
      series: 'One Page, One Problem',
      hook: 'Low energy week? Switch to the 1-Priority + Rest layout.',
      body: 'Showing a gentle undated spread that keeps life moving without hustle pressure.',
    },
  ],
  Q3: [
    {
      title: 'Building OYT: Full website walkthrough—build your custom journal in 60 seconds',
      series: 'Building OYT',
      hook: 'The OYT customizer is open for early access. Watch how it works.',
      body: 'Step-by-step screen demo picking a guided preset, swapping trackers, and choosing an expressive visual theme. Soft CTA in bio.',
    },
    {
      title: 'My Real Life: Real tester stories—how 3 people actually used their OYT journals',
      series: 'My Real Life',
      hook: 'Real spreads from real desks (messy handwriting included).',
      body: 'Sharing honest 4-week feedback and filled pages from our community testers across work, study, and self-care.',
    },
    {
      title: 'Make It Yours: Live pen, highlighter & sticker test on the final production paper',
      series: 'Make It Yours',
      hook: 'Proof on final production 120 GSM stock before you ever order.',
      body: 'Uncut swatch flip test showing zero bleed-through on our finished print batch.',
    },
    {
      title: 'One Page, One Problem: Switching sections mid-year without buying a whole new book',
      series: 'One Page, One Problem',
      hook: 'Your priorities changed in August—your planner should change too.',
      body: 'How-to demo adding a Reading or Finance pack right when you need it.',
    },
  ],
  Q4: [
    {
      title: 'Festive Launch: Navratri & Diwali Indian Textile Editions + Gifting Bundles',
      series: 'Building OYT',
      hook: 'A festive gift they will actually use past January.',
      body: 'Revealing Block Print, Bandhani, and Ajrakh festive covers in pastel keepsake sleeves with bundle offers. Shop link in bio.',
    },
    {
      title: '2028 Dated & Undated Planners: Customize your 2028 journal on your terms',
      series: 'Make It Yours',
      hook: 'Before you buy another fixed 2028 planner, build one that fits your real week.',
      body: 'Full tour of our 2028 custom editions, guided starter packs, and shipping cutoff dates.',
    },
    {
      title: 'My Real Life: Customer unboxing reactions & honest 2027 community reviews',
      series: 'My Real Life',
      hook: 'Seeing OYT journals on your real desks is surreal.',
      body: 'Spotlighting real buyer spreads, favourite tracker combos, and honest reviews from launch month.',
    },
    {
      title: 'Restart Anytime: Staying grounded through festive & year-end calendar chaos',
      series: 'Restart Anytime',
      hook: 'October–December gets loud. Keep just one calm reset page open.',
      body: 'Using the Festive Budget + Energy Check-In spread to enjoy the season without burnout.',
    },
  ],
};

const CAROUSEL_TOPICS_BY_QUARTER: Record<string, Array<{ title: string; series: string; hook: string; body: string }>> = {
  DEC: [
    {
      title: 'Make It Yours: 5 undated tracker ideas that do not feel like homework',
      series: 'Make It Yours',
      hook: '5 trackers that feel like a thoughtful friend checking in, not a boss.',
      body: 'Slide 1–6: Energy Bar, Kind-to-Myself log, Comfort Reading list, Quiet Spend check-in, and Low-Energy Minimums.',
    },
    {
      title: 'Restart Anytime: How to handle a week where literally nothing went to plan',
      series: 'Restart Anytime',
      hook: 'When Tuesday derails your entire week—a 4-step gentle reset.',
      body: 'Slide 1–5: Pause guilt, shrink to 1 anchor task, keep 1 grounding habit, flip to a fresh undated spread.',
    },
    {
      title: 'One Page, One Problem: Replacing 5 loose tracker pads with one calm daily system',
      series: 'One Page, One Problem',
      hook: 'Stop losing your skincare pad, budget sheet, and work list in 5 different places.',
      body: 'Slide 1–5: How interior-first customization combines routine, wellness, and work cleanly.',
    },
    {
      title: 'Building OYT: Behind the scenes of our pastel zine visual world & paper tests',
      series: 'Building OYT',
      hook: 'Why OYT looks like a calm zine instead of a corporate notebook.',
      body: 'Slide 1–5: Showing our Blush, Lavender, Sky Blue, Mint, and Butter Yellow palette + 120 GSM proof.',
    },
  ],
  Q1: [
    {
      title: 'Restart Anytime: Missed 3 days of your January routine? Come back in 60 seconds',
      series: 'Restart Anytime',
      hook: 'Never backfill missed dates just to feel caught up.',
      body: 'Slide 1–5: Open a clean undated sheet, write today’s date, and pick one calm next step.',
    },
    {
      title: 'One Page, One Problem: Choosing 3 realistic habits instead of a 12-item burnout list',
      series: 'One Page, One Problem',
      hook: 'Why fewer checkboxes create way more consistency.',
      body: 'Slide 1–5: Pairing every daily anchor with a 2-minute Low-Energy Minimum.',
    },
    {
      title: 'Make It Yours: 4 ways to set up your Reading, Study, or Wellness section',
      series: 'Make It Yours',
      hook: 'Steal these 4 clean, beginner-friendly spread layouts.',
      body: 'Slide 1–6: Worked examples with short instructions so you know exactly how to start.',
    },
    {
      title: 'Building OYT: Community poll results shaping Product #1 margins, fonts & themes',
      series: 'Building OYT',
      hook: 'Every design tweak you voted on—side by side.',
      body: 'Slide 1–5: Transparent before/after layouts built directly from audience feedback.',
    },
  ],
  Q2: [
    {
      title: 'Building OYT: How our interior-first customizer keeps choice simple (guided presets)',
      series: 'Building OYT',
      hook: 'Customizing a journal should feel fun, not overwhelming.',
      body: 'Slide 1–5: Showing our 4 starter presets you can tweak in two clicks.',
    },
    {
      title: 'Make It Yours: Print vs PDF—exact side-by-side comparison guide',
      series: 'Make It Yours',
      hook: 'Save this breakdown before choosing paper or digital.',
      body: 'Slide 1–5: Paper weight, portability, iPad note-taking, and price ladder overview.',
    },
    {
      title: 'One Page, One Problem: Mid-year reflection without regretting Q1',
      series: 'One Page, One Problem',
      hook: 'Adjusting your goals in Q2 is wisdom, not quitting.',
      body: 'Slide 1–5: Three prompts to keep, tweak, or drop goals calmly.',
    },
  ],
  Q3: [
    {
      title: 'My Real Life: 3 real testers, 3 totally different custom OYT interiors',
      series: 'My Real Life',
      hook: 'No two lives look alike—neither should two journals.',
      body: 'Slide 1–5: Student, Working Pro, and Wellness tester spreads photographed in natural daylight.',
    },
    {
      title: 'Make It Yours: Step-by-step how to customize your OYT order on the new site',
      series: 'Make It Yours',
      hook: '4 simple steps from need -> pages -> theme -> checkout.',
      body: 'Slide 1–6: Clean website walkthrough with soft early-access CTA.',
    },
    {
      title: 'Restart Anytime: Refreshing your routine for the final stretch of 2027',
      series: 'Restart Anytime',
      hook: 'September is the quiet second New Year.',
      body: 'Slide 1–5: Simple undated refresh checklist to reset gently.',
    },
  ],
  Q4: [
    {
      title: 'Festive Gifting Guide: Matching an OYT edition to every friend on your list',
      series: 'Make It Yours',
      hook: 'Thoughtful Diwali & holiday gifts for readers, students, and busy friends.',
      body: 'Slide 1–6: Gifting tiers from PDF starter bundles to premium Indian Textile custom editions.',
    },
    {
      title: 'Building OYT: 12 months of real customer reviews & pen tests in one carousel',
      series: 'Building OYT',
      hook: 'What buyers actually said after writing in OYT for 60 days.',
      body: 'Slide 1–6: Honest quotes, highlighter tests, and favourite interior combinations.',
    },
    {
      title: 'One Page, One Problem: Closing 2027 & choosing your 2028 pages calmly',
      series: 'One Page, One Problem',
      hook: 'Leave 2027 with clarity instead of a frantic resolution list.',
      body: 'Slide 1–5: Year-end reflection prompts + 2028 edition ordering deadline.',
    },
  ],
};

const SUNDAY_MAPS = [
  {
    title: 'Save-This Map: The 10-Minute Zero-Guilt Sunday Reset Cheat Sheet',
    hook: 'Bookmark this 4-step Sunday reset for a calmer Monday.',
    body: 'Brain dump -> Top 3 priorities -> Energy check -> One mid-week rest anchor.',
  },
  {
    title: 'Save-This Map: Complete OYT Page Library—Planners, Journals & Trackers at a Glance',
    hook: 'Every modular page type mapped by the exact problem it solves.',
    body: 'Visual directory covering Yearly, Weekly, Wellness, Finance, Study, Reading, Gratitude, Worry, and Habit pages.',
  },
  {
    title: 'Save-This Map: Low-Energy Habit Swaps for Exhausting Weeks',
    hook: 'Keep your rhythm alive on 20% battery days.',
    body: '2-column cheat sheet pairing Full Habits with gentle 2–5 minute Low-Energy Backups.',
  },
  {
    title: 'Save-This Map: Monthly Reflection & Money Check-In One-Pager',
    hook: 'Close every month in 15 minutes with zero spreadsheet stress.',
    body: '5 prompts for wins, drains, spending patterns, and next month’s single focus.',
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getQuarterInfo(year: number, monthIndex: number): {
  key: 'DEC' | 'Q1' | 'Q2' | 'Q3' | 'Q4';
  goal: string;
  sheetFallback: string;
} {
  if (year === 2026 && monthIndex === 11) {
    return {
      key: 'DEC',
      goal: 'Dec 2026 Lead-up · Zero Selling',
      sheetFallback: 'Week Schedule',
    };
  }
  if (monthIndex <= 2) {
    return {
      key: 'Q1',
      goal: 'Q1 2027 · Build With You & 90-Day Challenge (No Selling)',
      sheetFallback: 'Week Schedule',
    };
  }
  if (monthIndex <= 5) {
    return {
      key: 'Q2',
      goal: 'Q2 2027 · Website & Product #1 Build (No Selling)',
      sheetFallback: 'Year Plan Apr–Dec',
    };
  }
  if (monthIndex <= 8) {
    return {
      key: 'Q3',
      goal: 'Q3 2027 · Soft Launch, Demos & Tester Stories',
      sheetFallback: 'Year Plan Apr–Dec',
    };
  }
  return {
    key: 'Q4',
    goal: 'Q4 2027 · Full Launch, Festive Gifting & 2028 Editions',
    sheetFallback: 'Year Plan Apr–Dec',
  };
}

function getIdealMePhase(challengeDay: number): string {
  if (challengeDay <= 30) return 'Phase 1 · Foundation & Gentle Start (Days 1–30)';
  if (challengeDay <= 60) return 'Phase 2 · Real-Life Rhythm & Tweaks (Days 31–60)';
  return 'Phase 3 · Confidence & Finishing Strong (Days 61–90)';
}

/**
 * Generates the complete gap-free OYT Content Calendar from Dec 7, 2026 through Dec 31, 2027:
 * - Every day Dec 7–31, 2026 (25 days): 2 posts/day (Main Feed Reel/Carousel/Save-This Map + Daily 3-frame Stories)
 * - Every day Jan 1–Mar 31, 2027 (90 days): 3 posts/day (Main Feed + Daily Stories + Daily 9 PM 90-Day Challenge Reel Day 1–90)
 * - Every day Apr 1–Dec 31, 2027 (275 days): 2 posts/day (Main Feed Reel/Carousel/Save-This Map + Daily 3-frame Stories)
 */
export function generateFullOytCalendar(): ContentItem[] {
  const items: ContentItem[] = [];
  const start = new Date(Date.UTC(2026, 11, 7)); // Dec 7, 2026
  const end = new Date(Date.UTC(2027, 11, 31)); // Dec 31, 2027

  let dayCursor = new Date(start.getTime());
  let dayIndex = 0;
  let challengeDay = 0;
  let rowCounter = 2;

  const quarterCounters = {
    DEC: { reel: 0, carousel: 0, sun: 0 },
    Q1: { reel: 0, carousel: 0, sun: 0 },
    Q2: { reel: 0, carousel: 0, sun: 0 },
    Q3: { reel: 0, carousel: 0, sun: 0 },
    Q4: { reel: 0, carousel: 0, sun: 0 },
  };

  while (dayCursor <= end) {
    const year = dayCursor.getUTCFullYear();
    const month = dayCursor.getUTCMonth();
    const day = dayCursor.getUTCDate();
    const dow = dayCursor.getUTCDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
    const isoDate = `${year}-${pad2(month + 1)}-${pad2(day)}`;
    const qInfo = getQuarterInfo(year, month);
    const isPastDate = isoDate < '2026-12-06';

    // -----------------------------------------------------------------------
    // POST 1: Primary Feed Post (Mon/Wed/Fri/Sat Reel, Tue/Thu Carousel, Sun Save-This Map)
    // -----------------------------------------------------------------------
    const isSunday = dow === 0;
    const isCarouselDay = dow === 2 || dow === 4;
    const post1Time = isSunday ? '11:00 AM' : '12:30 PM';
    const post1Type = isSunday ? 'Save-This Map' : isCarouselDay ? 'Carousel' : 'Reel';
    const post1Sheet =
      qInfo.key === 'DEC' || qInfo.key === 'Q1'
        ? isCarouselDay || isSunday
          ? 'Carousels'
          : 'Reels'
        : 'Year Plan Apr–Dec';

    const decOverride = DEC_LEADUP_TOPICS[isoDate];
    const mainId =
      isoDate === '2026-12-07' ? 'oyt-dec-01' : `oyt-${isoDate}-main`;

    if (decOverride) {
      const status = decOverride.status ?? (isPastDate ? 'Done' : 'Idea');
      const platform =
        decOverride.platform ??
        (post1Type === 'Reel' ? 'Instagram Reels' : 'Instagram');
      items.push({
        id: mainId,
        date: isoDate,
        rawDate: isoDate,
        time: post1Time,
        title: decOverride.title,
        platform,
        contentType: post1Type,
        status,
        series: decOverride.series,
        onScreenHook: decOverride.onScreenHook,
        spokenHook: decOverride.spokenHook,
        transcript: decOverride.transcript,
        caption: decOverride.caption,
        shotList: decOverride.shotList,
        links: '',
        notes: decOverride.notes,
        sheetName: post1Sheet,
        rowNumber: rowCounter++,
        rawFields: [
          { label: 'Date', value: isoDate },
          { label: 'Time', value: post1Time },
          { label: 'Series', value: decOverride.series },
          { label: 'Title', value: decOverride.title },
          { label: 'Platform', value: platform },
          { label: 'Content Type', value: post1Type },
          { label: 'Status', value: status },
          { label: 'Quarter Goal', value: qInfo.goal },
          ...(decOverride.extraFields ?? []),
        ],
        checklist: createDefaultChecklist(mainId, status === 'Done'),
      });
    } else if (isSunday) {
      const mapIdx = quarterCounters[qInfo.key].sun++;
      const mapTpl = SUNDAY_MAPS[mapIdx % SUNDAY_MAPS.length];
      const weekNum = Math.floor(dayIndex / 7) + 1;
      const status = isPastDate ? 'Done' : qInfo.key === 'DEC' ? 'Idea' : 'Planned';
      const title = `${mapTpl.title} (Wk ${weekNum})`;

      items.push({
        id: mainId,
        date: isoDate,
        rawDate: isoDate,
        time: post1Time,
        title,
        platform: 'Instagram',
        contentType: 'Save-This Map',
        status,
        series: 'Save-This Map',
        onScreenHook: mapTpl.hook,
        transcript: `Slide 1 (Cover): ${mapTpl.title}\n\nCheat-Sheet Breakdown:\n${mapTpl.body}\n\nFinal Slide: Save & bookmark this map to come back to anytime on your terms.`,
        caption: `Sunday 11 AM Save-This Map ✨ ${mapTpl.hook}\n\nBookmark this for the next week you need a calm reference.\n\n#SaveThisMap #OnYourTerms #OYT`,
        shotList: `Butter Yellow (#F2E59C) & Sky Blue (#B5D6EE) editorial cheat-sheet slides with crisp serif headings.`,
        links: '',
        notes: `${qInfo.goal}. Fill in any [bracketed] real examples before exporting slides.`,
        sheetName: post1Sheet,
        rowNumber: rowCounter++,
        rawFields: [
          { label: 'Date', value: isoDate },
          { label: 'Time', value: post1Time },
          { label: 'Series', value: 'Save-This Map' },
          { label: 'Title', value: title },
          { label: 'Platform', value: 'Instagram' },
          { label: 'Content Type', value: 'Save-This Map' },
          { label: 'Status', value: status },
          { label: 'Quarter Goal', value: qInfo.goal },
        ],
        checklist: createDefaultChecklist(mainId, status === 'Done'),
      });
    } else if (isCarouselDay) {
      const pool = CAROUSEL_TOPICS_BY_QUARTER[qInfo.key];
      const idx = quarterCounters[qInfo.key].carousel++;
      const tpl = pool[idx % pool.length];
      const edition = Math.floor(idx / pool.length) + 1;
      const title = edition > 1 ? `${tpl.title} · Part ${edition}` : tpl.title;
      const status = isPastDate ? 'Done' : qInfo.key === 'DEC' ? 'Idea' : 'Planned';

      items.push({
        id: mainId,
        date: isoDate,
        rawDate: isoDate,
        time: post1Time,
        title,
        platform: 'Instagram',
        contentType: 'Carousel',
        status,
        series: tpl.series,
        onScreenHook: tpl.hook,
        transcript: `Slide 1 (BIG Text): ${tpl.hook}\n\nSlide-by-Slide Outline:\n${tpl.body}\n\nFinal Slide: Save this post or share it with a friend who needs zero-guilt planning.`,
        caption: `${tpl.hook}\n\nSwipe through for the full breakdown—built to fit real weeks, not staged perfection.\n\n#${tpl.series.replace(/[^a-zA-Z0-9]/g, '')} #OnYourTerms #OYT`,
        shotList: `Monochrome halftone cutouts over OYT Lavender (#D3C6DF) & Blush (#EEC7C9) solid pastel frames.`,
        links: '',
        notes: `${qInfo.goal}. Update [brackets] with your real week details.`,
        sheetName: post1Sheet,
        rowNumber: rowCounter++,
        rawFields: [
          { label: 'Date', value: isoDate },
          { label: 'Time', value: post1Time },
          { label: 'Series', value: tpl.series },
          { label: 'Title', value: title },
          { label: 'Platform', value: 'Instagram' },
          { label: 'Content Type', value: 'Carousel' },
          { label: 'Status', value: status },
          { label: 'Quarter Goal', value: qInfo.goal },
        ],
        checklist: createDefaultChecklist(mainId, status === 'Done'),
      });
    } else {
      const pool = REEL_TOPICS_BY_QUARTER[qInfo.key];
      const idx = quarterCounters[qInfo.key].reel++;
      const tpl = pool[idx % pool.length];
      const edition = Math.floor(idx / pool.length) + 1;
      const title = edition > 1 ? `${tpl.title} · Pt. ${edition}` : tpl.title;
      const status = isPastDate ? 'Done' : qInfo.key === 'DEC' ? 'Idea' : 'Planned';
      const platform = dow === 5 ? 'YouTube Shorts' : 'Instagram Reels';

      items.push({
        id: mainId,
        date: isoDate,
        rawDate: isoDate,
        time: post1Time,
        title,
        platform,
        contentType: 'Reel',
        status,
        series: tpl.series,
        onScreenHook: tpl.hook,
        spokenHook: tpl.hook,
        transcript: `${tpl.hook}\n\n${tpl.body}\n\nAdd your real moment here: [insert real detail, poll result, or pen/page demo from this week].\n\nTell me in the comments how you would customize this page on your terms.`,
        caption: `${tpl.hook}\n\n${tpl.body}\n\n#${tpl.series.replace(/[^a-zA-Z0-9]/g, '')} #OnYourTerms #OYT`,
        shotList: `Natural daylight desk B-roll + close-up page flip + warm direct-to-camera prompt.`,
        links: '',
        notes: `${qInfo.goal}. Cross-post between Instagram Reels and YouTube Shorts when helpful.`,
        sheetName: post1Sheet,
        rowNumber: rowCounter++,
        rawFields: [
          { label: 'Date', value: isoDate },
          { label: 'Time', value: post1Time },
          { label: 'Series', value: tpl.series },
          { label: 'Title', value: title },
          { label: 'Platform', value: platform },
          { label: 'Content Type', value: 'Reel' },
          { label: 'Status', value: status },
          { label: 'Quarter Goal', value: qInfo.goal },
        ],
        checklist: createDefaultChecklist(mainId, status === 'Done'),
      });
    }

    // -----------------------------------------------------------------------
    // POST 2: Daily 3-Frame Stories (EVERY SINGLE DAY at 06:00 PM)
    // -----------------------------------------------------------------------
    const storyTpl = STORY_PROMPTS[dayIndex % STORY_PROMPTS.length];
    const storyId = `oyt-${isoDate}-story`;
    const storyStatus = isPastDate ? 'Done' : qInfo.key === 'DEC' ? 'Idea' : 'Planned';
    const storyTitle = `Daily Stories (3 frames): ${storyTpl.sticker.replace(/^(Poll|Question Box|Slider):\s*/i, '')}`;

    items.push({
      id: storyId,
      date: isoDate,
      rawDate: isoDate,
      time: '06:00 PM',
      title: storyTitle,
      platform: 'Instagram Stories',
      contentType: 'Story',
      status: storyStatus,
      series: 'My Real Life',
      onScreenHook: `3-Frame Daily Story · ${storyTpl.sticker}`,
      transcript: `Frame 1 (What's happening): ${storyTpl.happening}\n\nFrame 2 (Close-up detail): ${storyTpl.detail}\n\nFrame 3 (Audience Sticker): ${storyTpl.sticker}`,
      caption: `Daily 3-frame Story sequence. Save poll/question responses in [brackets] for upcoming Building OYT episodes.`,
      shotList: `Frame 1: Natural candid photo/clip\nFrame 2: Macro detail shot\nFrame 3: Clean OYT Blush/Butter sticker frame`,
      links: '',
      notes: 'Keep effortless and unpolished—real behind-the-scenes rhythm.',
      sheetName: 'Stories',
      rowNumber: rowCounter++,
      rawFields: [
        { label: 'Date', value: isoDate },
        { label: 'Time', value: '06:00 PM' },
        { label: 'Series', value: 'My Real Life' },
        { label: 'Title', value: storyTitle },
        { label: 'Platform', value: 'Instagram Stories' },
        { label: 'Content Type', value: 'Story' },
        { label: 'Status', value: storyStatus },
        { label: 'Sticker', value: storyTpl.sticker },
      ],
      checklist: createDefaultChecklist(storyId, storyStatus === 'Done'),
    });

    // -----------------------------------------------------------------------
    // POST 3: 90 Days, On My Terms (EVERY SINGLE DAY Jan 1 – Mar 31, 2027 at 09:00 PM)
    // -----------------------------------------------------------------------
    if (year === 2027 && month >= 0 && month <= 2) {
      challengeDay += 1;
      const phase = getIdealMePhase(challengeDay);
      const isMilestone =
        challengeDay === 1 ||
        challengeDay === 7 ||
        challengeDay === 14 ||
        challengeDay === 30 ||
        challengeDay === 45 ||
        challengeDay === 60 ||
        challengeDay === 75 ||
        challengeDay === 90;

      const milestoneSuffix =
        challengeDay === 1
          ? 'Showing up gently on January 1'
          : challengeDay === 7
          ? 'First week honest review (blanks included)'
          : challengeDay === 30
          ? 'One full month of real zero-guilt habits'
          : challengeDay === 60
          ? 'Two months in—what stuck vs what I simplified'
          : challengeDay === 90
          ? 'Finale! 90 real days, zero streaks broken'
          : `Daily 9 PM habit tracker check-in`;

      const challengeId = `oyt-90day-${pad2(challengeDay)}`;
      const challengeTitle = `90 Days, On My Terms · Day ${challengeDay}: ${milestoneSuffix}`;

      items.push({
        id: challengeId,
        date: isoDate,
        rawDate: isoDate,
        time: '09:00 PM',
        title: challengeTitle,
        platform: 'Instagram Reels',
        contentType: '90-Day Reel',
        status: 'Planned',
        series: '90 Days, On My Terms',
        onScreenHook: `Day ${challengeDay} of 90 · On My Terms.`,
        spokenHook: `Day ${challengeDay} of 90 Days, On My Terms—checking in at 9 PM with my real habit page.`,
        transcript: `Day ${challengeDay} of 90 Days, On My Terms (${phase}).

Here is how my actual day went:
• Habit 1: [insert real check-in or low-energy swap]
• Habit 2: [insert real check-in]
• Habit 3: [insert real check-in]

${
  isMilestone
    ? 'Milestone reflection: [insert 1 honest lesson noticed so far—missed days included].'
    : 'Zero pressure, zero guilt—just logging what really happened today and resetting calmly for tomorrow.'
}

Drop your Day ${challengeDay} check-in below!`,
        caption: `Day ${challengeDay}/90 ✓ ${phase}\n\nChecking in every night at 9 PM from Jan 1 to Mar 31—on our own terms. How did your Day ${challengeDay} feel?\n\n#90DaysOnMyTerms #Day${challengeDay} #OYT`,
        shotList: `15–25s vertical check-in: ticking Day ${challengeDay} on physical OYT tracker + 1 candid clip from today's routine.`,
        links: '',
        notes: `${phase}. Never stage perfection—show real blank boxes or low-energy swaps honestly.`,
        sheetName: '90 Days',
        rowNumber: rowCounter++,
        rawFields: [
          { label: 'Date', value: isoDate },
          { label: 'Time', value: '09:00 PM' },
          { label: 'Series', value: '90 Days, On My Terms' },
          { label: 'Challenge Day', value: `Day ${challengeDay} of 90` },
          { label: 'Ideal Me Phase', value: phase },
          { label: 'Title', value: challengeTitle },
          { label: 'Platform', value: 'Instagram Reels' },
          { label: 'Content Type', value: '90-Day Reel' },
          { label: 'Status', value: 'Planned' },
        ],
        checklist: createDefaultChecklist(challengeId, false),
      });
    }

    dayCursor = new Date(dayCursor.getTime() + 86400000);
    dayIndex += 1;
  }

  return items;
}
