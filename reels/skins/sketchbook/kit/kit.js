/* LiftLog live reels — SKETCHBOOK SCENE KIT (reusable parts; lesson-independent). Catalogue: ../KIT.md
   Notebook paper, marker ink that draws itself and "boils", flat marker fills printed slightly off-register,
   red pen loops and ticks, hand-lettered single-stroke capitals, Buddy the doodled muscle.

     const K = ReelKit.sketchbook, P = K.parts;     // markup builders (pure strings)
     const M = K.use(ctx);                          // after the scene's SVG is built: M.initInk() once
     Buddy: $('#buddy').innerHTML = P.buddy(); M.buddyRig(); then M.place / M.pose / M.face / M.curl / M.hop …

   Every stroke is `ink(d)` (class "ink": self-draws with M.draw, boils every 125 ms) and every colour is `fil(d)`
   (class "fl": fades in with the strokes). Things that must NOT self-draw get class "nod" (e.g. dashed lines
   built from separate sub-paths via dashL/dashQ/dashArc still self-draw dash by dash). Coordinates: 360 x 440;
   most parts take their centre / base point and draw there directly (no wrapper transforms), so the boil and
   self-draw work on them unchanged. */
(() => {
'use strict';
const INK = '#1f2430', RED = '#e5484d', YEL = '#ffe45c', PNK = '#ff8fb1', BLU = '#8fd3ff', BP = '#3d7fc0',
  SY = '#fff3a3', SP = '#ffd9e5', SB = '#d8f0ff', BODY = '#ffc7d6', WH = '#fffef9', GRY = '#9aa0ab', SKIN = '#ffd9b8',
  LIL = '#d9c8ff', MNT = '#b8f0d8', DK = '#2b3040';
const C = { INK, RED, YEL, PNK, BLU, BP, SY, SP, SB, BODY, WH, GRY, SKIN, LIL, MNT, DK };

/* ============================================================ drawing primitives */
const f1 = v => (Math.round(v * 10) / 10).toString();
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/* an inked marker stroke; o: s=stroke colour, w=width, c=extra class, id, op=opacity */
function ink(d, o = {}) {
  let st = '';
  if (o.s) st += `stroke:${o.s};`;
  if (o.w) st += `stroke-width:${o.w};`;
  if (o.op != null) st += `opacity:${o.op};`;
  return `<path class="ink${o.c ? ' ' + o.c : ''}"${o.id ? ` id="${o.id}"` : ''} d="${d}"${st ? ` style="${st}"` : ''}/>`;
}
/* a flat marker fill, slightly off-register from its outline (dx,dy) */
function fil(d, color, o = {}) {
  const dx = o.dx ?? 2.5, dy = o.dy ?? 2;
  return `<path class="fl${o.c ? ' ' + o.c : ''}"${o.id ? ` id="${o.id}"` : ''} d="${d}" fill="${color}"${o.op != null ? ` fill-opacity="${o.op}"` : ''}${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}/>`;
}
const KK = .5523;
function oval(cx, cy, rx, ry = rx) {
  return `M${f1(cx - rx)} ${f1(cy)}C${f1(cx - rx)} ${f1(cy - ry * KK)} ${f1(cx - rx * KK)} ${f1(cy - ry)} ${f1(cx)} ${f1(cy - ry)}C${f1(cx + rx * KK)} ${f1(cy - ry)} ${f1(cx + rx)} ${f1(cy - ry * KK)} ${f1(cx + rx)} ${f1(cy)}C${f1(cx + rx)} ${f1(cy + ry * KK)} ${f1(cx + rx * KK)} ${f1(cy + ry)} ${f1(cx)} ${f1(cy + ry)}C${f1(cx - rx * KK)} ${f1(cy + ry)} ${f1(cx - rx)} ${f1(cy + ry * KK)} ${f1(cx - rx)} ${f1(cy)}Z`;
}
/* a loose red-pen loop that overshoots its start, like circling an answer */
function loop(cx, cy, rx, ry) {
  return `M${f1(cx + rx * .2)} ${f1(cy - ry * 1.02)}C${f1(cx - rx * .7)} ${f1(cy - ry * 1.05)} ${f1(cx - rx * 1.05)} ${f1(cy - ry * .5)} ${f1(cx - rx)} ${f1(cy + ry * .05)}C${f1(cx - rx * .95)} ${f1(cy + ry * .75)} ${f1(cx - rx * .3)} ${f1(cy + ry * 1.02)} ${f1(cx + rx * .15)} ${f1(cy + ry)}C${f1(cx + rx * .8)} ${f1(cy + ry * .98)} ${f1(cx + rx * 1.06)} ${f1(cy + ry * .4)} ${f1(cx + rx)} ${f1(cy - ry * .2)}C${f1(cx + rx * .94)} ${f1(cy - ry * .8)} ${f1(cx + rx * .4)} ${f1(cy - ry * 1.1)} ${f1(cx - rx * .25)} ${f1(cy - ry * .92)}`;
}
const rectD = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
/* rounded rectangle (phones, screens, plates) */
const rrect = (x, y, w, h, r) => `M${f1(x + r)} ${f1(y)}L${f1(x + w - r)} ${f1(y)}C${f1(x + w - r * .45)} ${f1(y)} ${f1(x + w)} ${f1(y + r * .45)} ${f1(x + w)} ${f1(y + r)}L${f1(x + w)} ${f1(y + h - r)}C${f1(x + w)} ${f1(y + h - r * .45)} ${f1(x + w - r * .45)} ${f1(y + h)} ${f1(x + w - r)} ${f1(y + h)}L${f1(x + r)} ${f1(y + h)}C${f1(x + r * .45)} ${f1(y + h)} ${f1(x)} ${f1(y + h - r * .45)} ${f1(x)} ${f1(y + h - r)}L${f1(x)} ${f1(y + r)}C${f1(x)} ${f1(y + r * .45)} ${f1(x + r * .45)} ${f1(y)} ${f1(x + r)} ${f1(y)}Z`;
/* sketchy box: four strokes that cross at the corners */
function sbox(x, y, w, h, o = 3) {
  return `M${x - o} ${y + .5}L${x + w + o} ${y - .5}M${x + w + .5} ${y - o}L${x + w - .5} ${y + h + o}M${x + w + o} ${y + h - .5}L${x - o} ${y + h + .5}M${x - .5} ${y + h + o}L${x + .5} ${y - o}`;
}
/* dashes sampled along a quadratic curve (dashes are separate sub-paths, so they still self-draw) */
function dashQ(x0, y0, cx, cy, x1, y1, n = 12) {
  let d = '';
  const Pq = u => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1];
  for (let i = 0; i < n; i++) { const a = Pq(i / n), b = Pq((i + .55) / n); d += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; }
  return d;
}
function dashL(x0, y0, x1, y1, n) {
  let d = '';
  for (let i = 0; i < n; i++) { const u = i / n, v = (i + .55) / n; d += `M${f1(x0 + (x1 - x0) * u)} ${f1(y0 + (y1 - y0) * u)}L${f1(x0 + (x1 - x0) * v)} ${f1(y0 + (y1 - y0) * v)}`; }
  return d;
}
function dashArc(cx, cy, r, a0, a1, n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const u = (a0 + (a1 - a0) * i / n) * Math.PI / 180, v = (a0 + (a1 - a0) * (i + .55) / n) * Math.PI / 180;
    d += `M${f1(cx + Math.cos(u) * r)} ${f1(cy + Math.sin(u) * r)}L${f1(cx + Math.cos(v) * r)} ${f1(cy + Math.sin(v) * r)}`;
  }
  return d;
}
function arcPts(cx, cy, r, a0, a1, n = 10) {
  let d = '';
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * r) + ' ' + f1(cy + Math.sin(a) * r); }
  return d;
}
function cloud(cx, cy, rx, ry, n = 9) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + .2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = ((i + .5) / n) * Math.PI * 2 + .2, p = pts[(i + 1) % n];
    d += `Q${f1(cx + Math.cos(a) * rx * 1.32)} ${f1(cy + Math.sin(a) * ry * 1.36)} ${f1(p[0])} ${f1(p[1])}`;
  }
  return d + 'Z';
}
const star4 = (x, y, r) => `M${x} ${y - r}C${f1(x + r * .15)} ${f1(y - r * .25)} ${f1(x + r * .25)} ${f1(y - r * .15)} ${x + r} ${y}C${f1(x + r * .25)} ${f1(y + r * .15)} ${f1(x + r * .15)} ${f1(y + r * .25)} ${x} ${y + r}C${f1(x - r * .15)} ${f1(y + r * .25)} ${f1(x - r * .25)} ${f1(y + r * .15)} ${x - r} ${y}C${f1(x - r * .25)} ${f1(y - r * .15)} ${f1(x - r * .15)} ${f1(y - r * .25)} ${x} ${y - r}Z`;
const asterisk = (x, y, r) => `M${x - r} ${y}L${x + r} ${y}M${x} ${y - r}L${x} ${y + r}M${f1(x - r * .7)} ${f1(y - r * .7)}L${f1(x + r * .7)} ${f1(y + r * .7)}`;
const check = (x, y, s = 1) => `M${f1(x - 12 * s)} ${f1(y)}L${f1(x - 3 * s)} ${f1(y + 10 * s)}L${f1(x + 16 * s)} ${f1(y - 16 * s)}`;
const cross = (cx, cy, r) => `M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx + r} ${cy - r}L${cx - r} ${cy + r}`;
/* a burst / flash star with n points */
function spiky(cx, cy, r, inner = .45, n = 8, rot = 0) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + rot, rr = i % 2 ? r * inner : r; d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ' ' + f1(cy + Math.sin(a) * rr); }
  return d + 'Z';
}

/* ---- hand-lettered single-stroke capitals, digits, punctuation (8 x 12 grid) ---- */
const GL = {
  A: 'M0 12L4 0L8 12M1.5 7.6L6.5 7.6', B: 'M0 12L0 0L4.5 0C7.5 0 7.5 6 4.5 6L0 6M4.5 6C8.3 6 8.3 12 4.5 12L0 12',
  C: 'M8 2C6.8 .5 5.8 0 4.5 0C1 0 0 3 0 6C0 9 1 12 4.5 12C5.8 12 6.8 11.5 8 10', D: 'M0 0L0 12L3.5 12C7 12 8 9 8 6C8 3 7 0 3.5 0Z',
  E: 'M8 0L0 0L0 12L8 12M0 6L6 6', F: 'M8 0L0 0L0 12M0 6L6 6', G: 'M8 2C6.8 .5 5.8 0 4.5 0C1 0 0 3 0 6C0 9 1 12 4.5 12C7 12 8 10.5 8 8L8 7L4.5 7',
  H: 'M0 0L0 12M8 0L8 12M0 6L8 6', I: 'M4 0L4 12M1.5 0L6.5 0M1.5 12L6.5 12', J: 'M7 0L7 8.5C7 11 5.6 12 3.8 12C2 12 .8 11 .2 9.5',
  K: 'M0 0L0 12M8 0L0 7.5M2.8 5.2L8 12', L: 'M0 0L0 12L7.5 12', M: 'M0 12L0 0L4 7L8 0L8 12', N: 'M0 12L0 0L8 12L8 0',
  O: 'M4 0C-1.3 0 -1.3 12 4 12C9.3 12 9.3 0 4 0Z', P: 'M0 12L0 0L4.5 0C8.2 0 8.2 6.6 4.5 6.6L0 6.6',
  Q: 'M4 0C-1.3 0 -1.3 12 4 12C9.3 12 9.3 0 4 0ZM5 8.5L8.5 12.5', R: 'M0 12L0 0L4.5 0C8.2 0 8.2 6.6 4.5 6.6L0 6.6M4 6.6L8 12',
  S: 'M7.6 1.6C6.5 .4 5.4 0 4 0C1.5 0 .4 1.4 .4 3C.4 7 7.6 5 7.6 9C7.6 10.8 6.2 12 4 12C2.4 12 1 11.4 0 10.2', T: 'M0 0L8 0M4 0L4 12',
  U: 'M0 0L0 8C0 10.8 1.6 12 4 12C6.4 12 8 10.8 8 8L8 0', V: 'M0 0L4 12L8 0', W: 'M0 0L2 12L4 4L6 12L8 0', X: 'M0 0L8 12M8 0L0 12',
  Y: 'M0 0L4 6L8 0M4 6L4 12', Z: 'M0 0L8 0L0 12L8 12',
  '!': 'M1.5 0L1.5 8.4M1.5 11.4L1.5 12', '?': 'M.5 3C.5 1 2 0 4 0C6.2 0 7.5 1.2 7.5 3C7.5 5 5.8 5.6 4 6.6L4 8.6M4 11.4L4 12', '+': 'M4 3L4 11M0 7L8 7',
  '0': 'M4 0C.6 0 0 3.5 0 6C0 8.5 .6 12 4 12C7.4 12 8 8.5 8 6C8 3.5 7.4 0 4 0Z', '1': 'M1.5 2.5L4 0L4 12M1.5 12L6.5 12',
  '2': 'M.5 3C.5 1 2 0 4 0C6.2 0 7.5 1.4 7.5 3.2C7.5 6 0 9 0 12L8 12', '3': 'M.5 1.5C1.5 .5 2.8 0 4 0C6.4 0 7.5 1.4 7.5 3C7.5 4.8 6 6 3.5 6C6.2 6 8 7.2 8 9C8 11 6.4 12 4 12C2.5 12 1 11.4 0 10.4',
  '4': 'M6 12L6 0L0 8.5L8 8.5', '5': 'M7.5 0L1 0L.5 5.2C1.6 4.6 2.8 4.4 4 4.4C6.6 4.4 8 6 8 8.2C8 10.6 6.2 12 4 12C2.4 12 1 11.4 0 10.4',
  '6': 'M7 1C6 .3 5 0 4 0C1 0 0 3.5 0 7C0 10 1.6 12 4 12C6.4 12 8 10.4 8 8C8 5.8 6.4 4.4 4.2 4.4C2.4 4.4 .8 5.4 0 7', '7': 'M0 0L8 0L3 12',
  '8': 'M4 6C1.5 6 .5 4.6 .5 3C.5 1.2 2 0 4 0C6 0 7.5 1.2 7.5 3C7.5 4.6 6.5 6 4 6C1.2 6 0 7.6 0 9C0 10.8 1.6 12 4 12C6.4 12 8 10.8 8 9C8 7.6 6.8 6 4 6Z',
  '9': 'M8 5C7.2 6.6 5.6 7.6 3.8 7.6C1.6 7.6 0 6.2 0 4C0 1.6 1.6 0 4 0C6.4 0 8 2 8 5C8 8.5 7 12 4 12C3 12 2 11.7 1 11',
  '/': 'M7 0L1 12', '-': 'M1 7L7 7', ':': 'M1.5 3L1.5 4M1.5 10L1.5 11', '.': 'M1.5 11.4L1.5 12', ',': 'M2 11L1 13.5', "'": 'M1.5 0L1.5 3',
  '%': 'M0 12L8 0M1.5 1.5L1.6 3M6.5 9L6.6 10.5',
  /* batch-1 (reading a workout): × @ ( ) # = and the en dash */
  '×': 'M1.2 4.2L6.8 10.2M6.8 4.2L1.2 10.2', '–': 'M1 7L7 7', '#': 'M2.8 1L1.8 11M6.4 1L5.4 11M0 4.2L8 4.2M0 8L8 8',
  '@': 'M7.2 7C7.2 5.8 6.2 4.8 5 4.8C3.8 4.8 2.8 5.8 2.8 7C2.8 8.2 3.8 9.2 5 9.2C6.2 9.2 7.2 8.2 7.2 7ZM7.2 4.6L7.2 8C7.2 9.3 7.8 9.9 8.6 9.9C9.5 9.9 10 8.6 10 6.8C10 3.6 7.8 1.6 5 1.6C2.1 1.6 0 4 0 6.9C0 9.9 2.2 12 5.1 12C6.4 12 7.5 11.6 8.4 11', '=': 'M1 5L7 5M1 9L7 9',
  '(': 'M4.6 0C1.4 2.6 1.4 9.4 4.6 12', ')': 'M1.4 0C4.6 2.6 4.6 9.4 1.4 12'
};
const GWID = { '!': 3, ':': 3, '.': 3, ',': 3, "'": 3, '(': 6, ')': 6, '@': 10 };
function mapGlyph(d, tf) {
  const tk = d.match(/[A-Za-z]|-?\d*\.?\d+/g);
  let cmd = '', k = 0, out = '';
  while (k < tk.length) {
    const t = tk[k];
    if (/[A-Za-z]/.test(t)) { cmd = t; k++; if (cmd === 'Z') out += 'Z'; continue; }
    const n = cmd === 'C' ? 3 : 1;
    let seg = cmd;
    for (let j = 0; j < n; j++) { const [X, Y] = tf(+tk[k], +tk[k + 1]); k += 2; seg += `${f1(X)} ${f1(Y)}${j < n - 1 ? ' ' : ''}`; }
    out += seg;
  }
  return out;
}
/* hand lettering centred on (cx, cy): o.s colour, o.w width, o.seed, o.wob, o.anchor='start' */
function letters(str, cx, cy, size, o = {}) {
  const s = size / 12, gap = 2.6 * s, sp = 5 * s;
  const chars = [...str.toUpperCase()];
  const adv = c => c === ' ' ? sp : (GWID[c] ?? 8) * s + gap;
  const W = chars.reduce((a, c) => a + adv(c), 0) - gap;
  let x = o.anchor === 'start' ? cx : cx - W / 2;
  const rnd = rng(o.seed ?? hash(str + cx));
  let out = '';
  for (const c of chars) {
    if (c !== ' ' && GL[c]) {
      const gw = GWID[c] ?? 8, a = (rnd() - .5) * (o.wob ?? 8) * Math.PI / 180, dy = (rnd() - .5) * 1.6 * s;
      const ox = x, oy = cy - 6 * s + dy, ca = Math.cos(a), sa = Math.sin(a);
      const tf = (gx, gy) => { const px = gx - gw / 2, py = gy - 6; return [ox + (px * ca - py * sa + gw / 2) * s, oy + (px * sa + py * ca + 6) * s]; };
      out += ink(mapGlyph(GL[c], tf), { w: o.w ?? f1(Math.max(2.2, size * .16)), s: o.s, c: 'lt' });
    }
    x += adv(c);
  }
  return out;
}

