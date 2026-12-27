import { ArrowRight, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { VISUAL_EXAMPLES, VisualExampleItem } from '../data/visualExamples';
import { ToolId } from '../types/creator';

interface VisualExamplesSectionProps {
  onTryExample: (toolId: ToolId, prefill: Record<string, string | boolean>) => void;
}

export function VisualExamplesSection({ onTryExample }: VisualExamplesSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section aria-labelledby="visual-examples-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2
            id="visual-examples-heading"
            className="font-display text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Visual Creator Examples
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Real sample scenes, scripts, thumbnail directions, and brand briefs—click any card to load it directly into the studio.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {VISUAL_EXAMPLES.map((example: VisualExampleItem) => {
          const isFallback = Boolean(failedImages[example.id]);

          return (
            <article
              key={example.id}
              className="group rounded-2xl overflow-hidden studio-glass border border-slate-200 dark:border-white/[0.09] hover:border-indigo-500/40 transition-colors flex flex-col justify-between"
            >
              <div>
                {/* 16:9 Media Frame with Fallback */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  {!isFallback ? (
                    <img
                      src={example.imagePath}
                      alt={example.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => markFailed(example.id)}
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-6">
                      <Sparkles className="w-8 h-8 text-indigo-400" />
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4">
                    <p className="text-xs font-medium text-indigo-300">
                      {example.categoryLabel}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-white mt-0.5 leading-snug">
                      {example.title}
                    </h3>
                  </div>
                </div>

                {/* Prompt & Output Excerpt */}
                <div className="p-5 space-y-3">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {example.promptUsed}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {example.outputExcerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onTryExample(example.toolId, example.prefillInputs)}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 transition-all whitespace-nowrap"
                >
                  Open &amp; Try Example
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
