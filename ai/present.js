/* AI in research at FEB: interactive version 8 in the ink-on-paper look (7 December 2026).
   One presentation in six numbered parts and a conclusion; each part opens with a divider. The survey results come
   before the three tensions, each tension ends with the proposal and the recommendations that the working group advises
   the Faculty Board to adopt, part 5 shows the six most urgent of the fifteen recommendations, the AI coordinator, and
   the costs against the costs of the current situation and the benefits of the leading models, and part 6
   looks at the years after 2027, when the quality of research can improve through AI. Version 8 follows the report of 7 December
   (three tensions in a new order, advice instead of decisions); version 7 shortened version 6.
   Each composition (comp) declares its steps; set(k) puts every element into its state for step k. A step forward builds
   that state; a step back or a jump fades calmly to it (the .calm class), so that moving both ways behaves the same.
   Text fades in whole blocks. Bars reveal a fixed watercolour texture at one constant speed. */
(() => {
'use strict';
const D = window.DATA;
const NS = 'http://www.w3.org/2000/svg';
const stage = document.getElementById('stage'), comps = document.getElementById('comps');
const W = 1920, H = 1080, AS = window.ASSET || '';
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
/* the numbers of the recommendations in a decision line are red, so that they match the timeline */
const decide = t => { const [a, b] = t.split(' in Table'); return esc(a).replace(/\d+/g, '<span class="red">$&</span>') + (b != null ? ' in Table' + esc(b) : ''); };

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
function Ink(g, pts, seed, cls = '', amp = 1) { return s('path', { d: wobble(pts, seed, amp), class: 'ink ' + cls, pathLength: 1 }, g); }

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
/* a numbered line in a column, one below the other (the most urgent recommendations, the coordinator’s tasks, the
   strategic questions), instead of columns from left to right (Joost, 2 December 2026) */
function NumLine(stack, no, text, cls, opt) {
  const e = St(stack, 'num2' + (cls ? ' ' + cls : ''), '', opt);
  h('span', { class: 'n', text: String(no) }, e); h('span', { class: 'tx', html: rich(text) }, e);
  e.dataset.d = opt.delay ?? 0; return e;
}
/* each element keeps its entrance delay in data-d, so that a later step can change it at once */
const keepDelay = (els, fresh) => els.forEach(x => { x.style.transitionDelay = fresh ? x.dataset.d + 's' : '0s'; });

/* a slide with little text uses the height of the stage: more space between its blocks and a somewhat lower start */
function breathe(c, st, blocks, cap, bottom = 940) {
  c.enter = () => {
    if (st.dataset.done) return; st.dataset.done = 1;
    const free = () => bottom - st.offsetTop - st.offsetHeight; if (free() < 40) return;
    const add = Math.min(cap, free() * .6 / blocks.length);
    blocks.forEach(e => { e.style.marginTop = (parseFloat(getComputedStyle(e).marginTop) + add) + 'px'; });
    st.style.top = (st.offsetTop + Math.round(clamp(free() * .3, 0, 60))) + 'px';
  };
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
  const ring = Ink(g, (() => { const p = []; for (let i = 0; i <= 74; i++) { const u = i / 74, a = -2.68 + u * Math.PI * 2 * 1.0275, f = .9985 + u * .006; p.push([CX + Math.cos(a) * RX * f, CY + Math.sin(a) * RY * f]); } return p; })(), 21, '', .7);      // the end runs a little past the start, as a hand-drawn ring does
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

/* title: the researcher without direction, and one button to start */
{
  const c = Comp('title', '', 1, { notes: [N('0')] });
  const d = Drawing(c.el, 'n9_lost_a', 220, -40, 1700);
  const t1 = [T(c.el, 92, 330, 700, 'label', 'Interim report · December 2026', { delay: .6 }),
    T(c.el, 92, 378, 640, 'h xl', 'AI in research at *FEB*', { delay: 1.0 }),
    T(c.el, 92, 600, 560, 'p', B('0').small, { delay: 1.8 }),
    T(c.el, 92, 730, 560, 'p s grey', 'Faculty of Economics and Business, University of Groningen', { delay: 2.3 }),
    T(c.el, 92, 994, 1000, 'hint', B('0').extra[0], { delay: 3.2 })];
  const b = delay(h('button', { class: 'btn start', text: B('0').button }, c.el), 2.6); pos(b, 92, 850);
  b.onclick = ev => { ev.stopPropagation(); go(1); }; t1.push(b);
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

/* part 2: how researchers at FEB use AI, how they get access to it, and what concerns them */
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
    T(c.el, 92, 236, 1700, 'h m', B('2.2').headline.replace('programming', '*programming*'), { delay: .4 }),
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
/* paying for AI tools */
{
  const c = Comp('pay', PARTS[1], 1, { notes: [N('2.3')] });
  const g = chartSvg(c.el), x0 = 520, pxp = 11;
  const els = [T(c.el, 92, 250, 900, 'label', 'Paying for AI tools', { delay: .2 }),
    T(c.el, 92, 292, 1300, 'h', B('2.3').headline.replace('own money', '*own money*'), { delay: .4 }),
    T(c.el, 92, 430, 900, 'p s grey', B('2.3').small, { delay: 1.1, size: 24 })];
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
  const c = Comp('voices', PARTS[1], 1, { notes: [N('2.4')] });
  const CX = 478, CY = 376, CW = 1044.5, CH = CW * 2 / 3;
  const d = Drawing(c.el, 'crowd30b', CX, CY, CW, {});
  const figs = (D.crowd || []).map(b => { const im = h('img', { src: `${AS}assets/img/crowd_r${String(b.i).padStart(2, '0')}.webp`, class: 'r fig', alt: '' }, d.el); Object.assign(im.style, { left: b.x * 100 + '%', top: b.y * 100 + '%', width: b.w * 100 + '%', height: b.h * 100 + '%' }); return im; });
  const st = T(c.el, 92, 196, 740, 'h', 'Many researchers want the faculty to pay for their AI tools.', { delay: .4, size: 48 });
  const st2 = T(c.el, 92, 330, 700, 'p', '*67%* of all respondents call access to good AI tools through the university extremely useful.', { delay: 1.6 });
  const SPK = [20, 2, 6, 29, 15, 18, 23, 9], T0 = [3.4, 6.2, 8.6, 10.8, 12.3, 13.5, 14.4, 15.2], ROT = [-.8, .7, .5, -.6, .6, -.7, .4, -.5];
  const COLS = { A: [870, 104, 440], B: [1370, 104, 440], L: [96, 446, 400] }, WHERE = ['A', 'B', 'A', 'B', 'L', 'L', 'B', 'L'];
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
  const c = Comp('mistral', PARTS[1], 1, { notes: [N('2.5')] });
  const g = chartSvg(c.el), x0 = 330, pxp = 7.2;
  const els = [T(c.el, 92, 250, 800, 'label', 'Mistral', { delay: .2 }),
    T(c.el, 92, 292, 880, 'h', 'Few researchers use *Mistral Vibe*, which is the AI tool that the university offers.', { delay: .4 }),
    T(c.el, 92, 512, 700, 'p s grey', B('2.5').small, { delay: 1.1, size: 24 })];
  const ax = Ink(g, [[x0, 570], [x0, 900]], 8); delay(ax, 1.5); els.push(ax);
  let t0 = 2.0, last = 0, lastV = 0;
  [['ChatGPT', 70], ['Claude', 68], ['Mistral Vibe', 21]].forEach(([name, v], i) => {
    const y = 594 + i * 102, b = Bar(c.el, g, x0, y, v * pxp, 58, 300 + i * 13, true), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    els.push(...b.els, T(c.el, 72, y + 8, 240, 'p', name, { delay: t0, align: 'right' }), T(c.el, x0 + v * pxp + 18, y - 4, 200, 'big', v + '%', { delay: end, size: 54 }));
    els[els.length - 2].style.fontWeight = '700'; t0 += .7; last = end;
  });
  els.push(T(c.el, 92, 900, 900, 'p s grey', B('2.5').extra[3], { delay: last + .3, size: 24 }));      // the licences of the faculty
  const COLS = [[1060, 168, 380], [1480, 214, 360]], cols = COLS.map(([x, y]) => pos(h('div', { class: 'col' }, c.el), x, y));
  D.quotes.mistral.forEach((q, i) => { const sl = delay(Slip(cols[i % 2], q.q, q.who, COLS[i % 2][2], [-1.2, 1.0, .8, -.9][i], 120 + i), last + .3 + i * 1.3); if (i >= 2) sl.style.marginTop = '26px'; els.push(sl); });
  c.set = () => els.forEach(x => on(x));
}
/* an independent index: why respondents want the leading models */
{
  const c = Comp('bench', PARTS[1], 1, { notes: [N('2.6')] });
  const g = chartSvg(c.el), base = 770, pxp = 6.8, bt = B('2.6');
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
/* the concerns that respondents chose most often: each concern above its bar, so that long names stay on one line */
{
  const c = Comp('concerns', PARTS[1], 1, { notes: [N('2.7')] });
  const g = chartSvg(c.el), bt = B('2.7'), x0 = 92, pxp = 24;
  const els = [T(c.el, 92, 196, 900, 'label', 'Concerns', { delay: .2 }),
    T(c.el, 92, 236, 1700, 'h m', bt.headline.replace('loss of research skills', '*loss of research skills*'), { delay: .4 }),
    T(c.el, 92, 324, 1400, 'p s grey', bt.small, { delay: 1.1, size: 24 })];
  let t0 = 1.8, lastV = 0;
  bt.extra.forEach((x, i) => {
    const [, name, val] = x.match(/^(.*) (\d+)%$/), v = +val, y = 404 + i * 128;
    const b = Bar(c.el, g, x0, y + 44, v * pxp, 46, 500 + i * 13, true), end = (lastV = Math.max(b.at(t0), lastV + .45));   // values appear in the order of the bars
    els.push(T(c.el, x0, y, 1600, 'p', name, { delay: t0, size: 28 }), ...b.els, T(c.el, x0 + v * pxp + 22, y + 40, 200, 'big', v + '%', { delay: end, size: 54 }));
    t0 += .7;
  });
  c.set = () => els.forEach(x => on(x));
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

/* part 3: three tensions, in the order of the report of 7 December 2026. Overview, then each tension with the drawing on
   the right and the text column on the left; the fourth step of a tension adds the proposal and the recommendations
   that the working group advises the Faculty Board to adopt */
Divider(3, '3.0');
{
  const TN = [['t4d_sovereign', '3.2'], ['t3f_learn', '3.3'], ['t2o_delegate', '3.4']];
  const HL = { '3.2': [[0, 1], [2, 3], [4], [5, 6, 7]], '3.3': [[0], [1], [1, 2, 3], [4, 5, 6]], '3.4': [[0, 1], [2], [3, 4], [5, 6, 7]] };
  const NT = TN.length;
  const notes = [N('3.1')]; TN.forEach(([, b]) => HL[b].forEach(hl => notes.push(N(b, hl))));
  const c = Comp('tensions', PARTS[2], 1 + 4 * NT, { notes });
  const CW = 560, VIS = .25, cell = i => { const col = i % 2, row = Math.floor(i / 2), bx = (i === 2 && NT === 3) ? 990 : 680 + col * 620, by = 236 + row * 364; return [bx, by - VIS * CW * 2 / 3, CW, by]; };
  const ZX = 930, ZW = 900, ZY = 236 - VIS * ZW * 2 / 3;
  const dr = TN.map(([n], i) => { const [x, y, w] = cell(i), d = Drawing(c.el, n, x, y, w, { l: 'inset(0 50% 0 0)', r: 'inset(0 0 0 50%)' }); d.el.style.clipPath = `inset(${VIS * 100}% 0 0 0)`; return d; });
  const names = TN.map(([, b], i) => { const [x, , w, by] = cell(i), t = T(c.el, x, by + (1 - VIS) * CW * 2 / 3 + 12, w, 'p', '', { delay: .8 + i * .3, align: 'center' }); t.innerHTML = vs(B(b).headline); t.style.fontWeight = '700'; return t; });
  const ov = Stack(c.el, 92, 236, 520), ovEls = [St(ov, 'label', 'Three tensions', { delay: .2 }), St(ov, 'h m', B('3.1').headline.replace('three tensions', '*three tensions*'), { delay: .4, mt: 18 }), St(ov, 'p s', B('3.1').small, { delay: 1.4, mt: 30 })];
  const cols = TN.map(([, b], i) => {
    const bt = B(b), st = Stack(c.el, 92, 236, 740);
    const lab = St(st, 'label', `Tension ${i + 1} of ${NT}`), title = St(st, 'h', '', { mt: 14 }); title.innerHTML = vs(bt.headline);
    const def = St(st, 'p', bt.def, { mt: 22 });
    const side = (l, t) => { const e = St(st, 'side', '', { mt: 34 }); h('div', { class: 'mini', text: l }, e); h('div', { class: 'stxt', html: rich(markNum(t)) }, e); return e; };
    const A = side(bt.left_label, bt.left), Bs = side(bt.right_label, bt.right);
    const ps = Stack(c.el, ZX, 706, ZW), pl = St(ps, 'label', 'The working group proposes'), pp = St(ps, 'p prop', bt.proposal, { mt: 10 });
    const pd = St(ps, 'p decide', '', { mt: 14 }); pd.innerHTML = decide(bt.decision);
    const P = [pl, pp, pd];
    if (b === '3.4') P.push(Grid2(c.el, 92, 808, 230));    // the faint 2 × 2 of the PhD workshop beside delegation vs control, which is what the course teaches (Joost, 7 December 2026)
    return { head: [lab, title, def], A, B: Bs, P };
  });
  const tOf = k => (k >= 1 && k <= 4 * NT ? Math.floor((k - 1) / 4) : -1);
  const place = (i, z) => { if (z) dr[i].place(ZX, ZY, ZW); else { const [x, y, w] = cell(i); dr[i].place(x, y, w); } };
  const PD = [0, .3, 1.5, 2.1];      // the label, the proposal, the decision line, and the faint 2 × 2
  c.set = (k, mode, prev) => {
    c.clear();
    const t = tOf(k), sub = t >= 0 ? (k - 1) % 4 : -1, overview = t < 0, prevT = tOf(prev);
    const newT = mode === 'build' && t >= 0 && t !== prevT, hop = newT && prevT >= 0;      // entering a tension; from one tension to the next
    const enter = newT ? (hop ? 3.4 : 1.8) : .25;                                            // text waits until the drawing has arrived
    ovEls.forEach(x => on(x, k === 0)); names.forEach(n => on(n, overview));
    cols.forEach((o, i) => {
      const me = i === t;
      o.head.forEach((x, j) => { if (me && newT) delay(x, enter + j * .35); on(x, me); });
      const late = me && newT ? enter + 1.2 : .25;
      delay(o.A, late); delay(o.B, late + (newT ? .9 : 0)); o.P.forEach((x, j) => delay(x, late + (newT ? 1.8 : 0) + PD[j]));
      on(o.A, me && sub >= 1); o.A.classList.toggle('dim', me && sub === 2 && !newT); on(o.B, me && sub >= 2); o.P.forEach(x => on(x, me && sub === 3));
    });
    dr.forEach((d, i) => {
      on(d.red.l, i === t && sub >= 1); on(d.red.r, i === t && sub >= 2);
      d.red.l.classList.toggle('dim', i === t && sub === 2);    // the first side steps back while the other side speaks
      d.red.l.style.transitionDelay = d.red.r.style.transitionDelay = '0s';
      d.el.style.transitionDelay = (prev < 0 && mode === 'build') ? (.4 + i * .35) + 's' : '0s';
    });
    const apply = () => dr.forEach((d, i) => { on(d.el, overview || i === t); place(i, i === t); });
    if (hop) {      // back to the overview, then into the next tension
      dr.forEach((d, i) => { d.el.classList.add('quick'); on(d.el); place(i, false); });
      c.later(apply, 1.6);
    } else { dr.forEach(d => d.el.classList.toggle('quick', prev >= 0)); apply(); }
  };
}

/* part 4: access to AI tools. Shadow IT first: the three risks, then why forbidding would not remove them */
Divider(4, '4.0');
{
  const c = Comp('shadow', PARTS[3], 2, { notes: [N('4.1'), N('4.2')] });
  const bt = B('4.1'), b2 = B('4.2'), d = Drawing(c.el, 'n2_shadow', 560, 150, 1300);
  const st = Stack(c.el, 92, 250, 720);
  const head = [St(st, 'label', 'Shadow IT', { delay: .2 }), St(st, 'h', bt.headline.replace('at risk', '*at risk*'), { delay: .4, mt: 13 }),
    St(st, 'p s', bt.small, { delay: 1.6, mt: 24 })];
  const RY = 636;      // the three risks, and in the second step the two sentences in their place
  const OFF = [0, 140, 240];   // the first risk takes three lines since it explains the data processing agreement
  const risks = bt.extra.flatMap((r, i) => [T(c.el, 92, RY + OFF[i], 60, 'big', String(i + 1), { delay: 2.8 + i * 1.6, size: 46 }), T(c.el, 152, RY + 6 + OFF[i], 620, 'p s', r, { delay: 2.8 + i * 1.6 })]);
  const s2 = Stack(c.el, 92, RY, 700), two = [St(s2, 'p', b2.small, { delay: .3 }), St(s2, 'p prop', b2.extra[0], { delay: 1.8, mt: 26 })];
  delay(d.red.all, 1.8);
  c.set = k => { on(d.el); on(d.red.all); head.forEach(x => on(x)); risks.forEach(x => on(x, k === 0)); two.forEach(x => on(x, k === 1)); };
}
/* other universities */
{
  const c = Comp('others', PARTS[3], 1, { notes: [N('4.3')] });
  const T6 = Object.fromEntries(D.table6.map(r => [r.name, r])), bt = B('4.3');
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
  const inst = (list, x, d0) => list.forEach((name, i) => {
    const e = delay(h('div', { class: 'inst', role: 'button', tabindex: '0' }, c.el), d0 + i * .3); pos(e, x, Y0 + i * DY, 820);
    h('div', { class: 'n', text: name.replace(' (Faculty of Governance and Global Affairs)', ' (FGGA)') }, e);
    e.onclick = ev => { ev.stopPropagation(); showCard(T6[name], x + 40, Y0 + i * DY + 50); }; els.push(e);
  });
  inst(['Tilburg University', 'University of Amsterdam', 'Utrecht University', 'Wageningen University', 'Erasmus University Rotterdam', 'Leiden University (Faculty of Governance and Global Affairs)'], 92, 1.5);
  inst(['Copenhagen Business School', 'University of Mannheim', 'Lund University', 'Harvard University', 'Wharton School'], 1010, 1.7);
  const g = chartSvg(c.el), rule = Ink(g, [[92, 880], [1828, 880]], 77, 'thin'); delay(rule, 4.0); els.push(rule);
  const ug = delay(h('div', { class: 'inst', role: 'button', tabindex: '0' }, c.el), 4.4); pos(ug, 92, 898, 1740); ug.style.textWrap = 'balance'; els.push(ug);     // one sentence: “The University of Groningen offers …”
  h('span', { class: 'n red', text: 'The University of Groningen' }, ug); h('span', { class: 'd', text: ' ' + bt.ug, style: { fontSize: '24px', color: 'var(--grey)' } }, ug);
  ug.onclick = ev => { ev.stopPropagation(); showCard(T6['University of Groningen'], 400, 700); };
  c.set = () => els.forEach(x => on(x));
}
/* the AI strategy of the university, which the faculty can influence (Joost, 15 December 2026): three survey figures in a
   row, the argument on shadow IT, and the advice */
{
  const c = Comp('strategy', PARTS[3], 1, { notes: [N('4.4')] });
  const bt = B('4.4'), st = Stack(c.el, 92, 196, 1700);
  const els = [St(st, 'label', 'The AI strategy of the university', { delay: .2 }),
    St(st, 'h m', bt.headline.replace('AI strategy', '*AI strategy*'), { delay: .4, mt: 18 })];
  const rel = e => { e.style.position = 'relative'; return e; };
  const row = h('div', { style: { display: 'flex', gap: '64px', marginTop: '60px' } }, st);
  bt.cols.forEach(([key, text], i) => {
    const one = h('div', { style: { flex: '1 1 0' } }, row), d = 1.4 + i * .7;
    els.push(rel(St(one, 'big', key, { delay: d, size: 96 })), rel(St(one, 'p s', text, { delay: d + .2, mt: 12 })));
  });
  els.push(St(st, 'p', bt.small, { delay: 3.8, mt: 60 }), St(st, 'p prop', bt.extra[0], { delay: 4.8, mt: 34 }));
  breathe(c, st, [row, ...els.slice(-2)], 40);
  c.set = () => els.forEach(x => on(x));
}

/* part 5: what the faculty should do in 2027. First why the report gives no advice on particular tools */
Divider(5, '5.0');
{
  const c = Comp('shelf', PARTS[4], 1, { notes: [N('5.1')] });
  const g = chartSvg(c.el), base = 780, pxp = 6.4, bt = B('5.1');
  const st = Stack(c.el, 92, 236, 800);
  const els = [St(st, 'label', 'A field that changes quickly', { delay: .2 }), St(st, 'h m', bt.headline.replace('no advice', '*no advice*'), { delay: .4, mt: 18 }),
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
/* the recommendations: the working group advises the Faculty Board to adopt fifteen, and the six most urgent stand on a line
   that runs down the right (Joost, 2 December 2026: “Here are the most pressing ones”). One step only: the coordinator
   step looked like a second slide with the same title (Joost, 7 December 2026), so the advice on the coordinator is
   one line on the left */
{
  const c = Comp('recs', PARTS[4], 1, { notes: [N('5.2')] });
  const g = chartSvg(c.el), b1 = B('5.2');
  const st = Stack(c.el, 92, 196, 820);
  const els = [St(st, 'label', 'Recommendations', { delay: .2 }), St(st, 'h m', b1.headline.replace('fifteen recommendations', '*fifteen recommendations*'), { delay: .4, mt: 18 }),
    St(st, 'p', b1.small, { delay: 1.2, mt: 34 }), St(st, 'p', b1.extra[0], { delay: 1.9, mt: 24 }), St(st, 'p decide', b1.decision, { delay: 2.6, mt: 34 })];
  const LX = 1048, R = Stack(c.el, 1090, 236, 738);
  let d0 = 1.5;
  b1.moments.forEach(([when, , items], gi) => {
    const m = St(R, 'mom', when, { delay: d0, mt: gi ? 46 : 0 }); h('span', { class: 'mdot' }, m); els.push(m); d0 += .4;
    items.forEach(([no, x], j) => { els.push(NumLine(R, no, x, '', { delay: d0, mt: j ? 16 : 14 })); d0 += .45; });
    d0 += .25;
  });
  const line = Ink(g, [[LX, 252], [LX, 900]], 63); line.style.transitionDuration = '1.6s'; delay(line, 1.1); els.push(line);
  c.enter = () => { const last = R.lastElementChild; line.setAttribute('d', wobble([[LX, 252], [LX, 236 + last.offsetTop + last.offsetHeight - 14]], 63)); };
  const btn = delay(h('button', { class: 'btn', text: b1.button }, c.el), 2.4); pos(btn, 92, 936); els.push(btn);
  btn.onclick = ev => { ev.stopPropagation(); showTable(); };
  c.set = () => els.forEach(x => on(x));
}
/* costs and benefits on one slide (Joost, 7 December 2026): Table 8 in short with the five necessary recommendations, and
   below it four figures in a row, on what the current situation costs and what the leading models offer; the funding
   sentences are in the narration */
{
  const c = Comp('costs', PARTS[4], 1, { notes: [N('5.4')] });
  const bt = B('5.4');
  const els = [T(c.el, 92, 196, 900, 'label', 'Costs and benefits', { delay: .2 }),
    T(c.el, 92, 236, 1700, 'h m', bt.headline.replace('five recommendations', '*five recommendations*'), { delay: .4 })];
  const money = t => esc(t).replace(/€[\d,]+/g, '<span class="red">$&</span>');
  const html = '<table><tr><th>Necessary recommendation</th><th>Estimate per year</th></tr>' +
    bt.rows.map(([, what, est]) => `<tr><td>${esc(what)}</td><td>${money(est)}</td></tr>`).join('') + '</table>';
  const st = Stack(c.el, 92, 372, 1736);
  const tb = delay(h('div', { class: 't costs', html }, st), 1.2); tb.querySelector('table').style.fontSize = '21px'; els.push(tb);     // smaller than on its own slide, to leave room for the figures
  const rel = e => { e.style.position = 'relative'; return e; };     // blocks inside the nested columns flow like a stack
  const row = h('div', { style: { display: 'flex', gap: '56px', marginTop: '40px' } }, st);
  bt.cols.forEach(([title, items], ci) => {
    const grp = h('div', { style: { flex: '1 1 0' } }, row);
    els.push(rel(St(grp, 'label', title, { delay: 2.0 + ci * 1.4 })));
    const two = h('div', { style: { display: 'flex', gap: '36px', marginTop: '12px' } }, grp);
    items.forEach(([key, text], i) => {
      const one = h('div', { style: { flex: '1 1 0' } }, two), d = 2.3 + ci * 1.4 + i * .5;
      els.push(rel(St(one, 'big', key, { delay: d, size: 50 })), rel(St(one, 'p s', text, { delay: d + .2, mt: 8, size: 22 })));
    });
  });
  const sb = Stack(c.el, 92, 0, 1700); sb.style.top = 'auto'; sb.style.bottom = '104px';     // at a fixed distance above the progress line
  els.push(St(sb, 'src', bt.extra[0], { delay: 4.8 }));
  c.set = () => els.forEach(x => on(x));
}

/* part 6: the years after 2027. What AI means for research itself, then the strategic questions */
Divider(6, '6.0');
{
  const c = Comp('research', PARTS[5], 1, { notes: [N('6.1')] });
  const bt = B('6.1');
  const st = Stack(c.el, 92, 196, 1700);
  const els = [St(st, 'label', 'Research itself', { delay: .2 }),
    St(st, 'h', bt.headline.replace('write a full manuscript', '*write a full manuscript*'), { delay: .4, mt: 18 }),
    St(st, 'src', bt.extra[2], { delay: 1.2, mt: 14 }),
    St(st, 'p', bt.small, { delay: 1.8, mt: 44 })];
  const row = St(st, 'bigrow', '', { delay: 3.0, mt: 30 }); row.innerHTML = `<span class="big">${esc(bt.big)}</span><span class="p">${esc(bt.extra[0])}</span>`;
  els.push(row, St(st, 'p prop', bt.extra[1], { delay: 4.4, mt: 44 }));
  breathe(c, st, els.slice(-3), 40);
  c.set = () => els.forEach(x => on(x));
}
/* the strategic questions, one below the other, and the decision of the Faculty Board */
{
  const c = Comp('questions', PARTS[5], 1, { notes: [N('6.2')] });
  const bt = B('6.2'), st = Stack(c.el, 92, 196, 1560);
  const els = [St(st, 'label', 'Strategic questions', { delay: .2 }),
    St(st, 'h m', bt.headline.replace('strategic questions', '*strategic questions*'), { delay: .4, mt: 18 }),
    ...bt.items.map((x, i) => NumLine(st, i + 1, x, 'wide', { delay: 1.3 + i * .7, mt: i ? 34 : 56 }))];
  const pd = St(st, 'p decide', '', { delay: 4.3, mt: 56 }); pd.innerHTML = decide(bt.decision); els.push(pd);
  breathe(c, st, els.slice(2), 34);
  c.set = () => els.forEach(x => on(x));
}

/* conclusion: the opening drawing returns, now with the four parts around the researcher; then the end card */
{
  const c = Comp('close', ['Conclusion', ''], 2, { notes: [N('7.1'), N('8')] });
  const d = Drawing(c.el, 'n9_lost_a', 220, -40, 1700);
  const st = Stack(c.el, 92, 250, 640);
  const lab = St(st, 'label', 'Conclusion', { delay: .2 });
  const hh = St(st, 'h', 'The faculty should strengthen the *research ecosystem* around its researchers.', { delay: .4, mt: 13 });
  const sm = St(st, 'p s', B('7.1').small, { delay: 3.4, mt: 30 });
  const ring = Ring(c, [['Tools', -125, 200], ['Training', -55, 240], ['Coordinator', 55, 300], ['Guidelines', 125, 260]], 1.4);
  const end = [T(c.el, 92, 330, 640, 'h xl', 'AI in research at *FEB*', { delay: .5 }),
    T(c.el, 92, 560, 560, 'p', B('8').small, { delay: 1.1 }),
    T(c.el, 92, 690, 560, 'p s grey', 'Faculty of Economics and Business, University of Groningen', { delay: 1.5 }),
    T(c.el, 92, 1000, 640, 'credit', B('8').extra[0], { delay: 1.9 })];
  delay(d.red.all, .4);
  c.set = k => { on(d.el); on(d.red.all); [lab, hh, sm].forEach(x => on(x, k === 0)); ring.forEach(x => on(x, k === 0)); end.forEach(x => on(x, k === 1)); };
}

/* ---------- the engine ---------- */
const rail = document.getElementById('rail'), chapEl = document.getElementById('chapter'), countEl = document.getElementById('count'), chrome = document.getElementById('chrome');
const STEPS = [];
COMPS.forEach(c => { for (let k = 0; k < c.n; k++) STEPS.push({ c, k, note: c.notes[k] }); });
const chapterOf = i => STEPS[i].c.chapter(STEPS[i].k) || '';
const CHAPTERS = []; STEPS.forEach((_, i) => { const ch = chapterOf(i); if (ch && !CHAPTERS.includes(ch)) CHAPTERS.push(ch); });
const railSegs = CHAPTERS.map(ch => { const dv = h('div', { title: ch }, rail); h('i', {}, dv); dv.onclick = () => go(STEPS.findIndex((_, i) => chapterOf(i) === ch)); return dv; });
const partNo = ch => { const n = PARTS.indexOf(ch); return n >= 0 ? (n + 1) + ' · ' : ''; };
let cur = -1, t0 = null, calmTimer = null;

function reset(c) { c.clear(); c.el.classList.add('jump'); c.el.querySelectorAll('.on').forEach(e => e.classList.remove('on')); void c.el.offsetWidth; c.el.classList.remove('jump'); }
function go(i, opt = {}) {
  i = clamp(i, 0, STEPS.length - 1); if (i === cur) return;
  const mode = opt.instant ? 'instant' : (i === cur + 1 && !CALM ? 'build' : 'calm');      // no build for viewers who ask their system for less motion
  const prev = STEPS[cur], next = STEPS[i], same = prev && prev.c === next.c;
  clearTimeout(calmTimer); stage.classList.remove('calm', 'jump');
  if (mode !== 'build') stage.classList.add(mode === 'instant' ? 'jump' : 'calm');
  if (!same) { if (comps.contains(document.activeElement)) document.activeElement.blur(); if (prev) { prev.c.clear(); prev.c.el.classList.remove('on'); } reset(next.c); next.c.el.classList.add('on'); if (next.c.enter) next.c.enter(); }
  next.c.set(next.k, mode, same ? prev.k : -1);
  if (mode !== 'build') { void stage.offsetWidth; calmTimer = setTimeout(() => stage.classList.remove('calm', 'jump'), 700); }
  const ch = chapterOf(i); chapEl.textContent = partNo(ch) + ch; chrome.style.visibility = ch ? 'visible' : 'hidden';
  railSegs.forEach((sg, j) => { const idx = STEPS.map((_, n) => n).filter(n => chapterOf(n) === CHAPTERS[j]); sg.firstChild.style.width = (100 * idx.filter(n => n <= i).length / idx.length) + '%'; });
  countEl.textContent = (i + 1) + ' / ' + STEPS.length;
  cur = i; history.replaceState(null, '', location.pathname + '#' + (i + 1));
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
  [['b1', -1], ['b2', 1]].forEach(([id, d]) => { const b = pw.document.getElementById(id); b.onclick = () => { go(cur + d); b.blur(); }; });
  renderNotes();
}
setInterval(() => { if (pw && !pw.closed && t0) { const s2 = Math.floor((Date.now() - t0) / 1000); pw.document.getElementById('clock').textContent = Math.floor(s2 / 60) + ':' + String(s2 % 60).padStart(2, '0'); } }, 1000);

const overlay = document.getElementById('overlay');
function showTable() {
  overlay.innerHTML = `<button class="close">Close ×</button><h2>Recommendations for the Faculty Board</h2><div class="sub">Table 1 of the interim report, from the most urgent to the latest. The working group advises the Faculty Board to adopt them.</div>
    <table><tr><th>No.</th><th>What</th><th>Who</th><th>When</th></tr>${D.table1.map(r => `<tr><td>${r.no}</td><td>${r.what}</td><td>${r.who}</td><td>${r.when}</td></tr>`).join('')}</table>`;
  overlay.hidden = false; overlay.scrollTop = 0; overlay.focus(); overlay.querySelector('.close').onclick = () => { overlay.hidden = true; };
}
function onKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
  if (!overlay.hidden) { if (k === 'Escape' || k === 't' || k === 'T') overlay.hidden = true; return; }      // the open table scrolls with the usual keys
  if ((k === 'Enter' || k === ' ') && e.target.closest && e.target.closest('button, a, [role=button]')) { if (e.target.getAttribute('role') === 'button') { e.preventDefault(); e.target.click(); } return; }
  if (k === ' ' && e.shiftKey) { e.preventDefault(); go(cur - 1); }
  else if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(cur + 1); }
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
  if (!overlay.hidden || e.ctrlKey || e.target.closest('#notes')) return; e.preventDefault();
  acc += e.deltaY + e.deltaX; const now = Date.now();
  if (Math.abs(acc) > 70 && now - lastWheel > 700) { go(cur + (acc > 0 ? 1 : -1)); lastWheel = now; acc = 0; }
  if (now - lastWheel > 1200) acc *= .5;
}, { passive: false });
let tx = null, ty = null;
window.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
window.addEventListener('touchend', e => { if (tx === null || !overlay.hidden || e.target.closest('#notes, #help')) { tx = null; return; } const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.max(Math.abs(dx), Math.abs(dy)) > 50) go(cur + ((Math.abs(dx) > Math.abs(dy) ? -dx : -dy) > 0 ? 1 : -1)); tx = null; });
document.getElementById('next').onclick = () => go(cur + 1); document.getElementById('prev').onclick = () => go(cur - 1);
/* a button that was clicked with the mouse gives the space bar back to the presentation */
document.addEventListener('click', e => { const b = e.target.closest('button, [role=button]'); if (b && e.detail > 0) b.blur(); }, true);
function toggleFull() { if (!document.fullscreenElement) (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement); else document.exitFullscreen(); }
const fsBtn = document.getElementById('fs');
if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) fsBtn.hidden = true;
fsBtn.onclick = toggleFull; document.addEventListener('fullscreenchange', () => document.body.classList.toggle('fs', !!document.fullscreenElement));

function fit() { const z = Math.min(innerWidth / W, innerHeight / H); stage.style.zoom = z; document.body.style.backgroundSize = (1536 * z) + 'px'; }
addEventListener('resize', fit); fit();
const start = clamp((parseInt(location.hash.slice(1), 10) || 1) - 1, 0, STEPS.length - 1);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => go(start, { instant: start > 0 }));
})();
