export type ToolId =
  | 'youtube-script'
  | 'story-generator'
  | 'viral-titles'
  | 'instagram-captions'
  | 'video-ideas'
  | 'business-names'
  | 'thumbnail-prompts'
  | 'hashtags'
  | 'blog-content'
  | 'logo-concepts'
  | 'ai-prompts';

export type ToolCategory =
  | 'Video & YouTube'
  | 'Stories & Writing'
  | 'Social & Growth'
  | 'Branding & Prompts';

export type NavSection =
  | 'home'
  | 'tools'
  | 'favorites'
  | 'history'
  | 'projects'
  | 'preferences'
  | 'guides'
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms'
  | 'disclaimer'
  | 'pricing'
  | 'tool';

export type PlanTier = 'guest' | 'free' | 'pro';
export type BillingCycle = 'monthly' | 'annual';

export interface UserAccountRecord {
  uid: string;
  displayName: string;
  email: string;
  plan: 'free' | 'pro';
  billingCycle: BillingCycle;
  subscriptionStatus: 'active' | 'canceled';
  dailyUsageCount: number;
  lastUsageDate: string;
}

export interface CreatorGuide {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  relatedToolId: ToolId;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export interface ToolFieldOption {
  label: string;
  value: string;
}

export interface ToolField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'toggle';
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  helperText?: string;
  defaultValue: string | boolean;
  options?: ToolFieldOption[];
}

export interface ToolDefinition {
  id: ToolId;
  name: string;
  shortName: string;
  category: ToolCategory;
  description: string;
  outputSummary: string;
  iconName: string;
  accentGradient: string;
  isTrending?: boolean;
  isNew?: boolean;
  fields: ToolField[];
  sampleInputs: Record<string, string | boolean>;
}

export interface GeneratedSection {
  heading: string;
  subtitle?: string;
  body: string;
  listItems?: {
    title: string;
    detail?: string;
    tag?: string;
  }[];
  swatches?: {
    name: string;
    hex: string;
  }[];
}

export interface GeneratedResult {
  toolId: ToolId;
  toolName: string;
  title: string;
  summary: string;
  sections: GeneratedSection[];
  plainText: string;
  inputs: Record<string, string | boolean>;
  createdAt: string;
  seed: number;
}

export interface HistoryItem {
  id: string;
  result: GeneratedResult;
}

export interface SavedProject {
  id: string;
  projectTitle: string;
  notes: string;
  result: GeneratedResult;
  savedAt: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  defaultLanguage: string;
  defaultNiche: string;
  autoSaveHistory: boolean;
}

export interface DailyChallenge {
  title: string;
  brief: string;
  toolId: ToolId;
  prefill: Record<string, string | boolean>;
  deliverable: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
