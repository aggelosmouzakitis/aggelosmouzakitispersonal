// clarity-tools.jsx — reusable engine for the five Clarity Tools diagnostics.
// The DATA (questions, options, scores, dimension copy, brackets, result
// templates) lives in clarity-data.js (window.CLARITY_DATA). This file holds the
// generic, assessment-agnostic machinery:
//   • normalised 0–100 scoring with N/A handling and per-question weighting
//   • standard problem / positive-fit severity brackets
//   • one-question-at-a-time UI (starting screen → questions → email → result)
//   • the shared result hierarchy (addendum §11)
//   • owner/admin notification (EmailJS + Google Apps Script) reused from the
//     existing diagnostic, and gtag analytics events tagged with the slug.
//
// Scoring model
// -------------
// Every scored question maps to one dimension. Each option carries `s`, its
// contribution to that dimension's headline meaning:
//   • problem dimensions: higher s = stronger evidence of a problem
//   • positive-fit dimensions: higher s = stronger supporting evidence
// A question's normalised value = s / maxS(question), so questions with
// different option counts stay comparable. A dimension's 0–100 score is the
// weighted mean of its answered (non-N/A) questions' normalised values × 100.
// N/A answers are excluded from that dimension (calculated from valid items
// only). Overall scores are NOT blind averages — each assessment supplies its
// own compute() so weighting and dependencies (documented in clarity-data.js)
// are respected.

// Notification + sheet go through the shared path in lead-capture.js: one row in
// the leads sheet and the owner notification (its canonical template), with
// every field the tools' old template rendered still sent, spelled as before.
if (window.emailjs) {
  try {
    emailjs.init({
      publicKey: 'bfBcHLXj2nKaev_lT'
    });
  } catch (e) {}
}

// ── Brackets ─────────────────────────────────────────────────────────────────
// Five bands with identical boundaries for both problem and positive-fit scales:
// 0–24, 25–44, 45–64, 65–79, 80–100.
function clarityBracket(score) {
  if (score == null || isNaN(score)) return 0;
  if (score <= 24) return 0;
  if (score <= 44) return 1;
  if (score <= 64) return 2;
  if (score <= 79) return 3;
  return 4;
}
// Default short labels shown beside a dimension score. Assessments may override
// via data.labels; these are the fallbacks.
const CLARITY_LABELS = {
  problem: ['Reasonably healthy', 'Some weakness', 'Meaningful problem', 'Strong signal', 'Very strong signal'],
  fit: ['Little supporting evidence', 'Limited evidence', 'Moderate evidence', 'Strong evidence', 'Very strong evidence']
};

// ── Scoring helpers ──────────────────────────────────────────────────────────
function cMax(arr) {
  return arr.length ? Math.max.apply(null, arr) : 0;
}
function cMean(arr) {
  return arr.length ? arr.reduce(function (a, b) {
    return a + b;
  }, 0) / arr.length : 0;
}
// Top-weighted blend: a single genuine bottleneck lifts the headline (0.6×max)
// while breadth still matters (0.4×mean). Matches the addendum's worked example
// (dims 28,41,82,37,61,34 → 0.6×82 + 0.4×47.2 ≈ 68).
function cTopWeighted(arr) {
  return arr.length ? 0.6 * cMax(arr) + 0.4 * cMean(arr) : 0;
}
function cClamp(n) {
  return Math.max(0, Math.min(100, n));
}
function cRound(n) {
  return Math.round(n);
}

// Compute one dimension's raw 0–100 score from the current answers.
// Returns { score, valid, count } where valid = answered non-N/A questions.
function computeDimension(data, dimKey, answers) {
  var vals = [];
  var count = 0;
  data.questions.forEach(function (q) {
    if (q.context || q.dim !== dimKey) return;
    count++;
    var a = answers[q.id];
    if (a == null || a === 'na') return; // unanswered or N/A → excluded
    var opt = q.options[a];
    if (!opt) return;
    var maxS = cMax(q.options.map(function (o) {
      return o.s;
    }));
    if (maxS <= 0) return;
    var norm = opt.s / maxS; // 0..1
    var w = q.w != null ? q.w : 1;
    vals.push({
      v: norm,
      w: w
    });
  });
  if (!vals.length) return {
    score: null,
    valid: 0,
    count: count
  };
  var wsum = vals.reduce(function (a, b) {
    return a + b.w;
  }, 0);
  var acc = vals.reduce(function (a, b) {
    return a + b.v * b.w;
  }, 0);
  return {
    score: cRound(cClamp(acc / wsum * 100)),
    valid: vals.length,
    count: count
  };
}

// Build the full dims map for an assessment.
function computeDims(data, answers) {
  var dims = {};
  data.dimensions.forEach(function (d) {
    var r = computeDimension(data, d.key, answers);
    var idx = clarityBracket(r.score);
    var labels = data.labels && data.labels[d.type] || CLARITY_LABELS[d.type] || CLARITY_LABELS.problem;
    dims[d.key] = {
      key: d.key,
      label: d.label,
      type: d.type,
      group: d.group || null,
      show: d.show !== false,
      minValid: d.minValid || 1,
      score: r.score,
      valid: r.valid,
      count: r.count,
      bracket: idx,
      labelShort: labels[idx],
      copy: d.copy ? d.copy[idx] : '',
      lowConfidence: r.score != null && r.valid < (d.minValid || 1),
      answered: r.score != null
    };
  });
  return dims;
}

