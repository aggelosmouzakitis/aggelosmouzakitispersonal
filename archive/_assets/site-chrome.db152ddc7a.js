// site-chrome.jsx — shared production chrome + universal content layout.
// Plain React, compiled by babel like sidebar.jsx / content-pages.jsx.
// Loaded BEFORE content-pages.js. Exposes on window:
//   SITE, CHROME_PATHS, EXTERNAL, cPath, cT, BrandIcon, ChromeStyles,
//   SiteHeader, SiteFooterX, BlackCtaStrip, UniversalContentLayout, LegacyShell
//
// One green across the whole site: #047857.

// ── Editorial Japandi palette — the entire colour system (ten tokens) ──
// bone/bone-deep = light grounds; forest/forest-deep = dark grounds; green =
// accent on light; sage = accent on forest; ink/ink-2 = text on light;
// on-forest = body on dark; meta = muted on light. Any colour outside this set
// maps to the nearest token — no new values are introduced.
const SITE = {
  bone: '#F3F0E8',
  // primary page ground (retires page-white)
  boneDeep: '#EDE8DB',
  // second light band when two light sections adjoin
  forest: '#16231E',
  // dark sections / header / footer / dark cards
  forestDeep: '#101A16',
  // code blocks, inset panels, dropdown grounds
  green: '#047857',
  // buttons, eyebrows on light, 2px key rules (unchanged)
  greenPressed: '#03654A',
  // explicit hover for every green surface
  sage: '#8FBFA7',
  // every accent that sits on forest
  inkText: '#171919',
  // text on light
  headingInk: '#14201C',
  // headings on light
  ink2: '#3A403A',
  // body copy on light
  onForest: '#C0C9BF',
  // body copy on dark
  metaLight: '#6A6F67',
  // meta on light (replaces #626764)

  // ── Back-compat aliases: existing key names → nearest Japandi token, so every
  //    file that already reads window.SITE keeps working after the recolour. ──
  ink: '#16231E',
  // "dark ground" role → forest
  heroInk: '#14201C',
  // heading ink on light
  paper: '#F3F0E8',
  // = bone
  black: '#101A16',
  // → forest-deep (nearest)
  white: '#F3F0E8',
  // page-white retired → bone (also light text on dark)
  onDark: '#C0C9BF',
  // = on-forest
  greyOnDark: '#C0C9BF',
  // muted-on-dark → on-forest
  meta: '#6A6F67',
  // = meta on light
  rule: 'rgba(23,25,25,0.18)',
  // 1px hairline on light
  ruleOnDark: 'rgba(243,240,232,0.16)',
  // 1px hairline on forest
  // Type roles map onto global CSS custom properties (defined in :root below and
  // in the core-shell <head>). display = heading face (Inter Tight); archivo =
  // display face (Archivo Black EN / Inter Tight 800 EL); body = Inter.
  display: 'var(--font-heading)',
  body: 'var(--font-body)',
  archivo: 'var(--font-display)'
};

// Language switcher (EN⇄EL) — temporarily hidden site-wide. Flip to `true`
// to bring the EN/EL toggle back in both the desktop header and mobile menu.
const SHOW_LANG_SWITCHER = false;

// Bilingual route map — mirrors CORE_PATHS in content-pages.jsx.
const CHROME_PATHS = {
  'home': {
    en: '/',
    el: '/archive/el/'
  },
  'one-to-one': {
    en: '/archive/1-to-1/',
    el: '/archive/el/1-to-1/'
  },
  'about': {
    en: '/about/',
    el: '/archive/el/about/'
  },
  'reviews': {
    en: '/reviews/',
    el: '/archive/el/reviews/'
  },
  'book': {
    en: '/archive/book/',
    el: '/archive/el/book/'
  },
  'diagnostic': {
    en: '/archive/startingdiagnostic/',
    el: '/archive/el/startingdiagnostic/'
  },
  'confidentiality': {
    en: '/confidentiality/',
    el: '/archive/el/confidentiality/'
  },
  'blog': {
    en: '/archive/blog/',
    el: '/archive/blog/'
  },
  'ask-me-anything': {
    en: '/ask-me-anything/',
    el: '/ask-me-anything/el'
  }
};
function cPath(id, lang) {
  const p = CHROME_PATHS[id];
  if (!p) return lang === 'el' ? '/archive/el/' : '/';
  return p[lang] || p.en;
}
const EXTERNAL = {
  undisguised: 'https://undisguisednotes.substack.com/',
  linkedin: 'https://linkedin.com/in/growth-product-manager/',
  youtube: 'https://youtube.com/channel/UCfeHgYhNWwIRgWyRW9J0YCA',
  instagram: 'https://www.instagram.com/_aggelosmouzakitis_/',
  tiktok: 'https://www.tiktok.com/@aggelosmouz'
};
const ext = {
  target: '_blank',
  rel: 'noopener noreferrer'
};
const CHROME_T = {
  en: {
    home: 'Home',
    why: 'About me',
    reviews: 'Reviews',
    apply: 'Apply',
    start: 'START HERE',
    other: 'ΕΛΛΗΝΙΚΑ',
    role1: 'Private business & career advisor',
    role2: 'BACP-registered psychotherapist',
    navigate: 'NAVIGATE',
    content: 'CONTENT',
    follow: 'FOLLOW',
    articles: 'Articles',
    askAnon: 'Ask me something',
    startHere: 'Start Here',
    confidentiality: 'Confidentiality',
    terms: 'Terms',
    privacy: 'Privacy',
    ctaHeading: 'If working harder was going to fix this, it probably would have by now.',
    ctaBtn: 'Apply for a working session',
    menu: 'Menu',
    rights: 'All rights reserved.'
  },
  el: {
    home: 'Αρχική',
    why: 'Ποιος είμαι',
    reviews: 'Κριτικές',
    apply: 'Ζήτησε γνωριμία',
    start: 'ΞΕΚΙΝΑ ΕΔΩ',
    other: 'English',
    role1: 'Σύμβουλος επιχειρήσεων & καριέρας',
    role2: 'Ψυχοθεραπευτής',
    navigate: 'ΠΛΟΗΓΗΣΗ',
    content: 'ΠΕΡΙΕΧΟΜΕΝΟ',
    follow: 'ΑΚΟΛΟΥΘΗΣΕ',
    articles: 'Κείμενα',
    askAnon: 'Ρώτησε ανώνυμα',
    confidentiality: 'Εμπιστευτικότητα',
    terms: 'Όροι χρήσης',
    privacy: 'Πολιτική απορρήτου',
    ctaHeading: 'Αν λυνόταν με περισσότερη δουλειά, μάλλον θα είχε λυθεί ήδη.',
    ctaBtn: 'Ζήτησε μια πρώτη συνάντηση',
    menu: 'Μενού',
    rights: 'Με επιφύλαξη παντός δικαιώματος.'
  }
};
const cT = lang => CHROME_T[lang] || CHROME_T.en;

