// site-meta.js — one source of truth for every indexable page's metadata.
//
// The canonical pages take their title and meta description verbatim from
// the canonical copy (site-copy.jsx, generated from content/canonical-copy.md),
// and each article from its brief (article-<slug>.jsx, generated from
// content/articles/<slug>.md), so metadata cannot drift from the copy. Open
// Graph reuses them; the OG image shows the page's eyebrow (an article's
// category) and H1 (scripts/seo/og.js).
// `scripts/seo/apply-metadata.js` writes all of this into each page's <head>;
// `scripts/seo/seo-check.js` verifies the result; `scripts/gen-sitemap.js`
// builds sitemap.xml from the same table.
//
// Conventions
//   - ORIGIN + path, always https, always a trailing slash, no query strings.
//   - og:url === canonical === the URL that returns 200.
//   - One Person entity for the whole site (PERSON_ID); pages reference it.
//   - Conservative structured data: only what the site states. The published
//     fee (€100 or £90 per session) and the area served (the UK and Europe:
//     the UK, Ireland, Greece) as /faq/ and the audience pages give them; no
//     reviews or aggregateRating, no address, city or geo, no medical types.
//     FAQPage only where the page shows those questions, with their visible
//     wording. The professional description is "BACP-registered
//     psychotherapist", the site's visible wording; "licensed psychotherapist"
//     is not used anywhere.

const fs = require('fs');
const path = require('path');
const ARTICLE_REGISTRY = require('../articles/articles.js');

const ORIGIN = 'https://aggelosmouzakitis.com';
const PERSON_ID = ORIGIN + '/#person';
const WEBSITE_ID = ORIGIN + '/#website';
const SITE_NAME = 'Aggelos Mouzakitis';
const OG_DEFAULT = ORIGIN + '/img/og/v2/home.png';

const abs = (p) => ORIGIN + p;

// The canonical copy (site-copy.jsx, generated from content/canonical-copy.md;
// plain JavaScript that sets window.SITE_COPY).
const COPY = (() => {
  const window = {};
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(__dirname, '..', '..', 'site-copy.jsx'), 'utf8'));
  return window.SITE_COPY.pages;
})();

// ─── The one Person node ─────────────────────────────────────────────────────
// Only facts the site states: BACP registration, the MSc, EMDR and somatic
// training and the universities (About, FAQ), the languages (Greek-speaking
// page, FAQ) and the areas each page covers. The image is the approved About
// portrait; the description is the About page's, without its "About …" framing.
// His entry in the BACP therapist directory ("Registered Member MBACP", under
// the spelling in alternateName).
const BACP_ENTRY = 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/';
const PERSON_FULL = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Aggelos Mouzakitis',
  // His official name (About and FAQ say so; BACP and It's Complicated list
  // him under it) and the Greek original (/ask-me-anything/el).
  alternateName: ['Angelos Mouzakitis', 'Άγγελος Μουζακίτης'],
  url: ORIGIN + '/',
  image: abs('/img/aggelos-about.webp'),
  jobTitle: 'BACP-registered psychotherapist',
  description: COPY.about.metaDescription.replace(/^About Aggelos \(Angelos\) Mouzakitis,\s*/, '').replace(/^./, (ch) => ch.toUpperCase()),
  knowsLanguage: ['en', 'el'],
  knowsAbout: [
    'Psychotherapy', 'Couples therapy', 'Professional coaching', 'Relationship problems',
    'Separation and divorce', 'Burnout', 'Career change', 'Anxiety', 'Self-worth',
  ],
  memberOf: { '@type': 'Organization', name: 'British Association for Counselling and Psychotherapy', alternateName: 'BACP', url: 'https://www.bacp.co.uk' },
  // The BACP register entry, the directory profiles (their city is the directory's, see AREA_SERVED),
  // then the mentoring profile and social accounts.
  sameAs: [
    BACP_ENTRY,
    'https://www.psychologytoday.com/gb/counselling/aggelos-mouzakitis-london/1662603',
    'https://www.psychologytoday.com/ie/counselling/aggelos-mouzakitis-cork-ck/1667120',
    'https://complicated.life/find-a-therapist/london/integrative-psychotherapist-angelos-mouzakitis',
    'https://headsupguys.org/therapist/aggelos-mouzakitis/',
    'https://mentorcruise.com/mentor/aggelosmouzakitis/',
    'https://www.linkedin.com/in/growth-product-manager/',
    'https://undisguisednotes.substack.com/',
    'https://www.youtube.com/channel/UCfeHgYhNWwIRgWyRW9J0YCA',
    'https://www.instagram.com/_aggelosmouzakitis_/',
    'https://www.tiktok.com/@aggelosmouz',
  ],
  hasCredential: [
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Professional registration',
      name: 'Registered Member, BACP', url: BACP_ENTRY,
      recognizedBy: { '@type': 'Organization', name: 'British Association for Counselling and Psychotherapy', alternateName: 'BACP', url: 'https://www.bacp.co.uk' } },
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree',
      name: 'MSc Integrative Counselling & Psychotherapy',
      recognizedBy: { '@type': 'CollegeOrUniversity', name: 'University of Derby' } },
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'EMDR Practitioner' },
    { '@type': 'EducationalOccupationalCredential', credentialCategory: 'certificate', name: 'Somatic Shaking Practitioner' },
  ],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'University of Derby' },
    { '@type': 'CollegeOrUniversity', name: 'The American College of Greece' },
    { '@type': 'CollegeOrUniversity', name: 'University of Piraeus' },
  ],
};
const PERSON_REF = { '@type': 'Person', '@id': PERSON_ID, name: 'Aggelos Mouzakitis', url: ORIGIN + '/' };