/* ============================================================ PARTS (markup) */
const P = {
  ink, fil, oval, loop, rectD, rrect, sbox, dashQ, dashL, dashArc, arcPts, cloud, star4, asterisk, check, cross, spiky, letters, f1, rng, hash,
  svg: (o = {}) => `<svg id="scene" viewBox="0 0 360 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true">\n<defs>\n<clipPath id="mclip"><rect x="-11" y="0" width="22" height="140" rx="11"/></clipPath>${o.defs || ''}\n</defs>\n<g id="under"></g>\n<g id="pages"></g>\n<g id="buddy"></g>\n<g id="over"></g>\n${o.zone || P.dropRing()}\n</svg>`,
  dropRing: (o = {}) => `<g id="dropZone" data-testid="drop-zone" role="button" tabindex="-1" aria-label="${o.label || 'The muscle build site. Drop supplies here.'}">\n<rect id="ring" x="${o.x ?? 100}" y="${o.y ?? 150}" width="${o.w ?? 160}" height="${o.h ?? 252}" rx="22"/>\n<rect id="zoneHit" x="${o.x ?? 100}" y="${o.y ?? 150}" width="${o.w ?? 160}" height="${o.h ?? 252}" rx="22" fill="#fff" fill-opacity="0"/>\n</g>`,
  /* a notebook page group: P.page(id, inner) → <g id class="pg" opacity=0> (M.pageOn / M.draw it) */
  page: (id, inner) => `<g id="${id}" class="pg" opacity="0">${inner}</g>`,

  /* ---- Buddy (local origin between the feet; ~170 tall). Props live in his hands: #bDb (right), #bPencil,
     #bPhone (left), #bHat, #bCape (behind), #bShades. Arms: #armL > #foreL, #armR > #foreR ---- */
  buddy: (o = {}) => {
    const BODYD = 'M-4 -154C26 -154 46 -128 46 -96C46 -66 28 -44 10 -40L-10 -40C-28 -44 -46 -66 -46 -96C-46 -128 -30 -154 -4 -154Z';
    return `<g id="bIdle"><g id="bdy">
  ${ink('M-30 3C-12 7 12 7 30 3', { w: 2.2, op: .35 })}
  <g id="bCape" opacity="0">${fil('M-30 -140C-58 -118 -78 -66 -84 -10C-70 -18 -60 -8 -48 -14C-40 -6 -28 -16 -18 -8L-6 -118Z', o.cape || RED, { dx: 3, dy: 2, id: 'bCapeF' })}${ink('M-30 -140C-58 -118 -78 -66 -84 -10C-70 -18 -60 -8 -48 -14C-40 -6 -28 -16 -18 -8', { w: 3 })}</g>
  ${ink('M-12 -41L-15 -4L-26 -1')}${ink('M12 -41L15 -4L26 -1')}
  <g id="armL">${ink('M-43 -94L-60 -70')}<g id="foreL">${ink('M-60 -70L-62 -44')}${fil(oval(-62, -41, 5), '#fff', { dx: 0, dy: 0 })}${ink(oval(-62, -41, 5), { w: 2.6 })}
    <g id="bPencil" opacity="0">${fil('M-66 -46L-84 -76L-78 -80L-60 -50Z', YEL, { dx: 0, dy: 0 })}${ink('M-66 -46L-84 -76L-78 -80L-60 -50ZM-66 -46L-64 -40L-60 -50', { w: 2.4 })}</g>
    <g id="bPhone" opacity="0">${fil(rrect(-76, -84, 22, 38, 4), DK, { dx: 0, dy: 0 })}${fil(rrect(-73, -80, 16, 26, 2), BLU, { dx: 0, dy: 0 })}${ink(rrect(-76, -84, 22, 38, 4), { w: 2.4 })}<circle class="fl" cx="-65" cy="-50" r="1.6" fill="${WH}"/></g>
    <g id="bFlash" opacity="0">${P.flashStar(-65, -80, 20)}</g></g></g>
  ${fil(BODYD, o.body || BODY, { dx: 4, dy: 3, id: 'bBodyF' })}
  ${ink(BODYD, { w: 3.6 })}
  ${ink('M-6 -153C-8 -162 -2 -168 6 -166')}${ink('M2 -154C4 -160 10 -162 14 -158', { w: 2.6 })}
  ${ink('M-34 -66C-26 -56 -18 -52 -8 -50', { w: 2.4 })}${ink('M34 -68C26 -58 18 -54 8 -52', { w: 2.4 })}${ink('M-39 -82C-34 -75 -29 -72 -23 -70', { w: 2.2 })}
  <ellipse class="fl" cx="-31" cy="-90" rx="7.5" ry="4.5" fill="${PNK}" fill-opacity=".75"/><ellipse class="fl" cx="31" cy="-90" rx="7.5" ry="4.5" fill="${PNK}" fill-opacity=".75"/>
  <g id="bEyes"><g id="eyesOpen">
    ${fil(oval(-16, -114, 13, 15), '#fff', { dx: 0, dy: 0 })}${fil(oval(16, -114, 13, 15), '#fff', { dx: 0, dy: 0 })}
    ${ink(oval(-16, -114, 13, 15), { w: 3 })}${ink(oval(16, -114, 13, 15), { w: 3 })}
    <g class="pupil"><circle class="fl" cx="-14" cy="-111" r="6.5" fill="${INK}"/><circle class="fl" cx="-11.5" cy="-114" r="2.2" fill="#fff"/></g>
    <g class="pupil"><circle class="fl" cx="14" cy="-111" r="6.5" fill="${INK}"/><circle class="fl" cx="16.5" cy="-114" r="2.2" fill="#fff"/></g>
  </g><g id="eyesShut" opacity="0">${ink('M-27 -112C-20 -105 -12 -105 -5 -112', { w: 3 })}${ink('M5 -112C12 -105 20 -105 27 -112', { w: 3 })}</g></g>
  <g id="browL">${ink('M-26 -136C-20 -140 -12 -140 -6 -137', { w: 3 })}</g><g id="browR">${ink('M6 -137C12 -140 20 -140 26 -136', { w: 3 })}</g>
  <g id="mouths">
    <g id="mSmile">${ink('M-11 -88C-6 -80 6 -80 11 -88', { w: 3 })}</g>
    <g id="mGrin" opacity="0">${fil('M-13 -90C-8 -73 8 -73 13 -90Z', INK, { dx: 0, dy: 0 })}${fil('M-6 -80C-2 -83 2 -83 6 -80C3 -77 -3 -77 -6 -80Z', PNK, { dx: 0, dy: 0 })}${ink('M-13 -90C-8 -73 8 -73 13 -90Z', { w: 2.6 })}</g>
    <g id="mO" opacity="0">${fil(oval(0, -84, 5, 6.5), INK, { dx: 0, dy: 0 })}</g>
    <g id="mStrain" opacity="0">${ink('M-12 -84L-7 -89L-2 -84L3 -89L8 -84L12 -88', { w: 2.8 })}</g>
    <g id="mSleep" opacity="0">${ink('M-7 -85C-2 -82 2 -82 7 -85', { w: 3 })}</g>
    <g id="mFrown" opacity="0">${ink('M-10 -80C-5 -88 5 -88 10 -80', { w: 3 })}</g>
    <g id="mWhistle" opacity="0">${ink(oval(5, -85, 3.4, 3.8), { w: 2.6 })}</g>
  </g>
  <g id="bSweat" opacity="0">${fil('M52 -138C48 -130 48 -124 52 -123C56 -124 56 -130 52 -138Z', BLU, { dx: 0, dy: 0 })}${ink('M52 -138C48 -130 48 -124 52 -123C56 -124 56 -130 52 -138Z', { w: 2.2 })}</g>
  <g id="armR">${ink('M43 -94L60 -70')}<g id="foreR">${ink('M60 -70L62 -44')}
    <g id="bDb">${P.dumbbell(62, -41, false)}</g>
    ${fil(oval(62, -41, 5), '#fff', { dx: 0, dy: 0 })}${ink(oval(62, -41, 5), { w: 2.6 })}</g></g>
  <g id="bHat" opacity="0">${fil('M-36 -146C-34 -178 34 -178 36 -146Z', YEL, { dx: 3, dy: 2 })}${ink('M-36 -146C-34 -178 34 -178 36 -146')}${ink('M-46 -146L46 -147', { w: 3.6 })}${ink('M-6 -176L-4 -150M6 -176L4 -150', { w: 2.2 })}</g>
</g></g>`; },

  /* ---- doodle props ---- */
  envelope(cx, cy, w, h, o = {}) {
    const x = cx - w / 2, y = cy - h / 2;
    return fil(rectD(x, y, w, h), o.fill || WH, { dx: 4, dy: 4 }) + fil(rectD(x, y, w, h), '#fff', { dx: 0, dy: 0 }) +
      ink(`M${x} ${y}L${x + w} ${y + .5}L${x + w - .5} ${y + h}L${x + .5} ${y + h}Z`, { w: o.w }) +
      ink(`M${x + 2} ${y + 2}L${cx} ${f1(y + h * .56)}L${x + w - 2} ${y + 2}`, { w: o.w }) +
      (o.word ? letters(o.word, cx, f1(y + h * .8), o.ws || 10, { s: RED, seed: 7 }) : '');
  },
  building(x, base, w, floors, fh, o = {}) {
    let s = '';
    const top = base - floors * fh;
    s += fil(rectD(x, top, w, floors * fh), o.fill || SB, { dx: 3, dy: 3 });
    s += ink(sbox(x, top, w, floors * fh, 2), { w: o.w });
    for (let i = 1; i < floors; i++) s += ink(`M${x + 1} ${base - i * fh}L${x + w - 1} ${base - i * fh + .6}`, { w: (o.w || 3.2) * .7 });
    const cols = Math.max(2, Math.round(w / 22));
    for (let i = 0; i < floors; i++) for (let j = 0; j < cols; j++) {
      const wx = x + (w / cols) * (j + .5), wy = base - i * fh - fh / 2;
      s += ink(sbox(+f1(wx - fh * .16), +f1(wy - fh * .2), +f1(fh * .32), +f1(fh * .38), 0), { w: 2 });
    }
    return s;
  },
  dumbbell(cx, cy, big) {
    const L = big ? 30 : 22, ph = big ? 38 : 20, pw = big ? 9 : 7;
    let s = ink(`M${cx - L} ${cy}L${cx + L} ${cy}`, { w: 4 });
    for (const sx of [-1, 1]) {
      const px = cx + sx * (L - pw / 2 - 2);
      s += fil(rectD(+f1(px - pw / 2), cy - ph / 2, pw, ph), INK, { dx: 0, dy: 0 });
      if (big) s += fil(rectD(+f1(px - sx * (pw + 1) - 3.5), cy - ph / 2 + 6, 7, ph - 12), INK, { dx: 0, dy: 0 });
    }
    return s;
  },
  /* a long barbell centred at (cx, cy); half = half bar length */
  barbell(cx, cy, half = 46, o = {}) {
    let s = ink(`M${cx - half} ${cy}L${cx + half} ${cy}`, { w: o.w || 4.5 });
    for (const sx of [-1, 1]) {
      s += fil(rectD(+f1(cx + sx * (half - 8) - 5), cy - 20, 10, 40), o.plate || INK, { dx: 0, dy: 0 });
      s += fil(rectD(+f1(cx + sx * (half - 17) - 3.5), cy - 14, 7, 28), o.plate || INK, { dx: 0, dy: 0 });
    }
    return s;
  },
  /* a crew doodle with a hard hat and hammer (feet at 0,0), placed with translate+scale */
  crew(id, x, y, hat, sc = 1.15) {
    return `<g id="${id}" class="crew" transform="translate(${x} ${y}) scale(${sc})"><g class="cb">
    ${ink('M-14 2C-5 4.5 5 4.5 14 2', { w: 2, op: .35, c: 'nod' })}
    ${ink('M-6 0L0 -15L6 0', { w: 2.8 })}
    ${ink('M0 -15L0 -31', { w: 2.8 })}
    ${ink('M0 -26L-10 -17', { w: 2.8 })}
    <g class="ham">${ink('M0 -26L11 -32', { w: 2.8 })}${ink('M11 -32L14 -45', { w: 2.4 })}${ink('M8 -47L20 -44', { w: 5 })}</g>
    ${fil(oval(0, -40, 9), '#fff', { dx: 0, dy: 0 })}${ink(oval(0, -40, 9), { w: 2.6 })}
    <circle cx="-3.2" cy="-40" r="1.7" fill="${INK}" class="fl"/><circle cx="3.2" cy="-40" r="1.7" fill="${INK}" class="fl"/>
    ${ink('M-3 -36C-1 -34 1 -34 3 -36', { w: 1.8 })}
    ${fil('M-11 -44C-10 -57 10 -57 11 -44Z', hat, { dx: 1.5, dy: 1 })}${ink('M-11 -44C-10 -57 10 -57 11 -44', { w: 2.6 })}${ink('M-15 -44L15 -44', { w: 2.8 })}
    <g class="bang" opacity="0">${ink(asterisk(20, -50, 6), { s: RED, w: 2.4, c: 'nod' })}</g>
  </g></g>`;
  },
  /* the vertical tension meter (fill #<fillId> scaled by M.meter); needs the #mclip clip-path (P.svg) */
  meter(id, fillId, color = PNK, label = 'HARD') {
    return `<g id="${id}">
    <g clip-path="url(#mclip)"><rect id="${fillId}" x="-11" y="0" width="22" height="140" fill="${color}"/></g>
    ${ink('M-11 10C-11 -1 11 -1 11 10L11 130C11 141 -11 141 -11 130Z', { w: 3 })}
    ${ink('M11 40L4 40M11 75L4 75M11 110L4 110', { w: 2, op: .6 })}
    ${ink('M-17 14L17 13', { s: RED, w: 2.6 })}
    ${letters(label, 0, -9, 10, { s: RED, w: 2.2, seed: 11 })}
  </g>`;
  },
  sticky(cx, cy, w, h, color, rot, inner = '') {
    return `<g transform="rotate(${rot} ${cx} ${cy})">
    ${fil(rectD(cx - w / 2, cy - h / 2, w, h), 'rgba(31,36,48,.14)', { dx: 3, dy: 5 })}
    ${fil(rectD(cx - w / 2, cy - h / 2, w, h), color, { dx: 0, dy: 0 })}
    ${fil(rectD(cx - 16, cy - h / 2 - 6, 32, 12), 'rgba(255,255,255,.65)', { dx: 0, dy: 0 })}
    ${inner}</g>`;
  },
  /* NEW: a phone (centre cx,cy) — screen colour, optional screen markup */
  phone(cx, cy, o = {}) {
    const w = o.w ?? 34, h = o.h ?? 58, x = cx - w / 2, y = cy - h / 2;
    return fil(rrect(x, y, w, h, 6), DK, { dx: 2, dy: 2 }) + fil(rrect(x + 4, y + 7, w - 8, h - 16, 3), o.screen || BLU, { dx: 0, dy: 0, id: o.screenId }) +
      ink(rrect(x, y, w, h, 6), { w: 2.8 }) + ink(`M${f1(cx - 4)} ${f1(y + 3.5)}L${f1(cx + 4)} ${f1(y + 3.5)}`, { w: 2 }) + (o.inner || '');
  },
  /* NEW: a speech / text bubble (rounded box + tail to tx,ty) with grey text lines (class .tl) */
  textBubble(x, y, w, h, tx, ty, o = {}) {
    const bx = Math.min(Math.max(tx, x + 14), x + w - 14);
    const tail = `M${f1(bx - 8)} ${y + h}L${tx} ${ty}L${f1(bx + 8)} ${y + h}`;
    return fil(rrect(x, y, w, h, 10), '#fff', { dx: 3, dy: 3 }) + fil(`${tail}Z`, '#fff', { dx: 0, dy: -1 }) + ink(rrect(x, y, w, h, 10), { w: 2.8 }) + ink(tail, { w: 2.8 }) +
      (o.lines === 0 ? '' : `<g class="tl">${ink(`M${x + 12} ${y + 16}L${x + w - 18} ${y + 16}`, { s: GRY, w: 5 })}${ink(`M${x + 12} ${y + 30}L${f1(x + w * .6)} ${y + 30}`, { s: GRY, w: 5 })}</g>`) + (o.inner || '');
  },
  /* NEW: a red-pen rubber stamp: double sketchy box + hand letters, rotated about its centre */
  stamp(cx, cy, w, h, word, o = {}) {
    const col = o.color || RED, x = cx - w / 2, y = cy - h / 2;
    return `<g transform="rotate(${o.rot ?? -10} ${cx} ${cy})">${o.fill === false ? '' : fil(rectD(x, y, w, h), o.fill || 'rgba(255,255,255,.75)', { dx: 0, dy: 0 })}${ink(sbox(x, y, w, h, 2), { s: col, w: o.sw ?? 3.4 })}${ink(sbox(x + 4, y + 4, w - 8, h - 8, 0), { s: col, w: 1.8 })}${letters(word, cx, cy + 1, o.size ?? h * .46, { s: col, w: o.lw ?? 2.8, seed: o.seed ?? hash(word) })}</g>`;
  },
  /* NEW: an oval stamp (SENT / PAID) */
  ovalStamp(cx, cy, rx, ry, word, o = {}) {
    const col = o.color || RED;
    return `<g transform="rotate(${o.rot ?? -14} ${cx} ${cy})">${ink(oval(cx, cy, rx, ry), { s: col, w: 3.4 })}${ink(oval(cx, cy, rx - 6, ry - 6), { s: col, w: 2 })}${letters(word, cx, cy + 1, o.size ?? 13, { s: col, w: 2.6, seed: o.seed ?? 41 })}</g>`;
  },
  /* NEW: delivery scooter + helmeted rider + food box (origin = ground under the middle). .sl speed lines */
  scooter(o = {}) {
    return `<g class="sl" opacity="0">${ink('M-70 -52L-96 -52M-66 -36L-104 -36M-72 -20L-94 -20', { w: 3, c: 'nod' })}</g>
    ${ink('M-40 2C-20 4 20 4 40 2', { w: 2, op: .35, c: 'nod' })}
    <g class="sbox">${fil(rectD(-60, -78, 32, 28), o.box || YEL, { dx: 2.5, dy: 2 })}${ink(sbox(-60, -78, 32, 28, 2), { w: 2.8 })}${ink('M-60 -66L-28 -66', { w: 2 })}</g>
    ${fil('M-30 -42C-32 -62 -24 -72 -12 -72C0 -72 4 -62 2 -42Z', MNT, { dx: 2, dy: 2 })}${ink('M-30 -42C-32 -62 -24 -72 -12 -72C0 -72 4 -62 2 -42', { w: 2.8 })}
    ${fil(oval(-14, -80, 11), SKIN, { dx: 0, dy: 0 })}${ink(oval(-14, -80, 11), { w: 2.6 })}
    ${fil('M-26 -82C-26 -96 -2 -96 -2 -82Z', BLU, { dx: 1.5, dy: 1 })}${ink('M-27 -82C-26 -96 -2 -96 -1 -82L-27 -82', { w: 2.6 })}
    <circle class="fl" cx="-10" cy="-79" r="1.6" fill="${INK}"/>
    ${ink('M0 -54L28 -60', { w: 3 })}
    ${fil('M-46 -22L22 -22L32 -58L-10 -40Z', PNK, { dx: 2.5, dy: 2 })}${ink('M-48 -22L22 -22L34 -62M26 -64L42 -64', { w: 3.4 })}${ink('M-52 -24C-50 -42 -32 -42 -12 -40L-6 -24', { w: 3 })}
    ${fil(oval(-34, -11, 11), INK, { dx: 0, dy: 0 })}${fil(oval(30, -11, 11), INK, { dx: 0, dy: 0 })}<circle class="fl" cx="-34" cy="-11" r="4" fill="${WH}"/><circle class="fl" cx="30" cy="-11" r="4" fill="${WH}"/>`;
  },
  /* NEW: camera on a tripod (feet at 0,0): #<id>Body (flips), #<id>Rec */
  camera(id = 'cam') {
    return `${ink('M0 -56L-17 0M0 -56L17 0M0 -56L0 -2', { w: 2.8 })}
    <g id="${id}Body">${fil(rrect(-24, -86, 40, 28, 5), DK, { dx: 2, dy: 2 })}${ink(rrect(-24, -86, 40, 28, 5), { w: 2.8 })}
      ${fil(oval(22, -72, 8), BLU, { dx: 0, dy: 0 })}${ink(oval(22, -72, 8), { w: 2.6 })}
      <g id="${id}Rec"><circle class="fl" cx="-15" cy="-78" r="3.6" fill="${RED}"/>${letters('REC', -2, -78, 6.5, { s: WH, w: 1.4, seed: 9 })}</g></g>`;
  },
  /* NEW: a paper bill (centre) with a title + scribble lines */
  bill(cx, cy, o = {}) {
    const w = o.w ?? 58, h = o.h ?? 74, x = cx - w / 2, y = cy - h / 2;
    return `<g transform="rotate(${o.rot ?? 6} ${cx} ${cy})">${fil(rectD(x, y, w, h), '#fff', { dx: 3, dy: 3 })}${ink(sbox(x, y, w, h, 2), { w: 2.8 })}${letters(o.title || 'BILL', cx, y + 15, 10, { seed: 17 })}${ink(`M${x + 9} ${y + 32}L${x + w - 9} ${y + 32}M${x + 9} ${y + 44}L${x + w - 18} ${y + 44}M${x + 9} ${y + 56}L${x + w - 12} ${y + 56}`, { s: GRY, w: 2.4 })}</g>`;
  },
  coin(cx, cy, r = 10) { return fil(oval(cx, cy, r), YEL, { dx: 1.5, dy: 1.5 }) + ink(oval(cx, cy, r), { w: 2.6 }) + ink(`M${cx - 2} ${cy - 5}L${cx - 2} ${cy + 5}`, { w: 2.2 }); },
  /* NEW: stairs going down to the right; top-left corner (x,y), n steps of sw x sh */
  stairs(x, y, n = 3, sw = 30, sh = 26) {
    let d = `M${x} ${y + n * sh}L${x} ${y}`;
    for (let i = 0; i < n; i++) d += `L${x + (i + 1) * sw} ${y + i * sh}L${x + (i + 1) * sw} ${y + (i + 1) * sh}`;
    let f = `M${x} ${y}`; for (let i = 0; i < n; i++) f += `L${x + (i + 1) * sw} ${y + i * sh}L${x + (i + 1) * sw} ${y + (i + 1) * sh}`; f += `L${x} ${y + n * sh}Z`;
    return fil(f, SY, { dx: 2, dy: 2 }) + ink(d, { w: 3 }) + ink(`M${x} ${y + n * sh}L${x + n * sw} ${y + n * sh}`, { w: 3 });
  },
  /* NEW: a small sore muscle buddy (feet 0,0) with a bandage, crossed eyes, sweat */
  soreBuddy() {
    const B = 'M-2 -58C12 -58 20 -46 20 -34C20 -20 12 -14 4 -12L-4 -12C-14 -14 -20 -22 -20 -34C-20 -46 -14 -58 -2 -58Z';
    return `${ink('M-5 -13L-8 0L-14 1M5 -13L6 -4L12 1', { w: 2.6 })}${fil(B, BODY, { dx: 2.5, dy: 2 })}${ink(B, { w: 3 })}
    ${fil('M-14 -48L12 -40L10 -33L-16 -41Z', '#fff', { dx: 0, dy: 0 })}${ink('M-14 -48L12 -40L10 -33L-16 -41Z', { w: 2 })}${ink(cross(-1, -40.5, 2.5), { s: RED, w: 1.8 })}
    ${ink('M-11 -31L-7 -28L-11 -25M9 -31L5 -28L9 -25', { w: 2.2 })}${ink('M-5 -20C-3 -22 -1 -18 1 -20C3 -22 5 -18 7 -20', { w: 2 })}
    ${fil('M24 -54C21 -48 21 -45 24 -44C27 -45 27 -48 24 -54Z', BLU, { dx: 0, dy: 0 })}${ink('M24 -54C21 -48 21 -45 24 -44C27 -45 27 -48 24 -54Z', { w: 1.8 })}`;
  },
  /* NEW: the wedding uncle (feet 0,0): kurta, moustache, glasses, arms #<id>AL / #<id>AR raised for dancing */
  uncle(id = 'unc') {
    return `${ink('M-8 -36L-10 0L-16 1M8 -36L10 0L16 1', { w: 3 })}
    <g id="${id}AL">${ink('M-16 -74L-30 -102', { w: 3 })}${fil(oval(-31, -105, 5), SKIN, { dx: 0, dy: 0 })}${ink(oval(-31, -105, 5), { w: 2.4 })}</g>
    <g id="${id}AR">${ink('M16 -74L30 -102', { w: 3 })}${fil(oval(31, -105, 5), SKIN, { dx: 0, dy: 0 })}${ink(oval(31, -105, 5), { w: 2.4 })}</g>
    ${fil('M-20 -30C-24 -60 -18 -80 0 -80C18 -80 24 -60 20 -30Z', YEL, { dx: 2.5, dy: 2 })}${ink('M-20 -30C-24 -60 -18 -80 0 -80C18 -80 24 -60 20 -30Z', { w: 3 })}${ink('M0 -80L0 -60', { w: 2 })}
    ${fil(oval(0, -96, 15), SKIN, { dx: 0, dy: 0 })}${ink(oval(0, -96, 15), { w: 3 })}${ink('M-14 -100C-12 -112 12 -112 14 -100', { w: 3 })}
    ${ink(oval(-6, -98, 4.5), { w: 2 })}${ink(oval(6, -98, 4.5), { w: 2 })}${ink('M-1.5 -98L1.5 -98', { w: 2 })}
    ${fil('M-9 -88C-5 -92 -1 -90 0 -88C1 -90 5 -92 9 -88C5 -86 2 -87 0 -86C-2 -87 -5 -86 -9 -88Z', INK, { dx: 0, dy: 0 })}${ink('M-4 -83C-2 -81 2 -81 4 -83', { w: 2 })}`;
  },
  /* NEW: Ego Buddy — a show-off muscle in sunglasses (feet 0,0); #<id>Up raised arms, #<id>Chest arms at chest,
     #<id>Bar the barbell, #<id>Sweat */
  egoBuddy(id = 'ego', o = {}) {
    const B = 'M-2 -108C22 -108 34 -88 34 -66C34 -42 22 -30 8 -28L-8 -28C-22 -30 -34 -42 -34 -66C-34 -88 -26 -108 -2 -108Z';
    return `${ink('M-8 -29L-10 0L-18 1M8 -29L10 0L18 1', { w: 3 })}
    <g id="${id}Up" opacity="0">${ink('M-30 -80L-46 -112M30 -80L46 -112', { w: 3.4 })}</g>
    ${fil(B, o.body || LIL, { dx: 3, dy: 2 })}${ink(B, { w: 3.4 })}
    ${fil('M-22 -78L-2 -78L-4 -68L-20 -68ZM2 -78L22 -78L20 -68L4 -68Z', INK, { dx: 0, dy: 0 })}${ink('M-26 -80L26 -80', { w: 2.6 })}
    ${ink('M-8 -54C-2 -50 6 -50 10 -56', { w: 2.6 })}${ink('M-22 -44C-14 -38 -6 -36 2 -36', { w: 2, op: .5 })}
    <g id="${id}Chest">${ink('M-30 -60L-44 -46M30 -60L44 -46', { w: 3.4 })}</g>
    <g id="${id}Bar">${P.barbell(0, -46, 52)}</g>
    <g id="${id}Sweat" opacity="0">${fil('M38 -98C35 -92 35 -89 38 -88C41 -89 41 -92 38 -98Z', BLU, { dx: 0, dy: 0 })}${ink('M38 -98C35 -92 35 -89 38 -88C41 -89 41 -92 38 -98Z', { w: 1.8 })}</g>`;
  },
  /* NEW: an empty spotter — a dashed person outline (feet at cx, base) + a label */
  spotter(cx, base, o = {}) {
    return ink(dashArc(cx, base - 108, 15, 0, 360, 10), { w: 2.6, s: GRY }) + ink(dashQ(cx - 24, base, cx - 30, base - 86, cx, base - 86, 7), { w: 2.6, s: GRY }) +
      ink(dashQ(cx, base - 86, cx + 30, base - 86, cx + 24, base, 7), { w: 2.6, s: GRY }) + (o.label === false ? '' : letters(o.label || 'SPOTTER?', cx, base - 146, 11, { seed: 23 }));
  },
  tumbleweed(cx = 0, cy = 0) {
    return fil(oval(cx, cy, 13), '#e8d29a', { dx: 0, dy: 0 }) + ink(`M${cx - 11} ${cy - 3}C${cx - 6} ${cy - 14} ${cx + 9} ${cy - 12} ${cx + 11} ${cy}C${cx + 12} ${cy + 10} ${cx - 4} ${cy + 14} ${cx - 10} ${cy + 6}C${cx - 14} ${cy - 2} ${cx - 2} ${cy - 8} ${cx + 4} ${cy - 2}C${cx + 9} ${cy + 3} ${cx + 2} ${cy + 9} ${cx - 3} ${cy + 4}`, { w: 2.4 });
  },
  /* NEW: a red-pen grade (A+) circled */
  grade(cx, cy, text = 'A+', o = {}) { return ink(loop(cx, cy, o.rx ?? 36, o.ry ?? 30), { s: RED, w: 4 }) + letters(text, cx, cy + 2, o.size ?? 30, { s: RED, w: 4.4, seed: 29 }); },
  /* NEW: an open logbook (centre) with a title, lines, and a tick (#<id>Tick) to draw later */
  logbook(cx, cy, id = 'log', o = {}) {
    const w = o.w ?? 120, h = o.h ?? 74, x = cx - w / 2, y = cy - h / 2;
    return fil(rectD(x, y, w, h), '#fff', { dx: 3, dy: 3 }) + ink(`M${x} ${y + 4}C${x + w * .25} ${y - 2} ${cx - 6} ${y} ${cx} ${y + 6}C${cx + 6} ${y} ${x + w * .75} ${y - 2} ${x + w} ${y + 4}L${x + w} ${y + h}C${x + w * .75} ${y + h - 6} ${cx + 6} ${y + h - 4} ${cx} ${y + h + 2}C${cx - 6} ${y + h - 4} ${x + w * .25} ${y + h - 6} ${x} ${y + h}Z`, { w: 2.8 }) +
      ink(`M${cx} ${y + 6}L${cx} ${y + h + 2}`, { w: 2.2 }) + letters(o.title || 'LOG', x + w / 4, y + 18, 11, { seed: 31 }) +
      ink(`M${x + 10} ${y + 36}L${cx - 10} ${y + 36}M${x + 10} ${y + 50}L${cx - 14} ${y + 50}M${cx + 10} ${y + 24}L${x + w - 12} ${y + 24}`, { s: GRY, w: 2.2 }) +
      `<g id="${id}Tick">${ink(check(cx + 30, y + 48, .9), { s: RED, w: 4.2 })}</g>`;
  },
  /* NEW: a red pen (tip at 0,0, pointing down-left) */
  redPen(id = 'rpen') { return `<g id="${id}">${fil('M2 -4L30 -40L38 -34L10 2Z', RED, { dx: 0, dy: 0 })}${ink('M2 -4L30 -40L38 -34L10 2ZM2 -4L0 2L10 2', { w: 2.4 })}</g>`; },
  /* NEW: a TV / scoreboard (top-left x,y) with a title + score, a bat #<id>Bat and ball #<id>Ball */
  scoreboard(x, y, id = 'ipl', o = {}) {
    return fil(rrect(x, y, 104, 58, 8), DK, { dx: 3, dy: 3 }) + ink(rrect(x, y, 104, 58, 8), { w: 3 }) + ink(`M${x + 40} ${y + 58}L${x + 34} ${y + 70}M${x + 64} ${y + 58}L${x + 70} ${y + 70}`, { w: 2.6 }) +
      letters(o.title || 'IPL', x + 52, y + 16, 11, { s: YEL, w: 2.4, seed: 51 }) + letters(o.score || '182/4', x + 52, y + 38, 15, { s: WH, w: 2.8, seed: 52 }) +
      `<g id="${id}Bat">${fil(`M${x + 112} ${y + 6}L${x + 120} ${y + 4}L${x + 128} ${y + 50}L${x + 118} ${y + 52}Z`, '#f3c889', { dx: 0, dy: 0 })}${ink(`M${x + 112} ${y + 6}L${x + 120} ${y + 4}L${x + 128} ${y + 50}L${x + 118} ${y + 52}ZM${x + 116} ${y + 5}L${x + 114} ${y - 6}`, { w: 2.4 })}</g>` +
      `<g id="${id}Ball">${fil(oval(x + 138, y + 10, 5), RED, { dx: 0, dy: 0 })}${ink(oval(x + 138, y + 10, 5), { w: 2 })}</g>`;
  },
  /* NEW: a small chat bubble with hand letters or "…" */
  chat(x, y, w, text, o = {}) {
    const h = o.h ?? 26;
    return fil(rrect(x, y, w, h, 12), o.fill || '#fff', { dx: 2, dy: 2 }) + ink(rrect(x, y, w, h, 12), { w: 2.6 }) + ink(`M${x + w - 12} ${y + h - 2}L${x + w + 6} ${y + h + 8}L${x + w - 22} ${y + h}`, { w: 2.4 }) +
      (text ? letters(text, x + w / 2, y + h / 2 + 1, 10, { seed: hash(text) }) : `<circle class="fl" cx="${x + w / 2 - 9}" cy="${y + h / 2}" r="2.4" fill="${INK}"/><circle class="fl" cx="${x + w / 2}" cy="${y + h / 2}" r="2.4" fill="${INK}"/><circle class="fl" cx="${x + w / 2 + 9}" cy="${y + h / 2}" r="2.4" fill="${INK}"/>`);
  },
  /* two music notes (class .note, animate with gsap) */
  notes: () => `<g class="note">${fil(oval(0, 0, 4, 3), INK, { dx: 0, dy: 0 })}${ink('M3.5 0L3.5 -14L9 -16', { w: 2.2, c: 'nod' })}</g><g class="note">${fil(oval(0, 0, 4, 3), INK, { dx: 0, dy: 0 })}${ink('M3.5 0L3.5 -14L9 -16', { w: 2.2, c: 'nod' })}</g>`,
  /* a camera-flash star at (x,y) */
  flashStar: (x, y, r = 30) => fil(spiky(x, y, r, .42, 8), YEL, { dx: 0, dy: 0 }) + ink(spiky(x, y, r, .42, 8), { w: 2.6, s: INK }),
  /* motion strokes either side of something wobbling */
  wobbleLines: (cx, cy, s = 1) => ink(`M${cx - 84 * s} ${cy - 22 * s}C${cx - 92 * s} ${cy - 10 * s} ${cx - 92 * s} ${cy + 10 * s} ${cx - 84 * s} ${cy + 22 * s}M${cx + 84 * s} ${cy - 22 * s}C${cx + 92 * s} ${cy - 10 * s} ${cx + 92 * s} ${cy + 10 * s} ${cx + 84 * s} ${cy + 22 * s}`, { w: 2.6, c: 'nod' }),
  windLines: (x, y) => ink(`M${x} ${y}L${x + 24} ${y}M${x + 4} ${y + 14}L${x + 34} ${y + 14}M${x + 8} ${y + 28}L${x + 26} ${y + 28}`, { w: 2.6, c: 'nod' }),
  /* NEW: an exam paper / to-do sheet (top-left x,y) with a hand-lettered title and ruled lines */
  examPaper(x, y, w, h, title, o = {}) {
    let lines = ''; for (let ly = y + 50; ly < y + h - 10; ly += o.step ?? 30) lines += `M${x + 4} ${ly}L${x + w - 4} ${ly}`;
    return fil(rectD(x, y, w, h), 'rgba(31,36,48,.12)', { dx: 5, dy: 6 }) + fil(rectD(x, y, w, h), '#fff', { dx: 0, dy: 0 }) + ink(lines, { s: BLU, w: 1.6 }) +
      ink(`M${x + 30} ${y + 4}L${x + 30} ${y + h - 4}`, { s: PNK, w: 1.8 }) + ink(sbox(x, y, w, h, 3), { w: 3 }) + (title ? letters(title, x + w / 2, y + 28, o.ts ?? 20, { seed: hash(title), w: o.tw }) : '');
  },
  /* NEW: a sand timer (centre) — rest periods */
  sandTimer(cx, cy, s = 1) {
    const d = `M${cx - 14 * s} ${cy - 22 * s}C${cx - 14 * s} ${cy - 4 * s} ${cx} ${cy - 4 * s} ${cx} ${cy}C${cx} ${cy + 4 * s} ${cx - 14 * s} ${cy + 4 * s} ${cx - 14 * s} ${cy + 22 * s}M${cx + 14 * s} ${cy - 22 * s}C${cx + 14 * s} ${cy - 4 * s} ${cx} ${cy - 4 * s} ${cx} ${cy}C${cx} ${cy + 4 * s} ${cx + 14 * s} ${cy + 4 * s} ${cx + 14 * s} ${cy + 22 * s}`;
    return fil(`M${cx - 10 * s} ${cy + 20 * s}C${cx - 8 * s} ${cy + 10 * s} ${cx} ${cy + 8 * s} ${cx} ${cy + 6 * s}C${cx} ${cy + 8 * s} ${cx + 8 * s} ${cy + 10 * s} ${cx + 10 * s} ${cy + 20 * s}Z`, YEL, { dx: 0, dy: 0 }) +
      ink(d, { w: 2.8 }) + ink(`M${cx - 18 * s} ${cy - 22 * s}L${cx + 18 * s} ${cy - 22 * s}M${cx - 18 * s} ${cy + 22 * s}L${cx + 18 * s} ${cy + 22 * s}`, { w: 3.4 });
  },
  /* NEW: a fuel tank / gauge (centre) — "reps left in the tank"; needle group #<id>Needle */
  fuelTank(cx, cy, id = 'tank') {
    return fil(rrect(cx - 34, cy - 26, 68, 52, 12), SB, { dx: 3, dy: 3 }) + ink(rrect(cx - 34, cy - 26, 68, 52, 12), { w: 3 }) + ink(`M${cx + 34} ${cy - 10}L${cx + 44} ${cy - 18}L${cx + 44} ${cy - 30}`, { w: 3 }) +
      ink(arcPts(cx, cy + 10, 22, 200, 340, 8), { w: 2.6 }) + letters('E', cx - 22, cy + 16, 8, { seed: 61 }) + letters('F', cx + 22, cy + 16, 8, { seed: 62 }) +
      `<g id="${id}Needle">${ink(`M${cx} ${cy + 10}L${cx} ${cy - 10}`, { s: RED, w: 3 })}</g>`;
  },
  /* NEW: a flat bench (feet at cx, base) */
  bench(cx, base, w = 120) {
    return fil(rrect(cx - w / 2, base - 46, w, 16, 7), PNK, { dx: 2.5, dy: 2 }) + ink(rrect(cx - w / 2, base - 46, w, 16, 7), { w: 3 }) +
      ink(`M${cx - w / 2 + 16} ${base - 30}L${cx - w / 2 + 12} ${base}M${cx + w / 2 - 16} ${base - 30}L${cx + w / 2 - 12} ${base}`, { w: 3.4 });
  },
  /* NEW: tally marks (n strokes, every 5th crosses) at x,y */
  tally(x, y, n, h = 36) {
    let s = ''; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, gx = x + g * 64; s += k < 4 ? `<g class="tm">${ink(`M${gx + k * 12} ${y}L${gx + k * 12 + 2} ${y + h}`, { w: 3.2 })}</g>` : `<g class="tm">${ink(`M${gx - 8} ${y + h - 6}L${gx + 46} ${y + 6}`, { w: 3.2 })}</g>`; }
    return s;
  },
  /* NEW (batch-1 reading reel): a little school desk + chair (feet at cx, base) */
  desk(cx, base, w = 120) {
    return fil(rectD(cx - w / 2, base - 62, w, 12), '#f3c889', { dx: 2, dy: 2 }) + ink(sbox(cx - w / 2, base - 62, w, 12, 2), { w: 3 }) +
      ink(`M${cx - w / 2 + 10} ${base - 50}L${cx - w / 2 + 8} ${base}M${cx + w / 2 - 10} ${base - 50}L${cx + w / 2 - 8} ${base}`, { w: 3.2 }) +
      ink(`M${cx - w / 2 - 34} ${base - 34}L${cx - w / 2 - 6} ${base - 34}M${cx - w / 2 - 32} ${base - 34}L${cx - w / 2 - 34} ${base}M${cx - w / 2 - 8} ${base - 34}L${cx - w / 2 - 6} ${base}M${cx - w / 2 - 32} ${base - 34}L${cx - w / 2 - 30} ${base - 70}`, { w: 2.8 });
  },
  /* NEW: a highlighter swipe (wide translucent yellow stroke) from x1 to x2 at y — draw it with M.draw */
  highlight(x1, x2, y, o = {}) { return ink(`M${x1} ${y}C${f1(x1 + (x2 - x1) * .3)} ${y - 1.5} ${f1(x1 + (x2 - x1) * .7)} ${y + 1.5} ${x2} ${y}`, { s: o.s || YEL, w: o.w ?? 13, op: o.op ?? .85, c: 'nob' }); },
  /* NEW: a hand-drawn number line from..to at (x0..x1, y) with labelled ticks every `step` */
  numberLine(x0, x1, y, from = 1, to = 12, o = {}) {
    const n = to - from, dx = (x1 - x0) / n; let ticks = '', labs = '';
    for (let i = 0; i <= n; i++) { const x = f1(x0 + i * dx); ticks += `M${x} ${y - 6}L${x} ${y + 6}`; if ((from + i) % (o.step ?? 1) === 0) labs += letters(String(from + i), x0 + i * dx, y + 18, 9, { seed: 70 + i, w: 1.8 }); }
    return P.arrow(x0 - 6, y, x1 + 14, y, { w: 2.8 }) + ink(ticks, { w: 2.4 }) + labs;
  },
  /* NEW: a dumbbell rack (feet at cx, base) holding n dumbbells */
  rackDb(cx, base, n = 3) {
    let s = ink(`M${cx - 54} ${base}L${cx - 50} ${base - 70}M${cx + 54} ${base}L${cx + 50} ${base - 70}M${cx - 52} ${base - 34}L${cx + 52} ${base - 34}M${cx - 51} ${base - 66}L${cx + 51} ${base - 66}`, { w: 3 });
    for (let i = 0; i < n; i++) s += P.dumbbell(cx - 30 + i * 30, base - 42 - (i % 2) * 32, false).replace(/L(\S+) (\S+)"/, 'L$1 $2"');
    return s;
  },
  waterBottle(cx, base) { return fil(rrect(cx - 9, base - 44, 18, 44, 5), BLU, { dx: 2, dy: 2 }) + ink(rrect(cx - 9, base - 44, 18, 44, 5), { w: 2.6 }) + ink(`M${cx - 5} ${base - 44}L${cx - 5} ${base - 52}L${cx + 5} ${base - 52}L${cx + 5} ${base - 44}`, { w: 2.6 }); },
  /* NEW: a balance scale centred at (cx, cy); pans group #<id>Beam rotates about (cx, cy) */
  scale(cx, cy, id = 'bal') {
    return ink(`M${cx} ${cy}L${cx} ${cy + 80}M${cx - 26} ${cy + 82}L${cx + 26} ${cy + 82}`, { w: 3.2 }) +
      `<g id="${id}Beam">${ink(`M${cx - 70} ${cy}L${cx + 70} ${cy}`, { w: 3.4 })}${ink(`M${cx - 70} ${cy}L${cx - 86} ${cy + 34}M${cx - 70} ${cy}L${cx - 54} ${cy + 34}M${cx + 70} ${cy}L${cx + 54} ${cy + 34}M${cx + 70} ${cy}L${cx + 86} ${cy + 34}`, { w: 2 })}` +
      `${ink(`M${cx - 92} ${cy + 34}C${cx - 86} ${cy + 46} ${cx - 54} ${cy + 46} ${cx - 48} ${cy + 34}Z`, { w: 2.8 })}${ink(`M${cx + 48} ${cy + 34}C${cx + 54} ${cy + 46} ${cx + 86} ${cy + 46} ${cx + 92} ${cy + 34}Z`, { w: 2.8 })}</g>` + fil(oval(cx, cy, 5), YEL, { dx: 0, dy: 0 }) + ink(oval(cx, cy, 5), { w: 2.4 });
  },
  /* NEW: a heart (optionally broken by a zig-zag crack) centred at (cx, cy) */
  heart(cx, cy, r = 18, o = {}) {
    const d = `M${cx} ${f1(cy + r)}C${f1(cx - r * 1.6)} ${f1(cy - r * .2)} ${f1(cx - r * .8)} ${f1(cy - r * 1.3)} ${cx} ${f1(cy - r * .45)}C${f1(cx + r * .8)} ${f1(cy - r * 1.3)} ${f1(cx + r * 1.6)} ${f1(cy - r * .2)} ${cx} ${f1(cy + r)}Z`;
    return fil(d, o.fill || PNK, { dx: 2, dy: 2 }) + ink(d, { w: 2.8 }) + (o.broken ? ink(`M${cx} ${f1(cy - r * .45)}L${cx - 5} ${cy - 2}L${cx + 4} ${cy + 3}L${cx - 2} ${f1(cy + r)}`, { w: 2.6 }) : '');
  },
  /* NEW: a lab flask (base centre) and a heart-rate monitor (top-left) */
  flask(cx, base) { const d = `M${cx - 6} ${base - 52}L${cx - 6} ${base - 32}L${cx - 22} ${base}L${cx + 22} ${base}L${cx + 6} ${base - 32}L${cx + 6} ${base - 52}`; return fil(`M${cx - 16} ${base - 12}L${cx + 16} ${base - 12}L${cx + 22} ${base}L${cx - 22} ${base}Z`, MNT, { dx: 0, dy: 0 }) + ink(d, { w: 2.8 }) + ink(`M${cx - 9} ${base - 52}L${cx + 9} ${base - 52}`, { w: 2.8 }); },
  monitor(x, y, w = 90, h = 56) { return fil(rrect(x, y, w, h, 6), DK, { dx: 2, dy: 2 }) + ink(rrect(x, y, w, h, 6), { w: 2.8 }) + ink(`M${x + 8} ${y + h / 2}L${x + w * .35} ${y + h / 2}L${x + w * .42} ${y + 10}L${x + w * .5} ${y + h - 10}L${x + w * .57} ${y + h / 2}L${x + w - 8} ${y + h / 2}`, { s: '#7dffb0', w: 2.4 }); },
  /* NEW: a gold-star stamp (centre) */
  goldStar(cx, cy, r = 24) { const d = spiky(cx, cy, r, .45, 5, -Math.PI / 2); return fil(d, YEL, { dx: 2, dy: 2 }) + ink(d, { w: 3 }); },
  /* NEW: a long dashed blank line (a form field / the drop line) */
  blank(x0, x1, y, n = 14) { return ink(dashL(x0, y, x1, y, n), { w: 3 }); },
  /* NEW: a sketchy arrow from (x1,y1) to (x2,y2) through (qx,qy) */
  arrow(x1, y1, x2, y2, o = {}) {
    const qx = o.qx ?? (x1 + x2) / 2, qy = o.qy ?? (y1 + y2) / 2, a = Math.atan2(y2 - qy, x2 - qx), L = 11;
    return ink(`M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}`, { s: o.s, w: o.w ?? 3.2 }) + ink(`M${f1(x2 - L * Math.cos(a - .5))} ${f1(y2 - L * Math.sin(a - .5))}L${x2} ${y2}L${f1(x2 - L * Math.cos(a + .5))} ${f1(y2 - L * Math.sin(a + .5))}`, { s: o.s, w: o.w ?? 3.2 });
  },

  /* ---- batch-1 additions (start-reading-a-workout) ---- */
  /* NEW: a school desk seen from the front, with a solid front panel (feet at cx, base): put it in #over and stand
     Buddy behind it, and he reads as SITTING at the desk */
  deskFront(cx, base, w = 150, o = {}) {
    const x = cx - w / 2, top = base - (o.h ?? 74);
    return fil(rectD(x - 6, top, w + 12, 12), '#f3c889', { dx: 2, dy: 2 }) + ink(sbox(x - 6, top, w + 12, 12, 2), { w: 3 }) +
      fil(rectD(x + 4, top + 12, w - 8, (o.ph ?? 40)), '#ffe7bf', { dx: 2, dy: 2 }) + ink(sbox(x + 4, top + 12, w - 8, o.ph ?? 40, 1.5), { w: 2.8 }) +
      ink(`M${x + 14} ${top + 24}L${x + w * .45} ${top + 23}M${x + 14} ${top + 34}L${x + w * .3} ${top + 34}`, { s: '#d9a95f', w: 2 }) +
      ink(`M${x + 10} ${top + 12 + (o.ph ?? 40)}L${x + 8} ${base}M${x + w - 10} ${top + 12 + (o.ph ?? 40)}L${x + w - 8} ${base}`, { w: 3.2 });
  },
  /* NEW: a fuel drop (teardrop, point up) centred at (cx, cy) */
  drop(cx, cy, r = 8, color = BLU) {
    const d = `M${f1(cx)} ${f1(cy - r * 1.7)}C${f1(cx + r * .25)} ${f1(cy - r * 1.1)} ${f1(cx + r)} ${f1(cy - r * .6)} ${f1(cx + r)} ${f1(cy + r * .1)}C${f1(cx + r)} ${f1(cy + r * .7)} ${f1(cx + r * .55)} ${f1(cy + r)} ${f1(cx)} ${f1(cy + r)}C${f1(cx - r * .55)} ${f1(cy + r)} ${f1(cx - r)} ${f1(cy + r * .7)} ${f1(cx - r)} ${f1(cy + r * .1)}C${f1(cx - r)} ${f1(cy - r * .6)} ${f1(cx - r * .25)} ${f1(cy - r * 1.1)} ${f1(cx)} ${f1(cy - r * 1.7)}Z`;
    return fil(d, color, { dx: 1.5, dy: 1.5 }) + ink(d, { w: 2.4 });
  },
  /* NEW: a big fuel tank (centre) holding n drops (#<id>D0…, class .tdrop), a filler cap, a gauge on top
     (needle #<id>Needle, pivot at its hub: (cx - w/2 + 30, cy - h/2 - 4)) and an optional label */
  tank(cx, cy, w = 170, h = 96, id = 'tk', n = 4, o = {}) {
    const x = cx - w / 2, y = cy - h / 2, gx = x + 30, gy = y - 4;
    let drops = '';
    for (let i = 0; i < n; i++) { const dx = x + w * (i + .5) / n; drops += `<g id="${id}D${i}" class="tdrop">${P.drop(+f1(dx), cy + 10, o.r ?? 11)}</g>`; }
    return fil(rrect(x, y, w, h, 18), o.fill || SB, { dx: 4, dy: 3 }) + ink(rrect(x, y, w, h, 18), { w: 3.4 }) +
      ink(`M${x + 12} ${y + 22}C${x + 14} ${y + 12} ${x + 22} ${y + 8} ${x + 34} ${y + 8}`, { s: WH, w: 4, c: 'nob' }) +
      fil(rrect(x + w - 44, y - 16, 26, 16, 4), GRY, { dx: 1.5, dy: 1.5 }) + ink(rrect(x + w - 44, y - 16, 26, 16, 4), { w: 2.8 }) +
      ink(`M${x + 6} ${y + h}L${x + 2} ${y + h + 14}M${x + w - 6} ${y + h}L${x + w - 2} ${y + h + 14}`, { w: 3.2 }) +
      fil(`${arcPts(gx, gy, 22, 180, 360, 10)}Z`, '#fff', { dx: 0, dy: 0 }) + ink(`${arcPts(gx, gy, 22, 180, 360, 10)}Z`, { w: 2.8 }) +
      letters('E', gx - 14, gy - 6, 7, { seed: 63, w: 1.6 }) + letters('F', gx + 14, gy - 6, 7, { seed: 64, w: 1.6 }) +
      `<g id="${id}Needle">${ink(`M${gx} ${gy}L${gx} ${gy - 17}`, { s: RED, w: 3 })}</g>${fil(oval(gx, gy, 3.5), INK, { dx: 0, dy: 0 })}` +
      (o.label ? letters(o.label, cx, y + 22, o.ls ?? 10, { seed: hash(o.label), w: 2 }) : '') + drops;
  },
  /* NEW: a spiral (dizzy eyes) */
  spiral(cx, cy, r = 6, turns = 2.2) {
    let d = ''; const n = Math.round(turns * 14);
    for (let i = 0; i <= n; i++) { const a = i / n * turns * Math.PI * 2, rr = r * i / n; d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ' ' + f1(cy + Math.sin(a) * rr); }
    return d;
  },
  /* NEW: a mini Buddy (~64 tall, feet at cx, base) for cards / side panels. o.mood: smile · yawn · grit · dizzy;
     o.s scale; o.lying = flat on his back on the floor; o.id on the wrapper */
  miniBuddy(cx, base, o = {}) {
    const B = 'M-2 -62C14 -62 24 -48 24 -34C24 -20 14 -14 4 -13L-4 -13C-14 -14 -24 -22 -24 -34C-24 -48 -16 -62 -2 -62Z', m = o.mood || 'smile';
    const eyeDots = `<circle class="fl" cx="-8" cy="-42" r="2.8" fill="${INK}"/><circle class="fl" cx="8" cy="-42" r="2.8" fill="${INK}"/>`;
    const face = {
      smile: eyeDots + ink('M-6 -30C-3 -26 3 -26 6 -30', { w: 2.4 }),
      yawn: ink('M-12 -42C-9 -39 -5 -39 -3 -42M3 -42C5 -39 9 -39 12 -42', { w: 2.4 }) + fil(oval(0, -28, 4, 5.5), INK, { dx: 0, dy: 0 }) + letters('Z', 30, -62, 9, { seed: 71, w: 1.8 }) + letters('Z', 38, -74, 7, { seed: 72, w: 1.6 }),
      grit: eyeDots + ink('M-13 -50L-4 -46M13 -50L4 -46', { w: 2.4 }) + fil('M-8 -32L8 -32L8 -25L-8 -25Z', '#fff', { dx: 0, dy: 0 }) + ink('M-8 -32L8 -32L8 -25L-8 -25ZM-4 -32L-4 -25M0 -32L0 -25M4 -32L4 -25', { w: 1.8 }) +
        fil('M27 -58C24 -52 24 -49 27 -48C30 -49 30 -52 27 -58Z', BLU, { dx: 0, dy: 0 }) + ink('M27 -58C24 -52 24 -49 27 -48C30 -49 30 -52 27 -58Z', { w: 1.6 }),
      dizzy: ink(P.spiral(-8, -42, 5.5) + P.spiral(8, -42, 5.5), { w: 1.8 }) + ink('M-7 -28C-5 -31 -3 -25 0 -28C3 -31 5 -25 7 -28', { w: 2 })
    }[m] || '';
    const inner = `${ink('M-6 -13L-8 0L-14 1M6 -13L8 0L14 1', { w: 2.6 })}${ink('M-22 -36L-32 -24M22 -36L32 -24', { w: 2.6 })}${fil(B, o.body || BODY, { dx: 2.5, dy: 2 })}${ink(B, { w: 3 })}` +
      `<ellipse class="fl" cx="-15" cy="-34" rx="4.5" ry="2.8" fill="${PNK}" fill-opacity=".7"/><ellipse class="fl" cx="15" cy="-34" rx="4.5" ry="2.8" fill="${PNK}" fill-opacity=".7"/>${face}`;
    return `<g${o.id ? ` id="${o.id}"` : ''} transform="translate(${cx} ${base}) scale(${o.s ?? 1})${o.lying ? ' rotate(-90 0 -24)' : ''}">${inner}</g>`;
  },
  /* NEW: a sofa (feet at cx, base) */
  sofa(cx, base, w = 140, o = {}) {
    const x = cx - w / 2, col = o.fill || LIL;
    return fil(rrect(x + 10, base - 74, w - 20, 40, 10), col, { dx: 2.5, dy: 2 }) + ink(rrect(x + 10, base - 74, w - 20, 40, 10), { w: 3 }) +
      fil(rrect(x + 14, base - 40, w - 28, 22, 6), col, { dx: 2.5, dy: 2 }) + ink(rrect(x + 14, base - 40, w - 28, 22, 6), { w: 3 }) +
      ink(`M${cx} ${base - 38}L${cx} ${base - 20}`, { w: 2.2 }) +
      fil(rrect(x, base - 56, 22, 40, 9), col, { dx: 2, dy: 2 }) + ink(rrect(x, base - 56, 22, 40, 9), { w: 3 }) +
      fil(rrect(x + w - 22, base - 56, 22, 40, 9), col, { dx: 2, dy: 2 }) + ink(rrect(x + w - 22, base - 56, 22, 40, 9), { w: 3 }) +
      ink(`M${x + 10} ${base - 16}L${x + 8} ${base}M${x + w - 10} ${base - 16}L${x + w - 8} ${base}`, { w: 3.4 });
  },
  /* NEW: a cup of tea on a saucer (base centre) with steam (class .steam) */
  teaCup(cx, base) {
    const c = `M${cx - 18} ${base - 36}L${cx + 18} ${base - 36}C${cx + 17} ${base - 14} ${cx + 10} ${base - 8} ${cx} ${base - 8}C${cx - 10} ${base - 8} ${cx - 17} ${base - 14} ${cx - 18} ${base - 36}Z`;
    return fil(oval(cx, base - 5, 28, 5), WH, { dx: 1.5, dy: 1.5 }) + ink(oval(cx, base - 5, 28, 5), { w: 2.6 }) +
      fil(c, '#fff', { dx: 2, dy: 2 }) + fil(`M${cx - 16} ${base - 32}L${cx + 16} ${base - 32}L${cx + 15} ${base - 26}L${cx - 15} ${base - 26}Z`, '#c98a4b', { dx: 0, dy: 0 }) + ink(c, { w: 3 }) +
      ink(`M${cx + 17} ${base - 30}C${cx + 31} ${base - 31} ${cx + 30} ${base - 15} ${cx + 13} ${base - 15}`, { w: 2.8 }) +
      `<g class="steam">${ink(`M${cx - 8} ${base - 42}C${cx - 13} ${base - 50} ${cx - 3} ${base - 54} ${cx - 8} ${base - 62}M${cx + 6} ${base - 42}C${cx + 1} ${base - 50} ${cx + 11} ${base - 54} ${cx + 6} ${base - 64}`, { w: 2.4, s: GRY })}</g>`;
  },
  /* NEW: a pocket calculator (centre) */
  calculator(cx, cy) {
    let keys = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) keys += rrect(cx - 19 + c * 14, cy - 4 + r * 9, 10, 6, 2);
    return fil(rrect(cx - 26, cy - 36, 52, 76, 7), '#d9dde5', { dx: 2.5, dy: 2.5 }) + ink(rrect(cx - 26, cy - 36, 52, 76, 7), { w: 3 }) +
      fil(rrect(cx - 19, cy - 29, 38, 18, 3), MNT, { dx: 0, dy: 0 }) + ink(rrect(cx - 19, cy - 29, 38, 18, 3), { w: 2.2 }) +
      letters('2+2', cx + 2, cy - 20, 8, { seed: 75, w: 1.6 }) + ink(keys, { w: 1.8 });
  },
  /* NEW: scrape / drag lines on the floor behind something being dragged (x = where it is, lines go left) */
  scrape(x, y, len = 60) {
    return ink(`M${x} ${y}L${x - len} ${y + 1}M${x - 6} ${y - 7}L${x - len * .7} ${y - 6}M${x - 4} ${y + 7}L${x - len * .55} ${y + 8}`, { w: 2.6 }) +
      ink(cloud(x - len - 8, y - 4, 8, 5, 5) + cloud(x - len * .6, y - 12, 6, 4, 5), { w: 2, s: GRY });
  },
  /* NEW: a pinned paper flyer (centre) with a hand-lettered title, text lines and tear-off tabs */
  flyer(cx, cy, w, h, title, o = {}) {
    const x = cx - w / 2, y = cy - h / 2, tabs = o.tabs ?? 5;
    let tb = ''; for (let i = 1; i < tabs; i++) tb += `M${f1(x + w * i / tabs)} ${y + h - 22}L${f1(x + w * i / tabs)} ${y + h}`;
    return `<g transform="rotate(${o.rot ?? -4} ${cx} ${cy})">${fil(rectD(x, y, w, h), 'rgba(31,36,48,.12)', { dx: 4, dy: 5 })}${fil(rectD(x, y, w, h), o.fill || '#fff', { dx: 0, dy: 0 })}${ink(sbox(x, y, w, h, 2), { w: 2.8 })}` +
      letters(title, cx, y + 20, o.ts ?? 12, { seed: hash(title), w: 2.4, s: o.s }) + (o.sub ? letters(o.sub, cx, y + 40, o.ss ?? 10, { seed: hash(o.sub), w: 2, s: o.s }) : '') +
      ink(`M${x + 10} ${y + h - 30}L${x + w - 10} ${y + h - 30}`, { s: GRY, w: 2 }) + ink(tb + `M${x} ${y + h - 22}L${x + w} ${y + h - 22}`, { w: 1.8, op: .7 }) +
      fil(oval(cx, y + 4, 5), RED, { dx: 0, dy: 0 }) + ink(oval(cx, y + 4, 5), { w: 2 }) + '</g>';
  },
  /* NEW: a thought cloud with two trailing bubbles towards (tx, ty) */
  thought(cx, cy, rx, ry, tx, ty) {
    const a = [cx + (tx - cx) * .55, cy + ry + (ty - cy - ry) * .45], b = [cx + (tx - cx) * .8, cy + ry + (ty - cy - ry) * .78];
    return fil(cloud(cx, cy, rx, ry), '#fff', { dx: 3, dy: 3 }) + ink(cloud(cx, cy, rx, ry)) + ink(oval(a[0], a[1], 6), { w: 2.6 }) + ink(oval(b[0], b[1], 3.6), { w: 2.4 });
  }
};