// ─── "Work with me" dropdown model (English site only) ───────────────────────
// 1:1 pages are live and linked. Under group work, WTF Friday is live (links to
// its page); the remaining group offers are placeholders (not linked).
const WORK_GROUPS = [{
  label: '1:1 private work',
  items: [{
    name: 'Psychotherapy / Decision Coaching',
    href: '/archive/psychotherapy-decision-coaching/',
    id: 'psychotherapy-decision-coaching',
    desc: 'Think through the decision or pattern that keeps circling'
  }, {
    name: 'Career Strategy Consulting',
    href: '/archive/career-strategy-consulting/',
    id: 'career-strategy-consulting',
    desc: 'Build a paid offer while you keep your job'
  }, {
    name: 'Solo Business Growth Consulting',
    href: '/archive/solopreneur-growth-consulting/',
    id: 'solopreneur-growth-consulting',
    desc: 'Grow the business without grinding yourself down'
  }]
}, {
  label: 'Group work',
  items: [{
    name: 'WTF Friday',
    href: '/wtf-friday/',
    id: 'wtf-friday',
    desc: 'Free weekly office hours — bring a real problem, get a real answer'
  }, {
    name: 'Terrible Advice Club',
    soon: true
  }]
}];

// ─── "Clarity tools" dropdown model (English only) ───────────────────────────
// Five self-scoring diagnostics. No landing page: the dropdown is the hub and
// each link goes straight to that tool's starting screen. Titles are sentence
// case; the only intentional all-caps nav label is "CLARITY TOOLS" (uppercased
// by the nav CSS). Ids match the tool slugs and drive aria-current.
const CLARITY_LINKS = [{
  name: "What's limiting your business?",
  href: '/archive/clarity-tools/business-constraint/',
  id: 'business-constraint'
}, {
  name: 'Is it a strategy or execution problem?',
  href: '/archive/clarity-tools/strategy-or-execution/',
  id: 'strategy-or-execution'
}, {
  name: "What's making you want to quit your job?",
  href: '/archive/clarity-tools/quit-your-job/',
  id: 'quit-your-job'
}, {
  name: 'Do you want to become a solopreneur?',
  href: '/archive/clarity-tools/become-a-solopreneur/',
  id: 'become-a-solopreneur'
}, {
  name: 'Are you burned out?',
  href: '/archive/clarity-tools/burned-out/',
  id: 'burned-out'
}];

