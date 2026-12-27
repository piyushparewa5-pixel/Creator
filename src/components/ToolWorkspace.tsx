import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Eraser,
  Lock,
  RefreshCw,
  Share2,
  Sparkles,
  Star,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { TOOL_EDITORIAL_NOTES } from '../data/editorialContent';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { runGenerator } from '../engines/generators';
import {
  GeneratedResult,
  PlanTier,
  ToolId,
  UserPreferences,
} from '../types/creator';
import {
  copyTextToClipboard,
  downloadTextFile,
  shareContent,
} from '../utils/exportHelpers';
import { ToolIcon } from './ToolIcon';

interface ToolWorkspaceProps {
  toolId: ToolId;
  prefillInputs?: Record<string, string | boolean> | null;
  initialResult?: GeneratedResult | null;
  preferences: UserPreferences;
  isFavorite: boolean;
  planTier: PlanTier;
  canGenerate: boolean;
  remainingToday: number;
  dailyLimit: number;
  onToggleFavorite: (toolId: ToolId) => void;
  onGenerated: (result: GeneratedResult) => void;
  onRecordUsage: () => void;
  onQuotaBlocked: () => void;
  onSaveProject: (result: GeneratedResult, customTitle?: string) => void;
  onBackToTools: () => void;
  onSwitchTool: (toolId: ToolId) => void;
  onNotify: (message: string) => void;
}

