import fs from 'node:fs';
import path from 'node:path';
import { CREATOR_GUIDES, TOOL_EDITORIAL_NOTES } from '../src/data/editorialContent';
import { FAQ_ITEMS, TOOLS_CATALOG } from '../src/data/toolsCatalog';

interface StaticRoutePage {
  route: string;
  title: string;
  description: string;
  bodyHtml: string;
}

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function layoutHtml(heading: string, contentHtml: string): string {
  return `<div style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:system-ui,-apple-system,sans-serif;line-height:1.65;">
  <header style="margin-bottom:24px;padding-bottom:16px;border-bottom:1px solid rgba(148,163,184,0.3);">
    <p><a href="/" style="font-weight:700;text-decoration:none;">ViralBoost Studio</a></p>
    <nav aria-label="Main navigation">
      <a href="/">Home</a> ·
      <a href="/tools">All 11 Tools</a> ·
      <a href="/guides">Creator Guides</a> ·
      <a href="/pricing">Plans &amp; Pricing</a> ·
      <a href="/about">About Us</a> ·
      <a href="/contact">Contact</a> ·
      <a href="/privacy-policy">Privacy Policy</a> ·
      <a href="/terms">Terms of Service</a> ·
      <a href="/disclaimer">Disclaimer</a>
    </nav>
  </header>
  <main>
    <h1>${escapeHtml(heading)}</h1>
    ${contentHtml}
  </main>
  <footer style="margin-top:36px;padding-top:16px;border-top:1px solid rgba(148,163,184,0.3);font-size:14px;">
    <p>&copy; ${new Date().getFullYear()} ViralBoost Studio · <a href="/privacy-policy">Privacy Policy</a> · <a href="/terms">Terms of Service</a> · <a href="/disclaimer">Disclaimer</a> · <a href="/contact">Contact</a></p>
  </footer>
</div>`;
}

