import { CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AllToolsView } from './components/AllToolsView';
import {
  AboutView,
  ContactView,
  CookieConsentBanner,
  DisclaimerView,
  GuidesView,
  PrivacyPolicyView,
  TermsView,
} from './components/EditorialAndLegalViews';
import { HomeDashboard } from './components/HomeDashboard';
import {
  FavoritesView,
  HistoryView,
  PreferencesView,
  SavedProjectsView,
} from './components/LibraryViews';
import { AuthModal, PricingView } from './components/PricingAndAuthViews';
import { Sidebar } from './components/Sidebar';
import { ToolWorkspace } from './components/ToolWorkspace';
import { TopBar } from './components/TopBar';
import { CREATOR_GUIDES } from './data/editorialContent';
import { TOOLS_CATALOG } from './data/toolsCatalog';
import { useAccountQuota } from './hooks/useAccountQuota';
import { useCreatorStorage } from './hooks/useCreatorStorage';
import { GeneratedResult, NavSection, ToolId } from './types/creator';

interface ParsedRoute {
  section: NavSection;
  toolId: ToolId;
  guideSlug: string | null;
}

const VALID_SECTIONS: NavSection[] = [
  'home',
  'tools',
  'guides',
  'pricing',
  'favorites',
  'history',
  'projects',
  'preferences',
  'about',
  'contact',
  'privacy-policy',
  'terms',
  'disclaimer',
];

function parseRouteSegment(rawPath: string): ParsedRoute {
  const cleaned = rawPath.replace(/^\/+|\/+$/g, '');
  if (!cleaned) {
    return { section: 'home', toolId: 'youtube-script', guideSlug: null };
  }

  if (cleaned.startsWith('tool/')) {
    const id = cleaned.slice(5) as ToolId;
    const exists = TOOLS_CATALOG.some((t) => t.id === id);
    if (exists) {
      return { section: 'tool', toolId: id, guideSlug: null };
    }
  }

  if (cleaned.startsWith('guides/')) {
    const slug = cleaned.slice(7);
    const guideExists = CREATOR_GUIDES.some((g) => g.slug === slug);
    if (guideExists) {
      return { section: 'guides', toolId: 'youtube-script', guideSlug: slug };
    }
    return { section: 'guides', toolId: 'youtube-script', guideSlug: null };
  }

  if (VALID_SECTIONS.includes(cleaned as NavSection)) {
    return {
      section: cleaned as NavSection,
      toolId: 'youtube-script',
      guideSlug: null,
    };
  }

  return { section: 'home', toolId: 'youtube-script', guideSlug: null };
}

function parseAppRoute(): ParsedRoute {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    return parseRouteSegment(hash.slice(1));
  }
  return parseRouteSegment(window.location.pathname);
}

function getRoutePath(
  section: NavSection,
  toolId?: ToolId,
  guideSlug?: string | null,
): string {
  if (section === 'home') return '/';
  if (section === 'tool' && toolId) return `/tool/${toolId}`;
  if (section === 'guides' && guideSlug) return `/guides/${guideSlug}`;
  return `/${section}`;
}

function upsertHeadMeta(
  selector: string,
  createElement: () => HTMLElement,
  applyAttrs: (el: HTMLElement) => void,
) {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) {
    el = createElement();
    document.head.appendChild(el);
  }
  applyAttrs(el);
}