// Engine helpers exposed to each assessment's compute()/interpret() functions.
function clarityHelpers(dims) {
  return {
    b: clarityBracket,
    mean: cMean,
    max: cMax,
    topWeighted: cTopWeighted,
    clamp: cClamp,
    round: cRound,
    get: function (key) {
      return dims[key];
    },
    score: function (key) {
      return dims[key] ? dims[key].score : null;
    },
    // dimension objects matching a filter, sorted by score descending
    sortedBy: function (filter) {
      return Object.keys(dims).map(function (k) {
        return dims[k];
      }).filter(function (d) {
        return d.answered && (!filter || filter(d));
      }).sort(function (a, b) {
        return b.score - a.score;
      });
    },
    labelShort: function (type, idx) {
      return (CLARITY_LABELS[type] || CLARITY_LABELS.problem)[idx];
    }
  };
}

// Full scoring pass → everything the result page and owner email need.
function clarityScore(data, answers) {
  var dims = computeDims(data, answers);
  var H = clarityHelpers(dims);
  function headline(cfg) {
    if (!cfg) return null;
    var raw = cfg.compute ? cfg.compute({
      dims: dims,
      answers: answers,
      H: H
    }) : 0;
    var score = cRound(cClamp(raw));
    var idx = clarityBracket(score);
    var br = cfg.brackets[idx] || {
      label: '',
      desc: ''
    };
    return {
      key: cfg.key,
      name: cfg.name,
      meaning: cfg.meaning,
      type: cfg.type || 'problem',
      unit: cfg.unit || '/100',
      score: score,
      bracket: idx,
      bracketLabel: br.label,
      bracketDesc: br.desc,
      followNote: cfg.followNote || null
    };
  }
  var overall = headline(data.overall);
  var overall2 = headline(data.overall2);
  var ctx = {
    slug: data.slug,
    data: data,
    answers: answers,
    dims: dims,
    overall: overall,
    overall2: overall2,
    H: H
  };
  var out = data.interpret ? data.interpret(ctx, H) : {};
  return {
    dims: dims,
    overall: overall,
    overall2: overall2,
    interp: out,
    ctx: ctx
  };
}

// ── Analytics (gtag) — slug on every event; no answer text leaves the page ────
function clarityTrack(name, params) {
  try {
    if (window.gtag) window.gtag('event', name, params || {});
  } catch (e) {}
}

// ── Owner/admin notification — reuses the existing EmailJS + Sheet pipeline ────
function clarityBuildReport(data, answers, result) {
  var L = [];
  var line = function (s) {
    L.push(s == null ? '' : s);
  };
  // Tool name, person, page and timestamp are supplied by the shared header
  // block in lead-capture.js, so the report starts at the result itself.
  line('── PRIMARY RESULT ──');
  line(result.interp.primary || '—');
  line('');
  var head = function (h) {
    if (!h) return;
    line(h.name + ': ' + h.score + h.unit + ' — ' + h.bracketLabel);
  };
  line('── HEADLINE SCORES ──');
  head(result.overall);
  head(result.overall2);
  line('');
  if (result.interp.secondary) {
    line('── SECONDARY RESULT ──');
    line(result.interp.secondary);
    line('');
  }
  if (result.interp.modifiers && result.interp.modifiers.length) {
    line('── MODIFIERS ──');
    result.interp.modifiers.forEach(function (m) {
      line('• ' + m);
    });
    line('');
  }
  line('── DIMENSION SCORES (0–100) ──');
  data.dimensions.forEach(function (d) {
    var dm = result.dims[d.key];
    if (!dm) return;
    var s = dm.score == null ? 'n/a (excluded)' : dm.score + '/100 — ' + dm.labelShort;
    line(d.label + ': ' + s + '  (' + dm.valid + '/' + dm.count + ' answered' + (dm.lowConfidence ? ', low confidence' : '') + ')');
  });
  line('');
  line('── ALL ANSWERS (verbatim) ──');
  data.questions.forEach(function (q, i) {
    var a = answers[q.id];
    var ansTxt;
    if (a === 'na') ansTxt = 'N/A';else if (a == null) ansTxt = '—';else ansTxt = q.options[a] ? q.options[a].t : '—';
    line(i + 1 + '. ' + q.text);
    line('   → ' + ansTxt + (q.dim ? '  [' + q.dim + (q.options[a] && a !== 'na' ? ', s=' + q.options[a].s : '') + ']' : '  [context]'));
  });
  return L.join('\n');
}
function claritySubmit(data, answers, result, person, done) {
  var report = clarityBuildReport(data, answers, result);
  var secondaryTxt = result.overall2 ? result.overall2.name + ': ' + result.overall2.score + result.overall2.unit + ' — ' + result.overall2.bracketLabel : result.interp.secondary || '—';
  var gradeTxt = result.overall ? result.overall.name + ': ' + result.overall.score + result.overall.unit + ' — ' + result.overall.bracketLabel : data.emailName + ' submission';
  var breakdown = data.dimensions.map(function (d) {
    var dm = result.dims[d.key];
    if (!dm) return null;
    return d.label + ': ' + (dm.score == null ? 'n/a' : dm.score + '/100 — ' + dm.labelShort);
  }).filter(Boolean).join('\n');
  if (typeof window !== 'undefined' && typeof window.submitLead === 'function') {
    window.submitLead({
      source: 'clarity-tool',
      detail: data.slug,
      detailLabel: data.title,
      name: person.name || '',
      email: person.email,
      notes: result.interp.primary || gradeTxt,
      body: report,
      // The fields the tools' notification has always carried, spelled as before.
      params: {
        overall_grade: gradeTxt,
        overall_score: result.interp.primary || '',
        section_breakdown: secondaryTxt + '\n\n' + breakdown,
        all_answers: report
      }
    }, function () {
      done();
    });
  } else {
    done();
  }
}

