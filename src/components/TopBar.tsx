import { User } from 'firebase/auth';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { NavSection, PlanTier, ToolDefinition, ToolId } from '../types/creator';
import { ToolIcon } from './ToolIcon';

interface TopBarProps {
  pageTitle: string;
  theme: 'dark' | 'light';
  user: User | null;
  planTier: PlanTier;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection, toolId?: ToolId) => void;
  onOpenAuth: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function TopBar({
  pageTitle,
  theme,
  user,
  planTier,
  onToggleTheme,
  onOpenMobileMenu,
  onNavigate,
  onOpenAuth,
  searchQuery,
  onSearchChange,
}: TopBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const matchingTools: ToolDefinition[] = searchQuery.trim()
    ? TOOLS_CATALOG.filter((tool) => {
        const q = searchQuery.toLowerCase();
        return (
          tool.name.toLowerCase().includes(q) ||
          tool.category.toLowerCase().includes(q) ||
          tool.description.toLowerCase().includes(q)
        );
      }).slice(0, 6)
    : [];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] bg-white/85 dark:bg-[#07080D]/85 backdrop-blur-md">
      {/* Zone 1: Menu Trigger (mobile) + Page Context */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <p className="text-sm sm:text-base font-display font-semibold text-slate-900 dark:text-white truncate">
            {pageTitle}
          </p>
        </div>
      </div>

      {/* Zone 2: Live Tool Search */}
      <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setDropdownOpen(true);
            }}
            placeholder="Search 11 free creator tools..."
            aria-label="Search creative tools"
            className="w-full h-10 pl-10 pr-9 rounded-xl text-sm bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.09] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/70"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {dropdownOpen && searchQuery.trim() && (
          <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#10131F] shadow-xl overflow-hidden z-40">
            {matchingTools.length > 0 ? (
              <div className="py-1.5">
                {matchingTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      onNavigate('tool', tool.id);
                      setDropdownOpen(false);
                      onSearchChange('');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${tool.accentGradient} text-white`}>
                      <ToolIcon name={tool.iconName} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {tool.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.category} · {tool.outputSummary}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                No tools matched "{searchQuery}".
              </div>
            )}
          </div>
        )}
      </div>

      {/* Zone 3: Theme Switch & Primary Action */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => (user ? onNavigate('pricing') : onOpenAuth())}
          className="h-10 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 transition-all shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          {!user ? 'Sign In' : planTier === 'pro' ? 'Pro Account' : 'Upgrade Pro'}
        </button>
      </div>
    </header>
  );
}