export default function App() {
  const initialRoute = parseAppRoute();
  const [activeSection, setActiveSection] = useState<NavSection>(initialRoute.section);
  const [activeToolId, setActiveToolId] = useState<ToolId>(initialRoute.toolId);
  const [selectedGuideSlug, setSelectedGuideSlug] = useState<string | null>(
    initialRoute.guideSlug,
  );
  const [prefillInputs, setPrefillInputs] = useState<Record<string, string | boolean> | null>(null);
  const [initialResult, setInitialResult] = useState<GeneratedResult | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [cookieBannerForceOpen, setCookieBannerForceOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    reason: 'login' | 'quota';
  }>({ open: false, reason: 'login' });

  const {
    favoriteTools,
    history,
    projects,
    preferences,
    toggleFavoriteTool,
    addHistoryItem,
    deleteHistoryItem,
    clearHistory,
    saveProject,
    updateProject,
    deleteProject,
    updatePreferences,
    toggleTheme,
    exportBackupJson,
    importBackupJson,
    resetAllLocalData,
  } = useCreatorStorage();

  const {
    user,
    authBusy,
    account,
    planTier,
    usedToday,
    dailyLimit,
    remainingToday,
    canGenerate,
    cloudProjects,
    signInWithGoogle,
    signOutUser,
    recordGenerationUsage,
    updateSubscriptionPlan,
    saveCloudProject,
    renameCloudProject,
    deleteCloudProject,
  } = useAccountQuota();

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const syncFromUrl = () => {
      const parsed = parseAppRoute();
      setActiveSection(parsed.section);
      setSelectedGuideSlug(parsed.guideSlug);
      if (parsed.section === 'tool') {
        setActiveToolId(parsed.toolId);
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Update SEO document.title, description, canonical, and robots meta tags dynamically
  useEffect(() => {
    const activeTool = TOOLS_CATALOG.find((t) => t.id === activeToolId);
    const activeGuide = selectedGuideSlug
      ? CREATOR_GUIDES.find((g) => g.slug === selectedGuideSlug)
      : null;

    const titles: Record<NavSection, string> = {
      home: 'ViralBoost Studio – Free Viral Scripts, Titles & View Growth Tools',
      tools: 'All 11 Creator Tools – ViralBoost Studio',
      guides: activeGuide
        ? `${activeGuide.title} – ViralBoost Studio`
        : 'Creator Guides & Playbooks – ViralBoost Studio',
      pricing: 'Plans, Free Quotas & Pro Subscription – ViralBoost Studio',
      favorites: 'Favorite Tools – ViralBoost Studio',
      history: 'Recently Generated Content – ViralBoost Studio',
      projects: 'Saved Projects – ViralBoost Studio',
      preferences: 'Preferences & Backup – ViralBoost Studio',
      about: 'About Us & Editorial Standards – ViralBoost Studio',
      contact: 'Contact Us – ViralBoost Studio',
      'privacy-policy': 'Privacy Policy – ViralBoost Studio',
      terms: 'Terms of Service – ViralBoost Studio',
      disclaimer: 'Disclaimer – ViralBoost Studio',
      tool: `${activeTool?.name || 'Creator Studio'} – ViralBoost Studio`,
    };

    const descriptions: Record<NavSection, string> = {
      home: 'ViralBoost Studio offers 11 free creator tools and playbooks for YouTube scripts, viral titles, multi-chapter stories, captions, business names, and thumbnail concepts.',
      tools: 'Browse all 11 browser-native creative generators for video scripting, packaging, fiction writing, social captions, and brand concepts.',
      guides: activeGuide
        ? activeGuide.summary
        : 'Research-backed creator playbooks on YouTube script retention, ethical click-through titles, thumbnail composition, and brand naming.',
      pricing: 'Compare Guest (3 free/day), Free Google Account (10 free/day + cloud sync), and Pro Creator plans on ViralBoost Studio.',
      favorites: 'Your pinned favorite ViralBoost Studio tools.',
      history: 'Your recent local studio generations.',
      projects: 'Your saved ViralBoost Studio creator projects.',
      preferences: 'Customize ViralBoost Studio theme, defaults, and JSON backup exports.',
      about: 'Learn about ViralBoost Studio mission, transparent browser-side workflows, and editorial standards.',
      contact: 'Contact ViralBoost Studio for feedback, bug reports, editorial updates, or privacy and data deletion inquiries.',
      'privacy-policy': 'Read how ViralBoost Studio handles browser storage, optional Google Sign-In, Firebase Firestore, cookies, and Google AdSense advertising policies.',
      terms: 'Terms of Service for using ViralBoost Studio generators, guides, free quotas, and commercial output rights.',
      disclaimer: 'Editorial, performance, and trademark disclaimer for ViralBoost Studio creative tools and guides.',
      tool: activeTool?.description || 'Interactive creator workspace tool on ViralBoost Studio.',
    };

    document.title = titles[activeSection];

    const routePath = getRoutePath(activeSection, activeToolId, selectedGuideSlug);
    const canonicalUrl = `${window.location.origin}${routePath}`;
    const isPrivateWorkspace =
      activeSection === 'favorites' ||
      activeSection === 'history' ||
      activeSection === 'projects' ||
      activeSection === 'preferences';

    upsertHeadMeta(
      'link[rel="canonical"]',
      () => {
        const link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        return link;
      },
      (el) => el.setAttribute('href', canonicalUrl),
    );

    upsertHeadMeta(
      'meta[name="description"]',
      () => {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        return meta;
      },
      (el) => el.setAttribute('content', descriptions[activeSection]),
    );

    upsertHeadMeta(
      'meta[property="og:title"]',
      () => {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'og:title');
        return meta;
      },
      (el) => el.setAttribute('content', titles[activeSection]),
    );

    upsertHeadMeta(
      'meta[property="og:description"]',
      () => {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'og:description');
        return meta;
      },
      (el) => el.setAttribute('content', descriptions[activeSection]),
    );

    upsertHeadMeta(
      'meta[name="twitter:title"]',
      () => {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'twitter:title');
        return meta;
      },
      (el) => el.setAttribute('content', titles[activeSection]),
    );

    upsertHeadMeta(
      'meta[name="twitter:description"]',
      () => {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'twitter:description');
        return meta;
      },
      (el) => el.setAttribute('content', descriptions[activeSection]),
    );

    upsertHeadMeta(
      'meta[name="robots"]',
      () => {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        return meta;
      },
      (el) =>
        el.setAttribute(
          'content',
          isPrivateWorkspace ? 'noindex, follow' : 'index, follow',
        ),
    );
  }, [activeSection, activeToolId, selectedGuideSlug]);

  const pushRoute = useCallback(
    (section: NavSection, toolId?: ToolId, guideSlug?: string | null) => {
      const targetPath = getRoutePath(section, toolId, guideSlug);
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState({}, '', targetPath);
      }
    },
    [],
  );

  const navigateTo = useCallback(
    (section: NavSection, toolId?: ToolId) => {
      setActiveSection(section);
      if (toolId) {
        setActiveToolId(toolId);
      }
      setSelectedGuideSlug(null);
      setPrefillInputs(null);
      setInitialResult(null);

      pushRoute(section, toolId, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRoute],
  );

  const openGuide = useCallback(
    (slug: string | null) => {
      setActiveSection('guides');
      setSelectedGuideSlug(slug);
      setPrefillInputs(null);
      setInitialResult(null);
      pushRoute('guides', undefined, slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRoute],
  );

  const openTool = useCallback(
    (toolId: ToolId, prefill?: Record<string, string | boolean>) => {
      setActiveToolId(toolId);
      setActiveSection('tool');
      setSelectedGuideSlug(null);
      setPrefillInputs(prefill || null);
      setInitialResult(null);
      pushRoute('tool', toolId, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRoute],
  );

  const openResultInStudio = useCallback(
    (result: GeneratedResult) => {
      setActiveToolId(result.toolId);
      setActiveSection('tool');
      setSelectedGuideSlug(null);
      setPrefillInputs(result.inputs);
      setInitialResult(result);
      pushRoute('tool', result.toolId, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushRoute],
  );

  const combinedProjects = user ? [...cloudProjects, ...projects] : projects;
  const cloudProjectIds = new Set(cloudProjects.map((p) => p.id));

  const handleSaveProject = useCallback(
    async (result: GeneratedResult, customTitle?: string) => {
      if (user) {
        await saveCloudProject(result, customTitle);
      } else {
        saveProject(result, customTitle);
      }
    },
    [user, saveCloudProject, saveProject],
  );

  const handleUpdateProject = useCallback(
    (id: string, updates: { projectTitle?: string; notes?: string }) => {
      if (cloudProjectIds.has(id) && updates.projectTitle) {
        void renameCloudProject(id, updates.projectTitle);
      } else {
        updateProject(id, updates);
      }
    },
    [cloudProjectIds, renameCloudProject, updateProject],
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      if (cloudProjectIds.has(id)) {
        void deleteCloudProject(id);
      } else {
        deleteProject(id);
      }
    },
    [cloudProjectIds, deleteCloudProject, deleteProject],
  );

  const activeTool = TOOLS_CATALOG.find((t) => t.id === activeToolId);
  const pageTitleMap: Record<NavSection, string> = {
    home: 'Creator Dashboard',
    tools: 'All Creative Tools',
    guides: 'Creator Guides',
    pricing: 'Plans & Billing',
    favorites: 'Favorites',
    history: 'Recent History',
    projects: 'Saved Projects',
    preferences: 'Preferences & Local Backup',
    about: 'About Us',
    contact: 'Contact Us',
    'privacy-policy': 'Privacy Policy',
    terms: 'Terms of Service',
    disclaimer: 'Disclaimer',
    tool: activeTool ? activeTool.name : 'Studio',
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#07080D] text-slate-900 dark:text-slate-100 relative overflow-x-hidden">
      {/* Subtle Ambient Purple/Blue Gradient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-violet-600/10 dark:bg-violet-600/12 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-600/10 dark:bg-blue-600/12 blur-3xl" />
      </div>

      {/* Sidebar */}
      <Sidebar
        activeSection={activeSection}
        activeToolId={activeToolId}
        favoriteTools={favoriteTools}
        historyCount={history.length}
        projectsCount={combinedProjects.length}
        user={user}
        planTier={planTier}
        usedToday={usedToday}
        dailyLimit={dailyLimit}
        authBusy={authBusy}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={navigateTo}
        onOpenAuth={() => setAuthModalState({ open: true, reason: 'login' })}
        onSignOut={async () => {
          await signOutUser();
          notify('Signed out.');
        }}
      />

      {/* Main Content Shell */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <TopBar
          pageTitle={pageTitleMap[activeSection]}
          theme={preferences.theme}
          user={user}
          planTier={planTier}
          onToggleTheme={toggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigateTo}
          onOpenAuth={() => setAuthModalState({ open: true, reason: 'login' })}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeSection === 'home' && (
            <HomeDashboard
              favoriteTools={favoriteTools}
              history={history}
              projectsCount={combinedProjects.length}
              onToggleFavorite={toggleFavoriteTool}
              onOpenTool={openTool}
              onNavigate={navigateTo}
              onOpenGuide={openGuide}
              onOpenHistoryItem={(item) => openResultInStudio(item.result)}
            />
          )}

          {activeSection === 'tools' && (
            <AllToolsView
              favoriteTools={favoriteTools}
              initialSearch={searchQuery}
              onToggleFavorite={toggleFavoriteTool}
              onOpenTool={(id) => openTool(id)}
            />
          )}

          {activeSection === 'guides' && (
            <GuidesView
              selectedGuideSlug={selectedGuideSlug}
              onSelectGuide={openGuide}
              onOpenTool={(id) => openTool(id)}
            />
          )}

          {activeSection === 'pricing' && (
            <PricingView
              user={user}
              planTier={planTier}
              billingCycle={account?.billingCycle || 'monthly'}
              usedToday={usedToday}
              dailyLimit={dailyLimit}
              authBusy={authBusy}
              onSignIn={signInWithGoogle}
              onSelectProPlan={(cycle) =>
                updateSubscriptionPlan('pro', cycle, 'active')
              }
              onCancelProPlan={() =>
                updateSubscriptionPlan('free', account?.billingCycle || 'monthly', 'canceled')
              }
              onNotify={notify}
            />
          )}

          {activeSection === 'tool' && (
            <ToolWorkspace
              toolId={activeToolId}
              prefillInputs={prefillInputs}
              initialResult={initialResult}
              preferences={preferences}
              isFavorite={favoriteTools.includes(activeToolId)}
              planTier={planTier}
              canGenerate={canGenerate}
              remainingToday={remainingToday}
              dailyLimit={dailyLimit}
              onToggleFavorite={toggleFavoriteTool}
              onGenerated={addHistoryItem}
              onRecordUsage={() => void recordGenerationUsage()}
              onQuotaBlocked={() =>
                setAuthModalState({ open: true, reason: 'quota' })
              }
              onSaveProject={(res, title) => void handleSaveProject(res, title)}
              onBackToTools={() => navigateTo('tools')}
              onSwitchTool={(id) => openTool(id)}
              onNotify={notify}
            />
          )}

          {activeSection === 'favorites' && (
            <FavoritesView
              favoriteTools={favoriteTools}
              onToggleFavorite={toggleFavoriteTool}
              onOpenTool={(id) => openTool(id)}
              onBrowseAll={() => navigateTo('tools')}
            />
          )}

          {activeSection === 'history' && (
            <HistoryView
              history={history}
              onOpenResultInStudio={openResultInStudio}
              onSaveProject={(res) => void handleSaveProject(res)}
              onDeleteItem={deleteHistoryItem}
              onClearHistory={clearHistory}
              onBrowseTools={() => navigateTo('tools')}
              onNotify={notify}
            />
          )}

          {activeSection === 'projects' && (
            <SavedProjectsView
              projects={combinedProjects}
              onOpenResultInStudio={openResultInStudio}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
              onBrowseTools={() => navigateTo('tools')}
              onNotify={notify}
            />
          )}

          {activeSection === 'preferences' && (
            <PreferencesView
              preferences={preferences}
              onUpdatePreferences={updatePreferences}
              onExportBackup={exportBackupJson}
              onImportBackup={importBackupJson}
              onResetAll={resetAllLocalData}
              onNotify={notify}
            />
          )}

          {activeSection === 'about' && <AboutView onNavigate={navigateTo} />}

          {activeSection === 'contact' && <ContactView onNotify={notify} />}

          {activeSection === 'privacy-policy' && (
            <PrivacyPolicyView
              onOpenCookieSettings={() => setCookieBannerForceOpen(true)}
            />
          )}

          {activeSection === 'terms' && <TermsView />}

          {activeSection === 'disclaimer' && <DisclaimerView />}
        </main>

        {/* Global Site Compliance Footer (Visible on Every Page) */}
        <footer className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 border-t border-slate-200 dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <p className="font-display font-semibold text-sm text-slate-900 dark:text-white">
              ViralBoost Studio
            </p>
            <p>
              © {new Date().getFullYear()} ViralBoost Studio · Creative studio, usage plans &amp; editorial guides.
            </p>
          </div>

          <nav aria-label="Legal and Navigation Links" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="/tools"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('tools');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              All Tools
            </a>
            <a
              href="/guides"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('guides');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Creator Guides
            </a>
            <a
              href="/pricing"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('pricing');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Plans &amp; Pricing
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('about');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              About Us
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('contact');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Contact
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('privacy-policy');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('terms');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="/disclaimer"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('disclaimer');
              }}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Disclaimer
            </a>
            <button
              type="button"
              onClick={() => setCookieBannerForceOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Cookie Settings
            </button>
          </nav>
        </footer>
      </div>

      {/* Auth & Quota Upgrade Modal */}
      <AuthModal
        open={authModalState.open}
        reason={authModalState.reason}
        user={user}
        authBusy={authBusy}
        onClose={() => setAuthModalState((s) => ({ ...s, open: false }))}
        onSignIn={async () => {
          const ok = await signInWithGoogle();
          if (ok) notify('Signed in with Google.');
          return ok;
        }}
        onOpenPricing={() => navigateTo('pricing')}
      />

      {/* Cookie & Storage Notice */}
      <CookieConsentBanner
        forceOpen={cookieBannerForceOpen}
        onClose={() => setCookieBannerForceOpen(false)}
        onOpenPrivacy={() => navigateTo('privacy-policy')}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium shadow-xl border border-white/10 dark:border-slate-200 animate-enter"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