// ── Visual tokens (mirrors the existing diagnostic's palette) ─────────────────
var CL_ACC = '#047857';
// Restrained severity colours for the breakdown bars. Problem scale runs
// green→red; the positive-fit scale is reversed so green always reads "good".
var CL_TONES = ['#047857', '#047857', '#B7791F', '#C05621', '#9B2C2C'];
function toneFor(type, bracketIdx) {
  var idx = type === 'fit' ? 4 - bracketIdx : bracketIdx;
  return CL_TONES[idx];
}
function clarityStyles(mob) {
  return {
    page: {
      maxWidth: 820,
      margin: '0 auto',
      padding: mob ? '1.75rem 1.25rem 5rem' : '3.5rem 2.5rem 6rem',
      color: '#3A403A',
      fontFamily: 'inherit'
    },
    eyebrow: {
      fontSize: '13px',
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      color: '#047857',
      lineHeight: 1.3,
      marginBottom: '18px'
    },
    h1: {
      fontFamily: 'var(--font-display)',
      fontSynthesis: 'none',
      fontSize: mob ? '40px' : '56px',
      fontWeight: 400,
      lineHeight: 1.0,
      letterSpacing: '-.04em',
      color: '#14201C',
      margin: '0 0 1.5rem'
    },
    p: {
      margin: '0 0 1.2rem',
      lineHeight: 1.7,
      fontSize: mob ? '17px' : '18px',
      color: '#3A403A'
    },
    note: {
      fontSize: '14px',
      color: '#6A6F67',
      lineHeight: 1.7
    },
    qText: {
      fontFamily: 'var(--font-heading)',
      fontSynthesis: 'none',
      fontSize: mob ? '23px' : '30px',
      fontWeight: 750,
      lineHeight: 1.2,
      letterSpacing: '-.02em',
      color: '#3A403A',
      margin: '0 0 1.6rem'
    },
    cta: {
      fontFamily: 'inherit',
      fontWeight: 700,
      fontSize: '15px',
      lineHeight: 1,
      letterSpacing: '.04em',
      textTransform: 'uppercase',
      color: '#F3F0E8',
      background: CL_ACC,
      border: '1.5px solid ' + CL_ACC,
      borderRadius: 0,
      minHeight: '52px',
      padding: '0 24px',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '9px',
      cursor: 'pointer',
      textDecoration: 'none'
    },
    ctaSec: {
      background: 'transparent',
      color: '#3A403A',
      border: '1.5px solid rgba(23,25,25,.35)'
    },
    choice: function (sel) {
      return {
        width: '100%',
        textAlign: 'left',
        border: '0',
        borderLeft: sel ? '2px solid ' + CL_ACC : '2px solid transparent',
        borderBottom: '1px solid rgba(23,25,25,.14)',
        padding: mob ? '.95rem .6rem .95rem 1rem' : '1rem .6rem 1rem 1.1rem',
        borderRadius: '0',
        background: 'transparent',
        color: sel ? CL_ACC : '#3A403A',
        fontWeight: sel ? 700 : 400,
        fontFamily: 'inherit',
        fontSize: mob ? '15.5px' : '16.5px',
        lineHeight: 1.5,
        cursor: 'pointer',
        marginBottom: '0',
        transition: 'border-color .12s, color .12s',
        display: 'block'
      };
    },
    // The optional not-applicable answer is the same row as every answer on
    // the scale (size, colour, padding, full-width target, hover, focus and
    // selected state). Only its position sets it apart: 14px below the
    // hairline that closes the scale.
    naChoice: function (sel) {
      return Object.assign(this.choice(sel), {
        marginTop: '14px'
      });
    },
    field: {
      width: '100%',
      border: '0',
      borderBottom: '1px solid rgba(23,25,25,.28)',
      padding: '.85rem .2rem',
      borderRadius: '0',
      background: 'transparent',
      color: '#171919',
      fontFamily: 'inherit',
      fontSize: '16px',
      lineHeight: 1.6,
      outline: 'none'
    },
    progLine: {
      height: '1px',
      background: 'rgba(23,25,25,.18)',
      borderRadius: '0',
      marginTop: '.7rem'
    },
    progFill: function (pct) {
      return {
        height: '1px',
        background: CL_ACC,
        width: pct + '%',
        borderRadius: '0',
        transition: 'width .25s ease'
      };
    }
  };
}

// ── UI: one question at a time ────────────────────────────────────────────────
function ClarityProgress({
  i,
  total,
  C
}) {
  var pct = Math.round((i + 1) / total * 100);
  return React.createElement('div', {
    style: {
      marginBottom: '2rem'
    }
  }, React.createElement('div', {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '1rem'
    }
  }, React.createElement('p', {
    style: C.eyebrow
  }, 'Question ' + (i + 1) + ' of ' + total), React.createElement('p', {
    style: C.eyebrow
  }, pct + '% complete')), React.createElement('div', {
    style: C.progLine
  }, React.createElement('div', {
    style: C.progFill(pct)
  })));
}

// A restrained horizontal bar for a scored dimension in the breakdown.
function ClarityBar({
  dim,
  C
}) {
  if (dim.score == null) {
    return React.createElement('div', {
      style: {
        marginBottom: '1.4rem'
      }
    }, React.createElement('div', {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '.35rem'
      }
    }, React.createElement('span', {
      style: {
        fontSize: '15px',
        fontWeight: 600,
        color: '#3A403A'
      }
    }, dim.label), React.createElement('span', {
      style: {
        fontSize: '13px',
        color: '#6A6F67'
      }
    }, 'Not enough answers')), React.createElement('p', {
      style: {
        fontSize: '14px',
        color: '#6A6F67',
        lineHeight: 1.55,
        margin: '.15rem 0 0'
      }
    }, 'You marked this area as not applicable, so it is excluded from the result.'));
  }
  var tone = toneFor(dim.type, dim.bracket);
  return React.createElement('div', {
    style: {
      marginBottom: '1.5rem'
    }
  }, React.createElement('div', {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: '1rem',
      marginBottom: '.4rem'
    }
  }, React.createElement('span', {
    style: {
      fontSize: '15.5px',
      fontWeight: 600,
      color: '#3A403A'
    }
  }, dim.label), React.createElement('span', {
    style: {
      fontSize: '14px',
      fontWeight: 700,
      color: tone,
      whiteSpace: 'nowrap'
    }
  }, dim.score + '/100 · ' + dim.labelShort)), React.createElement('div', {
    style: {
      height: '8px',
      background: 'rgba(23,25,25,.09)',
      borderRadius: '999px',
      overflow: 'hidden'
    }
  }, React.createElement('div', {
    style: {
      height: '8px',
      width: dim.score + '%',
      background: tone,
      borderRadius: '999px',
      transition: 'width .4s ease'
    }
  })), dim.copy ? React.createElement('p', {
    style: {
      fontSize: '14.5px',
      color: '#3A403A',
      lineHeight: 1.55,
      margin: '.5rem 0 0'
    }
  }, dim.copy) : null, dim.lowConfidence ? React.createElement('p', {
    style: {
      fontSize: '13px',
      color: '#6A6F67',
      lineHeight: 1.5,
      margin: '.3rem 0 0',
      fontStyle: 'italic'
    }
  }, 'Based on few answers, so read this as a weaker signal.') : null);
}

