import {
  ArrowRight,
  ChevronDown,
  Clock,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { CREATOR_GUIDES } from '../data/editorialContent';
import {
  FAQ_ITEMS,
  getDailyChallenge,
  TOOLS_CATALOG,
} from '../data/toolsCatalog';
import { HistoryItem, NavSection, ToolDefinition, ToolId } from '../types/creator';
import { formatRelativeDate } from '../utils/exportHelpers';
import { ToolIcon } from './ToolIcon';
import { VisualExamplesSection } from './VisualExamplesSection';

interface HomeDashboardProps {
  favoriteTools: ToolId[];
  history: HistoryItem[];
  projectsCount: number;
  onToggleFavorite: (toolId: ToolId) => void;
  onOpenTool: (toolId: ToolId, prefill?: Record<string, string | boolean>) => void;
  onNavigate: (section: NavSection) => void;
  onOpenGuide?: (slug: string) => void;
  onOpenHistoryItem: (item: HistoryItem) => void;
}

export function HomeDashboard({
  favoriteTools,
  history,
  projectsCount,
  onToggleFavorite,
  onOpenTool,
  onNavigate,
  onOpenGuide,
  onOpenHistoryItem,
}: HomeDashboardProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const challenge = getDailyChallenge();
  const trendingTools = TOOLS_CATALOG.filter((t) => t.isTrending);
  const newTools = TOOLS_CATALOG.filter((t) => t.isNew);
  const recentHistory = history.slice(0, 4);

  const renderToolCard = (tool: ToolDefinition) => {
    const isFav = favoriteTools.includes(tool.id);
    return (
      <article
        key={tool.id}
        className="group relative flex flex-col justify-between rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] hover:border-indigo-500/40 dark:hover:border-indigo-400/40 transition-all duration-200"
      >
        <div>
          <div className="flex items-start justify-between gap-3 mb-4">
            <button
              type="button"
              onClick={() => onOpenTool(tool.id)}
              aria-label={`Open ${tool.name}`}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tool.accentGradient} text-white shadow-sm group-hover:scale-[1.03] transition-transform`}
            >
              <ToolIcon name={tool.iconName} className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(tool.id)}
              aria-label={
                isFav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
            >
              <Star
                className={`w-4 h-4 ${
                  isFav ? 'fill-amber-400 text-amber-400' : ''
                }`}
              />
            </button>
          </div>

          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1.5">
            {tool.category}
            {tool.isNew ? ' · Recently Added' : ''}
          </p>

          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
            <button
              type="button"
              onClick={() => onOpenTool(tool.id)}
              className="text-left hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {tool.name}
            </button>
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
            {tool.description}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {tool.outputSummary}
          </span>
          <button
            type="button"
            onClick={() => onOpenTool(tool.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 whitespace-nowrap shrink-0"
          >
            Open
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-10 animate-enter">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-[#090B12] text-white">
        {!heroImgFailed && (
          <img
            src="/src/assets/images/creator_studio_obsidian_prism_1797607635944.jpg"
            alt="Obsidian prism architectural glass studio backdrop"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#07080D]/95 via-[#07080D]/80 to-indigo-950/55"
        />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs sm:text-sm font-medium text-indigo-300">
              Free Forever · Zero API Keys · 100% Browser Local
            </p>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance leading-[1.12]">
              ViralBoost Studio
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Generate YouTube scripts, 20 high-CTR titles, multi-chapter stories,
              Instagram captions, 30 video ideas, business names, and thumbnail
              prompts instantly in your browser—with zero paid subscriptions.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenTool('youtube-script')}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-indigo-950/50 transition-all whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Start YouTube Script
              </button>

              <button
                type="button"
                onClick={() => onNavigate('tools')}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 transition-colors whitespace-nowrap"
              >
                Browse All 11 Tools
              </button>
            </div>
          </div>

          {/* Workspace Summary Panel (Real localStorage numbers) */}
          <div className="lg:col-span-4 rounded-2xl bg-white/[0.05] backdrop-blur-md border border-white/12 p-5 space-y-4">
            <p className="text-xs font-medium text-slate-300">
              Your Local Studio Activity
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-2xl font-display font-bold tabular-nums text-white">
                  {TOOLS_CATALOG.length}
                </p>
                <p className="text-xs text-slate-400">Free Tools</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold tabular-nums text-white">
                  {history.length}
                </p>
                <p className="text-xs text-slate-400">Generated</p>
              </div>
              <div>
                <p className="text-2xl font-display font-bold tabular-nums text-white">
                  {projectsCount}
                </p>
                <p className="text-xs text-slate-400">Saved</p>
              </div>
            </div>
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span>{favoriteTools.length} pinned favorites</span>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="font-medium text-indigo-300 hover:text-indigo-200"
              >
                Open Projects
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Creative Challenge */}
      <section aria-labelledby="daily-challenge-heading">
        <div className="rounded-2xl p-6 sm:p-7 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              <Zap className="w-4 h-4" />
              <span>Daily Creative Challenge · {challenge.deliverable}</span>
            </div>
            <h2
              id="daily-challenge-heading"
              className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white"
            >
              {challenge.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {challenge.brief}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenTool(challenge.toolId, challenge.prefill)}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 transition-all whitespace-nowrap shrink-0"
          >
            Accept Challenge
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Trending Tools */}
      <section aria-labelledby="trending-tools-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="trending-tools-heading"
              className="font-display text-2xl font-semibold text-slate-900 dark:text-white"
            >
              Trending Tools
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Most-used studios for scripts, storytelling, and viral titles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            View all {TOOLS_CATALOG.length} tools
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {trendingTools.map(renderToolCard)}
        </div>
      </section>

      {/* Visual Creator Examples */}
      <VisualExamplesSection onTryExample={onOpenTool} />

      {/* Recently Added Tools */}
      <section aria-labelledby="new-tools-heading" className="space-y-5">
        <div>
          <h2
            id="new-tools-heading"
            className="font-display text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Recently Added Tools
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Fresh growth, branding, and prompt engineering modules ready to use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {newTools.map(renderToolCard)}
        </div>
      </section>

      {/* Recently Generated Strip */}
      <section aria-labelledby="recent-creations-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="recent-creations-heading"
            className="font-display text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Recently Generated Content
          </h2>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              Open full history
            </button>
          )}
        </div>

        {recentHistory.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenHistoryItem(item)}
                className="text-left rounded-2xl p-4 studio-glass border border-slate-200 dark:border-white/[0.09] hover:border-indigo-500/40 transition-colors flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {item.result.toolName} · {formatRelativeDate(item.result.createdAt)}
                  </p>
                  <p className="font-display font-semibold text-slate-900 dark:text-white truncate">
                    {item.result.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 truncate">
                    {item.result.summary}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-500 shrink-0" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Your generated scripts, titles, and stories will appear here automatically—saved locally in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenTool('viral-titles')}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-medium text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors whitespace-nowrap shrink-0"
            >
              Generate First Creation
            </button>
          </div>
        )}
      </section>

      {/* Featured Creator Guides */}
      <section aria-labelledby="featured-guides-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="featured-guides-heading"
              className="font-display text-2xl font-semibold text-slate-900 dark:text-white"
            >
              Creator Playbooks &amp; Guides
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              In-depth tutorials on script retention, thumbnail design, and ethical CTR packaging.
            </p>
          </div>
          <a
            href="/guides"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('guides');
            }}
            className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
          >
            Read all {CREATOR_GUIDES.length} guides
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CREATOR_GUIDES.slice(0, 3).map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] hover:border-indigo-500/40 transition-colors"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {guide.category} · {guide.readTime}
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white leading-snug">
                  <a
                    href={`/guides/${guide.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      if (onOpenGuide) {
                        onOpenGuide(guide.slug);
                      } else {
                        onNavigate('guides');
                      }
                    }}
                    className="text-left hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                  >
                    {guide.title}
                  </a>
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {guide.summary}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-white/[0.07]">
                <a
                  href={`/guides/${guide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    if (onOpenGuide) {
                      onOpenGuide(guide.slug);
                    } else {
                      onNavigate('guides');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Read Guide
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Transparency & Methodology */}
      <section aria-labelledby="methodology-heading" className="rounded-2xl p-6 sm:p-7 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <h2
              id="methodology-heading"
              className="font-display text-xl font-semibold text-slate-900 dark:text-white"
            >
              Editorial Standards &amp; How ViralBoost Studio Works
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every tool on ViralBoost Studio uses transparent, browser-side creative frameworks paired with human-edited Creator Playbooks. We focus on sustainable audience retention, honest packaging without clickbait, and clear privacy controls.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
            >
              About &amp; Methodology
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy-policy');
              }}
              className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:underline whitespace-nowrap"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section aria-labelledby="faq-heading" className="space-y-5">
        <div>
          <h2
            id="faq-heading"
            className="font-display text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            How ViralBoost Studio helps you create faster, save projects, and scale your reach.
          </p>
        </div>

        <div className="rounded-2xl studio-glass border border-slate-200 dark:border-white/[0.09] divide-y divide-slate-200 dark:divide-white/[0.07]">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <span className="font-medium text-sm sm:text-base text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