/* ============================================================ MOTION (bound to a scene ctx) */
function use(ctx) {
  const { gsap, RM, $, $$, cue } = ctx;
  const M = { C, P };
  const cueAt = M.cueAt = (t, name, when, k) => t.call(cue, [name, k != null ? { intensity: k } : {}], when);
  const SFX = { pop: 'obj.pop', whoosh: 'obj.whoosh', stamp: 'obj.stamp', tick: 'obj.tick', hop: 'obj.hop', land: 'obj.land', sparkle: 'obj.sparkle',
    strain: 'obj.strain', release: 'obj.release', hit: 'obj.hit', build: 'obj.build', flip: 'obj.flip', draw: 'obj.draw', erase: 'obj.erase',
    scribble: 'obj.scribble', wobble: 'char.wobble', sleep: 'char.sleep', hum: 'char.hum', no: 'char.no', success: 'success',
    reveal: 'sting.reveal', hook: 'sting.hook', fanfare: 'fanfare', night: 'ambient.night', day: 'ambient.day' };
  M.sfx = {}; for (const k in SFX) M.sfx[k] = (t, at, i) => cueAt(t, SFX[k], at, i);
  M.gagT = (name, fb) => { const g = ctx.gagAt(name); return g == null ? fb : g; };
  M.wordT = (line, word, fb, k) => { const w = ctx.wordAt(line, word, k); return w == null ? fb : w; };
  M.mark = (t, name, at) => t.call(ctx.mark, [name], at);
  M.pivot = (el, ox, oy) => { el = typeof el === 'string' ? $(el) : el; const b = el.getBBox(); gsap.set(el, { transformOrigin: `${ox - b.x}px ${oy - b.y}px` }); };

  /* ---- ink: self-drawing strokes + boil (call M.initInk() once, after the scene's markup is complete) ---- */
  let boilable = [], boilFrame = 0, boilAcc = 0;
  M.initInk = (svg = $('#scene')) => {
    const INKS = $$('#scene .ink');
    INKS.forEach(el => {
      let L = 20;
      try { L = el.getTotalLength() || 20; } catch (e) { /* ignore */ }
      el._L = L; el._hid = L * 1.1 + 1.5;
      if (!el.classList.contains('nod')) el.style.strokeDasharray = `${f1(L * 1.1 + 1)} ${f1(L * 3 + 10)}`;
    });
    const jit = (d, rnd, amp) => d.replace(/([A-Za-z])|(-?\d*\.?\d+)/g, (m, c) => c ? c : f1(+m + (rnd() - .5) * 2 * amp) + ' ');
    boilable = INKS.filter(el => !el.classList.contains('nob') && el.tagName === 'path');
    boilable.forEach((el, i) => {
      const d = el.getAttribute('d'), r = rng(1000 + i), amp = el.classList.contains('lt') ? .45 : .7;
      el._v = [d, jit(d, r, amp), jit(d, r, amp)];
      let g = el.parentElement;
      while (g && g !== svg && !g.classList.contains('pg') && g.id !== 'buddy' && g.id !== 'over') g = g.parentElement;
      el._home = g;
    });
  };
  M.boilTick = (time, dt) => {
    if (RM || ctx.state.paused) return;
    boilAcc += dt;
    if (boilAcc < 125) return;
    boilAcc = 0;
    boilFrame = (boilFrame + 1) % 3;
    for (const el of boilable) {
      const h = el._home;
      if (h && h.classList.contains('pg') && !h._on) continue;
      el.setAttribute('d', el._v[boilFrame]);
    }
  };
  const inksIn = el => (el.classList && el.classList.contains('ink') ? [el] : $$('.ink', el)).filter(e => !e.classList.contains('nod'));
  const fillsIn = el => (el.classList && (el.classList.contains('fl') || el.classList.contains('lbl')) ? [el] : $$('.fl, .lbl', el));
  const els = s => typeof s === 'string' ? $$(s) : Array.isArray(s) ? s.flatMap(els) : s ? [s] : [];
  M.els = els;
  M.hideInk = scope => els(scope).forEach(r => { inksIn(r).forEach(e => { e.style.strokeDashoffset = e._hid; }); fillsIn(r).forEach(e => { e.style.opacity = 0; }); });
  M.showInk = scope => els(scope).forEach(r => { inksIn(r).forEach(e => { e.style.strokeDashoffset = 0; }); fillsIn(r).forEach(e => { e.style.opacity = ''; }); });
  /* draw a group's strokes in document order over `dur` seconds (fills fade in with them) */
  M.draw = (t, scope, at, dur = 1, o = {}) => {
    const roots = els(scope);
    const inks = roots.flatMap(inksIn), fills = roots.flatMap(fillsIn);
    if (RM) {
      t.set(inks, { strokeDashoffset: 0 }, at);
      t.fromTo(inks.concat(fills), { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at);
      return;
    }
    const n = inks.length;
    const per = o.per ?? Math.min(.45, Math.max(.12, dur / Math.max(1, n) * 2.4));
    const stg = n > 1 ? Math.max(0, dur - per) / (n - 1) : 0;
    if (n) t.fromTo(inks, { strokeDashoffset: (i, e) => e._hid }, { strokeDashoffset: 0, duration: per, ease: 'power1.inOut', stagger: stg, immediateRender: false }, at);
    if (fills.length) t.fromTo(fills, { opacity: 0 }, { opacity: 1, duration: .28, stagger: fills.length > 1 ? dur * .7 / fills.length : 0, immediateRender: false }, at + Math.min(.3, dur * .35));
    if (!o.quiet) cueAt(t, 'obj.draw', at);
  };
  /* show a hidden group and draw it in (the usual way a prop appears) */
  M.drawIn = (t, sel, at, dur = .5, o = {}) => { t.set(sel, { opacity: 1 }, at); M.draw(t, sel, at, dur, o); };
  M.erase = (t, scope, at, d = .3) => { cueAt(t, 'obj.erase', at, .8); t.to(scope, { opacity: 0, duration: RM ? .2 : d, ease: 'power1.in' }, at); };
  M.pageOn = id => { const g = $('#' + id); g._on = true; gsap.set(g, { opacity: 1 }); };
  M.pageOff = id => { const g = $('#' + id); g._on = false; gsap.set(g, { opacity: 0 }); };
  M.page = (t, id, at) => t.call(M.pageOn, [id], at);
  M.unpage = (t, id, at, d = .3) => { t.to('#' + id, { opacity: 0, duration: RM ? .2 : d }, at); t.call(() => { $('#' + id)._on = false; }, null, at + d); };
  /* NEW (batch 1): a PAGE TURN — `out` folds shut about its spine (scaleX → 0 with a skew, like a sheet turning
     over) and `inn` unfolds from the same spine. Set both groups' transformOrigin to the spine first (M.pivot).
     The cue `obj.flip` fires on `at`; returns the time the new page is fully open. */
  M.pageTurn = (t, out, inn, at, d = .5, o = {}) => {
    cueAt(t, 'obj.flip', at, o.k);
    if (RM) { if (out) t.to(out, { opacity: 0, duration: .2 }, at); if (inn) t.fromTo(inn, { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, at + .1); return at + .35; }
    const h = d / 2;
    if (out) { t.to(out, { scaleX: 0, skewY: o.skew ?? 9, duration: h, ease: 'power2.in' }, at); t.set(out, { opacity: 0 }, at + h); }
    if (inn) {
      t.set(inn, { opacity: 1 }, at + h);
      t.fromTo(inn, { scaleX: 0, skewY: -(o.skew ?? 9) }, { scaleX: 1, skewY: 0, duration: h, ease: 'power2.out', immediateRender: false }, at + h);
    }
    return at + d;
  };

  /* ---- gag helpers ---- */
  M.popIn = (t, sel, at, o = {}) => {
    if (RM) return t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at);
    return t.fromTo(sel, { opacity: 0, scale: o.from ?? .3, y: o.y ?? 0, rotation: o.rot ?? 0 }, { opacity: 1, scale: 1, y: 0, rotation: 0, duration: o.d ?? .5, ease: o.ease ?? 'back.out(2.2)', immediateRender: false }, at);
  };
  M.popOut = (t, sel, at, o = {}) => (RM ? t.to(sel, { opacity: 0, duration: .25 }, at) : t.to(sel, { opacity: 0, scale: o.to ?? .3, duration: o.d ?? .3, ease: 'back.in(2)' }, at));
  /* a stamp slamming down so it LANDS at `at` (shows its ink at once) */
  M.slam = (t, sel, at, o = {}) => {
    t.set(sel, { opacity: 1 }, at - .2);
    t.call(() => M.showInk(sel), null, at - .2);
    if (RM) { t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, at - .2); return; }
    t.fromTo(sel, { scale: o.from ?? 2.6, rotation: o.rot ?? -20 }, { scale: 1, rotation: 0, duration: .2, ease: 'power4.in', immediateRender: false }, at - .2);
  };
  M.shake = (t, sel, at, o = {}) => { if (RM) return; t.fromTo(sel, { [o.prop || 'x']: -(o.amp ?? 3) }, { [o.prop || 'x']: o.amp ?? 3, duration: o.d ?? .05, yoyo: true, repeat: o.n ?? 11, ease: 'none', immediateRender: false }, at); t.to(sel, { [o.prop || 'x']: 0, duration: .05 }, at + (o.d ?? .05) * ((o.n ?? 11) + 1)); };
  M.rock = (t, sel, at, deg, o = {}) => { if (RM) return; t.to(sel, { rotation: deg, duration: o.d ?? .19, yoyo: true, repeat: o.n ?? 5, ease: 'sine.inOut' }, at); };
  M.zipIn = (t, sel, at, x0, x1, o = {}) => {
    if (RM) { t.set(sel, { x: x1 }, at); t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, at); return; }
    const d = o.d ?? .55;
    t.set(sel, { x: x0, opacity: 1, scaleX: 1 }, at);
    if (o.lines) { t.set(o.lines, { opacity: 1 }, at); t.to(o.lines, { opacity: 0, duration: .2 }, at + d * .8); }
    t.to(sel, { x: x1, duration: d, ease: o.ease || 'power3.out' }, at);
  };
  M.zipOut = (t, sel, at, x2, o = {}) => {
    if (RM) { t.to(sel, { opacity: 0, duration: .3 }, at); return; }
    if (o.turn) t.to(sel, { scaleX: -1, duration: .14 }, at - .16);
    if (o.lines) t.set(o.lines, { opacity: 1 }, at);
    t.to(sel, { x: x2, duration: o.d ?? .5, ease: 'power2.in' }, at);
    t.set(sel, { opacity: 0 }, at + (o.d ?? .5) + .01);
  };
  M.deflate = (t, sel, at, o = {}) => {
    if (!RM) t.to(sel, { scaleY: o.sy ?? .4, scaleX: o.sx ?? .6, rotation: o.rot ?? 10, duration: o.d ?? .35, ease: 'power2.in' }, at);
    if (o.fillSel) t.to(o.fillSel, { fill: o.fill || GRY, duration: o.d ?? .3 }, at);
  };
  M.topple = (t, sel, at, o = {}) => {
    if (RM) return;
    const w = o.wob ?? 1.0;
    t.to(sel, { rotation: o.rock ?? 6, duration: .17, yoyo: true, repeat: 5, ease: 'sine.inOut' }, at - w);
    t.to(sel, { rotation: -(o.lean ?? 9), duration: .16, ease: 'sine.inOut' }, at - .16);
    t.to(sel, { rotation: o.deg ?? 80, x: o.x ?? 24, duration: .32, ease: 'power2.in' }, at);
  };
  M.rollAcross = (t, sel, at, o = {}) => {
    if (RM) return;
    const d = o.d ?? 1.7;
    t.fromTo(sel, { x: o.x0 ?? 420, rotation: 0 }, { x: o.x1 ?? -60, rotation: o.spin ?? -720, duration: d, ease: 'none', immediateRender: false }, at);
    t.fromTo(sel, { y: o.y ?? 380 }, { y: (o.y ?? 380) - (o.hop ?? 12), duration: .2, yoyo: true, repeat: o.bounces ?? 7, ease: 'power1.out', immediateRender: false }, at);
  };
  /* a white camera flash over everything (#<id>, a full-page rect) + a flash star group */
  M.flash = (t, at, all, star) => {
    t.fromTo(all, { opacity: .8 }, { opacity: 0, duration: .45, ease: 'power2.out', immediateRender: false }, at);
    if (!star) return;
    if (RM) { t.fromTo(star, { opacity: 1 }, { opacity: 0, duration: .3, immediateRender: false }, at); return; }
    t.fromTo(star, { opacity: 1, scale: .2, rotation: 0 }, { scale: 1.4, rotation: 25, duration: .3, ease: 'power2.out', immediateRender: false }, at);
    t.to(star, { opacity: 0, duration: .2 }, at + .22);
  };
  M.burst = (t, at, x, y, r = 44) => {
    cueAt(t, 'obj.sparkle', at, .7);
    if (RM) return;
    $$('#burst .bs').forEach((s, i) => {
      const a = (-160 + i * 28) * Math.PI / 180, rr = r + (i % 2) * 14;
      t.fromTo(s, { x, y, scale: .2, opacity: 1, rotation: 0 }, { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr, scale: 1, rotation: 120, duration: .55, ease: 'power2.out', immediateRender: false }, at);
      t.to(s, { opacity: 0, scale: .3, duration: .25 }, at + .5);
    });
  };
  /* the 6 sparkle stars used by M.burst (put once in #over) */
  M.burstMarkup = () => `<g id="burst">${Array.from({ length: 6 }, (_, i) => `<g class="bs" opacity="0">${fil(star4(0, 0, 7), [YEL, PNK, BLU][i % 3], { dx: 0, dy: 0 })}${ink(star4(0, 0, 7), { w: 2, c: 'nod' })}</g>`).join('')}</g>`;
  M.meter = (t, at, v, d = .5, sel = '#mfill') => t.to(sel, { scaleY: v, fill: v > .8 ? RED : PNK, duration: d, ease: 'power2.out' }, at);

  /* ---- Buddy rig ---- */
  const POSES = M.POSES = {
    rest: [0, 0, 0, 0], wave: [110, -20, 0, 0], curl: [0, 0, 0, -150], scratch: [145, 85, 0, 0],
    think: [-40, -79, 0, 0], pull: [-118, 24, -55, -31], cheer: [118, -25, -118, 25], point: [0, 0, -78, -20],
    write: [0, 0, 0, 0], tuck: [-36, 0, 36, 0], shrug: [60, -60, -60, 60],
    selfie: [128, -62, 0, 0], phone: [70, -95, 0, 0], dance: [140, -40, -140, 40], hold: [70, -70, -70, 70], cower: [80, -120, -80, 120]
  };
  const ARMS = ['#armL', '#foreL', '#armR', '#foreR'];
  M.pose = (name, t, at, d = .35, ease = 'back.out(1.6)') => {
    const p = POSES[name];
    ARMS.forEach((a, i) => { if (t) t.to(a, { rotation: p[i], duration: RM ? .01 : d, ease }, at); else gsap.set(a, { rotation: p[i] }); });
  };
  M.props = ({ db = false, pencil = false, hat = false, phone = false, cape = false } = {}) => {
    gsap.set('#bDb', { opacity: db ? 1 : 0 });
    gsap.set('#bPencil', { opacity: pencil ? 1 : 0 });
    gsap.set('#bHat', { opacity: hat ? 1 : 0 });
    gsap.set('#bPhone', { opacity: phone ? 1 : 0 });
    gsap.set('#bCape', { opacity: cape ? 1 : 0 });
  };
  const MOUTH = { smile: 'mSmile', grin: 'mGrin', o: 'mO', strain: 'mStrain', sleep: 'mSleep', frown: 'mFrown', whistle: 'mWhistle' };
  const BROW = { smile: [0, 0], grin: [-6, -3], o: [-10, -5], strain: [16, 3], sleep: [0, 2], frown: [-16, 0], whistle: [-4, -2] };
  /* expressions: smile · grin · o · strain · sleep · frown · whistle */
  M.face = n => {
    for (const k in MOUTH) $('#' + MOUTH[k]).style.opacity = k === n ? 1 : 0;
    const shut = n === 'sleep';
    $('#eyesOpen').style.opacity = shut ? 0 : 1;
    $('#eyesShut').style.opacity = shut ? 1 : 0;
    const [r, y] = BROW[n] || [0, 0];
    gsap.to('#browL', { rotation: r, y, duration: .15, overwrite: true });
    gsap.to('#browR', { rotation: -r, y, duration: .15, overwrite: true });
    gsap.to('#eyesOpen', { scaleY: n === 'strain' ? .7 : n === 'o' ? 1.1 : 1, duration: .16, overwrite: true });
    gsap.to('#bSweat', { opacity: n === 'strain' ? 1 : 0, duration: .2, overwrite: true });
  };
  M.fc = (t, n, at) => t.call(M.face, [n], at);
  M.look = (t, at, x, y) => t.to('.pupil', { x, y, duration: .3, ease: 'power2.out' }, at);
  let buddy, bdy, carry = null;
  M.buddyRig = () => {
    buddy = $('#buddy'); bdy = $('#bdy');
    M.pivot(buddy, 0, 0); M.pivot(bdy, 0, 0); M.pivot('#bIdle', 0, 0);
    M.pivot('#armL', -43, -94); M.pivot('#foreL', -60, -70); M.pivot('#armR', 43, -94); M.pivot('#foreR', 60, -70);
    M.pivot('#bEyes', 0, -114); M.pivot('#eyesOpen', 0, -114); M.pivot('#browL', -16, -138); M.pivot('#browR', 16, -138);
    M.pivot('#bCape', -30, -140);
    return { buddy, bdy };
  };
  M.hop = (t, at, x, y, o = {}) => {
    const d = o.d ?? .5, h = o.h ?? 36;
    if (RM) { t.to(buddy, { x, y, scale: o.s ?? gsap.getProperty(buddy, 'scaleX'), rotation: o.rot ?? 0, duration: .3 }, at); return; }
    t.to(bdy, { scaleX: 1.14, scaleY: .84, duration: .1, ease: 'power1.out' }, at);
    t.to(bdy, { scaleX: .9, scaleY: 1.12, duration: .12 }, at + .1);
    t.to(buddy, { x, duration: d, ease: 'none' }, at + .14);
    if (o.s != null) t.to(buddy, { scale: o.s, duration: d, ease: 'power1.inOut' }, at + .14);
    t.to(buddy, { rotation: o.rot ?? 0, duration: d, ease: 'power1.inOut' }, at + .14);
    t.to(buddy, { y: () => Math.min(gsap.getProperty(buddy, 'y'), y) - h, duration: d / 2, ease: 'power2.out' }, at + .14);
    t.to(buddy, { y, duration: d / 2, ease: 'power2.in' }, at + .14 + d / 2);
    t.to(bdy, { scaleX: 1.2, scaleY: .8, duration: .07 }, at + .14 + d);
    t.to(bdy, { scaleX: 1, scaleY: 1, duration: .5, ease: 'elastic.out(1,.4)' }, at + .21 + d);
    cueAt(t, 'obj.hop', at + .14 + d);
  };
  /* put Buddy at this beat's spot: hop over from the last beat when the reel is flowing */
  M.place = (t, x, y, s, o = {}) => {
    if (carry && !RM) { gsap.set(buddy, carry); M.hop(t, o.at ?? 0, x, y, { s, rot: o.rot ?? 0, d: o.d ?? .55, h: o.h }); }
    else gsap.set(buddy, { x, y, scale: s, rotation: o.rot ?? 0 });
  };
  /* engine hooks: before(n, prev) remembers where Buddy was so the next beat can hop from there */
  M.beforeBeat = (n, prevBeat) => {
    const prevT = { x: gsap.getProperty(buddy, 'x'), y: gsap.getProperty(buddy, 'y'), scale: gsap.getProperty(buddy, 'scaleX'), rotation: gsap.getProperty(buddy, 'rotation') };
    carry = (n === prevBeat + 1 && Math.abs(prevT.rotation) < 1) ? prevT : null;
  };
  M.afterBeat = () => { carry = null; };
  const CURL = M.CURL = { v: 0 };                     // how far the dumbbell is curled (0..1), for the strain layer
  M.curl = (t, at, list, ease = 'power2.inOut') => {
    let tt = at;
    for (const [d, depth = -150] of list) {
      const k = Math.min(1, -depth / 150);
      t.to(CURL, { v: k, duration: d * .55, ease }, tt);
      t.to(CURL, { v: 0, duration: d * .45, ease }, tt + d * .55);
      cueAt(t, 'obj.strain', tt, k);
      cueAt(t, 'obj.release', tt + d * .97, k * .8);
      t.to('#foreR', { rotation: depth, duration: d * .55, ease }, tt);
      if (!RM) t.to(bdy, { scaleY: .97, scaleX: 1.02, duration: d * .55, ease }, tt);
      t.to('#foreR', { rotation: 0, duration: d * .45, ease }, tt + d * .55);
      if (!RM) t.to(bdy, { scaleY: 1, scaleX: 1, duration: d * .45, ease }, tt + d * .55);
      tt += d;
    }
    return tt;
  };
  M.wobble = (t, at, k = 1) => {   /* form falls apart */
    if (RM) return;
    t.to(bdy, { rotation: 9 * k, duration: .12, ease: 'sine.out' }, at);
    t.to(bdy, { rotation: -8 * k, duration: .16, ease: 'sine.inOut' }, at + .12);
    t.to(bdy, { rotation: 5 * k, duration: .14, ease: 'sine.inOut' }, at + .28);
    t.to(bdy, { rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }, at + .42);
  };
  M.headShake = (t, at, n = 5, deg = 6) => { if (!RM) t.to(bdy, { rotation: deg, duration: .1, yoyo: true, repeat: n, ease: 'sine.inOut' }, at); };
  M.jump = (t, at, h = 24) => {
    if (RM) return;
    t.to(buddy, { y: '-=' + h, duration: .22, ease: 'power2.out' }, at);
    t.to(buddy, { y: '+=' + h, duration: .2, ease: 'power2.in' }, at + .22);
    t.to(bdy, { scaleY: .85, scaleX: 1.15, duration: .07 }, at + .42);
    t.to(bdy, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.4)' }, at + .49);
    cueAt(t, 'obj.hop', at + .42, .8);
  };
  M.buddyIdle = amb => {
    amb(gsap.to('#bIdle', { scaleY: 1.018, scaleX: .992, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.timeline({ repeat: -1, repeatDelay: 2.6 }).to('#bEyes', { scaleY: .1, duration: .07 }).to('#bEyes', { scaleY: 1, duration: .1 }));
  };
  M.resetBuddy = () => {
    M.showInk(buddy);
    gsap.set(bdy, { scaleX: 1, scaleY: 1, rotation: 0, x: 0, y: 0 });
    M.pose('rest'); M.props({}); M.face('smile');
    gsap.set('.pupil', { x: 0, y: 0 });
    gsap.set('#bEyes', { scaleY: 1 });
    gsap.set('#bCape', { scaleX: 1, scaleY: 1, rotation: 0, skewY: 0 }); gsap.set('#bCapeF', { fill: RED });
    CURL.v = 0;
  };

  /* ---- crew ---- */
  M.crewOrigins = () => $$('.crew').forEach(c => {
    const b = c.querySelector('.cb'), h = c.querySelector('.ham'), bg = c.querySelector('.bang');
    M.pivot(b, 0, 0); M.pivot(h, 0, -26); gsap.set(bg, { transformOrigin: '50% 50%' });
    c._x = gsap.getProperty(c, 'x'); c._y = gsap.getProperty(c, 'y'); c._s = gsap.getProperty(c, 'scaleX');
  });
  M.hammerOnce = (t, c, at) => {
    const h = c.querySelector('.ham'), bg = c.querySelector('.bang');
    if (RM) { t.fromTo(bg, { opacity: 1 }, { opacity: 0, duration: .3, immediateRender: false }, at + .2); return; }
    t.to(h, { rotation: -50, duration: .15, ease: 'power2.out' }, at);
    t.to(h, { rotation: 20, duration: .09, ease: 'power3.in' }, at + .15);
    t.fromTo(bg, { opacity: 1, scale: .4 }, { opacity: 0, scale: 1.3, duration: .35, immediateRender: false }, at + .24);
    t.to(h, { rotation: 0, duration: .2 }, at + .33);
  };
  M.hammerLoop = (c, delay = 0) => {
    const t = gsap.timeline({ repeat: -1, repeatDelay: .4, delay });
    M.hammerOnce(t, c, 0);
    cueAt(t, 'obj.hit', .24);
    if (!RM) t.to(c.querySelector('.cb'), { scaleY: .9, scaleX: 1.08, duration: .08, yoyo: true, repeat: 1 }, .22);
    return t;
  };
  M.crewIn = (t, c, at) => {
    t.set(c, { opacity: 1 }, at);
    M.draw(t, c, at, .5, { quiet: true });
    if (!RM) t.fromTo(c.querySelector('.cb'), { scaleY: .3, scaleX: 1.4 }, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1,.4)', immediateRender: false }, at + .3);
    cueAt(t, 'obj.pop', at + .3);
  };
  M.crewCheer = sel => {
    if (RM) return;
    $$(sel).forEach((c, i) => {
      const b = c.querySelector('.cb'), t = gsap.timeline({ repeat: -1, repeatDelay: 1.1, delay: i * .25 });
      t.to(c, { y: c._y - 16, duration: .2, ease: 'power2.out' });
      t.to(c, { y: c._y, duration: .2, ease: 'power2.in' });
      t.to(b, { scaleY: .8, scaleX: 1.2, duration: .06 });
      t.to(b, { scaleY: 1, scaleX: 1, duration: .4, ease: 'elastic.out(1,.4)' });
    });
  };
  M.zzzLoop = sel => {
    const z = $$(sel);
    if (RM) { gsap.set(z, { opacity: 1 }); return; }
    const t = gsap.timeline({ repeat: -1 });
    z.forEach((el, i) => {
      t.fromTo(el, { opacity: 0, y: 10, x: -4 }, { opacity: 1, y: -4, x: 2, duration: .7, ease: 'sine.out' }, i * .45);
      t.to(el, { opacity: 0, y: -14, x: 6, duration: .6, ease: 'sine.in' }, i * .45 + .9);
    });
  };
  return M;
}

/* ============================================================ CONTACT SHEET */
const sheet = () => {
  const b = P.buddy();
  return [
    ['Buddy (rest)', `<g transform="translate(80 200)">${b}</g>`],
    ['Buddy + cape, phone, hat', `<g transform="translate(90 200)">${b.replace('id="bCape" opacity="0"', 'id="bCape"').replace('id="bPhone" opacity="0"', 'id="bPhone"').replace('id="bHat" opacity="0"', 'id="bHat"')}</g>`],
    ['crew', P.crew('c', 30, 70, YEL, 1.2)], ['uncle', `<g transform="translate(40 130)">${P.uncle()}</g>`], ['egoBuddy', `<g transform="translate(60 130)">${P.egoBuddy().replace('opacity="0"', '')}</g>`],
    ['soreBuddy', `<g transform="translate(30 70)">${P.soreBuddy()}</g>`], ['scooter', `<g transform="translate(110 100)">${P.scooter()}</g>`], ['camera', `<g transform="translate(40 100)">${P.camera()}</g>`],
    ['spotter', P.spotter(40, 170)], ['phone + textBubble', P.phone(20, 40) + P.textBubble(46, 0, 110, 50, 40, 60)], ['stamp', P.stamp(60, 30, 110, 40, 'URGENT')],
    ['ovalStamp', P.ovalStamp(40, 34, 34, 30, 'SENT')], ['bill + coin', P.bill(34, 44) + P.coin(80, 70)], ['envelope', P.envelope(60, 40, 110, 70, { word: 'ORDER', ws: 16 })],
    ['scoreboard', P.scoreboard(0, 10)], ['chat', P.chat(0, 0, 50) + P.chat(0, 36, 50, 'SIX!')], ['logbook + redPen', P.logbook(60, 40) + `<g transform="translate(110 70)">${P.redPen()}</g>`],
    ['grade', P.grade(40, 34)], ['tumbleweed', P.tumbleweed(14, 14)], ['stairs', P.stairs(0, 0)], ['building', P.building(0, 90, 52, 3, 26)],
    ['dumbbells', P.dumbbell(30, 20, false) + P.dumbbell(30, 60, true)], ['barbell', P.barbell(60, 30, 56)], ['bench', P.bench(60, 60)],
    ['meter', `<defs><clipPath id="mclip"><rect x="-11" y="0" width="22" height="140" rx="11"/></clipPath></defs><g transform="translate(20 20)">${P.meter('m', 'mf')}</g>`],
    ['sticky notes', P.sticky(40, 40, 70, 62, SY, -6, letters('A', 40, 43, 28)) + P.sticky(120, 40, 70, 62, SP, 3, letters('B', 120, 43, 28))],
    ['examPaper', P.examPaper(0, 0, 200, 150, 'TODAY')], ['sandTimer + fuelTank', P.sandTimer(20, 30) + P.fuelTank(100, 30)], ['tally', P.tally(0, 0, 7)],
    ['arrow + loop + check + cross', P.arrow(0, 40, 80, 0) + ink(loop(130, 24, 26, 20), { s: RED, w: 3.4 }) + ink(check(200, 28), { s: RED, w: 4 }) + ink(cross(250, 24, 14), { s: RED, w: 4 })],
    ['thought cloud', fil(cloud(70, 50, 60, 36), '#fff', { dx: 3, dy: 3 }) + ink(cloud(70, 50, 60, 36))],
    ['flashStar + notes', P.flashStar(30, 30) + `<g transform="translate(90 40)">${P.notes()}</g>`],
    ['desk + waterBottle', P.desk(80, 80) + P.waterBottle(170, 80)], ['highlight + numberLine', P.highlight(40, 120, 10) + P.numberLine(10, 230, 50)],
    ['rackDb', P.rackDb(60, 80)], ['scale', P.scale(100, 10)], ['heart + broken', P.heart(24, 24) + P.heart(74, 24, 18, { broken: true })],
    ['flask + monitor', P.flask(24, 60) + P.monitor(60, 4)], ['goldStar + blank', P.goldStar(26, 26) + P.blank(60, 220, 40)],
    ['letters', letters('ABC 0123456789', 0, 10, 14, { anchor: 'start' }) + letters('3 SETS 8-10 2 MIN', 0, 36, 14, { anchor: 'start', s: RED })],
    ['letters × @ ( ) # =', letters('3 × 8–10 @ 2 RIR = OK', 0, 14, 15, { anchor: 'start' }) + letters('(10 MARKS) #1', 0, 44, 13, { anchor: 'start', s: RED })],
    ['deskFront', P.deskFront(90, 90, 150)], ['tank + drop', P.tank(90, 62, 150, 76, 'kt', 4, { label: 'CLEAN REPS LEFT', ls: 8 }) + P.drop(200, 60, 10)],
    ['miniBuddy moods', P.miniBuddy(30, 80, { mood: 'smile' }) + P.miniBuddy(90, 80, { mood: 'yawn' }) + P.miniBuddy(150, 80, { mood: 'grit' }) + P.miniBuddy(230, 80, { mood: 'dizzy', lying: true })],
    ['sofa', P.sofa(80, 84)], ['teaCup', P.teaCup(40, 74)], ['calculator', P.calculator(34, 44)], ['scrape', P.scrape(110, 40, 80)],
    ['flyer', P.flyer(70, 56, 120, 96, 'TUITION', { sub: 'CLASSES' })], ['thought', P.thought(80, 40, 60, 30, 20, 110)]
  ];
};

(window.ReelKit = window.ReelKit || {}).sketchbook = { id: 'sketchbook', C, parts: P, use, sheet };
})();