function buildRoutes(): StaticRoutePage[] {
  const toolListItems = TOOLS_CATALOG.map(
    (t) =>
      `<li><a href="/tool/${escapeHtml(t.id)}"><strong>${escapeHtml(t.name)}</strong></a> (${escapeHtml(t.category)}) — ${escapeHtml(t.description)}</li>`,
  ).join('\n');

  const guideListItems = CREATOR_GUIDES.map(
    (g) =>
      `<li><a href="/guides/${escapeHtml(g.slug)}"><strong>${escapeHtml(g.title)}</strong></a> (${escapeHtml(g.category)} · ${escapeHtml(g.readTime)}) — ${escapeHtml(g.summary)}</li>`,
  ).join('\n');

  const faqHtml = FAQ_ITEMS.map(
    (f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`,
  ).join('\n');

  const pages: StaticRoutePage[] = [
    {
      route: '/tools',
      title: 'All 11 Creator Tools – ViralBoost Studio',
      description:
        'Browse all 11 browser-native creative generators for video scripting, packaging, fiction writing, social captions, and brand concepts.',
      bodyHtml: layoutHtml(
        'All 11 Free Creator Tools',
        `<p>Every generator runs directly in your browser with instant copy, regenerate, TXT download, and local saving.</p><ul>${toolListItems}</ul>`,
      ),
    },
    {
      route: '/guides',
      title: 'Creator Guides & Playbooks – ViralBoost Studio',
      description:
        'Research-backed creator playbooks on YouTube script retention, ethical click-through titles, thumbnail composition, and brand naming.',
      bodyHtml: layoutHtml(
        'Creator Guides & Playbooks',
        `<p>Original, practical guides covering YouTube script retention, clickable titles without clickbait, mobile thumbnails, fiction pacing, hashtags, and brand naming.</p><ul>${guideListItems}</ul>`,
      ),
    },
    {
      route: '/pricing',
      title: 'Plans, Free Quotas & Pro Subscription – ViralBoost Studio',
      description:
        'Compare Guest (3 free/day), Free Google Account (10 free/day + cloud sync), and Pro Creator plans on ViralBoost Studio.',
      bodyHtml: layoutHtml(
        'Plans, Usage Limits & Subscriptions',
        `<ul>
          <li><strong>Guest Free Access ($0):</strong> 3 free generations per day across all 11 tools with no sign-in required.</li>
          <li><strong>Free Creator Account ($0 with Google Sign-In):</strong> 10 free generations per day plus cloud-synced Saved Projects.</li>
          <li><strong>Pro Creator (Preview Mode):</strong> Unlimited daily generations and unlimited cloud-synced Saved Projects. No card details are collected in preview mode.</li>
        </ul>
        <p><a href="/tools">Explore all 11 tools</a> or <a href="/privacy-policy">read our Privacy Policy</a>.</p>`,
      ),
    },
    {
      route: '/about',
      title: 'About Us & Editorial Standards – ViralBoost Studio',
      description:
        'Learn about ViralBoost Studio mission, transparent browser-side workflows, and editorial standards.',
      bodyHtml: layoutHtml(
        'About ViralBoost Studio',
        `<p>ViralBoost Studio is an open-access creative workspace and editorial publication built for independent video creators, writers, podcasters, and small brands.</p>
        <h2>Our Mission</h2>
        <p>Start immediately in Guest mode with browser-local drafts, or use optional Google Sign-In for higher daily limits and cloud project syncing across devices. Every generator runs on transparent, deterministic scripting and packaging frameworks directly inside your browser.</p>
        <h2>Editorial Standards &amp; Methodology</h2>
        <p>Our Creator Guides and per-tool best-practice playbooks are authored and reviewed against audience-retention research, clear visual hierarchy principles, and platform safety standards. We discourage deceptive clickbait, unverified claims, and automated spam.</p>
        <p><a href="/tools">Explore All 11 Tools</a> · <a href="/guides">Read Creator Guides</a> · <a href="/contact">Contact Us</a></p>`,
      ),
    },
    {
      route: '/contact',
      title: 'Contact Us – ViralBoost Studio',
      description:
        'Contact ViralBoost Studio for feedback, bug reports, editorial updates, or privacy and data deletion inquiries.',
      bodyHtml: layoutHtml(
        'Contact ViralBoost Studio',
        `<p>Have a tool suggestion, bug report, editorial correction, copyright notice, or privacy/data-deletion request? Reach out anytime.</p>
        <p><strong>Direct Email:</strong> <a href="mailto:support@viralbooststudio.com">support@viralbooststudio.com</a></p>
        <p>We review feedback, feature requests, copyright notices, and privacy or account-deletion inquiries within 2 business days.</p>`,
      ),
    },
    {
      route: '/privacy-policy',
      title: 'Privacy Policy – ViralBoost Studio',
      description:
        'Read how ViralBoost Studio handles browser storage, optional Google Sign-In, Firebase Firestore, cookies, and Google AdSense advertising policies.',
      bodyHtml: layoutHtml(
        'Privacy Policy',
        `<p><em>Last Updated: December 2026</em></p>
        <h2>1. Information Processing &amp; Two Storage Modes</h2>
        <p>In Guest Mode, preferences, history, favorites, and drafts are stored exclusively in your browser localStorage. With optional Google Sign-In (Firebase Authentication and Cloud Firestore), we store your display name, email, user ID, daily quota count, plan tier, and cloud-saved projects. We never sell personal data.</p>
        <h2>2. Google AdSense &amp; Third-Party Advertising Cookies</h2>
        <p>Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. Review <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>. You may opt out of personalized ads via <a href="https://www.google.com/settings/ads">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices/">www.aboutads.info/choices</a>.</p>
        <h2>3. Log Files &amp; Hosting Infrastructure</h2>
        <p>Standard hosting and CDN providers may process technical request metadata such as browser type, timestamp, and referring URL for security and uptime diagnostics.</p>
        <h2>4. Data Retention, GDPR/CCPA Rights &amp; Account Deletion</h2>
        <p>Visitors may export or delete local data anytime in Preferences, remove cloud projects inside Saved Projects, or email <a href="mailto:support@viralbooststudio.com">support@viralbooststudio.com</a> to request permanent account deletion.</p>
        <h2>5. Children's Privacy</h2>
        <p>ViralBoost Studio is not directed to children under 13 and does not knowingly collect personal information from children.</p>`,
      ),
    },
    {
      route: '/terms',
      title: 'Terms of Service – ViralBoost Studio',
      description:
        'Terms of Service for using ViralBoost Studio generators, guides, free quotas, and commercial output rights.',
      bodyHtml: layoutHtml(
        'Terms of Service',
        `<p><em>Last Updated: December 2026</em></p>
        <h2>1. Acceptance of Terms</h2>
        <p>By accessing ViralBoost Studio, you agree to comply with these Terms of Service and applicable laws.</p>
        <h2>2. Commercial Use of Generated Content</h2>
        <p>You may edit, adapt, publish, and monetize scripts, titles, captions, stories, outlines, and prompts generated here. You are responsible for reviewing outputs for accuracy, originality, policy compliance, and trademark clearance.</p>
        <h2>3. Free Quotas &amp; Pro Preview</h2>
        <p>Guest and signed-in Free accounts include daily generation allowances that reset every 24 hours. Pro Creator preview mode collects no payment card details.</p>
        <h2>4. Acceptable Use</h2>
        <p>Do not use this platform for unlawful, abusive, deceptive spam, copyright-infringing activity, ad manipulation, or automated scraping.</p>`,
      ),
    },
    {
      route: '/disclaimer',
      title: 'Disclaimer – ViralBoost Studio',
      description:
        'Editorial, performance, and trademark disclaimer for ViralBoost Studio creative tools and guides.',
      bodyHtml: layoutHtml(
        'Disclaimer',
        `<h2>Creative &amp; Educational Purpose Only</h2>
        <p>All scripts, titles, business names, logo briefs, visual examples, and guides are creative starting points and educational resources. ViralBoost Studio makes no guarantees regarding view counts, subscriber growth, ad revenue, search rankings, or trademark availability.</p>
        <h2>Independent Platform &amp; Advertising Transparency</h2>
        <p>ViralBoost Studio is independent and not affiliated with YouTube, Google, Instagram, Meta, or TikTok. Advertisements are clearly distinguished from editorial content and tool controls.</p>`,
      ),
    },
  ];

  // Add all 6 full Creator Guide article pages
  for (const guide of CREATOR_GUIDES) {
    const sectionsHtml = guide.sections
      .map(
        (sec) =>
          `<h2>${escapeHtml(sec.heading)}</h2>` +
          sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n'),
      )
      .join('\n');

    pages.push({
      route: `/guides/${guide.slug}`,
      title: `${guide.title} – ViralBoost Studio`,
      description: guide.summary,
      bodyHtml: layoutHtml(
        guide.title,
        `<p><strong>${escapeHtml(guide.category)} · ${escapeHtml(guide.readTime)} · Editorial Review: Dec 2026</strong></p>
        <p>${escapeHtml(guide.summary)}</p>
        ${sectionsHtml}
        <p><a href="/tool/${escapeHtml(guide.relatedToolId)}">Open Related Tool</a> · <a href="/guides">Back to All Creator Guides</a></p>`,
      ),
    });
  }

  // Add all 11 Tool pages with full editorial notes
  for (const tool of TOOLS_CATALOG) {
    const notes = TOOL_EDITORIAL_NOTES[tool.id];
    const tipsHtml = notes.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('\n');

    pages.push({
      route: `/tool/${tool.id}`,
      title: `${tool.name} – ViralBoost Studio`,
      description: tool.description,
      bodyHtml: layoutHtml(
        tool.name,
        `<p><strong>${escapeHtml(tool.category)} · ${escapeHtml(tool.outputSummary)}</strong></p>
        <p>${escapeHtml(tool.description)}</p>
        <h2>How It Works</h2>
        <p>${escapeHtml(notes.howItWorks)}</p>
        <h2>Best-Practice Tips</h2>
        <ul>${tipsHtml}</ul>
        <p><a href="/tools">Browse All 11 Tools</a> · <a href="/guides">Read Creator Guides</a></p>
        <hr />
        <h2>Frequently Asked Questions</h2>
        ${faqHtml}`,
      ),
    });
  }

  return pages;
}

function applyMetaTags(template: string, page: StaticRoutePage): string {
  const safeTitle = escapeHtml(page.title);
  const safeDesc = escapeHtml(page.description);

  const updated = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    )
    .replace(
      /<div id="root">[\s\S]*?<\/div>\s*<\/body>/,
      `<div id="root">${page.bodyHtml}</div>\n  </body>`,
    );

  if (!updated.includes(page.bodyHtml)) {
    throw new Error(`Failed to inject prerendered HTML for route ${page.route}`);
  }
  return updated;
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Missing build template at ${TEMPLATE_PATH}. Run vite build first.`);
  }

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const routes = buildRoutes();

  for (const page of routes) {
    const outDir = path.join(DIST_DIR, page.route.replace(/^\/+/, ''));
    fs.mkdirSync(outDir, { recursive: true });
    const outFile = path.join(outDir, 'index.html');
    fs.writeFileSync(outFile, applyMetaTags(template, page), 'utf8');
  }

  console.log(`Prerendered ${routes.length} static crawlable HTML routes into dist/.`);
}

main();