// ─── Stylesheet ──────────────────────────────────────────────────────────────
// The legacy page shell (scripts/gen-core-pages.js) still ships the sidebar-era
// rules: html,body,#root{height:100%}, #root{display:flex}, #main-scroll{overflow-y:auto}
// and its old accent link colour. Rather than rewrite that generator's CSS,
// the first block below neutralises those rules with equal-or-higher specificity.
const CHROME_CSS = `
:root{
  --font-body:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --font-heading:"Inter Tight","Inter",system-ui,sans-serif;
  --font-display:"Archivo Black","Inter Tight","Inter",system-ui,sans-serif;
  --brand-green:${SITE.green};
  /* Editorial Japandi palette (ten tokens) */
  --bone:${SITE.bone};--bone-deep:${SITE.boneDeep};--forest:${SITE.forest};--forest-deep:${SITE.forestDeep};
  --green:${SITE.green};--green-pressed:${SITE.greenPressed};--sage:${SITE.sage};
  --ink:${SITE.inkText};--heading-ink:${SITE.headingInk};--ink-2:${SITE.ink2};--on-forest:${SITE.onForest};--meta:${SITE.metaLight};
  --rule:${SITE.rule};--rule-on-forest:${SITE.ruleOnDark};
}
html,body,#root{height:auto}
#root{display:block;overflow:visible}
#sidebar{display:none!important}
#main-scroll{overflow:visible;background:${SITE.bone};color:${SITE.inkText}}
#main-scroll::-webkit-scrollbar{width:0}
body{background:${SITE.bone};color:${SITE.inkText};font-family:${SITE.body};font-size:18px;line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:clip}
::selection{background:${SITE.green};color:${SITE.bone}}
#main-scroll a,a{color:inherit;text-decoration:none}
#main-scroll strong{border:0;padding:0;color:inherit;font-weight:600}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid ${SITE.green};outline-offset:2px;border-radius:2px}
/* Global photographic duotone — no full-colour photography anywhere (avatars, OG, portraits) */
img{max-width:100%;filter:grayscale(1) contrast(1.12) brightness(0.96) sepia(0.14)}
/* Single page-level film grain: one overlay per page, above content, below modals */
.site-grain{position:fixed;inset:0;pointer-events:none;z-index:90;opacity:0.40;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='160'%20height='160'%3E%3Cfilter%20id='g'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.9'%20numOctaves='3'%20stitchTiles='stitch'/%3E%3C/filter%3E%3Crect%20width='100%25'%20height='100%25'%20filter='url(%23g)'/%3E%3C/svg%3E");background-size:160px 160px}
@media print{.site-grain{display:none}}

.site-container{width:min(1320px,calc(100% - 2 * clamp(20px,5vw,68px)));margin-inline:auto}

.site-hdr{position:relative;width:100%;min-height:76px;background:${SITE.ink};border-bottom:1px solid rgba(243,240,232,0.16)}
/* Logo hard-left, then the nav + Start here CTA grouped hard-right (design):
   nav takes margin-left:auto so it and everything after it sit against the CTA. */
.site-hdr__in{width:min(100% - 64px,1280px);min-height:76px;display:flex;align-items:center;gap:22px}
.site-hdr__in>*{min-width:0}
/* Pin each slot to its column so the actions/burger stays hard-right even when
   the nav is display:none on mobile — otherwise grid auto-placement pulls the
   last child into the empty middle column. */
.site-hdr__brand{grid-column:1;justify-self:start}
.site-hdr__nav{grid-column:2}
.site-hdr__in>*:last-child{grid-column:3;justify-self:end}
.site-hdr__brand{display:inline-flex;align-items:flex-end;gap:1px;color:${SITE.paper};font-family:${SITE.display};font-size:26px;font-weight:750;line-height:1;letter-spacing:-0.035em;white-space:nowrap}
.site-hdr__brand span{color:${SITE.green}}
.site-hdr__nav{margin-left:auto;display:flex;align-items:center;gap:28px}
.site-hdr__nav a{color:${SITE.paper};font-size:15px;font-weight:650;line-height:1;text-transform:uppercase;letter-spacing:0.04em;opacity:.82;padding-bottom:2px;border-bottom:2px solid transparent;transition:opacity .18s}
.site-hdr__nav a:hover{opacity:1}
.site-hdr__nav a[aria-current]{opacity:1;border-bottom-color:${SITE.green}}
.site-hdr__end{display:flex;align-items:center;gap:14px}
.site-hdr__lang{color:${SITE.paper};font-size:13px;font-weight:700;line-height:1;text-transform:uppercase;letter-spacing:0.045em;opacity:.82;transition:opacity .18s}
.site-hdr__lang:hover{opacity:1}
.hdr-cta{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;background:${SITE.green};color:${SITE.bone};font-size:14px;font-weight:750;line-height:1;text-transform:uppercase;letter-spacing:0.04em;white-space:nowrap;border-radius:0;transition:filter .18s,gap .18s}
.hdr-cta:hover{background:${SITE.greenPressed};gap:11px}
.site-hdr__burger{display:none;width:44px;height:44px;flex-direction:column;align-items:center;justify-content:center;gap:5px;background:none;border:0;cursor:pointer}
.site-hdr__burger span{display:block;width:24px;height:2px;background:${SITE.paper}}
.site-menu{position:relative;z-index:210;background:${SITE.ink};border-bottom:1px solid rgba(243,240,232,0.16);padding-block:20px 28px}
.site-menu .site-container{display:flex;flex-direction:column;align-items:flex-start;gap:16px}
.site-menu a{color:${SITE.paper};font-size:16px;text-transform:uppercase;letter-spacing:0.03em}
.site-menu .hdr-cta{align-self:stretch;justify-content:center;min-height:48px;font-size:13px}

/* ── "Work with me" mega dropdown (desktop) ── */
.site-hdr__work{position:static;display:flex;align-items:center}
.site-hdr__work-btn{display:inline-flex;align-items:center;gap:6px;background:none;border:0;border-bottom:2px solid transparent;cursor:pointer;color:${SITE.paper};font-family:inherit;font-size:15px;font-weight:650;line-height:1;text-transform:uppercase;letter-spacing:0.04em;opacity:.82;padding:0 0 2px;transition:opacity .18s}
.site-hdr__work-btn:hover,.site-hdr__work-btn[aria-expanded="true"]{opacity:1}
.site-hdr__work-caret{width:10px;height:6px;transition:transform .2s ease;opacity:.85}
.site-hdr__work-btn[aria-expanded="true"] .site-hdr__work-caret{transform:rotate(180deg)}
.site-hdr__mega{position:absolute;top:100%;left:50%;transform:translateX(-50%);width:min(640px,calc(100vw - 32px));background:${SITE.forestDeep};border:1px solid rgba(243,240,232,0.14);border-top:2px solid ${SITE.green};border-radius:0;box-shadow:0 30px 70px -24px rgba(0,0,0,0.6);padding:26px 28px 28px;display:grid;grid-template-columns:1fr 1fr;gap:8px 40px;z-index:200}
.site-hdr__mega-col{min-width:0}
.site-hdr__mega-label{font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${SITE.green};margin:2px 0 12px;padding-left:12px}
.site-hdr__mega-item{display:block;padding:9px 12px;border-radius:0;transition:background .16s}
a.site-hdr__mega-item:hover{background:rgba(243,240,232,0.06)}
.site-hdr__mega-name{display:block;font-family:${SITE.display};font-size:16.5px;font-weight:700;line-height:1.2;letter-spacing:-0.012em;color:${SITE.paper}}
a.site-hdr__mega-item:hover .site-hdr__mega-name{color:${SITE.bone}}
.site-hdr__mega-desc{display:block;margin-top:3px;font-size:13px;line-height:1.4;color:${SITE.greyOnDark}}
.site-hdr__mega-item[aria-current] .site-hdr__mega-name{color:${SITE.green}}
.site-hdr__mega-item--soon{cursor:default}
.site-hdr__mega-item--soon .site-hdr__mega-name{color:${SITE.onDark};opacity:.7}
.site-hdr__mega-soon{display:inline-block;margin-top:6px;font-size:10.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${SITE.greyOnDark};border:1px solid rgba(243,240,232,0.22);border-radius:999px;padding:2px 9px}

/* ── "Clarity tools" dropdown (desktop) — single-column, anchored to its button ── */
.site-hdr__clarity{position:relative;display:flex;align-items:center}
.site-hdr__ddown{position:absolute;top:100%;left:50%;transform:translateX(-50%);width:min(424px,calc(100vw - 32px));background:${SITE.forestDeep};border:1px solid rgba(243,240,232,0.14);border-top:2px solid ${SITE.green};border-radius:0;box-shadow:0 30px 70px -24px rgba(0,0,0,0.6);padding:14px 12px;display:flex;flex-direction:column;gap:4px;z-index:200}
.site-hdr__ddown-item{display:block;padding:14px;border-radius:0;transition:background .16s}
a.site-hdr__ddown-item:hover{background:rgba(243,240,232,0.06)}
/* Tool titles stay sentence case (nav <a> forces uppercase; reset it here — the
   only intentional all-caps nav label is "CLARITY TOOLS" itself). */
.site-hdr__ddown-name{display:block;font-family:${SITE.display};font-size:16px;font-weight:700;line-height:1.3;letter-spacing:-0.012em;text-transform:none;color:${SITE.paper}}
a.site-hdr__ddown-item:hover .site-hdr__ddown-name{color:${SITE.bone}}
.site-hdr__ddown-item[aria-current] .site-hdr__ddown-name{color:${SITE.green}}

/* ── "Work with me" section inside the mobile menu ── */
.site-menu__group{width:100%}
.site-menu__acc{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;padding:0;background:none;border:0;cursor:pointer;color:${SITE.paper};font-family:inherit;font-size:16px;font-weight:650;line-height:1;text-transform:uppercase;letter-spacing:0.03em}
.site-menu__acc-caret{flex:none;opacity:.8;transition:transform .2s ease}
.site-menu__acc.is-open .site-menu__acc-caret{transform:rotate(180deg)}
.site-menu__panel{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:6px 0 10px}
.site-menu__label{font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${SITE.sage};margin-top:8px}
.site-menu a.site-menu__sub{text-transform:none;letter-spacing:0;font-size:15px;min-height:40px;display:flex;align-items:center}
.site-menu a.site-menu__sub[aria-current]{color:${SITE.sage}}
.site-menu__soon{color:${SITE.greyOnDark};font-size:15px;min-height:40px;display:flex;align-items:center;gap:10px}
.site-menu__soon small{font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;border:1px solid rgba(243,240,232,0.22);border-radius:999px;padding:2px 8px;color:${SITE.greyOnDark}}

.pill{display:inline-flex;align-items:center;gap:8px;border-radius:999px;font-weight:700;white-space:nowrap;transition:gap .18s,filter .18s}
.pill--green{height:72px;padding-inline:44px;background:${SITE.green};color:${SITE.bone};font-size:16px}
.pill--green:hover{gap:12px;background:${SITE.greenPressed}}
.hero-cta{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:55px;padding:0 24px;background:${SITE.green};color:${SITE.bone};font-size:16px;font-weight:600;letter-spacing:0.01em;white-space:nowrap;border-radius:0;transition:filter .18s,gap .18s}
.hero-cta:hover{background:${SITE.greenPressed};gap:13px}

.cta-strip{padding-block:clamp(86px,10.8vw,132px);text-align:center;background:${SITE.ink}}
.cta-strip__h{margin:0 auto;max-width:20ch;font-family:${SITE.display};font-synthesis:none;font-size:clamp(36px,4.4vw,60px);font-weight:800;line-height:1;letter-spacing:-0.045em;color:${SITE.bone};text-wrap:balance}
.cta-strip .pill--green{margin-top:44px}
.cta-strip__sub{display:inline-flex;gap:8px;margin-top:24px;font-size:15px;color:${SITE.onDark};transition:gap .18s,color .18s}
.cta-strip__sub:hover{gap:12px;color:${SITE.bone}}

.site-ftr{border-top:2px solid ${SITE.green};padding-block:64px 32px;background:${SITE.ink};color:${SITE.onForest}}
.site-ftr__cols{display:grid;grid-template-columns:minmax(280px,1.4fr) repeat(3,minmax(130px,0.55fr));gap:48px;align-items:start}
.site-ftr__cols--en{grid-template-columns:minmax(220px,1.2fr) repeat(4,minmax(120px,0.6fr));gap:40px}
.site-ftr__head{font-size:12px;font-weight:700;letter-spacing:0.12em;color:${SITE.sage};margin-bottom:20px}
.site-ftr nav a{display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.4;margin-bottom:12px;color:${SITE.onForest};transition:color .18s}
.site-ftr nav a:hover{color:${SITE.bone}}
.site-ftr__roles{margin-top:20px;font-size:15px;line-height:1.4;color:${SITE.onDark}}
.site-ftr__rule{height:1px;background:${SITE.ruleOnDark};margin-block:48px 24px}
.site-ftr__legal{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 32px;font-size:13px;color:${SITE.onDark}}
.site-ftr__legal nav{display:flex;flex-wrap:wrap;gap:12px 24px}
.site-ftr__legal nav a{display:inline;margin:0}

.u-hero{background:${SITE.bone};padding-block:106px 86px}
.u-hero h1{margin:0;max-width:15ch;font-family:${SITE.display};font-synthesis:none;font-size:clamp(52px,5.8vw,82px);font-weight:800;line-height:0.96;letter-spacing:-0.05em;color:${SITE.headingInk}}
.u-hero p{max-width:65ch;margin:32px 0 0;font-size:21px;line-height:1.55;color:${SITE.ink2}}
.u-main{background:${SITE.bone};padding-block:0 115px;color:${SITE.inkText}}

/* ── Shared inner-page shell: asymmetrical editorial grid (rail | reading column | gutter) ── */
.u-shell{max-width:1180px;margin-inline:auto;padding-inline:clamp(24px,5vw,72px);display:grid;grid-template-columns:minmax(120px,170px) minmax(0,760px) minmax(0,1fr);column-gap:clamp(28px,4vw,64px)}
.u-shell--wide{grid-template-columns:minmax(120px,170px) minmax(0,860px) minmax(0,1fr)}
.u-shell__rail{grid-column:1;min-width:0}
.u-shell__rail::before{content:"";display:block;width:100%;height:3px;background:var(--brand-green,${SITE.green})}
.u-shell__rail .u-eyebrow{display:block;margin-top:16px;font-family:${SITE.body};font-size:12px;font-weight:700;line-height:1.4;letter-spacing:0.10em;text-transform:uppercase;color:${SITE.green}}
.u-shell__body{grid-column:2;min-width:0}
.u-shell__gutter{grid-column:3}

.u-read,.u-shell__body{font-size:19px;line-height:1.72;color:${SITE.inkText}}
.u-read{width:min(740px,calc(100% - 40px));margin-inline:auto}
.u-read h1,.u-shell__body h1{font-family:${SITE.display};font-synthesis:none;font-size:clamp(48px,5vw,64px);font-weight:800;line-height:0.98;letter-spacing:-0.045em;margin:0 0 32px}
.u-read h2,.u-shell__body h2{margin:80px 0 24px;font-family:${SITE.display};font-synthesis:none;font-size:clamp(32px,3.6vw,46px);font-weight:800;line-height:1.04;letter-spacing:-0.04em}
.u-read h3,.u-shell__body h3{margin:48px 0 16px;font-family:${SITE.display};font-synthesis:none;font-size:clamp(24px,2.8vw,32px);font-weight:750;line-height:1.1;letter-spacing:-0.03em}
.u-read p + p,.u-shell__body p + p{margin-top:24px}
.u-read ul,.u-read ol,.u-shell__body ul,.u-shell__body ol{margin:24px 0;padding-left:24px}
.u-read li + li,.u-shell__body li + li{margin-top:12px}
#main-scroll .u-read a,.u-read a,.u-shell__body a{color:${SITE.green};text-decoration:underline;text-underline-offset:3px}
.u-read blockquote,.u-shell__body blockquote{margin:48px 0;padding-left:28px;border-left:4px solid ${SITE.green};font-family:${SITE.display};font-size:28px;line-height:1.3}
.u-read hr,.u-shell__body hr{border:0;border-top:1px solid ${SITE.rule};margin:64px 0}
.u-read img,.u-shell__body img{display:block;height:auto;margin:48px 0}
.u-form{width:min(760px,calc(100% - 40px));margin-inline:auto}

/* One shared branded callout for deeper pages (dark band, warm text, green rule) */
.u-callout{margin:40px 0;padding:26px 30px;background:${SITE.forest};color:${SITE.bone};border-left:3px solid ${SITE.sage};border-radius:0}
.u-callout :is(p,li){color:${SITE.onForest}}
.u-callout > *:first-child{margin-top:0}
.u-callout > *:last-child{margin-bottom:0}

.u-faq details{border-top:1px solid ${SITE.rule};padding:20px 0}
.u-faq details:last-of-type{border-bottom:1px solid ${SITE.rule}}
.u-faq summary{display:flex;justify-content:space-between;align-items:baseline;gap:24px;cursor:pointer;list-style:none;font-weight:600;font-size:20px;line-height:1.4}
.u-faq summary::-webkit-details-marker{display:none}
.u-faq summary::after{content:"+";color:${SITE.green};font-size:26px;line-height:1;flex-shrink:0}
.u-faq details[open] summary::after{content:"\\2212"}
.u-faq details > *:not(summary){margin-top:16px}
.u-faq--dark details{border-color:${SITE.ruleOnDark}}
.u-faq--dark summary{color:${SITE.bone}}
.u-faq--dark summary::after{color:${SITE.sage}}
.u-faq--dark details > *:not(summary){color:${SITE.onDark}}

.u-related a{display:flex;justify-content:space-between;gap:24px;padding:20px 0;border-top:1px solid ${SITE.rule};color:${SITE.inkText}}
.u-related a:last-child{border-bottom:1px solid ${SITE.rule}}
.u-related a:hover{color:${SITE.green}}

.u-notice{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 32px;padding:24px 0;border-top:1px solid ${SITE.rule};border-bottom:1px solid ${SITE.rule};margin-bottom:56px}
.u-notice p{margin:0;font-size:19px;line-height:1.5;max-width:52ch}
.u-notice a{font-weight:700;font-size:14px;letter-spacing:0.06em;color:${SITE.green}}

@media (max-width:960px){.site-ftr__cols,.site-ftr__cols--en{grid-template-columns:repeat(2,minmax(0,1fr));gap:48px}}
@media (max-width:680px){
  .site-hdr,.site-hdr__in{min-height:68px}
  .site-hdr__brand{font-size:23px}
  .site-hdr__nav,.site-hdr__lang,.site-hdr__end{display:none}
  .site-hdr__in>*:last-child{margin-left:auto}
  .site-hdr__burger{display:flex}
}
@media (max-width:900px){
  .u-shell,.u-shell--wide{grid-template-columns:1fr;column-gap:0}
  .u-shell__rail{grid-column:1;margin-bottom:20px}
  .u-shell__rail::before{width:56px}
  .u-shell__rail .u-eyebrow{margin-top:12px}
  .u-shell__body{grid-column:1}
  .u-shell__gutter{display:none}
}
@media (max-width:640px){
  .site-ftr__cols{grid-template-columns:1fr;gap:40px}
  .site-ftr__legal{flex-direction:column;align-items:flex-start;gap:20px}
  .u-hero{padding-block:67px 58px}
  .u-read,.u-shell__body{font-size:18px}
  .u-read h2,.u-shell__body h2{margin-top:56px}
}
@media (max-width:680px){
  .pill--green{max-width:100%;padding-inline:clamp(22px,6.5vw,44px);font-size:clamp(15px,2.35vw,16px)}
}
@media (max-width:520px){
  .cta-strip__h{font-size:clamp(28px,6.9vw,36px)}
}
@media (max-width:420px){
  .hero-cta{padding-inline:16px}
}
@media (max-width:360px){
  .hero-cta{max-width:100%;padding-inline:16px;gap:8px}
  html[lang="el"] .hero-cta{font-size:14px}
}
@media (prefers-reduced-motion: reduce){*{transition-duration:.001ms!important;animation-duration:.001ms!important}}
@media print{#sidebar{display:none!important}.site-hdr,.site-ftr,.cta-strip{display:none!important}}
`;
function ChromeStyles() {
  return React.createElement('style', {
    dangerouslySetInnerHTML: {
      __html: CHROME_CSS
    }
  });
}