// A headline score block (overall, or a paired headline like fit / readiness).
function ClarityHeadline({
  head,
  C,
  compact
}) {
  if (!head) return null;
  var tone = toneFor(head.type, head.bracket);
  return React.createElement('div', {
    style: {
      border: '1px solid rgba(23,25,25,.14)',
      borderLeft: '3px solid ' + tone,
      borderRadius: '10px',
      padding: compact ? '1.1rem 1.2rem' : '1.4rem 1.5rem',
      background: '#FFFFFF',
      marginBottom: compact ? 0 : '1rem',
      flex: compact ? 1 : 'none',
      minWidth: 0
    }
  }, React.createElement('div', {
    style: {
      fontSize: '12px',
      fontWeight: 700,
      letterSpacing: '.05em',
      textTransform: 'uppercase',
      color: '#6A6F67',
      marginBottom: '.5rem'
    }
  }, head.name), React.createElement('div', {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '.5rem',
      flexWrap: 'wrap'
    }
  }, React.createElement('span', {
    style: {
      fontFamily: 'var(--font-heading)',
      fontSize: compact ? '34px' : '44px',
      fontWeight: 800,
      letterSpacing: '-.03em',
      color: '#3A403A',
      lineHeight: 1
    }
  }, head.score), React.createElement('span', {
    style: {
      fontSize: '16px',
      color: '#6A6F67',
      fontWeight: 600
    }
  }, head.unit)), React.createElement('div', {
    style: {
      fontSize: '15px',
      fontWeight: 700,
      color: tone,
      margin: '.5rem 0 .15rem'
    }
  }, head.bracketLabel), head.meaning ? React.createElement('p', {
    style: {
      fontSize: '13px',
      color: '#6A6F67',
      lineHeight: 1.5,
      margin: '.3rem 0 0'
    }
  }, head.meaning) : null, !compact && head.bracketDesc ? React.createElement('p', {
    style: {
      fontSize: '15px',
      color: '#3A403A',
      lineHeight: 1.6,
      margin: '.6rem 0 0'
    }
  }, head.bracketDesc) : null, head.followNote ? React.createElement('p', {
    style: {
      fontSize: '13.5px',
      color: '#9B2C2C',
      lineHeight: 1.5,
      margin: '.6rem 0 0',
      fontWeight: 600
    }
  }, head.followNote) : null);
}
function ClaritySection({
  title,
  children,
  C
}) {
  return React.createElement('div', {
    style: {
      marginTop: '2.6rem'
    }
  }, React.createElement('h3', {
    style: {
      fontFamily: 'var(--font-heading)',
      fontSize: '13px',
      fontWeight: 700,
      letterSpacing: '.08em',
      textTransform: 'uppercase',
      color: CL_ACC,
      margin: '0 0 .9rem'
    }
  }, title), children);
}
function clarityList(items, C) {
  return React.createElement('ul', {
    style: {
      margin: 0,
      paddingLeft: '1.1rem'
    }
  }, items.map(function (it, i) {
    return React.createElement('li', {
      key: i,
      style: {
        fontSize: '16px',
        color: '#3A403A',
        lineHeight: 1.65,
        marginBottom: '.5rem'
      }
    }, it);
  }));
}

