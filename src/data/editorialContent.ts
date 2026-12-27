import { CreatorGuide, ToolId } from '../types/creator';

export const CREATOR_GUIDES: CreatorGuide[] = [
  {
    slug: 'youtube-script-retention-framework',
    title: 'How to Structure a High-Retention YouTube Script From First Second to Outro',
    category: 'YouTube Growth',
    readTime: '6 min read',
    summary:
      'Learn the exact 4-part narrative structure top creators use to stop viewers from clicking away during the first 30 seconds.',
    relatedToolId: 'youtube-script',
    sections: [
      {
        heading: '1. Match Your Opening Hook to the Title and Thumbnail',
        paragraphs: [
          'The fastest way to lose half your audience in the first 15 seconds is a slow greeting or an unrelated channel intro. Viewers click a video because of a specific promise created by your title and thumbnail. Your very first spoken line should confirm they are in the right place and raise a clear open question.',
          'Keep your hook under 25 seconds. State the core tension, show visual proof or contrast immediately, and skip phrases like "Welcome back guys, before we start please subscribe." Earn attention first, then ask for engagement later.',
        ],
      },
      {
        heading: '2. Use Scene Transitions and Visual Pattern Interrupts',
        paragraphs: [
          'Even the sharpest script feels flat if the visual frame stays static for minutes at a time. When drafting your script, pair every spoken paragraph with an intentional visual cue—whether that is B-roll, an annotated diagram, a slight camera reframe, or on-screen text highlighting key numbers.',
          'Think of your middle section as connected mini-stories rather than a dry checklist. Each scene should resolve one question while naturally introducing the next.',
        ],
      },
      {
        heading: '3. Bridge Smoothly Into Your Conclusion',
        paragraphs: [
          'Avoid signaling "So in conclusion" too early—many viewers drop off the instant they hear a video is ending. Instead, summarize the core takeaway concisely and point viewers directly to a logical next video on a related topic to keep session watch time strong.',
        ],
      },
    ],
  },
  {
    slug: 'psychology-of-clickable-youtube-titles',
    title: 'The Psychology of Clickable Video Titles Without Clickbait',
    category: 'CTR & Packaging',
    readTime: '5 min read',
    summary:
      'Why curiosity gaps, clear outcomes, and honest specificity outperform exaggerated hype over the long run.',
    relatedToolId: 'viral-titles',
    sections: [
      {
        heading: '1. Clarity Beats Cleverness Every Time',
        paragraphs: [
          'A viewer scanning their home feed spends less than a second deciding whether to read a title carefully. Ambiguous puns or inside jokes rarely earn clicks from new viewers. Strong titles pair plain, concrete language with an intriguing tension or transformation.',
          'Aim for 45 to 60 characters whenever possible so the crucial hook is never truncated on mobile screens.',
        ],
      },
      {
        heading: '2. Five Proven Title Angles to Test',
        paragraphs: [
          'When brainstorming options, rotate across different psychological triggers: Time-Bound Experiments ("I Tried X for 30 Days"), Diagnostic Warnings ("7 Mistakes Costing You X"), Contrarian Takes ("Why Most Advice About X Fails"), Honest Comparisons ("Budget vs. Pro"), and Step-by-Step Blueprints.',
          'Writing at least 15 to 20 variations before choosing your final headline prevents settling for your first obvious idea.',
        ],
      },
    ],
  },
  {
    slug: 'thumbnail-composition-rules-for-mobile',
    title: 'Thumbnail Composition Principles That Stand Out on Mobile Feeds',
    category: 'Visual Design',
    readTime: '5 min read',
    summary:
      'How subject separation, three-element limits, and restrained overlay typography improve click-through rate.',
    relatedToolId: 'thumbnail-prompts',
    sections: [
      {
        heading: '1. The Three-Element Rule',
        paragraphs: [
          'More than 70% of YouTube impressions happen on mobile devices where thumbnails appear tiny. Crowded collages turn into unreadable noise. Great thumbnails usually contain at most three clear elements: one expressive focal subject, one contrasting background or prop, and two to three bold words of complementary text.',
        ],
      },
      {
        heading: '2. Never Repeat the Title Word-for-Word',
        paragraphs: [
          'Your thumbnail and title work as a pair, not duplicates. If your title explains the outcome, let your thumbnail show the emotion, mystery, or dramatic before-and-after moment. Use high figure-ground contrast—such as cool deep obsidian backdrops behind bright rim-lit subjects—so the focal point pops instantly.',
        ],
      },
    ],
  },
  {
    slug: 'short-fiction-dialogue-and-pacing',
    title: 'Writing Crisp Dialogue and Tension in Short Genre Fiction',
    category: 'Storytelling',
    readTime: '6 min read',
    summary:
      'Practical pacing techniques for horror, superhero, mystery, and thriller stories that keep readers hooked through every chapter.',
    relatedToolId: 'story-generator',
    sections: [
      {
        heading: '1. Start Scenes Late and Leave Early',
        paragraphs: [
          'In short fiction and audio narration stories, skip routine arrivals and polite small talk. Open each chapter right as something shifts—an unexpected sound, a missing file, or a sudden deadline—and end the scene on an unresolved decision or reveal.',
        ],
      },
      {
        heading: '2. Let Dialogue Carry Subtext and Conflict',
        paragraphs: [
          'Strong dialogue is rarely people politely explaining plot facts to each other. Give each speaker a distinct agenda in the conversation. When one character asks for reassurance and the other hides a truth, even a short four-line exchange creates immediate suspense.',
        ],
      },
    ],
  },
  {
    slug: 'instagram-captions-and-hashtag-hygiene',
    title: 'Writing Save-Worthy Instagram Captions and Clean Hashtag Stacks',
    category: 'Social Media',
    readTime: '4 min read',
    summary:
      'How to pair hook lines, readable formatting, and targeted three-tier hashtags for sustainable organic reach.',
    relatedToolId: 'instagram-captions',
    sections: [
      {
        heading: '1. Treat the First Line Like a Headline',
        paragraphs: [
          'Instagram truncates captions after the first line or two behind a "more" link. Lead with a relatable observation, surprising stat, or honest micro-story rather than burying your main point at the bottom.',
        ],
      },
      {
        heading: '2. Balance Niche and Broad Hashtags',
        paragraphs: [
          'Instead of pasting 30 generic mega-tags with tens of millions of posts where your content disappears in seconds, combine hyper-specific niche tags, mid-size community tags, and a handful of broader discovery tags relevant to your exact visual topic.',
        ],
      },
    ],
  },
  {
    slug: 'naming-brands-and-channels-for-recall',
    title: 'How to Choose a Memorable Brand, Channel, or Business Name',
    category: 'Branding',
    readTime: '5 min read',
    summary:
      'A practical checklist for testing pronunciation, handle availability, visual balance, and long-term flexibility.',
    relatedToolId: 'business-names',
    sections: [
      {
        heading: '1. Pass the Radio and Spelling Test',
        paragraphs: [
          'Before committing to a channel or company name, say it out loud in conversation. If someone hears the name once on a podcast, can they spell it accurately without guessing silent letters or awkward hyphens? Simple, rhythmic two-syllable or compound names consistently outperform overly clever spellings.',
        ],
      },
      {
        heading: '2. Leave Room to Grow Beyond One Product',
        paragraphs: [
          'Avoid locking yourself into a hyper-narrow year or single product model if you plan to expand later. Pairing an evocative core word with a grounded modifier like Studio, Labs, Collective, or Craft gives your brand authority while remaining adaptable.',
        ],
      },
    ],
  },
];