// ─── Brand icons (monochrome, currentColor) ──────────────────────────────────
const BRAND_PATHS = {
  LinkedIn: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z',
  Instagram: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07zM12 7.85a4.15 4.15 0 1 0 0 8.3 4.15 4.15 0 0 0 0-8.3zm0 6.85a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4zm5.28-7.01a.97.97 0 1 1-1.94 0 .97.97 0 0 1 1.94 0z',
  YouTube: 'M23.5 6.51a3.02 3.02 0 0 0-2.12-2.14C19.5 3.86 12 3.86 12 3.86s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.51C0 8.4 0 12 0 12s0 3.6.5 5.49a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.6 24 12 24 12s0-3.6-.5-5.49zM9.55 15.57V8.43L15.82 12l-6.27 3.57z',
  TikTok: 'M16.6 5.82a4.28 4.28 0 0 1-1.06-2.82h-3.1v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 1 1 .8-5.05V9.7a5.7 5.7 0 0 0-.8-.06 5.68 5.68 0 1 0 5.68 5.68V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.29 4.29 0 0 1-3.23-1.48z'
};
function BrandIcon({
  name,
  size
}) {
  const s = size || 16;
  return React.createElement('svg', {
    width: s,
    height: s,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    'aria-hidden': 'true',
    style: {
      flexShrink: 0
    }
  }, React.createElement('path', {
    d: BRAND_PATHS[name]
  }));
}
function Wordmark({
  lang
}) {
  return React.createElement('a', {
    className: 'site-hdr__brand',
    href: cPath('home', lang),
    'aria-label': 'Aggelos Mouzakitis'
  }, 'Aggelos', React.createElement('span', null, '.'));
}

