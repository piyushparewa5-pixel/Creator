import { User } from 'firebase/auth';
import {
  BookOpenCheck,
  Clock,
  Crown,
  FolderKanban,
  Grid2x2,
  Home,
  LogIn,
  LogOut,
  Settings,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { NavSection, PlanTier, ToolId } from '../types/creator';
import { ToolIcon } from './ToolIcon';

interface SidebarProps {
  activeSection: NavSection;
  activeToolId: ToolId;
  favoriteTools: ToolId[];
  historyCount: number;
  projectsCount: number;
  user: User | null;
  planTier: PlanTier;
  usedToday: number;
  dailyLimit: number;
  authBusy: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (section: NavSection, toolId?: ToolId) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function Sidebar({
  activeSection,
  activeToolId,
  favoriteTools,
  historyCount,
  projectsCount,
  user,
  planTier,
  usedToday,
  dailyLimit,
  authBusy,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onOpenAuth,
  onSignOut,
}: SidebarProps) {
  const navItems: {
    id: NavSection;
    label: string;
    icon: typeof Home;
    count?: number;
  }[] = [
    { id: 'home', label: 'Home Dashboard', icon: Home },
    { id: 'tools', label: 'All Tools', icon: Grid2x2, count: TOOLS_CATALOG.length },
    { id: 'guides', label: 'Creator Guides', icon: BookOpenCheck },
    { id: 'pricing', label: 'Plans & Billing', icon: Crown },
    { id: 'favorites', label: 'Favorites', icon: Star, count: favoriteTools.length },
    { id: 'history', label: 'Recent History', icon: Clock, count: historyCount },
    { id: 'projects', label: 'Saved Projects', icon: FolderKanban, count: projectsCount },
    { id: 'preferences', label: 'Preferences', icon: Settings },
  ];

  const favDefinitions = TOOLS_CATALOG.filter((t) => favoriteTools.includes(t.id));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0B0D14] border-r border-slate-200 dark:border-white/[0.08]">
      {/* Brand Zone */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-white/[0.08]">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            ViralBoost Studio
          </span>
        </a>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary Workspace" className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const href = item.id === 'home' ? '/' : `/${item.id}`;
            return (
              <a
                key={item.id}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/12 to-blue-600/12 text-indigo-700 dark:text-white border border-indigo-500/25'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-indigo-600 dark:text-indigo-400' : ''
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    {item.count}
                  </span>
                )}
              </a>
            );
          })}
        </div>

        {/* Pinned Favorite Tools */}
        {favDefinitions.length > 0 && (
          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.07]">
            <p className="px-3 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Pinned Tools
            </p>
            <div className="space-y-1">
              {favDefinitions.slice(0, 6).map((tool) => {
                const isToolActive =
                  activeSection === 'tool' && activeToolId === tool.id;
                return (
                  <a
                    key={tool.id}
                    href={`/tool/${tool.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('tool', tool.id);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isToolActive
                        ? 'bg-indigo-600/15 text-indigo-700 dark:text-white font-medium'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <ToolIcon name={tool.iconName} className="w-4 h-4 shrink-0 text-indigo-500 dark:text-indigo-400" />
                    <span className="truncate">{tool.shortName}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Account & Daily Quota Panel */}
      <div className="p-4 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-900 dark:text-white truncate">
              {user ? user.displayName || user.email || 'Creator' : 'Guest Session'}
            </span>
            <span className="text-indigo-600 dark:text-indigo-400 font-medium shrink-0">
              {planTier === 'pro' ? 'Pro' : planTier === 'free' ? 'Free' : 'Guest'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {dailyLimit === Infinity
              ? `Unlimited daily runs (${usedToday} today)`
              : `${usedToday}/${dailyLimit} daily free runs used`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onNavigate('pricing');
                  onCloseMobile();
                }}
                className="flex-1 h-9 px-3 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap"
              >
                {planTier === 'pro' ? 'Manage Plan' : 'Upgrade Pro'}
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                aria-label="Sign out"
                className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => {
                onOpenAuth();
                onCloseMobile();
              }}
              className="w-full h-9 px-3 rounded-lg text-xs font-semibold bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500 flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In (10 Free/Day)
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