// ── Result page ───────────────────────────────────────────────────────────────
function ClarityResult({
  data,
  result,
  C,
  mob
}) {
  var interp = result.interp;
  var shown = data.dimensions.filter(function (d) {
    return d.show !== false;
  }).map(function (d) {
    return result.dims[d.key];
  }).filter(Boolean);
  var twoHead = result.overall && result.overall2;
  return React.createElement('div', null, React.createElement('div', {
    style: {
      ...C.eyebrow,
      color: CL_ACC,
      marginBottom: '.8rem'
    }
  }, data.intro.eyebrow),
  // 1. Your result
  React.createElement('h1', {
    style: C.h1
  }, 'Your result'), React.createElement('p', {
    style: {
      ...C.p,
      fontSize: mob ? '19px' : '21px',
      fontWeight: 600,
      color: '#171919'
    }
  }, interp.primary), interp.secondary ? React.createElement('p', {
    style: {
      ...C.p,
      color: '#3A403A'
    }
  }, interp.secondary) : null,
  // 2. Overall score(s)
  twoHead ? React.createElement('div', {
    style: {
      display: 'flex',
      gap: '1rem',
      flexDirection: mob ? 'column' : 'row',
      margin: '1.6rem 0 .4rem'
    }
  }, React.createElement(ClarityHeadline, {
    head: result.overall,
    C: C,
    compact: true
  }), React.createElement(ClarityHeadline, {
    head: result.overall2,
    C: C,
    compact: true
  })) : React.createElement('div', {
    style: {
      margin: '1.6rem 0 .4rem'
    }
  }, React.createElement(ClarityHeadline, {
    head: result.overall,
    C: C
  })), twoHead && result.overall.bracketDesc ? React.createElement('p', {
    style: {
      fontSize: '15px',
      color: '#3A403A',
      lineHeight: 1.6,
      margin: '1rem 0 0'
    }
  }, result.overall.bracketDesc) : null, twoHead && result.overall2 && result.overall2.bracketDesc ? React.createElement('p', {
    style: {
      fontSize: '15px',
      color: '#3A403A',
      lineHeight: 1.6,
      margin: '.5rem 0 0'
    }
  }, result.overall2.bracketDesc) : null,
  // 3. What is driving the score
  interp.driving && interp.driving.length ? React.createElement(ClaritySection, {
    title: 'What is driving the score',
    C: C
  }, clarityList(interp.driving, C)) : null,
  // 4. Your breakdown — grouped when the assessment defines groups, else flat.
  React.createElement(ClaritySection, {
    title: 'Your breakdown',
    C: C
  }, data.breakdownGroups && data.breakdownGroups.length ? data.breakdownGroups.map(function (g, gi) {
    return React.createElement('div', {
      key: gi,
      style: {
        marginBottom: '1.6rem'
      }
    }, React.createElement('h4', {
      style: {
        fontSize: '14px',
        fontWeight: 700,
        color: '#3A403A',
        margin: '0 0 .2rem'
      }
    }, g.title), g.note ? React.createElement('p', {
      style: {
        fontSize: '13px',
        color: '#6A6F67',
        lineHeight: 1.5,
        margin: '0 0 .9rem'
      }
    }, g.note) : null, g.keys.map(function (k) {
      return result.dims[k] ? React.createElement(ClarityBar, {
        key: k,
        dim: result.dims[k],
        C: C
      }) : null;
    }));
  }) : React.createElement('div', null, React.createElement('p', {
    style: {
      fontSize: '13.5px',
      color: '#6A6F67',
      lineHeight: 1.5,
      margin: '-.3rem 0 1.1rem'
    }
  }, data.breakdownNote || (result.overall && result.overall.type === 'fit' ? 'Higher scores mean more supporting evidence.' : 'Higher scores mean stronger evidence of a problem in that area.')), shown.map(function (dm) {
    return React.createElement(ClarityBar, {
      key: dm.key,
      dim: dm,
      C: C
    });
  }))),
  // 5. What looks healthy
  interp.healthy && interp.healthy.length ? React.createElement(ClaritySection, {
    title: 'What looks healthy',
    C: C
  }, clarityList(interp.healthy, C)) : null,
  // 6. What else matters
  interp.elseMatters ? React.createElement(ClaritySection, {
    title: 'What else matters',
    C: C
  }, Array.isArray(interp.elseMatters) ? clarityList(interp.elseMatters, C) : React.createElement('p', {
    style: {
      fontSize: '16px',
      color: '#3A403A',
      lineHeight: 1.65,
      margin: 0
    }
  }, interp.elseMatters)) : null,
  // 7. The part worth challenging
  interp.challenge ? React.createElement(ClaritySection, {
    title: 'The part worth challenging',
    C: C
  }, React.createElement('p', {
    style: {
      fontSize: '16px',
      color: '#3A403A',
      lineHeight: 1.65,
      margin: 0,
      paddingLeft: '.9rem',
      borderLeft: '2px solid ' + CL_ACC
    }
  }, interp.challenge)) : null,
  // 8. What to test next
  interp.testNext && interp.testNext.length ? React.createElement(ClaritySection, {
    title: 'What to test next',
    C: C
  }, clarityList(interp.testNext, C)) : null,
  // 9. Important context
  interp.context ? React.createElement(ClaritySection, {
    title: 'Important context',
    C: C
  }, React.createElement('p', {
    style: {
      fontSize: '15px',
      color: '#3A403A',
      lineHeight: 1.65,
      margin: 0
    }
  }, interp.context)) : null,
  // 10. Want another perspective? — the related page and the consultation
  // route (`links`); older tool data with a single `href`/`label` still works.
  React.createElement('div', {
    style: {
      marginTop: '3rem',
      paddingTop: '2rem',
      borderTop: '1px solid rgba(23,25,25,.14)'
    }
  }, React.createElement('h3', {
    style: {
      fontFamily: 'var(--font-heading)',
      fontSize: mob ? '22px' : '26px',
      fontWeight: 800,
      letterSpacing: '-.02em',
      color: '#3A403A',
      margin: '0 0 .6rem'
    }
  }, data.cta.heading), data.cta.sub ? React.createElement('p', {
    style: {
      ...C.p,
      marginBottom: '1.3rem'
    }
  }, data.cta.sub) : null, data.cta.links ? React.createElement('div', {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '14px 24px',
      marginTop: data.cta.sub ? 0 : '1.3rem'
    }
  }, data.cta.links.map(function (l, i) {
    return React.createElement('a', {
      key: i,
      href: l.href,
      className: 'cta-btn',
      style: l.primary ? C.cta : {
        ...C.cta,
        ...C.ctaSec
      }
    }, l.label + ' →');
  })) : React.createElement('a', {
    href: data.cta.href,
    className: 'cta-btn',
    style: C.cta
  }, data.cta.label)));
}

