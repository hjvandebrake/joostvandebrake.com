/* AI in research at FEB: interactive version 4 in the ink-on-paper look (30 November 2026).
   The presentation has five numbered parts and a conclusion; each part opens with a divider. The title slide lets the
   viewer choose the full presentation or a short version, which selects steps from the full one (see CUTS below);
   the address then ends in ?short.
   Each composition (comp) declares its steps; set(k) puts every element into its state for step k. A step forward builds
   that state; a step back or a jump fades calmly to it (the .calm class), so that moving both ways behaves the same.
   Text fades in whole blocks. Bars reveal a fixed watercolour texture at one constant speed. */
(() => {
'use strict';
const D = window.DATA;
const NS = 'http://www.w3.org/2000/svg';
const stage = document.getElementById('stage'), comps = document.getElementById('comps');
const W = 1920, H = 1080, AS = window.ASSET || '';

/* ---------- helpers ---------- */
function h(tag, props, parent) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'text') e.textContent = v;
    else if (k === 'style') Object.assign(e.style, v); else e.setAttribute(k, v);
  }
  if (parent) parent.appendChild(e); return e;
}
function s(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); if (parent) parent.appendChild(e); return e; }
function pos(e, x, y, w, hh) { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w != null) e.style.width = w + 'px'; if (hh != null) e.style.height = hh + 'px'; return e; }
function delay(e, d) { e.style.transitionDelay = d.toFixed(2) + 's'; return e; }
function rnd(seed) { let x = seed * 9301 + 49297; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }
function on(e, v = true) { if (e) e.classList.toggle('on', !!v); }
const fmt = n => n.toFixed(1), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rich = t => esc(t).replace(/\*([^*]+)\*/g, '<span class="red">$1</span>');

function wobble(pts, seed, amp = 1.0) {
  const r = rnd(seed); let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 40));
    for (let j = (i ? 1 : 0); j <= n; j++) {
      const t = j / n, ja = (j === 0 || j === n) ? .35 : 1;
      d += (d ? ' L' : 'M') + fmt(x1 + (x2 - x1) * t + (r() - .5) * 2 * amp * ja) + ' ' + fmt(y1 + (y2 - y1) * t + (r() - .5) * 2 * amp * ja);
    }
  }
  return d;
}
/* a block of text at a fixed place that fades in as a whole; *words* are red */
function T(parent, x, y, w, cls, text, opt = {}) {
  const e = h('div', { class: 't ' + cls, html: rich(text) }, parent);
  pos(e, x, y, w); if (opt.align) e.style.textAlign = opt.align; if (opt.size) e.style.fontSize = opt.size + 'px';
  delay(e, opt.delay ?? 0); return e;
}
/* a column whose blocks follow each other, so that a longer sentence pushes the next block down */
function Stack(parent, x, y, w) { return pos(h('div', { class: 'stack' }, parent), x, y, w); }
function St(stack, cls, text, opt = {}) {
  const e = h('div', { class: 't ' + cls, html: rich(text) }, stack);
  if (opt.mt != null) e.style.marginTop = opt.mt + 'px'; if (opt.size) e.style.fontSize = opt.size + 'px';
  delay(e, opt.delay ?? 0); return e;
}
const markNum = t => t.replace(/(\d[\d,.]*%?)/, '*$1*');
const vs = t => esc(t).replace(' vs ', ' <span class="grey">vs</span> ');
function Drawing(parent, name, x, y, w, regions = { all: null }) {
  const el = h('div', { class: 'drawing' }, parent); pos(el, x, y, w, w * 2 / 3);
  h('img', { src: `${AS}assets/img/${name}_g.webp`, class: 'g', alt: '' }, el);
  const red = {};
  for (const [k, clip] of Object.entries(regions)) { const im = h('img', { src: `${AS}assets/img/${name}_r.webp`, class: 'r', alt: '' }, el); if (clip) im.style.clipPath = clip; red[k] = im; }
  return { el, red, place(x2, y2, w2) { pos(el, x2, y2, w2, w2 * 2 / 3); } };
}
const chartSvg = parent => s('svg', { class: 'chart', viewBox: `0 0 ${W} ${H}` }, parent);
function Ink(g, pts, seed, cls = '') { return s('path', { d: wobble(pts, seed), class: 'ink ' + cls, pathLength: 1 }, g); }