// ─── HEADER ──────────────────────────────────────────────────────────────────
function SiteHeader({
  page,
  lang = 'en'
}) {
  const [open, setOpen] = React.useState(false); // mobile burger menu
  const [mWork, setMWork] = React.useState(false); // mobile "Work with me" accordion
  const [work, setWork] = React.useState(false); // desktop "Work with me" mega
  const [clarity, setClarity] = React.useState(false); // desktop "Clarity tools" dropdown
  const workTimer = React.useRef(null);
  const clarityTimer = React.useRef(null);
  const openWork = () => {
    if (workTimer.current) {
      clearTimeout(workTimer.current);
      workTimer.current = null;
    }
    setWork(true);
  };
  const closeWorkSoon = () => {
    if (workTimer.current) clearTimeout(workTimer.current);
    workTimer.current = setTimeout(() => setWork(false), 130);
  };
  const openClarity = () => {
    if (clarityTimer.current) {
      clearTimeout(clarityTimer.current);
      clarityTimer.current = null;
    }
    setClarity(true);
  };
  const closeClaritySoon = () => {
    if (clarityTimer.current) clearTimeout(clarityTimer.current);
    clarityTimer.current = setTimeout(() => setClarity(false), 130);
  };
  React.useEffect(() => () => {
    if (workTimer.current) clearTimeout(workTimer.current);
    if (clarityTimer.current) clearTimeout(clarityTimer.current);
  }, []);
  const t = cT(lang);
  const other = lang === 'el' ? 'en' : 'el';
  const showWork = lang === 'en'; // offer pages + group work are English-only
  const showClarity = lang === 'en'; // clarity tools are English-only
  const homeItem = {
    id: 'home',
    label: t.home
  };
  const restItems = [{
    id: 'about',
    label: t.why
  }, {
    id: 'reviews',
    label: t.reviews
  }];
  const link = it => React.createElement('a', {
    key: it.id,
    href: cPath(it.id, lang),
    'aria-current': page === it.id ? 'page' : undefined
  }, it.label);
  const langHref = CHROME_PATHS[page] ? cPath(page, other) : other === 'el' ? '/archive/el/' : '/';
  // English header CTA is the "Start Here" orientation flow; Greek keeps the
  // "ask anonymously" VideoAsk form (no Greek Start Here page).
  const ctaHref = lang === 'el' ? 'https://www.videoask.com/fuv51iuq1' : '/archive/start-here/';
  // Greek label is intentionally plain uppercase (no accents on capitals).
  const ctaLabel = lang === 'el' ? 'ΡΩΤΑ ΑΝΩΝΥΜΑ' : 'START HERE';
  const ctaExt = lang === 'el' ? ext : null;
  // Keep the START HERE CTA present in the header on every page (including the
  // Start Here flow itself, where it acts as a "start over"); it never disappears.
  const showCta = true;

  // Desktop mega-dropdown ("Work with me")
  const megaCol = group => React.createElement('div', {
    className: 'site-hdr__mega-col',
    key: group.label
  }, React.createElement('div', {
    className: 'site-hdr__mega-label'
  }, group.label), group.items.map(it => it.soon ? React.createElement('div', {
    className: 'site-hdr__mega-item site-hdr__mega-item--soon',
    key: it.name
  }, React.createElement('span', {
    className: 'site-hdr__mega-name'
  }, it.name), React.createElement('span', {
    className: 'site-hdr__mega-soon'
  }, 'Coming soon')) : React.createElement('a', {
    className: 'site-hdr__mega-item',
    key: it.name,
    href: it.href,
    role: 'menuitem',
    'aria-current': page === it.id ? 'page' : undefined,
    onClick: () => setWork(false)
  }, React.createElement('span', {
    className: 'site-hdr__mega-name'
  }, it.name), React.createElement('span', {
    className: 'site-hdr__mega-desc'
  }, it.desc))));
  const workDropdown = React.createElement('div', {
    key: 'work',
    className: 'site-hdr__work',
    onMouseEnter: openWork,
    onMouseLeave: closeWorkSoon,
    onKeyDown: ev => {
      if (ev.key === 'Escape') setWork(false);
    }
  }, React.createElement('button', {
    className: 'site-hdr__work-btn',
    type: 'button',
    'aria-haspopup': 'true',
    'aria-expanded': work ? 'true' : 'false',
    onClick: () => setWork(v => !v)
  }, React.createElement('span', null, 'Work with me'), React.createElement('svg', {
    className: 'site-hdr__work-caret',
    viewBox: '0 0 10 6',
    'aria-hidden': 'true'
  }, React.createElement('path', {
    d: 'M1 1l4 4 4-4',
    stroke: 'currentColor',
    strokeWidth: '1.6',
    fill: 'none',
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }))), work && React.createElement('div', {
    className: 'site-hdr__mega',
    role: 'menu',
    onMouseEnter: openWork,
    onMouseLeave: closeWorkSoon
  }, WORK_GROUPS.map(megaCol)));

  // Desktop dropdown ("Clarity tools") — single column, straight-to-tool links.
  const clarityDropdown = React.createElement('div', {
    key: 'clarity',
    className: 'site-hdr__clarity',
    onMouseEnter: openClarity,
    onMouseLeave: closeClaritySoon,
    onKeyDown: ev => {
      if (ev.key === 'Escape') setClarity(false);
    }
  }, React.createElement('button', {
    className: 'site-hdr__work-btn',
    type: 'button',
    'aria-haspopup': 'true',
    'aria-expanded': clarity ? 'true' : 'false',
    onClick: () => setClarity(v => !v)
  }, React.createElement('span', null, 'Clarity tools'), React.createElement('svg', {
    className: 'site-hdr__work-caret',
    viewBox: '0 0 10 6',
    'aria-hidden': 'true'
  }, React.createElement('path', {
    d: 'M1 1l4 4 4-4',
    stroke: 'currentColor',
    strokeWidth: '1.6',
    fill: 'none',
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }))), clarity && React.createElement('div', {
    className: 'site-hdr__ddown',
    role: 'menu',
    onMouseEnter: openClarity,
    onMouseLeave: closeClaritySoon
  }, CLARITY_LINKS.map(it => React.createElement('a', {
    className: 'site-hdr__ddown-item',
    key: it.id,
    href: it.href,
    role: 'menuitem',
    'aria-current': page === it.id ? 'page' : undefined,
    onClick: () => setClarity(false)
  }, React.createElement('span', {
    className: 'site-hdr__ddown-name'
  }, it.name)))));

  // English header is deliberately lean: Work with me, About, START HERE →.
  // Greek keeps its current Home / About / Reviews nav until it is localised.
  const aboutItem = {
    id: 'about',
    label: t.why
  };
  let navChildren;
  if (lang === 'en') {
    navChildren = [];
    if (showWork) navChildren.push(workDropdown);
    navChildren.push(link(aboutItem));
  } else {
    navChildren = [link(homeItem)];
    restItems.forEach(it => navChildren.push(link(it)));
  }

  // Mobile "Work with me" — collapsible accordion inside the burger menu, so the
  // offers stay tucked away instead of spilling the whole tree into the menu.
  const workMobile = showWork ? React.createElement('div', {
    className: 'site-menu__group',
    key: 'work-m'
  }, React.createElement('button', {
    type: 'button',
    className: 'site-menu__acc' + (mWork ? ' is-open' : ''),
    'aria-expanded': mWork ? 'true' : 'false',
    'aria-controls': 'site-menu-work',
    onClick: () => setMWork(v => !v)
  }, React.createElement('span', null, 'Work with me'), React.createElement('svg', {
    className: 'site-menu__acc-caret',
    viewBox: '0 0 10 6',
    width: 12,
    height: 8,
    'aria-hidden': 'true'
  }, React.createElement('path', {
    d: 'M1 1l4 4 4-4',
    stroke: 'currentColor',
    strokeWidth: '1.6',
    fill: 'none',
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  }))), mWork && React.createElement('div', {
    className: 'site-menu__panel',
    id: 'site-menu-work'
  }, WORK_GROUPS.map(group => React.createElement(React.Fragment, {
    key: group.label
  }, React.createElement('div', {
    className: 'site-menu__label'
  }, group.label), group.items.map(it => it.soon ? React.createElement('div', {
    className: 'site-menu__soon',
    key: it.name
  }, React.createElement('span', null, it.name), React.createElement('small', null, 'Coming soon')) : React.createElement('a', {
    className: 'site-menu__sub',
    key: it.name,
    href: it.href,
    'aria-current': page === it.id ? 'page' : undefined
  }, it.name)))))) : null;

  // Mobile "Clarity tools" section (expanded list inside the burger menu)
  const clarityMobile = showClarity ? React.createElement(React.Fragment, {
    key: 'clarity-m'
  }, React.createElement('div', {
    className: 'site-menu__label'
  }, 'Clarity tools'), CLARITY_LINKS.map(it => React.createElement('a', {
    className: 'site-menu__sub',
    key: it.id,
    href: it.href,
    'aria-current': page === it.id ? 'page' : undefined
  }, it.name))) : null;
  let menuChildren;
  if (lang === 'en') {
    menuChildren = [];
    if (workMobile) menuChildren.push(workMobile);
    menuChildren.push(link(aboutItem));
  } else {
    menuChildren = [link(homeItem)];
    restItems.forEach(it => menuChildren.push(link(it)));
  }
  if (SHOW_LANG_SWITCHER) menuChildren.push(React.createElement('a', {
    key: 'lang',
    href: langHref,
    hrefLang: other,
    style: {
      color: SITE.onDark
    }
  }, t.other));
  if (showCta) menuChildren.push(React.createElement('a', {
    key: 'cta',
    className: 'hdr-cta',
    href: ctaHref,
    ...ctaExt
  }, React.createElement('span', null, ctaLabel), React.createElement('span', null, '→')));
  return React.createElement(React.Fragment, null, React.createElement('header', {
    className: 'site-hdr'
  }, React.createElement('div', {
    className: 'site-container site-hdr__in'
  }, React.createElement(Wordmark, {
    lang
  }), React.createElement('nav', {
    className: 'site-hdr__nav'
  }, navChildren), React.createElement('div', {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifySelf: 'end'
    }
  }, React.createElement('div', {
    className: 'site-hdr__end'
  }, SHOW_LANG_SWITCHER && React.createElement('a', {
    className: 'site-hdr__lang',
    href: langHref,
    hrefLang: other
  }, t.other), showCta && React.createElement('a', {
    className: 'hdr-cta',
    href: ctaHref,
    ...ctaExt
  }, React.createElement('span', null, ctaLabel), React.createElement('span', null, '→'))), React.createElement('button', {
    className: 'site-hdr__burger',
    type: 'button',
    'aria-label': t.menu,
    'aria-expanded': open ? 'true' : 'false',
    onClick: () => setOpen(!open)
  }, React.createElement('span'), React.createElement('span'), React.createElement('span'))))), open && React.createElement('div', {
    className: 'site-menu'
  }, React.createElement('div', {
    className: 'site-container'
  }, menuChildren)));
}