// ── What the tool asks, how it scores and what it cannot say ─────────────────
// `data.about`, below the start button on the opening screen (never beside a
// question or a result), so the page explains itself before anyone starts and
// to crawlers. Text takes [links](/path/); a block is a paragraph, a `list` of
// [label, text] rows or a `table`. Sizes are fluid, not `mob`, so the
// prerendered page and the live one match at every width.
var CL_ABOUT_CSS = ['.cl-about{margin-top:clamp(56px,7vw,80px);padding-top:clamp(40px,5vw,56px);border-top:1px solid rgba(23,25,25,.18)}', '.cl-about section+section{margin-top:clamp(44px,5vw,56px)}', '.cl-about h2{margin:0 0 16px;font-family:var(--font-heading);font-size:clamp(25px,calc(22px + .8vw),32px);font-weight:750;line-height:1.15;letter-spacing:-.025em;color:var(--heading);text-wrap:balance}', '.cl-about p{margin:0;font-size:clamp(17px,calc(16px + .14vw),18px);line-height:1.7;color:var(--body);text-wrap:pretty}', '.cl-about section>*+p{margin-top:18px}', '.cl-about p a{color:var(--green);font-weight:600;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px}', '.cl-about p a:hover{color:var(--green-pressed)}', '.cl-about dl{margin:22px 0 0;border-top:1px solid var(--rule)}', '.cl-about dl>div{padding:16px 0;border-bottom:1px solid var(--rule)}', '.cl-about dt{font-size:17px;font-weight:700;line-height:1.4;color:var(--heading)}', '.cl-about dd{margin:4px 0 0;font-size:17px;line-height:1.6;color:var(--body)}', '@media (min-width:768px){.cl-about dl>div{display:grid;grid-template-columns:200px 1fr;gap:28px}.cl-about dd{margin:0}}', '.cl-about dl+p,.cl-about table+p{margin-top:24px}', '.cl-about table{width:100%;margin-top:22px;border-collapse:collapse;text-align:left;font-size:17px;line-height:1.5;color:var(--body)}', '.cl-about thead th{padding:0 16px 10px 0;border-bottom:2px solid var(--green);font-size:14px;font-weight:700;line-height:1.35;color:var(--heading);vertical-align:bottom}', '.cl-about tbody th,.cl-about td{padding:13px 16px 13px 0;border-bottom:1px solid var(--rule);vertical-align:top}', '.cl-about tbody th{width:42%;font-weight:700;color:var(--heading)}', '.cl-about .cl-about__short tbody th{width:1%;padding-right:32px;white-space:nowrap}', '.cl-about th:last-child,.cl-about td:last-child{padding-right:0}', '.cl-about .cl-about__note{margin-top:10px;font-size:15px;line-height:1.5;color:var(--meta)}', '.cl-about__start{margin-top:clamp(40px,5vw,52px)}'].join('');
function clarityRich(text) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map(function (part, i) {
    var m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!m) return part;
    return React.createElement('a', Object.assign({
      key: i,
      href: m[2]
    }, /^https?:/.test(m[2]) ? {
      target: '_blank',
      rel: 'noopener noreferrer'
    } : {}), m[1]);
  });
}
function ClarityAbout({
  about,
  start,
  startLabel,
  C
}) {
  var e = React.createElement;
  var block = function (b, i) {
    if (typeof b === 'string') return e('p', {
      key: i
    }, clarityRich(b));
    if (b.list) return e('dl', {
      key: i
    }, b.list.map(function (r) {
      return e('div', {
        key: r[0]
      }, e('dt', null, r[0]), e('dd', null, r[1]));
    }));
    var t = b.table;
    return e(React.Fragment, {
      key: i
    }, e('table', {
      'aria-label': t.label,
      className: t.short ? 'cl-about__short' : null
    }, e('thead', null, e('tr', null, t.head.map(function (h) {
      return e('th', {
        key: h,
        scope: 'col'
      }, h);
    }))), e('tbody', null, t.rows.map(function (r, ri) {
      return e('tr', {
        key: ri
      }, r.map(function (c, ci) {
        return ci === 0 ? e('th', {
          key: ci,
          scope: 'row'
        }, c) : e('td', {
          key: ci
        }, c);
      }));
    }))), t.note ? e('p', {
      className: 'cl-about__note'
    }, t.note) : null);
  };
  return e('div', {
    className: 'cl-about'
  }, e('style', null, CL_ABOUT_CSS), about.sections.map(function (s) {
    return e('section', {
      key: s.h
    }, e('h2', null, s.h), s.body.map(block));
  }), e('div', {
    className: 'cl-about__start'
  }, e('button', {
    className: 'cta-btn',
    style: C.cta,
    onClick: start
  }, startLabel)));
}

