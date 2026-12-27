// articles.js — the articles the site publishes outside the canonical copy.
//
// An article lives at its own URL (/work-anxiety/, not /blog/<slug>/) and sits
// on the blog: it is listed under Featured on /blog/ (newest first), its
// breadcrumb is Home › Writing, and the header shows Writing as its section.
//
// Each entry names its editorial brief, content/articles/<slug>.md: Part 1 the
// page spec (URL, title tag, meta description, H1), Part 2 the article itself
// (the editorial source of truth), Part 3 the implementation notes (TOC labels
// and anchor IDs, author block, CTA) and Part 4 the QA list. Below are only the
// decisions a brief leaves to the implementation.
//
//   node scripts/articles/extract-articles.js   # brief → site-articles.jsx, article-<slug>.jsx
//   node scripts/articles/check-articles.js     # the published page against the brief
//
// scripts/seo/site-meta.js gives each article its metadata and BlogPosting,
// scripts/gen-site-pages.js its page shell.
//
// Fields
//   published   the genuine release, ISO 8601 with its offset (Europe/Dublin
//               and Europe/London are both +01:00 until 25 October 2026). The
//               visible "October 2026" and datePublished both come from here:
//               if the page goes live on another day, change it and re-run
//               the pipeline.
//   modified    only after a substantive revision: adds dateModified and a
//               visible "Updated <Month YYYY>". Never for a typo fix.
//   authorImage the brief's "[USE APPROVED AGGELOS AUTHOR IMAGE]": the approved
//               About portrait, already the image of the site's Person entity.
//   related     the canonical page the /blog/ listing names under "Related:".
//   table       caption: the table's <caption> — a sentence moved from the end
//               of the paragraph before the table (captionFrom 'paragraph',
//               the default; visible once), or one Part 3 writes
//               (captionFrom 'brief'); captionHidden keeps it for assistive
//               technology only. Without a caption the table is named by its
//               section's H2. note: the start of the paragraph next to the
//               table (before or after it) that describes it
//               (aria-describedby). narrow: below 640px, 'stack' (labelled
//               row groups, the default), 'scroll' (the table scrolls in a
//               labelled, focusable region) or 'fit' (a narrow table that
//               stays a table and wraps). A "---:" delimiter right-aligns its
//               column (amounts). rowHeaders: false when the first column is
//               not a label for its row (two columns set side by side).
//   tables      several tables: one such config each, in the article's order.
//   callout     the one safety callout, if the brief asks for one: the final
//               paragraph of `section`, beginning with `startsWith`.
//   wordCount   what the brief counts: 'headline', 'deck', 'body' (the
//               introduction and every section, FAQ included), 'references'.
//               Never the breadcrumb, metadata line, author block, TOC or CTA.
//   url         the page's path when it is not /<slug>/ (an essay brought back
//               keeps its original /blog/<slug>/).
//   source      an essay brought back: the archived page its text comes from
//               (scripts/articles/from-archive.js); check-articles.js proves
//               the page carries that text word for word.
//   listing     an essay brought back: the title of the canonical Featured
//               entry on /blog/ it makes real (that entry's own wording stays;
//               it gains the date, the read time and its links).
//   close       'writing': no CTA of its own; the page ends with the Writing
//               page's close from the canonical copy.
//   labels      the metadata line's labels when the brief fixes them
//               ("Guide · <date> · …"); default: category, then type.
//   replaces    an article that substantively replaces an earlier one at
//               another URL: those former URLs, each a direct 301 here
//               (netlify.toml, scripts/seo/routes.js). `published` keeps the
//               first publication date as recorded, and `modified` is the day
//               the revision went live, both as dates where no verified time
//               exists (no time of day or offset invented).
//   schemaModified 'published' when the brief asks for dateModified to equal
//               the publication timestamp until a substantive update (no
//               visible "Updated").
//   relink      links in Part 2 to a page the site has since merged into
//               another: { from: to }, the target its netlify.toml 301 rule
//               already gives (the extractor checks it). The anchor text stays;
//               the link skips the redirect.
//   citations   true when the article cites its references by number: each
//               [n] in the text links to the nth reference (#ref-n), which
//               carries that id. Every reference must be cited; the words of
//               the text are unchanged.
//   notice      the H2 of a section the brief keeps fully visible in the
//               restrained notice treatment (an urgent-help section): the
//               whole section, heading included, in the callout's style.
//   contextLinks internal links the site adds to the article's own wording,
//               beyond those its brief supplies: [exact phrase, href]. The
//               phrase must occur once and outside any link; it is wrapped,
//               never reworded. Used sparingly, to tie the guides together and
//               give each a path to its service page. A phrase that recurs
//               takes a third element, the longer text that holds it once
//               ([phrase, href, within]); only the phrase is linked.
//   figures     how each figure of the article (![alt](figure:id "caption") in
//               Part 2) is drawn, by id: { type, … } (site-pages.jsx,
//               ArticleFigure). The numbers drawn are the ones its caption and
//               the text beside it give.
//   table.chart draws a table as a chart, from its own cells: { type: 'bars' |
//               'pairs' | 'dots' | 'donut', col(s) }. The table stays a table.
//   stats       the H2 of the section whose list is drawn as statement cards.
//   voices      { invented }: every block quote is a quotation with its
//               attribution (“…” — who). One ending " · <invented>" is
//               fiction, labelled as such in its text and its styling; any
//               other must end with the number of the study it comes from.
//   pull        the attribution of the author's own pull quotes: a block quote
//               ending " — <pull>" is set as one, apart from the participants'.
//   opening     { paragraphs, listing }: how many paragraphs open the article
//               under its H1 (default 1, the deck), and how many of them the
//               listing on /blog/ shows (default 1).
//   scripts     plain scripts the page loads besides site-header.js.
//   inLanguage  for BlogPosting (default en-GB, as the guides' briefs ask).
//   schemaImage 'none' when the brief rules out the author portrait as the
//               article's image; 'author' when the brief keeps it to the
//               author's image field (the BlogPosting's author, not the
//               article); default: the approved author image.
//   links       Part 2's [INTERNAL LINK NEEDED: …] placeholders, by their text.
//               While unresolved (null, or { pointer } without `resolved`),
//               the pointer stays out of the published page and
//               check-articles.js reports a PUBLICATION BLOCKER. The pointer is
//               the sentence holding the placeholder, or `pointer` (the exact
//               text, placeholder included) when the sentences before it only
//               lead to the link. To resolve one, once its page is live and
//               its canonical URL verified, set `resolved` to the Markdown
//               that replaces the pointer (or, for null entries, give that
//               Markdown as a string: it replaces the placeholder alone).
//               Never a guessed URL.