// ─── The practice ────────────────────────────────────────────────────────────
// Based in Ireland and almost entirely online (/faq/): the area it serves,
// never an address, a city or geo. Directories that require a city show one;
// the site states none (a validator's warning about the missing address is
// expected).
const AREA_SERVED = [
  { '@type': 'Country', name: 'United Kingdom' },
  { '@type': 'Country', name: 'Ireland' },
  { '@type': 'Country', name: 'Greece' },
  { '@type': 'Continent', name: 'Europe' },
];
// An Organization (schema.org deprecates ProfessionalService); the fee is on
// each Service's offers, scoped to what it buys.
const PRACTICE = {
  '@type': 'Organization',
  '@id': ORIGIN + '/#practice',
  name: 'Aggelos Mouzakitis',
  url: ORIGIN + '/',
  description: 'Online psychotherapy, couples therapy and professional coaching in English or Greek, for clients across the UK and Europe.',
  founder: { '@id': PERSON_ID },
  knowsLanguage: ['en', 'el'],
  areaServed: AREA_SERVED,
};
// Sessions are online by video, in English or Greek: the channel carries the
// languages (availableLanguage is not a Service property).
const CHANNEL = { '@type': 'ServiceChannel', name: 'Online by video', availableLanguage: ['en', 'el'] };
// The published standard fee: one offer per currency. The longer couples
// session's fee is agreed separately and has no offer.
const offers = (description) => [
  { '@type': 'Offer', price: 100, priceCurrency: 'EUR', description },
  { '@type': 'Offer', price: 90, priceCurrency: 'GBP', description },
];

const WEBSITE = {
  '@type': 'WebSite', '@id': WEBSITE_ID, name: SITE_NAME, url: ORIGIN + '/',
  inLanguage: 'en', publisher: { '@id': PERSON_ID },
};

// WebPage + BreadcrumbList for an internal page. `trail` is the breadcrumb
// between Home and the page itself, as [name, path] pairs.
function pageNodes(urlPath, name, crumb, type, trail) {
  const url = abs(urlPath);
  const nodes = [{
    '@type': type || 'WebPage', '@id': url + '#webpage', url, name,
    isPartOf: { '@id': WEBSITE_ID }, inLanguage: 'en', publisher: { '@id': PERSON_ID },
  }];
  if (crumb) {
    const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' }];
    (trail || []).forEach(([n, p]) => items.push({ '@type': 'ListItem', position: items.length + 1, name: n, item: abs(p) }));
    items.push({ '@type': 'ListItem', position: items.length + 1, name: crumb, item: url });
    nodes.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: items });
  }
  return nodes;
}

