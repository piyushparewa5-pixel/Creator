import { DailyChallenge, FaqItem, ToolDefinition } from '../types/creator';

export const TOOLS_CATALOG: ToolDefinition[] = [
  {
    id: 'youtube-script',
    name: 'YouTube Script Generator',
    shortName: 'YouTube Scripts',
    category: 'Video & YouTube',
    description:
      'Build retention-focused video scripts with a scroll-stopping hook, intro, numbered scenes, visual cues, and a clean call to action.',
    outputSummary: 'Hook · Intro · Numbered Scenes · Visual Cues · Outro',
    iconName: 'Video',
    accentGradient: 'from-violet-600 to-blue-600',
    isTrending: true,
    fields: [
      {
        key: 'topic',
        label: 'Video Topic',
        type: 'text',
        placeholder: 'e.g., How one tiny morning habit doubled my deep focus',
        required: true,
        minLength: 3,
        defaultValue: '',
      },
      {
        key: 'duration',
        label: 'Video Duration',
        type: 'select',
        defaultValue: '8-12 min',
        options: [
          { label: '60s YouTube Short', value: '60s Short' },
          { label: '3–5 min Concise Video', value: '3-5 min' },
          { label: '8–12 min Standard Video', value: '8-12 min' },
          { label: '15–20 min Deep Dive', value: '15-20 min' },
        ],
      },
      {
        key: 'language',
        label: 'Script Language',
        type: 'select',
        defaultValue: 'English',
        options: [
          { label: 'English', value: 'English' },
          { label: 'Spanish (Español)', value: 'Spanish' },
          { label: 'Hindi (हिन्दी / Hinglish)', value: 'Hindi' },
          { label: 'French (Français)', value: 'French' },
          { label: 'Portuguese (Português)', value: 'Portuguese' },
          { label: 'German (Deutsch)', value: 'German' },
        ],
      },
      {
        key: 'style',
        label: 'Content Style',
        type: 'select',
        defaultValue: 'Fast-Paced Storytelling',
        options: [
          { label: 'Fast-Paced Storytelling', value: 'Fast-Paced Storytelling' },
          { label: 'Educational Breakdown', value: 'Educational Breakdown' },
          { label: 'Documentary Investigation', value: 'Documentary Investigation' },
          { label: 'Comedy & Commentary', value: 'Comedy & Commentary' },
          { label: 'Tutorial & Walkthrough', value: 'Tutorial & Walkthrough' },
        ],
      },
    ],
    sampleInputs: {
      topic: 'Why minimalist desks boost creative output by 2x',
      duration: '8-12 min',
      language: 'English',
      style: 'Fast-Paced Storytelling',
    },
  },
  {
    id: 'story-generator',
    name: 'Story Generator',
    shortName: 'Story Studio',
    category: 'Stories & Writing',
    description:
      'Craft complete multi-chapter stories with original titles, memorable characters, atmospheric scenes, and spoken dialogue across 6 genres.',
    outputSummary: 'Title · Cast · Chapters · Dialogue',
    iconName: 'BookOpen',
    accentGradient: 'from-indigo-600 to-purple-600',
    isTrending: true,
    fields: [
      {
        key: 'premise',
        label: 'Story Premise or Prompt',
        type: 'textarea',
        placeholder: 'e.g., A night-shift subway mechanic hears footsteps on a sealed track from 1954',
        required: true,
        minLength: 4,
        defaultValue: '',
      },
      {
        key: 'genre',
        label: 'Story Genre',
        type: 'select',
        defaultValue: 'Horror',
        options: [
          { label: 'Horror', value: 'Horror' },
          { label: 'Superhero', value: 'Superhero' },
          { label: 'Romantic', value: 'Romantic' },
          { label: 'Mystery', value: 'Mystery' },
          { label: 'Fantasy', value: 'Fantasy' },
          { label: 'Thriller', value: 'Thriller' },
        ],
      },
      {
        key: 'protagonist',
        label: 'Protagonist Name (Optional)',
        type: 'text',
        placeholder: 'Leave blank for automatic genre-matched name',
        required: false,
        defaultValue: '',
      },
      {
        key: 'chapters',
        label: 'Story Length',
        type: 'select',
        defaultValue: '3',
        options: [
          { label: 'Short Arc (2 Chapters)', value: '2' },
          { label: 'Standard Story (3 Chapters)', value: '3' },
          { label: 'Extended Tale (4 Chapters)', value: '4' },
        ],
      },
    ],
    sampleInputs: {
      premise: 'A street photographer captures shadows that move two seconds before people do',
      genre: 'Horror',
      protagonist: 'Elena Vance',
      chapters: '3',
    },
  },
  {
    id: 'viral-titles',
    name: 'Viral Title Generator',
    shortName: 'Viral Titles',
    category: 'Video & YouTube',
    description:
      'Generate 20 high-CTR YouTube titles tailored to your topic using curiosity gaps, contrarian frames, and proven creator hooks.',
    outputSummary: '20 Ranked Titles · Angle Breakdown',
    iconName: 'Flame',
    accentGradient: 'from-blue-600 to-violet-600',
    isTrending: true,
    fields: [
      {
        key: 'topic',
        label: 'Video Topic',
        type: 'text',
        placeholder: 'e.g., Learning video editing from scratch in 30 days',
        required: true,
        minLength: 3,
        defaultValue: '',
      },
      {
        key: 'angle',
        label: 'Title Strategy',
        type: 'select',
        defaultValue: 'Mixed High-CTR',
        options: [
          { label: 'Mixed High-CTR (Recommended)', value: 'Mixed High-CTR' },
          { label: 'Curiosity & Hidden Secrets', value: 'Curiosity & Secrets' },
          { label: 'How-To & Actionable Value', value: 'How-To & Value' },
          { label: 'Bold Contrarian & Debate', value: 'Controversy & Debate' },
          { label: 'Challenges & Experiments', value: 'Listicle & Challenge' },
        ],
      },
    ],
    sampleInputs: {
      topic: 'Building a zero-budget home recording studio',
      angle: 'Mixed High-CTR',
    },
  },
  {
    id: 'instagram-captions',
    name: 'Instagram Caption Generator',
    shortName: 'IG Captions',
    category: 'Social & Growth',
    description:
      'Produce ready-to-post short, storytelling, and carousel captions paired with targeted hashtags and engagement CTAs.',
    outputSummary: '3 Caption Styles · Hashtags · CTAs',
    iconName: 'Instagram',
    accentGradient: 'from-purple-600 to-blue-500',
    isTrending: true,
    fields: [
      {
        key: 'topic',
        label: 'Post Topic or Photo Context',
        type: 'text',
        placeholder: 'e.g., Behind the scenes editing my latest short film at 2 AM',
        required: true,
        minLength: 3,
        defaultValue: '',
      },
      {
        key: 'vibe',
        label: 'Caption Tone',
        type: 'select',
        defaultValue: 'Witty & Relatable',
        options: [
          { label: 'Witty & Relatable', value: 'Witty & Relatable' },
          { label: 'Motivational & Bold', value: 'Motivational' },
          { label: 'Authentic Storytelling', value: 'Storytelling' },
          { label: 'Minimal & Aesthetic', value: 'Minimal & Aesthetic' },
          { label: 'Educational Carousel', value: 'Educational Carousel' },
        ],
      },
      {
        key: 'includeEmojis',
        label: 'Include tasteful visual accents & spacing',
        type: 'toggle',
        defaultValue: true,
      },
    ],
    sampleInputs: {
      topic: 'Launching my first digital product after six months of late nights',
      vibe: 'Storytelling',
      includeEmojis: true,
    },
  },
  {
    id: 'video-ideas',
    name: 'Video Idea Generator',
    shortName: '30 Video Ideas',
    category: 'Video & YouTube',
    description:
      'Unlock 30 distinct, film-ready video concepts for your niche complete with format recommendations and opening hooks.',
    outputSummary: '30 Creative Ideas · Formats · Opening Hooks',
    iconName: 'Lightbulb',
    accentGradient: 'from-blue-600 to-indigo-600',
    fields: [
      {
        key: 'niche',
        label: 'Content Niche',
        type: 'select',
        defaultValue: 'Tech & AI',
        options: [
          { label: 'Tech & Software', value: 'Tech & AI' },
          { label: 'Gaming & Esports', value: 'Gaming' },
          { label: 'Finance & Side Hustles', value: 'Finance & Business' },
          { label: 'Fitness & Wellness', value: 'Fitness & Health' },
          { label: 'True Crime & Mystery', value: 'True Crime & Mystery' },
          { label: 'Productivity & Lifestyle', value: 'Lifestyle & Productivity' },
          { label: 'Science & Education', value: 'Education & Science' },
          { label: 'Entertainment & Challenges', value: 'Entertainment & Challenges' },
        ],
      },
      {
        key: 'keyword',
        label: 'Optional Focus Keyword',
        type: 'text',
        placeholder: 'e.g., budget gear, indie games, passive income',
        required: false,
        defaultValue: '',
      },
    ],
    sampleInputs: {
      niche: 'Tech & AI',
      keyword: 'budget creator setup',
    },
  },
  {
    id: 'business-names',
    name: 'Business Name Generator',
    shortName: 'Business Names',
    category: 'Branding & Prompts',
    description:
      'Invent memorable, brandable company and channel names from your core keywords with tagline concepts and handle tips.',
    outputSummary: '20 Brand Names · Taglines · Handle Formats',
    iconName: 'Briefcase',
    accentGradient: 'from-indigo-500 to-blue-600',
    fields: [
      {
        key: 'keywords',
        label: 'Keywords or Core Concept',
        type: 'text',
        placeholder: 'e.g., swift coffee roast, urban fitness studio',
        required: true,
        minLength: 2,
        defaultValue: '',
      },
      {
        key: 'style',
        label: 'Naming Aesthetic',
        type: 'select',
        defaultValue: 'Modern Tech',
        options: [
          { label: 'Modern Tech & Studio', value: 'Modern Tech' },
          { label: 'Luxury & Minimal', value: 'Luxury & Minimal' },
          { label: 'Playful & Catchy', value: 'Playful & Catchy' },
          { label: 'Compound & Classic', value: 'Compound & Classic' },
          { label: 'Abstract & Coined', value: 'Abstract / Coined' },
        ],
      },
    ],
    sampleInputs: {
      keywords: 'midnight audio studio',
      style: 'Modern Tech',
    },
  },
  {
    id: 'thumbnail-prompts',
    name: 'Thumbnail Prompt Generator',
    shortName: 'Thumbnail Prompts',
    category: 'Video & YouTube',
    description:
      'Create detailed image-generation prompts engineered for high-click YouTube thumbnails including lighting, lens, and overlay text.',
    outputSummary: '3 Detailed Prompts · Composition · Text Overlay',
    iconName: 'Image',
    accentGradient: 'from-violet-600 to-indigo-600',
    fields: [
      {
        key: 'concept',
        label: 'Video Title or Thumbnail Scene',
        type: 'text',
        placeholder: 'e.g., I survived 72 hours inside an abandoned arctic weather station',
        required: true,
        minLength: 4,
        defaultValue: '',
      },
      {
        key: 'visualStyle',
        label: 'Visual Direction',
        type: 'select',
        defaultValue: 'Cinematic Dark Documentary',
        options: [
          { label: 'Cinematic Dark Documentary', value: 'Cinematic Dark Documentary' },
          { label: 'High-Contrast Creator Reaction', value: 'High-Contrast Creator Reaction' },
          { label: 'Clean Tech Minimalist', value: 'Clean Tech Minimalist' },
          { label: 'Comic / Superhero Action', value: 'Comic / Superhero Action' },
          { label: 'Atmospheric Horror', value: 'Horror Atmospheric' },
        ],
      },
      {
        key: 'colorMood',
        label: 'Color Grading',
        type: 'select',
        defaultValue: 'Electric Purple & Blue',
        options: [
          { label: 'Electric Purple & Blue', value: 'Electric Purple & Blue' },
          { label: 'Crimson & Obsidian', value: 'Crimson & Obsidian' },
          { label: 'Amber Gold & Slate', value: 'Warm Gold & Slate' },
          { label: 'Emerald & Charcoal', value: 'Neon Lime & Charcoal' },
        ],
      },
    ],
    sampleInputs: {
      concept: 'Inside the world’s quietest room where you hear your own heartbeat',
      visualStyle: 'Cinematic Dark Documentary',
      colorMood: 'Electric Purple & Blue',
    },
  },
  {
    id: 'hashtags',
    name: 'Hashtag Strategy Generator',
    shortName: 'Hashtags',
    category: 'Social & Growth',
    description:
      'Build a balanced 3-tier hashtag stack (Discovery, Community, Hyper-Niche) tailored to your platform to avoid spammy reach drops.',
    outputSummary: '30 Tiered Hashtags · One-Click Copy Stack',
    iconName: 'Hash',
    accentGradient: 'from-blue-500 to-purple-600',
    isNew: true,
    fields: [
      {
        key: 'topic',
        label: 'Post Topic or Niche',
        type: 'text',
        placeholder: 'e.g., street photography night portraits',
        required: true,
        minLength: 2,
        defaultValue: '',
      },
      {
        key: 'platform',
        label: 'Target Platform',
        type: 'select',
        defaultValue: 'Instagram',
        options: [
          { label: 'Instagram', value: 'Instagram' },
          { label: 'TikTok', value: 'TikTok' },
          { label: 'YouTube Shorts', value: 'YouTube Shorts' },
          { label: 'LinkedIn', value: 'LinkedIn' },
          { label: 'X / Twitter', value: 'X / Twitter' },
        ],
      },
    ],
    sampleInputs: {
      topic: 'indie game devlog pixel art',
      platform: 'TikTok',
    },
  },
  {
    id: 'blog-content',
    name: 'Blog Content & Outline Generator',
    shortName: 'Blog Content',
    category: 'Stories & Writing',
    description:
      'Draft SEO-ready blog structures featuring meta descriptions, URL slugs, H2/H3 outlines, full opening paragraphs, and FAQ sections.',
    outputSummary: 'SEO Title · Slug · H2/H3 Outline · Intro & Conclusion',
    iconName: 'FileText',
    accentGradient: 'from-indigo-600 to-blue-500',
    fields: [
      {
        key: 'topic',
        label: 'Article Topic',
        type: 'text',
        placeholder: 'e.g., Complete guide to color grading videos in DaVinci Resolve',
        required: true,
        minLength: 4,
        defaultValue: '',
      },
      {
        key: 'audience',
        label: 'Target Reader',
        type: 'select',
        defaultValue: 'Creators',
        options: [
          { label: 'Content Creators', value: 'Creators' },
          { label: 'Complete Beginners', value: 'Beginners' },
          { label: 'Working Professionals', value: 'Professionals' },
          { label: 'Indie Founders', value: 'Founders' },
        ],
      },
      {
        key: 'length',
        label: 'Article Depth',
        type: 'select',
        defaultValue: 'Standard Guide (~1200w)',
        options: [
          { label: 'Quick Read (~600 words)', value: 'Quick Read (~600w)' },
          { label: 'Standard Guide (~1200 words)', value: 'Standard Guide (~1200w)' },
          { label: 'Pillar Deep Dive (~2000 words)', value: 'Pillar Post (~2000w)' },
        ],
      },
    ],
    sampleInputs: {
      topic: 'How to structure short-form videos for maximum watch time',
      audience: 'Creators',
      length: 'Standard Guide (~1200w)',
    },
  },
  {
    id: 'logo-concepts',
    name: 'Logo Concept Brief Generator',
    shortName: 'Logo Concepts',
    category: 'Branding & Prompts',
    description:
      'Generate 4 distinct brand identity briefs with geometry notes, typography pairings, negative space ideas, and live hex color swatches.',
    outputSummary: '4 Identity Concepts · Hex Swatches · Type Pairing',
    iconName: 'Palette',
    accentGradient: 'from-purple-600 to-indigo-600',
    isNew: true,
    fields: [
      {
        key: 'brandName',
        label: 'Brand or Channel Name',
        type: 'text',
        placeholder: 'e.g., Nocturne Labs',
        required: true,
        minLength: 2,
        defaultValue: '',
      },
      {
        key: 'industry',
        label: 'Industry or Niche',
        type: 'text',
        placeholder: 'e.g., dark fantasy podcast, developer tools',
        required: true,
        minLength: 2,
        defaultValue: '',
      },
      {
        key: 'symbolStyle',
        label: 'Mark Direction',
        type: 'select',
        defaultValue: 'Geometric Monogram',
        options: [
          { label: 'Geometric Monogram', value: 'Geometric Monogram' },
          { label: 'Abstract Symbol', value: 'Abstract Mark' },
          { label: 'Emblem & Crest', value: 'Mascot / Emblem' },
          { label: 'Minimalist Wordmark', value: 'Minimal Wordmark' },
        ],
      },
    ],
    sampleInputs: {
      brandName: 'Vortex Frame',
      industry: 'filmmaking & color grading',
      symbolStyle: 'Geometric Monogram',
    },
  },
  {
    id: 'ai-prompts',
    name: 'AI-Style Text Prompt Builder',
    shortName: 'Prompt Builder',
    category: 'Branding & Prompts',
    description:
      'Transform rough ideas into structured, high-precision system prompts with persona framing, constraints, and output formatting rules.',
    outputSummary: 'Role · Context · Step-by-Step Rules · Output Template',
    iconName: 'Terminal',
    accentGradient: 'from-blue-600 to-purple-600',
    isNew: true,
    fields: [
      {
        key: 'goal',
        label: 'What do you want the prompt to accomplish?',
        type: 'textarea',
        placeholder: 'e.g., Audit my newsletter landing page copy and rewrite the hero headline for higher conversions',
        required: true,
        minLength: 5,
        defaultValue: '',
      },
      {
        key: 'format',
        label: 'Desired Output Structure',
        type: 'select',
        defaultValue: 'Step-by-Step Guide',
        options: [
          { label: 'Step-by-Step Framework', value: 'Step-by-Step Guide' },
          { label: 'Expert Roleplay Persona', value: 'Persona Roleplay' },
          { label: 'Comparison Table & Matrix', value: 'Structured Table' },
          { label: 'Divergent Brainstorm List', value: 'Creative Brainstorm' },
          { label: 'Critical Audit & Rewrite', value: 'Critique & Audit' },
        ],
      },
      {
        key: 'tone',
        label: 'Response Tone',
        type: 'select',
        defaultValue: 'Expert & Direct',
        options: [
          { label: 'Expert & Direct', value: 'Expert & Direct' },
          { label: 'Creative & Bold', value: 'Creative & Bold' },
          { label: 'Analytical & Academic', value: 'Academic' },
          { label: 'Warm & Conversational', value: 'Conversational' },
        ],
      },
    ],
    sampleInputs: {
      goal: 'Turn raw podcast transcripts into 5 high-retention short-form video hooks',
      format: 'Step-by-Step Guide',
      tone: 'Expert & Direct',
    },
  },
];

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    title: '60-Second Contrarian Hook',
    brief:
      'Script a 60-second YouTube Short challenging a common myth in your niche, opening with an unexpected visual reversal in the first 3 seconds.',
    toolId: 'youtube-script',
    prefill: {
      topic: 'Why waking up at 5 AM actually hurts creative output',
      duration: '60s Short',
      language: 'English',
      style: 'Fast-Paced Storytelling',
    },
    deliverable: '60s Short Script',
  },
  {
    title: 'Midnight Signal Flash Horror',
    brief:
      'Draft a tense 2-chapter horror story centered on an analog radio frequency that broadcasts tomorrow’s traffic accidents.',
    toolId: 'story-generator',
    prefill: {
      premise: 'A late-night truck driver tunes into an unlisted AM station that reports crashes ten minutes before they happen',
      genre: 'Horror',
      protagonist: 'Marcus Hale',
      chapters: '2',
    },
    deliverable: '2-Chapter Horror Story',
  },
  {
    title: '20 High-Curiosity Clicks',
    brief:
      'Generate 20 curiosity-driven titles for a behind-the-scenes breakdown video and pick the strongest two for an A/B thumbnail test.',
    toolId: 'viral-titles',
    prefill: {
      topic: 'What 100 days of zero social media did to my attention span',
      angle: 'Curiosity & Secrets',
    },
    deliverable: '20 Title Variations',
  },
  {
    title: 'Origin Story Carousel Caption',
    brief:
      'Write a relatable storytelling caption for Instagram documenting an early failure that turned into your biggest creative breakthrough.',
    toolId: 'instagram-captions',
    prefill: {
      topic: 'My first ten videos got fewer than 40 views—here is what changed on video eleven',
      vibe: 'Storytelling',
      includeEmojis: true,
    },
    deliverable: 'Caption + Hashtag Stack',
  },
  {
    title: 'Cinematic Thumbnail Direction',
    brief:
      'Design three contrasting image prompts for a documentary-style thumbnail with clear subject separation and 2-word overlay text.',
    toolId: 'thumbnail-prompts',
    prefill: {
      concept: 'How one forgotten lighthouse keeper saved an entire fleet in 1923',
      visualStyle: 'Cinematic Dark Documentary',
      colorMood: 'Electric Purple & Blue',
    },
    deliverable: '3 Thumbnail Prompts',
  },
  {
    title: 'Reluctant Hero Awakening',
    brief:
      'Create a 3-chapter superhero origin story where the hero’s power only activates when they tell the uncomfortable truth.',
    toolId: 'story-generator',
    prefill: {
      premise: 'An investigative city archivist discovers that speaking buried truths bends gravity around him',
      genre: 'Superhero',
      protagonist: 'Julian Cross',
      chapters: '3',
    },
    deliverable: '3-Chapter Superhero Story',
  },
  {
    title: '30-Day Channel Sprint Matrix',
    brief:
      'Generate 30 video ideas for a fresh channel launch and bookmark your top 5 candidates into Saved Projects.',
    toolId: 'video-ideas',
    prefill: {
      niche: 'Productivity & Lifestyle',
      keyword: 'digital minimalism',
    },
    deliverable: '30 Video Concepts',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Is ViralBoost Studio free to use without entering an API key?',
    answer:
      'Yes. Every creative generator runs directly in your browser using structured creative engines and linguistic templates—with no API keys required. Guests receive 3 free runs per day, signing in free with Google unlocks 10 runs per day plus cloud project sync, and Pro unlocks unlimited daily generations.',
  },
  {
    question: 'How does the app produce unique results for each topic?',
    answer:
      'Each tool parses keywords and context from your input and pairs them with curated narrative structures, psychological headline frameworks, multi-language phrasing banks, and seeded variation rules. Clicking Regenerate shifts the variation seed so you get fresh angles and wording every time.',
  },
  {
    question: 'Where are my saved projects, favorites, and history stored?',
    answer:
      'For guest sessions, history, favorites, and preferences stay inside your browser’s localStorage. When you sign in with Google, your account tier, daily quota, and Saved Projects sync securely to Cloud Firestore so you can access them across devices.',
  },
  {
    question: 'Can I use the generated scripts, stories, titles, and business names commercially?',
    answer:
      'Yes. You are free to adapt, edit, publish, and monetize any scripts, captions, titles, blog outlines, prompts, or story drafts you create here on YouTube, Instagram, TikTok, blogs, or client projects. Always review outputs and verify brand trademarks before commercial registration.',
  },
  {
    question: 'How does ViralBoost Studio protect user privacy and follow advertising standards?',
    answer:
      'We publish transparent Privacy Policy, Terms of Service, and Disclaimer pages, never place misleading overlays or forced clicks, and give visitors full control over cookie consent and personalized advertising preferences.',
  },
];

export function getDailyChallenge(date = new Date()): DailyChallenge {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_CHALLENGES[dayOfYear % DAILY_CHALLENGES.length];
}