const ARTICLES = [
  {
    slug: 'work-anxiety',
    contextLinks: [['Becoming anxious in a new role', '/new-job-anxiety/'], ['Fear of being exposed as inadequate', '/imposter-syndrome-at-work/'], ['perfectionism develops around preventing criticism or embarrassment', '/perfectionism-at-work/'], ['assuming that ambition itself is the problem', '/what-if-therapy-makes-me-less-ambitious/'], ['an attempt to remove every uncertainty about the week', '/worrying-about-the-future/']],
    brief: 'content/articles/work-anxiety.md',
    published: '2026-10-01T22:04:00+01:00',
    modified: null,
    category: 'Guide',
    readTime: '20 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Anxiety & Overthinking', href: '/anxiety-overthinking/' },
    table: { caption: 'The columns can both describe the same person.', note: 'The table below offers' },
    callout: { section: 'When professional help makes sense', startsWith: 'Medical safety:' },
    // "excluding navigation, author credentials and CTA"
    wordCount: ['headline', 'deck', 'body', 'references'],
    links: {
      // Resolved in the December 2026 SEO pass: the switch-off guide covers
      // distressed rumination and replaying the day after hours.
      'guide to rumination and repeatedly replaying work conversations':
        '[Why you can’t switch off from work](/cant-switch-off-from-work/) looks at the thinking that carries on after hours, including rumination.',
      'guide to workplace boundaries when saying no has consequences': null,
      // Article 3 is the editorial guide published with it in this release
      // (its brief names this guide and burnout-at-work as companion
      // Articles 1 and 2), not the quit-your-job tool or a career service page.
      'Article 3, deciding whether to quit your job, including health, finances and alternatives':
        '[the guide to deciding whether to quit your job](/my-job-gives-me-anxiety-should-i-quit/)',
    },
  },
  {
    slug: 'burnout-at-work',
    contextLinks: [['answering your partner impatiently', '/why-do-i-snap-at-my-partner/'], ['Therapy may help when repeated overcommitment or difficulty stopping is contributing', '/executive-burnout-therapy/'], ['the escalation point for every decision', '/therapy-for-executives/'], ['a founder', '/therapy-for-founders/']],
    brief: 'content/articles/burnout-at-work.md',
    published: '2026-10-01T22:26:00+01:00',
    // The December 2026 revision of the recovery-time section.
    modified: '2026-12-26T23:21:00+00:00',
    category: 'Guide',
    readTime: '19 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    // A separate educational guide: related to the service page, never
    // redirected or canonicalised to it.
    related: { label: 'Burnout & Can’t Switch Off', href: '/executive-burnout-therapy/' },
    // No caption sentence: the table is named by its H2 ("Burnout vs stress")
    // and described by the sentence the brief keeps directly below it.
    table: { note: 'This is an orientation, not a diagnostic test.' },
    // The urgent-help paragraph stays normal text: no callout.
    callout: null,
    // "the implemented editorial body, including FAQ and excluding
    // navigation, references and commercial CTA"
    wordCount: ['body'],
    // Each placeholder follows a sentence that only leads to its guide; while
    // unresolved, both stay out of the page. Resolve with the brief's own
    // wording linked, e.g. '[The companion guide](/…/) examines the situation
    // where you are still delivering but have very little left afterwards.'
    links: {
      // Article 5 is the high-functioning burnout guide ("still performing
      // but running on empty"), live at /high-functioning-burnout/.
      'Article 5, high-functioning exhaustion and maintaining performance while depleted': {
        pointer: 'The companion guide examines the situation where you are still delivering but have very little left afterwards. [INTERNAL LINK NEEDED: Article 5, high-functioning exhaustion and maintaining performance while depleted]',
        resolved: 'The [companion guide](/high-functioning-burnout/) examines the situation where you are still delivering but have very little left afterwards.',
      },
      'Article 10, stress versus burnout': {
        pointer: 'The full comparison considers the overlaps in more detail. [INTERNAL LINK NEEDED: Article 10, stress versus burnout]',
        // Article 10 is the stress / burnout / depression comparison guide.
        resolved: 'The [full comparison](/burnout-vs-stress-depression/) considers the overlaps in more detail.',
      },
      'comparison guide covering burnout, anxiety and depression': {
        pointer: 'The comparison guide examines these overlaps and the limits of self-assessment. [INTERNAL LINK NEEDED: comparison guide covering burnout, anxiety and depression]',
        resolved: null,
      },
    },
  },
  {
    slug: 'my-job-gives-me-anxiety-should-i-quit',
    brief: 'content/articles/my-job-gives-me-anxiety-should-i-quit.md',
    published: '2026-10-01T22:36:00+01:00',
    modified: null,
    // "Category label: `Career & Work`. Article type label: `Guide`."
    category: 'Career & Work',
    type: 'Guide',
    readTime: '11 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Career Change & Decisions', href: '/career-transition-therapy/' },
    // Part 3 writes the caption ("visually hidden if the template requires":
    // hidden, so the visible article stays Part 2) and asks for scrolling in
    // a labelled, keyboard-accessible wrapper on narrow screens, not cards.
    table: { caption: 'Changes to test before resigning and what to observe', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    // "may use the template's restrained safety-note treatment"
    callout: { section: 'Therapist, career coach or mentor?', startsWith: 'If you cannot keep yourself safe' },
    // "excluding navigation, the author strip, References and the commercial CTA"
    wordCount: ['headline', 'deck', 'body'],
    links: {},
  },
  {
    slug: 'cant-switch-off-from-work',
    contextLinks: [['A holiday can give you distance while leaving the underlying arrangement intact', '/blog/vacation-same-feeling/'], ['feeling guilty about relaxing', '/toxic-productivity/'], ['Once someone else has accepted the handover', '/hyper-responsibility-at-work/'], ['Therapy can help when checking and rumination repeatedly affect sleep or relationships', '/executive-burnout-therapy/'], ['Founders', '/therapy-for-founders/'], ['on-call work', '/therapy-for-software-engineers/'], ['your response to uncertainty', '/worrying-about-the-future/']],
    brief: 'content/articles/cant-switch-off-from-work.md',
    published: '2026-10-01T22:57:00+01:00',
    modified: null,
    // "Category: Career & Work. Article type label: Guide." and "Display a
    // restrained metadata line: `Guide · [actual publication month and year]
    // · 11 min read`": the line shows Guide; the category is articleSection.
    category: 'Career & Work',
    type: 'Guide',
    labels: ['Guide'],
    readTime: '11 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Burnout & Can’t Switch Off', href: '/executive-burnout-therapy/' },
    // "Preserve the inline GP and insomnia guidance … It does not require a
    // separate warning banner": no callout.
    callout: null,
    // The brief sets no scope: the editorial text, as for the other guides
    // whose briefs leave the references out.
    wordCount: ['headline', 'deck', 'body'],
    // "Do not invent an image URL or use an arbitrary portrait as a claimed
    // article illustration": no image in the BlogPosting.
    schemaImage: 'none',
    links: {},
  },
  {
    slug: 'high-functioning-burnout',
    contextLinks: [['A quiz may prompt useful questions', '/free-tools/burned-out/'], ['Stress and burnout overlap', '/burnout-vs-stress-depression/'], ['Therapy can help with recurring patterns and distress', '/executive-burnout-therapy/']],
    brief: 'content/articles/high-functioning-burnout.md',
    // A substantive replacement of the essay published at
    // /blog/high-functioning-burnout-pandemic/ on 16 April 2026 (its archived
    // page records datePublished 2026-04-16, a date only). That date stays;
    // `modified` is the day this revision went live.
    replaces: ['/blog/high-functioning-burnout-pandemic/', '/archive/blog/high-functioning-burnout-pandemic/'],
    published: '2026-04-16',
    modified: '2026-10-01',
    category: 'Guide',
    readTime: '12 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Burnout & Can’t Switch Off', href: '/executive-burnout-therapy/' },
    // Part 3 writes the "Accessible caption" (hidden, so the visible article
    // stays Part 2) and asks that "any necessary scrolling must stay within an
    // accessible table wrapper": the table keeps its rows and columns.
    table: { caption: 'Patterns to examine during demanding work; this comparison is not a diagnostic test', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    // "no additional diagnostic or alarmist banner is required"
    callout: null,
    // "from the deployed editorial body, excluding site chrome": the body, FAQ
    // included, as for burnout-at-work's "editorial body".
    wordCount: ['body'],
    // "Use the approved author portrait only in the appropriate author-image
    // field; do not invent a separate editorial illustration."
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'career-change-anxiety',
    contextLinks: [['a promotion that replaces work you enjoyed with work you dislike', '/bored-at-work/'], ['take the pay cut for your wellbeing', '/i-hate-my-job-but-it-pays-well/'], ['An adjacent move may preserve more experience than retraining for a completely different occupation', '/career-change-at-40/'],
      ['asking the figures to guarantee that you will enjoy the new work', '/what-should-i-do-with-my-life/'],
      ['an impossible guarantee', '/worrying-about-the-future/']],
    brief: 'content/articles/career-change-anxiety.md',
    published: '2026-10-01T23:20:00+01:00',
    modified: null,
    category: 'Guide',
    readTime: '14 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    // An informational guide beside the service page: related to it, never
    // redirected or canonicalised to it.
    related: { label: 'Career Change & Decisions', href: '/career-transition-therapy/' },
    // Part 3 writes the "Accessible caption" (hidden, so the visible article
    // stays Part 2); "any necessary horizontal scrolling belongs inside an
    // accessible wrapper".
    table: { caption: 'Questions to distinguish dissatisfaction with a role, an employer or a career', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    // "No … additional callout or clinical safety banner is required"
    callout: null,
    // "from the deployed editorial body, excluding site chrome, TOC and this
    // document's other parts"
    wordCount: ['body'],
    // "Reuse the established author identity and approved portrait in the
    // appropriate author-image field. Do not invent an editorial image."
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'career-change-at-40',
    brief: 'content/articles/career-change-at-40.md',
    published: '2026-10-01T23:36:00+01:00',
    // The December 2026 revision of the years-spent, bridge and redesign
    // sections.
    modified: '2026-12-26T23:21:00+00:00',
    // "`dateModified`: the actual publication timestamp initially" (until a
    // substantive update; `modified` now supplies it)
    schemaModified: 'published',
    category: 'Guide',
    readTime: '16 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    // Distinct from /career-change-anxiety/ and the service page it relates to.
    related: { label: 'Career Change & Decisions', href: '/career-transition-therapy/' },
    // "Accessible name: `Illustrative household transition budget`" (hidden:
    // the visible article stays Part 2); two columns that wrap, amounts
    // right-aligned.
    table: { caption: 'Illustrative household transition budget', captionFrom: 'brief', captionHidden: true, narrow: 'fit' },
    // "do not add an unrelated safety banner"
    callout: null,
    // "calculate from the published editorial content"
    wordCount: ['headline', 'deck', 'body'],
    // "`image`: … omit if there is no suitable existing article image. Do not
    // invent a hero image": the author portrait is not an article image.
    schemaImage: 'none',
    links: {},
  },
  {
    slug: 'imposter-syndrome-at-work',
    // December 2026 SEO pass: links on wording that already names the guide.
    contextLinks: [['accumulating achievements may offer only temporary relief', '/arrival-fallacy/']],
    brief: 'content/articles/imposter-syndrome-at-work.md',
    published: '2026-10-01T23:48:00+01:00',
    modified: null,
    // "`dateModified`: the publication timestamp initially"
    schemaModified: 'published',
    category: 'Guide',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Achievement & Self-Worth', href: '/achievement-self-worth/' },
    // "Accessible name: `…`" (hidden: the visible article stays Part 2); three
    // long columns scroll inside an accessibly named, focusable wrapper.
    table: { caption: 'Questions for assessing imposter feelings and development needs', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    callout: null,
    // "calculate from the public editorial content"
    wordCount: ['headline', 'deck', 'body'],
    // "`image`: only an approved image actually used on the page. Do not
    // invent a hero image": no article image.
    schemaImage: 'none',
    // The brief takes /imposter-syndrome-therapy/ for a live service page, but
    // it was merged into Achievement & Self-Worth (its 301 since the canonical
    // restructure): the anchor stays, the link goes straight there.
    relink: { '/imposter-syndrome-therapy/': '/achievement-self-worth/' },
    links: {
      // Article 9 is the perfectionism guide, live at /perfectionism-at-work/.
      // The brief authorises exactly this replacement: "Replace the
      // placeholder with the contextual linked phrase `the guide to
      // perfectionism at work`".
      'Article 9 guide to perfectionism at work': '[the guide to perfectionism at work](/perfectionism-at-work/)',
    },
  },
  {
    slug: 'perfectionism-at-work',
    contextLinks: [['keep delivering while feeling progressively more exhausted and resentful', '/high-functioning-burnout/'], ['A senior engineer', '/therapy-for-software-engineers/'], ['abandon ambition', '/what-if-therapy-makes-me-less-ambitious/']],
    brief: 'content/articles/perfectionism-at-work.md',
    published: '2026-10-02T06:53:00+01:00',
    modified: null,
    // "`dateModified`: initially the publication timestamp"
    schemaModified: 'published',
    category: 'Guide',
    readTime: '12 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Achievement & Self-Worth', href: '/achievement-self-worth/' },
    // "Accessible name: `…`" (hidden: the visible article stays Part 2);
    // three long columns scroll inside an accessibly named, focusable wrapper.
    table: { caption: 'Examples of task-specific quality requirements and stopping rules', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    callout: null,
    // "calculate from visible editorial content"
    wordCount: ['headline', 'deck', 'body'],
    // "`image`: an approved image actually used on the page. Do not invent a
    // hero image": the page has no article image.
    schemaImage: 'none',
    links: {},
  },
  {
    slug: 'burnout-vs-stress-depression',
    contextLinks: [['personal patterns that contribute to overwork', '/executive-burnout-therapy/']],
    brief: 'content/articles/burnout-vs-stress-depression.md',
    published: '2026-10-02T07:14:00+01:00',
    modified: null,
    // "`dateModified`: initially the publication timestamp"
    schemaModified: 'published',
    category: 'Guide',
    readTime: '11 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Burnout & Can’t Switch Off', href: '/executive-burnout-therapy/' },
    // "Accessible name: `…`" (hidden: the visible article stays Part 2); four
    // columns scroll inside an accessibly named, focusable wrapper.
    table: { caption: 'Broad tendencies in stress, occupational burnout and depression', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    callout: null,
    // "Keep `When to get urgent help` completely visible …, using the
    // established restrained notice treatment"
    notice: 'When to get urgent help',
    // "calculate from visible editorial content"
    wordCount: ['headline', 'deck', 'body'],
    // As for the other guides of this series: no article image to give.
    schemaImage: 'none',
    links: {},
  },
  {
    slug: 'emotionally-unavailable-husband',
    // The partner's view of the pattern the people-pleasing guide examines
    // from his side (work commitments taking priority over home). The second
    // (December 2026 SEO pass): previous therapy that was a poor fit.
    contextLinks: [['Keeping colleagues satisfied then repeatedly takes priority over commitments at home', '/people-pleasing-in-men/'],
      ['It may have felt passive, culturally mismatched or inattentive to the problem he brought', '/therapy-not-working/']],
    brief: 'content/articles/emotionally-unavailable-husband.md',
    // Europe/Dublin is on GMT (+00:00) from 25 October 2026.
    published: '2026-10-28T22:08:00+00:00',
    modified: null,
    // "actual `datePublished` and substantive `dateModified`": the
    // publication, until a substantive update.
    schemaModified: 'published',
    category: 'Guide',
    readTime: '21 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Work & Relationships', href: '/work-affecting-relationship/' },
    // Three tables, each named as Part 3 writes it (hidden: the visible
    // article stays Part 2). The two three-column tables scroll inside an
    // accessibly named, focusable wrapper on narrow screens; the two-column
    // comparison stays a table, its columns side by side with no row headers
    // ("Use row headers where appropriate").
    tables: [
      { caption: 'Observed changes, possible explanations and limits of interpretation', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
      { caption: 'Supporting a partner and taking responsibility for his recovery', captionFrom: 'brief', captionHidden: true, narrow: 'fit', rowHeaders: false },
      { caption: 'Choosing individual, couples, career, medical or workplace support', captionFrom: 'brief', captionHidden: true, narrow: 'scroll' },
    ],
    // The safety section stays ordinary, fully visible text: the brief asks
    // for no banner or notice treatment.
    callout: null,
    // "the word count of visible public content"
    wordCount: ['headline', 'deck', 'body'],
    // As for the other guides of this series: no article image to give.
    schemaImage: 'none',
    links: {},
  },
  {
    slug: 'people-pleasing-in-men',
    // December 2026 SEO pass: links on wording that already names the guide.
    contextLinks: [['you already know what you should say but find yourself unable to say it', '/too-self-aware-for-therapy/']],
    brief: 'content/articles/people-pleasing-in-men.md',
    // Europe/Dublin is on GMT (+00:00). If the page goes live on another
    // day, change this and re-run the pipeline.
    published: '2026-11-20T15:48:00+00:00',
    modified: null,
    // "`dateModified`: the publication timestamp until a substantive update"
    schemaModified: 'published',
    category: 'Guide',
    readTime: '21 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Therapy for Men', href: '/therapy-for-men/' },
    // No table, callout or notice: the brief asks for none.
    callout: null,
    // "computed from the visible editorial word count (headline, deck and
    // body including the FAQ)"
    wordCount: ['headline', 'deck', 'body'],
    // "the approved portrait as the author's image": the BlogPosting's
    // author, not an invented article image.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'what-should-i-do-with-my-life',
    // Where the wording already names the subject of another guide or page.
    contextLinks: [
      ['A hobby becomes a potential side hustle', '/toxic-productivity/'],
      ['career changes', '/career-change-anxiety/'],
      ['the need to prove one’s worth', '/achievement-self-worth/'],
      ['A persistent loss of interest or pleasure can also be associated with depression', '/burnout-vs-stress-depression/'],
      ['thinking that repeatedly revisits the same concerns', '/anxiety-overthinking/'],
      ['problems associated with your working conditions', '/burnout-at-work/'],
      ['particularly when you have invested considerably in it', '/career-change-at-40/'],
      ['Therapy can be useful', '/considering-therapy/'],
      ['motivating yourself through pressure', '/what-if-therapy-makes-me-less-ambitious/'],
      ['feeling that he is taking responsibility for his future', '/worrying-about-the-future/'],
    ],
    brief: 'content/articles/what-should-i-do-with-my-life.md',
    // The essay the manuscript links to was replaced by the guide its URL
    // now 301s to: the link goes straight there.
    relink: { '/blog/high-functioning-burnout-pandemic/': '/high-functioning-burnout/' },
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-07T15:46:00+00:00',
    modified: null,
    // "`dateModified`: the publication timestamp until a substantive update"
    schemaModified: 'published',
    category: 'Guide',
    readTime: '24 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Anxiety & Overthinking', href: '/anxiety-overthinking/' },
    // Part 3 names the table by its H3 (hidden); two columns that wrap,
    // the questions as row headers.
    table: { caption: 'Different questions require different ways of answering them', captionFrom: 'brief', captionHidden: true, narrow: 'fit' },
    callout: null,
    // In-text markers [1]–[9] link to their references (#ref-1 …).
    citations: true,
    // "computed from the visible editorial word count (headline, deck and
    // body including the FAQ)"
    wordCount: ['headline', 'deck', 'body'],
    // "with the approved portrait as the author's image"
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'what-if-therapy-makes-me-less-ambitious',
    // December 2026 SEO pass: links on wording that already names the guide.
    contextLinks: [['Six weeks into the new job', '/new-job-anxiety/']],
    brief: 'content/articles/what-if-therapy-makes-me-less-ambitious.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-24T19:59:00+00:00',
    // "Leave `dateModified` unset for this first publication": no
    // schemaModified either.
    modified: null,
    category: 'Guide',
    readTime: '9 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Achievement & Self-Worth', href: '/achievement-self-worth/' },
    // Ordinary paragraphs only: no table, callout or notice.
    callout: null,
    // "the headline, deck and body including FAQ … the references and
    // booking block out of that count"
    wordCount: ['headline', 'deck', 'body'],
    // "the author's portrait on the author node"
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'worrying-about-the-future',
    brief: 'content/articles/worrying-about-the-future.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-25T13:16:00+00:00',
    // "Omit dateModified … on first publication": no schemaModified either.
    modified: null,
    category: 'Guide',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Anxiety & Overthinking', href: '/anxiety-overthinking/' },
    // Ordinary paragraphs only: no table, callout or notice.
    callout: null,
    // "Count the headline, deck and body including FAQ. Exclude the
    // contents, references and invitation."
    wordCount: ['headline', 'deck', 'body'],
    // "Keep the author portrait on the Person node"
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'new-job-anxiety',
    // December 2026 SEO pass: links on wording that already names the guide.
    contextLinks: [['very little interest in the work you’ve been hired to do', '/bored-at-work/'], ['stop dreading Monday morning', '/sunday-scaries/']],
    brief: 'content/articles/new-job-anxiety.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T19:45:00+00:00',
    // "Omit `dateModified` … on first publication": no schemaModified either.
    modified: null,
    category: 'Guide',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Career Change & Decisions', href: '/career-transition-therapy/' },
    // Ordinary paragraphs only: no table, callout or notice.
    callout: null,
    // "headline, deck and body including FAQ. Exclude the contents,
    // references and invitation."
    wordCount: ['headline', 'deck', 'body'],
    // "Keep the author portrait on the Person node"
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'sunday-scaries',
    brief: 'content/articles/sunday-scaries.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T20:26:00+00:00',
    // "Omit `dateModified` on first publication": no schemaModified either.
    modified: null,
    category: 'Guide',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Anxiety & Overthinking', href: '/anxiety-overthinking/' },
    // Ordinary paragraphs only: no table, callout or notice.
    callout: null,
    // "including the headline, deck and FAQ, excluding contents, references
    // and CTA"
    wordCount: ['headline', 'deck', 'body'],
    // "The author links to `/about/` and carries the portrait"
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'arrival-fallacy',
    brief: 'content/articles/arrival-fallacy.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T20:37:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '12 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Achievement & Self-Worth', href: '/achievement-self-worth/' },
    // Ordinary paragraphs only: no table, callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'i-hate-my-job-but-it-pays-well',
    brief: 'content/articles/i-hate-my-job-but-it-pays-well.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T21:00:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Career Change & Decisions', href: '/career-transition-therapy/' },
    // Part 3's hidden accessible caption (the visible article stays Part 2);
    // two columns of right-aligned amounts that fit narrow screens.
    table: {
      caption: 'Dan’s monthly budget under each job offer',
      captionFrom: 'brief',
      captionHidden: true,
      narrow: 'fit',
    },
    // Ordinary paragraphs otherwise: no callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'why-do-i-snap-at-my-partner',
    brief: 'content/articles/why-do-i-snap-at-my-partner.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T21:18:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '12 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Work & Relationships', href: '/work-affecting-relationship/' },
    // Ordinary paragraphs otherwise: no table or callout.
    callout: null,
    // "Use the built-in notice treatment … Keep the whole section visible,
    // including the UK and Ireland links." The opening section links to it.
    notice: 'When your partner is afraid of your reaction',
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'bored-at-work',
    // December 2026 SEO pass: links on wording that already names the guide.
    contextLinks: [['A predictable job that pays well', '/i-hate-my-job-but-it-pays-well/']],
    brief: 'content/articles/bored-at-work.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T21:26:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Career Change & Decisions', href: '/career-transition-therapy/' },
    // Part 3's hidden accessible caption (the visible article stays Part 2);
    // questions as row headers, and on narrow screens the two answers stack
    // with their column labels.
    table: { caption: 'What changed between two projects in the same role', captionFrom: 'brief', captionHidden: true, narrow: 'stack' },
    // Ordinary paragraphs otherwise: no callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'hyper-responsibility-at-work',
    brief: 'content/articles/hyper-responsibility-at-work.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T21:40:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '14 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Software Engineers', href: '/therapy-for-software-engineers/' },
    // Part 3's hidden accessible caption (the visible article stays Part 2);
    // times as row headers, and on narrow screens the other two cells stack
    // with their column labels.
    table: { caption: 'What changed after each of three checks following a handover', captionFrom: 'brief', captionHidden: true, narrow: 'stack' },
    // Ordinary paragraphs otherwise: no callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'too-self-aware-for-therapy',
    brief: 'content/articles/too-self-aware-for-therapy.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T21:55:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Guide',
    readTime: '15 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Considering Therapy', href: '/considering-therapy/' },
    // Ordinary paragraphs throughout, the session dialogue included: no
    // table, callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'toxic-productivity',
    brief: 'content/articles/toxic-productivity.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T22:13:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '14 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Achievement & Self-Worth', href: '/achievement-self-worth/' },
    // Ordinary paragraphs only: no table, callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'men-in-therapy',
    brief: 'content/articles/men-in-therapy.md',
    // Europe/Dublin is on GMT (+00:00). The actual release.
    published: '2026-12-27T18:48:00+00:00',
    modified: '2026-12-27T22:43:00+00:00',
    category: 'Research review',
    readTime: '22 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Therapy for Men', href: '/therapy-for-men/' },
    citations: true,
    stats: 'Men in therapy at a glance',
    voices: { invented: 'Fictional' },
    pull: 'Aggelos Mouzakitis, psychotherapist and author of this review',
    opening: { paragraphs: 4, listing: 2 },
    scripts: ['site-research.js'],
    // The brief has no CTA of its own: the Writing page's close.
    close: 'writing',
    figures: {
      // 26 sources, as the reference list has them.
      sources: { type: 'sources', groups: [
        { n: 12, label: 'surveys and questionnaires' },
        { n: 6, label: 'studies of what people said' },
        { n: 7, label: 'reviews and pooled analyses' },
        { n: 1, label: 'secondary article' },
      ] },
      'trial-men': { type: 'waffle', on: 26, of: 100, key: ['Men', 'Everyone else'] },
      // 79 + 77 − 92 = 64: the least two answers from 92 men can overlap.
      overlap: { type: 'overlap', of: 92, a: { n: 79, label: 'wanted help expressing feelings' }, b: { n: 77, label: 'wanted practical skills' }, both: 'wanted both, at the very least' },
      pretended: { type: 'statement' },
    },
    tables: [
      { caption: 'Men and women in therapy, in four surveys', captionFrom: 'brief', captionHidden: true, narrow: 'fit', chart: { type: 'pairs', cols: [1, 2] } },
      { caption: 'Embarrassment barely differed between the two groups. Doubt about therapy did.', captionFrom: 'brief', narrow: 'fit', chart: { type: 'dots', cols: [1, 2] } },
      { caption: 'Most wanted emotional work and practical skills. Fewer wanted advice.', captionFrom: 'brief', narrow: 'fit', chart: { type: 'bars', cols: [2] } },
      { caption: 'Why 855 men stopped without discussing it', captionFrom: 'brief', captionHidden: true, narrow: 'fit', chart: { type: 'donut', cols: [1], of: 855, unit: 'men' } },
      { caption: 'Questions about a particular moment', captionFrom: 'brief', captionHidden: true, narrow: 'stack' },
    ],
    callout: null,
    wordCount: ['headline', 'deck', 'body'],
    schemaImage: 'author',
    links: {},
  },
  {
    slug: 'therapy-not-working',
    // December 2026 SEO pass: links on wording that already names the guide.
    contextLinks: [['losing most of the preceding Sunday to it', '/sunday-scaries/']],
    brief: 'content/articles/therapy-not-working.md',
    // Europe/Dublin is on GMT (+00:00). The actual release: if the page goes
    // live at another time, change this and re-run the pipeline.
    published: '2026-12-26T22:34:00+00:00',
    // First publication: no dateModified, no schemaModified.
    modified: null,
    category: 'Article',
    readTime: '13 min read',
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: { label: 'Considering Therapy', href: '/considering-therapy/' },
    // Ordinary paragraphs, one numbered list (the three questions) and one
    // subsection (the safety guidance): no table, callout or notice.
    callout: null,
    // Headline, deck and body including FAQ; not the contents, references
    // or invitation.
    wordCount: ['headline', 'deck', 'body'],
    // Portrait on the Person node.
    schemaImage: 'author',
    links: {},
  },
  // The four essays the canonical copy features on /blog/, brought back from
  // the archive at their original URLs (from-archive.js): text word for word,
  // first publication dates kept, the canonical entries made real.
  ...[
    ['vacation-same-feeling', 'You took the vacation. You came back feeling the same way.', '2026-04-24', '2 min read',
      [['low-grade dread when Sunday evening arrives', '/sunday-scaries/']]],
    ['who-are-you-if-you-are-not-crushing-it', 'Who are you if you’re not “crushing” it?', '2026-01-27', '7 min read',
      [['founder', '/therapy-for-founders/']]],
    // The opening sentence repeats the deck word for word: the link is in the
    // body's, found by the sentence that follows it.
    ['the-loneliness-and-emotional-pressure-that-founders-experience', 'The loneliness and emotional pressure that founders experience', '2026-02-09', '10 min read',
      [['founders', '/therapy-for-founders/', 'shows up in founders that’s distinct from regular loneliness. A founder can have'], ['know the theory but need something else entirely', '/too-self-aware-for-therapy/']]],
    ['the-high-cost-of-endless-pondering', 'The high cost of endless pondering', '2025-12-02', '10 min read'],
  ].map(([slug, listing, published, readTime, contextLinks]) => ({
    slug,
    contextLinks,
    url: `/blog/${slug}/`,
    brief: `content/articles/${slug}.md`,
    source: `archive/blog/${slug}/index.html`,
    listing,
    published,
    modified: null,
    category: 'Essay',
    readTime,
    authorImage: '/img/aggelos-about.webp',
    authorImageSize: [840, 1050],
    related: null, // the canonical entry names its own
    close: 'writing',
    // written in mixed British and American spelling, before the guides
    inLanguage: 'en',
    wordCount: ['headline', 'deck', 'body'],
    links: {},
  })),
];