// A free tool is a self-scored questionnaire, not a diagnosis: WebApplication
// is the only type that matches what the visitor can do on the page.
function toolNodes(urlPath, name, description) {
  const url = abs(urlPath);
  const nodes = pageNodes(urlPath, name, name, 'WebPage', [['Free Tools', '/free-tools/']]);
  nodes[0].mainEntity = { '@id': url + '#tool' };
  return nodes.concat([{
    '@type': 'WebApplication', '@id': url + '#tool', name, url, description,
    browserRequirements: 'Requires JavaScript.', isAccessibleForFree: true,
    author: { '@id': PERSON_ID },
    isPartOf: { '@id': abs('/free-tools/') + '#collection' },
  }]);
}

// ─── The canonical pages ─────────────────────────────────────────────────────
// [id, sitemap priority, changefreq, breadcrumb label]. Order is sitemap order.
const CANONICAL = [
  ['home', '1.0', 'monthly', null],
  ['work-with-me', '0.9', 'monthly', 'Work with me'],
  ['individual-psychotherapy', '0.9', 'monthly', 'Individual Psychotherapy'],
  ['couples-therapy', '0.9', 'monthly', 'Couples Therapy'],
  ['professional-coaching', '0.8', 'monthly', 'Professional Coaching'],
  ['therapy-for-men-in-tech', '0.8', 'monthly', 'Men in Tech & Demanding Careers'],
  ['therapy-for-founders', '0.8', 'monthly', 'Founders & Business Owners'],
  ['therapy-for-executives', '0.8', 'monthly', 'Executives & Leaders'],
  ['therapy-for-men', '0.8', 'monthly', 'Therapy for Men'],
  ['therapy-for-software-engineers', '0.8', 'monthly', 'Software Engineers'],
  ['greek-speaking-psychotherapist', '0.8', 'monthly', 'Greek-speaking Psychotherapy'],
  ['relationship-problems-men', '0.8', 'monthly', 'Relationship Problems'],
  ['separation-divorce-men', '0.8', 'monthly', 'Separation & Divorce'],
  ['work-affecting-relationship', '0.8', 'monthly', 'Work & Relationships'],
  ['executive-burnout-therapy', '0.8', 'monthly', 'Burnout & Can’t Switch Off'],
  ['career-transition-therapy', '0.8', 'monthly', 'Career Change & Decisions'],
  ['anxiety-overthinking', '0.8', 'monthly', 'Anxiety & Overthinking'],
  ['achievement-self-worth', '0.8', 'monthly', 'Achievement & Self-Worth'],
  ['about', '0.7', 'yearly', 'About'],
  ['considering-therapy', '0.7', 'monthly', 'Considering Therapy'],
  ['fees-and-practicalities', '0.7', 'monthly', 'Fees & Practicalities'],
  ['therapy-vs-coaching', '0.7', 'monthly', 'Therapy vs Coaching'],
  ['undisguised', '0.6', 'monthly', 'The Thinking Behind My Work'],
  ['faq', '0.6', 'monthly', 'FAQ'],
  ['reviews', '0.6', 'monthly', 'Reviews'],
  ['free-tools', '0.5', 'monthly', 'Free Tools'],
  ['blog', '0.6', 'weekly', 'Writing'],
  ['contact', '0.7', 'yearly', 'Contact'],
  ['confidentiality', '0.4', 'yearly', 'Confidentiality'],
];