// ─── BLACK CTA STRIP ─────────────────────────────────────────────────────────
function BlackCtaStrip({
  lang = 'en',
  heading,
  label
}) {
  const t = cT(lang);
  return React.createElement('section', {
    className: 'cta-strip'
  }, React.createElement('div', {
    className: 'site-container'
  }, React.createElement('h2', {
    className: 'cta-strip__h'
  }, heading || t.ctaHeading), React.createElement('div', null, React.createElement('a', {
    className: 'pill pill--green',
    href: '/archive/start-here/'
  }, React.createElement('span', null, label || 'START HERE'), React.createElement('span', null, '→'))), React.createElement('a', {
    className: 'cta-strip__sub',
    href: cPath('confidentiality', lang)
  }, React.createElement('span', null, t.confidentiality), React.createElement('span', null, '→'))));
}

// ─── FOOTER ──────────────────────────────────────────────────────────────────
function SiteFooterX({
  lang = 'en'
}) {
  const t = cT(lang);
  const year = new Date().getFullYear();
  const social = (name, href, label) => React.createElement('a', {
    href,
    key: name,
    ...ext
  }, React.createElement(BrandIcon, {
    name
  }), React.createElement('span', null, label || name));
  return React.createElement('footer', {
    className: 'site-ftr'
  }, React.createElement('div', {
    className: 'site-container'
  }, React.createElement('div', {
    className: 'site-ftr__cols' + (lang === 'en' ? ' site-ftr__cols--en' : '')
  }, React.createElement('div', null, React.createElement('div', {
    className: 'site-hdr__brand',
    style: {
      fontSize: 20
    }
  }, 'Aggelos', React.createElement('span', null, '.')), React.createElement('div', {
    className: 'site-ftr__roles'
  }, React.createElement('div', null, t.role1), React.createElement('div', {
    style: {
      marginTop: 8
    }
  }, t.role2))),
  // Work with me — the three paid offers + WTF Friday (English only, mirrors
  // the header dropdown and the homepage "Work with me" section).
  lang === 'en' ? React.createElement('nav', null, React.createElement('div', {
    className: 'site-ftr__head'
  }, 'WORK WITH ME'), React.createElement('a', {
    href: '/archive/psychotherapy-decision-coaching/'
  }, 'Psychotherapy / decision coaching'), React.createElement('a', {
    href: '/archive/career-strategy-consulting/'
  }, 'Career strategy consulting'), React.createElement('a', {
    href: '/archive/solopreneur-growth-consulting/'
  }, 'Solo business growth consulting'), React.createElement('a', {
    href: '/wtf-friday/'
  }, 'WTF Friday')) : null, React.createElement('nav', null, React.createElement('div', {
    className: 'site-ftr__head'
  }, t.navigate), React.createElement('a', {
    href: cPath('home', lang)
  }, t.home), React.createElement('a', {
    href: cPath('about', lang)
  }, t.why), React.createElement('a', {
    href: cPath('reviews', lang)
  }, t.reviews),
  // English: Start Here orientation flow. Greek has no Start Here page,
  // so it keeps the Greek diagnostic ("get to know each other") link.
  lang === 'en' ? React.createElement('a', {
    href: '/archive/start-here/'
  }, t.startHere) : React.createElement('a', {
    href: cPath('diagnostic', lang)
  }, t.apply)), React.createElement('nav', null, React.createElement('div', {
    className: 'site-ftr__head'
  }, t.content), React.createElement('a', {
    href: EXTERNAL.undisguised,
    ...ext
  }, t.articles + ' ↗'), React.createElement('a', {
    href: EXTERNAL.youtube,
    ...ext
  }, 'YouTube ↗'), React.createElement('a', lang === 'el' ? {
    href: 'https://www.videoask.com/fuv51iuq1',
    ...ext
  } : {
    href: cPath('ask-me-anything', lang)
  }, t.askAnon + ' ↗')), React.createElement('nav', null, React.createElement('div', {
    className: 'site-ftr__head'
  }, t.follow), social('LinkedIn', EXTERNAL.linkedin), social('Instagram', EXTERNAL.instagram), social('TikTok', EXTERNAL.tiktok))), React.createElement('div', {
    className: 'site-ftr__rule'
  }), React.createElement('div', {
    className: 'site-ftr__legal'
  }, React.createElement('div', null, '© ' + year + ' Aggelos Mouzakitis. ' + t.rights), React.createElement('nav', null, React.createElement('a', {
    href: cPath('confidentiality', lang)
  }, t.confidentiality), React.createElement('a', {
    href: cPath('confidentiality', lang) + '#terms'
  }, t.terms), React.createElement('a', {
    href: cPath('confidentiality', lang) + '#privacy'
  }, t.privacy)))));
}

