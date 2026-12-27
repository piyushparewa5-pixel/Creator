import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Copy,
  Mail,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { CREATOR_GUIDES } from '../data/editorialContent';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { NavSection, ToolId } from '../types/creator';
import { copyTextToClipboard } from '../utils/exportHelpers';

// ---------------------------------------------------------------------------
// CREATOR GUIDES VIEW (Editorial Knowledge Hub for AdSense Value)
// ---------------------------------------------------------------------------

interface GuidesViewProps {
  selectedGuideSlug?: string | null;
  onSelectGuide?: (slug: string | null) => void;
  onOpenTool: (toolId: ToolId) => void;
}

export function GuidesView({
  selectedGuideSlug,
  onSelectGuide,
  onOpenTool,
}: GuidesViewProps) {
  const [localSlug, setLocalSlug] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeSlug =
    selectedGuideSlug !== undefined ? selectedGuideSlug : localSlug;

  const setActiveSlug = (slug: string | null) => {
    if (onSelectGuide) {
      onSelectGuide(slug);
    } else {
      setLocalSlug(slug);
    }
  };

  const selectedGuide = activeSlug
    ? CREATOR_GUIDES.find((g) => g.slug === activeSlug) || null
    : null;

  const categories = [
    'All',
    ...Array.from(new Set(CREATOR_GUIDES.map((g) => g.category))),
  ];

  const visibleGuides =
    selectedCategory === 'All'
      ? CREATOR_GUIDES
      : CREATOR_GUIDES.filter((g) => g.category === selectedCategory);

  if (selectedGuide) {
    const relatedTool = TOOLS_CATALOG.find(
      (t) => t.id === selectedGuide.relatedToolId,
    );

    return (
      <article className="max-w-3xl space-y-8 animate-enter">
        <a
          href="/guides"
          onClick={(e) => {
            e.preventDefault();
            setActiveSlug(null);
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Creator Guides
        </a>

        <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-white/[0.08]">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {selectedGuide.category} · {selectedGuide.readTime} · Editorial Review: Dec 2026
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight text-balance">
            {selectedGuide.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {selectedGuide.summary}
          </p>
        </header>

        <div className="space-y-7">
          {selectedGuide.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside className="rounded-2xl p-5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">
            Editorial Note:
          </strong>{' '}
          All ViralBoost Studio guides are written to help creators produce clear, original, audience-first work. Always pair structural frameworks with genuine personal insight and verify facts before publishing.
        </aside>

        {relatedTool && (
          <div className="rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Put This Guide Into Practice
              </p>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                {relatedTool.name}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {relatedTool.description}
              </p>
            </div>
            <a
              href={`/tool/${relatedTool.id}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenTool(relatedTool.id);
              }}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 whitespace-nowrap shrink-0"
            >
              Open Tool
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-8 animate-enter">
      <div className="space-y-2 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
          <BookOpenCheck className="w-4 h-4" />
          <span>Editorial Playbooks &amp; Tutorials</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Creator Guides &amp; Best Practices
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Original, research-backed playbooks on YouTube script retention, ethical packaging, thumbnail composition, storytelling pacing, and brand naming.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] w-fit">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Guide Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleGuides.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col justify-between rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] hover:border-indigo-500/40 transition-colors"
          >
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                {guide.category} · {guide.readTime}
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white leading-snug">
                <a
                  href={`/guides/${guide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveSlug(guide.slug);
                  }}
                  className="text-left hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                >
                  {guide.title}
                </a>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {guide.summary}
              </p>
            </div>

            <div className="pt-4 mt-5 border-t border-slate-200/80 dark:border-white/[0.07] flex items-center justify-between gap-3">
              <a
                href={`/guides/${guide.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveSlug(guide.slug);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Read Full Guide
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <a
                href={`/tool/${guide.relatedToolId}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenTool(guide.relatedToolId);
                }}
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                Open Related Tool
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ABOUT US PAGE
// ---------------------------------------------------------------------------

interface LegalNavProps {
  onNavigate: (section: NavSection) => void;
}

export function AboutView({ onNavigate }: LegalNavProps) {
  return (
    <article className="max-w-3xl space-y-7 animate-enter">
      <header className="space-y-2 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          About Our Platform
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          About ViralBoost Studio
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          An open-access creative workspace and editorial publication built for independent video creators, writers, podcasters, and small brands.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Our Mission: Practical Structure Without Creative Friction
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Many modern content platforms gate basic brainstorming behind expensive subscriptions or mandatory signups. ViralBoost Studio lets anyone start immediately in Guest mode with browser-local drafts, while offering optional Google Sign-In for higher daily limits and cloud project syncing across devices.
        </p>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Every generator runs on transparent, deterministic scripting and packaging frameworks directly inside your browser—so you always understand how hooks, pacing beats, thumbnail focal points, and brand concepts are structured before customizing them with your own voice.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Editorial Standards &amp; Content Methodology
        </h2>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          Our Creator Guides and per-tool best-practice playbooks are authored and reviewed against audience-retention research, clear typography and visual hierarchy principles, and platform safety standards. We discourage deceptive clickbait, unverified factual claims, or automated spam—encouraging creators to deliver on every headline with genuine value.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          What We Offer
        </h2>
        <ul className="space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
          <li>Eleven interactive generators covering YouTube scripts, fiction stories, viral titles, Instagram captions, video ideas, business names, thumbnail prompts, hashtags, blog outlines, logo briefs, and structured text prompts.</li>
          <li>Original creator guides written to help you sharpen retention, packaging, and visual storytelling—not just generate raw text.</li>
          <li>Instant TXT exports, JSON workspace backups, light/dark studio themes, and optional Google cloud project sync.</li>
        </ul>
      </section>

      <div className="pt-4 flex flex-wrap gap-3">
        <a
          href="/tools"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('tools');
          }}
          className="inline-flex items-center h-10 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500"
        >
          Explore All 11 Tools
        </a>
        <a
          href="/contact"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('contact');
          }}
          className="inline-flex items-center h-10 px-5 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
        >
          Contact Us
        </a>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// CONTACT US PAGE
// ---------------------------------------------------------------------------

interface ContactViewProps {
  onNotify: (msg: string) => void;
}

export function ContactView({ onNotify }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const supportEmail = 'support@viralbooststudio.com';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@') || message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and a message of at least 10 characters.');
      return;
    }
    setError('');
    setSubmitted(true);
    onNotify('Message prepared! You can send directly via your email app.');
  };

  return (
    <div className="max-w-3xl space-y-7 animate-enter">
      <header className="space-y-2 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          Get in Touch
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Contact Us
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          Have a tool suggestion, bug report, editorial correction, or privacy/data-deletion request? Reach out anytime.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 space-y-4">
          <div className="rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Mail className="w-4 h-4 text-indigo-500" />
              Direct Email
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 break-all">
              {supportEmail}
            </p>
            <button
              type="button"
              onClick={async () => {
                await copyTextToClipboard(supportEmail);
                onNotify('Email address copied.');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy email address
            </button>
          </div>

          <div className="rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <p className="font-semibold text-sm text-slate-900 dark:text-white">
              Response Time
            </p>
            <p>
              We review feedback, feature requests, copyright notices, and privacy or account-deletion inquiries within 2 business days.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09]">
          {submitted ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Your inquiry is ready to send</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Thank you, {name}. To protect your privacy without third-party form trackers, click below to open your email client pre-addressed with your message.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${supportEmail}?subject=${encodeURIComponent(`[${subject}] from ${name}`)}&body=${encodeURIComponent(`Reply to: ${email}\n\n${message}`)}`}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  <Send className="w-4 h-4" />
                  Open Email App
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="h-10 px-4 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                >
                  Write Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-10 px-3.5 rounded-xl text-sm bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3.5 rounded-xl text-sm bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Topic
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl text-sm bg-white dark:bg-[#111524] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Feature Request">New Tool Request</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Privacy & Data Deletion">Privacy or Account Deletion</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can improve ViralBoost Studio..."
                  className="w-full p-3.5 rounded-xl text-sm bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-white"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full h-10 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500"
              >
                Prepare Email Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PRIVACY POLICY (AdSense, Google Partner Sites, Firebase & GDPR/CCPA Ready)
// ---------------------------------------------------------------------------

interface PrivacyPolicyViewProps {
  onOpenCookieSettings?: () => void;
}

export function PrivacyPolicyView({ onOpenCookieSettings }: PrivacyPolicyViewProps) {
  return (
    <article className="max-w-3xl space-y-6 animate-enter">
      <header className="space-y-2 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          Last Updated: December 2026
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          How ViralBoost Studio collects, processes, and protects browser storage, optional Google account data, cookies, and Google AdSense advertising preferences.
        </p>
      </header>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          1. Information Processing &amp; Two Storage Modes
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          All creative generators run directly inside your web browser. Depending on whether you browse as a guest or sign in voluntarily, your workspace data is handled in one of two ways:
        </p>
        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
          <li>
            <strong>Guest Mode (Browser-Local Only):</strong> Without signing in, your theme preference, favorite tools, recent generation history, saved projects, daily guest quota counter, and cookie consent selection are stored exclusively in your browser’s localStorage and are never uploaded to our servers.
          </li>
          <li>
            <strong>Optional Google Sign-In (Firebase Authentication &amp; Cloud Firestore):</strong> If you choose to sign in with Google to unlock 10 free daily generations and cross-device project syncing, we store your Google account display name, email address, unique user ID, daily generation count, plan tier status, and any Saved Projects you explicitly save to the cloud inside Google Cloud Firestore.
          </li>
        </ul>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          We never sell personal information to third parties, and we do not use your generated scripts or private drafts to train external AI models.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          2. Google AdSense &amp; Third-Party Advertising Cookies
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          ViralBoost Studio may display advertisements served by Google AdSense and its certified third-party ad technology partners. Third-party vendors, including Google, use cookies (such as the DoubleClick/Google advertising cookie) and device identifiers to serve ads based on a user’s prior visits to this website or other websites on the internet.
        </p>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          To learn how Google uses data from partner sites and apps, review{' '}
          <a
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 dark:text-indigo-400 underline"
          >
            How Google uses information from sites or apps that use our services
          </a>
          . You may opt out of personalized advertising anytime by visiting{' '}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 dark:text-indigo-400 underline"
          >
            Google Ads Settings
          </a>
          , or opt out of third-party vendor personalized ad cookies at{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 dark:text-indigo-400 underline"
          >
            www.aboutads.info/choices
          </a>
          .
        </p>
        {onOpenCookieSettings && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="h-9 px-4 rounded-xl text-xs font-semibold border border-indigo-500/40 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
            >
              Update Cookie &amp; Consent Preferences
            </button>
          </div>
        )}
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          3. Log Files &amp; Hosting Infrastructure
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Like standard web hosting and CDN infrastructure (such as Cloudflare Pages, GitHub Pages, or Google Cloud/Firebase Hosting), basic technical metadata such as IP address, browser type, timestamp, and referring URL may be processed temporarily at the network edge for DDoS mitigation, security, and uptime diagnostics.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          4. Data Retention, GDPR/CCPA Rights &amp; Account Deletion
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Visitors in the EEA, UK, Switzerland, California, and other jurisdictions have the right to access, export, correct, or delete personal data and to withdraw consent for personalized advertising cookies. You can delete browser-local data immediately inside Preferences, remove individual cloud projects inside Saved Projects, or email{' '}
          <a
            href="mailto:support@viralbooststudio.com"
            className="text-indigo-600 dark:text-indigo-400 underline"
          >
            support@viralbooststudio.com
          </a>{' '}
          to request permanent deletion of your Firebase account profile and cloud records.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          5. Children’s Privacy
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          ViralBoost Studio is intended for general creator audiences and is not directed to children under the age of 13 (or the minimum digital consent age in your jurisdiction). We do not knowingly collect personal information from children.
        </p>
      </section>
    </article>
  );
}

// ---------------------------------------------------------------------------
// TERMS OF SERVICE
// ---------------------------------------------------------------------------

export function TermsView() {
  return (
    <article className="max-w-3xl space-y-6 animate-enter">
      <header className="space-y-2 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          Last Updated: December 2026
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Terms of Service
        </h1>
      </header>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          1. Acceptance of Terms
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          By accessing and using ViralBoost Studio, you agree to comply with these Terms of Service and all applicable local, national, and international laws.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          2. License &amp; Commercial Use of Generated Content
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          You are granted full permission to edit, adapt, publish, and monetize scripts, titles, captions, story drafts, blog outlines, and prompt blueprints you generate using our tools across YouTube, Instagram, TikTok, blogs, and client work. You are responsible for reviewing final outputs for accuracy, originality, platform policy compliance, and trademark clearance (especially for business or brand names) before publishing.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          3. Accounts, Free Quotas &amp; Pro Plan Preview
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Guest sessions and signed-in Free Creator accounts include daily generation allowances that reset every 24 hours. Pro Creator plan activation currently operates in no-charge preview mode without collecting payment card details; any future paid checkout would require separate explicit billing confirmation before any fee is charged.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          4. Acceptable Use
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          You agree not to use this platform to generate unlawful, abusive, defamatory, deceptive spam, or copyright-infringing material, manipulate or interfere with advertisements, or disrupt website availability through automated scraping or denial-of-service traffic.
        </p>
      </section>
    </article>
  );
}

// ---------------------------------------------------------------------------
// DISCLAIMER
// ---------------------------------------------------------------------------

export function DisclaimerView() {
  return (
    <article className="max-w-3xl space-y-6 animate-enter">
      <header className="space-y-2 pb-5 border-b border-slate-200 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
          Editorial &amp; Platform Notice
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Disclaimer
        </h1>
      </header>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Creative &amp; Educational Purpose Only
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          All scripts, title ideas, business names, logo briefs, visual examples, and guides provided on ViralBoost Studio are intended as creative starting points and educational resources. We make no guarantees regarding specific view counts, subscriber growth, ad revenue, search engine rankings, or commercial trademark availability.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Independent Platform &amp; Advertising Transparency
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          ViralBoost Studio is an independent toolset and is not affiliated with, endorsed by, or sponsored by YouTube, Google, Instagram, Meta, TikTok, or any third-party platform mentioned in our guides. Any advertisements displayed on this site are clearly distinguished from editorial content and tool controls.
        </p>
      </section>
    </article>
  );
}

// ---------------------------------------------------------------------------
// COOKIE CONSENT BANNER (AdSense / GDPR Privacy Compliance)
// ---------------------------------------------------------------------------

interface CookieConsentBannerProps {
  forceOpen?: boolean;
  onClose?: () => void;
  onOpenPrivacy: () => void;
}

export function CookieConsentBanner({
  forceOpen = false,
  onClose,
  onOpenPrivacy,
}: CookieConsentBannerProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem('fvch_cookie_consent'));
    } catch {
      return false;
    }
  });

  if (dismissed && !forceOpen) return null;

  const handleChoice = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem('fvch_cookie_consent', choice);
    } catch {
      // Ignore storage failures
    }
    setDismissed(true);
    onClose?.();
  };

  return (
    <div
      role="region"
      aria-label="Cookie and storage notice"
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-md z-40 rounded-2xl p-4 studio-glass border border-slate-200 dark:border-white/15 shadow-xl animate-enter"
    >
      <div className="flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="flex-1 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <div className="flex items-start justify-between gap-2">
            <p>
              We use essential browser storage for your studio drafts and may use cookies for analytics and Google AdSense advertising.{' '}
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  onClose?.();
                  onOpenPrivacy();
                }}
                className="font-medium text-indigo-600 dark:text-indigo-400 underline"
              >
                Privacy Policy
              </a>
            </p>
            {forceOpen && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cookie preferences"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice('accepted')}
              className="h-8 px-3.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 whitespace-nowrap"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => handleChoice('essential')}
              className="h-8 px-3 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] whitespace-nowrap"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