// The three services sit under Work With Me in the breadcrumb and carry a
// Service node: name, type, provider, the page's own description, the online
// channel and its languages, the area served and the published fee. The
// audience pages carry one too, named by their H1, with who they are for.
// Nothing about place or eligibility: the pages say location is confirmed
// first.
const SERVICE_TYPE = {
  'individual-psychotherapy': 'Psychotherapy',
  'couples-therapy': 'Couples therapy',
  'professional-coaching': 'Professional coaching',
};
// The audience pages, each a way into the same psychotherapy, and who each is
// for (in the words of its meta description).
const AUDIENCE = {
  'therapy-for-men-in-tech': 'Men in tech, business and demanding careers',
  'therapy-for-founders': 'Startup founders, entrepreneurs and business owners',
  'therapy-for-executives': 'Executives, directors and senior leaders',
  'therapy-for-men': 'Men',
  'therapy-for-software-engineers': 'Software engineers',
};
// What one fee buys: an individual psychotherapy session unless the page
// sells something else (coaching's format is agreed for the work).
const OFFER_UNIT = {
  'couples-therapy': 'Per standard 50–60-minute couples session',
  'professional-coaching': 'Per professional coaching session',
};
const INDIVIDUAL_UNIT = 'Per 50–60-minute individual psychotherapy session';
// The pages that show questions and answers (a section of nothing but
// questions, drawn as the FAQ accordion by site-pages.jsx). Their FAQPage
// holds them in the page's own words. A question asked on more than one page
// is marked up once, on the first of them in sitemap order (Google: mark up
// one instance of a repeated FAQ).
const FAQ_MARKED = new Set();
const FAQ_PAGES = [
  'individual-psychotherapy', 'couples-therapy', 'professional-coaching', 'therapy-for-men-in-tech', 'therapy-for-founders',
  'therapy-for-executives', 'therapy-for-men', 'therapy-for-software-engineers', 'greek-speaking-psychotherapist',
  'executive-burnout-therapy', 'faq',
];
const plain = (t) => t.replace(/\*\*/g, '');
// site-pages.jsx isFaq: every block a question (an H3 ending in "?").
const isFaq = (s) => s.blocks.length > 0 && s.blocks.every((b) => b.t === 'sub' && /\?$/.test(b.h3));
function faqOf(c) {
  const answer = (blocks) => blocks.map((b) => (b.t === 'p' ? b.text : b.t === 'lines' ? b.lines.join(' ')
    : b.t === 'list' ? b.items.join(' ') : null)).filter(Boolean).map(plain).join(' ');
  const questions = [].concat(...c.sections.filter(isFaq).map((s) => s.blocks))
    .filter((q) => !FAQ_MARKED.has(plain(q.h3)))
    .map((q) => {
      FAQ_MARKED.add(plain(q.h3));
      return { '@type': 'Question', name: plain(q.h3), acceptedAnswer: { '@type': 'Answer', text: answer(q.blocks) } };
    });
  if (!questions.length) throw new Error(`site-meta: ${c.url} is in FAQ_PAGES but shows no questions`);
  return questions;
}
const PAGE_TYPE = { about: 'ProfilePage', contact: 'ContactPage', 'free-tools': 'CollectionPage', blog: 'CollectionPage' };
// A page whose H1 or label changed after its share card was published gets a new card
// file: /img/* is served immutable, so the old URL keeps the old picture.
const OG_FILE = { 'free-tools': 'free-tools-2', contact: 'contact-3', undisguised: 'undisguised-2', 'men-in-therapy': 'men-in-therapy-3' };

// The free tools in the order /free-tools/ shows them (the Work & Life Check
// first, the entry point) — the ItemList and llms.txt use the same order.
const TOOL_LIST = [
  ['/work-life-check/', 'The Work & Life Check'],
  ['/free-tools/burned-out/', 'Are you burned out?'],
  ['/free-tools/quit-your-job/', 'What’s making you want to quit your job?'],
];

