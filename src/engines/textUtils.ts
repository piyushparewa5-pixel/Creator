// Deterministic seeded PRNG + topic extraction helpers for local generation

export function hashSeed(input: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed: number): () => number {
  let state = seed || 1337;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'up', 'about', 'into', 'over', 'after', 'how', 'why',
  'what', 'when', 'where', 'who', 'which', 'my', 'your', 'our', 'their', 'this',
  'that', 'these', 'those', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'i', 'you', 'we', 'they', 'it', 'its', 'do', 'does', 'did', 'can', 'could',
  'will', 'would', 'should', 'one', 'two', 'three', 'actually', 'really', 'just',
]);

export interface TopicAnalysis {
  raw: string;
  clean: string;
  titleCase: string;
  keywords: string[];
  primaryKeyword: string;
  secondaryKeyword: string;
  slug: string;
  compactTag: string;
}

export function analyzeTopic(rawInput: string): TopicAnalysis {
  const clean = rawInput.trim().replace(/\s+/g, ' ');
  const words = clean
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const meaningful = words.filter(
    (w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()),
  );
  const keywords = meaningful.length > 0 ? meaningful : words;

  const titleCase = clean
    .split(' ')
    .map((word, idx) => {
      if (idx > 0 && STOP_WORDS.has(word.toLowerCase())) {
        return word.toLowerCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');

  const primaryKeyword = (keywords[0] || clean || 'Creator').replace(/[^\p{L}\p{N}]/gu, '');
  const secondaryKeyword = (keywords[1] || keywords[0] || 'Studio').replace(/[^\p{L}\p{N}]/gu, '');

  const slug = clean
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64) || 'creative-guide';

  const compactTag = keywords
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('')
    .replace(/[^a-zA-Z0-9]/g, '') || 'CreatorHub';

  return {
    raw: rawInput,
    clean,
    titleCase,
    keywords: keywords.map((k) => k.toLowerCase()),
    primaryKeyword:
      primaryKeyword.charAt(0).toUpperCase() + primaryKeyword.slice(1).toLowerCase(),
    secondaryKeyword:
      secondaryKeyword.charAt(0).toUpperCase() + secondaryKeyword.slice(1).toLowerCase(),
    slug,
    compactTag,
  };
}

export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