export const TOOL_EDITORIAL_NOTES: Record<
  ToolId,
  {
    howItWorks: string;
    tips: string[];
  }
> = {
  'youtube-script': {
    howItWorks:
      'This generator maps your topic, target duration, spoken language, and storytelling style into a paced multi-scene production script complete with visual direction cues and narrator lines.',
    tips: [
      'Read the generated hook out loud and trim any filler words so it lands under 20 seconds.',
      'Pair each [VISUAL] cue with genuine screen recordings, props, or custom B-roll.',
      'Use Regenerate to test an alternative opening angle before filming.',
    ],
  },
  'story-generator': {
    howItWorks:
      'Your premise and genre trigger genre-matched settings, cast archetypes, atmospheric imagery, and multi-chapter narrative beats with formatted character dialogue.',
    tips: [
      'Provide a specific sensory detail or conflict in the premise for sharper chapter scenes.',
      'Switch between 2, 3, or 4 chapters depending on whether you are outlining a Short or full narration.',
      'Save your favorite story draft to Projects and refine dialogue lines in your editor.',
    ],
  },
  'viral-titles': {
    howItWorks:
      'Your topic is combined with 20 distinct psychological packaging frameworks—spanning curiosity gaps, contrarian angles, experiments, and diagnostic warnings.',
    tips: [
      'Shortlist 3 contrasting titles from the 20 outputs and test which pairs best with your thumbnail.',
      'Keep key subject words near the front of the title for mobile readability.',
    ],
  },
  'instagram-captions': {
    howItWorks:
      'Produces three distinct caption lengths (Punchy, Story, and Carousel) alongside engagement CTAs and topic-relevant hashtags.',
    tips: [
      'Use Short & Punchy captions for fast-moving Reels and Story/Carousel captions for high-save posts.',
      'Pick one clear Call-to-Action rather than asking three different questions at once.',
    ],
  },
  'video-ideas': {
    howItWorks:
      'Generates 30 niche-calibrated concepts blending proven evergreen structures with your optional focus keyword and suggested format tags.',
    tips: [
      'Mix Shorts, Challenges, and Deep Dives across your monthly upload calendar.',
      'Copy any strong idea directly into the YouTube Script Generator to draft it immediately.',
    ],
  },
  'business-names': {
    howItWorks:
      'Blends morpheme stems, industry prefixes/suffixes, and brand rhythm patterns to generate 20 unique naming directions plus social handle previews.',
    tips: [
      'Check trademark databases and social handles before finalizing a commercial brand name.',
      'Say your top three candidates out loud to verify clarity and memorability.',
    ],
  },
  'thumbnail-prompts': {
    howItWorks:
      'Translates your video concept, visual style, and color grading into three structured composition prompts plus 2–3 word overlay typography suggestions.',
    tips: [
      'Keep focal subjects clear on one side with clean negative space for your overlay words.',
      'Avoid placing tiny details in the bottom-right corner where YouTube displays video timestamps.',
    ],
  },
  hashtags: {
    howItWorks:
      'Constructs a three-tier hashtag stack balancing hyper-niche topical tags, community tags, and broader discovery tags tailored to your chosen platform.',
    tips: [
      'On LinkedIn and X, stick to 3–5 focused tags; on Instagram and TikTok, blend niche and community tiers.',
      'Rotate tag combinations across posts rather than repeating the exact same block indefinitely.',
    ],
  },
  'blog-content': {
    howItWorks:
      'Builds an SEO-ready article package with a search-friendly title, meta description, clean URL slug, H2/H3 section hierarchy, and draft intro/conclusion.',
    tips: [
      'Expand each H2/H3 heading with real examples, original screenshots, or personal case studies.',
      'Keep your meta description concise (120–160 characters) so search engines do not truncate it.',
    ],
  },
  'logo-concepts': {
    howItWorks:
      'Creates four distinct visual mark directions alongside typography recommendations, a vector brief, and clickable hex color palettes.',
    tips: [
      'Test every logo mark at both 16px favicon scale and wide banner scale before finalizing.',
      'Ensure your primary symbol works cleanly in pure black and pure white before adding color.',
    ],
  },
  'ai-prompts': {
    howItWorks:
      'Structures your raw goal into a clear Role, Objective, Step-by-Step Instructions, and Output Constraints template ready for any workflow.',
    tips: [
      'Attach concrete examples or target audience notes when pasting the prompt into your workflow.',
      'Use the optional precision modifiers to tighten length, tone, or critique depth.',
    ],
  },
};
