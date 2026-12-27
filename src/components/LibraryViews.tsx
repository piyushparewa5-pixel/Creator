import {
  ArrowRight,
  Clock,
  Copy,
  Download,
  Edit3,
  FolderKanban,
  Moon,
  Share2,
  Star,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import {
  GeneratedResult,
  HistoryItem,
  SavedProject,
  ToolId,
  UserPreferences,
} from '../types/creator';
import {
  copyTextToClipboard,
  downloadJsonFile,
  downloadTextFile,
  formatRelativeDate,
  shareContent,
} from '../utils/exportHelpers';
import { ToolIcon } from './ToolIcon';

// ---------------------------------------------------------------------------
// FAVORITES VIEW
// ---------------------------------------------------------------------------

interface FavoritesViewProps {
  favoriteTools: ToolId[];
  onToggleFavorite: (toolId: ToolId) => void;
  onOpenTool: (toolId: ToolId) => void;
  onBrowseAll: () => void;
}

export function FavoritesView({
  favoriteTools,
  onToggleFavorite,
  onOpenTool,
  onBrowseAll,
}: FavoritesViewProps) {
  const favTools = TOOLS_CATALOG.filter((t) => favoriteTools.includes(t.id));

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Favorite Tools
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Quick-access creative studios pinned to your browser workspace.
        </p>
      </div>

      {favTools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {favTools.map((tool) => (
            <article
              key={tool.id}
              className="flex flex-col justify-between rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09]"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${tool.accentGradient} text-white`}
                  >
                    <ToolIcon name={tool.iconName} className="w-5 h-5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(tool.id)}
                    aria-label={`Remove ${tool.name} from favorites`}
                    className="h-9 w-9 flex items-center justify-center rounded-lg text-amber-500 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                  >
                    <Star className="w-4 h-4 fill-amber-400" />
                  </button>
                </div>

                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1">
                  {tool.category}
                </p>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  {tool.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  {tool.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500"
              >
                Launch Tool
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl p-10 text-center studio-glass border border-slate-200 dark:border-white/[0.09] space-y-3">
          <Star className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No favorite tools pinned yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Click the star icon on any tool card to pin it here and in your sidebar for instant access.
          </p>
          <button
            type="button"
            onClick={onBrowseAll}
            className="h-10 px-4 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-500"
          >
            Browse All Tools
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RECENT HISTORY VIEW
// ---------------------------------------------------------------------------

interface HistoryViewProps {
  history: HistoryItem[];
  onOpenResultInStudio: (result: GeneratedResult) => void;
  onSaveProject: (result: GeneratedResult) => void;
  onDeleteItem: (id: string) => void;
  onClearHistory: () => void;
  onBrowseTools: () => void;
  onNotify: (msg: string) => void;
}

export function HistoryView({
  history,
  onOpenResultInStudio,
  onSaveProject,
  onDeleteItem,
  onClearHistory,
  onBrowseTools,
  onNotify,
}: HistoryViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Recently Generated Content
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Last {history.length} creations stored locally in your browser.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                    onNotify('History cleared.');
                  }}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="h-9 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear History
              </button>
            )}
          </div>
        )}
      </div>

      {history.length > 0 ? (
        <div className="space-y-3">
          {history.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.result.toolName} · {formatRelativeDate(item.result.createdAt)}
                </p>
                <h2 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate">
                  {item.result.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                  {item.result.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenResultInStudio(item.result)}
                  className="h-9 px-3.5 rounded-xl text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Open in Studio
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await copyTextToClipboard(item.result.plainText);
                    onNotify('Copied to clipboard.');
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(item.result.title, item.result.plainText);
                    onNotify('Downloaded TXT.');
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  TXT
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveProject(item.result);
                    onNotify('Saved to Projects.');
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                >
                  Save Project
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  aria-label="Delete history entry"
                  className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl p-10 text-center studio-glass border border-slate-200 dark:border-white/[0.09] space-y-3">
          <Clock className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No generation history yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Every script, story, title batch, or prompt you generate will appear here for fast copy or re-export.
          </p>
          <button
            type="button"
            onClick={onBrowseTools}
            className="h-10 px-4 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-500"
          >
            Start Creating
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// SAVED PROJECTS VIEW
// ---------------------------------------------------------------------------

interface SavedProjectsViewProps {
  projects: SavedProject[];
  onOpenResultInStudio: (result: GeneratedResult) => void;
  onUpdateProject: (
    id: string,
    updates: Partial<Pick<SavedProject, 'projectTitle' | 'notes'>>,
  ) => void;
  onDeleteProject: (id: string) => void;
  onBrowseTools: () => void;
  onNotify: (msg: string) => void;
}

export function SavedProjectsView({
  projects,
  onOpenResultInStudio,
  onUpdateProject,
  onDeleteProject,
  onBrowseTools,
  onNotify,
}: SavedProjectsViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Saved Projects
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Your permanent creative library stored locally in this browser.
        </p>
      </div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {project.result.toolName} · Saved {formatRelativeDate(project.savedAt)}
                </p>

                {editingId === project.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-lg text-sm bg-white dark:bg-[#0B0D14] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (editTitle.trim()) {
                          onUpdateProject(project.id, { projectTitle: editTitle.trim() });
                        }
                        setEditingId(null);
                        onNotify('Project renamed.');
                      }}
                      className="h-9 px-3 rounded-lg text-xs font-semibold bg-indigo-600 text-white"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {project.projectTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(project.id);
                        setEditTitle(project.projectTitle);
                      }}
                      aria-label="Rename project"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {project.result.summary}
                </p>

                <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-3 leading-relaxed bg-slate-50 dark:bg-white/[0.03] rounded-xl p-3 border border-slate-200/70 dark:border-white/[0.05]">
                  {project.result.plainText}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.07]">
                <button
                  type="button"
                  onClick={() => onOpenResultInStudio(project.result)}
                  className="h-9 px-3.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Open in Studio
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await copyTextToClipboard(project.result.plainText);
                    onNotify('Copied project text.');
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile(project.projectTitle, project.result.plainText);
                    onNotify('Downloaded TXT.');
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  TXT
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await shareContent(project.projectTitle, project.result.plainText);
                    if (res !== 'failed') {
                      onNotify(res === 'shared' ? 'Shared project.' : 'Copied share text.');
                    }
                  }}
                  aria-label="Share project"
                  className="h-9 w-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteProject(project.id);
                    onNotify('Project deleted.');
                  }}
                  aria-label="Delete project"
                  className="h-9 w-9 ml-auto flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl p-10 text-center studio-glass border border-slate-200 dark:border-white/[0.09] space-y-3">
          <FolderKanban className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No saved projects yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Click "Save Project" after generating any script, story, title pack, or thumbnail prompt to keep it organized here.
          </p>
          <button
            type="button"
            onClick={onBrowseTools}
            className="h-10 px-4 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-500"
          >
            Explore Creative Tools
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// PREFERENCES VIEW
// ---------------------------------------------------------------------------

interface PreferencesViewProps {
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
  onResetAll: () => void;
  onNotify: (msg: string) => void;
}

export function PreferencesView({
  preferences,
  onUpdatePreferences,
  onExportBackup,
  onImportBackup,
  onResetAll,
  onNotify,
}: PreferencesViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportBackup(String(reader.result || ''));
      onNotify(ok ? 'Backup restored successfully.' : 'Invalid backup JSON file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6 animate-enter">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          User Preferences
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Customize your studio defaults, theme, and local browser backups.
        </p>
      </div>

      {/* Appearance & Defaults */}
      <div className="rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Interface Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Switch between dark obsidian studio mode and crisp daylight mode.
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.09]">
            <button
              type="button"
              onClick={() => onUpdatePreferences({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                preferences.theme === 'dark'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
            <button
              type="button"
              onClick={() => onUpdatePreferences({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                preferences.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="pref-language"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Default Script Language
            </label>
            <select
              id="pref-language"
              value={preferences.defaultLanguage}
              onChange={(e) =>
                onUpdatePreferences({ defaultLanguage: e.target.value })
              }
              className="w-full h-10 px-3 rounded-xl text-sm bg-white dark:bg-[#111524] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white"
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="Hindi">Hindi</option>
              <option value="French">French</option>
              <option value="Portuguese">Portuguese</option>
              <option value="German">German</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="pref-niche"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Default Content Niche
            </label>
            <select
              id="pref-niche"
              value={preferences.defaultNiche}
              onChange={(e) =>
                onUpdatePreferences({ defaultNiche: e.target.value })
              }
              className="w-full h-10 px-3 rounded-xl text-sm bg-white dark:bg-[#111524] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white"
            >
              <option value="Tech & AI">Tech &amp; Software</option>
              <option value="Gaming">Gaming &amp; Esports</option>
              <option value="Finance & Business">Finance &amp; Business</option>
              <option value="Fitness & Health">Fitness &amp; Health</option>
              <option value="True Crime & Mystery">True Crime &amp; Mystery</option>
              <option value="Lifestyle & Productivity">Productivity &amp; Lifestyle</option>
              <option value="Education & Science">Science &amp; Education</option>
              <option value="Entertainment & Challenges">Entertainment &amp; Challenges</option>
            </select>
          </div>
        </div>

        <label className="pt-5 border-t border-slate-200 dark:border-white/[0.07] flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              Auto-save recently generated content
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically logs up to 50 recent outputs in your browser history.
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.autoSaveHistory}
            onChange={(e) =>
              onUpdatePreferences({ autoSaveHistory: e.target.checked })
            }
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
        </label>
      </div>

      {/* Backup & Reset */}
      <div className="rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Local Data Backup &amp; Portability
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Export your saved projects, favorites, and history as JSON or restore them on another browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              downloadJsonFile('viralboost-studio-backup.json', onExportBackup());
              onNotify('Backup JSON downloaded.');
            }}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500"
          >
            <Download className="w-3.5 h-3.5" />
            Export Backup JSON
          </button>

          <label className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import Backup JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>

          {confirmReset ? (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  onNotify('All local data cleared.');
                }}
                className="h-10 px-3.5 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
              >
                Confirm Erase Everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-10 px-3 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-medium border border-red-200 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 ml-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Local Data
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