/* a bar: the ink outline is drawn, then the wash fills at one constant speed (about 120 px a second) */
function Bar(parent, g, x, y, w, hh, seed, horiz = false) {
  const len = horiz ? w : hh, dur = clamp(len / 120, 1.0, 2.6);
  const wash = h('div', { class: 'wash ' + (horiz ? 'hz' : 'v') }, parent);
  if (horiz) pos(wash, x, y - 2, w + 3, hh + 4); else pos(wash, x - 2, y - 3, w + 4, hh + 3);
  wash.style.transitionDuration = dur + 's';
  const pts = horiz ? [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]] : [[x, y + hh], [x, y], [x + w, y], [x + w, y + hh]];
  const ink = Ink(g, pts, seed);
  return { wash, ink, dur, at(d) { delay(ink, d); delay(wash, d + .55); return d + .55 + dur; }, els: [ink, wash] };
}
function Slip(parent, q, who, width, rot, seed) {
  const e = h('div', { class: 'slip' }, parent); e.style.width = width + 'px'; e.style.transform = `rotate(${rot}deg)`;
  const sv = s('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, e);
  s('path', { d: wobble([[0, 0], [100, .3], [99.8, 100], [.2, 99.7], [0, 0]], seed, .25) }, sv);
  h('div', { class: 'q', text: '“' + q + '”' }, e); h('div', { class: 'who', text: who }, e);
  return e;
}

/* ---------- compositions ---------- */
const COMPS = [];
function Comp(id, chapters, n, opts = {}) {
  const el = h('div', { class: 'comp', id: 'c-' + id }, comps);
  const c = { id, n, el, timers: [], notes: opts.notes || [], set: () => {}, enter: null,
    chapter: k => Array.isArray(chapters) ? chapters[k] : chapters };
  c.later = (fn, t) => c.timers.push(setTimeout(fn, t * 1000));
  c.clear = () => { c.timers.forEach(clearTimeout); c.timers = []; };
  COMPS.push(c); return c;
}
const N = (beat, hl) => ({ beat, hl });
const B = id => D.beats[id];
const PARTS = D.parts;

/* a divider opens each part: the part, one sentence, and where the talk stands */
function Divider(no, beat) {
  const c = Comp('part' + no, PARTS[no - 1], 1, { notes: [N(beat)] }), b = B(beat);
  const st = Stack(c.el, 92, 318, 900);
  const els = [St(st, 'label', 'Part ' + no, { delay: .7 }), St(st, 'h xl', b.headline, { delay: 1.0, mt: 14 }), St(st, 'p partsub', b.small, { delay: 1.7, mt: 40 })];
  const g = chartSvg(c.el), y0 = 322, gap = 92, ln = Ink(g, [[1170, y0 - 6], [1170, y0 + gap * (PARTS.length - 1) + 44]], 800 + no, 'thin');
  delay(ln, .1); ln.style.transitionDuration = '1.2s'; els.push(ln);
  PARTS.forEach((name, i) => {
    const r = delay(h('div', { class: 'prow' + (i + 1 === no ? ' cur' : '') + (i + 1 < no ? ' done' : '') }, c.el), .3 + i * .1);
    pos(r, 1210, y0 + i * gap, 640); h('span', { class: 'pn', text: String(i + 1) }, r); h('span', { class: 'pt', text: name }, r); els.push(r);
  });
  c.set = () => els.forEach(x => on(x));
}

/* the ring of the research ecosystem around the researcher without direction (introduction and conclusion) */
function Ring(c, words, d0) {
  const g = chartSvg(c.el), RX = 520, RY = 430, CX = 1300, CY = 560;
  const ring = Ink(g, (() => { const p = []; for (let i = 0; i <= 72; i++) { const a = -2.6 + i / 72 * Math.PI * 2 * .985; p.push([CX + Math.cos(a) * RX, CY + Math.sin(a) * RY]); } return p; })(), 21);
  ring.style.transitionDuration = '2.4s'; delay(ring, d0);
  /* each label moves outward along its direction until no part of it touches the ring */
  const outside = (x, y) => ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 > 1.03;
  const labs = words.map(([w, deg, wd], i) => {
    const a = deg * Math.PI / 180, hw = (w.length * 20 + 26) / 2, hh = 19;
    let f = 1.06, x, y;
    do { x = CX + Math.cos(a) * RX * f; y = CY + Math.sin(a) * RY * f; f += .01; }
    while (f < 1.5 && ![[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh], [0, -hh], [0, hh], [-hw, 0], [hw, 0]].every(([dx, dy]) => outside(x + dx, y + dy)));
    return T(c.el, x - wd / 2, y - 18, wd, 'label', w, { delay: d0 + 1.6 + i * .5, align: 'center', size: 27 });
  });
  return [ring, ...labs];
}

/* title: the researcher without direction */
{
  const c = Comp('title', '', 1, { notes: [N('0')] });
  const d = Drawing(c.el, 'n9_lost_a', 220, -40, 1700);
  const t1 = [T(c.el, 92, 330, 700, 'label', 'Interim report · November 2026', { delay: .6 }),
    T(c.el, 92, 378, 640, 'h xl', 'AI in research at *FEB*', { delay: 1.0 }),
    T(c.el, 92, 600, 560, 'p', B('0').small, { delay: 1.8 }),
    T(c.el, 92, 730, 560, 'p s grey', 'Faculty of Economics and Business, University of Groningen', { delay: 2.3 }),
    T(c.el, 92, 994, 1000, 'hint', B('0').extra[0], { delay: 3.2 })];
  /* the choice between the full presentation and the short version */
  B('0').choices.forEach((label, i) => {
    const b = delay(h('button', { class: 'btn choice', text: label }, c.el), 2.6 + i * .25); pos(b, 92, 830 + i * 72);
    b.onclick = ev => { ev.stopPropagation(); choose(i ? 'short' : 'full'); }; t1.push(b);
  });
  c.set = () => { on(d.el); t1.forEach(x => on(x)); };
}

/* part 1: the assignment and what the working group examines */
Divider(1, '1.0');
{
  const c = Comp('intro', PARTS[0], 2, { notes: [N('1.1'), N('1.2')] });
  const d = Drawing(c.el, 'n9_lost_a', 220, -40, 1700);
  const s1 = Stack(c.el, 92, 250, 660), s2 = Stack(c.el, 92, 250, 660);
  const lab = [St(s1, 'label', 'Introduction', { delay: .2 }), St(s2, 'label', 'Introduction', { delay: 0 })];
  const q1 = [St(s1, 'h', B('1.1').headline, { delay: .5, mt: 18 }), St(s1, 'p s', B('1.1').small, { delay: 1.4, mt: 34 }), St(s1, 'p s grey', B('1.1').extra[0], { delay: 2.2, mt: 20 })];
  const q2 = [St(s2, 'h', B('1.2').headline.replace('research ecosystem', '*research ecosystem*'), { delay: .5, mt: 18 })];
  const ring = Ring(c, B('1.2').extra.map((w, i) => [w, [-125, -55, 55, 125][i], 220]), 1.6);
  delay(d.red.all, .4);
  c.set = k => { on(d.el); on(lab[0], k === 0); on(lab[1], k === 1); q1.forEach(x => on(x, k === 0)); q2.forEach(x => on(x, k === 1)); ring.forEach(x => on(x, k === 1)); on(d.red.all, k === 1); };
}

/* part 2: what the survey shows */
Divider(2, '2.0');
{
  const c = Comp('survey', PARTS[1], 1, { notes: [N('2.1')] });
  const g = chartSvg(c.el), X = 600, L = 1180;
  const els = [T(c.el, 92, 196, 900, 'label', 'The survey', { delay: .2 }),
    T(c.el, 92, 236, 1600, 'h m', B('2.1').headline, { delay: .4 }),
    T(c.el, 80, 400, 500, 'big', '209', { delay: 1.4, size: 200 }),
    T(c.el, X, 414, 1180, 'p', 'of the roughly *500* researchers at FEB, including PhD candidates, answered the survey.', { delay: 1.8, size: 36 }),
    T(c.el, X + L - 120, 588, 120, 'p s grey', '500', { delay: 3.2, align: 'right' }),
    T(c.el, 80, 690, 500, 'big', '94%', { delay: 5.0, size: 200 }),
    T(c.el, X, 704, 1180, 'p', 'of these respondents use AI in their research.', { delay: 5.4, size: 36 })];
  const frame = (y, d0, seed) => { const f = Ink(g, [[X, y], [X + L, y], [X + L, y + 34], [X, y + 34], [X, y]], seed, 'faint'); f.style.transitionDuration = '1.3s'; delay(f, d0); return f; };
  const b1 = Bar(c.el, g, X, 542, L * 209 / 500, 34, 33, true); b1.ink.style.display = 'none'; delay(b1.wash, 3.4);
  const b2 = Bar(c.el, g, X, 832, L * .94, 34, 43, true); b2.ink.style.display = 'none'; delay(b2.wash, 6.4);
  els.push(frame(542, 2.8, 31), frame(832, 5.9, 41), b1.wash, b2.wash);
  c.set = () => els.forEach(x => on(x));
}
/* the research cycle: a smaller drawing below the chart, category names under the baseline */
{
  const c = Comp('cycle', PARTS[1], 1, { notes: [N('2.2')] });
  const DX = 385, DY = 330, DW = 1150;
  const d = Drawing(c.el, 'stats_tasks', DX, DY, DW, { a: 'inset(0 65.5% 0 0)', b: 'inset(0 34% 0 34.5%)', c: 'inset(0 0 0 66%)' });
  const els = [T(c.el, 92, 196, 900, 'label', 'The research cycle', { delay: .2 }),
    T(c.el, 92, 236, 1700, 'h m', 'Researchers use AI most for *programming* and least for theory.', { delay: .4 }),
    T(c.el, 92, 302, 1200, 'p s grey', B('2.2').small, { delay: 1.2, size: 24 })];
  const g = chartSvg(c.el), base = 566, pxp = 2.9;
  const bl = Ink(g, [[DX + 30, base], [DX + DW - 40, base]], 5); delay(bl, 1.8); els.push(bl);
  let t0 = 2.4, lastV = 0;
  [[.139, 64, 'Programming', 'a'], [.456, 52, 'Writing and revision', 'b'], [.762, 16, 'Research question and theory', 'c']].forEach(([fx, v, name, reg], i) => {
    const cx = DX + fx * DW, b = Bar(c.el, g, cx - 46, base - v * pxp, 92, v * pxp, 50 + i * 11), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    els.push(...b.els, T(c.el, cx + 62, base - v * pxp - 8, 200, 'big', v + '%', { delay: end, size: 50 }),
      T(c.el, cx - 165, base + 10, 330, 'p s grey', name, { delay: t0, align: 'center', size: 23 }), delay(d.red[reg], end - .5));
    t0 += .7;
  });
  c.set = () => { on(d.el); els.forEach(x => on(x)); };
}

/* a faint miniature of the 2 × 2 from the workshop for PhD candidates (“Learn with AI, learn without it”), so that the
   speaker can say that the faculty already teaches this; it is meant to be barely visible (Joost, 1 December 2026) */
function Grid2(parent, x, y, w) {
  const e = h('div', { class: 't grid2' }, parent); pos(e, x, y, w);
  h('div', { class: 'g2cap', text: 'Workshop for PhD candidates' }, e);
  const g = h('div', { class: 'g2' }, e);
  [['', ''], ['You cannot yet judge the output', 'g2c'], ['You can judge the output', 'g2c'],
   ['Core skill for you', 'g2r'], ['Learn it yourself first', 'g2q'], ['Work with AI, stay in the lead', 'g2q g2v'],
   ['Not a core skill', 'g2r g2ink'], ['Risk: errors you will not see', 'g2q g2h red'], ['Delegate and check', 'g2q g2v g2h']]
    .forEach(([t, cls]) => h('div', { class: cls, html: t ? '<span>' + esc(t) + '</span>' : '' }, g));
  return e;
}

/* part 3: four tensions. Overview, then each tension with the drawing on the right and the text column on the left */
Divider(3, '3.0');
{
  const TN = [['t1l_adapt', '3.2'], ['t2o_delegate', '3.3'], ['t3f_learn', '3.4'], ['t4d_sovereign', '3.5']];
  const HL = { '3.2': [[0], [1], [1], [2]], '3.3': [[0, 1], [2], [3], [4]], '3.4': [[0], [1], [1, 2], [3]], '3.5': [[0, 1], [2], [3], [4]] };
  const notes = [N('3.1')]; TN.forEach(([, b]) => HL[b].forEach(hl => notes.push(N(b, hl)))); notes.push(N('3.6'));
  const c = Comp('tensions', PARTS[2], 18, { notes });
  const CW = 560, VIS = .25, cell = i => { const col = i % 2, row = Math.floor(i / 2), bx = 680 + col * 620, by = 236 + row * 364; return [bx, by - VIS * CW * 2 / 3, CW, by]; };
  const ZX = 900, ZW = 960, ZY = 236 - VIS * ZW * 2 / 3;
  const dr = TN.map(([n], i) => { const [x, y, w] = cell(i), d = Drawing(c.el, n, x, y, w, { l: 'inset(0 50% 0 0)', r: 'inset(0 0 0 50%)' }); d.el.style.clipPath = `inset(${VIS * 100}% 0 0 0)`; return d; });
  const names = TN.map(([, b], i) => { const [x, , w, by] = cell(i), t = T(c.el, x, by + (1 - VIS) * CW * 2 / 3 + 12, w, 'p', '', { delay: .8 + i * .3, align: 'center' }); t.innerHTML = vs(B(b).headline); t.style.fontWeight = '700'; return t; });
  const ov = Stack(c.el, 92, 236, 520), ovEls = [St(ov, 'label', 'Four tensions', { delay: .2 }), St(ov, 'h m', B('3.1').headline.replace('four tensions', '*four tensions*'), { delay: .4, mt: 18 }), St(ov, 'p s', B('3.1').small, { delay: 1.4, mt: 30 })];
  const en = Stack(c.el, 92, 236, 520), enEls = [St(en, 'label', 'Four tensions', { delay: 0 }), St(en, 'h m', B('3.6').headline.replace('on their own', '*on their own*'), { delay: .4, mt: 18 }), St(en, 'p s', B('3.6').small, { delay: 1.4, mt: 30 })];
  const cols = TN.map(([, b], i) => {
    const bt = B(b), st = Stack(c.el, 92, 236, 740);
    const lab = St(st, 'label', `Tension ${i + 1} of 4`), title = St(st, 'h', '', { mt: 14 }); title.innerHTML = vs(bt.headline);
    const def = St(st, 'p', bt.def, { mt: 22 });
    const side = (l, t) => { const e = St(st, 'side', '', { mt: 34 }); h('div', { class: 'mini', text: l }, e); h('div', { class: 'stxt', html: rich(markNum(t)) }, e); return e; };
    const A = side(bt.left_label, bt.left), Bs = side(bt.right_label, bt.right);
    const ps = Stack(c.el, ZX, 768, ZW), pl = St(ps, 'label', 'The working group proposes'), pp = St(ps, 'p prop', bt.proposal, { mt: 10 });
    const P = [pl, pp];
    if (b === '3.4') { ps.style.width = '690px'; P.push(Grid2(c.el, 1598, 792, 230)); }    // the faint 2 × 2 of the PhD workshop, a cue for the speaker
    return { head: [lab, title, def], A, B: Bs, P };
  });
  const tOf = k => (k >= 1 && k <= 16 ? Math.floor((k - 1) / 4) : -1);
  const place = (i, z) => { if (z) dr[i].place(ZX, ZY, ZW); else { const [x, y, w] = cell(i); dr[i].place(x, y, w); } };
  c.set = (k, mode, prev) => {
    c.clear();
    const t = tOf(k), sub = t >= 0 ? (k - 1) % 4 : -1, overview = t < 0, prevT = tOf(prev);
    const newT = mode === 'build' && t >= 0 && t !== prevT, hop = newT && prevT >= 0;      // entering a tension; from one tension to the next
    const enter = newT ? (hop ? 3.4 : 1.8) : .25;                                            // text waits until the drawing has arrived
    ovEls.forEach(x => on(x, k === 0)); enEls.forEach(x => on(x, k === 17)); names.forEach(n => on(n, overview));
    cols.forEach((o, i) => {
      const me = i === t;
      o.head.forEach((x, j) => { if (me && newT) delay(x, enter + j * .35); on(x, me); });
      const late = me && newT ? enter + 1.2 : .25;      // a short version shows the sides and the proposal in one step, one after another
      delay(o.A, late); delay(o.B, late + (newT ? .9 : 0)); o.P.forEach((x, j) => delay(x, late + (newT ? 1.8 : 0) + j * .3));
      on(o.A, me && sub >= 1); o.A.classList.toggle('dim', me && sub === 2 && !newT); on(o.B, me && sub >= 2); o.P.forEach(x => on(x, me && sub === 3));
    });
    dr.forEach((d, i) => {
      const all = k === 17; on(d.red.l, all || (i === t && sub >= 1)); on(d.red.r, all || (i === t && sub >= 2));
      d.red.l.classList.toggle('dim', i === t && sub === 2);    // the first side steps back while the other side speaks
      d.red.l.style.transitionDelay = d.red.r.style.transitionDelay = all ? (.3 + i * .3) + 's' : '0s';
      d.el.style.transitionDelay = (prev < 0 && mode === 'build') ? (.4 + i * .35) + 's' : '0s';
    });
    const apply = () => dr.forEach((d, i) => { on(d.el, overview || i === t); place(i, i === t); });
    if (hop) {      // back to the overview, then into the next tension
      dr.forEach((d, i) => { d.el.classList.add('quick'); on(d.el); place(i, false); });
      c.later(apply, 1.6);
    } else { dr.forEach(d => d.el.classList.toggle('quick', prev >= 0)); apply(); }
  };
}

/* part 4: access to AI tools */
Divider(4, '4.0');
{
  const c = Comp('pay', PARTS[3], 1, { notes: [N('4.1')] });
  const g = chartSvg(c.el), x0 = 520, pxp = 11;
  const els = [T(c.el, 92, 250, 900, 'label', 'Paying for AI tools', { delay: .2 }),
    T(c.el, 92, 292, 1300, 'h', 'Most researchers pay for AI with their *own money*.', { delay: .4 }),
    T(c.el, 92, 430, 900, 'p s grey', B('4.1').small, { delay: 1.1, size: 24 })];
  const ax = Ink(g, [[x0, 500], [x0, 840]], 8); delay(ax, 1.5); els.push(ax);
  let t0 = 2.0, lastV = 0;
  [['Own money', 68, 'PhD candidates 77%'], ['Research budget or grant', 10], ['University licence', 20]].forEach(([name, v, extra], i) => {
    const y = 524 + i * 106, b = Bar(c.el, g, x0, y, v * pxp, 60, 300 + i * 13, true), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    const val = delay(h('div', { class: 't valrow', html: `<span class="big">${v}%</span>` + (extra ? `<span class="paren">(${extra})</span>` : '') }, c.el), end);
    pos(val, x0 + v * pxp + 20, y - 2);
    els.push(...b.els, T(c.el, 92, y + 10, 400, 'p', name, { delay: t0, align: 'right', size: 28 }), val);
    t0 += .7;
  });
  c.set = () => els.forEach(x => on(x));
}
/* many voices: the approved quote scene */
{
  const c = Comp('voices', PARTS[3], 1, { notes: [N('4.2')] });
  const CX = 478, CY = 376, CW = 1044.5, CH = CW * 2 / 3;
  const d = Drawing(c.el, 'crowd30b', CX, CY, CW, {});
  const figs = (D.crowd || []).map(b => { const im = h('img', { src: `${AS}assets/img/crowd_r${String(b.i).padStart(2, '0')}.webp`, class: 'r fig', alt: '' }, d.el); Object.assign(im.style, { left: b.x * 100 + '%', top: b.y * 100 + '%', width: b.w * 100 + '%', height: b.h * 100 + '%' }); return im; });
  const st = T(c.el, 92, 196, 740, 'h', 'Many researchers want the faculty to pay for their AI tools.', { delay: .4, size: 48 });
  const st2 = T(c.el, 92, 330, 700, 'p', '*67%* of all respondents call access to good AI tools through the university extremely useful.', { delay: 1.6 });
  const SPK = [20, 2, 6, 29, 15, 18, 23, 9], T0 = [3.4, 6.2, 8.6, 10.8, 12.3, 13.5, 14.4, 15.2], ROT = [-1.4, 1.1, .7, -.9, 1.0, -1.1, .6, -.7];
  const COLS = { A: [870, 112, 440], B: [1370, 136, 440], L: [80, 476, 400] }, WHERE = ['A', 'B', 'A', 'B', 'L', 'L', 'B', 'L'];
  const colEl = {}; for (const [k, [x, y]] of Object.entries(COLS)) colEl[k] = pos(h('div', { class: 'col' }, c.el), x, y);
  const slips = D.quotes.budget.map((q, i) => delay(Slip(colEl[WHERE[i]], q.q, q.who, COLS[WHERE[i]][2], ROT[i], 70 + i), T0[i]));
  const REST = [0, 4, 8, 11, 13, 17, 21, 24, 26, 12, 27, 5];
  SPK.forEach((f, i) => figs[f] && delay(figs[f], T0[i] + .15));
  REST.forEach((f, k) => figs[f] && delay(figs[f], 15.9 + 2.2 * Math.pow(k / REST.length, .8)));
  const g = chartSvg(c.el); g.style.mixBlendMode = 'normal'; let leads = [];
  c.enter = () => {
    if (leads.length) return;
    leads = slips.map((sl, i) => {
      const col = sl.parentElement, b = D.crowd[SPK[i]]; if (!b) return null;
      const hx = CX + b.head[0] * CW, hy = CY + b.head[1] * CH - 10;
      const sx = clamp(hx, col.offsetLeft + sl.offsetLeft + 40, col.offsetLeft + sl.offsetLeft + sl.offsetWidth - 40), sy = col.offsetTop + sl.offsetTop + sl.offsetHeight - 6;
      const p = []; for (let k = 0; k <= 24; k++) p.push([sx + (hx - sx) * k / 24 + Math.sin(k * .7) * 1.2, sy + (hy - sy) * k / 24]);
      const l = s('path', { d: wobble(p, 90 + i, .5), class: 'lead', pathLength: 1 }, g); l.style.animationDelay = (T0[i] + .1) + 's'; return l;
    });
  };
  c.set = () => { on(d.el); [st, st2, ...slips].forEach(x => on(x)); SPK.concat(REST).forEach(f => on(figs[f])); leads.forEach(l => on(l)); };
}
/* Mistral */
{
  const c = Comp('mistral', PARTS[3], 1, { notes: [N('4.3')] });
  const g = chartSvg(c.el), x0 = 330, pxp = 7.2;
  const els = [T(c.el, 92, 250, 800, 'label', 'Mistral', { delay: .2 }),
    T(c.el, 92, 292, 880, 'h', 'Few researchers use *Mistral Vibe*, which is the AI tool that the university offers.', { delay: .4 }),
    T(c.el, 92, 512, 700, 'p s grey', B('4.3').small, { delay: 1.1, size: 24 })];
  const ax = Ink(g, [[x0, 570], [x0, 900]], 8); delay(ax, 1.5); els.push(ax);
  let t0 = 2.0, last = 0, lastV = 0;
  [['ChatGPT', 70], ['Claude', 68], ['Mistral Vibe', 21]].forEach(([name, v], i) => {
    const y = 594 + i * 102, b = Bar(c.el, g, x0, y, v * pxp, 58, 300 + i * 13, true), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    els.push(...b.els, T(c.el, 72, y + 8, 240, 'p', name, { delay: t0, align: 'right' }), T(c.el, x0 + v * pxp + 18, y - 4, 200, 'big', v + '%', { delay: end, size: 54 }));
    els[els.length - 2].style.fontWeight = '700'; t0 += .7; last = end;
  });
  const COLS = [[1060, 168, 380], [1480, 214, 360]], cols = COLS.map(([x, y]) => pos(h('div', { class: 'col' }, c.el), x, y));
  D.quotes.mistral.forEach((q, i) => { const sl = delay(Slip(cols[i % 2], q.q, q.who, COLS[i % 2][2], [-1.2, 1.0, .8, -.9][i], 120 + i), last + .3 + i * 1.3); if (i >= 2) sl.style.marginTop = '26px'; els.push(sl); });
  c.set = () => els.forEach(x => on(x));
}
/* an independent index: why respondents want the leading models */
{
  const c = Comp('bench', PARTS[3], 1, { notes: [N('4.4')] });
  const g = chartSvg(c.el), base = 770, pxp = 6.8, bt = B('4.4');
  const st = Stack(c.el, 92, 236, 760);
  const els = [St(st, 'label', 'An independent index', { delay: .2 }), St(st, 'h m', bt.headline.replace('lags far behind', '*lags far behind*'), { delay: .4, mt: 18 }), St(st, 'p s', bt.small, { delay: 1.2, mt: 26 })];
  const col = h('div', { class: 'col' }, st); col.style.position = 'relative'; col.style.marginTop = '34px';
  const bl = Ink(g, [[960, base], [1830, base]], 9); delay(bl, 1.6); els.push(bl);
  let t0 = 2.1, last = 0, lastV = 0;
  [['GPT-6.2 Astra', 'OpenAI', 62], ['Gemini 4 Neon', 'Google', 61], ['Claude Opus 5.5', 'Anthropic', 59], ['Mistral Large 4', 'Mistral', 26]].forEach(([m, who, v], i) => {
    const cx = 1060 + i * 212, b = Bar(c.el, g, cx - 58, base - v * pxp, 116, v * pxp, 400 + i * 9), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    const nm = T(c.el, cx - 106, base + 14, 212, 'p s', m, { delay: t0, align: 'center', size: 23 }); nm.style.fontWeight = '700';
    els.push(...b.els, nm, T(c.el, cx - 100, base - v * pxp - 70, 200, 'big', String(v), { delay: end, align: 'center', size: 54 }), T(c.el, cx - 106, base + 46, 212, 'p s grey', who, { delay: t0, align: 'center', size: 22 }));
    t0 += .7; last = end;
  });
  els.push(T(c.el, 960, base + 104, 870, 'p s grey', bt.extra[0], { delay: 1.8, size: 22 }), T(c.el, 960, base + 186, 870, 'src', bt.extra[1], { delay: 1.8 }));
  D.quotes.bench.forEach((q, i) => els.push(delay(Slip(col, q.q, q.who, 640, [-1.0, .8][i], 140 + i), last + .3 + i * 1.3)));
  c.set = () => els.forEach(x => on(x));
}
/* shadow IT: a smaller drawing beside the three risks */
{
  const c = Comp('shadow', PARTS[3], 1, { notes: [N('4.5')] });
  const bt = B('4.5'), d = Drawing(c.el, 'n2_shadow', 560, 150, 1300);
  const els = [T(c.el, 92, 250, 700, 'label', 'Shadow IT', { delay: .2 }),
    T(c.el, 92, 292, 720, 'h', 'Private subscriptions put research data *at risk* and make access unequal.', { delay: .4 })];
  [bt.small, ...bt.extra].forEach((r, i) => els.push(T(c.el, 92, 548 + i * 124, 60, 'big', String(i + 1), { delay: 2.4 + i * 1.6, size: 46 }), T(c.el, 152, 554 + i * 124, 620, 'p s', r, { delay: 2.4 + i * 1.6 })));
  delay(d.red.all, 1.8);
  c.set = () => { on(d.el); on(d.red.all); els.forEach(x => on(x)); };
}
/* other universities */
{
  const c = Comp('others', PARTS[3], 1, { notes: [N('4.6')] });
  const T6 = Object.fromEntries(D.table6.map(r => [r.name, r])), bt = B('4.6');
  const els = [T(c.el, 92, 196, 900, 'label', 'Other universities', { delay: .2 }),
    T(c.el, 92, 236, 1700, 'h m', bt.headline.replace('leading models', '*leading models*'), { delay: .4 })];
  const hA = T(c.el, 92, 378, 840, 'p colh', bt.small, { delay: 1.0 }), hA2 = T(c.el, 92, 416, 820, 'p s grey', bt.extra[0], { delay: 1.1, size: 21 }), hB = T(c.el, 1010, 378, 820, 'p colh', bt.extra[1], { delay: 1.3 });
  els.push(hA, hA2, hB);
  let card = null;
  const showCard = (r, x, y) => {
    if (card) card.remove(); card = h('div', { class: 'card' }, c.el); pos(card, Math.min(x, W - 640), Math.min(y, H - 300));
    h('b', { text: r.name }, card); h('div', { text: r.tools }, card); h('div', { text: r.access, style: { color: 'var(--grey)', marginTop: '8px' } }, card);
    const x2 = h('span', { class: 'x', text: '×' }, card); x2.onclick = ev => { ev.stopPropagation(); card.remove(); card = null; };
  };
  c.el.addEventListener('click', ev => { if (card && !card.contains(ev.target) && !ev.target.closest('.inst')) { card.remove(); card = null; } });
  const Y0 = 488, DY = 62;      // names only; the details of Table 6 open on a click
  const inst = (list, x, d0) => list.forEach(([name, desc], i) => {
    const e = delay(h('div', { class: 'inst' }, c.el), d0 + i * .3); pos(e, x, Y0 + i * DY, 820);
    h('div', { class: 'n', text: name.replace(' (Faculty of Governance and Global Affairs)', ' (FGGA)') }, e);
    e.onclick = ev => { ev.stopPropagation(); showCard(T6[name], x + 40, Y0 + i * DY + 50); }; els.push(e);
  });
  inst([['Tilburg University', 'Own platform Tilly, with models of OpenAI, Anthropic, and Mistral'], ['University of Amsterdam', 'Own platform UvA AI Chat'], ['Utrecht University', 'Own platform UU AI-Chat'], ['Wageningen University', 'WUR AI Chat, adapted from Amsterdam'], ['Erasmus University Rotterdam', 'Platform Desidera, in beta'], ['Leiden University (Faculty of Governance and Global Affairs)', 'Secure tool LUChat']], 92, 1.5);
  inst([['Copenhagen Business School', '500 licences for ChatGPT Edu'], ['University of Mannheim', 'ChatGPT after a learning module'], ['Lund University', 'ChatGPT Edu for researchers and teachers'], ['Harvard University', 'AI sandbox with models of OpenAI, Anthropic, and Google'], ['Wharton School', 'ChatGPT Edu and Claude']], 1010, 1.7);
  const g = chartSvg(c.el), rule = Ink(g, [[92, 924], [1828, 924]], 77, 'thin'); delay(rule, 4.0); els.push(rule);
  const ug = delay(h('div', { class: 'inst' }, c.el), 4.4); pos(ug, 92, 942, 1700); els.push(ug);
  h('span', { class: 'n red', text: 'University of Groningen' }, ug); h('span', { class: 'd', text: '   Mistral Vibe through the university licence, and its own AI platform in preparation', style: { fontSize: '24px', color: 'var(--grey)' } }, ug);
  ug.onclick = ev => { ev.stopPropagation(); showCard(T6['University of Groningen'], 400, 700); };
  c.set = () => els.forEach(x => on(x));
}

/* part 5: what the faculty should do. First why the report gives no advice on particular tools */
Divider(5, '5.0');
{
  const c = Comp('shelf', PARTS[4], 1, { notes: [N('5.1')] });
  const g = chartSvg(c.el), base = 780, pxp = 6.4, bt = B('5.1');
  const st = Stack(c.el, 92, 236, 800);
  const els = [St(st, 'label', 'A field that changes quickly', { delay: .2 }), St(st, 'h m', bt.headline.replace('no advice on particular AI tools', '*no advice on particular AI tools*'), { delay: .4, mt: 18 }),
    St(st, 'p', markNum(bt.small), { delay: 1.4, mt: 34 })];
  const bl = Ink(g, [[1040, base], [1820, base]], 13); delay(bl, 1.8); els.push(bl);
  let t0 = 2.3, last = 0, lastV = 0;
  [['After 6 months', 64], ['After 1 year', 47], ['After 2 years', 31]].forEach(([nm, v], i) => {
    const cx = 1170 + i * 260, b = Bar(c.el, g, cx - 70, base - v * pxp, 140, v * pxp, 600 + i * 7), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    els.push(...b.els, T(c.el, cx - 100, base - v * pxp - 70, 200, 'big', v + '%', { delay: end, align: 'center', size: 54 }), T(c.el, cx - 120, base + 16, 240, 'p s grey', nm, { delay: t0, align: 'center', size: 23 }));
    t0 += .7; last = end;
  });
  els.push(T(c.el, 1040, base + 70, 780, 'src', bt.extra[4], { delay: 2.0 }));
  els.push(St(st, 'p s', bt.extra[0], { delay: last + .4, mt: 30 }));
  c.set = () => els.forEach(x => on(x));
}
/* four parts of the ecosystem: one content slide, one column a step */
{
  const ids = ['5.2', '5.3', '5.4', '5.5'];
  const c = Comp('parts', PARTS[4], 5, { notes: [...ids.map(b => N(b)), { beat: '5.2', more: ['5.3', '5.4', '5.5'] }] }); c.full = 4;
  const g = chartSvg(c.el);
  const head = [T(c.el, 92, 196, 900, 'label', 'Four parts of the research ecosystem', { delay: .2 }),
    T(c.el, 92, 236, 1700, 'h m', 'The faculty should strengthen *four parts* of the research ecosystem.', { delay: .4 })];
  const cols = ids.map((id, i) => {
    const bt = B(id), x = 92 + i * 440, e = h('div', { class: 'part' }, c.el); pos(e, x, 352);
    h('div', { class: 'num', text: String(i + 1) }, e); h('div', { class: 'ttl', text: bt.title }, e);
    const bd = h('div', { class: 'body' }, e); bt.body.forEach(t => h('div', { text: t }, bd));
    const wh = h('div', { class: 'when' }, e); h('b', { text: 'When' }, wh); wh.appendChild(document.createTextNode(bt.when));
    const rule = Ink(g, [[x, 334], [x + 400, 334]], 700 + i, 'thin');
    return { e, rule };
  });
  c.set = (k, mode, prev) => {
    head.forEach(x => on(x));
    cols.forEach((o, i) => {
      const all = k === 4, fresh = mode === 'build' && (i === k || (all && prev < 0));
      o.e.style.transitionDelay = o.rule.style.transitionDelay = fresh ? (all ? (1.2 + i * .6) + 's' : prev < 0 ? '1.2s' : '.2s') : '0s';
      on(o.e, i <= k); on(o.rule, i <= k); o.e.classList.toggle('past', !all && i < k);
    });
  };
}
/* timeline */
{
  const c = Comp('timeline', PARTS[4], 1, { notes: [N('5.6')] });
  const g = chartSvg(c.el), y = 520;
  const els = [T(c.el, 92, 200, 900, 'label', 'Timeline', { delay: .2 }),
    T(c.el, 92, 240, 1700, 'h m', 'The faculty can take the first steps in the *first half of 2027*.', { delay: .4 })];
  const ln = Ink(g, [[150, y], [1770, y]], 61); ln.style.transitionDuration = '2.0s'; delay(ln, 1.2); els.push(ln);
  [['As soon as possible', ['The Faculty Board evaluates whether Mistral Vibe is worth its costs.', 'Researchers may pay for AI tools from their research budgets.', 'A short procedure records which tool is used for which data.']],
   ['Before March 2027', ['The Faculty Board asks the university to assess the commercial AI tools that most researchers use.', 'An AI coordinator and a contact person in each department start.']],
   ['From 1 July 2027', ['Every researcher who wants it gets approved access to the leading models after a short training, PhD candidates first.']],
   ['2027–2028', ['PhD candidates follow an obligatory course on responsible AI use.']],
   ['End of 2027', ['The working group updates the report and writes FEB guidelines with the research staff.']]].forEach(([when, what], i) => {
    const cx = 230 + i * 365, d0 = 1.8 + i * .7;
    const dot = delay(h('div', { class: 'dot' }, c.el), d0); pos(dot, cx - 14, y - 14, 28, 28);
    const e = delay(h('div', { class: 'tl' }, c.el), d0 + .1); pos(e, cx - 170, y - 92, 340); h('div', { class: 'when', text: when }, e);
    const w2 = delay(h('div', { class: 'tl' }, c.el), d0 + .3); pos(w2, cx - 170, y + 40, 340); const wd = h('div', { class: 'what' }, w2); what.forEach(t => h('div', { text: t }, wd));
    els.push(dot, e, w2);
  });
  const btn = delay(h('button', { class: 'btn', text: 'All 15 recommendations' }, c.el), 5.6); pos(btn, 1500, 930); btn.onclick = ev => { ev.stopPropagation(); showTable(); }; els.push(btn);
  c.set = () => els.forEach(x => on(x));
}

/* conclusion: the opening drawing returns, now with the four parts around the researcher; then the end card */
{
  const c = Comp('close', ['Conclusion', ''], 2, { notes: [N('6.1'), N('7')] });
  const d = Drawing(c.el, 'n9_lost_a', 220, -40, 1700);
  const lab = T(c.el, 92, 250, 640, 'label', 'Conclusion', { delay: .2 });
  const hh = T(c.el, 92, 292, 640, 'h', 'The faculty should strengthen the *research ecosystem* around its researchers.', { delay: .4 });
  const ring = Ring(c, [['Tools', -125, 200], ['Training', -55, 240], ['Coordinator', 55, 300], ['Guidelines', 125, 260]], 1.4);
  const end = [T(c.el, 92, 330, 640, 'h xl', 'AI in research at *FEB*', { delay: .5 }),
    T(c.el, 92, 560, 560, 'p', B('7').small, { delay: 1.1 }),
    T(c.el, 92, 690, 560, 'p s grey', 'Faculty of Economics and Business, University of Groningen', { delay: 1.5 }),
    T(c.el, 92, 1000, 640, 'credit', B('7').extra[0], { delay: 1.9 })];
  delay(d.red.all, .4);
  c.set = k => { on(d.el); on(d.red.all); on(lab, k === 0); on(hh, k === 0); ring.forEach(x => on(x, k === 0)); end.forEach(x => on(x, k === 1)); };
}

/* ---------- the engine ---------- */
/* the full version shows every step; the short version selects steps (a third element 'all' highlights the whole beat in the notes) */
const CUTS = {
  short: [['title'], ['intro', [1]], ['survey'], ['tensions', [0, 4, 8, 12, 16, 17], 'all'], ['pay'], ['voices'], ['mistral'], ['bench'], ['shadow'], ['others'], ['parts', [4]], ['timeline'], ['close', [0, 1]]]
};
const byId = Object.fromEntries(COMPS.map(c => [c.id, c]));
const rail = document.getElementById('rail'), chapEl = document.getElementById('chapter'), countEl = document.getElementById('count'), chrome = document.getElementById('chrome');
let cut = new URLSearchParams(location.search).has('short') ? 'short' : 'full', STEPS = [], CHAPTERS = [], railSegs = [];
const chapterOf = i => STEPS[i].c.chapter(STEPS[i].k) || '';
function build() {
  STEPS = [];
  if (CUTS[cut]) CUTS[cut].forEach(([id, ks, all]) => { const c = byId[id]; (ks || [...Array(c.full || c.n).keys()]).forEach(k => STEPS.push({ c, k, note: all ? { beat: c.notes[k].beat } : c.notes[k] })); });
  else COMPS.forEach(c => { for (let k = 0; k < (c.full || c.n); k++) STEPS.push({ c, k, note: c.notes[k] }); });
  CHAPTERS = []; STEPS.forEach((_, i) => { const ch = chapterOf(i); if (ch && !CHAPTERS.includes(ch)) CHAPTERS.push(ch); });
  rail.innerHTML = '';
  railSegs = CHAPTERS.map(ch => { const dv = h('div', { title: ch }, rail); h('i', {}, dv); dv.onclick = () => go(STEPS.findIndex((_, i) => chapterOf(i) === ch)); return dv; });
  document.querySelectorAll('.btn.choice').forEach((b, i) => b.classList.toggle('cur', (i ? 'short' : 'full') === cut));
}
build();
/* the title slide is the first step of both versions, so a choice rebuilds the steps and moves on from there */
function choose(c2) {
  if (c2 !== cut) { cut = c2; build(); history.replaceState(null, '', location.pathname + (cut === 'short' ? '?short' : '') + '#1'); }
  go(1);
}
const partNo = ch => { const n = PARTS.indexOf(ch); return n >= 0 ? (n + 1) + ' · ' : ''; };
let cur = -1, t0 = null, calmTimer = null;

function reset(c) { c.clear(); c.el.classList.add('jump'); c.el.querySelectorAll('.on').forEach(e => e.classList.remove('on')); void c.el.offsetWidth; c.el.classList.remove('jump'); }
function go(i, opt = {}) {
  i = clamp(i, 0, STEPS.length - 1); if (i === cur) return;
  const mode = opt.instant ? 'instant' : (i === cur + 1 ? 'build' : 'calm');
  const prev = STEPS[cur], next = STEPS[i], same = prev && prev.c === next.c;
  clearTimeout(calmTimer); stage.classList.remove('calm', 'jump');
  if (mode !== 'build') stage.classList.add(mode === 'instant' ? 'jump' : 'calm');
  if (!same) { if (prev) { prev.c.clear(); prev.c.el.classList.remove('on'); } reset(next.c); next.c.el.classList.add('on'); if (next.c.enter) next.c.enter(); }
  next.c.set(next.k, mode, same ? prev.k : -1);
  if (mode !== 'build') { void stage.offsetWidth; calmTimer = setTimeout(() => stage.classList.remove('calm', 'jump'), 700); }
  const ch = chapterOf(i); chapEl.textContent = partNo(ch) + ch; chrome.style.visibility = ch ? 'visible' : 'hidden';
  railSegs.forEach((sg, j) => { const idx = STEPS.map((_, n) => n).filter(n => chapterOf(n) === CHAPTERS[j]); sg.firstChild.style.width = (100 * idx.filter(n => n <= i).length / idx.length) + '%'; });
  countEl.textContent = (i + 1) + ' / ' + STEPS.length;
  cur = i; history.replaceState(null, '', '#' + (i + 1));
  if (t0 === null && i > 0) t0 = Date.now();
  renderNotes();
}
window.go = go;

/* speaker notes (N) and presenter window (P) */
const notesEl = document.getElementById('notes');
function notesHTML(i) {
  const st = STEPS[i]; if (!st) return ''; const n = st.note || {}, b = D.beats[n.beat]; if (!b) return '';
  const all = [b, ...(n.more || []).map(x => D.beats[x])].flatMap(x => x.sentences);
  const sens = all.length ? all : ['(No narration: let the picture speak.)'];
  return `<div class="meta">Step ${i + 1} of ${STEPS.length} · beat ${n.beat}${chapterOf(i) ? ' · ' + chapterOf(i) : ''}</div><div>${sens.map((x, j) => `<span class="s${!n.hl || n.hl.includes(j) ? ' hl' : ''}">${x}</span>`).join(' ')}</div>`;
}
function nextLine(i) { const st = STEPS[i + 1]; if (!st) return 'End of the presentation.'; const n = st.note, b = D.beats[n.beat]; return 'Next: ' + (n.hl ? n.hl.map(j => b.sentences[j]).join(' ') : (b.sentences[0] || '(silent)')); }
let pw = null;
function renderNotes() {
  if (!notesEl.hidden) notesEl.innerHTML = notesHTML(cur) + `<div class="next">${nextLine(cur)}</div>`;
  if (pw && !pw.closed) { pw.document.getElementById('cur').innerHTML = notesHTML(cur); pw.document.getElementById('nxt').textContent = nextLine(cur); }
}
function openPresenter() {
  pw = window.open('', 'feb-presenter', 'width=1000,height=760');
  if (!pw) { alert('Please allow pop-ups to open the presenter window.'); return; }
  pw.document.open();
  pw.document.write(`<!doctype html><html><head><title>Presenter · AI in research at FEB</title><style>
    body{margin:0;padding:28px 36px;background:#f6f3ec;color:#1D1D1B;font-family:'Source Serif 4',Georgia,serif;}
    #bar{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;font-size:18px;color:#5F5F5A}
    #clock{font-size:34px;font-weight:700;color:#9E152F} button{font:inherit;font-size:20px;padding:6px 16px;margin-left:8px;border:2px solid #9E152F;background:none;color:#9E152F;cursor:pointer}
    .meta{font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#5F5F5A;font-weight:700;margin-bottom:10px}
    #cur{font-size:29px;line-height:1.5} .s{color:#a29f97} .s.hl{color:#1D1D1B}
    #nxt{margin-top:26px;font-size:19px;color:#5F5F5A;border-top:1px solid #d8d3c8;padding-top:14px}</style></head>
    <body><div id="bar"><span id="clock">0:00</span><span><button id="b1">‹ Back</button><button id="b2">Next ›</button></span></div><div id="cur"></div><div id="nxt"></div></body></html>`);
  pw.document.close(); pw.document.addEventListener('keydown', onKey);
  pw.document.getElementById('b1').onclick = () => go(cur - 1); pw.document.getElementById('b2').onclick = () => go(cur + 1);
  renderNotes();
}
setInterval(() => { if (pw && !pw.closed && t0) { const s2 = Math.floor((Date.now() - t0) / 1000); pw.document.getElementById('clock').textContent = Math.floor(s2 / 60) + ':' + String(s2 % 60).padStart(2, '0'); } }, 1000);

const overlay = document.getElementById('overlay');
function showTable() {
  overlay.innerHTML = `<span class="close">Close ×</span><h2>Recommendations for the Faculty Board</h2><div class="sub">Table 1 of the interim report, from the most urgent to the latest. Proposals until the Faculty Board decides.</div>
    <table><tr><th>No.</th><th>What</th><th>Who</th><th>When</th></tr>${D.table1.map(r => `<tr><td>${r.no}</td><td>${r.what}</td><td>${r.who}</td><td>${r.when}</td></tr>`).join('')}</table>`;
  overlay.hidden = false; overlay.querySelector('.close').onclick = () => { overlay.hidden = true; };
}
function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
  if (!overlay.hidden && (k === 'Escape' || k === 't' || k === 'T')) { overlay.hidden = true; return; }
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); go(cur - 1); }
  else if (k === 'Home') go(0); else if (k === 'End') go(STEPS.length - 1);
  else if (k === 'n' || k === 'N') { notesEl.hidden = !notesEl.hidden; renderNotes(); }
  else if (k === 'p' || k === 'P') openPresenter();
  else if (k === 't' || k === 'T') showTable();
  else if (k === 'h' || k === 'H') chrome.classList.toggle('hide');
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === '?') { const hp = document.getElementById('help'); hp.hidden = !hp.hidden; }
  else if (k === 'Escape') document.getElementById('help').hidden = true;
}
document.addEventListener('keydown', onKey);
let acc = 0, lastWheel = 0;
window.addEventListener('wheel', e => {
  if (!overlay.hidden || e.target.closest('#notes')) return; e.preventDefault();
  acc += e.deltaY + e.deltaX; const now = Date.now();
  if (Math.abs(acc) > 70 && now - lastWheel > 700) { go(cur + (acc > 0 ? 1 : -1)); lastWheel = now; acc = 0; }
  if (now - lastWheel > 1200) acc *= .5;
}, { passive: false });
let tx = null, ty = null;
window.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
window.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) > 50) go(cur + ((Math.abs(dx) > Math.abs(dy) ? -dx : -dy) > 0 ? 1 : -1)); tx = null; });
document.getElementById('next').onclick = () => go(cur + 1); document.getElementById('prev').onclick = () => go(cur - 1);
function toggleFull() { if (!document.fullscreenElement) (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement); else document.exitFullscreen(); }
const fsBtn = document.getElementById('fs');
if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) fsBtn.hidden = true;
fsBtn.onclick = toggleFull; document.addEventListener('fullscreenchange', () => document.body.classList.toggle('fs', !!document.fullscreenElement));

function fit() { const z = Math.min(innerWidth / W, innerHeight / H); stage.style.zoom = z; document.body.style.backgroundSize = (1536 * z) + 'px'; }
addEventListener('resize', fit); fit();
const start = clamp((parseInt(location.hash.slice(1), 10) || 1) - 1, 0, STEPS.length - 1);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => go(start, { instant: start > 0 }));
})();