export function ToolWorkspace({
  toolId,
  prefillInputs,
  initialResult,
  preferences,
  isFavorite,
  planTier,
  canGenerate,
  remainingToday,
  dailyLimit,
  onToggleFavorite,
  onGenerated,
  onRecordUsage,
  onQuotaBlocked,
  onSaveProject,
  onBackToTools,
  onSwitchTool,
  onNotify,
}: ToolWorkspaceProps) {
  const tool = useMemo(
    () => TOOLS_CATALOG.find((t) => t.id === toolId) || TOOLS_CATALOG[0],
    [toolId],
  );

  const buildDefaults = () => {
    const base: Record<string, string | boolean> = {};
    for (const f of tool.fields) {
      base[f.key] = f.defaultValue;
    }
    if (tool.id === 'youtube-script' && preferences.defaultLanguage) {
      base.language = preferences.defaultLanguage;
    }
    if (tool.id === 'video-ideas' && preferences.defaultNiche) {
      base.niche = preferences.defaultNiche;
    }
    return { ...base, ...(prefillInputs || {}) };
  };

  const [formState, setFormState] = useState<Record<string, string | boolean>>(buildDefaults);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedResult | null>(initialResult || null);
  const [salt, setSalt] = useState(0);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showSaveBar, setShowSaveBar] = useState(false);
  const [projectTitleInput, setProjectTitleInput] = useState('');

  useEffect(() => {
    setFormState(buildDefaults());
    setErrors({});
    setSalt(0);
    setShowSaveBar(false);
    setResult(initialResult && initialResult.toolId === toolId ? initialResult : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toolId, prefillInputs, initialResult]);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    for (const field of tool.fields) {
      if (field.required) {
        const val = String(formState[field.key] || '').trim();
        const min = field.minLength || 2;
        if (!val) {
          nextErrors[field.key] = `Please enter ${field.label.toLowerCase()}.`;
        } else if (val.length < min) {
          nextErrors[field.key] = `Please enter at least ${min} characters.`;
        }
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const executeGeneration = (nextSalt: number) => {
    if (!validate()) return;
    if (!canGenerate) {
      onQuotaBlocked();
      return;
    }
    setIsGenerating(true);
    setShowSaveBar(false);

    window.setTimeout(() => {
      const generated = runGenerator(tool.id, formState, nextSalt);
      setResult(generated);
      setIsGenerating(false);
      onGenerated(generated);
      onRecordUsage();
    }, 360);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextSalt = salt;
    executeGeneration(nextSalt);
  };

  const handleRegenerate = () => {
    const nextSalt = salt + 1;
    setSalt(nextSalt);
    executeGeneration(nextSalt);
  };

  const handleClear = () => {
    const cleared: Record<string, string | boolean> = {};
    for (const f of tool.fields) {
      cleared[f.key] = f.type === 'text' || f.type === 'textarea' ? '' : f.defaultValue;
    }
    setFormState(cleared);
    setErrors({});
    setResult(null);
    setShowSaveBar(false);
    setSalt(0);
  };

  const handleLoadSample = () => {
    setFormState({ ...formState, ...tool.sampleInputs });
    setErrors({});
  };

  const handleCopyAll = async () => {
    if (!result) return;
    const ok = await copyTextToClipboard(result.plainText);
    if (ok) {
      setCopiedAll(true);
      onNotify('Copied full output to clipboard.');
      window.setTimeout(() => setCopiedAll(false), 1800);
    }
  };

  const handleCopySnippet = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      onNotify('Copied item to clipboard.');
      window.setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  const handleDownloadTxt = () => {
    if (!result) return;
    downloadTextFile(result.title, result.plainText);
    onNotify('Downloaded .txt file.');
  };

  const handleShare = async () => {
    if (!result) return;
    const status = await shareContent(result.title, result.plainText);
    if (status === 'shared') {
      onNotify('Shared successfully.');
    } else if (status === 'copied') {
      onNotify('Share not supported here—copied formatted text instead.');
    }
  };

  const handleConfirmSaveProject = () => {
    if (!result) return;
    onSaveProject(result, projectTitleInput.trim() || result.title);
    setShowSaveBar(false);
    setProjectTitleInput('');
    onNotify('Saved to Projects.');
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Breadcrumb & Tool Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={onBackToTools}
            aria-label="Back to All Tools"
            className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {tool.category} · {tool.outputSummary}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
              {tool.name}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              {tool.description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(tool.id)}
          className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 ${
            isFavorite
              ? 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-300'
              : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
          {isFavorite ? 'Favorited' : 'Add Favorite'}
        </button>
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="xl:col-span-5 rounded-2xl p-5 sm:p-6 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Studio Inputs
            </h2>
            <button
              type="button"
              onClick={handleLoadSample}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Load example
            </button>
          </div>

          <div className="space-y-4">
            {tool.fields.map((field) => {
              const error = errors[field.key];
              if (field.type === 'text') {
                return (
                  <div key={field.key} className="space-y-1.5">
                    <label
                      htmlFor={`field-${field.key}`}
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      {field.label}
                      {field.required && <span className="text-indigo-500 ml-1">*</span>}
                    </label>
                    <input
                      id={`field-${field.key}`}
                      type="text"
                      value={String(formState[field.key] ?? '')}
                      onChange={(e) => {
                        setFormState({ ...formState, [field.key]: e.target.value });
                        if (errors[field.key]) {
                          setErrors({ ...errors, [field.key]: '' });
                        }
                      }}
                      placeholder={field.placeholder}
                      className={`w-full h-11 px-3.5 rounded-xl text-sm bg-white dark:bg-white/[0.04] border text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/70 ${
                        error
                          ? 'border-red-500 dark:border-red-400'
                          : 'border-slate-200 dark:border-white/[0.1]'
                      }`}
                    />
                    {error && (
                      <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    )}
                  </div>
                );
              }

              if (field.type === 'textarea') {
                return (
                  <div key={field.key} className="space-y-1.5">
                    <label
                      htmlFor={`field-${field.key}`}
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      {field.label}
                      {field.required && <span className="text-indigo-500 ml-1">*</span>}
                    </label>
                    <textarea
                      id={`field-${field.key}`}
                      rows={3}
                      value={String(formState[field.key] ?? '')}
                      onChange={(e) => {
                        setFormState({ ...formState, [field.key]: e.target.value });
                        if (errors[field.key]) {
                          setErrors({ ...errors, [field.key]: '' });
                        }
                      }}
                      placeholder={field.placeholder}
                      className={`w-full p-3.5 rounded-xl text-sm bg-white dark:bg-white/[0.04] border text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/70 resize-y ${
                        error
                          ? 'border-red-500 dark:border-red-400'
                          : 'border-slate-200 dark:border-white/[0.1]'
                      }`}
                    />
                    {error && (
                      <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    )}
                  </div>
                );
              }

              if (field.type === 'select') {
                return (
                  <div key={field.key} className="space-y-1.5">
                    <label
                      htmlFor={`field-${field.key}`}
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      {field.label}
                    </label>
                    <select
                      id={`field-${field.key}`}
                      value={String(formState[field.key] ?? field.defaultValue)}
                      onChange={(e) =>
                        setFormState({ ...formState, [field.key]: e.target.value })
                      }
                      className="w-full h-11 px-3.5 rounded-xl text-sm bg-white dark:bg-[#111524] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/70"
                    >
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              return (
                <label
                  key={field.key}
                  className="flex items-center justify-between gap-3 pt-1 cursor-pointer select-none"
                >
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {field.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(formState[field.key])}
                    onChange={(e) =>
                      setFormState({ ...formState, [field.key]: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </label>
              );
            })}
          </div>

          {!canGenerate && (
            <div
              role="alert"
              className="rounded-xl p-3.5 bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 space-y-2"
            >
              <div className="flex items-center gap-2 font-semibold">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Daily free limit reached ({dailyLimit}/{dailyLimit})</span>
              </div>
              <p className="leading-relaxed">
                {planTier === 'guest'
                  ? 'Sign in with Google for 10 free generations/day, or upgrade to Pro for unlimited daily use.'
                  : 'Upgrade to Pro Creator for unlimited daily generations across all 11 tools.'}
              </p>
              <button
                type="button"
                onClick={onQuotaBlocked}
                className="font-semibold underline hover:opacity-80"
              >
                {planTier === 'guest' ? 'Sign In or Upgrade' : 'Upgrade to Pro'}
              </button>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isGenerating}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 transition-all whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              {isGenerating
                ? 'Composing...'
                : !canGenerate
                  ? 'Unlock More Runs'
                  : 'Generate'}
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap"
            >
              <Eraser className="w-4 h-4" />
              Clear
            </button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {dailyLimit === Infinity
              ? 'Pro Creator active · Unlimited daily generations'
              : `${remainingToday} of ${dailyLimit} free daily generations remaining`}
          </p>
        </form>

        {/* Right: Output Canvas */}
        <div className="xl:col-span-7 rounded-2xl studio-glass border border-slate-200 dark:border-white/[0.09] overflow-hidden">
          {/* Output Action Toolbar */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/70 dark:bg-white/[0.02]">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {result ? result.title : 'Generated Output'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {result
                  ? result.summary
                  : 'Complete the inputs and click Generate to synthesize content locally.'}
              </p>
            </div>

            {result && !isGenerating && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-indigo-500/40 transition-colors whitespace-nowrap"
                >
                  {copiedAll ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedAll ? 'Copied' : 'Copy'}
                </button>

                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-indigo-500/40 transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate
                </button>

                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-indigo-500/40 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download TXT
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProjectTitleInput(result.title);
                    setShowSaveBar((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition-colors whitespace-nowrap"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save Project
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share output"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-indigo-500/40 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Inline Save Project Title Bar */}
          {showSaveBar && result && (
            <div className="px-5 py-3 border-b border-slate-200 dark:border-white/[0.08] bg-indigo-50/70 dark:bg-indigo-950/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                value={projectTitleInput}
                onChange={(e) => setProjectTitleInput(e.target.value)}
                placeholder="Name your saved project..."
                className="flex-1 h-9 px-3 rounded-lg text-sm bg-white dark:bg-[#0B0D14] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmSaveProject}
                  className="h-9 px-4 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 whitespace-nowrap"
                >
                  Confirm Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveBar(false)}
                  className="h-9 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Output Body */}
          <div className="p-5 sm:p-6">
            {isGenerating ? (
              <div className="py-12 space-y-4">
                <div className="flex items-center gap-3 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Structuring your {tool.shortName.toLowerCase()}...</span>
                </div>
                <div className="space-y-2.5">
                  <div className="h-4 w-3/4 rounded-lg bg-slate-200 dark:bg-white/[0.08] animate-synth-bar" />
                  <div className="h-4 w-full rounded-lg bg-slate-200 dark:bg-white/[0.06] animate-synth-bar" />
                  <div className="h-4 w-5/6 rounded-lg bg-slate-200 dark:bg-white/[0.06] animate-synth-bar" />
                  <div className="h-24 w-full rounded-xl bg-slate-200/70 dark:bg-white/[0.04] animate-synth-bar" />
                </div>
              </div>
            ) : result ? (
              <div className="space-y-7">
                {result.sections.map((section, sIdx) => (
                  <section
                    key={`${section.heading}-${sIdx}`}
                    className={
                      sIdx > 0
                        ? 'pt-6 border-t border-slate-200/80 dark:border-white/[0.07] space-y-3'
                        : 'space-y-3'
                    }
                  >
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {section.heading}
                      </h3>
                      {section.subtitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {section.subtitle}
                        </p>
                      )}
                    </div>

                    {section.body && (
                      <div className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {section.body}
                      </div>
                    )}

                    {/* Color Swatches (Logo Concepts) */}
                    {section.swatches && section.swatches.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                        {section.swatches.map((swatch) => (
                          <button
                            key={swatch.hex}
                            type="button"
                            onClick={() =>
                              handleCopySnippet(`swatch-${swatch.hex}`, swatch.hex)
                            }
                            className="text-left rounded-xl p-2.5 border border-slate-200 dark:border-white/10 hover:border-indigo-500/40 transition-colors"
                          >
                            <div
                              className="h-10 w-full rounded-lg border border-black/10 dark:border-white/10 mb-2"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {swatch.name}
                            </p>
                            <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {copiedKey === `swatch-${swatch.hex}` ? 'Copied' : swatch.hex}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Structured List Items */}
                    {section.listItems && section.listItems.length > 0 && (
                      <ol className="space-y-2.5 pt-1">
                        {section.listItems.map((item, idx) => {
                          const itemKey = `${sIdx}-${idx}`;
                          const textToCopy = item.detail
                            ? `${item.title}\n${item.detail}`
                            : item.title;
                          return (
                            <li
                              key={itemKey}
                              className="group flex items-start justify-between gap-3 py-2.5 px-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06]"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-baseline gap-2">
                                  <span className="text-xs font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-semibold">
                                    {String(idx + 1).padStart(2, '0')}.
                                  </span>
                                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                                    {item.title}
                                  </span>
                                  {item.tag && (
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                      · {item.tag}
                                    </span>
                                  )}
                                </div>
                                {item.detail && (
                                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line pl-6">
                                    {item.detail}
                                  </p>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => handleCopySnippet(itemKey, textToCopy)}
                                aria-label={`Copy ${item.title}`}
                                className="shrink-0 h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.08] transition-colors"
                              >
                                {copiedKey === itemKey ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              <div className="py-14 text-center max-w-md mx-auto space-y-3">
                <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.accentGradient} text-white`}>
                  <ToolIcon name={tool.iconName} className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Ready to build your {tool.shortName.toLowerCase()}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Fill out the studio inputs on the left—or click{' '}
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Load example
                  </button>{' '}
                  to preview an instant generation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editorial Guide & Best Practices (Helpful instructional content) */}
      {TOOL_EDITORIAL_NOTES[tool.id] && (
        <section
          aria-labelledby="tool-editorial-guide"
          className="rounded-2xl p-5 sm:p-6 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-4"
        >
          <div>
            <h2
              id="tool-editorial-guide"
              className="font-display text-lg font-semibold text-slate-900 dark:text-white"
            >
              How {tool.name} Works &amp; Best Practices
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5">
              {TOOL_EDITORIAL_NOTES[tool.id].howItWorks}
            </p>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {TOOL_EDITORIAL_NOTES[tool.id].tips.map((tip, idx) => (
              <li
                key={idx}
                className="rounded-xl p-3.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.06] leading-relaxed"
              >
                <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">
                  Tip 0{idx + 1}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Quick Switcher to Related Tools */}
      <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
          Switch to another generator
        </p>
        <div className="flex flex-wrap gap-2">
          {TOOLS_CATALOG.filter((t) => t.id !== tool.id).map((other) => (
            <button
              key={other.id}
              type="button"
              onClick={() => onSwitchTool(other.id)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.09] text-slate-700 dark:text-slate-300 hover:border-indigo-500/40 transition-colors whitespace-nowrap"
            >
              <ToolIcon name={other.iconName} className="w-3.5 h-3.5 text-indigo-500" />
              {other.shortName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