function canonicalPage([id, priority, changefreq, crumb]) {
  const c = COPY[id];
  if (!c) throw new Error(`site-copy.jsx has no page "${id}"`);
  const url = c.url;
  const file = url === '/' ? 'index.html' : url.slice(1) + 'index.html';
  const description = c.metaDescription;
  const entry = {
    file, url, priority, changefreq,
    title: c.seoTitle,
    description,
    ogTitle: c.seoTitle,
    ogDescription: description,
    ogImage: abs('/img/og/v2/' + (OG_FILE[id] || id) + '.png'),
    ogImageAlt: c.hero.h1,
    og: { key: OG_FILE[id] || id, label: id === 'home' ? 'Aggelos Mouzakitis' : c.hero.eyebrow, title: c.hero.h1 },
  };
  if (id === 'home') {
    entry.schema = [PERSON_FULL, PRACTICE, WEBSITE, {
      '@type': 'WebPage', '@id': abs('/') + '#webpage', url: ORIGIN + '/', name: c.seoTitle,
      isPartOf: { '@id': WEBSITE_ID }, inLanguage: 'en', about: { '@id': PERSON_ID },
    }];
    return entry;
  }
  const trail = SERVICE_TYPE[id] ? [['Work with me', '/work-with-me/']] : [];
  const nodes = pageNodes(url, c.seoTitle, crumb, PAGE_TYPE[id], trail);
  if (id === 'about') {
    nodes[0].mainEntity = { '@id': PERSON_ID };
    entry.schema = [PERSON_FULL, PRACTICE].concat(nodes);
    return entry;
  }
  if (SERVICE_TYPE[id] || AUDIENCE[id]) {
    const service = {
      '@type': 'Service', '@id': abs(url) + '#service',
      name: SERVICE_TYPE[id] ? crumb : c.hero.h1.replace(/\.$/, ''),
      serviceType: SERVICE_TYPE[id] || 'Psychotherapy',
      url: abs(url), description, provider: { '@id': PERSON_ID },
    };
    nodes[0].mainEntity = { '@id': service['@id'] };
    if (AUDIENCE[id]) service.audience = { '@type': 'Audience', audienceType: AUDIENCE[id] };
    nodes.push(Object.assign(service, {
      availableChannel: CHANNEL, areaServed: AREA_SERVED,
      offers: offers(OFFER_UNIT[id] || INDIVIDUAL_UNIT),
    }));
  }
  if (FAQ_PAGES.includes(id)) entry.faq = faqOf(c);
  if (id === 'free-tools') {
    nodes.push({
      '@type': 'ItemList', '@id': abs('/free-tools/') + '#collection',
      name: 'Free Tools', numberOfItems: TOOL_LIST.length, itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: TOOL_LIST.map(([p, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, url: abs(p) })),
    });
  }
  entry.schema = nodes.concat([PERSON_REF]);
  return entry;
}

// ─── Articles ────────────────────────────────────────────────────────────────
// Each article in scripts/articles/articles.js, at its own URL, with the title
// tag, meta description and H1 of its brief (article-<slug>.jsx, generated
// from it). Structured data: one BlogPosting with only what the page shows —
// headline, description, the author (the site's one Person, here with the
// URL of the author page the byline links to, /about/), the same Person as
// publisher, the release date, en-GB, its section, the approved author image
// it shows and its word count — plus the breadcrumb the page shows
// (Home › Writing › the article). No FAQPage: the FAQ stays visible only.
function articlePage(a) {
  const art = ARTICLE_REGISTRY.loadArticle(a);
  const url = abs(art.url);
  const posting = {
    '@type': 'BlogPosting', '@id': url + '#article', url, mainEntityOfPage: url,
    headline: art.h1, description: art.description,
    author: { '@type': 'Person', '@id': PERSON_ID, name: art.author.name, url: abs(art.author.href) },
    publisher: { '@id': PERSON_ID },
    datePublished: art.meta.published,
  };
  if (art.meta.modified) posting.dateModified = art.meta.modified;
  // A brief that asks for dateModified to start as the publication timestamp.
  else if (a.schemaModified === 'published') posting.dateModified = art.meta.published;
  Object.assign(posting, { inLanguage: a.inLanguage || 'en-GB', articleSection: art.meta.category });
  // The approved author image the page shows: the article's image, or the
  // author's where the brief keeps the portrait to that field ('author'), or
  // none where it rules a portrait out ('none'): never an invented one.
  if (a.schemaImage === 'author') posting.author.image = abs(art.author.image);
  else if (a.schemaImage !== 'none') posting.image = abs(art.author.image);
  posting.wordCount = art.wordCount;
  const labels = art.meta.labels || [art.meta.category, art.meta.type].filter(Boolean);
  const breadcrumb = {
    '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: COPY.blog.navLabel, item: abs(COPY.blog.url) },
      { '@type': 'ListItem', position: 3, name: art.h1, item: url },
    ],
  };
  return {
    file: ARTICLE_REGISTRY.pageFile(a), url: art.url, priority: '0.7', changefreq: 'monthly',
    name: art.h1,
    title: art.title,
    description: art.description,
    ogType: 'article',
    article: { publishedTime: art.meta.published, modifiedTime: art.meta.modified || null, section: art.meta.category },
    ogTitle: art.title,
    ogDescription: art.description,
    ogImage: abs('/img/og/v2/' + (OG_FILE[a.slug] || a.slug) + '.png'),
    ogImageAlt: art.h1,
    og: { key: OG_FILE[a.slug] || a.slug, label: labels[0], title: art.h1 },
    bundles: [ARTICLE_REGISTRY.dataBundle(a)],
    schema: [posting, breadcrumb],
  };
}
const ARTICLE_PAGES = ARTICLE_REGISTRY.ARTICLES.map(articlePage);

