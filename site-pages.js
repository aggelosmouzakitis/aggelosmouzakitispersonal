// site-pages.jsx — renders the canonical pages from the canonical copy, and
// the articles (renderArticlePage, from article-<slug>.js; see "Articles").
//
// Loaded after site-nav.js, site-chrome.js and site-copy.js. Each page shell
// calls renderSitePage("<id>"); scripts/seo/prerender.js snapshots the result
// into the page's #root so the copy is in the HTML before any JavaScript runs.
//
// One visual system for every page ("Direction v4"): the 1240px site grid and
// the centred 760px reading column, one type scale (Archivo Black for the H1
// only; Inter Tight for H2, H3 and the rare statement; Inter for the rest) and
// one of each component — primary button, secondary link, service row,
// resource column, credential cell, FAQ row, continue row, dark section, image
// frame and the close. The words come verbatim from site-copy.jsx; this file
// only decides how they are set. Where the design sets one paragraph as several
// elements (a lead line and rows, a statement and the rest), the sentences are
// split, never reworded (scripts/copy/check-copy.py checks them in order). The
// one exception is the Work & Life Check call to action (WLC_PLACEMENTS and the
// featured entry on /free-tools/), whose wording belongs to that component.

(function () {
  const {
    useState,
    useEffect,
    useRef
  } = React;
  const e = React.createElement;
  const COPY = window.SITE_COPY && window.SITE_COPY.pages || {};
  const CONTACT_URL = window.CONTACT_URL || '/contact/';

  // ── Text helpers ───────────────────────────────────────────────────────────
  // Sentences of a paragraph (no lookbehind: older Safari cannot parse it).
  function sentences(text) {
    return text.replace(/([.!?…][”’]?)\s+(?=[“‘"(A-Z0-9])/g, '$1\u0000').split('\u0000').filter(Boolean);
  }
  const plain = t => t.replace(/\*\*/g, '');

  // **bold** → <strong>; on some pages a bold service name is also its link.
  const INLINE_LINKS = {
    faq: {
      'Individual Psychotherapy': '/individual-psychotherapy/',
      'Couples Therapy': '/couples-therapy/',
      'Professional Coaching': '/professional-coaching/',
      'Considering Therapy': '/considering-therapy/'
    }
  };
  // Contextual links from a page's copy to the guide that covers that exact
  // subject: [page id, exact phrase, href], each linked once on its page. The
  // canonical wording is untouched (only an <a> is added around the phrase);
  // scripts/seo/seo-check.js proves every phrase is on its page, once.
  // External targets: the BACP therapist directory entry, and the study behind
  // a research claim on PubMed.
  // CONTEXT_LINKS:BEGIN
  const CONTEXT_LINKS = [['about', 'Registered Member', 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/'], ['faq', 'BACP therapist directory', 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/'], ['considering-therapy', 'BACP therapist directory', 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/'], ['individual-psychotherapy', 'BACP-registered psychotherapist', 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/'], ['couples-therapy', 'BACP-registered psychotherapist', 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/'], ['executive-burnout-therapy', 'BACP-registered psychotherapist', 'https://www.bacp.co.uk/therapists/423885/angelos-mouzakitis/'], ['executive-burnout-therapy', 'A 2025 review pooled eleven studies', 'https://pubmed.ncbi.nlm.nih.gov/41464322/'], ['executive-burnout-therapy', 'how long recovery can take', '/burnout-at-work/#how-long-burnout-recovery-takes'], ['individual-psychotherapy', 'Functioning at work is a poor test of how the rest of your life is going', '/high-functioning-burnout/'], ['therapy-for-men-in-tech', 'the workday ends before the thinking does', '/cant-switch-off-from-work/'], ['considering-therapy', 'I can’t switch off', '/cant-switch-off-from-work/'], ['therapy-vs-coaching', 'whether to leave a job', '/my-job-gives-me-anxiety-should-i-quit/'], ['therapy-vs-coaching', 'still researching the same choice six months later', '/career-change-anxiety/'], ['executive-burnout-therapy', 'what it now costs to maintain the same output', '/high-functioning-burnout/'], ['executive-burnout-therapy', 'Short periods of fatigue usually improve when pressure drops and recovery improves', '/burnout-vs-stress-depression/'], ['career-transition-therapy', 'Six months later, the decision is still open', '/career-change-anxiety/'], ['career-transition-therapy', 'giving up a version of yourself that took years to build', '/career-change-at-40/'], ['anxiety-overthinking', 'Anxiety can increase preparation, checking and work rather than slowing somebody down', '/work-anxiety/'], ['achievement-self-worth', 'being careful turns into needing to be beyond criticism', '/perfectionism-at-work/'], ['achievement-self-worth', 'People sometimes discover that they don’t know what to do with the space', '/what-should-i-do-with-my-life/'], ['anxiety-overthinking', 'keep returning to a decision that is already well researched', '/what-should-i-do-with-my-life/'], ['career-transition-therapy', 'less interested in the life attached to it than you expected', '/what-should-i-do-with-my-life/'], ['work-affecting-relationship', 'continue thinking about the company for the rest of the evening', '/cant-switch-off-from-work/'], ['work-affecting-relationship', 'Burnout often shows up in relationships before it shows up in performance', '/burnout-at-work/'], ['work-affecting-relationship', 'it can feel like you are not really there', '/emotionally-unavailable-husband/'], ['therapy-for-software-engineers', 'Professional coaching', '/professional-coaching/'], ['therapy-for-men', 'Agreeing can end an uncomfortable conversation quickly', '/people-pleasing-in-men/'], ['relationship-problems-men', 'Avoiding conflict can reduce tension in the moment and build resentment over time', '/people-pleasing-in-men/'], ['executive-burnout-therapy', 'You keep saying yes because dropping something feels irresponsible', '/people-pleasing-in-men/'],
  // December 2026 SEO pass: wording that already describes a newer guide.
  ['home', 'A well-paid role can be difficult to leave when a family depends on the income', '/i-hate-my-job-but-it-pays-well/'], ['therapy-vs-coaching', 'Leaving a well-paid job', '/i-hate-my-job-but-it-pays-well/'], ['individual-psychotherapy', 'snapping at people you care about', '/why-do-i-snap-at-my-partner/'], ['achievement-self-worth', 'can feel good and still become the new normal very quickly', '/arrival-fallacy/'], ['achievement-self-worth', 'achievement gradually becomes one of the main ways they regulate how they feel about themselves', '/blog/who-are-you-if-you-are-not-crushing-it/'], ['therapy-for-software-engineers', 'keep monitoring after a capable colleague has taken over', '/hyper-responsibility-at-work/'], ['considering-therapy', 'understanding a pattern intellectually does not always change what happens', '/too-self-aware-for-therapy/'], ['considering-therapy', 'whether your current therapy is working', '/therapy-not-working/'],
  // The thinking behind my work: a phrase that already says what one
  // movement of the map is about links to that movement on /undisguised/, at
  // most one per page. Phrases about the person, never about the therapy's
  // method: it is a point of view, not the way sessions are run.
  ['individual-psychotherapy', 'reacted more strongly than you expected', '/undisguised/#see-clearly'], ['therapy-for-men-in-tech', 'the reaction is much bigger than the practical consequence', '/undisguised/#see-clearly'], ['executive-burnout-therapy', 'an internal rule that says you should be able to carry all of it', '/undisguised/#see-clearly'], ['anxiety-overthinking', 'what starts the thinking', '/undisguised/#see-clearly'], ['achievement-self-worth', 'what achievement currently provides', '/undisguised/#see-clearly'], ['career-transition-therapy', 'a career you invested heavily in no longer fits', '/undisguised/#choose-deliberately'], ['professional-coaching', 'The decision remains yours', '/undisguised/#choose-deliberately'], ['therapy-for-founders', 'Pressure can hide questions for a long time', '/undisguised/#choose-deliberately'], ['separation-divorce-men', 'treating either reaction as a decision', '/undisguised/#choose-deliberately'], ['about', 'why someone stays in a role they say they hate', '/undisguised/#choose-deliberately'], ['relationship-problems-men', 'decide it is not worth the argument', '/undisguised/#act-courageously'], ['considering-therapy', 'understand why you avoid conflict', '/undisguised/#act-courageously'], ['therapy-for-executives', 'nowhere left to put the unedited version', '/undisguised/#live-connected'], ['work-affecting-relationship', 'what it costs each person', '/undisguised/#live-connected'], ['couples-therapy', 'carrying responsibility for the family', '/undisguised/#live-connected']];
  // CONTEXT_LINKS:END
  function contextLinks(part, ctx, key) {
    if (!ctx) return [part];
    ctx.linked = ctx.linked || new Set();
    for (const [id, phrase, href] of CONTEXT_LINKS) {
      const at = part.indexOf(phrase);
      if (id !== ctx.id || ctx.linked.has(phrase) || at < 0) continue;
      ctx.linked.add(phrase);
      return [].concat(contextLinks(part.slice(0, at), ctx, key + 'a'), e('a', Object.assign({
        key: key + 'l',
        className: 'inl',
        href
      }, /^https?:/.test(href) ? {
        target: '_blank',
        rel: 'noopener noreferrer'
      } : {}), phrase), contextLinks(part.slice(at + phrase.length), ctx, key + 'b'));
    }
    return [part];
  }
  function rich(text, ctx) {
    const links = ctx && INLINE_LINKS[ctx.id] || {};
    return [].concat(...text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) => {
      const m = part.match(/^\*\*([^*]+)\*\*$/);
      if (!m) return contextLinks(part, ctx, 'c' + i);
      if (links[m[1]]) return e('a', {
        key: i,
        className: 'inl',
        href: links[m[1]]
      }, m[1]);
      return e('strong', {
        key: i
      }, m[1]);
    }));
  }

  // The articles' inline Markdown: **bold**, *italic* and [text](href), as
  // scripts/articles/extract-articles.js leaves them in the strings.
  function inlineMd(text) {
    const out = [];
    let buf = '';
    let i = 0;
    const flush = () => {
      if (buf) {
        out.push(buf);
        buf = '';
      }
    };
    while (i < text.length) {
      const c = text[i];
      if (c === '*') {
        const strong = text[i + 1] === '*';
        const open = strong ? 2 : 1;
        const j = text.indexOf(strong ? '**' : '*', i + open);
        if (j > i + open) {
          flush();
          out.push(e(strong ? 'strong' : 'em', {
            key: out.length
          }, inlineMd(text.slice(i + open, j))));
          i = j + open;
          continue;
        }
      } else if (c === '[') {
        const mid = text.indexOf('](', i + 1);
        let j = mid + 2;
        for (let depth = 0; mid > i && j < text.length; j++) {
          if (text[j] === '(') depth++;else if (text[j] === ')') {
            if (!depth) break;
            depth--;
          }
        }
        if (mid > i && j < text.length) {
          flush();
          // A citation marker ([3] → #ref-3) is named for what it opens.
          const href = text.slice(mid + 2, j);
          const cite = /^#ref-\d+$/.test(href);
          out.push(e('a', {
            key: out.length,
            className: cite ? 'art-a art-cite' : 'art-a',
            href,
            'aria-label': cite ? 'Reference ' + href.slice(5) : undefined
          }, inlineMd(text.slice(i + 1, mid))));
          i = j + 1;
          continue;
        }
      }
      buf += c;
      i++;
    }
    flush();
    return out;
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  const Arrow = () => e('span', {
    'aria-hidden': 'true'
  }, '→');
  const isExternal = href => /^https?:/.test(href);
  function TLink({
    item,
    className
  }) {
    const ext = isExternal(item.href) ? {
      target: '_blank',
      rel: 'noopener noreferrer'
    } : {};
    return e('a', Object.assign({
      className: 'tlink' + (className ? ' ' + className : ''),
      href: item.href
    }, ext), e('span', null, item.label), e(Arrow));
  }
  function Btn({
    item
  }) {
    return e('a', {
      className: 'btn',
      href: item.href
    }, item.label, ' ', e(Arrow));
  }
  // Book a free chat is the primary action wherever it appears; everything
  // else is a secondary link. Links whose page is not published are left out.
  const isPrimary = it => it.href === CONTACT_URL;

  // The thinking behind my work (/undisguised/) is informational, never a
  // promotion: a link to it from another page is never a button and never
  // sits beside the page's actions. It is set one step quieter, under them, as
  // a plain underlined text link. A lead-in ending in ":" or "?" is muted.
  const UD_URL = '/undisguised/';
  const isUd = it => !!it.href && it.href.indexOf(UD_URL) === 0;
  function UdLink({
    item
  }) {
    const m = item.label.match(/^(.*?[:?])\s+(.+)$/);
    return e('a', {
      className: 'ud-link',
      href: item.href
    }, m ? e('span', {
      className: 'ud-link__pre'
    }, m[1]) : null, m ? ' ' : null, e('span', {
      className: 'ud-link__name'
    }, m ? m[2] : item.label), ' ', e('span', {
      className: 'ud-link__arrow',
      'aria-hidden': 'true'
    }, '→'));
  }
  const udAside = (items, className) => items.length ? e('p', {
    key: 'ud',
    className: className || 'ud-aside'
  }, items.map(it => e(UdLink, {
    key: it.label,
    item: it
  }))) : null;
  function Actions({
    items,
    className
  }) {
    const live = items.filter(it => it.href);
    if (!live.length) return null;
    const main = live.filter(it => !isUd(it));
    const row = main.length ? e('div', {
      key: 'row',
      className: className || 'actions'
    }, main.map(it => e(isPrimary(it) ? Btn : TLink, {
      key: it.label + it.href,
      item: it
    }))) : null;
    const aside = udAside(live.filter(isUd));
    return aside ? e(React.Fragment, null, row, aside) : row;
  }
  const findCta = (blocks, label) => {
    for (const b of blocks) if (b.t === 'ctas') for (const it of b.items) if (it.label === label) return it;
    return null;
  };

  // ── The Work & Life Check: one call to action, placed page by page ────────
  // Three variants: feature (a panel with its own heading and the filled
  // button; exploratory pages), inline (a lead line and an outlined button;
  // problem pages) and compact (one line and a text link; service and audience
  // pages, where Book a free chat stays the primary action). None is filled:
  // the filled button is kept for Book a free chat. Every link is
  // a plain <a href> to /work-life-check/?source=<page>-<variant>: the check
  // reads the source for its analytics (source_page), then drops it from the
  // address bar; the page's canonical is the bare URL. The wording is the
  // brief's, placement by placement. Not placed on Contact, Confidentiality,
  // FAQ, Reviews, About, Couples Therapy or the Greek-speaking page.
  const WLC_URL = '/work-life-check/';
  const wlcHref = source => WLC_URL + '?source=' + source;
  const WLC_DEFAULT = {
    eyebrow: 'Not sure what is actually going on?',
    headline: 'Take the Work & Life Check',
    body: 'Four minutes. Five areas. A clearer view of where work is currently costing you most.',
    button: 'Take the check'
  };
  const WLC_BUTTON = 'Take the Work & Life Check';
  // Not on the homepage: Book a free chat is its single action. The check is
  // reached from Free Tools and the pages below.
  const WLC_PLACEMENTS = {
    'therapy-for-men-in-tech': {
      after: 'when-work-continues-after-hours',
      variant: 'inline',
      source: 'men-in-tech-inline',
      lead: 'Not sure which part of this is actually the problem?',
      body: 'The Work & Life Check looks at switching off, recovery, difficult decisions, relationships and the weight of performance.',
      button: WLC_BUTTON
    },
    'executive-burnout-therapy': {
      after: 'time-off-doesnt-always-fix-it',
      variant: 'inline',
      source: 'burnout-inline',
      lead: 'Not sure whether this is mainly burnout, the job itself or something broader?',
      button: WLC_BUTTON
    },
    'therapy-for-executives': {
      after: 'what-happens-at-home',
      variant: 'compact',
      source: 'executives-compact',
      body: 'See where the pressure is showing up most.',
      button: WLC_BUTTON
    },
    'therapy-for-software-engineers': {
      after: 'therapy-with-me',
      variant: 'compact',
      source: 'engineers-compact',
      body: WLC_DEFAULT.body,
      button: WLC_BUTTON
    },
    'therapy-for-founders': {
      after: 'after-growth-funding-or-exit',
      variant: 'compact',
      source: 'founders-compact',
      body: 'If the company is affecting more than the company, the Work & Life Check can help separate where the pressure is landing.',
      button: WLC_BUTTON
    },
    'career-transition-therapy': {
      after: 'more-analysis',
      variant: 'inline',
      source: 'career-inline',
      lead: 'If the decision has been open for months, check what else may be keeping it open.',
      button: WLC_BUTTON
    },
    'work-affecting-relationship': {
      after: 'when-work-follows-you-home',
      variant: 'inline',
      source: 'work-relationship-inline',
      lead: 'See whether the main pressure is work itself, difficulty switching off, recovery or what is happening at home.',
      button: WLC_BUTTON
    },
    'achievement-self-worth': {
      after: 'perfectionism',
      variant: 'compact',
      source: 'achievement-compact',
      body: 'See how much weight work and performance are carrying elsewhere in your life.',
      button: WLC_BUTTON
    },
    'anxiety-overthinking': {
      after: 'anxiety-that-looks-productive',
      variant: 'compact',
      source: 'anxiety-compact',
      body: 'See whether the loop is showing up mainly in work, recovery, decisions, relationships or performance.',
      button: WLC_BUTTON
    },
    'considering-therapy': {
      after: 'the-first-conversation',
      variant: 'feature',
      source: 'considering-therapy-feature',
      eyebrow: 'Still not sure what you would bring?',
      headline: 'Start with the situation, not a diagnosis.',
      body: 'The Work & Life Check gives you a structured look at five areas that often bring people here.',
      button: WLC_BUTTON
    },
    'work-with-me': {
      after: 'which-service-fits',
      variant: 'compact',
      source: 'work-with-me-compact',
      body: 'Not sure what kind of help fits yet?',
      button: WLC_BUTTON
    },
    blog: {
      after: 'featured',
      variant: 'feature',
      source: 'blog-feature'
    }
  };
  // The first and featured entry on /free-tools/.
  const WLC_TOOL = {
    label: 'Start here',
    title: 'The Work & Life Check',
    body: 'A 4-minute check for when work is going fine on paper but something around it is not. See where the friction is showing up: switching off, recovery, decisions, relationships or the weight of performance.',
    meta: 'About 4 minutes',
    button: WLC_BUTTON,
    source: 'free-tools-featured'
  };
  function WorkLifeCheckCTA({
    variant,
    source,
    eyebrow,
    headline,
    lead,
    body,
    button
  }) {
    const href = wlcHref(source);
    if (variant === 'feature') {
      const c = {
        eyebrow: eyebrow || WLC_DEFAULT.eyebrow,
        headline: headline || WLC_DEFAULT.headline,
        body: body || WLC_DEFAULT.body,
        button: button || WLC_DEFAULT.button
      };
      return e('section', {
        className: 'sec wlcta-sec',
        'aria-labelledby': 'wlcta-h'
      }, e('div', {
        className: 'read'
      }, e('div', {
        className: 'wlcta wlcta--feature'
      }, e('p', {
        className: 'eyebrow'
      }, c.eyebrow), e('h2', {
        className: 'wlcta__h',
        id: 'wlcta-h'
      }, c.headline), e('p', {
        className: 'p'
      }, c.body), e('div', {
        className: 'actions'
      }, e('a', {
        className: 'btn btn--ghost',
        href
      }, c.button, ' ', e(Arrow))))));
    }
    if (variant === 'inline') {
      return e('aside', {
        className: 'read wlcta wlcta--inline',
        'aria-label': 'The Work & Life Check'
      }, e('p', {
        className: 'wlcta__lead'
      }, lead), body ? e('p', {
        className: 'p'
      }, body) : null, e('a', {
        className: 'btn btn--ghost',
        href
      }, button || WLC_BUTTON, ' ', e(Arrow)));
    }
    return e('aside', {
      className: 'read wlcta wlcta--compact',
      'aria-label': 'The Work & Life Check'
    }, e('p', {
      className: 'wlcta__text'
    }, body), e(TLink, {
      item: {
        label: button || WLC_BUTTON,
        href
      }
    }));
  }
  const wlcAfter = (id, sectionId, key) => {
    const w = WLC_PLACEMENTS[id];
    return w && w.after === sectionId ? e(WorkLifeCheckCTA, Object.assign({
      key: key || 'wlc'
    }, w)) : null;
  };

  // ── Blocks ─────────────────────────────────────────────────────────────────
  // The default setting of every copy block. `roles` maps a paragraph index to
  // a text role: 'emph' (a short opening line), 'strong' (a closing line).
  function Blocks({
    blocks,
    ctx,
    roles,
    dark
  }) {
    let pIndex = -1;
    return blocks.map((b, i) => {
      const key = b.t + i;
      switch (b.t) {
        case 'p':
          {
            pIndex++;
            const role = roles && roles[pIndex];
            return e('p', {
              key,
              className: 'p' + (role ? ' p--' + role : '')
            }, rich(b.text, ctx));
          }
        case 'lines':
          return e('ul', {
            key,
            className: 'lines'
          }, b.lines.map(l => e('li', {
            key: l
          }, rich(l, ctx))));
        case 'list':
          return e('ul', {
            key,
            className: 'list'
          }, b.items.map(it => e('li', {
            key: it
          }, rich(it, ctx))));
        case 'ctas':
          return e(Actions, {
            key,
            items: b.items,
            className: 'links'
          });
        case 'related':
          return e('p', {
            key,
            className: 'related'
          }, 'Related: ', b.items.filter(it => it.href).map(it => e(TLink, {
            key: it.label,
            item: it
          })));
        case 'meta':
          return e('p', {
            key,
            className: 'meta'
          }, b.text);
        case 'pairs':
          return e('dl', {
            key,
            className: 'facts'
          }, b.items.map(it => e('div', {
            key: it.a
          }, e('dt', null, it.a), e('dd', null, it.b))));
        case 'table':
          return e(ArticleTable, {
            key,
            t: Object.assign({
              narrow: 'stack'
            }, b)
          });
        case 'quote':
          return e('figure', {
            key,
            className: 'quote'
          }, e('blockquote', null, e('p', null, b.text)), e('figcaption', null, b.cite));
        case 'sub':
          return e('div', {
            key,
            className: 'subsec'
          }, e('h3', {
            className: 'h3'
          }, b.h3), e('div', {
            className: 'flow'
          }, e(Blocks, {
            blocks: b.blocks,
            ctx,
            dark
          })));
        default:
          return null;
      }
    });
  }

  // A short, single-sentence opening paragraph becomes the section's emphasis
  // line — the same role on every page, so equivalent openings read alike.
  function defaultRoles(blocks) {
    const ps = blocks.filter(b => b.t === 'p');
    if (ps.length >= 2 && sentences(plain(ps[0].text)).length === 1 && plain(ps[0].text).length <= 90) return {
      0: 'emph'
    };
    return null;
  }

  // ── Sections ───────────────────────────────────────────────────────────────
  // axis: 'wrap' | 'mid' keeps the reading width but starts the column on that
  // container's left edge (the site's 1240, or the 960 section axis) instead of
  // the page's centred reading axis.
  function ReadSection({
    s,
    ctx,
    roles,
    children,
    axis
  }) {
    const col = className => e('div', {
      className
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), children || e('div', {
      className: 'flow'
    }, e(Blocks, {
      // a table is named by its section's heading
      blocks: s.blocks.map(b => b.t === 'table' ? Object.assign({
        labelledBy: s.id + '-h'
      }, b) : b),
      ctx,
      roles: roles === undefined ? defaultRoles(s.blocks) : roles
    })));
    return e('section', {
      className: 'sec',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, axis ? e('div', {
      className: axis
    }, col('read-l')) : col('read'));
  }

  // Dark section: one reading column on the page's centred axis (the same as
  // every reading section). H2, then the opening sentence as the section lead
  // (sage) when it is short, then the rest. The dark band is the transition.
  function DarkSection({
    s,
    ctx
  }) {
    const blocks = s.blocks.slice();
    let statement = null;
    const first = blocks.findIndex(b => b.t === 'p');
    if (first === 0) {
      const ss = sentences(blocks[0].text);
      if (plain(ss[0]).length <= 90) {
        statement = ss[0];
        const rest = ss.slice(1).join(' ');
        if (rest) blocks[0] = {
          t: 'p',
          text: rest
        };else blocks.shift();
      }
    }
    return e('section', {
      className: 'band dark on-dark',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('div', {
      className: 'read dark__in'
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'flow'
    }, statement ? e('p', {
      className: 'p p--emph'
    }, rich(statement, ctx)) : null, e(Blocks, {
      blocks,
      ctx,
      dark: true
    }))));
  }

  // Burnout's dark section: the same single column. The opening sentence is
  // the lead; the closing line is the section's one (modest, ruled) pull quote.
  function DarkTopSection({
    s,
    ctx
  }) {
    const ps = s.blocks.filter(b => b.t === 'p');
    const ss = sentences(ps[0].text);
    const lead = ss[0];
    const more = ss.slice(1).join(' ');
    const rest = s.blocks.reduce((out, b) => b !== ps[0] ? out.concat(b) : more ? out.concat({
      t: 'p',
      text: more
    }) : out, []);
    const lastP = rest.filter(b => b.t === 'p').length - 1;
    return e('section', {
      className: 'band dark on-dark',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('div', {
      className: 'read dark__in'
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'flow'
    }, e('p', {
      className: 'p p--emph'
    }, rich(lead, ctx)), e(Blocks, {
      blocks: rest,
      ctx,
      dark: true,
      roles: {
        [lastP]: 'rule'
      }
    }))));
  }

  // ── Photographs ───────────────────────────────────────────────────────────
  // Every photograph the pages show, with the widths scripts/images.js cuts
  // from it (img/<name>-<width>.webp, already grey: the grey the CSS filter
  // gives every photo, so they look the same at a fraction of the weight).
  // The browser takes the smallest width that covers the photo's `sizes` at
  // its pixel density; `src` stays the original, for anything without srcset.
  // A photo drawn only in part is cut to that part first (`crop`: left, top,
  // width, height in the original's pixels; `name` names the cut), and its
  // `src` is then the largest cut.
  // PHOTOS:BEGIN
  const PHOTOS = {
    // The homepage portrait: square, shown whole in the circle. The original
    // is 400px, so no width above it; `crop` is the whole photo, which makes
    // the largest grey cut its `src` (never the colour original). It is drawn
    // at up to 460px (more on dense screens), so it is kept at quality 95:
    // at 75 the compression showed once the browser enlarged it.
    '/img/aggelos-mouzakitis-portrait.jpg': {
      name: 'aggelos-mouzakitis-portrait-hq',
      crop: [0, 0, 400, 400],
      widths: [240, 320, 400],
      quality: 95
    },
    '/img/aggelos-about.webp': {
      widths: [192, 480, 640, 840]
    },
    '/img/aggelos-opinion.jpeg': {
      widths: [480, 640, 800]
    },
    '/img/aggelos-homepage-1600.webp': {
      widths: [760, 1200, 1600]
    },
    '/img/wtf-friday-speaking.webp': {
      widths: [760, 1280]
    },
    '/img/aggelos-executives.webp': {
      widths: [800, 1200]
    }
  };
  // PHOTOS:END
  // How wide each photo slot is drawn (CSS px), from its layout rules.
  const SIZES = {
    // .home-fig: min(80% of the column, 320px) below 900px, clamp(320px,
    // 32vw, 460px) above; its photo is the square it shows.
    homeHero: '(max-width: 443px) calc(80vw - 35px), (max-width: 999px) 320px, (max-width: 1437px) 32vw, 460px',
    // .frame: at most 320px wide below 900px, 420px above, 4:5, which the
    // photo covers: one wider than 4:5 is drawn wider than the frame.
    frame: ratio => {
      const k = Math.max(1, 1.25 * (ratio || 0.8));
      return `(max-width: 899px) ${Math.round(320 * k)}px, ${Math.round(420 * k)}px`;
    },
    // .split__fig: the full width below 900px, half of it above, which the
    // photo covers (object-fit: cover) over a figure about 760px tall: a photo
    // `ratio` wide to 1 tall is drawn about 760 × ratio px wide.
    split: ratio => {
      const w = Math.round(760 * (ratio || 1));
      return `(max-width: 899px) 100vw, (max-width: ${2 * w}px) ${w}px, 50vw`;
    },
    // .art-author__fig img: 160% of a 60px circle.
    avatar: '96px'
  };
  function photoProps(src, sizes) {
    const p = PHOTOS[src];
    if (!p) return {
      src
    };
    const file = w => (p.name ? '/img/' + p.name : src.replace(/\.\w+$/, '')) + '-' + w + '.webp';
    return {
      src: p.crop ? file(p.widths[p.widths.length - 1]) : src,
      srcSet: p.widths.map(w => file(w) + ' ' + w + 'w').join(', '),
      sizes
    };
  }

  // Photo split: a full-bleed photograph beside the section's text, 1:1.
  function PhotoSplit({
    s,
    ctx,
    photo,
    dark
  }) {
    return e('section', {
      className: 'band split' + (dark ? ' split--dark on-dark' : ''),
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('figure', {
      className: 'split__fig'
    }, e('img', Object.assign(photoProps(photo.src, SIZES.split(photo.ratio)), {
      alt: photo.alt,
      loading: 'lazy',
      decoding: 'async',
      style: {
        objectPosition: photo.pos || '50% 30%'
      }
    }))), e('div', {
      className: 'split__body'
    }, e('div', {
      className: 'split__text'
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'flow'
    }, e(Blocks, {
      blocks: s.blocks,
      ctx,
      dark
    })))));
  }

  // Questions and answers: one accordion row each; the page's first is open.
  // A featured set (FAQ_FEATURED) is the same accordion on the featured card.
  const FAQ_FEATURED = {
    faq: 'questions-you-might-not-ask-out-loud'
  };
  function FaqSection({
    s,
    ctx,
    openFirst,
    featured
  }) {
    return e('section', {
      className: 'sec',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('div', {
      className: 'read' + (featured ? ' faq-feature' : '')
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'faq'
    }, s.blocks.filter(b => b.t === 'sub').map((q, i) => e('details', {
      key: q.h3,
      open: openFirst && i === 0 ? true : undefined
    }, e('summary', null, e('h3', null, q.h3), e('span', {
      className: 'faq__sign',
      'aria-hidden': 'true'
    }, '+')), e('div', {
      className: 'faq__a flow'
    }, e(Blocks, {
      blocks: q.blocks,
      ctx
    })))))));
  }
  const isFaq = s => s.blocks.length > 0 && s.blocks.every(b => b.t === 'sub' && /\?$/.test(b.h3));

  // "Continue with": modest rows, the heading set as a label.
  function ContinueSection({
    s
  }) {
    const items = [].concat.apply([], s.blocks.filter(b => b.t === 'ctas').map(b => b.items)).filter(it => it.href);
    return e('nav', {
      className: 'continue read',
      'aria-labelledby': s.id + '-h'
    }, e('h2', {
      className: 'label continue__label',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'continue__list'
    }, items.map(it => e('a', {
      key: it.href,
      href: it.href
    }, it.label, e('span', {
      'aria-hidden': 'true'
    }, '→')))));
  }

  // The page's final "Contact" section as the dark close. A short first line
  // ("Let's talk.") is set large, the rest under it; the italic line under the
  // button (30 minutes · Confidential · No obligation to continue) is its
  // note. A link to /undisguised/ stays under the primary action, quieter.
  function Close({
    s,
    ctx
  }) {
    const ps = s.blocks.filter(b => b.t === 'p').map(p => plain(p.text));
    const items = [].concat.apply([], s.blocks.filter(b => b.t === 'ctas').map(b => b.items)).filter(it => it.href);
    const heading = ps.length > 1 && ps[0].length <= 40 ? ps[0] : null;
    const text = (heading ? ps.slice(1) : ps).join(' ');
    const note = s.blocks.filter(b => b.t === 'meta').map(b => b.text).join(' ') || null;
    const ud = items.filter(isUd);
    return e(window.CloseBand, {
      label: s.h2,
      heading,
      text,
      note,
      actions: items.filter(it => !isUd(it)).map(it => e(isPrimary(it) ? Btn : TLink, {
        key: it.href,
        item: it
      })),
      aside: ud.length ? ud.map(it => e(UdLink, {
        key: it.label,
        item: it
      })) : null
    });
  }
  const isClose = (s, i, all) => i === all.length - 1 && (s.h2 === 'Contact' || s.h2 === 'How to start');

  // ── Heroes ─────────────────────────────────────────────────────────────────
  function HeroText({
    p,
    ctx,
    h1Class,
    extra,
    primaryOnly
  }) {
    const h = p.hero;
    const ps = h.blocks.filter(b => b.t === 'p');
    // The italic line under the actions (30 minutes · Confidential · …).
    const notes = h.blocks.filter(b => b.t === 'meta');
    let ctas = [].concat.apply([], h.blocks.filter(b => b.t === 'ctas').map(b => b.items));
    // primaryOnly keeps just the page's primary action (Book a free chat);
    // `extra` joins as the second action, after it.
    if (primaryOnly) ctas = ctas.filter(isPrimary);
    if (extra) ctas = ctas.slice(0, 1).concat([extra], ctas.slice(1));
    return e(React.Fragment, null,
    // A "·"-separated eyebrow (the homepage's credentials line) breaks only
    // between its parts.
    e('p', {
      className: 'eyebrow'
    }, e(window.NoteText, {
      text: h.eyebrow
    })), e('h1', {
      className: 'h1' + (h1Class ? ' ' + h1Class : '') + (plain(h.h1).length > 60 ? ' h1--long' : ''),
      id: 'page-title'
    }, h.h1), h.sub ? e('p', {
      className: 'sub'
    }, h.sub) : null, ps.map((b, i) => e('p', {
      key: i,
      className: 'lead'
    }, rich(b.text, ctx))), ctas.length ? e(Actions, {
      items: ctas
    }) : null, ctas.length ? notes.map((b, i) => e('p', {
      key: 'n' + i,
      className: 'meta cta-note'
    }, e(window.NoteText, {
      text: b.text
    }))) : null);
  }
  function Frame({
    photo
  }) {
    return e('figure', {
      className: 'frame'
    }, e('div', {
      className: 'frame__img'
    }, e('img', Object.assign(photoProps(photo.src, SIZES.frame(photo.ratio)), {
      alt: photo.alt,
      fetchPriority: 'high',
      style: {
        objectPosition: photo.pos || '50% 30%'
      }
    }))));
  }
  function Hero({
    p,
    ctx
  }) {
    const photo = HERO_PHOTO[p.id];
    if (photo) {
      return e('header', {
        className: 'wrap hero-split'
      }, e('div', {
        style: {
          minWidth: 0
        }
      }, e(HeroText, {
        p,
        ctx
      })), e(Frame, {
        photo
      }));
    }
    return e('header', {
      className: 'read hero-read'
    }, e(HeroText, {
      p,
      ctx
    }));
  }

  // ── Layout decisions, page by page ─────────────────────────────────────────
  // Photography only where an existing photograph of Aggelos helps the page.
  // (The old offer-page portraits are not used: their graphic backgrounds
  // belong to the retired design.)
  const HERO_PHOTO = {
    'individual-psychotherapy': {
      src: '/img/aggelos-opinion.jpeg',
      ratio: 1,
      alt: 'Aggelos Mouzakitis in conversation',
      pos: '52% 30%'
    },
    about: {
      src: '/img/aggelos-about.webp',
      ratio: 0.8,
      alt: 'Aggelos Mouzakitis',
      pos: '50% 0%'
    }
  };
  // At most one strong interruption per page: a dark section, or a photo split.
  const DARK = {
    'individual-psychotherapy': 'functioning-at-work',
    'couples-therapy': 'work-and-the-relationship',
    'professional-coaching': 'when-psychotherapy-fits-better',
    'greek-speaking-psychotherapist': 'living-abroad',
    'relationship-problems-men': 'resentment-and-avoidance',
    'separation-divorce-men': 'grief-after-a-relationship-ends',
    'work-affecting-relationship': 'work-security-and-the-relationship',
    'career-transition-therapy': 'career-identity',
    'anxiety-overthinking': 'anxiety-that-looks-productive',
    'achievement-self-worth': 'perfectionism',
    'considering-therapy': 'i-already-understand-why-i-do-it',
    about: 'from-customer-research-to-clinical-work'
  };
  const DARK_TOP = {
    'executive-burnout-therapy': 'when-the-workload-is-the-problem'
  };
  const PHOTO_SPLIT = {
    'therapy-for-men-in-tech': {
      id: 'my-background',
      src: '/img/aggelos-homepage-1600.webp',
      ratio: 1.5,
      alt: 'Aggelos Mouzakitis speaking on stage at a technology conference',
      pos: '44% 38%'
    },
    'therapy-for-founders': {
      id: 'my-background',
      src: '/img/wtf-friday-speaking.webp',
      ratio: 1.5,
      alt: 'Aggelos Mouzakitis leading a workshop',
      pos: '28% 30%'
    },
    'therapy-for-executives': {
      id: 'my-background',
      src: '/img/aggelos-executives.webp',
      ratio: 1,
      alt: 'Aggelos Mouzakitis',
      pos: '50% 0%'
    }
  };
  // Reading sections that stay on the axis of what comes before them instead of
  // the centred reading axis ('wrap' = the hero's left edge). About: Before
  // psychotherapy continues the hero's text axis; the dark section after it is
  // where the page moves to the centred long-form axis.
  const AXIS = {
    about: {
      'before-psychotherapy': 'wrap'
    }
  };
  // Text roles the reference designs set explicitly (paragraph index → role).
  const ROLES = {
    'executive-burnout-therapy': {
      'time-off-doesnt-always-fix-it': {
        2: 'strong'
      }
    }
  };

  // ── Individual Psychotherapy (reference design) ───────────────────────────
  function TriggersSection({
    s,
    ctx
  }) {
    const ps = s.blocks.filter(b => b.t === 'p');
    return e('section', {
      className: 'sec',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('div', {
      className: 'read'
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e('p', {
      className: 'p p--emph'
    }, rich(ps[0].text, ctx)), e('ul', {
      className: 'recog2'
    }, sentences(ps[1].text).map(t => e('li', {
      key: t
    }, rich(t, ctx))))));
  }
  function StatementSection({
    s,
    ctx,
    where,
    axis
  }) {
    // where = 'first': the first paragraph's opening sentence is the statement;
    // 'last': the last paragraph's closing sentence is.
    const blocks = s.blocks.slice();
    const idx = where === 'first' ? blocks.findIndex(b => b.t === 'p') : blocks.map(b => b.t).lastIndexOf('p');
    const ss = sentences(blocks[idx].text);
    const stmt = where === 'first' ? ss[0] : ss[ss.length - 1];
    const rest = (where === 'first' ? ss.slice(1) : ss.slice(0, -1)).join(' ');
    const before = blocks.slice(0, idx);
    const after = blocks.slice(idx + 1);
    const restBlock = rest ? [{
      t: 'p',
      text: rest
    }] : [];
    const stmtEl = e('p', {
      className: where === 'first' ? 'p p--emph' : 'p p--strong',
      key: 'stmt'
    }, rich(stmt, ctx));
    return e(ReadSection, {
      s,
      ctx,
      axis
    }, e('div', {
      className: 'flow'
    }, where === 'first' ? [stmtEl, e(Blocks, {
      key: 'b',
      blocks: before.concat(restBlock, after),
      ctx
    })] : [e(Blocks, {
      key: 'a',
      blocks: before.concat(restBlock),
      ctx
    }), stmtEl, e(Blocks, {
      key: 'b',
      blocks: after,
      ctx
    })]));
  }
  // Two equal routes: each paragraph with its own link under its own label.
  function RoutesSection({
    s,
    ctx,
    routes
  }) {
    const ps = s.blocks.filter(b => b.t === 'p');
    return e('section', {
      className: 'sec sec--step',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('div', {
      className: 'mid'
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'routes'
    }, routes.map((r, i) => {
      const link = findCta(s.blocks, r.link);
      return e('div', {
        key: r.h3,
        className: 'route'
      }, e('h3', {
        className: 'h3'
      }, r.h3), e('p', {
        className: 'p'
      }, rich(ps[i].text, ctx)), link ? e('div', {
        className: 'links'
      }, e(TLink, {
        item: link
      })) : null);
    }))));
  }
  // Practical facts across the 960 axis shared with Work in psychotherapy and
  // Relationships, three equal columns; the explanatory prose keeps the
  // reading width on that same left edge. The FAQ after it returns to the
  // centred reading axis, after a clearer gap (.sec--pre-faq + .sec).
  function PracticalSection({
    s,
    ctx
  }) {
    const facts = s.blocks.filter(b => b.t === 'pairs');
    const rest = s.blocks.filter(b => b.t !== 'pairs');
    return e('section', {
      className: 'sec sec--pre-faq',
      id: s.id,
      'aria-labelledby': s.id + '-h'
    }, e('div', {
      className: 'mid'
    }, e('h2', {
      className: 'h2',
      id: s.id + '-h'
    }, s.h2), e(Blocks, {
      blocks: facts,
      ctx
    }), e('div', {
      className: 'read-l practical__rest flow'
    }, e(Blocks, {
      blocks: rest,
      ctx
    }))));
  }
  const INDIVIDUAL = {
    'what-brings-people-in': (s, ctx) => e(TriggersSection, {
      s,
      ctx
    }),
    'what-happens-in-sessions': (s, ctx) => e(StatementSection, {
      s,
      ctx,
      where: 'first'
    }),
    // Work in psychotherapy, Relationships and Practicalities share the 960 axis.
    'work-in-psychotherapy': (s, ctx) => e(StatementSection, {
      s,
      ctx,
      where: 'last',
      axis: 'mid'
    }),
    practicalities: (s, ctx) => e(PracticalSection, {
      s,
      ctx
    }),
    relationships: (s, ctx) => e(RoutesSection, {
      s,
      ctx,
      routes: [{
        h3: 'Individual psychotherapy',
        link: 'Relationship problems'
      }, {
        h3: 'Couples therapy',
        link: 'Couples therapy'
      }]
    })
  };
  const CUSTOM_SECTIONS = {
    'individual-psychotherapy': INDIVIDUAL
  };

  // ── Generic page: hero, then each section in its setting ──────────────────
  function sectionFor(p, s, i, all, ctx, state) {
    const custom = CUSTOM_SECTIONS[p.id] && CUSTOM_SECTIONS[p.id][s.id];
    if (custom) return custom(s, ctx);
    if (isClose(s, i, all)) return e(Close, {
      s,
      ctx
    });
    if (s.h2 === 'Continue with') return e(ContinueSection, {
      s
    });
    if (DARK[p.id] === s.id) return e(DarkSection, {
      s,
      ctx
    });
    if (DARK_TOP[p.id] === s.id) return e(DarkTopSection, {
      s,
      ctx
    });
    const photo = PHOTO_SPLIT[p.id];
    if (photo && photo.id === s.id) return e(PhotoSplit, {
      s,
      ctx,
      photo
    });
    if (isFaq(s)) {
      const openFirst = !state.opened;
      state.opened = true;
      return e(FaqSection, {
        s,
        ctx,
        openFirst,
        featured: FAQ_FEATURED[p.id] === s.id
      });
    }
    const roles = ROLES[p.id] && ROLES[p.id][s.id];
    return e(ReadSection, {
      s,
      ctx,
      roles,
      axis: AXIS[p.id] && AXIS[p.id][s.id]
    });
  }
  function Sections({
    p,
    ctx,
    sections
  }) {
    const list = sections || p.sections;
    const state = {
      opened: false
    };
    return list.map((s, i) => e(React.Fragment, {
      key: s.id
    }, sectionFor(p, s, i, list, ctx, state), wlcAfter(p.id, s.id)));
  }
  function GenericPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    return e(React.Fragment, null, e(Hero, {
      p,
      ctx
    }), e(Sections, {
      p,
      ctx
    }));
  }

  // ── The map emblem ─────────────────────────────────────────────────────────
  // The figure in the hero of /undisguised/ (the thinking behind my work):
  // the map's ring and tick marks, its four points at the diagonals,
  // the way so far drawn from I through II to III, and the ring that marks
  // where you are. `title` makes it an image with that name; without it,
  // decoration.
  function mapTicks(c, r1, r2, r3, step) {
    let d = '';
    for (let a = 0; a < 360; a += step) {
      const t = a * Math.PI / 180;
      const r = a % 45 === 0 ? r3 : r2;
      d += 'M' + (c + r1 * Math.cos(t)).toFixed(2) + ' ' + (c + r1 * Math.sin(t)).toFixed(2) + 'L' + (c + r * Math.cos(t)).toFixed(2) + ' ' + (c + r * Math.sin(t)).toFixed(2);
    }
    return d;
  }
  const EMBLEM_TICKS = mapTicks(50, 33, 34.5, 36.5, 10);
  const EMBLEM_LABELS = [['I', 22.5, 22.5, 'end'], ['II', 77.5, 22.5], ['III', 77.5, 80.5], ['IV', 22.5, 80.5, 'end']];
  // `tight` frames the ring and its ticks alone, for small sizes.
  function MapEmblem({
    title,
    labels,
    tight
  }) {
    const a11y = title ? {
      role: 'img',
      'aria-label': title
    } : {
      'aria-hidden': 'true',
      focusable: 'false'
    };
    return e('svg', Object.assign({
      className: 'ud-emblem',
      viewBox: tight ? '12 12 76 76' : '0 0 100 100'
    }, a11y), e('path', {
      className: 'ud-emblem__ticks',
      d: EMBLEM_TICKS
    }), e('circle', {
      className: 'ud-emblem__ring',
      cx: 50,
      cy: 50,
      r: 30
    }), e('circle', {
      className: 'ud-emblem__inner',
      cx: 50,
      cy: 50,
      r: 17
    }),
    // The way so far, I → II → III: half the ring, drawn as its own path
    // (a dashed circle's pattern would be measured in screen pixels here).
    e('path', {
      className: 'ud-emblem__arc',
      d: 'M28.79 28.79A30 30 0 0 1 71.21 71.21',
      pathLength: 1
    }), e('circle', {
      className: 'ud-emblem__node',
      cx: 28.8,
      cy: 28.8,
      r: 2
    }), e('circle', {
      className: 'ud-emblem__node',
      cx: 71.2,
      cy: 28.8,
      r: 2
    }), e('circle', {
      className: 'ud-emblem__node ud-emblem__node--now',
      cx: 71.2,
      cy: 71.2,
      r: 2
    }), e('circle', {
      className: 'ud-emblem__node ud-emblem__node--next',
      cx: 28.8,
      cy: 71.2,
      r: 2
    }), e('circle', {
      className: 'ud-emblem__here',
      cx: 71.2,
      cy: 71.2,
      r: 3.4
    }), labels ? EMBLEM_LABELS.map(([t, x, y, anchor]) => e('text', {
      key: t,
      className: 'ud-emblem__label',
      x,
      y,
      textAnchor: anchor
    }, t)) : null);
  }

  // The four movements, previewed: I · See Clearly … IV · Live Connected as
  // four stations on one ruled line, each a link to its part of the map.
  function UdPreview({
    lines,
    base
  }) {
    return e('ol', {
      className: 'ud-preview'
    }, lines.map(l => {
      const [num, name] = l.split(' · ');
      return e('li', {
        key: l
      }, e('a', {
        href: base + '#' + slugOf(name)
      }, e('span', {
        className: 'ud-preview__node',
        'aria-hidden': 'true'
      }), e('span', {
        className: 'ud-num'
      }, num), ' · ', name));
    }));
  }

  // "If you want to read first", continued: below the three resources, under
  // one heavier rule across the section, the thinking behind my work as the
  // section's own horizontal close — its label, one sentence and the link on
  // the left, the four movements on the right.
  function UdFeature({
    sub
  }) {
    const stmt = sub.blocks.find(b => b.t === 'p');
    const lines = sub.blocks.find(b => b.t === 'lines');
    const link = [].concat.apply([], sub.blocks.filter(b => b.t === 'ctas').map(b => b.items))[0];
    return e('div', {
      className: 'ud-feature'
    }, e('div', {
      className: 'ud-feature__text'
    }, e('h3', {
      className: 'ud-feature__label'
    }, sub.h3), stmt ? e('p', {
      className: 'ud-feature__stmt'
    }, plain(stmt.text)) : null, link ? e('div', {
      className: 'links'
    }, e(TLink, {
      item: link
    })) : null), lines ? e(UdPreview, {
      lines: lines.lines,
      base: link ? link.href : UD_URL
    }) : null);
  }

  // ── Homepage (reference design) ────────────────────────────────────────────
  const HOME_PHOTOS = {
    hero: {
      src: '/img/aggelos-mouzakitis-portrait.jpg',
      alt: 'Portrait of Aggelos Mouzakitis, integrative psychotherapist',
      size: 400
    },
    context: {
      src: '/img/aggelos-homepage-1600.webp',
      ratio: 1.5,
      alt: 'Aggelos Mouzakitis speaking on stage at a technology conference',
      pos: '44% 38%'
    },
    about: {
      src: '/img/wtf-friday-speaking.webp',
      ratio: 1.5,
      alt: 'Aggelos Mouzakitis leading a workshop',
      pos: '28% 30%'
    }
  };
  function HomePage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    const S = {};
    p.sections.forEach(s => {
      S[s.id] = s;
    });
    const out = [];
    out.push(e('section', {
      key: 'hero',
      className: 'home-hero',
      'aria-labelledby': 'page-title'
    }, e('div', {
      className: 'home-hero__lines',
      'aria-hidden': 'true'
    }, e('span', {
      className: 'home-hero__axis'
    }), Array.from({
      length: 10
    }, (_, i) => e('span', {
      key: i,
      className: 'home-hero__field',
      style: {
        top: 22 + i * 7 + '%'
      }
    }))), e('div', {
      className: 'wrap home-hero__in'
    },
    // One action: Book a free chat. Individual psychotherapy is reached from
    // the Services menu and Ways to work with me; the Work & Life Check
    // from Free Tools.
    e('div', {
      className: 'home-hero__text'
    }, e(HeroText, {
      p,
      ctx,
      h1Class: 'h1--home',
      primaryOnly: true
    })), e('figure', {
      className: 'home-fig'
    }, e('span', {
      className: 'home-fig__disc',
      'aria-hidden': 'true'
    }), e('span', {
      className: 'home-fig__cut',
      'aria-hidden': 'true'
    }),
    // The LCP image: fetched first, never lazy, its intrinsic size set.
    e('span', {
      className: 'home-fig__img'
    }, e('img', Object.assign(photoProps(HOME_PHOTOS.hero.src, SIZES.homeHero), {
      alt: HOME_PHOTOS.hero.alt,
      width: HOME_PHOTOS.hero.size,
      height: HOME_PHOTOS.hero.size,
      loading: 'eager',
      fetchPriority: 'high'
    })))))));
    const creds = S['credential-strip'];
    if (creds) {
      const pairs = creds.blocks.find(b => b.t === 'pairs');
      out.push(e('section', {
        key: 'creds',
        className: 'creds',
        'aria-label': 'Background'
      }, e('ul', {
        className: 'wrap'
      }, pairs.items.map(it => e('li', {
        key: it.a
      }, e('span', {
        className: 'creds__a'
      }, it.a), e('span', {
        className: 'creds__b'
      }, it.b))))));
    }
    const brings = S['what-brings-people-here'];
    if (brings) {
      out.push(e('section', {
        key: 'brings',
        className: 'sec',
        id: brings.id,
        'aria-labelledby': 'brings-h'
      }, e('div', {
        className: 'wrap'
      }, e('h2', {
        className: 'h2',
        id: 'brings-h'
      }, brings.h2), e('div', {
        className: 'flow home-brings'
      }, e(Blocks, {
        blocks: brings.blocks,
        ctx
      })))));
    }
    const context = S['work-is-part-of-the-context'];
    if (context) out.push(e(PhotoSplit, {
      key: 'context',
      s: context,
      ctx,
      photo: HOME_PHOTOS.context,
      dark: true
    }));
    const how = S['how-i-work'];
    if (how) {
      const ps = how.blocks.filter(b => b.t === 'p');
      const s1 = sentences(ps[0].text);
      const s2 = sentences(ps[ps.length - 1].text);
      // Any paragraphs between the first and the last, as plain prose.
      const middle = ps.slice(1, -1);
      // The section's link, then (Actions sets it apart, under the link) the
      // quiet one to the thinking behind my work (/undisguised/).
      const links = [].concat.apply([], how.blocks.filter(b => b.t === 'ctas').map(b => b.items));
      const link = links.length ? {
        items: links
      } : null;
      // One reading column: H2, the opening sentence as the lead, then the
      // prose; the closing sentence is the only (body-size) emphasis. The
      // column keeps the reading width but starts on the site's left edge, the
      // same anchor as Ways to work with me below it.
      out.push(e('section', {
        key: 'how',
        className: 'sec',
        id: how.id,
        'aria-labelledby': 'how-h'
      }, e('div', {
        className: 'wrap'
      }, e('div', {
        className: 'read-l'
      }, e('h2', {
        className: 'h2',
        id: 'how-h'
      }, how.h2), e('div', {
        className: 'flow'
      }, e('p', {
        className: 'p p--emph'
      }, s1[0]), e('p', {
        className: 'p'
      }, s1.slice(1).join(' ')), middle.map((b, i) => e('p', {
        key: 'm' + i,
        className: 'p'
      }, rich(b.text, ctx))), s2.length > 1 ? e('p', {
        className: 'p'
      }, s2.slice(0, -1).join(' ')) : null, e('p', {
        className: 'p p--strong'
      }, s2[s2.length - 1]), link ? e(Actions, {
        items: link.items,
        className: 'links'
      }) : null)))));
    }
    const ways = S['ways-to-work-with-me'];
    if (ways) {
      const subs = ways.blocks.filter(b => b.t === 'sub');
      out.push(e('section', {
        key: 'ways',
        className: 'sec',
        id: ways.id,
        'aria-labelledby': 'ways-h'
      }, e('div', {
        className: 'wrap'
      }, e('h2', {
        className: 'h2',
        id: 'ways-h'
      }, ways.h2), e(ServiceRows, {
        rows: subs.map(sub => ({
          title: sub.h3,
          blocks: sub.blocks,
          tag: 'h3'
        })),
        ctx
      }))));
    }
    const read = S['if-you-want-to-read-first'];
    if (read) {
      const ps = read.blocks.filter(b => b.t === 'p');
      const links = [].concat.apply([], read.blocks.filter(b => b.t === 'ctas').map(b => b.items));
      const udSub = read.blocks.find(b => b.t === 'sub');
      out.push(e('section', {
        key: 'read',
        className: 'band sage',
        id: read.id,
        'aria-labelledby': 'read-h'
      }, e('div', {
        className: 'wrap sage__in'
      }, e('h2', {
        className: 'h2',
        id: 'read-h'
      }, read.h2), e('div', {
        className: 'cols3'
      }, ps.map((b, i) => {
        const m = b.text.match(/^\*\*([^*]+)\*\*/);
        return e('div', {
          key: i,
          className: 'col'
        }, m ? e('h3', {
          className: 'h3'
        }, m[1]) : null, e('p', {
          className: 'p'
        }, plain(b.text)), links[i] ? e('div', {
          className: 'links'
        }, e(TLink, {
          item: links[i]
        })) : null);
      })), udSub ? e(UdFeature, {
        sub: udSub
      }) : null)));
    }
    const about = S['about-me'];
    if (about) out.push(e(PhotoSplit, {
      key: 'about',
      s: about,
      ctx,
      photo: HOME_PHOTOS.about
    }));
    const contact = S.contact;
    if (contact) out.push(e(Close, {
      key: 'close',
      s: contact,
      ctx
    }));
    return out;
  }

  // Service rows: number, title, then the description and its link.
  function ServiceRows({
    rows,
    ctx
  }) {
    return e('div', {
      className: 'rows'
    }, rows.map((r, i) => e('div', {
      key: r.title,
      className: 'row',
      id: r.id
    }, e('span', {
      className: 'row__num',
      'aria-hidden': 'true'
    }, String(i + 1).padStart(2, '0')), e(r.tag, {
      className: 'row__title',
      id: r.id ? r.id + '-h' : undefined
    }, r.title), e('div', {
      className: 'row__body flow'
    }, e(Blocks, {
      blocks: r.blocks,
      ctx
    })))));
  }

  // ── Work With Me: the three services as equal rows ─────────────────────────
  const SERVICE_SECTIONS = ['individual-psychotherapy', 'couples-therapy', 'professional-coaching'];
  function WorkWithMePage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    const svc = p.sections.filter(s => SERVICE_SECTIONS.includes(s.id));
    const rest = p.sections.filter(s => !SERVICE_SECTIONS.includes(s.id));
    return e(React.Fragment, null, e(Hero, {
      p,
      ctx
    }), e('section', {
      className: 'sec',
      'aria-label': 'Services'
    }, e('div', {
      className: 'wrap'
    }, e(ServiceRows, {
      rows: svc.map(s => ({
        title: s.h2,
        blocks: s.blocks,
        tag: 'h2',
        id: s.id
      })),
      ctx
    }))), e(Sections, {
      p,
      ctx,
      sections: rest
    }));
  }

  // ── Therapy vs Coaching: one restrained comparison, then reading ──────────
  const COMPARISON = ['when-coaching-is-enough', 'when-psychotherapy-gives-us-more-room'];
  function TherapyVsCoachingPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    const pair = COMPARISON.map(id => p.sections.find(s => s.id === id)).filter(Boolean);
    const rest = p.sections.filter(s => !COMPARISON.includes(s.id));
    return e(React.Fragment, null, e(Hero, {
      p,
      ctx
    }), pair.length === 2 ? e('div', {
      className: 'sec'
    }, e('div', {
      className: 'wide compare'
    }, pair.map(s => e('section', {
      key: s.id,
      id: s.id,
      className: 'compare__col',
      'aria-labelledby': s.id + '-h'
    }, e('h2', {
      className: 'compare__h',
      id: s.id + '-h'
    }, s.h2), e('div', {
      className: 'flow'
    }, e(Blocks, {
      blocks: s.blocks,
      ctx
    })))))) : null, e(Sections, {
      p,
      ctx,
      sections: pair.length === 2 ? rest : p.sections
    }));
  }

  // ── Reviews ────────────────────────────────────────────────────────────────
  function ReviewsPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    return e(React.Fragment, null, e(Hero, {
      p,
      ctx
    }), p.sections.map((s, i, all) => {
      if (isClose(s, i, all)) return e(Close, {
        key: s.id,
        s,
        ctx
      });
      if (s.blocks.some(b => b.t === 'quote')) {
        return e('section', {
          key: s.id,
          className: 'sec',
          id: s.id,
          'aria-labelledby': s.id + '-h'
        }, e('div', {
          className: 'read'
        }, e('h2', {
          className: 'h2',
          id: s.id + '-h'
        }, s.h2), e('div', {
          className: 'quotes'
        }, e(Blocks, {
          blocks: s.blocks,
          ctx
        }))));
      }
      return e(ReadSection, {
        key: s.id,
        s,
        ctx
      });
    }));
  }

  // ── Free Tools ─────────────────────────────────────────────────────────────
  // The Work & Life Check comes first, set as the featured entry (the broad
  // check that routes on); the narrower burnout and career tools follow.
  // The featured entry: its copy sits on the same reading axis as the tool
  // titles below it; only the card (background and top rule) reaches past
  // that axis on both sides.
  function FeaturedTool() {
    return e('section', {
      className: 'sec',
      id: 'the-work-and-life-check',
      'aria-labelledby': 'the-work-and-life-check-h'
    }, e('div', {
      className: 'read'
    }, e('div', {
      className: 'tool tool--featured'
    }, e('p', {
      className: 'eyebrow'
    }, WLC_TOOL.label), e('h2', {
      className: 'h2',
      id: 'the-work-and-life-check-h'
    }, WLC_TOOL.title), e('div', {
      className: 'flow'
    }, e('p', {
      className: 'p'
    }, WLC_TOOL.body)), e('div', {
      className: 'actions'
    }, e('a', {
      className: 'btn',
      href: wlcHref(WLC_TOOL.source)
    }, WLC_TOOL.button, ' ', e(Arrow)), e('span', {
      className: 'meta'
    }, WLC_TOOL.meta)))));
  }
  function ToolsPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    return e(React.Fragment, null, e(Hero, {
      p,
      ctx
    }), e(FeaturedTool), p.sections.map(s => {
      const tool = s.blocks.some(b => b.t === 'meta');
      if (!tool) {
        return e('section', {
          key: s.id,
          className: 'sec',
          id: s.id,
          'aria-labelledby': s.id + '-h'
        }, e('div', {
          className: 'read'
        }, e('h2', {
          className: 'h2',
          id: s.id + '-h'
        }, s.h2), e('div', {
          className: 'flow'
        }, e(Blocks, {
          blocks: s.blocks.filter(b => b.t !== 'ctas'),
          ctx
        })), e(Actions, {
          items: [].concat.apply([], s.blocks.filter(b => b.t === 'ctas').map(b => b.items))
        })));
      }
      const start = s.blocks.find(b => b.t === 'ctas');
      const meta = s.blocks.find(b => b.t === 'meta');
      const others = s.blocks.filter(b => b !== start && b !== meta);
      return e('section', {
        key: s.id,
        className: 'sec',
        id: s.id,
        'aria-labelledby': s.id + '-h'
      }, e('div', {
        className: 'read tool'
      }, e('h2', {
        className: 'h2',
        id: s.id + '-h'
      }, s.h2), e('div', {
        className: 'flow'
      }, e(Blocks, {
        blocks: others.filter(b => b.t === 'p'),
        ctx
      })), e('div', {
        className: 'actions'
      }, start.items.map(it => e('a', {
        key: it.href,
        className: 'btn',
        href: it.href
      }, it.label, ' ', e(Arrow))), meta ? e('span', {
        className: 'meta'
      }, meta.text) : null), e('div', {
        className: 'flow tool__related'
      }, e(Blocks, {
        blocks: others.filter(b => b.t !== 'p'),
        ctx
      }))));
    }));
  }

  // ── Writing ────────────────────────────────────────────────────────────────
  // The published guides (site-articles.js, newest first) open Featured:
  // they live at their own URLs but sit on the blog. The essays the canonical
  // copy features follow, each made real by its published essay (an article
  // whose `listing` is the entry's title): its own wording, plus the date,
  // the read time, the title and Read linked to it. An entry with no
  // published essay is left out rather than shown as a dead end.
  function ArticleEntry({
    a
  }) {
    return e('article', {
      className: 'essay essay--live'
    }, e(ArticleMeta, {
      meta: a,
      className: 'essay__meta'
    }), e('h3', {
      className: 'h3'
    }, e('a', {
      className: 'essay__link',
      href: a.url
    }, a.h1)), e('div', {
      className: 'flow'
    }, e('p', {
      className: 'p'
    }, inlineMd(a.deck)),
    // "Read" is the listing's own link wording; the title completes its
    // name for anyone moving from link to link.
    e('div', {
      className: 'links'
    }, e('a', {
      className: 'tlink',
      href: a.url
    }, e('span', null, 'Read', e('span', {
      className: 'sp-vh'
    }, ': ' + a.h1)), e(Arrow))), a.related ? e('p', {
      className: 'related'
    }, 'Related: ', e(TLink, {
      item: a.related
    })) : null));
  }

  // A canonical Featured entry with its essay: the entry's wording (title,
  // description, Read, Related) with the essay's date and read time, and the
  // title and Read linked to it.
  function EssayEntry({
    sub,
    a,
    ctx
  }) {
    const desc = sub.blocks.filter(b => b.t === 'p');
    const related = sub.blocks.filter(b => b.t === 'related');
    const read = findCta(sub.blocks, 'Read');
    return e('article', {
      className: 'essay essay--live'
    }, e(ArticleMeta, {
      meta: a,
      className: 'essay__meta'
    }), e('h3', {
      className: 'h3'
    }, e('a', {
      className: 'essay__link',
      href: a.url
    }, sub.h3)), e('div', {
      className: 'flow'
    }, e(Blocks, {
      blocks: desc,
      ctx
    }), e('div', {
      className: 'links'
    }, e('a', {
      className: 'tlink',
      href: a.url
    }, e('span', null, read ? read.label : 'Read', e('span', {
      className: 'sp-vh'
    }, ': ' + sub.h3)), e(Arrow))), e(Blocks, {
      blocks: related,
      ctx
    })));
  }
  function WritingPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    const live = window.SITE_ARTICLES || [];
    const guides = live.filter(a => !a.listing);
    const essayFor = title => live.find(a => a.listing === title);
    return e(React.Fragment, null, e(Hero, {
      p,
      ctx
    }), p.sections.map((s, i, all) => {
      if (isClose(s, i, all)) return e(Close, {
        key: s.id,
        s,
        ctx
      });
      const subs = s.blocks.filter(b => b.t === 'sub');
      if (s.id === 'featured') {
        return e(React.Fragment, {
          key: s.id
        }, e('section', {
          className: 'sec',
          id: s.id,
          'aria-labelledby': s.id + '-h'
        }, e('div', {
          className: 'read'
        }, e('h2', {
          className: 'h2',
          id: s.id + '-h'
        }, s.h2), e('div', {
          className: 'essays'
        }, guides.map(a => e(ArticleEntry, {
          key: a.id,
          a
        })), subs.map(sub => {
          const a = essayFor(sub.h3);
          return a ? e(EssayEntry, {
            key: sub.h3,
            sub,
            a,
            ctx
          }) : null;
        })))), wlcAfter(p.id, s.id));
      }
      if (subs.length && subs.length === s.blocks.length) {
        return e('section', {
          key: s.id,
          className: 'sec',
          id: s.id,
          'aria-labelledby': s.id + '-h'
        }, e('div', {
          className: 'mid'
        }, e('h2', {
          className: 'h2',
          id: s.id + '-h'
        }, s.h2), e('div', {
          className: 'cols3 cols2'
        }, subs.map(sub => e('div', {
          key: sub.h3,
          className: 'col'
        }, e('h3', {
          className: 'h3'
        }, sub.h3), e('div', {
          className: 'flow'
        }, e(Blocks, {
          blocks: sub.blocks,
          ctx
        })))))));
      }
      return e(ReadSection, {
        key: s.id,
        s,
        ctx
      });
    }));
  }

  // ── Contact ────────────────────────────────────────────────────────────────
  // Delivery goes through window.submitLead (lead-capture.js), the same path as
  // the diagnostics' notifications: the EmailJS notification to Aggelos (the
  // canonical owner template, Reply-To the visitor) and a row in the leads
  // sheet, run independently. The success state appears only once EmailJS has
  // accepted the notification; otherwise the form comes back with everything
  // still filled in and a link to write to the address directly. One send in
  // flight at a time. The honeypot, the soft rate limit and the analytics
  // events are unchanged.
  const MAXLEN = 3000;
  const COUNTER_FROM = 2600;
  // Offered only if sending fails; the address the previous site published.
  const CONTACT_EMAIL = 'aggelos.mouzakitis@gmail.com';
  // The service the form starts on, when the document asks for one (it does
  // not at present: nobody has to choose a service to book a free chat). Until
  // the visitor changes it, analytics reads 'none', as it did when the choice
  // started empty.
  const SERVICE_DEFAULT = 'Not sure';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function track(name, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch (err) {/* analytics is optional */}
  }
  const sanitize = s => (s || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/ {2,}/g, ' ').trim();
  const sanitizeLong = s => (s || '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ').trim();
  const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const slugOf = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const safeGet = k => {
    try {
      return window.localStorage.getItem(k);
    } catch (err) {
      return null;
    }
  };
  const safeSet = (k, v) => {
    try {
      window.localStorage.setItem(k, v);
    } catch (err) {/* private mode */}
  };
  function ContactForm({
    form
  }) {
    // Each field by its key (scripts/copy/extract-canonical.py, FORM_FIELDS),
    // never by its position, so no value goes out under another's heading.
    const F = {};
    form.fields.forEach(f => {
      F[f.key] = f;
    });
    const T = form.text;
    // Only name and email are required. A field the document marks
    // "(optional)" may be left empty; one it leaves out is not asked.
    const optional = k => !F[k] || !!F[k].hint;
    const options = F.service && F.service.options ? F.service.options : null;
    const serviceDefault = options ? (options.find(o => o.value === SERVICE_DEFAULT) || options[0]).value : '';
    const notes = form.blocks.filter(b => b.t === 'p');
    const noteLinks = [].concat(...form.blocks.filter(b => b.t === 'ctas').map(b => b.items)).filter(it => it.href);
    const [v, setV] = useState({
      name: '',
      email: '',
      location: '',
      message: '',
      service: serviceDefault,
      hp: ''
    });
    const [errors, setErrors] = useState({});
    const [formErr, setFormErr] = useState(false);
    const [status, setStatus] = useState('idle'); // idle | sending | success
    // Whether the visitor changed the service: until then analytics reads
    // 'none' for it, while the notification carries the default.
    const [chosen, setChosen] = useState(false);
    const refs = {
      name: useRef(null),
      email: useRef(null),
      location: useRef(null),
      message: useRef(null)
    };
    const live = useRef(null);
    const successRef = useRef(null);
    const submitRef = useRef(null);
    const lastRef = useRef(0);
    const sendingRef = useRef(false); // true from submit until EmailJS answers: no second send
    const failedRef = useRef(false);
    useEffect(() => {
      track('contact_page_viewed', {
        source_page: document.referrer || 'direct'
      });
    }, []);
    useEffect(() => {
      if (status === 'success' && successRef.current) {
        try {
          successRef.current.focus();
        } catch (err) {/* focus is best-effort */}
        announce(T.success);
      }
      // The button was disabled while sending, which drops focus: once a
      // failed send has re-enabled it, put focus back on it, so the next
      // Enter or Space tries again.
      if (status === 'idle' && failedRef.current) {
        failedRef.current = false;
        const a = document.activeElement;
        if ((!a || a === document.body) && submitRef.current) submitRef.current.focus();
      }
    }, [status]);
    const announce = t => {
      if (live.current) live.current.textContent = t;
    };
    function fieldError(k, val) {
      if (k === 'name') return sanitize(val.name) ? null : 'Please add your name.';
      if (k === 'email') {
        const em = sanitize(val.email);
        if (!em) return 'Please add your email.';
        return validEmail(em) ? null : 'Please enter a valid email address.';
      }
      if (k === 'location') return optional(k) || sanitize(val.location) ? null : 'Please add the country you’ll be in.';
      if (k === 'message') return optional(k) || sanitizeLong(val.message) ? null : 'Please add a short note. ‘Not sure yet’ is fine.';
      return null;
    }
    const ORDER = ['name', 'email', 'location', 'message'].filter(k => F[k]);
    function validate() {
      const er = {};
      ORDER.forEach(k => {
        const m = fieldError(k, v);
        if (m) er[k] = m;
      });
      return er;
    }
    // A field showing an error is checked again as it changes, so the message
    // goes as soon as the field is right.
    const set = k => ev => {
      const next = Object.assign({}, v, {
        [k]: ev.target.value
      });
      setV(next);
      if (errors[k]) {
        const er = Object.assign({}, errors);
        const m = fieldError(k, next);
        if (m) er[k] = m;else delete er[k];
        setErrors(er);
      }
    };
    const onService = ev => {
      const value = ev.target.value;
      setV(Object.assign({}, v, {
        service: value
      }));
      setChosen(true);
      track('interest_selected_manually', {
        interest: slugOf(value)
      });
    };
    function onSubmit(ev) {
      ev.preventDefault();
      if (sendingRef.current) return; // a send is in flight: clicks and Enter do nothing
      const src = document.referrer || 'direct';
      track('form_submission_attempted', {
        interest: chosen ? v.service : 'none',
        source_page: src
      });
      // Honeypot: bots only. Looks sent, sends nothing.
      if (v.hp) {
        track('form_submission_honeypot', {
          source_page: src
        });
        setStatus('success');
        return;
      }
      const er = validate();
      setErrors(er);
      const first = ORDER.find(k => er[k]);
      if (first) {
        setFormErr(false);
        if (refs[first].current) refs[first].current.focus();
        announce('Please check the highlighted fields.');
        return;
      }
      const now = Date.now();
      const last = lastRef.current || Number(safeGet('ct_last') || 0);
      if (now - last < 15000) {
        setFormErr(true);
        announce('Please wait a few seconds before sending again.');
        return;
      }
      setFormErr(false);
      sendingRef.current = true;
      setStatus('sending');
      announce('Sending your message.');
      const when = new Date();
      const name = sanitize(v.name);
      const email = sanitize(v.email);
      const loc = sanitize(v.location).slice(0, 200);
      const msg = sanitizeLong(v.message).slice(0, MAXLEN);
      const svc = v.service; // the default ("Not sure") unless the visitor chose another; '' when not asked
      const interest = chosen ? slugOf(svc) : 'none';
      // The notification exactly as it arrives. Every visible field; the
      // location under its label on the form. An optional field left empty
      // reads "Not given".
      const message = ['New enquiry from aggelosmouzakitis.com', '', 'Name:', name, '', 'Email:', email, ''].concat(F.location ? [F.location.label + ':', loc || 'Not given', ''] : [], svc ? ['Interest / reason for contact:', svc, ''] : [], ['Message:', msg || 'Not given', '', 'Page:', window.location.href, '', 'Submitted:', when.toISOString().slice(0, 16).replace('T', ' ') + ' UTC', '', 'Reply-to:', email]).join('\n');
      const ok = () => {
        sendingRef.current = false;
        lastRef.current = Date.now();
        safeSet('ct_last', String(lastRef.current));
        track('form_submission_succeeded', {
          interest,
          source_page: src
        });
        setStatus('success');
      };
      const fail = err => {
        sendingRef.current = false;
        try {
          console.error('Contact send error:', err);
        } catch (e2) {/* noop */}
        track('form_submission_failed', {
          interest,
          source_page: src
        });
        failedRef.current = true;
        setStatus('idle');
        setFormErr(true);
        announce(T.error);
      };
      if (typeof window.submitLead !== 'function') {
        fail(new Error('Lead capture unavailable'));
        return;
      }
      window.submitLead({
        source: 'contact',
        detail: svc ? slugOf(svc) : '',
        detailLabel: svc,
        name,
        email,
        notes: msg,
        message,
        when,
        sourcePage: src,
        detailExtra: 'location: ' + loc,
        params: {
          location: loc,
          service: svc
        }
      }, (recorded, res) => {
        // Sent means EmailJS accepted the notification. The sheet row is
        // written either way, but it is not what tells Aggelos.
        if (res && res.owner === 'ok') ok();else fail(new Error('Notification not sent: ' + JSON.stringify(res && res.detail)));
      });
    }

    // Outside both states, so what it announces is read when the form gives
    // way to the thanks.
    const liveRegion = e('div', {
      ref: live,
      className: 'sp-vh',
      role: 'status',
      'aria-live': 'polite'
    });
    if (status === 'success') {
      return e('div', {
        className: 'ct-done'
      }, liveRegion, e('h2', {
        className: 'sp-form__done',
        tabIndex: -1,
        ref: successRef
      }, T.success), e('p', {
        className: 'p'
      }, T.successMessage));
    }
    const field = (key, input, help) => {
      const f = F[key];
      if (!f) return null;
      const er = errors[key];
      const req = !optional(key);
      const desc = [er ? key + '-err' : null, help ? key + '-help' : null].filter(Boolean).join(' ') || undefined;
      return e('div', {
        className: 'ct-field'
      }, e('label', {
        className: 'ct-label',
        htmlFor: 'ct-' + key
      }, f.label, f.hint ? [' ', e('span', {
        key: 'hint',
        className: 'ct-label__hint'
      }, f.hint)] : null), e(input.tag, Object.assign({
        id: 'ct-' + key,
        ref: refs[key],
        required: req,
        'aria-required': req ? 'true' : undefined,
        'aria-invalid': er ? 'true' : 'false',
        'aria-describedby': desc,
        placeholder: f.placeholder,
        value: v[key],
        onChange: set(key)
      }, input.props)), er ? e('p', {
        id: key + '-err',
        className: 'sp-err'
      }, er) : null, help || null);
    };
    const count = v.message.length >= COUNTER_FROM ? e('p', {
      id: 'message-help',
      className: 'ct-help',
      'aria-live': 'polite'
    }, v.message.length + ' / ' + MAXLEN) : null;
    const sending = status === 'sending';
    const lastNote = notes.length - 1;
    return e('div', {
      className: 'ct'
    }, liveRegion, e('form', {
      className: 'ct-form',
      noValidate: true,
      onSubmit,
      'aria-label': form.submit.label
    },
    // Honeypot: off-screen, out of the tab order and hidden from assistive
    // technology; people never fill it. Its label and id match no autofill
    // category: a hidden field called "Company" gets filled by browsers and
    // password managers along with the name and email, which would turn a
    // real enquiry into a silent fake success. Password managers are told to
    // skip it as well.
    e('div', {
      className: 'sp-hp',
      'aria-hidden': 'true'
    }, e('label', {
      htmlFor: 'ct-hp'
    }, 'Leave this field empty'), e('input', {
      id: 'ct-hp',
      type: 'text',
      tabIndex: -1,
      autoComplete: 'off',
      'data-lpignore': 'true',
      'data-1p-ignore': 'true',
      'data-form-type': 'other',
      value: v.hp,
      onChange: set('hp')
    })), e('div', {
      className: 'ct-pair'
    }, field('name', {
      tag: 'input',
      props: {
        className: 'ct-input',
        type: 'text',
        autoComplete: 'name'
      }
    }), field('email', {
      tag: 'input',
      props: {
        className: 'ct-input',
        type: 'email',
        autoComplete: 'email',
        inputMode: 'email'
      }
    })), e('div', {
      className: 'ct-pair'
    }, field('location', {
      tag: 'input',
      props: {
        className: 'ct-input',
        type: 'text',
        autoComplete: 'country-name'
      }
    }),
    // Only if the document asks for it: optional, and it starts on "Not
    // sure", so nobody has to decide on a service before getting in touch.
    options ? e('div', {
      className: 'ct-field'
    }, e('label', {
      className: 'ct-label',
      htmlFor: 'ct-service'
    }, F.service.label, F.service.hint ? [' ', e('span', {
      key: 'hint',
      className: 'ct-label__hint'
    }, F.service.hint)] : null), e('div', {
      className: 'ct-select'
    }, e('select', {
      id: 'ct-service',
      className: 'ct-input',
      value: v.service,
      onChange: onService
    }, options.map(o => e('option', {
      key: o.value,
      value: o.value
    }, o.label))), e('span', {
      className: 'ct-select__caret',
      'aria-hidden': 'true'
    }, e('svg', {
      width: 10,
      height: 6,
      viewBox: '0 0 10 6',
      focusable: 'false'
    }, e('path', {
      d: 'M1 1l4 4 4-4',
      stroke: 'currentColor',
      strokeWidth: 1.5,
      fill: 'none'
    }))))) : null), field('message', {
      tag: 'textarea',
      props: {
        className: 'ct-input ct-textarea',
        rows: 4,
        maxLength: MAXLEN
      }
    }, count),
    // A failed send: directly above the button, with the address to
    // write to as the way round it.
    formErr && !sending ? e('div', {
      className: 'sp-formerr',
      role: 'alert'
    }, e('p', null, T.error), e('p', null, e('a', {
      href: 'mailto:' + CONTACT_EMAIL
    }, T.emailLink))) : null, e('button', {
      className: 'btn ct-submit',
      type: 'submit',
      disabled: sending,
      ref: submitRef
    }, e('span', null, sending ? T.sending : form.submit.label), sending ? null : e(Arrow)),
    // The first line under the button, then the small print with its
    // link (Confidentiality) at its end.
    notes.map((b, i) => e('p', {
      key: i,
      className: i === 0 ? 'ct-note' : 'ct-small'
    }, rich(b.text), i === lastNote && i > 0 ? noteLinks.map(it => [' ', e('a', {
      key: it.href,
      href: it.href
    }, it.label)]) : null))));
  }

  // "Bogdan Liutic · 28 October 2026": the date as a <time>.
  function citeWithDate(cite) {
    const m = cite.match(/^(.*?)(\d{1,2}) (\w+) (\d{4})$/);
    const month = m ? MONTHS.indexOf(m[3]) : -1;
    if (month < 0) return cite;
    const iso = m[4] + '-' + String(month + 1).padStart(2, '0') + '-' + m[2].padStart(2, '0');
    return [m[1], e('time', {
      key: 'd',
      dateTime: iso
    }, m[2] + ' ' + m[3] + ' ' + m[4])];
  }

  // The mentoring feedback beside the form: its label, the rating, the
  // excerpts and the link to the reviews themselves. Labelled as mentoring
  // feedback wherever it appears; no Review markup (scripts/seo/site-meta.js).
  function ContactProof({
    s,
    ctx
  }) {
    const links = [].concat(...s.blocks.filter(b => b.t === 'ctas').map(b => b.items)).filter(it => it.href);
    return e('section', {
      className: 'contact__proof',
      'aria-labelledby': s.id + '-h'
    }, e('h2', {
      className: 'label contact__proof-h',
      id: s.id + '-h'
    }, s.h2), s.blocks.filter(b => b.t === 'p').map((b, i) => e('p', {
      key: i,
      className: 'contact__rating'
    }, rich(b.text, ctx))), e('div', {
      className: 'quotes contact__quotes'
    }, s.blocks.filter(b => b.t === 'quote').map((q, i) => e('figure', {
      key: i,
      className: 'quote'
    }, e('blockquote', null, e('p', null, q.text)), e('figcaption', null, citeWithDate(q.cite))))), links.map(it => e('a', Object.assign({
      key: it.href,
      className: 'tlink contact__more',
      href: it.href
    }, isExternal(it.href) ? {
      target: '_blank',
      rel: 'noopener noreferrer'
    } : {}), e('span', null, it.label), e(Arrow), isExternal(it.href) ? e('span', {
      className: 'sp-vh'
    }, '(opens in a new tab)') : null)));
  }

  // The opening (eyebrow, H1, the practical line, the paragraph and the
  // quieter note under it), then the form beside the feedback on the 1120
  // axis; below about 800px the feedback follows the form. The form column
  // is #enquiry, where the header's call to action points on this page.
  function ContactPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    const h = p.hero;
    const proof = p.sections.find(s => s.blocks.some(b => b.t === 'quote'));
    const others = p.sections.filter(s => s !== proof);
    const facts = h.sub ? h.sub.split(' · ') : [];
    return e('div', {
      className: 'wide contact'
    }, e('header', {
      className: 'contact__head'
    }, e('p', {
      className: 'eyebrow'
    }, h.eyebrow), e('h1', {
      className: 'h1 contact__h1',
      id: 'page-title'
    }, h.h1), facts.length ? e('ul', {
      className: 'contact__facts'
    }, facts.map((t, i) => e('li', {
      key: t
    }, t, i < facts.length - 1 ? [' ', e('span', {
      key: 'dot',
      'aria-hidden': 'true'
    }, '·')] : null))) : null, h.blocks.map((b, i) => b.t === 'p' ? e('p', {
      key: i,
      className: 'lead contact__lead'
    }, rich(b.text, ctx)) : b.t === 'meta' ? e('p', {
      key: i,
      className: 'contact__note'
    }, b.text) : null)), e('div', {
      className: 'contact__grid'
    }, e('div', {
      className: 'contact__form',
      id: 'enquiry'
    }, e(ContactForm, {
      form: p.form
    })), proof ? e(ContactProof, {
      s: proof,
      ctx
    }) : null), others.map(s => e(ReadSection, {
      key: s.id,
      s,
      ctx
    })));
  }

  // ── Articles ───────────────────────────────────────────────────────────────
  // A long-form article (window.SITE_ARTICLE_PAGES[slug], generated from its
  // brief by scripts/articles/extract-articles.js) on the site's reading axis:
  // breadcrumb to Writing, metadata line, the one H1, the deck, the author
  // strip, the TOC, the introduction, then each section under the H2 id its
  // brief gives (the TOC targets). Words, links and emphasis come verbatim
  // from the data; this only sets them. The commercial close follows the
  // article, outside it, as the one booking action on the page.
  function ArticleMeta({
    meta,
    className
  }) {
    // The brief's labels when it fixes the line ("Guide · …"), else the
    // category, then the type.
    const labels = meta.labels || [meta.category, meta.type].filter(Boolean);
    return e('p', {
      className: className || 'art-meta'
    }, e('span', {
      className: 'art-meta__cat'
    }, labels[0]), ' · ', labels.slice(1).map(l => l + ' · ').join('') || null, e('time', {
      dateTime: meta.published
    }, meta.publishedLabel), ' · ', meta.readTime, meta.modifiedLabel ? e(React.Fragment, null, ' · Updated ', e('time', {
      dateTime: meta.modified
    }, meta.modifiedLabel)) : null);
  }

  // The header's wording for a link, so the breadcrumb says what the menu says.
  function navLabel(href, fallback) {
    const nav = window.SITE_NAV && window.SITE_NAV.nav || {
      items: []
    };
    for (const it of nav.items) for (const l of [it].concat(it.items || [])) if (l.href === href && l.label) return l.label;
    return fallback;
  }

  // The byline's "BACP-registered psychotherapist" links to the register entry
  // that proves it; the wording is the brief's.
  function registered(line) {
    const m = /^BACP-registered psychotherapist/i.exec(line || '');
    if (!m) return line;
    return [e('a', {
      key: 'reg',
      className: 'art-author__reg',
      href: window.EXTERNAL.bacp,
      target: '_blank',
      rel: 'noopener noreferrer'
    }, m[0]), line.slice(m[0].length)];
  }
  function AuthorStrip({
    a
  }) {
    return e('div', {
      className: 'art-author'
    }, e('span', {
      className: 'art-author__fig'
    }, e('img', Object.assign(photoProps(a.image, SIZES.avatar), {
      alt: a.alt,
      width: a.width,
      height: a.height,
      decoding: 'async'
    }))), e('div', {
      className: 'art-author__text'
    }, e('p', {
      className: 'art-author__name'
    }, e('a', {
      href: a.href,
      rel: 'author'
    }, a.name)), e('p', {
      className: 'art-author__line'
    }, registered(a.credential)), e('p', {
      className: 'art-author__line art-author__line--bg'
    }, a.background)));
  }

  // In normal document flow; plain anchors, so it works before JavaScript and
  // scrolls as the reader's motion preference allows (base CSS).
  function ArticleToc({
    toc
  }) {
    return e('nav', {
      className: 'art-toc',
      'aria-labelledby': 'art-toc-label'
    }, e('p', {
      className: 'art-toc__label',
      id: 'art-toc-label'
    }, toc.label), e('ol', {
      className: 'art-toc__list'
    }, toc.items.map(it => e('li', {
      key: it.id
    }, e('a', {
      href: '#' + it.id
    }, it.label)))));
  }
  const plainMd = t => t.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*?([^*]+)\*\*?/g, '$1');

  // A real table with header cells both ways, named by its caption (visible,
  // or for assistive technology only) or, when the brief gives none, by its
  // section's H2. Below 640px, as its brief asks: 'stack' turns the rows into
  // labelled groups — the explicit roles keep the table semantics that some
  // browsers drop once the display changes, and each cell shows its column
  // label (data-label, drawn by CSS and not read twice) — or 'scroll' keeps
  // the table and lets it scroll inside its own labelled, focusable region,
  // so the page itself never scrolls sideways.
  function ArticleTable({
    t
  }) {
    if (t.chart) return e(ChartTable, {
      t
    });
    const scroll = t.narrow === 'scroll';
    const captionId = t.captionId || 'art-table-caption';
    const name = t.caption ? captionId : t.labelledBy;
    // rowHeaders false: two columns set side by side, neither labelling the other.
    const rowHead = t.rowHeaders !== false;
    const num = i => t.align && t.align[i] ? 'art-num art-num--' + t.align[i] : undefined;
    const table = e('table', {
      className: 'art-table art-table--' + (t.narrow || 'stack'),
      role: 'table',
      'aria-labelledby': t.caption ? undefined : t.labelledBy,
      'aria-describedby': t.describedBy
    }, t.caption ? e('caption', {
      id: captionId,
      className: t.captionHidden ? 'sp-vh' : undefined
    }, inlineMd(t.caption)) : null, e('colgroup', null, t.head.map((h, i) => e('col', {
      key: i,
      className: rowHead ? i ? 'art-table__ev' : 'art-table__key' : undefined
    }))), e('thead', {
      role: 'rowgroup'
    }, e('tr', {
      role: 'row'
    }, t.head.map((h, i) => e('th', {
      key: i,
      scope: 'col',
      role: 'columnheader',
      className: num(i)
    }, inlineMd(h))))), e('tbody', {
      role: 'rowgroup'
    }, t.rows.map((r, i) => e('tr', {
      key: i,
      role: 'row'
    }, r.map((c, j) => j || !rowHead ? e('td', {
      key: j,
      role: 'cell',
      className: num(j),
      'data-label': plainMd(t.head[j])
    }, inlineMd(c)) : e('th', {
      key: j,
      scope: 'row',
      role: 'rowheader',
      'data-label': plainMd(t.head[0])
    }, inlineMd(c)))))));
    return scroll ? e('div', {
      className: 'art-table-scroll',
      role: 'region',
      'aria-labelledby': name,
      tabIndex: 0
    }, table) : table;
  }

  // ── Figures (articles.js figures, table.chart, voices, stats) ──────────────
  // A chart drawn from a table's own cells. The table stays a real table — its
  // numbers in columns, its first column the row headers — and the marks sit
  // under each row's label on one 0–100 scale, hidden from assistive
  // technology, which reads the cells. So a chart can never disagree with its
  // numbers, and every value is readable without colour or hover.
  const pct = cell => parseFloat(cell.replace(/[^\d.]/g, ''));
  function ChartTable({
    t
  }) {
    const {
      type,
      cols
    } = t.chart;
    const two = cols.length === 2;
    const swatch = i => e('span', {
      className: 'fig-sw fig-sw--' + i,
      'aria-hidden': 'true'
    });
    const mark = r => {
      const v = cols.map(c => pct(r[c]));
      if (type === 'dots') {
        const [lo, hi] = v[0] < v[1] ? v : [v[1], v[0]];
        return e('span', {
          className: 'fig-track fig-track--dots',
          'aria-hidden': 'true'
        }, e('span', {
          className: 'fig-span',
          style: {
            left: lo + '%',
            width: hi - lo + '%'
          }
        }), e('span', {
          className: 'fig-dot fig-dot--1',
          style: {
            left: v[1] + '%'
          }
        }), e('span', {
          className: 'fig-dot fig-dot--0',
          style: {
            left: v[0] + '%'
          }
        }));
      }
      return e('span', {
        className: 'fig-bars',
        'aria-hidden': 'true'
      }, v.map((x, i) => e('span', {
        key: i,
        className: 'fig-track'
      }, e('span', {
        className: 'fig-bar fig-bar--' + i,
        style: {
          width: x + '%'
        }
      }))));
    };
    const donut = type === 'donut';
    const table = e('table', {
      className: 'art-table art-table--fit fig-table',
      role: 'table'
    }, e('caption', {
      id: t.captionId,
      className: t.captionHidden ? 'sp-vh' : undefined
    }, inlineMd(t.caption)), e('colgroup', null, t.head.map((h, i) => e('col', {
      key: i,
      className: i ? 'art-table__ev' : 'art-table__key'
    }))), e('thead', {
      role: 'rowgroup'
    }, e('tr', {
      role: 'row'
    }, t.head.map((h, i) => e('th', {
      key: i,
      scope: 'col',
      role: 'columnheader'
    }, two && cols.includes(i) ? swatch(cols.indexOf(i)) : null, inlineMd(h))))), e('tbody', {
      role: 'rowgroup'
    }, t.rows.map((r, i) => e('tr', {
      key: i,
      role: 'row'
    }, r.map((c, j) => j ? e('td', {
      key: j,
      role: 'cell',
      'data-label': plainMd(t.head[j])
    }, inlineMd(c)) : e('th', {
      key: j,
      scope: 'row',
      role: 'rowheader',
      'data-label': plainMd(t.head[0])
    }, donut ? e('span', {
      className: 'fig-sw fig-slice--' + i,
      'aria-hidden': 'true'
    }) : null, inlineMd(c), donut ? null : mark(r)))))));
    return e('div', {
      className: 'fig fig--' + type,
      'data-fig': ''
    }, donut ? e(Donut, {
      t
    }) : null, table);
  }

  // The main reason each man gave: one whole, so a donut. The slices follow
  // the rows, clockwise from the top; a 2px gap parts them.
  function Donut({
    t
  }) {
    const {
      of,
      unit,
      cols
    } = t.chart;
    const R = 78;
    const C = 2 * Math.PI * R;
    let at = 0;
    const slices = t.rows.map((r, i) => {
      const n = pct(r[cols[0]]);
      const len = C * n / of;
      const s = e('circle', {
        key: i,
        className: 'fig-slice fig-slice--' + i,
        cx: 100,
        cy: 100,
        r: R,
        style: {
          strokeDasharray: Math.max(len - 2, 1.5).toFixed(2) + ' ' + C.toFixed(2),
          strokeDashoffset: (-at).toFixed(2)
        }
      });
      at += len;
      return s;
    });
    return e('svg', {
      className: 'fig-donut',
      viewBox: '0 0 200 200',
      'aria-hidden': 'true'
    }, e('g', {
      transform: 'rotate(-90 100 100)'
    }, slices), e('text', {
      className: 'fig-donut__n',
      x: 100,
      y: 106,
      textAnchor: 'middle'
    }, of), e('text', {
      className: 'fig-donut__u',
      x: 100,
      y: 126,
      textAnchor: 'middle'
    }, unit));
  }

  // The figures that are not tables; each caption is the brief's.
  function ArticleFigure({
    b
  }) {
    const caption = e('figcaption', {
      className: 'fig__cap'
    }, inlineMd(b.caption));
    const wrap = (...kids) => e('figure', {
      className: 'fig fig--' + b.type,
      id: 'fig-' + b.id,
      'data-fig': ''
    }, ...kids);
    const key = (cls, label) => e('span', {
      className: 'fig-key'
    }, e('span', {
      className: 'fig-sw ' + cls
    }), label);
    if (b.type === 'statement') return wrap(caption);
    if (b.type === 'waffle') {
      return wrap(e('svg', {
        className: 'fig-waffle',
        viewBox: '0 0 500 100',
        role: 'img',
        'aria-label': b.alt
      }, Array.from({
        length: b.of
      }, (_, i) => e('circle', {
        key: i,
        className: i < b.on ? 'is-on' : undefined,
        cx: 10 + Math.floor(i / 5) * 25.2,
        cy: 10 + i % 5 * 20,
        r: 7.6
      }))), e('div', {
        className: 'fig-keys',
        'aria-hidden': 'true'
      }, key('fig-sw--0', b.key[0]), key('fig-sw--rest', b.key[1])), caption);
    }
    if (b.type === 'overlap') {
      const w = n => 100 * n / b.of + '%';
      const both = b.a.n + b.b.n - b.of;
      const row = (o, i, left) => e('div', {
        className: 'fig-ov__row'
      }, e('span', {
        className: 'fig-ov__label',
        style: i ? {
          paddingLeft: w(left)
        } : undefined
      }, e('b', null, o.n), ' ' + o.label), e('span', {
        className: 'fig-ov__bar fig-ov__bar--' + i,
        style: {
          left: w(left),
          width: w(o.n)
        }
      }));
      return wrap(e('div', {
        role: 'img',
        'aria-label': b.alt,
        className: 'fig-ov'
      }, e('div', {
        'aria-hidden': 'true'
      }, row(b.a, 0, 0), row(b.b, 1, b.of - b.b.n), e('div', {
        className: 'fig-ov__both',
        style: {
          marginLeft: w(b.of - b.b.n),
          width: w(both)
        }
      }, e('b', null, both), e('span', null, b.both)))), caption);
    }
    if (b.type === 'sources') {
      return wrap(e('div', {
        role: 'img',
        'aria-label': b.alt,
        className: 'fig-src'
      }, b.groups.map((g, i) => e('div', {
        key: i,
        className: 'fig-src__g',
        'aria-hidden': 'true'
      }, e('span', {
        className: 'fig-src__n'
      }, g.n), e('span', {
        className: 'fig-src__l'
      }, g.label), e('span', {
        className: 'fig-src__sq'
      }, Array.from({
        length: g.n
      }, (_, k) => e('i', {
        key: k
      })))))), caption);
    }
    return null;
  }

  // A quotation with its attribution. An invented one says so twice: in its
  // own words (the attribution ends "· Fictional", so the label goes
  // wherever the quotation is copied or read aloud) and in its card.
  function ArticleVoice({
    b
  }) {
    const by = b.text.slice(b.by).replace(/^ — /, '');
    return e('blockquote', {
      className: 'art-voice art-voice--' + (b.invented ? 'invented' : 'study')
    }, e('p', {
      className: 'p'
    }, e('span', {
      className: 'art-voice__q'
    }, inlineMd(b.text.slice(0, b.by))), e('span', {
      className: 'art-voice__by'
    }, e('span', {
      className: 'sp-vh'
    }, ' — '), inlineMd(by))));
  }

  // The author's own words, as a pull quote: signed, and set nothing like a
  // participant's quotation (no ground, no source number).
  function PullQuote({
    b
  }) {
    return e('blockquote', {
      className: 'art-pull'
    }, e('p', {
      className: 'p'
    }, e('span', {
      className: 'art-pull__q'
    }, inlineMd(b.text.slice(0, b.by))), e('span', {
      className: 'art-pull__by'
    }, e('span', {
      className: 'sp-vh'
    }, ' — '), b.text.slice(b.by).replace(/^ — /, ''))));
  }

  // Quotations that follow one another are set side by side.
  function groupVoices(blocks) {
    const out = [];
    blocks.forEach(b => {
      const last = out[out.length - 1];
      if (b.t !== 'quote' || !b.by || b.own) out.push(b);else if (last && last.t === 'voices') last.items.push(b);else out.push({
        t: 'voices',
        items: [b]
      });
    });
    return out;
  }

  // `refs`: the numbered list is the References (the editorial reference
  // treatment); any other numbered list is a numbered list in the text.
  function ArticleBlocks({
    blocks,
    refs
  }) {
    return groupVoices(blocks).map((b, i) => {
      switch (b.t) {
        case 'voices':
          return e('div', {
            key: i,
            className: 'art-voices' + (b.items.length > 1 ? ' art-voices--pair' : '')
          }, b.items.map((v, j) => e(ArticleVoice, {
            key: j,
            b: v
          })));
        case 'fig':
          return e(ArticleFigure, {
            key: i,
            b
          });
        case 'p':
          if (b.role === 'callout') return e('div', {
            key: i,
            className: 'art-callout'
          }, e('p', {
            className: 'p'
          }, inlineMd(b.text)));
          return e('p', {
            key: i,
            className: b.role === 'key' ? 'p art-key' : 'p',
            id: b.id
          }, inlineMd(b.text));
        case 'quote':
          if (b.own) return e(PullQuote, {
            key: i,
            b
          });
          return e('blockquote', {
            key: i,
            className: 'art-quote'
          }, e('p', {
            className: 'p'
          }, inlineMd(b.text)));
        case 'hr':
          return e('hr', {
            key: i,
            className: 'art-hr'
          });
        case 'ul':
          return e('ul', {
            key: i,
            className: b.role === 'stats' ? 'art-stats' : 'art-list'
          }, b.items.map((it, j) => e('li', {
            key: j
          }, inlineMd(it))));
        case 'ol':
          // References the text cites carry the ids its markers link to.
          return e('ol', {
            key: i,
            className: refs ? 'art-refs' : 'art-list art-list--ol'
          }, b.items.map((it, j) => e('li', {
            key: j,
            id: refs && b.cites ? 'ref-' + (j + 1) : undefined
          }, inlineMd(it))));
        case 'table':
          return e(ArticleTable, {
            key: i,
            t: b
          });
        case 'sub':
          return e('div', {
            key: i,
            className: 'art-sub'
          }, e('h3', {
            className: 'h3',
            id: b.id
          }, b.h3), e('div', {
            className: 'flow'
          }, e(ArticleBlocks, {
            blocks: b.blocks
          })));
        default:
          return null;
      }
    });
  }
  function ArticlePage({
    a
  }) {
    return e(React.Fragment, null, e('article', {
      className: 'art',
      'aria-labelledby': 'page-title'
    }, e('header', {
      className: 'read art-head'
    }, e('nav', {
      className: 'art-crumbs',
      'aria-label': 'Breadcrumb'
    }, e('ol', null, e('li', null, e('a', {
      href: '/blog/'
    }, navLabel('/blog/', 'Writing'))))), e(ArticleMeta, {
      meta: a.meta
    }), e('h1', {
      className: 'h1 art-h1' + (a.h1.length > 60 ? ' h1--long' : ''),
      id: 'page-title'
    }, a.h1), e('p', {
      className: 'lead art-deck'
    }, inlineMd(a.deck)), (a.deckMore || []).map((t, i) => e('p', {
      key: i,
      className: 'lead art-deck'
    }, inlineMd(t))), e(AuthorStrip, {
      a: a.author
    }), a.toc ? e(ArticleToc, {
      toc: a.toc
    }) : null), e('div', {
      className: 'read art-body'
    }, e('div', {
      className: 'flow'
    }, e(ArticleBlocks, {
      blocks: a.intro
    })), a.sections.map(s => e('section', {
      key: s.id,
      className: 'art-sec' + (s.kind ? ' art-sec--' + s.kind : '')
    }, e('h2', {
      className: 'h2',
      id: s.id
    }, s.h2), e('div', {
      className: 'flow'
    }, e(ArticleBlocks, {
      blocks: s.blocks,
      refs: s.kind === 'references'
    })))))), a.cta
    // The site's close, carrying the article's own call to action.
    ? e('section', {
      className: 'band close on-dark art-cta',
      'aria-labelledby': a.cta.id
    }, e('div', {
      className: 'read close__in'
    }, e('p', {
      className: 'close__label'
    }, a.cta.eyebrow), e('h2', {
      className: 'close__text art-cta__h',
      id: a.cta.id
    }, a.cta.h2), a.cta.blocks ? e(CtaBlocks, {
      blocks: a.cta.blocks
    }) : e(React.Fragment, null, e('p', {
      className: 'close__text close__text--long art-cta__p'
    }, a.cta.text), e('div', {
      className: 'close__actions'
    }, e(Btn, {
      item: a.cta.button
    })))))
    // An essay: the Writing page's own close, word for word.
    : e(window.CloseBand, {
      label: a.close.label,
      heading: a.close.heading,
      text: a.close.text,
      note: a.close.note,
      actions: a.close.actions.map(it => e(isPrimary(it) ? Btn : TLink, {
        key: it.href,
        item: it
      }))
    }));
  }

  // A longer CTA, in its brief's order: paragraphs, and between them its
  // actions (the one primary button, the rest quieter text links), each run of
  // actions in the close band's own row.
  function CtaBlocks({
    blocks
  }) {
    const out = [];
    blocks.forEach((b, i) => {
      if (b.t === 'p') {
        out.push(e('p', {
          key: i,
          className: 'close__text close__text--long art-cta__p'
        }, inlineMd(b.text)));
        return;
      }
      const item = {
        label: b.label,
        href: b.href
      };
      const action = e(b.t === 'button' ? Btn : TLink, {
        key: i,
        item
      });
      const last = out[out.length - 1];
      if (last && last.type === 'div') out[out.length - 1] = e('div', {
        key: last.key,
        className: 'close__actions'
      }, [].concat(last.props.children, action));else out.push(e('div', {
        key: 'a' + i,
        className: 'close__actions'
      }, [action]));
    });
    return out;
  }

  // Only an article that has figures carries their styles.
  const hasFigures = a => /"t":"fig"|"chart":/.test(JSON.stringify([a.intro, a.sections]));
  function ArticleSite({
    id
  }) {
    const a = (window.SITE_ARTICLE_PAGES || {})[id];
    if (!a) return null;
    return e(React.Fragment, null, e(window.ChromeStyles), e('style', {
      dangerouslySetInnerHTML: {
        __html: CSS + ARTICLE_CSS + (hasFigures(a) ? FIGURE_CSS : '')
      }
    }),
    // An article sits on the blog: the header marks Writing as its section.
    e(window.SiteHeader, {
      section: '/blog/'
    }), e('main', {
      id: 'main',
      tabIndex: -1,
      className: 'pg fam-article pg--' + id
    }, e(ArticlePage, {
      a
    })), e(window.SiteFooterX));
  }
  function renderArticlePage(id) {
    ReactDOM.createRoot(document.getElementById('root')).render(e(ArticleSite, {
      id
    }));
  }

  // ── The thinking behind my work (/undisguised/) ────────────────────────────
  // The approved design, set from the canonical copy in its order: hero with
  // the map emblem; the four movements as a strip of anchors; the roles we
  // learn; four familiar patterns (the site's rows); the map on forest — the
  // figure held in place while the
  // four movements are read beside it; on strength; the sage aphorism with
  // its widening lines; the epilogue; the close, which returns to the map.
  // The page is static: site-undisguised.js (no React) gives the map its
  // scroll-driven progress and the blocks marked data-reveal their entrance.
  // Without it the page is complete: every movement at full strength and the
  // figure at its first point. Patterns are where things show up; the four
  // movements are the map. The two are kept apart, as in the copy.
  //
  // The figure's legend ("You are here", "The way so far") and the narrow
  // screens' progress strip (I See … IV Connect) are the design's labels for
  // the figure, not copy: both are hidden from assistive technology, which
  // gets the figure's name and the four movements as headings.
  const MAP_R = 190;
  const MAP_C = 2 * Math.PI * MAP_R;
  const MAP_TICKS = mapTicks(300, 202, 208, 218, 5);
  // The four points on the ring, at its diagonals, from the top left.
  const MAP_POINTS = [[165.65, 165.65], [434.35, 165.65], [434.35, 434.35], [165.65, 434.35]];
  const MAP_SPOKES = [[157, 157, 128, 128], [443, 157, 472, 128], [443, 443, 472, 472], [157, 443, 128, 472]];
  // Where each movement's name is set in the figure's corners: x, y, anchor.
  const MAP_LABELS = [[40, 58, 'start'], [560, 58, 'end'], [560, 498, 'end'], [40, 498, 'start']];
  const MAP_SHORT = ['See', 'Choose', 'Act', 'Connect'];
  // The aphorism's lines: one straight, the others bowed either side of it.
  const FAN_BOWS = [-80, -35, 10, 55, null, 145, 190, 235, 280];
  function MapFigure({
    name,
    stages
  }) {
    return e('svg', {
      className: 'ud-map__svg',
      viewBox: '0 0 600 600',
      role: 'img',
      'aria-label': name + ': ' + stages.map(s => s.num + ' ' + s.name).join(', ')
    }, e('path', {
      className: 'ud-map__corners',
      d: 'M8 44V8H44M556 8H592V44M592 556V592H556M44 592H8V556'
    }), e('circle', {
      className: 'ud-map__inner',
      cx: 300,
      cy: 300,
      r: 118
    }), e('path', {
      className: 'ud-map__ticks',
      d: MAP_TICKS
    }), e('circle', {
      className: 'ud-map__ring',
      cx: 300,
      cy: 300,
      r: MAP_R
    }),
    // The way so far: empty until the reader reaches the map (offset set as
    // a style, so the build's settling of drawn lines leaves it alone).
    e('circle', {
      className: 'ud-map__arc',
      cx: 300,
      cy: 300,
      r: MAP_R,
      strokeDasharray: MAP_C.toFixed(1),
      transform: 'rotate(225 300 300)',
      style: {
        strokeDashoffset: MAP_C.toFixed(1)
      }
    }), MAP_SPOKES.map(([x1, y1, x2, y2], i) => e('line', {
      key: 's' + i,
      className: 'ud-map__spoke',
      x1,
      y1,
      x2,
      y2
    })), MAP_POINTS.map(([cx, cy], i) => e('circle', {
      key: 'n' + i,
      className: 'ud-map__node',
      cx,
      cy,
      r: 9,
      style: {
        fill: i === 0 ? 'var(--sage)' : 'var(--forest)'
      }
    })), stages.map((s, i) => {
      const [x, y, anchor] = MAP_LABELS[i];
      return e('g', {
        key: 'g' + i,
        className: 'ud-map__label',
        style: {
          opacity: i === 0 ? 1 : 0.38
        }
      }, e('text', {
        className: 'ud-map__t-num',
        x,
        y,
        textAnchor: anchor
      }, s.num), s.name.split(' ').map((w, j) => e('text', {
        key: j,
        className: 'ud-map__t-name',
        x,
        y: y + 32 + j * 29,
        textAnchor: anchor
      }, w)));
    }), e('g', {
      className: 'ud-map__center'
    }, e('text', {
      className: 'ud-map__t-big',
      x: 300,
      y: 318,
      textAnchor: 'middle'
    }, stages[0].num), e('text', {
      className: 'ud-map__t-cap',
      x: 300,
      y: 352,
      textAnchor: 'middle'
    }, stages[0].name.toUpperCase())), e('circle', {
      className: 'ud-map__dot',
      cx: MAP_POINTS[0][0],
      cy: MAP_POINTS[0][1],
      r: 8
    }));
  }

  // One movement of the map: its numbered label, the H3, the prose (a
  // paragraph set wholly in bold is its sage takeaway) and its question.
  function MapStage({
    s,
    i,
    ctx
  }) {
    const blocks = s.sub.blocks;
    return e('article', {
      className: 'ud-stage' + (i === 0 ? ' is-active' : ''),
      id: s.id,
      'aria-labelledby': s.id + '-h',
      'data-num': s.num,
      'data-name': s.name
    }, e('p', {
      className: 'eyebrow'
    }, s.sub.eyebrow), e('h3', {
      className: 'ud-stage__h',
      id: s.id + '-h'
    }, s.sub.h3), e('div', {
      className: 'ud-stage__body'
    }, blocks.filter(b => b.t !== 'question').map((b, j) => {
      if (b.t === 'list') return e('ul', {
        key: j,
        className: 'ud-stage__list'
      }, b.items.map(it => e('li', {
        key: it
      }, rich(it, ctx))));
      const take = b.t === 'p' && b.text.match(/^\*\*([^*]+)\*\*$/);
      return take ? e('p', {
        key: j,
        className: 'ud-take'
      }, take[1]) : e('p', {
        key: j,
        className: 'p'
      }, rich(b.text, ctx));
    })), blocks.filter(b => b.t === 'question').map((b, j) => e('p', {
      key: 'q' + j,
      className: 'ud-q'
    }, b.text)));
  }
  function UndisguisedPage({
    p
  }) {
    const ctx = {
      id: p.id
    };
    const h = p.hero;
    const [strip, roles, patterns, map, strength, choices, epilogue, close] = p.sections;
    const ps = blocks => blocks.filter(b => b.t === 'p');
    // A link to this page's own map is a plain in-page anchor here.
    const local = href => href.indexOf(p.url + '#') === 0 ? href.slice(p.url.length) : href;
    const ctasOf = blocks => [].concat.apply([], blocks.filter(b => b.t === 'ctas').map(b => b.items)).filter(it => it.href).map(it => Object.assign({}, it, {
      href: local(it.href)
    }));
    // An in-page action is the primary button, its arrow pointing the way.
    const action = (it, arrow) => it.href.charAt(0) === '#' ? e('a', {
      key: it.label,
      className: 'btn',
      href: it.href
    }, it.label, ' ', e('span', {
      'aria-hidden': 'true'
    }, arrow)) : e(TLink, {
      key: it.label,
      item: it
    });
    const stages = map.blocks.filter(b => b.t === 'sub').map(sub => {
      const [num, name] = sub.eyebrow.split(/\s+—\s+/);
      return {
        sub,
        num,
        name,
        id: slugOf(name)
      };
    });
    const out = [];

    // Hero: the homepage's composition, with the map emblem in the figure.
    out.push(e('section', {
      key: 'hero',
      className: 'home-hero ud-hero',
      'aria-labelledby': 'page-title'
    }, e('div', {
      className: 'home-hero__lines',
      'aria-hidden': 'true'
    }, e('span', {
      className: 'home-hero__axis'
    }), Array.from({
      length: 10
    }, (_, i) => e('span', {
      key: i,
      className: 'home-hero__field',
      style: {
        top: 22 + i * 7 + '%'
      }
    }))), e('div', {
      className: 'wrap home-hero__in'
    }, e('div', {
      className: 'home-hero__text'
    }, e('p', {
      className: 'eyebrow ud-in'
    }, h.eyebrow), e('h1', {
      className: 'ud-h1 ud-in' + (h.h1.length > 16 ? ' ud-h1--long' : ''),
      id: 'page-title'
    }, h.h1.replace(/\.$/, ''), /\.$/.test(h.h1) ? e('span', null, '.') : null), h.sub ? e('p', {
      className: 'sub ud-in'
    }, h.sub) : null, ps(h.blocks).map((b, i) => e('p', {
      key: i,
      className: 'lead ud-in'
    }, rich(b.text, ctx))), e('div', {
      className: 'actions ud-in'
    }, ctasOf(h.blocks).map(it => action(it, '↓')))), e('figure', {
      className: 'home-fig ud-fig'
    }, e('span', {
      className: 'home-fig__disc',
      'aria-hidden': 'true'
    }), e('span', {
      className: 'home-fig__cut',
      'aria-hidden': 'true'
    }), e('span', {
      className: 'home-fig__img'
    }, e(MapEmblem, {
      title: map.h2,
      labels: true
    }))))));

    // The four movements: a strip of anchors into the map.
    const moves = strip.blocks.find(b => b.t === 'pairs');
    out.push(e('nav', {
      key: 'strip',
      className: 'ud-strip',
      'aria-label': strip.h2
    }, e('div', {
      className: 'wrap ud-strip__in'
    }, e('ul', {
      className: 'ud-strip__list'
    }, moves.items.map(it => {
      const [num, name] = it.a.split(' · ');
      return e('li', {
        key: it.a
      }, e('a', {
        href: '#' + slugOf(name)
      }, e('span', {
        className: 'ud-strip__a'
      }, e('span', {
        className: 'ud-num'
      }, num), ' · ', name), ' ', e('span', {
        className: 'ud-strip__b'
      }, it.b)));
    })))));

    // The roles we learn: three ways of getting what we need, then what they
    // become — the lead line, the three roles, the closing line.
    const learned = roles.blocks.find(b => b.t === 'pairs');
    const after = roles.blocks.filter(b => b.t !== 'pairs');
    const lastP = after.map(b => b.t).lastIndexOf('p');
    out.push(e('section', {
      key: 'roles',
      className: 'sec',
      id: 'roles',
      'aria-labelledby': 'roles-h'
    }, e('div', {
      className: 'wrap'
    }, e('div', {
      className: 'read-l'
    }, e('h2', {
      className: 'h2 ud-h2--lead',
      id: 'roles-h',
      'data-reveal': ''
    }, roles.h2)), e('div', {
      className: 'ud-roles'
    }, learned.items.map(it => e('div', {
      key: it.a,
      className: 'col',
      'data-reveal': ''
    }, e('h3', {
      className: 'h3'
    }, it.a), e('p', {
      className: 'p'
    }, rich(it.b, ctx))))), e('div', {
      className: 'read-l ud-roles__after'
    }, after.map((b, i) => b.t === 'lines' ? e('ul', {
      key: i,
      className: 'ud-ones',
      'data-reveal': ''
    }, b.lines.map(l => e('li', {
      key: l
    }, l))) : e('p', {
      key: i,
      className: 'p ' + (i === lastP ? 'p--strong' : 'p--emph'),
      'data-reveal': ''
    }, rich(b.text, ctx)))))));

    // Four familiar patterns: where it shows up, as the site's numbered rows.
    const pats = patterns.blocks.find(b => b.t === 'pairs');
    out.push(e('section', {
      key: 'patterns',
      className: 'sec sec--step',
      id: 'patterns',
      'aria-labelledby': 'patterns-h'
    }, e('div', {
      className: 'wrap'
    }, patterns.eyebrow ? e('p', {
      className: 'eyebrow'
    }, patterns.eyebrow) : null, e('h2', {
      className: 'h2',
      id: 'patterns-h'
    }, patterns.h2), e('div', {
      className: 'rows'
    }, pats.items.map((it, i) => e('div', {
      key: it.a,
      className: 'row',
      'data-reveal': ''
    }, e('span', {
      className: 'row__num',
      'aria-hidden': 'true'
    }, String(i + 1).padStart(2, '0')), e('h3', {
      className: 'row__title'
    }, it.a), e('div', {
      className: 'row__body'
    }, e('p', {
      className: 'p'
    }, rich(it.b, ctx)))))), ps(patterns.blocks).map((b, i) => e('p', {
      key: i,
      className: 'p ud-note',
      'data-reveal': ''
    }, rich(b.text, ctx))))));

    // The map: the figure, held in place on wide screens while the
    // four movements are read beside it.
    const seq = ps(map.blocks)[0];
    out.push(e('section', {
      key: 'map',
      className: 'band ud-map on-dark',
      id: 'map',
      'aria-labelledby': 'map-h'
    }, e('div', {
      className: 'wrap ud-map__in'
    }, map.eyebrow ? e('p', {
      className: 'eyebrow'
    }, map.eyebrow) : null, e('h2', {
      className: 'ud-map__h',
      id: 'map-h'
    }, map.h2), seq ? e('p', {
      className: 'ud-map__seq'
    }, seq.text.split(/\s*→\s*/).map((t, i) => e(React.Fragment, {
      key: i
    }, i ? e('span', {
      'aria-hidden': 'true'
    }, '→') : null, i ? ' ' : null, e('span', null, t), ' '))) : null, e('div', {
      className: 'ud-map__grid'
    }, e('div', {
      className: 'ud-map__left'
    }, e('div', {
      className: 'ud-map__sticky'
    }, e(MapFigure, {
      name: map.h2,
      stages
    }), e('div', {
      className: 'ud-map__legend',
      'aria-hidden': 'true'
    }, e('span', null, e('span', {
      className: 'ud-map__key-dot'
    }), 'You are here'), e('span', null, e('span', {
      className: 'ud-map__key-line'
    }), 'The way so far')))), e('div', {
      className: 'ud-map__right'
    }, e('div', {
      className: 'ud-map__strip',
      'aria-hidden': 'true'
    }, stages.map((s, i) => e('span', {
      key: s.id,
      className: i === 0 ? 'is-active' : undefined
    }, s.num + ' ' + MAP_SHORT[i]))), stages.map((s, i) => e(MapStage, {
      key: s.id,
      s,
      i,
      ctx
    })))))));

    // On strength: what happens when you try to behave differently.
    const sps = ps(strength.blocks);
    const rows = strength.blocks.find(b => b.t === 'lines');
    out.push(e('section', {
      key: 'strength',
      className: 'sec sec--step',
      id: 'strength',
      'aria-labelledby': 'strength-h'
    }, e('div', {
      className: 'wrap'
    }, e('div', {
      className: 'read-l'
    }, e('h2', {
      className: 'h2',
      id: 'strength-h',
      'data-reveal': ''
    }, strength.h2), sps[0] ? e('p', {
      className: 'p p--emph',
      'data-reveal': ''
    }, rich(sps[0].text, ctx)) : null), rows ? e('ul', {
      className: 'ud-without'
    }, rows.lines.map(l => {
      const k = l.indexOf(' without ');
      return e('li', {
        key: l,
        'data-reveal': ''
      }, k < 0 ? l : [e('span', {
        key: 'a',
        className: 'ud-without__a'
      }, l.slice(0, k)), ' ', e('span', {
        key: 'w',
        className: 'ud-without__w'
      }, 'without'), ' ', e('span', {
        key: 'b',
        className: 'ud-without__b'
      }, l.slice(k + 9))]);
    })) : null, sps.slice(1).map((b, i) => e('p', {
      key: i,
      className: 'p ud-note',
      'data-reveal': ''
    }, rich(b.text, ctx))))));

    // The aphorism, on sage: the statement, the widening lines, the reply.
    const reply = ps(choices.blocks)[0];
    const cut = reply ? reply.text.lastIndexOf(' ') : -1;
    out.push(e('section', {
      key: 'choices',
      className: 'band ud-choices',
      'aria-labelledby': 'choices-h'
    }, e('div', {
      className: 'wrap ud-choices__in'
    }, e('h2', {
      className: 'ud-choices__a',
      id: 'choices-h',
      'data-reveal': ''
    }, choices.h2), e('svg', {
      className: 'ud-fan',
      viewBox: '0 0 1000 200',
      'aria-hidden': 'true',
      focusable: 'false'
    }, FAN_BOWS.map((q, i) => e('path', {
      key: i,
      pathLength: 1,
      className: q === null ? 'ud-fan__main' : undefined,
      d: q === null ? 'M40 100L960 100' : 'M40 100Q500 ' + q + ' 960 100'
    })), e('circle', {
      className: 'ud-fan__from',
      cx: 40,
      cy: 100,
      r: 9
    }), e('circle', {
      className: 'ud-fan__to',
      cx: 960,
      cy: 100,
      r: 6
    })), reply ? e('p', {
      className: 'ud-choices__b',
      'data-reveal': ''
    }, reply.text.slice(0, cut), ' ', e('span', null, reply.text.slice(cut + 1))) : null)));

    // Epilogue.
    const eps = ps(epilogue.blocks);
    out.push(e('section', {
      key: 'epilogue',
      className: 'sec sec--step',
      id: 'epilogue',
      'aria-labelledby': 'epilogue-h'
    }, e('div', {
      className: 'wrap'
    }, e('div', {
      className: 'read-l'
    }, e('h2', {
      className: 'h2',
      id: 'epilogue-h',
      'data-reveal': ''
    }, epilogue.h2), e('div', {
      className: 'flow'
    }, eps.map((b, i) => e('p', {
      key: i,
      className: 'p' + (i === eps.length - 1 ? ' p--strong' : ''),
      'data-reveal': ''
    }, rich(b.text, ctx))))))));

    // The close: back to the map, and the newsletter. No booking action here:
    // the page ends on its own terms (the header keeps the way to book).
    out.push(e('section', {
      key: 'close',
      className: 'band close on-dark ud-close',
      'aria-labelledby': 'close-h'
    }, e('div', {
      className: 'read close__in'
    }, e('svg', {
      className: 'ud-close__mark',
      viewBox: '0 0 48 48',
      'aria-hidden': 'true',
      focusable: 'false'
    }, e('circle', {
      cx: 24,
      cy: 24,
      r: 17,
      fill: 'none',
      stroke: 'var(--sage)',
      strokeWidth: 2
    }), e('circle', {
      cx: 12,
      cy: 12,
      r: 4.5,
      fill: 'var(--bone)',
      stroke: 'var(--forest)',
      strokeWidth: 2
    })), e('h2', {
      className: 'close__label',
      id: 'close-h'
    }, close.h2), ps(close.blocks).map((b, i) => e('p', {
      key: i,
      className: 'close__text'
    }, plain(b.text))), e('div', {
      className: 'close__actions'
    }, ctasOf(close.blocks).map(it => action(it, '↑'))))));
    return out;
  }

  // ── Router ─────────────────────────────────────────────────────────────────
  const PAGES = {
    home: HomePage,
    'work-with-me': WorkWithMePage,
    'therapy-vs-coaching': TherapyVsCoachingPage,
    reviews: ReviewsPage,
    'free-tools': ToolsPage,
    blog: WritingPage,
    contact: ContactPage,
    undisguised: UndisguisedPage
  };
  const FAMILY = {
    problem: 'fam-problem',
    audience: 'fam-audience',
    service: 'fam-service',
    resource: 'fam-resource'
  };
  function SitePage({
    id
  }) {
    const p = COPY[id];
    if (!p) return null;
    const Page = PAGES[id] || GenericPage;
    // The map's styles only where they are drawn: the emblem on the homepage
    // and /undisguised/, the read-first feature on the homepage, the page's
    // own on /undisguised/.
    const css = CSS + (id === 'home' || id === 'undisguised' ? UD_EMBLEM_CSS : '') + (id === 'home' ? UD_HOME_CSS : '') + (id === 'undisguised' ? UD_PAGE_CSS : '') + (p.sections.some(s => s.blocks.some(b => b.t === 'table')) ? TABLE_CSS : '');
    return e(React.Fragment, null, e(window.ChromeStyles), e('style', {
      dangerouslySetInnerHTML: {
        __html: css
      }
    }), e(window.SiteHeader), e('main', {
      id: 'main',
      tabIndex: -1,
      className: 'pg ' + (FAMILY[p.type] || 'fam-' + p.type) + ' pg--' + id
    }, e(Page, {
      p
    })), e(window.SiteFooterX));
  }
  function renderSitePage(id) {
    const root = document.getElementById('root');
    ReactDOM.createRoot(root).render(e(SitePage, {
      id
    }));
  }

  // ── Styles ─────────────────────────────────────────────────────────────────
  // Tokens (colours, fonts, --gutter, --sec) and the button, link, header,
  // footer and close styles live in site-chrome.jsx.
  const CSS = `
.pg{display:block;outline:none}
.pg img{filter:grayscale(1) contrast(1.12) brightness(.96) sepia(.14)}
.label{margin:0;font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--meta)}

/* Type */
.eyebrow{margin:0 0 18px;font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--green)}
.h1{margin:0;max-width:17ch;font-family:var(--font-display);font-weight:400;font-size:clamp(34px,calc(22px + 2.9vw),60px);line-height:1.0;letter-spacing:-.04em;color:var(--heading);text-wrap:balance}
.hero-read .h1{max-width:none}
.h1--home{max-width:none;font-size:clamp(34px,calc(18.5px + 2.9vw),60px)}
.h1--long{max-width:none;font-size:clamp(34px,calc(20px + 1.95vw),48px);line-height:1.04}
.sub{margin:22px 0 0;font-family:var(--font-heading);font-size:clamp(26px,calc(22px + .6vw),30px);font-weight:650;line-height:1.2;letter-spacing:-.02em;color:var(--green);text-wrap:balance}
.lead{margin:24px 0 0;max-width:32em;font-size:clamp(19px,calc(18.4px + .12vw),20px);line-height:1.55;color:var(--body);text-wrap:pretty}
.sub + .lead{margin-top:26px}
.lead + .lead{margin-top:16px}
.h2{margin:0 0 24px;font-family:var(--font-heading);font-size:clamp(30px,calc(26px + 1vw),40px);font-weight:800;line-height:1.08;letter-spacing:-.03em;color:var(--heading);text-wrap:balance}
.h3{margin:0 0 14px;font-family:var(--font-heading);font-size:clamp(22px,calc(20.5px + .3vw),24.5px);font-weight:700;line-height:1.2;letter-spacing:-.018em;color:var(--heading);text-wrap:balance}
.p{margin:0;font-size:clamp(17px,calc(16px + .14vw),18px);line-height:1.7;color:var(--body);text-wrap:pretty}
.p strong{font-weight:600;color:var(--heading)}
.p--emph{font-size:clamp(19px,calc(18.4px + .14vw),20.5px);font-weight:550;line-height:1.45;color:var(--heading)}
.p--strong{font-weight:600;color:var(--heading)}
.inl{color:var(--green);font-weight:600;border-bottom:1.5px solid currentColor}
.inl:hover{color:var(--green-pressed)}
.meta{margin:0;font-size:15px;line-height:1.5;color:var(--meta)}
/* The line under the primary action: 30 minutes · Confidential · … */
.cta-note{margin-top:14px}
.flow>.links+.meta,.flow>.actions+.meta{margin-top:12px}
.related{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:0 10px;font-size:15px;color:var(--meta)}

/* The quiet link to /undisguised/ (UdLink): under a section's links, one
   step below them — 15px, the lead-in muted, the name the underlined word. */
.ud-aside{margin:0;display:flex;flex-wrap:wrap;gap:0 24px}
.flow>.links+.ud-aside,.flow>.actions+.ud-aside{margin-top:0}
.ud-link{display:inline-flex;flex-wrap:wrap;align-items:center;column-gap:.42em;min-height:44px;font-size:15px;font-weight:500;line-height:1.4;color:var(--ink-2);transition:color 180ms}
.ud-link__name{font-weight:650;color:var(--green);border-bottom:1.5px solid currentColor;padding-bottom:1px;transition:color 180ms}
.ud-link__arrow{color:var(--green);transition:transform 180ms,color 180ms}
.ud-link:hover{color:var(--heading)}
.ud-link:hover .ud-link__name,.ud-link:hover .ud-link__arrow{color:var(--green-pressed)}
.ud-link:hover .ud-link__arrow{transform:translateX(3px)}
.on-dark .ud-link{color:var(--on-forest)}
.on-dark .ud-link__name,.on-dark .ud-link__arrow{color:var(--bone)}
.on-dark .ud-link:hover{color:var(--bone)}
.on-dark .ud-link:hover .ud-link__name,.on-dark .ud-link:hover .ud-link__arrow{color:var(--sage)}

/* Flow: paragraph → paragraph 18px, content → link 22px */
.flow>*{margin-top:0;margin-bottom:0}
.flow>*+*{margin-top:18px}
.flow>.links,.flow>.actions{margin-top:22px}
.flow>.facts+*{margin-top:32px}
.flow>.p--emph+*{margin-top:20px}
.actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px 28px;margin-top:32px}
.links{display:flex;flex-wrap:wrap;align-items:center;gap:4px 28px}
.subsec+.subsec{margin-top:40px}

/* Heroes */
.hero-split{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:48px clamp(40px,5vw,72px);align-items:center;padding-block:clamp(48px,5vw,72px) clamp(56px,6vw,88px)}
.hero-read{padding-top:clamp(56px,6vw,88px)}
.frame{position:relative;margin:12px;justify-self:end;width:min(calc(100% - 24px),420px)}
.frame::before{content:"";position:absolute;inset:-12px;border:1px solid rgba(4,120,87,.6);pointer-events:none}
.frame__img{aspect-ratio:4/5;overflow:hidden;background:var(--forest)}
.frame__img img{display:block;width:100%;height:100%;object-fit:cover}
@media (max-width:899px){.hero-split{grid-template-columns:minmax(0,1fr)}.frame{justify-self:start;width:min(calc(100% - 24px),320px)}}

/* Sections: 96px apart; reading sections on problem pages 88px */
.sec{padding-top:var(--sec)}
.fam-problem .sec+.sec{padding-top:clamp(64px,6.1vw,88px)}
.pg>:last-child:not(.band){padding-bottom:var(--sec)}
.band{margin-top:var(--sec)}
.band+.band{margin-top:0}
.pg>.band:first-child{margin-top:0}

/* Dark section: one reading column on the 760 axis */
.dark{background:var(--forest);color:var(--bone)}
.dark__in{padding-block:var(--sec)}
.dark .h2{color:var(--bone)}
.dark .p{color:var(--on-forest)}
.dark .p strong{color:var(--bone)}
.dark .p--emph{color:var(--sage)}
.dark .p--rule{padding-left:18px;border-left:2px solid var(--sage);font-weight:600;color:var(--bone)}
/* An inline link on forest is bone, like the secondary link there: green is
   only 3:1 on forest. */
.on-dark .inl{color:var(--bone)}
.on-dark .inl:hover{color:var(--sage)}

/* Photo split: 1:1, the photograph full-bleed */
.split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);container-type:inline-size}
.split--dark{background:var(--forest);color:var(--bone)}
.split--dark .h2{color:var(--bone)}
.split--dark .p{color:var(--on-forest)}
.split__fig{position:relative;margin:0;min-height:600px;overflow:hidden;background:var(--forest)}
.split__fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.split--dark .split__fig img{filter:grayscale(1) contrast(1.12) brightness(.9) sepia(.14)}
.split__body{min-width:0;display:flex;align-items:center;padding:var(--sec) calc((100vw - min(1240px, 100vw - 2 * var(--gutter))) / 2) var(--sec) clamp(48px,5.5vw,80px);padding-right:calc((100cqw - min(1240px, 100cqw - 2 * var(--gutter))) / 2)}
.split__text{max-width:560px}
@media (max-width:899px){.split{grid-template-columns:minmax(0,1fr)}.split__fig{min-height:280px}.split__body{padding:56px var(--gutter) 64px}}

/* FAQ rows */
.faq{border-top:1px solid var(--rule-2)}
.faq details{border-bottom:1px solid var(--rule-2)}
.faq summary{display:flex;justify-content:space-between;align-items:baseline;gap:24px;min-height:64px;padding:22px 0;cursor:pointer;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary h3{margin:0;font-family:var(--font-heading);font-size:clamp(19px,calc(18.5px + .1vw),20px);font-weight:650;line-height:1.35;color:var(--heading)}
.faq summary:hover h3{color:var(--green)}
.faq__sign{flex:0 0 auto;color:var(--green);font-size:24px;line-height:1;transition:transform 200ms cubic-bezier(.22,1,.36,1)}
.faq details[open] .faq__sign{transform:rotate(45deg)}
.faq__a{padding:0 0 24px}
.faq__a .p{font-size:clamp(17px,calc(16.4px + .1vw),17.5px);line-height:1.65}
/* The featured set (/faq/ "Questions you might not ask out loud."): the card
   of .tool--featured, reaching --feat-bleed past the reading axis, under
   its green rule; its green text is the pressed green, as before. */
.read.faq-feature{--feat-bleed:min(24px,calc(var(--gutter) - 8px));width:min(calc(var(--read-max) + 2 * var(--feat-bleed)),calc(100% - 2 * var(--gutter) + 2 * var(--feat-bleed)));padding:clamp(28px,4vw,44px) var(--feat-bleed) clamp(12px,2vw,20px);background:var(--paper);border-top:3px solid var(--green)}
.faq-feature .faq summary:hover h3,.faq-feature .faq__sign{color:var(--green-pressed)}

/* Continue with */
.continue{padding-top:clamp(56px,5vw,72px)}
.continue__label{margin:0 0 14px;color:var(--meta)}
.continue__list{border-bottom:1px solid rgba(23,25,25,.2)}
.continue__list a{display:flex;justify-content:space-between;align-items:center;gap:20px;min-height:56px;border-top:1px solid rgba(23,25,25,.2);font-size:17px;font-weight:600;color:var(--heading)}
.continue__list a span{color:var(--green)}
.continue__list a:hover{color:var(--green)}

/* Service rows */
.rows{border-bottom:1px solid var(--rule)}
.row{display:grid;grid-template-columns:56px minmax(0,5fr) minmax(0,7fr);gap:8px 32px;padding:32px 0;border-top:1px solid var(--rule);align-items:start}
.row__num{font-size:14px;font-weight:700;line-height:1.9;letter-spacing:.04em;color:var(--meta)}
.row__title{margin:0;font-family:var(--font-heading);font-size:clamp(22px,calc(20.5px + .4vw),26px);font-weight:700;line-height:1.2;letter-spacing:-.018em;color:var(--heading)}
.row__body{min-width:0}
.row__body .p{max-width:52ch;line-height:1.65}
.row__body .links{margin-top:12px}
@media (max-width:899px){.row{grid-template-columns:minmax(0,1fr)}}

/* Resource columns */
.cols3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px clamp(32px,4vw,56px)}
.col{min-width:0;padding-top:20px;border-top:1px solid rgba(23,25,25,.3)}
.col .h3{margin-bottom:12px}
.col .p{font-size:17px;line-height:1.62}
.col .links{margin-top:14px}
.col .flow>.links{margin-top:14px}
@media (max-width:899px){.cols3{grid-template-columns:minmax(0,1fr)}}
.sage{background:var(--sage-bg)}
.sage__in{padding-block:var(--sec)}
/* Green text on the sage ground is the pressed green: #047857 is 4.2:1 on
   sage, under the 4.5:1 text needs; the pressed green is 5.4:1. Rules and
   buttons keep the brand green. (The featured cards, notice and callout,
   once tinted, are white now and keep the pressed green.) */
.sage .tlink,.sage .inl,.sage .eyebrow{color:var(--green-pressed)}

/* Routes, triggers, facts, lists, quotes */
.routes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px clamp(40px,5.5vw,80px);align-items:start}
.route{min-width:0;padding-top:22px;border-top:1px solid rgba(23,25,25,.24)}
.route .p{max-width:56ch}
.route .links{margin-top:22px}
.recog2{list-style:none;margin:28px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:40px}
.recog2 li{padding:20px 0 24px;border-top:1px solid var(--rule);font-size:clamp(17px,calc(16px + .14vw),18px);line-height:1.6;color:var(--heading);text-wrap:pretty}
@media (max-width:759px){.routes,.recog2{grid-template-columns:minmax(0,1fr)}}
.facts{margin:0 0 14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-block:1px solid var(--rule-2)}
.facts div{padding:16px 16px 16px 0}
.facts dt{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--meta)}
.facts dd{margin:6px 0 0;font-size:17.5px;font-weight:600;color:var(--heading)}
@media (max-width:559px){.facts{grid-template-columns:minmax(0,1fr)}.facts div+div{border-top:1px solid var(--rule)}}
.list{list-style:none;margin:0;padding:0;border-bottom:1px solid var(--rule)}
.list li{padding:14px 0;border-top:1px solid var(--rule);font-size:clamp(17px,calc(16px + .14vw),18px);font-weight:500;line-height:1.5;color:var(--heading)}
.lines{list-style:none;margin:0;padding:0 0 0 18px;border-left:2px solid var(--green)}
.lines li{font-size:clamp(19px,calc(18.4px + .14vw),20.5px);font-weight:550;line-height:1.45;color:var(--heading)}
.lines li+li{margin-top:10px}
.quotes{border-top:1px solid var(--rule)}
.quote{margin:0;padding:28px 0;border-bottom:1px solid var(--rule)}
.quote blockquote{margin:0}
.quote blockquote p{margin:0;font-size:clamp(18px,calc(17px + .2vw),19.5px);line-height:1.6;color:var(--heading);text-wrap:pretty}
.quote figcaption{margin-top:14px;font-size:13px;font-weight:700;line-height:1.4;letter-spacing:.06em;text-transform:uppercase;color:var(--meta)}
.quotes>.flow{display:block}

/* Homepage */
.home-hero{position:relative;overflow:clip}
.home-hero__lines{position:absolute;inset:0;pointer-events:none}
.home-hero__axis{position:absolute;top:0;bottom:0;left:62%;width:1px;background:rgba(4,120,87,.4)}
.home-hero__field{position:absolute;left:42%;right:0;height:1px;background:linear-gradient(90deg,rgba(23,25,25,0),rgba(23,25,25,.08))}
.home-hero__in{position:relative;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:center;gap:48px clamp(40px,5vw,72px);padding-block:clamp(48px,5vw,72px) clamp(56px,6vw,88px)}
.home-hero__text{position:relative;z-index:2;min-width:0}
.home-hero .lead{max-width:560px}
.home-fig{position:relative;z-index:1;width:clamp(320px,32vw,460px);aspect-ratio:1;justify-self:end;margin:0}
.home-fig__disc,.home-fig__cut{position:absolute;inset:6% -4% -2% 8%;border-radius:50%}
.home-fig__disc{background:var(--green)}
.home-fig__cut{background:linear-gradient(90deg,rgba(255,255,255,0) 58%,rgba(255,255,255,.92) 58%)}
.home-fig__img{position:absolute;inset:0;overflow:hidden;border-radius:50%;background:var(--forest)}
/* The photo is the square of the portrait the circle shows (PHOTOS). Its
   files are already a natural black and white (scripts/images.js), so it
   takes none of the other photos' tone and contrast. */
.home-fig__img img{position:absolute;left:0;top:0;width:100%;height:100%;filter:none}
@media (max-width:899px){.home-hero__lines{display:none}.home-hero__in{grid-template-columns:minmax(0,1fr)}.home-fig{width:min(80%,320px);justify-self:center}}
.creds{border-block:1px solid rgba(23,25,25,.16)}
.creds ul{list-style:none;margin:0 auto;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.creds li{padding:22px 24px;border-left:1px solid rgba(23,25,25,.16)}
.creds li:first-child{padding-left:0;border-left:0}
.creds__a{display:block;font-size:16.5px;font-weight:650;line-height:1.3;color:var(--heading)}
.creds__b{display:block;margin-top:4px;font-size:14.5px;line-height:1.4;color:var(--ink-2)}
@media (max-width:759px){.creds ul{grid-template-columns:repeat(2,minmax(0,1fr))}.creds li{padding:18px 16px 18px 0;border-left:0}.creds li:nth-child(even){padding:18px 0 18px 16px;border-left:1px solid rgba(23,25,25,.16)}.creds li:nth-child(n+3){border-top:1px solid rgba(23,25,25,.16)}}
.home-brings>.p{max-width:36em}

/* Therapy vs Coaching */
.compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:48px clamp(40px,5.5vw,80px);align-items:start}
.compare__col{min-width:0;padding-top:22px;border-top:2px solid var(--heading)}
.compare__h{margin:0 0 18px;font-family:var(--font-heading);font-size:clamp(22px,calc(20.5px + .4vw),26px);font-weight:700;line-height:1.2;letter-spacing:-.018em;color:var(--heading);text-wrap:balance}
@media (max-width:899px){.compare{grid-template-columns:minmax(0,1fr)}}

/* Free Tools, Writing */
.tool .actions{margin-top:26px}
.tool__related{margin-top:18px}
/* The card reaches --feat-bleed past the reading axis on each side (24px on
   desktop, less than the gutter on small screens); its copy stays on the axis. */
.tool--featured{--feat-bleed:min(24px,calc(var(--gutter) - 8px));margin-inline:calc(-1 * var(--feat-bleed));padding:clamp(28px,4vw,44px) var(--feat-bleed);background:var(--paper);border-top:3px solid var(--green)}
.tool--featured .eyebrow{margin-bottom:14px}
.tool--featured .eyebrow,.tool--featured .tlink,.tool--featured .inl{color:var(--green-pressed)}
.tool--featured .meta{color:var(--ink-2)}

/* The Work & Life Check call to action (WorkLifeCheckCTA) */
.wlcta--feature{padding:clamp(28px,4vw,44px);background:var(--paper);border-top:3px solid var(--green)}
.wlcta--feature .eyebrow{margin-bottom:14px;color:var(--green-pressed)}
.wlcta__h{margin:0 0 16px;font-family:var(--font-heading);font-size:clamp(26px,calc(22px + 1vw),34px);font-weight:800;line-height:1.1;letter-spacing:-.03em;color:var(--heading);text-wrap:balance}
.wlcta--feature .actions{margin-top:26px}
.wlcta--inline{margin-top:clamp(40px,4.5vw,56px);padding:26px 0 30px;border-top:2px solid var(--green);border-bottom:1px solid var(--rule)}
.wlcta__lead{margin:0;max-width:32em;font-family:var(--font-heading);font-size:clamp(21px,calc(19.5px + .4vw),24px);font-weight:700;line-height:1.3;letter-spacing:-.015em;color:var(--heading);text-wrap:balance}
.wlcta--inline .p{margin-top:12px}
.wlcta--inline .btn{margin-top:22px}
.btn--ghost{background:transparent;color:var(--green);box-shadow:inset 0 0 0 1.5px var(--green)}
.btn--ghost:hover{background:var(--green);color:var(--bone)}
.wlcta--compact{margin-top:clamp(36px,4vw,48px);padding:18px 0 12px;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}
.wlcta__text{margin:0;max-width:36em;font-size:clamp(17px,calc(16px + .14vw),18px);font-weight:600;line-height:1.5;color:var(--heading);text-wrap:pretty}
.wlcta--compact .tlink{margin-top:2px}
.essays{border-bottom:1px solid var(--rule)}
.essay{padding:28px 0;border-top:1px solid var(--rule)}
.essay .h3{margin-bottom:10px}
.essay__meta{margin:0 0 10px;font-size:15px;line-height:1.5;color:var(--meta)}
.essay__meta .art-meta__cat{font-weight:700;color:var(--heading)}
.essay__link{color:var(--heading);text-decoration:underline;text-decoration-thickness:1.5px;text-decoration-color:transparent;text-underline-offset:.16em;transition:color 180ms,text-decoration-color 180ms}
.essay__link:hover{color:var(--green);text-decoration-color:currentColor}
.essay .flow>.links+.related{margin-top:4px}

/* Contact: a compact opening, then the form (3) beside the mentoring
   feedback (2) on the 1120 axis; the feedback wraps below the form when the
   two no longer fit (440px + 280px). */
.contact{padding-block:clamp(36px,4.5vw,56px) var(--sec)}
.contact__head{margin-bottom:clamp(32px,3.6vw,48px)}
.contact__h1{max-width:none;font-size:clamp(32px,calc(22px + 1.9vw),46px);line-height:1.04}
.contact__facts{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 14px;margin:18px 0 0;padding:0;list-style:none;font-family:var(--font-heading);font-size:clamp(19px,calc(17.6px + .3vw),22px);font-weight:650;line-height:1.3;letter-spacing:-.01em;color:var(--green)}
.contact__facts li{display:inline-flex;align-items:baseline;gap:14px}
.contact__facts span{color:var(--sage)}
.contact__lead{margin-top:20px;max-width:36em}
.contact__note{margin:12px 0 0;max-width:40em;font-size:16px;line-height:1.5;color:var(--meta);text-wrap:pretty}
.contact__grid{display:flex;flex-wrap:wrap;align-items:flex-start;gap:56px clamp(48px,6vw,80px)}
.contact__form{flex:3 1 440px;min-width:0;padding-top:28px;border-top:3px solid var(--green);scroll-margin-top:24px}
.contact__proof{flex:2 1 280px;min-width:0;padding-top:24px;border-top:1px solid rgba(23,25,25,.26)}
.contact__proof-h{line-height:1.4;text-wrap:balance}
.contact__rating{margin:8px 0 0;font-size:15px;line-height:1.5;color:var(--ink-2);font-variant-numeric:tabular-nums}
.contact__quotes{margin-top:20px}
.contact__quotes .quote{padding:22px 0 24px}
.contact__quotes .quote figcaption{margin-top:12px}
.contact__more{margin-top:10px}
/* Two fields side by side when each has 240px, else stacked. A pair shares
   its rows (label, input, error), so the inputs stay level when one label
   wraps or one field shows an error. */
.ct-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));column-gap:20px}
.ct-pair>.ct-field{display:grid;grid-row:span 3;grid-template-rows:subgrid;align-content:start}
.ct-pair .ct-label{align-self:end}
.ct-field{display:block;margin:0 0 20px;padding:0;border:0;min-width:0}
.ct-label{display:block;margin-bottom:8px;padding:0;font-size:14px;font-weight:700;line-height:1.45;color:var(--heading)}
.ct-label__hint{font-weight:500;color:var(--ink-2)}
.ct-input{display:block;width:100%;min-height:52px;padding:12px 14px;background:var(--paper);border:1px solid rgba(23,25,25,.3);border-radius:0;font:inherit;font-size:16px;line-height:1.4;color:var(--heading)}
.ct-input:focus{outline:3px solid var(--green);outline-offset:1px;border-color:var(--green)}
.ct-input[aria-invalid="true"]{border-color:#A3362A}
.ct-input::placeholder{color:var(--meta);opacity:1}
.ct-textarea{min-height:132px;padding:14px;line-height:1.55;resize:vertical}
.ct-select{position:relative;min-width:0}
.ct-select .ct-input{padding-right:44px;appearance:none;-webkit-appearance:none;cursor:pointer}
.ct-select__caret{position:absolute;top:50%;right:17px;display:flex;transform:translateY(-50%);pointer-events:none;color:var(--heading)}
.ct-help{margin:6px 0 0;font-size:14px;line-height:1.45;color:var(--meta)}
.sp-err{margin:6px 0 0;font-size:14px;font-weight:600;line-height:1.45;color:#A3362A}
.sp-formerr{margin:0 0 16px;padding:14px 16px;border-left:3px solid #A3362A;background:rgba(163,54,42,.06);font-size:16px;line-height:1.55;color:var(--heading)}
.sp-formerr a{color:var(--green);font-weight:600;border-bottom:1.5px solid currentColor;overflow-wrap:anywhere}
.sp-formerr p{margin:0}
.sp-formerr p+p{margin-top:6px}
.ct-submit{width:100%;min-height:56px}
.ct-submit[disabled]{opacity:.7;cursor:progress}
.ct-note{margin:14px 0 0;font-size:16px;line-height:1.5;color:var(--ink-2);text-wrap:pretty}
.ct-small{margin:6px 0 0;font-size:14px;line-height:1.55;color:var(--meta);text-wrap:pretty}
.ct-small a{padding:12px 0;font-weight:600;color:var(--green);text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px;white-space:nowrap}
.ct-small a:hover{color:var(--green-pressed)}
.sp-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.sp-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.sp-form__done{margin:0 0 14px;font-family:var(--font-heading);font-size:clamp(24px,calc(20px + .8vw),32px);font-weight:800;line-height:1.15;letter-spacing:-.03em;color:var(--heading);outline:none}
.ct-done .p{max-width:34em}

/* Composition axes: 760 reading (.read), 960 paired/practical (.mid), 1120 comparison (.wide), 1240 hero/photo/services (.wrap).
   Body measure inside the reading axis: 36em (≈ 72 characters); leads 32em (≈ 62). */
.mid{width:min(960px,calc(100% - 2 * var(--gutter)));margin-inline:auto}
.wide{width:min(1120px,calc(100% - 2 * var(--gutter)));margin-inline:auto}
.sec--step{padding-top:clamp(80px,8.4vw,120px)}
.read .p,.read-l .p,.col .p,.compare .p{max-width:36em}
.read .p--emph,.read-l .p--emph{max-width:32em}
/* A reading column that starts on its container's left edge (.wrap or .mid)
   instead of the page's centred reading axis; same width as .read. */
.read-l{max-width:var(--read-max)}
.quote blockquote p{max-width:34em}
.practical__rest{margin-top:40px}
.sec--pre-faq + .sec{padding-top:clamp(88px,6.7vw,96px)}
.cols2{grid-template-columns:repeat(2,minmax(0,1fr))}
@media (min-width:760px) and (max-width:1099px){
  .cols3:not(.cols2){grid-template-columns:minmax(0,1fr);row-gap:0}
  .cols3:not(.cols2) .col{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);column-gap:32px;align-content:start;padding-block:22px 30px}
  .cols3:not(.cols2) .col>*{grid-column:2}
  .cols3:not(.cols2) .col>.h3{grid-column:1;grid-row:1/span 3}
}
@media (max-width:759px){.cols2{grid-template-columns:minmax(0,1fr)}}

@media (max-width:599px){.btn{white-space:normal;text-align:center}}
`;

  // The articles' tables (ArticleTable), also drawn on a canonical page whose
  // copy has a table (/fees-and-practicalities/).
  const TABLE_CSS = `
.flow>.art-table,.flow>.art-table-scroll{margin-top:24px}
.flow>.art-table+*,.flow>.art-table-scroll+*{margin-top:24px}

/* Comparison table: the first column narrower than the two evidence columns */
.art-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:15.5px;line-height:1.55;color:var(--body)}
.art-table caption{caption-side:top;margin:0 0 14px;text-align:left;font-size:17px;font-weight:600;line-height:1.45;color:var(--heading)}
.art-table__key{width:24%}
.art-table thead th{padding:0 16px 12px 0;border-bottom:2px solid var(--heading);text-align:left;vertical-align:bottom;font-family:var(--font-heading);font-size:15px;font-weight:700;line-height:1.3;color:var(--heading)}
.art-table tbody th,.art-table td{padding:14px 18px 16px 0;border-bottom:1px solid var(--rule);text-align:left;vertical-align:top}
.art-table tbody th{font-weight:650;line-height:1.4;color:var(--heading)}
.art-table tr>:last-child{padding-right:0}
.art-table .art-num--right{text-align:right;font-variant-numeric:tabular-nums}
.art-table .art-num--center{text-align:center}
.art-table--fit .art-table__key{width:auto}
.art-table--fit .art-table__ev{width:9.5em}
/* Two amount columns (e.g. a budget under two offers): on narrow screens let
   the columns size to their figures so the row labels keep room to read. */
@media (max-width:640px){
  .art-table--fit:has(.art-table__ev + .art-table__ev){table-layout:auto}
  .art-table--fit:has(.art-table__ev + .art-table__ev) .art-table__ev{width:auto}
}
@media (max-width:640px){
  .art-table--stack,.art-table--stack tbody,.art-table--stack tr,.art-table--stack th,.art-table--stack td{display:block;width:auto}
  .art-table--stack caption{display:block}
  .art-table--stack colgroup{display:none}
  .art-table--stack thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .art-table--stack tbody tr{padding:16px 0 20px;border-top:2px solid var(--heading)}
  .art-table--stack tbody th,.art-table--stack td{padding:0;border:0}
  .art-table--stack tbody th{font-family:var(--font-heading);font-size:18px;font-weight:700}
  .art-table--stack td{margin-top:14px}
  .art-table--stack [data-label]::before{content:attr(data-label);content:attr(data-label) / "";display:block;margin-bottom:4px;font-family:var(--font-body);font-size:12px;font-weight:700;line-height:1.35;letter-spacing:.06em;text-transform:uppercase;color:var(--meta)}
  .art-table--scroll{min-width:34rem}
}
/* A table that scrolls in its own region on narrow screens (focusable, so a
   keyboard can scroll it). A soft shadow shows at an edge only while there is
   more table beyond it: bone covers scroll with the content and hide the
   shadows at either end. */
.art-table-scroll{overflow-x:auto;overscroll-behavior-x:contain;background:linear-gradient(to right,var(--paper) 40%,rgba(255,255,255,0)) left center/28px 100% no-repeat local,linear-gradient(to left,var(--paper) 40%,rgba(255,255,255,0)) right center/28px 100% no-repeat local,radial-gradient(farthest-side at 0 50%,rgba(23,25,25,.18),rgba(23,25,25,0)) left center/12px 100% no-repeat scroll,radial-gradient(farthest-side at 100% 50%,rgba(23,25,25,.18),rgba(23,25,25,0)) right center/12px 100% no-repeat scroll}
.art-table-scroll:focus-visible{outline:3px solid var(--green);outline-offset:4px}
`;

  // Articles only (ArticleSite adds it after CSS): the long-form reading
  // column on the 760 axis, body measure 36em.
  const ARTICLE_CSS = `
.art-head{padding-top:clamp(48px,5.5vw,80px)}
.art-crumbs ol{display:flex;flex-wrap:wrap;margin:0;padding:0;list-style:none}
.art-crumbs a{display:inline-flex;align-items:center;min-height:44px;margin-block:-12px;font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--green)}
.art-crumbs a:hover{color:var(--green-pressed);text-decoration:underline;text-underline-offset:4px}
.art-meta{margin:10px 0 0;font-size:15px;line-height:1.5;color:var(--meta)}
.art-meta__cat{font-weight:700;color:var(--heading)}
.art-h1{margin-top:20px}
.art-deck{max-width:34em}

/* Author strip: compact, one line of image and three of text */
.art-author{display:flex;align-items:center;gap:16px;margin-top:32px;padding-block:16px;border-block:1px solid var(--rule)}
.art-author__fig{position:relative;flex:0 0 auto;width:60px;height:60px;border-radius:50%;overflow:hidden;background:var(--forest)}
.art-author__fig img{position:absolute;left:50%;top:0;width:160%;max-width:none;height:auto;transform:translate(-48%,-9%)}
.art-author__text{min-width:0}
.art-author p{margin:0}
.art-author__name{font-size:16.5px;font-weight:650;line-height:1.35;color:var(--heading)}
.art-author__name a{border-bottom:1.5px solid rgba(4,120,87,.45);transition:color 180ms,border-color 180ms}
.art-author__name a:hover{color:var(--green);border-bottom-color:currentColor}
.art-author__line{margin-top:3px;font-size:14.5px;line-height:1.45;color:var(--ink-2)}
.art-author__line--bg{color:var(--meta)}
.art-author__reg{text-decoration:underline;text-decoration-thickness:1px;text-decoration-color:var(--rule-2);text-underline-offset:3px}
.art-author__reg:hover{color:var(--green);text-decoration-color:currentColor}
@media (max-width:559px){.art-author{align-items:flex-start}}

/* On this page: in the flow, numbered like the site's rows */
.art-toc{margin-top:40px}
.art-toc__label{margin:0 0 12px;font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--meta)}
.art-toc__list{margin:0;padding:0;list-style:none;border-top:1px solid var(--rule-2);counter-reset:toc}
.art-toc__list li{counter-increment:toc;border-bottom:1px solid var(--rule)}
.art-toc__list a{display:flex;align-items:baseline;gap:14px;min-height:44px;padding:10px 0;font-size:16.5px;font-weight:550;line-height:1.4;color:var(--heading);transition:color 180ms}
.art-toc__list a::before{content:counter(toc,decimal-leading-zero);content:counter(toc,decimal-leading-zero) / "";flex:0 0 26px;font-size:13px;font-weight:700;letter-spacing:.04em;color:var(--green);font-variant-numeric:tabular-nums}
.art-toc__list a:hover{color:var(--green)}

/* Body. The site header is not sticky: a target heading only needs air. */
.art-body{padding-top:clamp(48px,5vw,64px)}
.art h2[id],.art-cta h2[id],.art-refs li[id]{scroll-margin-top:24px}
.art-cite{white-space:nowrap;font-variant-numeric:tabular-nums}
.art-sec{padding-top:clamp(56px,6vw,80px)}
.art-sec--notice{margin-top:clamp(56px,6vw,80px);padding:28px clamp(20px,3vw,32px) 30px;background:var(--paper);border-left:3px solid var(--heading)}
.art .h2{margin-bottom:22px;font-size:clamp(28px,calc(24px + 1vw),36px)}
.art .p{font-size:clamp(17px,calc(16px + .2vw),18.5px);line-height:1.72}
.art .p strong{font-weight:650}
.flow>.art-sub{margin-top:clamp(36px,4vw,48px)}
.art-a{color:var(--green);text-decoration:underline;text-decoration-thickness:1px;text-decoration-color:rgba(4,120,87,.55);text-underline-offset:.2em;transition:color 180ms,text-decoration-color 180ms}
.art-a:hover{color:var(--green-pressed);text-decoration-color:currentColor;text-decoration-thickness:2px}
/* On the notice and callout, the pressed green (see .sage). */
.art-sec--notice .art-a,.art-callout .art-a{color:var(--green-pressed)}
.art-sec--notice .art-a:hover,.art-callout .art-a:hover{color:var(--heading)}
.art-list{margin:0;padding-left:1.25em}
.art-list li{padding-left:.35em;font-size:clamp(17px,calc(16px + .2vw),18.5px);line-height:1.68;color:var(--body);text-wrap:pretty}
.art-list li+li{margin-top:12px}
.art-list li::marker{color:var(--green)}
.art-list strong{font-weight:650;color:var(--heading)}
.art-list--ol{padding-left:1.4em}
.art-list--ol li::marker{font-weight:700;font-variant-numeric:tabular-nums}
/* An essay's pull quote and section break */
.art-quote{margin:0;padding:4px 0 4px 22px;border-left:2px solid var(--green)}
.art .art-quote .p{font-family:var(--font-heading);font-size:clamp(20px,calc(18.5px + .4vw),23px);font-weight:600;line-height:1.45;letter-spacing:-.01em;color:var(--heading)}
.art-hr{width:64px;height:0;margin-inline:0;border:0;border-top:2px solid var(--rule-2)}
.flow>.art-quote,.flow>.art-hr{margin-top:32px}
.flow>.art-quote+*,.flow>.art-hr+*{margin-top:32px}
.flow>.art-list,.flow>.art-callout{margin-top:24px}
.flow>.art-list+*,.flow>.art-callout+*{margin-top:24px}

${TABLE_CSS}
/* The one safety callout: restrained, the paragraph and its links intact */
.art-callout{padding:20px 22px;background:var(--paper);border-left:3px solid var(--heading)}

/* Questions, answered in full: no accordion */
.art-sec--faq .flow>.art-sub{margin-top:0;padding:24px 0 26px;border-top:1px solid var(--rule)}
.art-sec--faq .flow>.art-sub:last-child{border-bottom:1px solid var(--rule)}
.art-sec--faq .h3{margin-bottom:10px;font-size:clamp(19px,calc(18px + .25vw),21px)}

/* References: the editorial list, smaller, hanging numbers */
.art-refs{margin:0;padding-left:1.7em;font-size:15.5px;line-height:1.6;color:var(--ink-2)}
.art-refs li{padding-left:.4em;overflow-wrap:break-word}
.art-refs li+li{margin-top:10px}
.art-refs li::marker{font-weight:600;color:var(--meta);font-variant-numeric:tabular-nums}

/* The close: the site's dark band, the article's CTA in it */
.art-cta .art-cta__h{margin:0 auto}
.art-cta .art-cta__p{margin:18px auto 0}
.art-cta .art-a{color:var(--bone);text-decoration-color:rgba(243,240,232,.55)}
.art-cta .art-a:hover{color:var(--sage)}
.art-cta .close__actions+.art-cta__p{margin-top:36px}
`;

  // Figures: only on an article that has them (hasFigures). Green is men (or
  // the group a chart is about), ochre women; both were checked together for
  // colour-blind separation and contrast on white. Every mark sits beside its
  // name and number, so nothing depends on telling the colours apart.
  const FIGURE_CSS = `
.pg{--fig-a:#047857;--fig-b:#C8791F;--fig-rest:#CFC8B4;--fig-track:#EFEBE1;--fig-ground:#F6F3EB}
.flow>.fig,.flow>.art-voices{margin-top:36px}
.flow>.fig+*,.flow>.art-voices+*{margin-top:36px}
.fig{margin-inline:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.fig__cap{max-width:38em;margin-top:18px;font-size:15.5px;line-height:1.5;color:var(--ink-2);text-wrap:pretty}
.fig-sw{display:inline-block;flex:none;width:11px;height:11px;margin-right:7px;border-radius:50%;background:var(--fig-a)}
.fig-sw--1{background:var(--fig-b)}
.fig-sw--rest{background:var(--fig-rest)}

/* Key findings as statements */
.art-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 clamp(28px,4vw,48px);margin:0;padding:0;list-style:none;border-top:3px solid var(--green)}
.art-stats li{padding:26px 0 28px;border-bottom:1px solid var(--rule);font-size:17px;line-height:1.55;color:var(--body);text-wrap:pretty}
.flow>.art-stats+*{margin-top:30px}
.art-stats strong{display:block;margin-bottom:10px;font-family:var(--font-heading);font-size:clamp(46px,calc(36px + 2.6vw),68px);font-weight:800;line-height:.98;letter-spacing:-.045em;color:var(--green)}
@media (max-width:619px){.art-stats{grid-template-columns:minmax(0,1fr)}}

/* A chart is its own table: marks under each row's label, numbers beside */
.fig--pairs,.fig--dots,.fig--bars,.fig--donut{padding-top:22px;border-top:3px solid var(--heading)}
.fig .art-table.fig-table{table-layout:auto}
.fig .fig-table col.art-table__ev{width:auto}
.fig-table caption{margin-bottom:18px;font-family:var(--font-heading);font-size:clamp(20px,calc(18.6px + .35vw),23px);font-weight:750;line-height:1.25;letter-spacing:-.015em}
.fig-table thead th{padding-bottom:10px;border-bottom:1px solid var(--rule-2);font-family:var(--font-body);font-size:15px;font-weight:650;line-height:1.35;color:var(--ink-2)}
.fig-table thead th+th,.fig-table td{width:5.6em;padding-left:14px;text-align:right}
.fig-table thead th .fig-sw{display:block;margin:0 0 6px auto}
.fig-table tbody th{width:auto;padding:15px 0 17px;font-size:16px;font-weight:550;line-height:1.4}
.fig-table tbody td{padding-block:15px 17px;font-size:17px;font-weight:650;line-height:1.35;color:var(--heading);font-variant-numeric:tabular-nums;white-space:nowrap}
.fig--bars tbody td:nth-child(2){font-size:15px;font-weight:450;line-height:1.5;color:var(--meta)}
.fig-table tbody tr{transition:background-color 160ms}
@media (hover:hover){.fig-table tbody tr:hover{background:var(--fig-ground)}}
.fig-bars{display:grid;gap:3px;margin-top:10px}
.fig-track{position:relative;display:block;height:12px;background:var(--fig-track);border-radius:0 3px 3px 0}
.fig--bars .fig-track{height:14px}
.fig-bar{display:block;height:100%;background:var(--fig-a);border-radius:0 4px 4px 0;transform-origin:0 50%}
.fig-bar--1{background:var(--fig-b)}

/* Two groups on one line: how far apart they are */
.fig-track--dots{height:4px;margin:18px 8px 6px;border-radius:2px}
.fig-span{position:absolute;top:0;height:100%;background:#A9ADA4}
.fig-dot{position:absolute;top:50%;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;border-radius:50%;background:var(--fig-a);box-shadow:0 0 0 2px #fff}
.fig-dot--1{width:16px;height:16px;margin:-8px 0 0 -8px;background:#fff;border:3.5px solid var(--ink-2)}
.fig--dots .fig-sw--1{background:#fff;border:3px solid var(--ink-2)}

/* Narrow screens: the marks take the row's full width, under its numbers */
@media (max-width:679px){
  .fig--pairs tbody tr,.fig--bars tbody tr,.fig--dots tbody tr{position:relative}
  .fig--pairs tbody th,.fig--pairs tbody td{padding-bottom:58px}
  .fig--bars tbody th,.fig--bars tbody td{padding-bottom:44px}
  .fig--dots tbody th,.fig--dots tbody td{padding-bottom:42px}
  .fig-table .fig-bars{position:absolute;left:0;right:0;bottom:18px;margin:0}
  .fig-table .fig-track--dots{position:absolute;left:0;right:0;bottom:22px;margin:0 8px}
  .fig-table thead th+th,.fig-table td{width:4.2em;padding-left:10px}
}

/* One whole: the donut, its table as the key */
.fig--donut{display:grid;grid-template-columns:minmax(0,250px) minmax(0,1fr);gap:0 clamp(28px,4vw,48px);align-items:center}
.fig-donut{display:block;width:100%;max-width:250px;margin-inline:auto}
.fig-slice{fill:none;stroke:var(--fig-a);stroke-width:42;transition:opacity 160ms}
.fig-slice--1{stroke:#4C8F74;background:#4C8F74}.fig-slice--2{stroke:#93B8A6;background:#93B8A6}.fig-slice--3{stroke:#C9BFA6;background:#C9BFA6}.fig-slice--4{stroke:#8A8D84;background:#8A8D84}
.fig-donut__n{font-family:var(--font-heading);font-size:38px;font-weight:800;letter-spacing:-.04em;fill:var(--heading)}
.fig-donut__u{font-family:var(--font-body);font-size:14px;font-weight:600;fill:var(--meta)}
.fig--donut tbody th{padding-block:12px;font-size:16px}
.fig--donut tbody td{padding-block:12px}
.fig--donut thead th+th,.fig--donut td{width:4.6em}
.fig--donut tbody td:nth-child(2){font-weight:450;color:var(--meta)}
.fig--donut tbody th{position:relative;padding-left:24px}
.fig--donut tbody .fig-sw{position:absolute;left:0;top:17px;width:13px;height:13px;margin:0;border-radius:3px}
.fig-sw.fig-slice--0{background:var(--fig-a)}
@media (hover:hover){.fig--donut:has(tbody tr:hover) .fig-slice[cx]{opacity:.22}
.fig--donut:has(tbody tr:nth-child(1):hover) .fig-slice--0[cx],.fig--donut:has(tbody tr:nth-child(2):hover) .fig-slice--1[cx],.fig--donut:has(tbody tr:nth-child(3):hover) .fig-slice--2[cx],.fig--donut:has(tbody tr:nth-child(4):hover) .fig-slice--3[cx],.fig--donut:has(tbody tr:nth-child(5):hover) .fig-slice--4[cx]{opacity:1}}
@media (max-width:679px){.fig--donut{grid-template-columns:minmax(0,1fr);gap:8px}.fig-donut{max-width:220px;margin-block:0 14px}}

/* 26 in 100 */
.fig--waffle,.fig--overlap,.fig--sources{padding:clamp(22px,3vw,30px) clamp(18px,3vw,30px);background:var(--fig-ground)}
.fig-waffle{display:block;width:100%;height:auto;overflow:visible}
.fig-waffle circle{fill:var(--fig-rest)}
.fig-waffle .is-on{fill:var(--fig-a)}
.fig-keys{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:18px;font-size:15px;font-weight:600;color:var(--ink-2)}
.fig-key{display:inline-flex;align-items:center}

/* The least two answers can overlap: 92 men, one tick each */
.fig-ov__row{position:relative;margin-bottom:14px}
.fig-ov__label{display:block;margin-bottom:6px;font-size:15px;line-height:1.35;color:var(--ink-2)}
.fig-ov__label b{font-size:18px;font-weight:750;color:var(--heading)}
.fig-ov__bar{position:relative;display:block;height:26px;background:var(--fig-a);border-radius:3px}
.fig-ov__bar--1{background:#4C8F74}
.fig-ov__both{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:0 10px;margin-top:4px;padding-top:12px;border:solid var(--heading);border-width:2px 0 0;position:relative;text-align:center;font-size:15px;line-height:1.35;color:var(--ink-2)}
.fig-ov__both::before,.fig-ov__both::after{content:"";position:absolute;top:-10px;width:2px;height:10px;background:var(--heading)}
.fig-ov__both::before{left:0}.fig-ov__both::after{right:0}
.fig-ov__both b{font-family:var(--font-heading);font-size:clamp(40px,7vw,56px);font-weight:800;line-height:1;letter-spacing:-.045em;color:var(--green)}

/* What the page is built on */
.fig-src__g{display:grid;grid-template-columns:2.1em minmax(0,1fr) auto;gap:0 14px;align-items:center;padding:11px 0;border-top:1px solid var(--rule)}
.fig-src__g:first-child{border-top:0;padding-top:0}
.fig-src__n{font-family:var(--font-heading);font-size:30px;font-weight:800;line-height:1;letter-spacing:-.04em;color:var(--green);text-align:right}
.fig-src__l{font-size:16px;font-weight:600;line-height:1.35;color:var(--heading)}
.fig-src__sq{display:grid;grid-template-columns:repeat(12,14px);gap:4px}
.fig-src__sq i{height:14px;background:var(--fig-a);border-radius:2px}
@media (max-width:619px){.fig-src__g{grid-template-columns:2.1em minmax(0,1fr)}.fig-src__sq{grid-column:2;margin-top:7px;grid-template-columns:repeat(12,minmax(0,14px));gap:3px}}

/* One number worth stopping for */
.fig--statement{padding:clamp(26px,4vw,40px) clamp(22px,4vw,40px);background:var(--forest)}
.fig--statement .fig__cap{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 clamp(20px,4vw,36px);align-items:center;max-width:none;margin:0;font-family:var(--font-heading);font-size:clamp(20px,calc(17.5px + .7vw),25px);font-weight:600;line-height:1.35;letter-spacing:-.012em;color:var(--bone)}
.fig--statement strong{grid-row:1/span 9;font-size:clamp(68px,13vw,118px);font-weight:800;line-height:.9;letter-spacing:-.055em;color:var(--sage)}
@media (max-width:519px){.fig--statement .fig__cap{grid-template-columns:minmax(0,1fr);gap:14px}.fig--statement strong{grid-row:auto}}

/* The article's key question */
.flow>.art-key{margin-block:34px;padding:clamp(28px,4vw,42px) clamp(22px,4vw,42px);background:var(--forest)}
.art .p.art-key{max-width:none}
.art-key strong{font-family:var(--font-heading);font-size:clamp(23px,calc(19px + 1.15vw),33px);font-weight:700;line-height:1.28;letter-spacing:-.02em;color:var(--bone)}

/* Quotations: a person in a study, or a fictional one */
.art-voices{display:grid;gap:16px}
.art-voices--pair{grid-template-columns:repeat(2,minmax(0,1fr))}
@media (max-width:679px){.art-voices--pair{grid-template-columns:minmax(0,1fr)}}
.art-voice{display:flex;margin:0;padding:22px 24px 20px}
.art-voice--study{border-left:3px solid var(--green);background:var(--fig-ground)}
.art-voice--invented{border:1.5px dashed #A3A79C;border-radius:3px}
.art .art-voice .p{display:flex;flex-direction:column;justify-content:space-between;gap:16px;max-width:none;width:100%}
.art-voice__q{font-family:var(--font-heading);font-size:clamp(19px,calc(17.8px + .3vw),21.5px);font-weight:600;line-height:1.42;letter-spacing:-.01em;color:var(--heading);text-wrap:pretty}
.art-voice__by{display:block;font-size:15px;line-height:1.4;color:var(--ink-2)}

/* The author's pull quote */
.art-pull{margin:0}
.flow>.art-pull{margin-top:clamp(52px,6vw,76px)}
.flow>.art-pull+*{margin-top:clamp(52px,6vw,76px)}
.art-pull::before{content:"";display:block;width:64px;margin-bottom:26px;border-top:3px solid var(--green)}
.art .art-pull .p{max-width:none}
.art-pull__q{display:block;font-family:var(--font-heading);font-size:clamp(26px,calc(20px + 1.6vw),39px);font-weight:700;line-height:1.24;letter-spacing:-.022em;color:var(--heading);text-wrap:pretty}
.art-pull__by{display:block;margin-top:20px;font-size:15px;line-height:1.45;color:var(--ink-2)}

/* The key findings, when their number is odd: the first takes the full width. */
.art-stats li:first-child:nth-last-child(odd){grid-column:1/-1}

/* A subsection someone has linked to */
.art h3[id]{scroll-margin-top:28px}

/* The contents, kept in reach (site-research.js) */
.art-rail,.art-bar{display:none}
@media (min-width:1280px){
  .art-rail{display:block;position:fixed;z-index:20;top:clamp(20px,7vh,72px);max-height:calc(100vh - 40px);overflow-y:auto;scrollbar-width:none;left:max(20px,calc(50% - 640px));width:208px;opacity:0;visibility:hidden;transition:opacity 200ms,visibility 200ms}
  .art-rail.is-on{opacity:1;visibility:visible}
  .art-rail p{margin:0 0 10px;font-size:13px;font-weight:700;line-height:1.3;color:var(--meta)}
  .art-rail ol{margin:0;padding:0;list-style:none;border-left:1px solid var(--rule-2)}
  .art-rail a{display:block;margin-left:-1px;padding:6px 0 6px 14px;border-left:2px solid transparent;font-size:14px;line-height:1.35;color:var(--meta);transition:color 160ms}
  .art-rail a:hover{color:var(--green)}
  .art-rail a[aria-current]{border-left-color:var(--green);font-weight:650;color:var(--heading)}
}
@media (max-width:1279px){
  .art-bar{display:flex;align-items:center;gap:14px;position:fixed;z-index:40;top:0;left:0;right:0;height:46px;padding-inline:var(--gutter);background:#fff;border-bottom:1px solid var(--rule);transform:translateY(-101%);visibility:hidden;transition:transform 200ms,visibility 200ms}
  .art-bar.is-on{transform:none;visibility:visible}
  .art-bar span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:15px;font-weight:600;color:var(--heading)}
  .art-bar a{flex:none;display:flex;align-items:center;min-height:44px;font-size:15px;font-weight:650;color:var(--green)}
  .art h2[id],.art h3[id],.art-refs li[id]{scroll-margin-top:62px}
}

/* Marks draw themselves when they arrive; complete without the script */
.fig.is-armed .fig-bar{transform:scaleX(0)}
.fig .fig-bar{transition:transform 700ms cubic-bezier(.22,1,.36,1)}
@media print{.art-rail,.art-bar{display:none!important}.fig,.art-voice{break-inside:avoid}}
`;

  // The map emblem (MapEmblem): the hero figure on /undisguised/. Strokes
  // keep their width at any size.
  const UD_EMBLEM_CSS = `
.ud-emblem{display:block;width:100%;height:100%;overflow:visible}
.ud-emblem *{vector-effect:non-scaling-stroke}
.ud-emblem__ticks{fill:none;stroke:var(--bone);stroke-opacity:.3;stroke-width:1}
.ud-emblem__ring{fill:none;stroke:var(--bone);stroke-opacity:.4;stroke-width:1}
.ud-emblem__inner{fill:none;stroke:var(--bone);stroke-opacity:.14;stroke-width:1;stroke-dasharray:2 4}
/* The arc scales with the figure (its draw-in is measured along the path):
   about 2.5px wide on the hero of /undisguised/. */
.ud-emblem .ud-emblem__arc{vector-effect:none;fill:none;stroke:var(--sage);stroke-width:1.2;stroke-linecap:round;stroke-dasharray:1}
.ud-hero .ud-emblem__arc{stroke-width:.55}
.ud-emblem__node{fill:var(--bone)}
.ud-emblem__node--now{fill:var(--sage)}
.ud-emblem__node--next{fill:var(--forest);stroke:var(--bone);stroke-opacity:.7;stroke-width:1}
.ud-emblem__here{fill:none;stroke:var(--sage);stroke-width:1}
.ud-emblem__label{font-family:var(--font-body);font-weight:700;font-size:3.6px;letter-spacing:.08em;fill:var(--sage)}
`;

  // Homepage only: the feature that closes "If you want to read first".
  const UD_HOME_CSS = `
/* Read first: the thinking behind my work under one heavier rule, as the
   section's own close:
   label, sentence and link; then the four movements as stations on a line
   (the first filled: where the map begins), each a link to its part. */
.ud-feature{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);align-items:end;gap:30px clamp(40px,5vw,72px);margin-top:clamp(48px,5vw,72px);padding-top:28px;border-top:2px solid var(--heading)}
.ud-feature__label{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-family:var(--font-body);font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--green-pressed)}
.ud-feature__stmt{margin:0;max-width:24em;font-family:var(--font-heading);font-size:clamp(21px,calc(19px + .5vw),25px);font-weight:650;line-height:1.25;letter-spacing:-.015em;color:var(--heading);text-wrap:balance}
.ud-feature .links{margin-top:12px}
.ud-preview{list-style:none;margin:0 0 6px;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.ud-preview a{position:relative;display:block;min-height:44px;padding:22px 14px 6px 0;border-top:1.5px solid rgba(20,32,28,.34);font-size:15.5px;font-weight:650;line-height:1.3;color:var(--heading);transition:color 180ms,border-color 180ms}
.ud-preview__node{position:absolute;left:0;top:-7px;width:12px;height:12px;border-radius:50%;background:var(--sage-bg);box-shadow:inset 0 0 0 1.5px var(--heading);transition:background 180ms,box-shadow 180ms}
.ud-preview li:first-child .ud-preview__node{background:var(--heading)}
.ud-preview .ud-num{color:var(--green-pressed)}
.ud-preview a:hover{color:var(--green-pressed);border-top-color:var(--green-pressed)}
.ud-preview a:hover .ud-preview__node{background:var(--green-pressed);box-shadow:inset 0 0 0 1.5px var(--green-pressed)}
.ud-preview a:focus-visible{outline-offset:-2px}
@media (max-width:1099px){.ud-feature{grid-template-columns:minmax(0,1fr);align-items:start}}
@media (max-width:599px){.ud-preview{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:24px}}
`;

  // /undisguised/ only: the thinking behind my work. Values from the
  // approved design.
  const UD_PAGE_CSS = `
/* Hero: the homepage's composition (.home-hero, .home-fig) */
.ud-h1{margin:0;font-family:var(--font-display);font-weight:400;font-size:clamp(44px,calc(20px + 6.2vw),108px);line-height:.96;letter-spacing:-.045em;color:var(--heading)}
.ud-h1 span{color:var(--green)}
.ud-h1--long{font-size:clamp(40px,calc(16px + 4.4vw),84px);line-height:.98;letter-spacing:-.04em;text-wrap:balance}
.ud-hero .sub{max-width:22em}
.ud-hero .lead{max-width:32em}
.ud-hero .home-fig__img .ud-emblem{position:absolute;inset:0}
@media (prefers-reduced-motion:no-preference){
  .ud-in{animation:ud-rise .9s cubic-bezier(.22,1,.36,1) backwards}
  .ud-h1.ud-in{animation-name:ud-lift}
  .home-hero__text>.ud-in:nth-child(1){animation-delay:.06s}
  .home-hero__text>.ud-in:nth-child(2){animation-delay:.17s}
  .home-hero__text>.ud-in:nth-child(3){animation-delay:.28s}
  .home-hero__text>.ud-in:nth-child(4){animation-delay:.39s}
  .home-hero__text>.ud-in:nth-child(5){animation-delay:.5s}
  .ud-hero .ud-emblem__arc{animation:ud-arc 1.8s cubic-bezier(.65,0,.35,1) .45s backwards}
  .ud-hero .ud-emblem__here{transform-box:fill-box;transform-origin:center;animation:ud-pop .6s cubic-bezier(.22,1,.36,1) 2.15s backwards}
}
@keyframes ud-rise{from{opacity:0;transform:translateY(18px)}}
@keyframes ud-lift{from{transform:translateY(18px)}}
@keyframes ud-arc{from{stroke-dashoffset:1}}
@keyframes ud-pop{from{opacity:0;transform:scale(.4)}}

/* The four movements: a ruled strip of anchors */
.ud-strip{border-block:1px solid rgba(23,25,25,.16)}
.ud-strip__in{overflow:hidden}
.ud-strip__list{list-style:none;margin:-1px 0 0 -1px;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.ud-strip__list a{display:block;height:100%;padding:22px 24px;border-left:1px solid rgba(23,25,25,.16);border-top:1px solid rgba(23,25,25,.16);transition:background 180ms}
.ud-strip__list a:hover{background:rgba(4,120,87,.05)}
.ud-strip__list a:focus-visible{outline-offset:-3px}
.ud-strip__a{display:block;font-size:16.5px;font-weight:650;line-height:1.3;color:var(--heading)}
.ud-strip__b{display:block;margin-top:4px;font-size:14.5px;line-height:1.4;color:var(--ink-2)}
.ud-num{color:var(--green)}
@media (max-width:899px){.ud-strip__list{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:479px){.ud-strip__list a{padding:18px 16px}.ud-strip__a{font-size:15.5px}.ud-strip__b{font-size:14px}}

/* The roles we learn */
.ud-h2--lead{font-size:clamp(30px,calc(24px + 1.6vw),46px);line-height:1.06}
.ud-roles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:36px clamp(32px,4vw,56px);margin-top:clamp(28px,3vw,40px)}
.ud-roles__after{margin-top:clamp(56px,5vw,72px);display:flex;flex-direction:column;gap:26px}
.ud-ones{list-style:none;margin:0;padding:0 0 0 18px;border-left:2px solid var(--green);display:flex;flex-direction:column;gap:10px}
.ud-ones li{font-family:var(--font-heading);font-size:clamp(24px,calc(20px + 1vw),32px);font-weight:800;line-height:1.15;letter-spacing:-.025em;color:var(--heading)}
.ud-note{margin-top:32px;max-width:36em}
@media (max-width:759px){.ud-roles{grid-template-columns:minmax(0,1fr)}}

/* The map */
.ud-map{background:var(--forest);color:var(--bone)}
.ud-map__in{padding-block:var(--sec)}
.ud-map .eyebrow{color:var(--sage)}
.ud-map__h{margin:0;font-family:var(--font-display);font-weight:400;font-size:clamp(36px,calc(20px + 3.6vw),68px);line-height:1;letter-spacing:-.04em;color:var(--bone);text-wrap:balance}
.ud-map__seq{margin:22px 0 0;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;font-family:var(--font-heading);font-size:clamp(19px,calc(17px + .5vw),24px);font-weight:650;line-height:1.3;letter-spacing:-.015em;color:var(--on-forest)}
.ud-map__seq>[aria-hidden]{color:var(--sage)}
.ud-map__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:40px clamp(40px,6vw,96px);margin-top:clamp(40px,5vw,64px)}
.ud-map__left,.ud-map__right{min-width:0}
.ud-map__sticky{position:sticky;top:max(24px,calc(50vh - 300px))}
.ud-map__svg{display:block;width:100%;max-width:560px;height:auto;margin-inline:auto;overflow:visible}
.ud-map__corners{fill:none;stroke:var(--bone);stroke-opacity:.32;stroke-width:1}
.ud-map__inner{fill:none;stroke:var(--bone);stroke-opacity:.14;stroke-width:1;stroke-dasharray:2 7}
.ud-map__ticks{fill:none;stroke:var(--bone);stroke-opacity:.3;stroke-width:1}
.ud-map__ring{fill:none;stroke:var(--bone);stroke-opacity:.3;stroke-width:1}
.ud-map__arc{fill:none;stroke:var(--sage);stroke-width:3;stroke-linecap:round}
.ud-map__spoke{stroke:var(--bone);stroke-opacity:.45;stroke-width:1}
.ud-map__node{stroke:var(--bone);stroke-opacity:.75;stroke-width:1.5;transition:fill .4s ease}
.ud-map__label{transition:opacity .5s ease}
.ud-map__t-num{font-family:var(--font-body);font-weight:700;font-size:14px;letter-spacing:.08em;fill:var(--sage)}
.ud-map__t-name{font-family:var(--font-heading);font-weight:700;font-size:27px;letter-spacing:-.018em;fill:var(--bone)}
.ud-map__t-big{font-family:var(--font-display);font-size:68px;letter-spacing:-.04em;fill:var(--bone)}
.ud-map__t-cap{font-family:var(--font-body);font-weight:700;font-size:12.5px;letter-spacing:.12em;fill:var(--sage)}
.ud-map__dot{fill:var(--bone);stroke:var(--forest);stroke-width:4}
.ud-map__legend{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 28px;margin-top:20px;font-size:12px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--on-forest-2)}
.ud-map__legend>span{display:inline-flex;align-items:center;gap:10px}
.ud-map__key-dot{width:12px;height:12px;border-radius:50%;background:var(--bone);box-shadow:0 0 0 3px var(--forest),0 0 0 4px rgba(243,240,232,.4)}
.ud-map__key-line{width:22px;height:3px;border-radius:2px;background:var(--sage)}
.ud-map__strip{display:none}
.ud-stage{display:flex;flex-direction:column;justify-content:center;padding:48px 0;scroll-margin-top:24px}
.ud-stage__h{margin:0 0 24px;font-family:var(--font-heading);font-size:clamp(28px,calc(22px + 1.4vw),42px);font-weight:800;line-height:1.08;letter-spacing:-.03em;color:var(--bone);text-wrap:balance}
.ud-stage__body{display:flex;flex-direction:column;gap:18px;max-width:36em}
.ud-stage__body .p{color:var(--on-forest)}
.ud-stage__list{list-style:none;margin:4px 0;padding:0;border-bottom:1px solid var(--rule-forest)}
.ud-stage__list li{padding:14px 0;border-top:1px solid var(--rule-forest);font-size:clamp(17px,calc(16px + .14vw),18px);font-weight:500;line-height:1.5;color:var(--bone)}
.ud-take{margin:0;font-size:clamp(19px,calc(18.4px + .14vw),20.5px);font-weight:550;line-height:1.45;color:var(--sage)}
.ud-q{margin:32px 0 0;max-width:26em;padding-left:18px;border-left:2px solid var(--sage);font-family:var(--font-heading);font-size:clamp(21px,calc(19px + .6vw),27px);font-weight:700;line-height:1.28;letter-spacing:-.018em;color:var(--bone);text-wrap:balance}
/* Wide: the figure stays while the movements pass; once the script runs, the
   ones not being read recede. Narrow: the figure leads, a pinned strip shows
   which movement is being read. */
@media (min-width:980px){
  .ud-stage{min-height:84vh}
  .ud-map.is-live .ud-stage{opacity:.34;transition:opacity .6s ease}
  .ud-map.is-live .ud-stage.is-active{opacity:1}
}
@media (max-width:979px){
  .ud-map__grid{grid-template-columns:minmax(0,1fr)}
  .ud-map__sticky{position:static}
  .ud-map__svg{max-width:480px}
  .ud-map__strip{position:sticky;top:0;z-index:5;display:flex;background:var(--forest);border-bottom:1px solid var(--rule-forest)}
  .ud-map__strip span{flex:1 1 0;padding:16px 0 12px;text-align:center;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(243,240,232,.55);border-bottom:2px solid transparent;transition:color .3s,border-color .3s}
  .ud-map__strip span.is-active{color:var(--bone);border-bottom-color:var(--sage)}
}

/* On strength: can you … without … */
.ud-without{list-style:none;margin:clamp(32px,4vw,48px) 0 0;padding:0;border-bottom:1px solid var(--rule)}
.ud-without li{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 28px;padding:28px 0;border-top:1px solid var(--rule)}
.ud-without__a{flex:1 1 260px;min-width:0;font-family:var(--font-heading);font-size:clamp(24px,calc(20px + 1vw),34px);font-weight:800;line-height:1.15;letter-spacing:-.025em;color:var(--heading)}
.ud-without__w{flex:0 0 96px;font-size:13px;font-weight:700;line-height:1.3;letter-spacing:.08em;text-transform:uppercase;color:var(--green)}
.ud-without__b{flex:2 1 320px;min-width:0;font-family:var(--font-heading);font-size:clamp(24px,calc(20px + 1vw),34px);font-weight:600;line-height:1.15;letter-spacing:-.025em;color:var(--ink-2);text-wrap:balance}

/* The aphorism, on sage */
.ud-choices{background:var(--sage-bg);color:var(--heading)}
.ud-choices__in{padding-block:clamp(64px,7vw,104px)}
.ud-choices__a,.ud-choices__b{margin:0;font-family:var(--font-heading);font-size:clamp(30px,calc(18px + 3vw),60px);font-weight:800;line-height:1.04;letter-spacing:-.035em;color:var(--heading);text-wrap:balance}
.ud-choices__a{max-width:17ch}
.ud-choices__b{margin-left:auto;max-width:19ch}
.ud-choices__b span{color:var(--green-pressed)}
.ud-fan{display:block;width:100%;height:auto;margin:clamp(24px,4vw,48px) 0;overflow:visible}
.ud-fan path{fill:none;stroke:var(--green);stroke-width:1;stroke-opacity:.55}
.ud-fan .ud-fan__main{stroke-width:2.5;stroke-opacity:1}
.ud-fan__from{fill:var(--forest)}
.ud-fan__to{fill:var(--sage-bg);stroke:var(--green);stroke-width:2}

/* Close */
.ud-close__mark{display:block;width:48px;height:48px;margin:0 auto 22px}
.ud-close .close__text{max-width:28ch}
`;
  window.renderSitePage = renderSitePage;
  window.SitePage = SitePage;
  window.renderArticlePage = renderArticlePage;
})();
