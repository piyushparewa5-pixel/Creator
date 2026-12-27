import { ArrowRight, Search, Star } from 'lucide-react';
import { useState } from 'react';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { ToolCategory, ToolId } from '../types/creator';
import { ToolIcon } from './ToolIcon';

interface AllToolsViewProps {
  favoriteTools: ToolId[];
  initialSearch?: string;
  onToggleFavorite: (toolId: ToolId) => void;
  onOpenTool: (toolId: ToolId) => void;
}

const CATEGORIES: ('All' | ToolCategory)[] = [
  'All',
  'Video & YouTube',
  'Stories & Writing',
  'Social & Growth',
  'Branding & Prompts',
];

export function AllToolsView({
  favoriteTools,
  initialSearch = '',
  onToggleFavorite,
  onOpenTool,
}: AllToolsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ToolCategory>('All');
  const [localSearch, setLocalSearch] = useState(initialSearch);

  const filteredTools = TOOLS_CATALOG.filter((tool) => {
    const matchesCat =
      selectedCategory === 'All' || tool.category === selectedCategory;
    const q = localSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-8 animate-enter">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          All Creative Tools
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {TOOLS_CATALOG.length} free local-first generators ready for scripts, stories, titles, captions, and branding.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter tools by category"
          className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08]"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by name or keyword..."
            aria-label="Filter tools"
            className="w-full h-10 pl-10 pr-3.5 rounded-xl text-sm bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.09] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/70"
          />
        </div>
      </div>

      {/* Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTools.map((tool) => {
            const isFav = favoriteTools.includes(tool.id);
            return (
              <article
                key={tool.id}
                className="group flex flex-col justify-between rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] hover:border-indigo-500/40 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() => onOpenTool(tool.id)}
                      aria-label={`Open ${tool.name}`}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tool.accentGradient} text-white shadow-sm`}
                    >
                      <ToolIcon name={tool.iconName} className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite(tool.id)}
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>

                  <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                    {tool.category}
                    {tool.isTrending ? ' · Trending' : ''}
                    {tool.isNew ? ' · New' : ''}
                  </p>

                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    <button
                      type="button"
                      onClick={() => onOpenTool(tool.id)}
                      className="text-left hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                    >
                      {tool.name}
                    </button>
                  </h2>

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
          })}
        </div>
      ) : (
        <div className="rounded-2xl p-10 text-center studio-glass border border-slate-200 dark:border-white/[0.09] space-y-3">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No matching tools found
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Try clearing your filter or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setLocalSearch('');
            }}
            className="h-10 px-4 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-500"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