const WLC_DESCRIPTION = 'A free 4-minute quiz on where work is costing you most: switching off, recovery, an open decision, your relationships or how you feel about yourself.';

const PAGES = CANONICAL.map(canonicalPage).concat([
  // ── The Work & Life Check: the main entry tool (work-life-check.jsx on the
  //    clarity engine). Its results are drawn in the page and never get a URL
  //    of their own, so only the landing page exists to be indexed.
  {
    file: 'work-life-check/index.html', url: '/work-life-check/', priority: '0.6', changefreq: 'monthly',
    title: 'The Work & Life Check: A Free Work-Life Balance Quiz',
    description: WLC_DESCRIPTION,
    ogTitle: 'The Work & Life Check: A Free Work-Life Balance Quiz',
    ogDescription: WLC_DESCRIPTION,
    ogImage: abs('/img/og/v2/work-life-check.png'),
    ogImageAlt: 'The Work & Life Check: What is work actually costing you?',
    og: { key: 'work-life-check', label: 'The Work & Life Check', title: 'What is work actually costing you?' },
    schema: toolNodes('/work-life-check/', 'The Work & Life Check',
      'A 17-question reflection on five areas where work can cost more than it shows: switching off, recovery, an open decision, relationships and the weight of performance. A reflection tool, not a clinical assessment or diagnosis.'),
  },
  // ── The two free tools that stay public. Their pages are the tools
  //    themselves. Titles use the words people search with (self-test, quiz);
  //    the descriptions keep the limit: neither is a diagnosis or a verdict.
  {
    file: 'free-tools/burned-out/index.html', url: '/free-tools/burned-out/', priority: '0.5', changefreq: 'yearly',
    title: 'Burnout Self-Test: Are You Burned Out? | 20 Free Questions',
    description: 'A free 20-question burnout self-test. See whether your answers point to exhaustion from work, boredom or a job that no longer fits. Not a clinical diagnosis.',
    ogTitle: 'Burnout Self-Test: Are You Burned Out? | 20 Free Questions',
    ogDescription: 'Directional, not a clinical diagnosis: 20 questions on exhaustion, control, meaning and fit.',
    ogImage: abs('/img/og/clarity-burned-out.png'),
    ogImageAlt: 'Free burnout clarity tool: are you burned out?',
    schema: toolNodes('/free-tools/burned-out/', 'Are you burned out?',
      'A 20-question self-assessment covering exhaustion, cognitive strain, workload, control, boredom, meaning and fit with the work. Directional, not a clinical diagnosis.'),
  },
  {
    file: 'free-tools/quit-your-job/index.html', url: '/free-tools/quit-your-job/', priority: '0.5', changefreq: 'yearly',
    title: 'Should I Quit My Job? A Free Quiz on What’s Driving It',
    description: 'A free 20-question quiz on whether the role, the manager, the company, the field or burnout is behind the urge to leave your job. It won’t decide for you.',
    ogTitle: 'Should I Quit My Job? A Free Quiz on What’s Driving It',
    ogDescription: '20 questions that separate the role, the manager, the company, the field and burnout.',
    ogImage: abs('/img/og/clarity-quit-your-job.png'),
    ogImageAlt: "Free career clarity tool: what's making you want to quit your job?",
    schema: toolNodes('/free-tools/quit-your-job/', "What's making you want to quit your job?",
      'A 20-question self-assessment that distinguishes the role, the manager, the company, the field and burnout as reasons for wanting to leave a job. Directional, not a clinical assessment.'),
  },
]).concat(ARTICLE_PAGES);

module.exports = { BACP_ENTRY, ORIGIN, SITE_NAME, PERSON_ID, WEBSITE_ID, OG_DEFAULT, PAGES, COPY, TOOL_LIST, ARTICLE_PAGES };
