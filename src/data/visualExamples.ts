import { ToolId } from '../types/creator';

export interface VisualExampleItem {
  id: string;
  toolId: ToolId;
  categoryLabel: string;
  title: string;
  imagePath: string;
  imageAlt: string;
  promptUsed: string;
  outputExcerpt: string;
  prefillInputs: Record<string, string | boolean>;
}

export const VISUAL_EXAMPLES: VisualExampleItem[] = [
  {
    id: 'ex-yt-script',
    toolId: 'youtube-script',
    categoryLabel: 'YouTube Script · 8–12 min · Fast-Paced Storytelling',
    title: 'Why Minimalist Studio Desks Double Creative Focus',
    imagePath: '/src/assets/images/example_youtube_studio_1797608778325.jpg',
    imageAlt:
      'Minimalist dark creator studio desk with cinema camera, condenser microphone, and editing monitor',
    promptUsed: 'Topic: "Why minimalist desks boost creative output by 2x"',
    outputExcerpt:
      '[VISUAL: Tight A-roll cut to dark minimalist desk setup.]\n[HOST]: "Most creators blame discipline when they procrastinate—yet clutter on your desk quietly taxes focus before you record a single frame..."',
    prefillInputs: {
      topic: 'Why minimalist desks boost creative output by 2x',
      duration: '8-12 min',
      language: 'English',
      style: 'Fast-Paced Storytelling',
    },
  },
  {
    id: 'ex-horror-story',
    toolId: 'story-generator',
    categoryLabel: 'Story Studio · Horror · 3 Chapters',
    title: 'The Echoes Beneath 4th Street',
    imagePath: '/src/assets/images/example_horror_subway_1797608777668.jpg',
    imageAlt:
      'Rain-slicked vintage midnight subway platform lit by a single warm tungsten bulb with shadows in tunnel',
    promptUsed:
      'Premise: "A night-shift subway mechanic hears footsteps on a sealed track from 1954"',
    outputExcerpt:
      '"Did you hear that?" Dr. Aris Thorne whispered, lowering the flashlight. "It started right after the sealed 1954 turnstile clicked open on its own."',
    prefillInputs: {
      premise: 'A night-shift subway mechanic hears footsteps on a sealed track from 1954',
      genre: 'Horror',
      protagonist: 'Elena Vance',
      chapters: '3',
    },
  },
  {
    id: 'ex-thumb-prompt',
    toolId: 'thumbnail-prompts',
    categoryLabel: 'Thumbnail Prompts · Cinematic Dark Documentary',
    title: 'The Forgotten 1923 Lighthouse Signal',
    imagePath: '/src/assets/images/example_thumbnail_lighthouse_1797608777416.jpg',
    imageAlt:
      'Solitary stone lighthouse on dark ocean cliffs projecting a crisp light beam across sapphire storm clouds',
    promptUsed:
      'Concept: "How one forgotten lighthouse keeper saved an entire fleet in 1923"',
    outputExcerpt:
      '16:9 widescreen composition, focal lighthouse on the right third piercing sapphire storm clouds, clean negative space on the left third for bold 2-word overlay: "THE SIGNAL".',
    prefillInputs: {
      concept: 'How one forgotten lighthouse keeper saved an entire fleet in 1923',
      visualStyle: 'Cinematic Dark Documentary',
      colorMood: 'Electric Purple & Blue',
    },
  },
  {
    id: 'ex-brand-logo',
    toolId: 'logo-concepts',
    categoryLabel: 'Logo Concepts · Geometric Monogram · Hex Palette',
    title: 'Vortex Frame Identity & Monogram Brief',
    imagePath: '/src/assets/images/example_brand_identity_1797608777903.jpg',
    imageAlt:
      'Brushed obsidian geometric monogram blocks next to indigo and slate color swatch cards on dark stone',
    promptUsed:
      'Brand: "Vortex Frame" · Industry: "filmmaking & color grading"',
    outputExcerpt:
      'Concept A — Precision "VF" negative-space monogram carved inside a chamfered square frame, paired with Obsidian (#090B12), Electric Indigo (#6366F1), and Slate (#64748B).',
    prefillInputs: {
      brandName: 'Vortex Frame',
      industry: 'filmmaking & color grading',
      symbolStyle: 'Geometric Monogram',
    },
  },
];