const ORIGIN = 'https://aggelosmouzakitis.com';

// The generated files for an article (the page loads its data bundle).
const urlOf = (a) => a.url || '/' + a.slug + '/';
const pageFile = (a) => urlOf(a).slice(1) + 'index.html';
const dataSource = (a) => 'article-' + a.slug + '.jsx';
const dataBundle = (a) => 'article-' + a.slug + '.js';
const INDEX_SOURCE = 'site-articles.jsx';
const INDEX_BUNDLE = 'site-articles.js';

// The generated article data (plain JavaScript that sets
// window.SITE_ARTICLE_PAGES[slug]), read in Node the way site-meta.js reads
// site-copy.jsx.
function loadArticle(a) {
  const fs = require('fs');
  const path = require('path');
  const window = {};
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(__dirname, '..', '..', dataSource(a)), 'utf8'));
  const page = window.SITE_ARTICLE_PAGES && window.SITE_ARTICLE_PAGES[a.slug];
  if (!page) throw new Error(`${dataSource(a)} does not define "${a.slug}": run node scripts/articles/extract-articles.js`);
  return page;
}

module.exports = { ARTICLES, ORIGIN, urlOf, pageFile, dataSource, dataBundle, INDEX_SOURCE, INDEX_BUNDLE, loadArticle };