// ─── UNIVERSAL CONTENT LAYOUT ────────────────────────────────────────────────
// For indexed long-form pages authored with this layout: supplies chrome, the
// light page hero and the reading column. Content passes through unchanged.
function UniversalContentLayout({
  page,
  lang = 'en',
  title,
  standfirst,
  children,
  ctaHeading,
  ctaLabel,
  wide
}) {
  return React.createElement(React.Fragment, null, React.createElement(ChromeStyles), React.createElement(SiteHeader, {
    page,
    lang
  }), React.createElement('main', null, React.createElement('section', {
    className: 'u-hero'
  }, React.createElement('div', {
    className: 'site-container'
  }, React.createElement('h1', null, title), standfirst ? React.createElement('p', null, standfirst) : null)), React.createElement('section', {
    className: 'u-main'
  }, React.createElement('div', {
    className: wide ? 'site-container' : 'u-read'
  }, children)), React.createElement(BlackCtaStrip, {
    lang,
    heading: ctaHeading,
    label: ctaLabel
  })), React.createElement(SiteFooterX, {
    lang
  }));
}

// ─── LEGACY SHELL ────────────────────────────────────────────────────────────
// For existing indexed pages that already render their own h1 and body copy
// (specialty/SEO/form pages). Supplies chrome + reading typography only, so no
// heading, copy, slug, canonical or structured data changes.
// form=true swaps the reading column for the centred form container so third-
// party embeds keep their own internals untouched.
function InnerShell({
  children,
  wide,
  eyebrow
}) {
  return React.createElement('div', {
    className: wide ? 'u-shell u-shell--wide' : 'u-shell'
  }, React.createElement('div', {
    className: 'u-shell__rail'
  }, eyebrow ? React.createElement('span', {
    className: 'u-eyebrow'
  }, eyebrow) : null), React.createElement('div', {
    className: 'u-shell__body'
  }, children));
}
function LegacyShell({
  page,
  lang = 'en',
  children,
  form,
  wide,
  cta = true,
  eyebrow,
  bare
}) {
  // form → centred form/embed container (no rail); bare → raw wide container;
  // otherwise → the shared inner-page shell (editorial rail + reading column).
  let inner;
  if (form) inner = React.createElement('div', {
    className: 'u-form'
  }, children);else if (bare) inner = React.createElement('div', {
    className: 'site-container'
  }, children);else inner = React.createElement(InnerShell, {
    wide,
    eyebrow
  }, children);
  return React.createElement(React.Fragment, null, React.createElement(ChromeStyles), React.createElement(SiteHeader, {
    page,
    lang
  }), React.createElement('main', null, React.createElement('section', {
    className: 'u-main',
    style: {
      paddingBlock: '64px 96px'
    }
  }, inner), cta ? React.createElement(BlackCtaStrip, {
    lang
  }) : null), React.createElement(SiteFooterX, {
    lang
  }));
}
Object.assign(window, {
  SITE,
  CHROME_PATHS,
  EXTERNAL,
  cPath,
  cT,
  BrandIcon,
  Wordmark,
  ChromeStyles,
  SiteHeader,
  SiteFooterX,
  BlackCtaStrip,
  UniversalContentLayout,
  LegacyShell
});