// ── Root component ────────────────────────────────────────────────────────────
// Optional per-assessment hooks (all off unless the data sets them; the burnout
// and career tools set none and run exactly as before):
//   onComplete(result)  the answers are scored as soon as the last one is in
//                (before the email screen), e.g. for analytics
//   onSubmit(result, answers, person, reveal)
//                replaces claritySubmit: the assessment's own lead submission.
//                reveal(delivery) shows the result; `delivery` is passed on to
//                Result (e.g. whether the emailed copy went out)
//   gate         { text, note }: the email screen's sentence and privacy line
//   keepResult   the unlocked result stays for the session (a refresh shows it
//                again, without asking or sending again) until restarted
//   Result       component drawing the result: { data, result, answers, delivery, restart }
//   onView / onStart   analytics callbacks
//   intro.emailNote  replaces the "No email is needed…" line (null hides it)
//   scaleHint    a line under every scored question
function ClarityTool({
  slug
}) {
  var React_ = React;
  var useState = React_.useState,
    useEffect = React_.useEffect,
    useRef = React_.useRef;
  var data = (window.CLARITY_DATA || {})[slug];
  var mob = typeof window !== 'undefined' && window.innerWidth < 768;
  var C = clarityStyles(mob);
  var total = data ? data.questions.length : 0;
  var keep = !!(data && data.keepResult);
  var storeKey = 'clarity:' + slug;
  var load = function () {
    try {
      var raw = sessionStorage.getItem(storeKey);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  };
  var initial = load();
  // An unlocked keepResult assessment reopens on its result (scored once).
  var restoredRef = useRef(undefined);
  if (restoredRef.current === undefined) {
    restoredRef.current = null;
    if (keep && initial.unlocked && initial.answers) {
      try {
        restoredRef.current = clarityScore(data, initial.answers);
      } catch (e) {
        restoredRef.current = null;
      }
    }
  }
  var restored = restoredRef.current;
  var [screen, setScreen] = useState(restored ? 'result' : 'intro'); // 'intro' | qIndex | 'email' | 'result'
  var [answers, setAnswers] = useState(initial.answers || {});
  var [unlocked, setUnlocked] = useState(!!restored);
  var [delivery, setDelivery] = useState(restored ? initial.delivery || null : null);
  var [name, setName] = useState('');
  var [email, setEmail] = useState('');
  var [sending, setSending] = useState(false);
  var [err, setErr] = useState('');
  var [result, setResult] = useState(restored);
  var submittingRef = useRef(false);
  var scrollTop = function () {
    var s = typeof document !== 'undefined' && document.getElementById('main-scroll');
    if (s) s.scrollTop = 0;
    if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
  };
  useEffect(function () {
    scrollTop();
  }, [screen]);
  // Persist answers as the user progresses (survives an accidental refresh).
  useEffect(function () {
    try {
      sessionStorage.setItem(storeKey, JSON.stringify(unlocked ? {
        answers: answers,
        unlocked: true,
        delivery: delivery
      } : {
        answers: answers
      }));
    } catch (e) {}
  }, [answers, unlocked, delivery]);
  useEffect(function () {
    if (data && data.onView) data.onView();
  }, []);
  if (!data) return React.createElement('div', {
    style: C.page
  }, React.createElement('p', null, 'Assessment not found.'));
  var go = function (s) {
    setScreen(s);
    scrollTop();
  };
  var start = function () {
    clarityTrack('assessment_started', {
      assessment: slug
    });
    if (data.onStart) data.onStart();
    go(0);
  };

  // keepResult: clear the finished answers and return to the start screen.
  var restart = function () {
    try {
      sessionStorage.removeItem(storeKey);
    } catch (e) {}
    setAnswers({});
    setResult(null);
    setUnlocked(false);
    setDelivery(null);
    submittingRef.current = false;
    go('intro');
  };

  // Choosing records the answer and nothing more; Continue moves on. If the
  // Continue button sits below the fold on a short screen, bring it into view.
  var choose = function (q, i, optIndex) {
    setAnswers(function (a) {
      var n = Object.assign({}, a);
      n[q.id] = optIndex;
      return n;
    });
    window.requestAnimationFrame(function () {
      var btn = document.getElementById('clarity-continue');
      var over = btn ? btn.getBoundingClientRect().bottom - (window.innerHeight - 16) : 0;
      if (over <= 0) return;
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try {
        window.scrollBy({
          top: over,
          behavior: still ? 'auto' : 'smooth'
        });
      } catch (e) {
        window.scrollBy(0, over);
      }
    });
  };

  // Continue: the next question, or the email gate after the last one.
  var next = function (q, i) {
    if (answers[q.id] == null) return;
    clarityTrack('assessment_question_progress', {
      assessment: slug,
      question: i + 1,
      total: total
    });
    if (i + 1 < total) {
      go(i + 1);
      return;
    }
    clarityTrack('assessment_completed', {
      assessment: slug
    });
    if (data.onComplete) {
      try {
        data.onComplete(clarityScore(data, answers));
      } catch (e) {}
    }
    go('email');
  };
  var back = function (i) {
    if (i === 0) go('intro');else go(i - 1);
  };
  var submit = function () {
    if (submittingRef.current) return; // one submission per unlock, however many clicks or Enters
    var em = (email || '').trim();
    var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
    if (!valid) {
      setErr('Please enter a valid email so we can send your result.');
      return;
    }
    setErr('');
    submittingRef.current = true;
    setSending(true);
    clarityTrack('email_submitted', {
      assessment: slug
    });
    var res = clarityScore(data, answers);
    var person = {
      name: (name || '').trim(),
      email: em
    };
    var reveal = function (info) {
      setSending(false);
      setResult(res);
      setDelivery(info || null);
      clarityTrack('result_generated', {
        assessment: slug,
        overall_bracket: res.overall ? res.overall.bracket : null,
        primary: res.interp.primaryKey || null
      });
      if (keep) setUnlocked(true);else {
        try {
          sessionStorage.removeItem(storeKey);
        } catch (e) {}
      }
      go('result');
    };
    if (data.onSubmit) data.onSubmit(res, answers, person, reveal);else claritySubmit(data, answers, res, person, function () {
      reveal(null);
    });
  };

  // ---- Intro / starting screen ----
  if (screen === 'intro') {
    var emailNote = data.intro.emailNote !== undefined ? data.intro.emailNote : 'No email is needed to begin. You will be asked for one at the end to receive your result.';
    return React.createElement('div', {
      style: C.page
    }, React.createElement('div', {
      style: {
        ...C.eyebrow,
        color: CL_ACC,
        marginBottom: '1rem'
      }
    }, data.intro.eyebrow), React.createElement('h1', {
      style: C.h1
    }, data.title), data.intro.paras.map(function (p, i) {
      return React.createElement('p', {
        key: i,
        style: C.p
      }, p);
    }), data.intro.note ? React.createElement('p', {
      style: {
        fontSize: '15px',
        color: '#3A403A',
        lineHeight: 1.6,
        margin: '0 0 1.4rem',
        paddingLeft: '.9rem',
        borderLeft: '2px solid ' + CL_ACC,
        fontWeight: 600
      }
    }, data.intro.note) : null, React.createElement('p', {
      style: {
        ...C.note,
        marginBottom: emailNote ? '.4rem' : '2rem'
      }
    }, data.intro.count + (data.intro.time ? ' · ' + data.intro.time : '')), emailNote ? React.createElement('p', {
      style: {
        ...C.note,
        marginBottom: '2rem'
      }
    }, emailNote) : null, React.createElement('button', {
      className: 'cta-btn',
      style: C.cta,
      onClick: start
    }, data.intro.start), data.about ? React.createElement(ClarityAbout, {
      about: data.about,
      start: start,
      startLabel: data.intro.start,
      C: C
    }) : null);
  }

  // ---- Question screens ----
  if (typeof screen === 'number') {
    var i = screen;
    var q = data.questions[i];
    var sel = answers[q.id];
    var hint = data.scaleHint && q.dim && !q.context ? data.scaleHint : null;
    return React.createElement('div', {
      style: C.page
    }, React.createElement(ClarityProgress, {
      i: i,
      total: total,
      C: C
    }), React.createElement('p', {
      style: hint ? {
        ...C.qText,
        marginBottom: '.7rem'
      } : C.qText
    }, q.text), hint ? React.createElement('p', {
      style: {
        ...C.note,
        margin: '0 0 1.3rem'
      }
    }, hint) : null, q.options.map(function (o, oi) {
      var on = sel === oi;
      return React.createElement('button', {
        key: oi,
        type: 'button',
        className: 'opt-btn',
        'aria-pressed': on,
        style: C.choice(on),
        onClick: function () {
          choose(q, i, oi);
        }
      }, o.t);
    }), q.na ? React.createElement('button', {
      type: 'button',
      className: 'opt-btn opt-btn--na',
      'aria-pressed': sel === 'na',
      style: C.naChoice(sel === 'na'),
      onClick: function () {
        choose(q, i, 'na');
      }
    }, q.naText || 'Not applicable to me') : null,
    // Back on the left, Continue on the right, on every question; Continue
    // stays disabled until an answer is chosen.
    React.createElement('div', {
      style: {
        marginTop: '1.8rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }
    }, React.createElement('button', {
      className: 'cta-btn',
      style: {
        ...C.cta,
        ...C.ctaSec
      },
      onClick: function () {
        back(i);
      }
    }, '← Back'), React.createElement('button', {
      id: 'clarity-continue',
      className: 'cta-btn',
      disabled: sel == null,
      style: {
        ...C.cta,
        flex: mob ? '1 1 auto' : '0 0 auto',
        opacity: sel == null ? 0.45 : 1,
        cursor: sel == null ? 'default' : 'pointer'
      },
      onClick: function () {
        next(q, i);
      }
    }, 'Continue →')));
  }

  // ---- Email capture ----
  if (screen === 'email') {
    var gate = data.gate || {};
    return React.createElement('div', {
      style: C.page
    }, React.createElement(ClarityProgress, {
      i: total - 1,
      total: total,
      C: C
    }), React.createElement('h2', {
      style: {
        ...C.h1,
        fontSize: mob ? '26px' : '34px'
      }
    }, 'Your answers are ready'), React.createElement('p', {
      style: C.p
    }, gate.text || 'Enter your email to see your result. A copy of your breakdown is also sent to Aggelos, who reviews these himself.'), React.createElement('div', {
      style: {
        marginBottom: '1.1rem'
      }
    }, React.createElement('label', {
      htmlFor: 'clarity-name',
      style: {
        ...C.eyebrow,
        display: 'block',
        marginBottom: '.5rem'
      }
    }, 'First name (optional)'), React.createElement('input', {
      id: 'clarity-name',
      type: 'text',
      autoComplete: 'given-name',
      value: name,
      onChange: function (e) {
        setName(e.target.value);
      },
      style: C.field
    })), React.createElement('div', {
      style: {
        marginBottom: '1.3rem'
      }
    }, React.createElement('label', {
      htmlFor: 'clarity-email',
      style: {
        ...C.eyebrow,
        display: 'block',
        marginBottom: '.5rem'
      }
    }, 'Email'), React.createElement('input', {
      id: 'clarity-email',
      type: 'email',
      autoComplete: 'email',
      value: email,
      onChange: function (e) {
        setEmail(e.target.value);
      },
      placeholder: 'you@example.com',
      style: C.field,
      onKeyDown: function (e) {
        if (e.key === 'Enter') submit();
      }
    })), err ? React.createElement('p', {
      role: 'alert',
      style: {
        color: '#c0392b',
        fontSize: '14px',
        margin: '0 0 1rem'
      }
    }, err) : null, React.createElement('div', {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '1rem'
      }
    }, React.createElement('button', {
      className: 'cta-btn',
      style: {
        ...C.cta,
        ...C.ctaSec
      },
      disabled: sending,
      onClick: function () {
        go(total - 1);
      }
    }, '← Back'), React.createElement('button', {
      className: 'cta-btn',
      style: {
        ...C.cta,
        opacity: sending ? 0.5 : 1
      },
      disabled: sending,
      onClick: submit
    }, sending ? 'Working…' : 'See my result →')), React.createElement('p', {
      style: {
        fontSize: '13px',
        color: '#6A6F67',
        lineHeight: 1.6,
        marginTop: '1.4rem'
      }
    }, gate.note || 'Your individual answers are not sent to analytics. They go only to the result you see and to the private notification Aggelos receives.'));
  }

  // ---- Result ----
  if (screen === 'result' && result) {
    if (data.Result) return React.createElement(data.Result, {
      data: data,
      result: result,
      answers: answers,
      delivery: delivery,
      restart: restart
    });
    return React.createElement('div', {
      style: C.page
    }, React.createElement(ClarityResult, {
      data: data,
      result: result,
      C: C,
      mob: mob
    }));
  }
  return null;
}
Object.assign(window, {
  ClarityTool: ClarityTool,
  clarityScore: clarityScore,
  clarityBracket: clarityBracket,
  computeDims: computeDims
});
