/* LiftLog live reels — COMIC SCENE KIT (reusable parts; lesson-independent). Catalogue: ../KIT.md
   Every beat is its own comic page: angled panels snapping in, thick 4–5 px ink, halftone shading
   (patterns from K.defs()), sound-words, the caped Muscle hero, sidekicks, the hero's HQ.

     const K = ReelKit.comic, P = K.parts;       // markup builders (pure strings)
     bodyHTML: K.defs()                          // the shared halftone patterns, once per page
     const M = K.use(ctx);  M.mount({ H, body, label })   // build a page, rig every hero/kid/HQ/panel in it
     P.panel(id, pts, bg, inner, { ht, burst, top, show })  ·  M.panelIn(t, id, at, 'l'|'r'|'u'|'d')

   Pages are rebuilt per beat, so ids only need to be unique within one page. Characters are drawn around
   their feet at (0,0) and placed with (x, y, scale). Sound-words: P.fx(id, 'POW!', x, y, o) + M.pow(t, id, at). */
(() => {
'use strict';
const INK = '#111', RED = '#e63946', BLUE = '#1d6fd8', YEL = '#ffd21f', CAP = '#ffe14d', PAPER = '#fdf3dc',
  NIGHT = '#123a7e', SKY = '#cfe0fb', DRED = '#a8172a', GRN = '#2fbf71', PURP = '#7b3fe4', SKIN = '#ffcf9e', GREY = '#9aa3ad';
const C = { INK, RED, BLUE, YEL, CAP, PAPER, NIGHT, SKY, DRED, GRN, PURP, SKIN, GREY };
const st = (w = 5, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const f1 = v => (+v).toFixed(1);
const defs = () => `<svg id="defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="htInk" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="1.6" fill="#111"/></pattern>
    <pattern id="htRed" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="2" fill="#a8172a"/></pattern>
    <pattern id="htBlue" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.2" fill="#1458b4"/></pattern>
    <pattern id="htYel" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.1" fill="#f0a800"/></pattern>
    <pattern id="htPaper" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4.5" cy="4.5" r="1.7" fill="#ecd29a"/></pattern>
    <pattern id="htNight" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2" fill="#24519f"/></pattern>
    <pattern id="htSky" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2" fill="#a9c9f5"/></pattern>
    <pattern id="htPurp" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.1" fill="#4f1fae"/></pattern>
    <pattern id="htGrn" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="4" cy="4" r="2.1" fill="#1d8a50"/></pattern>
  </defs>
</svg>`;
function starPath(n, rx, ry, inner, seed = 1) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 1 + .16 * Math.sin(seed * 7.3 + i * 2.1) : inner;
    d += (i ? 'L' : 'M') + f1(Math.cos(a) * rx * r) + ' ' + f1(Math.sin(a) * ry * r);
  }
  return d + 'Z';
}

/* ============================================================ PARTS (markup) */
const P = {
  st, f1, starPath,
  burst(cx, cy, n, col, R = 760, op = 1) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + .5) / n) * Math.PI * 2;
      d += `M${cx} ${cy}L${f1(cx + R * Math.cos(a0))} ${f1(cy + R * Math.sin(a0))}L${f1(cx + R * Math.cos(a1))} ${f1(cy + R * Math.sin(a1))}Z`;
    }
    return `<path class="burst" d="${d}" fill="${col}" opacity="${op}"/>`;
  },
  speedLines(id, cx, cy, n, r0, col = INK, R = 520) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + .13 * Math.sin(i * 3.7), w = .018 + .012 * Math.abs(Math.sin(i * 1.9));
      const rr = r0 * (1 + .35 * Math.abs(Math.sin(i * 2.3)));
      d += `M${f1(cx + Math.cos(a) * rr)} ${f1(cy + Math.sin(a) * rr)}L${f1(cx + Math.cos(a - w) * R)} ${f1(cy + Math.sin(a - w) * R)}L${f1(cx + Math.cos(a + w) * R)} ${f1(cy + Math.sin(a + w) * R)}Z`;
    }
    return `<path id="${id}" class="speed" d="${d}" fill="${col}" opacity="0"/>`;
  },
  streaks(id, x0, x1, ys, col = '#fff') {
    return `<g id="${id}" opacity="0" stroke="${col}" stroke-width="4" stroke-linecap="round">${ys.map((y, i) => `<path d="M${x0 + (i % 3) * 14} ${y}H${x1 - (i % 2) * 22}"/>`).join('')}</g>`;
  },
  /* onomatopoeia: jagged burst + outlined lettering (M.pow) */
  fx(id, text, x, y, o = {}) {
    const size = o.size || 34, rot = o.rot ?? -8, w = o.w || text.length * size * .56;
    const bx = o.box === false ? '' : `<path d="${starPath(o.n || 13, w / 2 + size * .62, size * .98 + 6, o.inner || .74, o.seed || 3)}" fill="${o.bg || YEL}" ${st(4)}/>`;
    const ty = size * .36;
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><g id="${id}" class="fxi" opacity="0">${bx}
    <text x="3.5" y="${f1(ty + 3.5)}" text-anchor="middle" class="fx" font-size="${size}" textLength="${f1(w)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${text}</text>
    <text x="0" y="${f1(ty)}" text-anchor="middle" class="fx fxs" font-size="${size}" textLength="${f1(w)}" lengthAdjust="spacingAndGlyphs" fill="${o.fill || RED}">${text}</text>
  </g></g>`;
  },
  /* narrator caption box (auto-sized after mount) */
  capbox(text, x, y, o = {}) {
    const size = o.size || 13;
    return `<g class="ab"${o.id ? ` id="${o.id}"` : ''} data-pad="${o.pad || 7}">
    <rect class="abs" fill="${INK}"/><rect class="abr" fill="${o.bg || CAP}" stroke="${INK}" stroke-width="3"/>
    <text x="${x}" y="${y}" class="lb" font-size="${size}" fill="${o.fg || INK}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${text}</text></g>`;
  },
  /* speech / thought balloon pointing at (tx, ty) */
  bubble(id, cx, cy, rx, ry, text, tx, ty, o = {}) {
    const size = o.size || 22;
    const ang = Math.atan2(ty - cy, tx - cx), sp = .3;
    const p1 = `${f1(cx + Math.cos(ang - sp) * rx * .82)} ${f1(cy + Math.sin(ang - sp) * ry * .82)}`;
    const p2 = `${f1(cx + Math.cos(ang + sp) * rx * .82)} ${f1(cy + Math.sin(ang + sp) * ry * .82)}`;
    let tail, cover = '';
    if (o.thought) {
      const ex = cx + Math.cos(ang) * rx, ey = cy + Math.sin(ang) * ry;
      tail = [.35, .72].map((k, i) => `<circle cx="${f1(ex + (tx - ex) * k)}" cy="${f1(ey + (ty - ey) * k)}" r="${7 - i * 3}" fill="#fff" ${st(3.5)}/>`).join('');
    } else {
      tail = `<path d="M${p1}L${tx} ${ty}L${p2}Z" fill="#fff" ${st(4)}/>`;
      cover = `<path d="M${p1}L${tx} ${ty}L${p2}Z" fill="#fff"/>`;
    }
    return `<g id="${id}" class="bub" opacity="0">${tail}<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" ${st(4)}/>${cover}
    <text x="${cx}" y="${f1(cy + size * .36)}" text-anchor="middle" class="${o.fxfont ? 'fx' : 'lbs'}" font-size="${size}" fill="${o.fill || INK}">${text}</text></g>`;
  },
  sparkG(id, col = YEL) { return `<g id="${id}" fill="${col}" ${st(2.5)}>${Array.from({ length: 5 }, () => `<path d="M0-10Q2-2 10 0Q2 2 0 10Q-2 2-10 0Q-2-2 0-10Z" opacity="0"/>`).join('')}</g>`; },
  tick(id, x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g id="${id}" class="pop" opacity="0"><rect x="-14" y="-14" width="28" height="28" fill="${BLUE}" ${st(3.5)} transform="rotate(-6)"/>
    <path d="M-7 0l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  },
  /* a rubber stamp (rotated box + big word), class "pop" — slam with M.slam */
  stamp(id, x, y, word, o = {}) {
    const w = o.w ?? 160, h = o.h ?? 36, col = o.color || BLUE, fs = o.fs ?? h * .66;
    return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? -8})"><g id="${id}" class="pop" opacity="0">
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#fff"${o.fo != null ? ` fill-opacity="${o.fo}"` : ''} stroke="${col}" stroke-width="5"/>
      <rect x="${-w / 2 + 6}" y="${-h / 2 + 6}" width="${w - 12}" height="${h - 12}" fill="none" stroke="${col}" stroke-width="2.5"/>
      <text x="0" y="${f1(fs * .36)}" text-anchor="middle" class="lb" font-size="${f1(fs)}" textLength="${f1(w * .84)}" lengthAdjust="spacingAndGlyphs" fill="${col}">${word}</text></g></g>`;
  },
  STARS: pts => pts.map(([x, y, r]) => `<path d="M0-${r}Q${r * .2}-${r * .2} ${r} 0Q${r * .2} ${r * .2} 0 ${r}Q-${r * .2} ${r * .2}-${r} 0Q-${r * .2}-${r * .2} 0-${r}Z" transform="translate(${x} ${y})" fill="#fff"/>`).join(''),
  MOON: (x, y, r) => `<path d="M${x + r * .2} ${y - r}a${r} ${r} 0 1 0 ${r * .75} ${r * 1.55}a${r * .82} ${r * .82} 0 1 1 ${-r * .75} ${-r * 1.55}z" fill="${CAP}" ${st(4)}/>`,

  /* ---- the hero (feet at 0,0; ~165 tall): .hb body, .cape (.capeC cloth), .al/.ar arms, .db dumbbell (.dl/.dh),
     .pp pupils, mouths .m-<face>, .phone in the left hand (o.phone) ---- */
  dumbbell(kind) {
    const light = `<g class="dl"${kind === 'light' ? '' : ' opacity="0"'}><path d="M6 40H38" ${st(5)}/>
    <rect x="3" y="31" width="8" height="18" fill="${RED}" ${st(3)}/><rect x="33" y="31" width="8" height="18" fill="${RED}" ${st(3)}/></g>`;
    const heavy = `<g class="dh"${kind === 'heavy' ? '' : ' opacity="0"'}><path d="M-6 40H50" ${st(6)}/>
    <rect x="-4" y="18" width="12" height="44" fill="#2b2b2b" ${st(3.5)}/><rect x="36" y="18" width="12" height="44" fill="#2b2b2b" ${st(3.5)}/>
    <rect x="7" y="25" width="7" height="30" fill="${RED}" ${st(3)}/><rect x="30" y="25" width="7" height="30" fill="${RED}" ${st(3)}/>
    <path d="M-1 23v12M39 23v12" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/></g>`;
    return `<g class="db">${light}${heavy}</g>`;
  },
  arm(s, inner = '') {
    return `<path d="M0 0Q${16 * s} 14 ${22 * s} 38" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>
    <path d="M0 0Q${16 * s} 14 ${22 * s} 38" fill="none" stroke="${BLUE}" stroke-width="9" stroke-linecap="round"/>${inner}
    <circle cx="${22 * s}" cy="40" r="10" fill="${YEL}" ${st(4)}/>`;
  },
  hero(id, x, y, s = 1, o = {}) {
    const BODY = 'M0 -152C36 -152 50 -118 49 -84C48 -50 32 -30 0 -30C-32 -30 -48 -50 -49 -84C-50 -118 -36 -152 0 -152Z';
    const m = o.face || 'smile', vis = k => (k === m ? '' : ' opacity="0"');
    const phone = `<g class="phone"${o.phone ? '' : ' opacity="0"'}><rect x="-36" y="14" width="22" height="38" rx="4" fill="#2b2b2b" ${st(3.5)}/><rect x="-32" y="19" width="14" height="24" fill="#8fc3ff"/><circle class="flash" cx="-25" cy="17" r="3" fill="${YEL}"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g id="${id}" class="hero"><g class="hb">
    <ellipse cx="0" cy="1" rx="52" ry="7" fill="${INK}" opacity=".22"/>
    <g class="cape"><path class="capeC" d="M-26 -128C-52 -84-62 -40-66 -6L-34 -14-2 -5 30 -14 66 -6C62 -40 52 -84 26 -128Z" fill="${o.cape || YEL}" ${st(4.5)}/>
      <path class="capeH" d="M26 -128C46 -90 58 -50 66 -6L46 -11C47 -50 41 -94 26 -128Z" fill="url(#htYel)"/></g>
    <path d="M-16 -42V-12M16 -42V-12" stroke="${INK}" stroke-width="17"/><path d="M-16 -42V-12M16 -42V-12" stroke="${BLUE}" stroke-width="8"/>
    <path d="M-32 1q-2-15 9-16h14V1Z" fill="${RED}" ${st(4)}/><path d="M32 1q2-15-9-16H9V1Z" fill="${RED}" ${st(4)}/>
    <g class="armL" transform="translate(-44 -84)"><g class="al">${P.arm(-1, phone)}</g></g>
    <path d="${BODY}" fill="${o.body || RED}" ${st(5)}/>
    <clipPath id="${id}-bodyclip"><path d="${BODY}"/></clipPath>
    <g clip-path="url(#${id}-bodyclip)"><ellipse cx="44" cy="-80" rx="26" ry="80" fill="url(#htRed)"/><ellipse cx="0" cy="-22" rx="60" ry="22" fill="url(#htRed)"/></g>
    <path d="M-36 -44q-10-18-6-38M36 -44q10-18 6-38" fill="none" stroke="${DRED}" stroke-width="3" stroke-linecap="round"/>
    <path d="M-30 -126q6-16 20-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>
    <path d="M-4 -150q2-20 24-16q-10 3-12 15z" fill="${INK}"/>
    <path d="M-47 -52Q0 -39 47 -52L45 -39Q0 -27 -45 -39Z" fill="${YEL}" ${st(4)}/>
    <rect x="-11" y="-51" width="22" height="17" fill="${RED}" ${st(3)}/>
    <text x="0" y="-37.5" text-anchor="middle" class="lb" font-size="14" fill="${YEL}">M</text>
    <g class="face">
      <path d="M44 -112l22 -10-5 11 7 7-25 2z" fill="${BLUE}" ${st(3.5)}/>
      <path d="M-46 -114Q0 -126 46 -114L44 -88Q0 -98 -44 -88Z" fill="${BLUE}" ${st(4.5)}/>
      <g class="eo"${m === 'sleep' ? ' opacity="0"' : ''}>
        <ellipse cx="-19" cy="-102" rx="12" ry="9.5" fill="#fff" ${st(3)}/><ellipse cx="19" cy="-102" rx="12" ry="9.5" fill="#fff" ${st(3)}/>
        <g class="pp"><circle cx="-17" cy="-101" r="4.8" fill="${INK}"/><circle cx="21" cy="-101" r="4.8" fill="${INK}"/></g>
      </g>
      <g class="ec"${m === 'sleep' ? '' : ' opacity="0"'}><path d="M-30 -102q11 8 22 0M8 -102q11 8 22 0" fill="none" ${st(4)}/></g>
      <g class="br"${m === 'grit' || m === 'frown' ? '' : ' opacity="0"'}><path d="M-32 -122l22 7M32 -122l-22 7" ${st(5)}/></g>
      <g class="m-smile"${vis('smile')}><path d="M-15 -76Q0 -56 15 -76Z" fill="${INK}" ${st(3)}/><path d="M-6 -66q6-4 12 0q-6 5-12 0z" fill="#ff8a95"/></g>
      <g class="m-grin"${vis('grin')}><path d="M-21 -79Q0 -50 21 -79Z" fill="${INK}" ${st(3)}/><path d="M-17 -77h34" stroke="#fff" stroke-width="4"/></g>
      <g class="m-grit"${vis('grit')}><rect x="-17" y="-80" width="34" height="14" rx="3" fill="#fff" ${st(3.5)}/><path d="M-17 -73h34M-6 -80v14M6 -80v14" stroke="${INK}" stroke-width="2.5"/></g>
      <g class="m-o"${vis('o')}><ellipse cx="0" cy="-71" rx="7" ry="9" fill="${INK}"/></g>
      <g class="m-frown"${vis('frown')}><path d="M-13 -66q13-13 26 0" fill="none" ${st(4.5)}/></g>
      <g class="m-sleep"${vis('sleep')}><path d="M-8 -71q8 5 16 0" fill="none" ${st(4)}/></g>
      <path class="sweat" d="M54 -128q8 10 0 15q-8-5 0-15z" fill="#bfe0ff" ${st(2.5)} opacity="0"/>
    </g>
    <g class="armR" transform="translate(44 -84)"><g class="ar">${P.arm(1, o.db ? P.dumbbell(o.db) : '')}</g></g>
  </g></g></g>`;
  },
  /* a night-crew sidekick (feet at 0,0; ~56 tall), .kb body, .tool, .bang */
  kid(id, x, y, s, col, flip) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><g id="${id}" class="kid"><g class="kb"><g transform="scale(${flip ? -1 : 1} 1)">
    <ellipse cx="0" cy="1" rx="18" ry="4" fill="${INK}" opacity=".25"/>
    <path d="M-6 -40L-24 -4 6 -10Z" fill="${RED}" ${st(3.5)}/>
    <path d="M-7 -16v14M7 -16v14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="0" cy="-30" r="18" fill="${col}" ${st(4)}/>
    <path d="M9 -45a18 18 0 0 1 0 30a22 22 0 0 0 0-30z" fill="url(#htInk)" opacity=".35"/>
    <path d="M-16 -42q16-22 32 0z" fill="${col === YEL ? RED : YEL}" ${st(3.5)}/>
    <rect x="-14" y="-38" width="28" height="12" rx="6" fill="#fff" ${st(3)}/>
    <circle cx="-6" cy="-32" r="2.8" fill="${INK}"/><circle cx="6" cy="-32" r="2.8" fill="${INK}"/>
    <path d="M-5 -20q5 5 10 0" fill="none" ${st(3)}/>
    <g class="tool"><path d="M12 -26l14 -12" ${st(5)}/><rect x="20" y="-50" width="16" height="10" fill="#fff" ${st(3)} transform="rotate(-40 28 -45)"/></g>
    <g class="bang" opacity="0"><path d="${starPath(8, 11, 11, .5, 2)}" transform="translate(40 -50)" fill="${YEL}" ${st(2.5)}/></g>
  </g></g></g></g>`;
  },
  /* the hero's HQ (bottom centre at 0,0): .nf new floor (M.growFloor), .roof, .win windows, optional window face */
  hq(id, x, y, s, o = {}) {
    const f = o.floor || 0, lit = o.lit ? YEL : '#9fc2f2';
    const winFace = sleep => `<g class="wface"><circle cx="0" cy="-62" r="15" fill="${RED}" ${st(3)}/>
    <path d="M-15 -68Q0 -73 15 -68L14 -59Q0 -63 -14 -59Z" fill="${BLUE}" ${st(2.5)}/>
    <g class="wz"${sleep ? '' : ' opacity="0"'}><path d="M-10 -64q4 3 8 0M2 -64q4 3 8 0" fill="none" ${st(2.5)}/></g>
    <g class="wo"${sleep ? ' opacity="0"' : ''}><circle cx="-6" cy="-64" r="3" fill="#fff"/><circle cx="6" cy="-64" r="3" fill="#fff"/><path d="M-5 -55q5-4 10 0" fill="none" ${st(2.5)}/></g></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g id="${id}" class="hq" data-f="${f}">
    <rect x="-78" y="-3" width="156" height="7" fill="${INK}" opacity=".3"/>
    <g class="nf"${f ? '' : ' opacity="0"'}>
      <rect x="-60" y="-150" width="120" height="34" fill="${YEL}" ${st(5)}/>
      <rect x="-60" y="-150" width="120" height="34" fill="url(#htYel)" opacity=".7"/>
      <rect x="-44" y="-142" width="18" height="18" fill="${BLUE}" ${st(3)}/><rect x="-9" y="-142" width="18" height="18" fill="${BLUE}" ${st(3)}/><rect x="26" y="-142" width="18" height="18" fill="${BLUE}" ${st(3)}/>
    </g>
    <g class="roof">
      <path d="M40 -170v-40" ${st(4)}/><path class="flag" d="M40 -210l30 8-30 8z" fill="${RED}" ${st(3.5)}/>
      <path d="M-72 -150h144l-12 -22h-120z" fill="${RED}" ${st(5)}/>
      <path d="M-72 -150h144l-3 -6h-138z" fill="url(#htRed)"/>
    </g>
    <rect x="-64" y="-118" width="128" height="118" fill="${BLUE}" ${st(5)}/>
    <rect x="-64" y="-118" width="128" height="118" fill="url(#htBlue)" opacity=".8"/>
    <path d="M-64 -30h128M-64 -60h20M44 -60h20M-64 -90h20M44 -90h20" stroke="${INK}" stroke-width="2.5" opacity=".45"/>
    <rect x="-56" y="-116" width="112" height="20" fill="${YEL}" ${st(3.5)}/>
    <text x="0" y="-100" text-anchor="middle" class="lb" font-size="16" textLength="88" lengthAdjust="spacingAndGlyphs" fill="${INK}">${o.sign || 'MUSCLE HQ'}</text>
    <rect class="win" x="-52" y="-84" width="22" height="26" fill="${lit}" ${st(3.5)}/>
    <rect class="win" x="30" y="-84" width="22" height="26" fill="${lit}" ${st(3.5)}/>
    <circle cx="0" cy="-62" r="22" fill="${o.lit ? CAP : '#cfe0fb'}" ${st(4)}/>
    ${o.face ? winFace(o.face === 'sleep') : ''}
    <path d="M-14 0v-26q14-12 28 0V0Z" fill="${RED}" ${st(4)}/>
    <circle cx="8" cy="-12" r="2.4" fill="${INK}"/>
  </g></g>`;
  },
  /* the mission dossier (centre 0,0), .sm stamp */
  dossier(stamped, o = {}) {
    return `<g class="dos">
    <path d="M-55 -38h40l8 -10h30l8 10h24v6h-110z" fill="#e9a300" ${st(4)}/>
    <rect x="-46" y="-46" width="90" height="30" fill="#fff" ${st(3)} transform="rotate(4)"/>
    <path d="M-50 -38h100" stroke="${INK}" stroke-width="2" opacity=".3"/>
    <rect x="-56" y="-30" width="112" height="72" fill="${YEL}" ${st(5)}/>
    <rect x="-56" y="-30" width="112" height="72" fill="url(#htYel)" opacity=".75"/>
    <rect x="-44" y="-22" width="88" height="20" fill="#fff" ${st(3)}/>
    <text x="0" y="-6.5" text-anchor="middle" class="lb" font-size="14" textLength="74" lengthAdjust="spacingAndGlyphs" fill="${INK}">${o.title || 'MISSION: GROW'}</text>
    <g class="sm"${stamped ? '' : ' opacity="0"'}><g transform="rotate(-10 0 18)">
      <rect x="-40" y="4" width="80" height="30" fill="#fff" fill-opacity=".55" stroke="${RED}" stroke-width="4.5"/>
      <text x="0" y="28" text-anchor="middle" class="lb" font-size="24" textLength="64" lengthAdjust="spacingAndGlyphs" fill="${RED}">${o.stamp || 'ORDER'}</text></g></g>
  </g>`;
  },
  gremlin() {
    return `<g class="grem"><path d="${starPath(11, 30, 27, .72, 5)}" fill="${INK}" ${st(3)}/>
    <path d="M-16 -8l12 6M16 -8l-12 6" stroke="${YEL}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-12 12q12-9 24 0" fill="none" stroke="${RED}" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M-20 -24l-6 -14 12 8M20 -24l6 -14-12 8" fill="${RED}" ${st(2.5)}/></g>`;
  },
  /* horizontal EFFORT meter (.mf scaled by M.mfill) */
  meter(id, x, y, w, o = {}) {
    const h = o.h || 18, seg = Array.from({ length: 7 }, (_, i) => `M${f1(w * (i + 1) / 8)} 0v${h}`).join('');
    return `<g transform="translate(${x} ${y})"><g id="${id}" class="meter">
    ${o.labels === false ? '' : `<text x="0" y="-6" class="lb" font-size="${o.ls || 13}" fill="${o.lc || INK}">${o.left || 'EFFORT'}</text>
    <text x="${w}" y="-6" text-anchor="end" class="lb" font-size="${o.ls || 13}" fill="${o.hc || RED}">${o.right || 'HARD!'}</text>`}
    <rect x="0" y="0" width="${w}" height="${h}" fill="#fff"/>
    <rect class="mf" x="0" y="0" width="${w}" height="${h}" fill="${YEL}"/>
    <rect x="${f1(w * .75)}" y="0" width="${f1(w * .25)}" height="${h}" fill="url(#htRed)" opacity=".45"/>
    <path d="${seg}" stroke="${INK}" stroke-width="2" opacity=".35"/>
    <rect x="0" y="0" width="${w}" height="${h}" fill="none" ${st(4)}/>
  </g></g>`;
  },
  trophy(text = 'RECORD!') {
    return `<g class="tro">
    <path d="M-30 -60h60v14q0 30-30 34q-30-4-30-34z" fill="${YEL}" ${st(4.5)}/>
    <path d="M-30 -52q-18 0-16 14q2 12 18 10M30 -52q18 0 16 14q-2 12-18 10" fill="none" ${st(4.5)}/>
    <path d="M-6 -12h12v12h12v10h-36V0h12z" fill="${YEL}" ${st(4)}/>
    <path d="M-30 -60h60v14q0 30-30 34q-30-4-30-34z" fill="url(#htYel)" opacity=".7"/>
    <path d="M-18 -46l12 4M18 -46l-12 4" ${st(4)}/><path d="M-8 -30q8-6 16 0" fill="none" ${st(3.5)}/>
    <rect x="-44" y="-86" width="88" height="24" fill="${RED}" ${st(3.5)} transform="rotate(-4)"/>
    <text x="0" y="-67" text-anchor="middle" class="lb" font-size="18" textLength="72" lengthAdjust="spacingAndGlyphs" fill="#fff" transform="rotate(-4)">${text}</text></g>`;
  },
  /* a comic panel: clipped art + ink border (+ things drawn over the border via o.top) */
  panel(id, pts, bg, inner, o = {}) {
    const pp = pts.join(' ');
    let cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i += 2) { cx += pts[i]; cy += pts[i + 1]; }
    cx /= pts.length / 2; cy /= pts.length / 2;
    return `<g id="${id}" class="pnl" data-c="${f1(cx)},${f1(cy)}"${o.show ? '' : ' data-in="1"'}>
    <clipPath id="${id}-c"><polygon points="${pp}"/></clipPath>
    <g clip-path="url(#${id}-c)">
      <rect x="-40" y="-40" width="440" height="700" fill="${bg}"/>
      ${o.burst || ''}
      ${o.ht ? `<rect x="-40" y="-40" width="440" height="700" fill="url(#${o.ht})" opacity="${o.hto ?? .55}"/>` : ''}
      ${inner}
    </g>
    <polygon points="${pp}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    ${o.top || ''}
  </g>`;
  },

  /* ---- NEW props (the 18 gags + batch 1); drawn around a sensible origin, place with translate ---- */
  phone(o = {}) {
    return `<g class="buzz" opacity="${o.buzz ? 1 : 0}"><path d="M-26 -22l-8-5M-28 0h-9M-26 22l-8 5M26 -22l8-5M28 0h9M26 22l8 5" ${st(3.5)}/></g>
    <rect x="-19" y="-32" width="38" height="64" rx="6" fill="#2b2b2b" ${st(4)}/><rect class="scr" x="-14" y="-24" width="28" height="44" fill="${o.screen || '#8fc3ff'}"/>
    <rect x="-14" y="-24" width="28" height="44" fill="url(#htSky)" opacity=".5"/>${o.inner || ''}<circle cx="0" cy="26" r="2.6" fill="#fff"/>`;
  },
  textMsg(w = 170, h = 64, o = {}) {
    return `<path d="M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}H${-w / 2 + 34}L${-w / 2 - 6} ${h / 2 + 18}L${-w / 2 + 16} ${h / 2}H${-w / 2}Z" fill="#fff" ${st(4)}/>
    <path d="M${-w / 2 + 14} ${-h / 2 + 16}h${f1(w * .62)}M${-w / 2 + 14} ${-h / 2 + 32}h${f1(w * .42)}" stroke="${GREY}" stroke-width="7" stroke-linecap="round"/>${o.inner || ''}`;
  },
  scooter(o = {}) {
    return `<g class="sl" opacity="0" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="M-74 -56h-30M-70 -36h-40M-76 -16h-24"/></g>
    <ellipse cx="0" cy="2" rx="54" ry="6" fill="${INK}" opacity=".25"/>
    <g class="box"><rect x="-64" y="-82" width="38" height="34" fill="${o.box || RED}" ${st(4)}/><rect x="-64" y="-82" width="38" height="34" fill="url(#htRed)" opacity=".5"/><text x="-45" y="-59" text-anchor="middle" class="lb" font-size="11" fill="#fff">FOOD</text></g>
    <path d="M-32 -44C-34 -64 -26 -76 -12 -76C2 -76 6 -64 4 -44Z" fill="${GRN}" ${st(4)}/>
    <circle cx="-13" cy="-86" r="13" fill="${SKIN}" ${st(4)}/><path d="M-28 -88C-28 -104 2 -104 2 -88Z" fill="${YEL}" ${st(4)}/><rect x="-14" y="-90" width="18" height="7" rx="3" fill="#bfe0ff" ${st(2.5)}/>
    <path d="M0 -56L30 -64" ${st(7)}/>
    <path d="M-50 -24H24L36 -64" fill="none" ${st(9)}/><path d="M-50 -24H24L36 -64" fill="none" stroke="${BLUE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M28 -66h18" ${st(6)}/>
    <path d="M-56 -26q0-18 24-18h18q10 0 11 18z" fill="${BLUE}" ${st(4)}/>
    <circle cx="-36" cy="-12" r="12" fill="${INK}"/><circle cx="-36" cy="-12" r="4.5" fill="${PAPER}"/><circle cx="32" cy="-12" r="12" fill="${INK}"/><circle cx="32" cy="-12" r="4.5" fill="${PAPER}"/>`;
  },
  camera() {
    return `<path d="M0 -62L-20 0M0 -62L20 0M0 -62V0" ${st(4.5)}/>
    <g class="camBody"><rect x="-26" y="-96" width="46" height="32" rx="5" fill="#2b2b2b" ${st(4)}/><rect x="18" y="-90" width="14" height="20" rx="3" fill="${BLUE}" ${st(3.5)}/>
      <g class="rec"><circle cx="-15" cy="-86" r="4.5" fill="${RED}"/><text x="-7" y="-82" class="lb" font-size="9" fill="#fff">REC</text></g></g>`;
  },
  bill(title = 'BILL') {
    return `<g transform="rotate(5)"><rect x="-34" y="-44" width="68" height="88" fill="#fff" ${st(4)}/><text x="0" y="-22" text-anchor="middle" class="lb" font-size="15" fill="${INK}">${title}</text>
    <path d="M-22 -6h44M-22 8h30M-22 22h38" stroke="${GREY}" stroke-width="4" stroke-linecap="round"/></g>`;
  },
  coin(r = 13) { return `<circle r="${r}" fill="${YEL}" ${st(4)}/><circle r="${r}" fill="url(#htYel)" opacity=".6"/><path d="M-4 -6v12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`; },
  stairs(n = 3, w = 32, h = 26) {
    let d = 'M0 0', s = '';
    for (let i = 0; i < n; i++) { d += `H${(i + 1) * w}V${(i + 1) * h}`; s += `M${i * w + 6} ${i * h + 8}h${w - 12}`; }
    return `<path d="${d}H0Z" fill="#e8c98a" ${st(4)}/><path d="${d}H0Z" fill="url(#htPaper)" opacity=".8"/><path d="${s}" stroke="${INK}" stroke-width="2.5" opacity=".4"/>`;
  },
  uncle(o = {}) {
    const sh = o.shirt || YEL, sht = o.shirt ? 'htGrn' : 'htYel';
    return `<ellipse cx="0" cy="1" rx="22" ry="5" fill="${INK}" opacity=".25"/><path d="M-8 -18v16M8 -18v16" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <g class="ual"><path d="M-16 -54L-24 -86" ${st(10)}/><path d="M-16 -54L-24 -86" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/></g>
    <g class="uar"><path d="M16 -54L24 -86" ${st(10)}/><path d="M16 -54L24 -86" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M-22 -14C-26 -44 -20 -62 0 -62C20 -62 26 -44 22 -14Z" fill="${sh}" ${st(4)}/><path d="M-22 -14C-26 -44 -20 -62 0 -62C20 -62 26 -44 22 -14Z" fill="url(#${sht})" opacity=".6"/>
    <circle cx="0" cy="-78" r="15" fill="${SKIN}" ${st(4)}/><path d="M-14 -82q-3-9 3-12M14 -82q3-9-3-12" fill="none" ${st(3.5)}/>
    <circle cx="-6" cy="-80" r="5" fill="#fff" ${st(2.5)}/><circle cx="6" cy="-80" r="5" fill="#fff" ${st(2.5)}/><path d="M-10 -70q5-4 10 0q5-4 10 0q-5 3-10 1q-5 2-10-1z" fill="${INK}"/>`;
  },
  bro(o = {}) {
    const c = o.color || PURP;
    return `<ellipse cx="0" cy="1" rx="28" ry="5" fill="${INK}" opacity=".25"/><path d="M-10 -18v17M10 -18v17" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <g class="up" opacity="0"><path d="M-20 -62L-32 -94M20 -62L32 -94" ${st(11)}/><path d="M-20 -62L-32 -94M20 -62L32 -94" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M-27 -16C-31 -54 -23 -84 0 -84C23 -84 31 -54 27 -16Z" fill="${c}" ${st(4.5)}/><path d="M-27 -16C-31 -54 -23 -84 0 -84C23 -84 31 -54 27 -16Z" fill="url(#htPurp)" opacity=".45"/>
    <path d="M-20 -66h40" ${st(3.5)}/><rect x="-20" y="-70" width="18" height="11" rx="3" fill="${INK}"/><rect x="2" y="-70" width="18" height="11" rx="3" fill="${INK}"/>
    <path d="M-7 -50q8 5 15-2" fill="none" ${st(3)}/>
    <g class="chest"><path d="M-22 -50L-32 -40M22 -50L32 -40" ${st(11)}/><path d="M-22 -50L-32 -40M22 -50L32 -40" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>
    <g class="bar"><path d="M-44 -40H44" ${st(6)}/><rect x="-58" y="-64" width="14" height="48" fill="#2b2b2b" ${st(3.5)}/><rect x="44" y="-64" width="14" height="48" fill="#2b2b2b" ${st(3.5)}/></g>
    <path class="sweat" d="M30 -78q6 7 0 11q-6-4 0-11z" fill="#bfe0ff" ${st(2.5)} opacity="0"/>`;
  },
  spotter(label = 'SPOTTER?') {
    return `<g fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round" opacity=".6"><circle cx="0" cy="-92" r="17"/><path d="M-26 0V-48q0-24 26-24q26 0 26 24V0"/></g>
    <rect x="-44" y="-140" width="88" height="24" fill="#fff" ${st(3.5)}/><text x="0" y="-122" text-anchor="middle" class="lb" font-size="14" fill="${INK}">${label}</text>`;
  },
  tumbleweed() { return `<circle r="15" fill="#e8c98a" ${st(3.5)}/><path d="M-10 -5q10-8 18 2M-8 7q8-10 15-2M-2 -13q-3 13 5 23" fill="none" ${st(2.5)}/>`; },
  grade(text = 'A+') { return `<path d="${starPath(12, 44, 40, .72, 9)}" fill="${YEL}" ${st(4.5)}/><text x="2" y="15" text-anchor="middle" class="fx" font-size="40" fill="${INK}">${text}</text><text x="0" y="12" text-anchor="middle" class="fx fxs" font-size="40" fill="${RED}">${text}</text>`; },
  logbook(title = 'LIFTLOG') {
    return `<rect x="-52" y="-38" width="104" height="76" fill="${INK}" transform="translate(4 4)"/><rect x="-52" y="-38" width="104" height="76" fill="#fff" ${st(4)}/>
    <rect x="-52" y="-38" width="104" height="20" fill="${BLUE}" ${st(4)}/><text x="0" y="-23" text-anchor="middle" class="lb" font-size="13" fill="#fff">${title}</text>
    <path d="M-40 -4h40M-40 10h30M-40 24h36" stroke="${GREY}" stroke-width="3.5" stroke-linecap="round"/>
    <path class="tk" d="M14 6l9 9 20-24" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    <g class="pen"><path d="M38 26l22-30" ${st(10)}/><path d="M38 26l22-30" stroke="${YEL}" stroke-width="5" stroke-linecap="round"/></g>`;
  },
  scoreboard(title = 'IPL', score = '182/4') {
    return `<rect x="0" y="0" width="110" height="64" fill="#1b1b2f" ${st(4.5)}/><rect x="0" y="0" width="110" height="64" fill="url(#htNight)" opacity=".5"/>
    <text x="55" y="22" text-anchor="middle" class="lb" font-size="16" fill="${YEL}">${title}</text><text x="55" y="52" text-anchor="middle" class="fx" font-size="26" fill="#fff">${score}</text>
    <g class="bat"><path d="M118 6l6 10" ${st(5)}/><rect x="118" y="14" width="15" height="46" rx="5" fill="#f3c889" ${st(3.5)} transform="rotate(-18 125 37)"/></g>
    <circle class="ball" cx="144" cy="12" r="7" fill="${RED}" ${st(3)}/>`;
  },
  /* NEW (myths): a Myth-Peddler villain (feet 0,0): .vb body, .vh hands; o.color, o.emblem (one letter) */
  villain(o = {}) {
    const c = o.color || PURP;
    return `<g class="vb"><ellipse cx="0" cy="1" rx="34" ry="6" fill="${INK}" opacity=".25"/>
    <path d="M-30 -118C-62 -70 -64 -30 -60 -4L-30 -12 0 -4 30 -12 60 -4C64 -30 62 -70 30 -118Z" fill="${o.cape || INK}" ${st(4.5)}/>
    <path d="M-12 -40v36M12 -40v36" stroke="${INK}" stroke-width="16"/><path d="M-12 -40v36M12 -40v36" stroke="${c}" stroke-width="8"/>
    <path d="M-38 -38C-42 -96 -26 -126 0 -126C26 -126 42 -96 38 -38Z" fill="${c}" ${st(5)}/><path d="M-38 -38C-42 -96 -26 -126 0 -126C26 -126 42 -96 38 -38Z" fill="url(#htPurp)" opacity=".4"/>
    <circle cx="0" cy="-70" r="16" fill="${YEL}" ${st(4)}/><text x="0" y="-63.5" text-anchor="middle" class="lb" font-size="19" fill="${INK}">${o.emblem || '?'}</text>
    <path d="M-30 -110L-6 -100M30 -110L6 -100" ${st(5)}/><circle cx="-14" cy="-96" r="4" fill="${YEL}"/><circle cx="14" cy="-96" r="4" fill="${YEL}"/>
    <path d="M-18 -86q8 6 18 0q10 6 18 0" fill="none" ${st(4)}/><path d="M-20 -88q-10 -2-14 6M20 -88q10 -2 14 6" fill="none" ${st(4)}/>
    <g class="vh"><circle cx="-46" cy="-58" r="9" fill="${c}" ${st(4)}/><circle cx="46" cy="-58" r="9" fill="${c}" ${st(4)}/></g></g>`;
  },
  /* NEW (myths): a rubber-band banner (centre 0,0, half-width hw) — stretch with M.stretch */
  rubberBand(text, o = {}) {
    const hw = o.hw ?? 60;
    return `<g class="band"><path d="M${-hw} -14Q0 -24 ${hw} -14V14Q0 24 ${-hw} 14Z" fill="${o.fill || '#ff9f43'}" ${st(4)}/><path d="M${-hw} -14Q0 -24 ${hw} -14V14Q0 24 ${-hw} 14Z" fill="url(#htRed)" opacity=".25"/>
    <text x="0" y="6" text-anchor="middle" class="lb" font-size="${o.fs || 15}" textLength="${f1(hw * 1.6)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${text}</text></g>`;
  },
  /* NEW (myths): a myth-detector gadget (base centre 0,0): .needle (pivot 0,-48), .lamp */
  detector() {
    return `<rect x="-58" y="-92" width="116" height="92" rx="8" fill="${SKY}" ${st(5)}/><rect x="-58" y="-92" width="116" height="92" fill="url(#htSky)" opacity=".7"/>
    <rect x="-30" y="-104" width="60" height="14" rx="4" fill="${INK}"/><circle cx="0" cy="-48" r="28" fill="#fff" ${st(4)}/>
    <path d="M-22 -48a22 22 0 0 1 44 0" fill="none" stroke="${GRN}" stroke-width="5"/><path d="M8 -66a22 22 0 0 1 14 18" fill="none" stroke="${RED}" stroke-width="5"/>
    <g class="needle"><path d="M0 -48L0 -70" ${st(4.5)}/></g><circle cx="0" cy="-48" r="4" fill="${INK}"/>
    <circle class="lamp" cx="40" cy="-80" r="7" fill="${GREY}" ${st(3)}/>`;
  },
  /* NEW (myths): a proud lifter (feet 0,0) holding a dumbbell high; o.hair 'bun' | 'short', o.color, o.skin */
  lifter(o = {}) {
    const c = o.color || GRN, sk = o.skin || SKIN;
    return `<ellipse cx="0" cy="1" rx="24" ry="5" fill="${INK}" opacity=".25"/><path d="M-9 -20v19M9 -20v19" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-18 -60L-30 -96" ${st(10)}/><path d="M-18 -60L-30 -96" stroke="${sk}" stroke-width="5" stroke-linecap="round"/>
    <g class="ldb"><path d="M-48 -100H-12" ${st(5)}/><rect x="-54" y="-110" width="10" height="20" fill="${RED}" ${st(3)}/><rect x="-16" y="-110" width="10" height="20" fill="${RED}" ${st(3)}/></g>
    <path d="M-22 -18C-26 -48 -18 -68 0 -68C18 -68 26 -48 22 -18Z" fill="${c}" ${st(4.5)}/><path d="M-22 -18C-26 -48 -18 -68 0 -68C18 -68 26 -48 22 -18Z" fill="url(#htGrn)" opacity=".35"/>
    <path d="M18 -58L28 -40" ${st(10)}/><path d="M18 -58L28 -40" stroke="${sk}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-84" r="15" fill="${sk}" ${st(4)}/>${o.hair === 'short' ? `<path d="M-15 -88q2-16 15-16q13 0 15 16q-8-6-15-6q-7 0-15 6z" fill="${INK}"/>` : `<path d="M-15 -86q0-18 15-18q15 0 15 18q-6-8-15-8q-9 0-15 8z" fill="${INK}"/><circle cx="0" cy="-104" r="7" fill="${INK}"/>`}
    <circle cx="-5" cy="-84" r="2.4" fill="${INK}"/><circle cx="6" cy="-84" r="2.4" fill="${INK}"/><path d="M-6 -76q6 5 12 0" fill="none" ${st(3)}/>`;
  },
  sweatDrops() { return [[-14, -6, 1], [10, -14, .8], [16, 8, .9]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -12q9 12 0 18q-9-6 0-18z" fill="#bfe0ff" ${st(3)}/>`).join(''); },
  thermometer() { return `<rect x="-8" y="-90" width="16" height="80" rx="8" fill="#fff" ${st(4)}/><rect class="mercury" x="-3" y="-80" width="6" height="66" fill="${RED}"/><circle cx="0" cy="-8" r="13" fill="${RED}" ${st(4)}/>`; },
  scroll(title = 'EVIDENCE') {
    return `<path d="M-50 -34H44q8 0 8 8V30q0 8-8 8H-50Z" fill="${PAPER}" ${st(4)}/><circle cx="-50" cy="-26" r="8" fill="#e8c98a" ${st(3.5)}/><circle cx="-50" cy="30" r="8" fill="#e8c98a" ${st(3.5)}/>
    <text x="0" y="-12" text-anchor="middle" class="lb" font-size="13" fill="${INK}">${title}</text><path d="M-32 4h64M-32 18h48" stroke="${GREY}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
};

/* ---- batch 1 · start-myths additions (each drawn around a sensible origin; place with translate) ---- */
Object.assign(P, {
  /* bathroom scale (feet on the floor at y = 0, top at -30): .needle (pivot 0,-9) */
  bathScale() {
    return `<ellipse cx="0" cy="2" rx="54" ry="6" fill="${INK}" opacity=".22"/>
    <rect x="-50" y="-30" width="100" height="30" rx="9" fill="#fff" ${st(4.5)}/><rect x="-50" y="-30" width="100" height="30" rx="9" fill="url(#htSky)" opacity=".55"/>
    <path d="M-24 -9a24 24 0 0 1 48 0Z" fill="${PAPER}" ${st(3)}/><path d="M-17 -15l3 3M0 -22v4M17 -15l-3 3" ${st(2.5)}/>
    <g class="needle"><path d="M0 -9V-28" stroke="${RED}" stroke-width="4" stroke-linecap="round"/></g><circle cx="0" cy="-9" r="3.5" fill="${INK}"/>`;
  },
  /* a blazing sun (centre 0,0): .rays (spin / pulse), .core with sunglasses */
  sun(o = {}) {
    return `<g class="rays"><path d="${starPath(16, 74, 74, .6, 4)}" fill="${o.rays || '#ff9f1c'}" ${st(4)}/></g>
    <g class="core"><circle r="42" fill="${YEL}" ${st(4.5)}/><circle r="42" fill="url(#htYel)" opacity=".6"/>
    <path d="M-30 -10h60" ${st(4)}/><rect x="-28" y="-12" width="24" height="15" rx="5" fill="${INK}"/><rect x="4" y="-12" width="24" height="15" rx="5" fill="${INK}"/>
    <path d="M-23 -9h8M9 -9h8" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
    <path d="M-15 16q15 12 30 0" fill="none" ${st(4)}/></g>`;
  },
  /* a city skyline silhouette, base y = 0, from x = 0 to w */
  skyline(w = 360, col = '#7a2e12') {
    const B = [[0, 70], [34, 104], [62, 58], [92, 132], [122, 80], [150, 112], [184, 66], [212, 146], [246, 92], [276, 120], [308, 74], [334, 98]];
    let d = '', win = '';
    B.forEach(([x, h], i) => {
      const x1 = i < B.length - 1 ? B[i + 1][0] : w, x0 = x * w / 360, xe = x1 * w / 360;
      d += `M${f1(x0)} 0V${-h}H${f1(xe)}V0Z`;
      for (let y = -h + 14; y < -12; y += 22) win += `M${f1(x0 + 8)} ${y}h6M${f1(xe - 14)} ${y}h6`;
    });
    return `<path d="${d}" fill="${col}" ${st(3.5)}/><path d="${win}" stroke="${CAP}" stroke-width="5" opacity=".55"/>`;
  },
  /* THE MYTH DETECTOR as a wrist gauntlet (centre 0,0, ~240 x 150): three question slots .s0 .s1 .s2 (each .q, .lit),
     the EYEBROW LEVEL dial .needle (pivot 60,-4), .lamp, .aura (power-up glow), .fz (power sparks) */
  gauntlet() {
    const slot = (i, x) => `<g class="s${i}"><rect x="${x}" y="-34" width="32" height="50" rx="6" fill="#0b2a5c" ${st(3.5)}/>
      <text class="q lbs" x="${x + 16}" y="0" text-anchor="middle" font-size="28" fill="#7f9cc9">?</text>
      <g class="lit" opacity="0"><rect x="${x}" y="-34" width="32" height="50" rx="6" fill="${YEL}" ${st(3.5)}/>
      <path d="M${x + 7} -9l6 7 12-14" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
    return `<rect class="aura" x="-132" y="-86" width="264" height="170" rx="40" fill="${CAP}" opacity="0"/>
    <rect x="-126" y="-34" width="26" height="70" rx="6" fill="${GREY}" ${st(4)}/><rect x="100" y="-34" width="26" height="70" rx="6" fill="${GREY}" ${st(4)}/>
    <path d="M-126 -14h26M-126 14h26M100 -14h26M100 14h26" stroke="${INK}" stroke-width="2.5" opacity=".5"/>
    <rect x="-104" y="-60" width="208" height="118" rx="24" fill="${BLUE}" ${st(5)}/><rect x="-104" y="-60" width="208" height="118" rx="24" fill="url(#htBlue)" opacity=".75"/>
    <path d="M-88 -48q40-10 92-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
    <rect x="-76" y="-82" width="152" height="26" rx="5" fill="${YEL}" ${st(4)}/>
    <text x="0" y="-63" text-anchor="middle" class="lb" font-size="16" textLength="132" lengthAdjust="spacingAndGlyphs" fill="${INK}">MYTH DETECTOR</text>
    ${slot(0, -90)}${slot(1, -52)}${slot(2, -14)}
    <circle cx="60" cy="-4" r="30" fill="#fff" ${st(4)}/>
    <path d="M36 -4a24 24 0 0 1 12 -21" fill="none" stroke="${GRN}" stroke-width="6"/><path d="M48 -25a24 24 0 0 1 24 0" fill="none" stroke="${YEL}" stroke-width="6"/><path d="M72 -25a24 24 0 0 1 12 21" fill="none" stroke="${RED}" stroke-width="6"/>
    <g class="needle"><path d="M60 -4L40 -10" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/></g><circle cx="60" cy="-4" r="4.5" fill="${INK}"/>
    <text x="60" y="44" text-anchor="middle" class="lb" font-size="11" textLength="78" lengthAdjust="spacingAndGlyphs" fill="#fff">EYEBROW LEVEL</text>
    <circle class="lamp" cx="88" cy="-44" r="7" fill="${GREY}" ${st(3)}/>
    <g class="fz" opacity="0" fill="${CAP}" ${st(3)}><path d="M-112 -66l10 14-12 2 12 16"/><path d="M112 -70l-8 16 12 0-10 18"/><path d="M-20 -96l6 14-10 0 8 12"/><path d="M40 -98l-4 14 10-2-6 14"/></g>`;
  },
  /* a water bottle (bottom centre 0,0): .wat water */
  bottle() {
    return `<rect x="-7" y="-70" width="14" height="10" rx="2" fill="${BLUE}" ${st(3.5)}/><path d="M-9 -60h18l5 8v46q0 6-6 6h-16q-6 0-6-6v-46z" fill="#e9f4ff" ${st(4)}/>
    <path class="wat" d="M-13 -36h26v30q0 5-5 5h-16q-5 0-5-5z" fill="#7cc0ff"/><rect x="-13" y="-34" width="26" height="12" fill="#fff" ${st(2.5)}/>
    <text x="0" y="-25" text-anchor="middle" class="lb" font-size="8" textLength="22" lengthAdjust="spacingAndGlyphs" fill="${INK}">WATER</text>`;
  },
  /* a see-saw (fulcrum on the floor at 0,0): .plank (pivot 0,-34) carries two labelled boxes */
  seesaw(l = 'FOOD', r = 'ACTIVITY') {
    return `<path d="M-20 0L0 -32 20 0Z" fill="${GREY}" ${st(4)}/>
    <g class="plank"><rect x="-128" y="-40" width="256" height="10" rx="3" fill="#e8c98a" ${st(4)}/>
      <rect x="-122" y="-72" width="72" height="32" fill="${RED}" ${st(4)}/><text x="-86" y="-50" text-anchor="middle" class="lb" font-size="15" textLength="${Math.min(60, l.length * 11)}" lengthAdjust="spacingAndGlyphs" fill="#fff">${l}</text>
      <rect x="44" y="-72" width="80" height="32" fill="${BLUE}" ${st(4)}/><text x="84" y="-50" text-anchor="middle" class="lb" font-size="15" textLength="${Math.min(68, r.length * 9)}" lengthAdjust="spacingAndGlyphs" fill="#fff">${r}</text></g>`;
  },
  /* a lab flask (bottom centre 0,0) with a label; .liq the liquid */
  flask(label, col = RED) {
    return `<path class="liq" d="M-26 -3L-15 -26H15L26 -3Z" fill="${col}"/>
    <path d="M-30 0L-9 -42V-64H9V-42L30 0Z" fill="#fff" fill-opacity=".35" ${st(4)}/><path d="M-13 -64h26" ${st(5)}/>
    <path d="M-4 -52v12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <rect x="-32" y="6" width="64" height="20" fill="#fff" ${st(3)}/><text x="0" y="21" text-anchor="middle" class="lb" font-size="13" textLength="${Math.min(54, label.length * 9)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${label}</text>`;
  },
  /* a fortune-teller's crystal ball (bottom centre 0,0): .vision (a giant bodybuilder in the glass) */
  crystalBall() {
    return `<circle cx="0" cy="-46" r="34" fill="#d9c8ff" ${st(4.5)}/><circle cx="0" cy="-46" r="34" fill="url(#htPurp)" opacity=".25"/>
    <g class="vision" fill="${PURP}"><circle cx="0" cy="-66" r="7"/><path d="M-20 -58h40l-9 26h-22z"/>
      <path d="M-20 -56h-10v-14M20 -56h10v-14" fill="none" stroke="${PURP}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-26" cy="-62" r="5.5"/><circle cx="26" cy="-62" r="5.5"/></g>
    <path d="M-20 -64q8-12 20-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    <path d="M-30 0L-20 -16H20L30 0Z" fill="${PURP}" ${st(4)}/><path d="M-30 0L-20 -16H20L30 0Z" fill="url(#htPurp)" opacity=".4"/>`;
  },
  /* a school-style gate (bottom centre 0,0, 140 wide): .gl / .gr doors (pivot at the posts), optional sign */
  gate(sign = '') {
    const bars = (x0, x1) => Array.from({ length: 4 }, (_, i) => `M${f1(x0 + (x1 - x0) * (i + .5) / 4)} -84V-4`).join('');
    return `<rect x="-72" y="-100" width="12" height="100" fill="${GREY}" ${st(4)}/><rect x="60" y="-100" width="12" height="100" fill="${GREY}" ${st(4)}/>
    <g class="gl"><path d="M-60 -84H0M-60 -40H0M-60 -6H0" ${st(4.5)}/><path d="${bars(-60, 0)}" ${st(4)}/></g>
    <g class="gr"><path d="M0 -84H60M0 -40H60M0 -6H60" ${st(4.5)}/><path d="${bars(0, 60)}" ${st(4)}/></g>
    ${sign ? `<rect x="-50" y="-122" width="100" height="22" fill="${RED}" ${st(3.5)}/><text x="0" y="-105" text-anchor="middle" class="lb" font-size="14" textLength="${Math.min(84, sign.length * 9)}" lengthAdjust="spacingAndGlyphs" fill="#fff">${sign}</text>` : ''}`;
  },
  /* a coach's clipboard (centre 0,0) */
  clipboard(title = 'PLAN') {
    return `<rect x="-24" y="-32" width="48" height="64" rx="4" fill="#c98a3c" ${st(4)}/><rect x="-18" y="-24" width="36" height="50" fill="#fff" ${st(2.5)}/>
    <rect x="-10" y="-38" width="20" height="10" rx="3" fill="${GREY}" ${st(3)}/>
    <text x="0" y="-11" text-anchor="middle" class="lb" font-size="9" textLength="${Math.min(30, title.length * 6)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${title}</text>
    <path d="M-12 0h24M-12 9h18M-12 18h22" stroke="${GREY}" stroke-width="3" stroke-linecap="round"/>`;
  },
  /* a tear-off calendar page (centre 0,0) */
  calendar(top = 'SORE', big = 'DAY 2') {
    return `<rect x="-36" y="-38" width="72" height="78" fill="${INK}" transform="translate(4 4)"/><rect x="-36" y="-38" width="72" height="78" fill="#fff" ${st(4)}/>
    <rect x="-36" y="-38" width="72" height="22" fill="${RED}" ${st(4)}/><text x="0" y="-21" text-anchor="middle" class="lb" font-size="14" textLength="${Math.min(58, top.length * 10)}" lengthAdjust="spacingAndGlyphs" fill="#fff">${top}</text>
    <text x="0" y="22" text-anchor="middle" class="fx" font-size="26" textLength="${Math.min(60, big.length * 13)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${big}</text>
    <path d="M-24 -44v10M24 -44v10" ${st(4)}/>`;
  },
  /* a jagged lightning bolt of pain (centre 0,0, ~60 tall) */
  bolt(col = RED) { return `<path d="M-8 -34L16 -8 2 -6 18 30-18 -2-2 -4-16 -30Z" fill="${col}" ${st(4)}/><path d="M-6 -26l8 9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`; },
  /* a delivery-app map pin (tip at 0,0) */
  pin(col = RED) { return `<path d="M0 0C-5 -10-18 -20-18 -34a18 18 0 0 1 36 0C18 -20 5 -10 0 0Z" fill="${col}" ${st(4)}/><circle cx="0" cy="-34" r="7" fill="#fff" ${st(3)}/>`; },
  /* a front-view body map on a card (centre 0,0, ~120 x 190): .drop fat droplets all over, .belly target ring */
  bodyMap() {
    const drops = [[-40, -30], [40, -26], [-14, 46], [16, 52], [12, -70], [-14, -34], [22, -40], [-30, 16], [30, 20], [0, 70]];
    return `<rect x="-62" y="-96" width="124" height="190" fill="${INK}" transform="translate(5 5)"/><rect x="-62" y="-96" width="124" height="190" fill="#fff" ${st(4)}/>
    <g fill="${SKY}" ${st(4)}><circle cx="0" cy="-66" r="13"/><path d="M-20 -48h40l-4 54h-32z"/></g>
    <path d="M-20 -44L-42 2M20 -44L42 2M-9 6L-14 78M9 6L14 78" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>
    <path d="M-20 -44L-42 2M20 -44L42 2M-9 6L-14 78M9 6L14 78" fill="none" stroke="${SKY}" stroke-width="5" stroke-linecap="round"/>
    <circle class="belly" cx="0" cy="-12" r="15" fill="none" stroke="${RED}" stroke-width="3.5" stroke-dasharray="6 4"/>
    ${drops.map(([x, y]) => `<path class="drop" transform="translate(${x} ${y})" d="M0 -9q7 9 0 13q-7-4 0-13z" fill="${YEL}" ${st(2.5)}/>`).join('')}`;
  },
  /* a forwarded chat message (centre 0,0): the double-arrow "Forwarded many times" tag + a line of text */
  fwdMsg(text, w = 150) {
    const h = 44, x = -w / 2, y = -h / 2;
    return `<path d="M${x} ${y}H${w / 2}V${h / 2}H${x + 16}L${x - 8} ${h / 2 + 10}L${x + 4} ${h / 2}H${x}Z" fill="#dcf8c6" ${st(3.5)}/>
    <path d="M${x + 9} ${y + 12}l5 -4v8zM${x + 15} ${y + 12}l5 -4v8z" fill="${GREY}"/>
    <text x="${x + 24}" y="${y + 15}" class="lbs" font-size="9" fill="${GREY}">Forwarded many times</text>
    <text x="0" y="${y + 35}" text-anchor="middle" class="lb" font-size="14" textLength="${Math.min(w - 16, text.length * 8.5)}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${text}</text>`;
  },
  /* a lazy belly-fat blob (bottom centre 0,0) holding a DO NOT DISTURB sign (.sign) */
  blob() {
    return `<path d="M-38 0C-46 -20 -36 -46 -8 -46C16 -50 40 -38 40 -18C42 -6 36 0 30 0Z" fill="#ffd6a5" ${st(4)}/><path d="M-38 0C-46 -20 -36 -46 -8 -46C16 -50 40 -38 40 -18C42 -6 36 0 30 0Z" fill="url(#htPaper)" opacity=".8"/>
    <path d="M-16 -26q5 4 10 0M6 -26q5 4 10 0" fill="none" ${st(3)}/><path d="M-6 -14q5 3 10 0" fill="none" ${st(3)}/>
    <g class="sign"><path d="M26 -40L34 -62" ${st(3)}/><rect x="12" y="-84" width="58" height="26" fill="#fff" ${st(3)} transform="rotate(8 41 -71)"/>
      <text x="41" y="-74" text-anchor="middle" class="lb" font-size="8" textLength="44" lengthAdjust="spacingAndGlyphs" fill="${RED}" transform="rotate(8 41 -71)">DO NOT</text>
      <text x="41" y="-64" text-anchor="middle" class="lb" font-size="8" textLength="44" lengthAdjust="spacingAndGlyphs" fill="${RED}" transform="rotate(8 41 -71)">DISTURB</text></g>`;
  },
  /* a hoodie hood to put over P.villain() (same origin): the Sweat Baron's look */
  hood(col = GREY) {
    return `<path d="M-44 -36C-52 -104 -30 -138 0 -138C30 -138 52 -104 44 -36L32 -38C38 -94 22 -118 0 -118C-22 -118 -38 -94 -32 -38Z" fill="${col}" ${st(4.5)}/>
    <path d="M-10 -44v20M10 -44v20" ${st(3)}/><circle cx="-10" cy="-22" r="3" fill="#fff" ${st(2)}/><circle cx="10" cy="-22" r="3" fill="#fff" ${st(2)}/>`;
  },
  /* a vest two sizes too small, over P.villain() (same origin): .seam strain lines, .btn the button that pings off */
  tightVest(col = '#fff') {
    return `<path d="M-36 -82L-33 -40H33L36 -82L18 -100L0 -66L-18 -100Z" fill="${col}" ${st(4)}/>
    <path class="seam" d="M-30 -58l8 -4M-28 -48l9 -3M30 -58l-8 -4M28 -48l-9 -3" ${st(2.5)}/>
    <g class="btn"><circle cx="0" cy="-52" r="4.5" fill="${YEL}" ${st(2.5)}/></g>`;
  },
  /* snapped rubber bands tying a group up (centre 0,0, box w x h) */
  bands(w = 200, h = 80, col = '#ff9f43') {
    const a = w / 2, b = h / 2;
    return `<g fill="none" stroke-linecap="round">
    ${[[-b * .4, -6], [b * .1, 4], [b * .55, -3]].map(([y, r]) => `<path d="M${-a} ${y}Q0 ${y + r * 2} ${a} ${y}" stroke="${INK}" stroke-width="15"/><path d="M${-a} ${y}Q0 ${y + r * 2} ${a} ${y}" stroke="${col}" stroke-width="8"/>`).join('')}
    <path d="M${a - 10} ${-b * .4}q16 -10 22 4q-14 10-22-4z" fill="${col}" stroke="${INK}" stroke-width="3.5"/></g>`;
  },
  /* an official form (centre 0,0) — POLICE REPORT, CLAIM… */
  form(title = 'REPORT') {
    return `<rect x="-40" y="-50" width="80" height="100" fill="${INK}" transform="translate(4 4)"/><rect x="-40" y="-50" width="80" height="100" fill="#fff" ${st(4)}/>
    <rect x="-40" y="-50" width="80" height="22" fill="${BLUE}" ${st(4)}/><text x="0" y="-34" text-anchor="middle" class="lb" font-size="12" textLength="${Math.min(66, title.length * 7)}" lengthAdjust="spacingAndGlyphs" fill="#fff">${title}</text>
    <path d="M-28 -14h56M-28 0h40M-28 14h50M-28 28h30" stroke="${GREY}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
});

/* ============================================================ MOTION (bound to a scene ctx) */
function use(ctx) {
  const { gsap, RM, $, $$, cue } = ctx;
  const M = { C, P };
  const POWSND = { pow: 'obj.impact', tick: 'obj.tick', good: 'success', pop: 'obj.pop' };
  const cueAt = M.cueAt = (t, name, when, k) => t.call(cue, [name, k != null ? { intensity: k } : {}], when);
  const SFX = { pop: 'obj.pop', whoosh: 'obj.whoosh', stamp: 'obj.stamp', tick: 'obj.tick', hop: 'obj.hop', land: 'obj.land', sparkle: 'obj.sparkle',
    strain: 'obj.strain', release: 'obj.release', hit: 'obj.hit', build: 'obj.build', flip: 'obj.flip', swipe: 'obj.swipe', impact: 'obj.impact',
    wobble: 'char.wobble', sleep: 'char.sleep', hum: 'char.hum', no: 'char.no', success: 'success', reveal: 'sting.reveal', hook: 'sting.hook',
    fanfare: 'fanfare', night: 'ambient.night', day: 'ambient.day' };
  M.sfx = {}; for (const k in SFX) M.sfx[k] = (t, at, i) => cueAt(t, SFX[k], at, i);
  M.gagT = (name, fb) => { const g = ctx.gagAt(name); return g == null ? fb : g; };
  M.wordT = (line, word, fb, k) => { const w = ctx.wordAt(line, word, k); return w == null ? fb : w; };
  M.mark = (t, name, at) => t.call(ctx.mark, [name], at);
  const el = x => (typeof x === 'string' ? (x[0] === '#' || x[0] === '.' ? $(x) : $('#' + x)) : x);
  M.el = el;
  M.pivot = (e, x, y) => { e = el(e); if (!e) return; const b = e.getBBox(); gsap.set(e, { transformOrigin: `${x - b.x}px ${y - b.y}px` }); };

  /* ---- mount a page + rig pivots ---- */
  const fitBoxes = root => $$('.ab', root).forEach(g => {
    const t = $('text', g), b = t.getBBox(), pad = +g.dataset.pad || 7;
    const x = b.x - pad, y = b.y - pad * .55, w = b.width + pad * 2, h = b.height + pad * 1.1;
    const r = $('.abr', g), s = $('.abs', g);
    for (const [k, v] of Object.entries({ x, y, width: w, height: h })) { r.setAttribute(k, f1(v)); s.setAttribute(k, f1(v)); }
    s.setAttribute('transform', 'translate(3 3)');
  });
  M.setFloor = (q, f) => { q = el(q); gsap.set($('.nf', q), { scaleY: f, opacity: 1 }); gsap.set($('.roof', q), { y: 34 * (1 - f) }); };
  M.growFloor = (t, q, f, at, d = .5) => {
    q = el(q);
    const ease = RM ? 'power1.out' : 'back.out(2.2)';
    t.to($('.nf', q), { scaleY: f, duration: d, ease }, at);
    t.to($('.roof', q), { y: 34 * (1 - f), duration: d, ease }, at);
  };
  M.rig = root => {
    fitBoxes(root);
    $$('.hero', root).forEach(h => {
      M.pivot(h, 0, 0); M.pivot($('.hb', h), 0, 0); M.pivot($('.al', h), 0, 0); M.pivot($('.ar', h), 0, 0);
      M.pivot($('.db', h), 22, 40); M.pivot($('.cape', h), 0, -128);
    });
    $$('.kid', root).forEach(k => { M.pivot(k, 0, 0); M.pivot($('.kb', k), 0, 0); M.pivot($('.tool', k), 12, -26); gsap.set($('.bang', k), { transformOrigin: '50% 50%' }); });
    $$('.hq', root).forEach(q => { M.pivot(q, 0, 0); M.pivot($('.nf', q), 0, -116); M.setFloor(q, +q.dataset.f || 0); });
    $$('.fxi, .bub, .pop, .ab, .dosw, .grw', root).forEach(e => gsap.set(e, { transformOrigin: '50% 50%' }));
    $$('.pnl', root).forEach(p => {
      const [cx, cy] = p.dataset.c.split(',').map(Number);
      M.pivot(p, cx, cy);
      if (p.dataset.in) gsap.set(p, { opacity: 0 });
    });
  };
  M.mount = (scene, wrap = $('#sceneWrap')) => {
    const { H, body, label } = scene;
    wrap.innerHTML = `<svg id="scene" viewBox="0 0 360 ${H}" preserveAspectRatio="xMidYMid meet" ${body.includes('dropZone') ? 'role="group"' : 'role="img"'} aria-label="${label || 'Comic panel'}"><rect x="-200" y="-200" width="760" height="${H + 400}" fill="${PAPER}" opacity="0"/>${body}</svg>`;
    const svg = $('#scene');
    M.rig(svg);
    return svg;
  };

  /* ---- motion helpers ---- */
  M.panelIn = (t, id, at, dir = 'l') => {
    const e = el(id);
    if (!e) return;
    if (RM) { t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at); return; }
    const off = { l: [-440, 0, -5], r: [440, 0, 5], u: [0, -640, -2], d: [0, 640, 2] }[dir];
    t.fromTo(e, { opacity: 1, x: off[0], y: off[1], rotation: off[2], scale: 1 }, { x: 0, y: 0, rotation: 0, duration: .46, ease: 'power4.out', immediateRender: false }, at);
    t.fromTo(e, { scale: 1.035 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, at + .4);
    cueAt(t, 'obj.swipe', at);
  };
  /* a sound-word: snaps in at `at`, pops out after `hold` (0 = stays) */
  M.pow = (t, id, at, hold = 1.2, snd = 'pow') => {
    const e = el(id);
    if (!e) return;
    if (RM) {
      t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, at);
      if (hold) t.to(e, { opacity: 0, duration: .2 }, at + hold);
    } else {
      t.fromTo(e, { opacity: 1, scale: .1, rotation: -22 }, { scale: 1, rotation: 0, duration: .42, ease: 'back.out(3.4)', immediateRender: false }, at);
      if (hold) t.to(e, { scale: 1.18, opacity: 0, duration: .2, ease: 'power2.in' }, at + hold);
    }
    if (snd) cueAt(t, POWSND[snd] || snd, at);
  };
  M.popIn = (t, e, at, o = {}) => {
    e = el(e); if (!e) return;
    if (RM) return t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at);
    t.fromTo(e, { opacity: 0, scale: o.from ?? .3, y: o.y ?? 0, rotation: o.rot ?? 0 }, { opacity: 1, scale: 1, y: 0, rotation: 0, duration: o.d ?? .5, ease: o.ease ?? 'back.out(2.4)', immediateRender: false }, at);
  };
  M.popOut = (t, e, at, o = {}) => {
    e = el(e); if (!e) return;
    if (RM) return t.to(e, { opacity: 0, duration: .25 }, at);
    t.to(e, { opacity: 0, scale: o.to ?? .3, duration: o.d ?? .28, ease: 'back.in(2)' }, at);
  };
  /* a stamp slamming down so it LANDS at `at` */
  M.slam = (t, e, at, o = {}) => {
    e = el(e); if (!e) return;
    if (RM) { t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, at - .2); return; }
    t.fromTo(e, { opacity: 1, scale: o.from ?? 2.5, rotation: o.rot ?? -14 }, { scale: 1, rotation: 0, duration: .2, ease: 'power4.in', immediateRender: false }, at - .2);
  };
  M.shake = (t, e, at, amp = 6, n = 5) => {
    e = el(e);
    if (RM || !e) return;
    t.fromTo(e, { x: -amp }, { x: amp, duration: .045, repeat: n, yoyo: true, ease: 'none', immediateRender: false }, at);
    t.to(e, { x: 0, duration: .06 }, at + .045 * (n + 1));
  };
  M.rock = (t, e, at, deg, o = {}) => { e = el(e); if (!RM && e) t.to(e, { rotation: deg, duration: o.d ?? .19, yoyo: true, repeat: o.n ?? 5, ease: 'sine.inOut' }, at); };
  M.zipIn = (t, e, at, x0, x1, o = {}) => {
    e = el(e); if (!e) return;
    if (RM) { t.set(e, { x: x1 }, at); t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, at); return; }
    const d = o.d ?? .5, sl = $('.sl', e);
    t.set(e, { x: x0, opacity: 1, scaleX: 1 }, at);
    if (sl) { t.set(sl, { opacity: 1 }, at); t.to(sl, { opacity: 0, duration: .2 }, at + d * .8); }
    t.to(e, { x: x1, duration: d, ease: o.ease || 'power3.out' }, at);
  };
  M.zipOut = (t, e, at, x2, o = {}) => {
    e = el(e); if (!e) return;
    if (RM) { t.to(e, { opacity: 0, duration: .3 }, at); return; }
    const sl = $('.sl', e);
    if (sl) t.set(sl, { opacity: 1 }, at);
    t.to(e, { x: x2, duration: o.d ?? .45, ease: 'power2.in' }, at);
    t.set(e, { opacity: 0 }, at + (o.d ?? .45) + .01);
  };
  M.deflate = (t, e, at, o = {}) => {
    e = el(e); if (!e) return;
    if (!RM) t.to(e, { scaleY: o.sy ?? .4, scaleX: o.sx ?? .6, rotation: o.rot ?? 8, duration: o.d ?? .35, ease: 'power2.in' }, at);
    if (o.fillSel) t.to(o.fillSel, { fill: o.fill || GREY, duration: o.d ?? .3 }, at);
  };
  M.topple = (t, e, at, o = {}) => {
    e = el(e); if (RM || !e) return;
    const w = o.wob ?? 1.0;
    t.to(e, { rotation: o.rock ?? 6, duration: .17, yoyo: true, repeat: 5, ease: 'sine.inOut' }, at - w);
    t.to(e, { rotation: -(o.lean ?? 9), duration: .16, ease: 'sine.inOut' }, at - .16);
    t.to(e, { rotation: o.deg ?? 80, x: o.x ?? 24, duration: .32, ease: 'power2.in' }, at);
  };
  M.rollAcross = (t, e, at, o = {}) => {
    e = el(e); if (RM || !e) return;
    t.fromTo(e, { x: o.x0 ?? 420, rotation: 0 }, { x: o.x1 ?? -60, rotation: o.spin ?? -720, duration: o.d ?? 1.7, ease: 'none', immediateRender: false }, at);
    t.fromTo(e, { y: 0 }, { y: -(o.hop ?? 12), duration: .2, yoyo: true, repeat: o.bounces ?? 7, ease: 'power1.out', immediateRender: false }, at);
  };
  /* stretch a rubber band (P.rubberBand) to k times its width, then SNAP back at `snap` */
  M.stretch = (t, e, at, k, snap) => {
    e = el(e); if (!e) return;
    t.to(e, { scaleX: k, duration: RM ? .01 : .6, ease: 'power2.out' }, at);
    if (snap != null) { t.to(e, { scaleX: 1, duration: RM ? .01 : .18, ease: 'back.out(4)' }, snap); cueAt(t, 'obj.release', snap, .9); }
  };
  /* white camera flash over a page (a full-page white rect) */
  M.flash = (t, at, all) => t.fromTo(el(all), { opacity: .85 }, { opacity: 0, duration: .45, ease: 'power2.out', immediateRender: false }, at);
  M.speedOn = (t, id, at, dur) => {
    const e = el(id);
    if (!e) return;
    if (RM) { t.to(e, { opacity: .5, duration: .2 }, at); t.to(e, { opacity: 0, duration: .2 }, at + dur); return; }
    t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .08, immediateRender: false }, at);
    t.to(e, { opacity: .55, duration: .07, repeat: Math.max(1, Math.round(dur / .14)), yoyo: true, ease: 'none' }, at + .1);
    t.to(e, { opacity: 0, duration: .15 }, at + dur);
  };
  M.sparkle = (t, id, at, x, y, r = 44) => {
    cueAt(t, 'obj.sparkle', at, .7);
    if (RM) return;
    $$('#' + id + ' path').forEach((s, i, all) => {
      const a = (-160 + i * (140 / (all.length - 1))) * Math.PI / 180, rr = r + (i % 2) * 14;
      t.fromTo(s, { x, y, scale: .2, opacity: 1, rotation: 0, transformOrigin: '50% 50%' }, { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr, scale: 1, rotation: 90, duration: .5, ease: 'power2.out', immediateRender: false }, at);
      t.to(s, { opacity: 0, scale: .3, duration: .25 }, at + .45);
    });
  };
  M.mfill = (t, id, v, at, d = .5) => { const e = $('#' + id + ' .mf'); if (e) t.to(e, { scaleX: v, fill: v > .72 ? RED : YEL, duration: d, ease: 'power2.out' }, at); };
  M.drawTick = (t, sel, at, d = .25) => t.to(sel, { strokeDashoffset: 0, duration: d, ease: 'power2.out' }, at);

  /* ---- the hero rig ---- */
  const MOUTHS = ['smile', 'grin', 'grit', 'o', 'frown', 'sleep'];
  /* expressions: smile · grin · grit (strain) · o · frown · sleep */
  M.face = (h, n) => {
    h = el(h);
    if (!h) return;
    MOUTHS.forEach(k => { const e = $('.m-' + k, h); if (e) e.setAttribute('opacity', k === n ? 1 : 0); });
    $('.eo', h).setAttribute('opacity', n === 'sleep' ? 0 : 1);
    $('.ec', h).setAttribute('opacity', n === 'sleep' ? 1 : 0);
    $('.br', h).setAttribute('opacity', n === 'grit' || n === 'frown' ? 1 : 0);
    $('.sweat', h).setAttribute('opacity', n === 'grit' ? 1 : 0);
  };
  M.fc = (t, h, n, at) => t.call(M.face, [h, n], at);
  M.look = (t, h, at, x, y) => t.to($('.pp', el(h)), { x, y, duration: .3, ease: 'power2.out' }, at);
  /* arm poses (rotation of .al / .ar about the shoulders) */
  M.POSES = { rest: [0, 0], up: [140, -140], point: [0, -150], flex: [105, -105], wave: [150, 0], phone: [150, 0], cheer: [140, -140] };
  M.pose = (t, h, at, name, d = .35) => { const [l, r] = M.POSES[name] || name; h = el(h); t.to($('.al', h), { rotation: l, duration: RM ? .01 : d, ease: 'back.out(2)' }, at); t.to($('.ar', h), { rotation: r, duration: RM ? .01 : d, ease: 'back.out(2)' }, at); };
  M.heroJump = (t, h, at, k = 14) => { if (!RM) t.fromTo(el(h), { y: 0 }, { y: -k, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, at); };
  M.heroWobble = (t, h, at) => {
    if (RM) return;
    const hb = $('.hb', el(h));
    t.to(hb, { rotation: 10, duration: .12, ease: 'sine.out' }, at);
    t.to(hb, { rotation: -9, duration: .16, ease: 'sine.inOut' }, at + .12);
    t.to(hb, { rotation: 6, duration: .14, ease: 'sine.inOut' }, at + .28);
    t.to(hb, { rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }, at + .42);
  };
  let STRAIN = [];                                       // one proxy per curl (0..1); the strain layer hears the max
  M.resetStrain = () => { STRAIN = []; };
  M.strainProxy = () => { const p = { v: 0 }; STRAIN.push(p); if (STRAIN.length > 24) STRAIN.shift(); return p; };
  M.curl = (t, h, at, d, amt = 1, snd = true) => {
    h = el(h);
    const ar = $('.ar', h), db = $('.db', h), hb = $('.hb', h), a = 118 * amt;
    if (db && snd) {   /* a silent curl (snd = false: an echo of another lift) adds no strain either */
      const p = M.strainProxy();
      t.to(p, { v: amt, duration: d * .55, ease: 'power2.inOut' }, at);
      t.to(p, { v: 0, duration: d * .45, ease: 'power2.inOut' }, at + d * .55);
      cueAt(t, 'obj.strain', at, amt); cueAt(t, 'obj.release', at + d * .97, amt);
    }
    t.to(ar, { rotation: -a, duration: d * .55, ease: 'power2.inOut' }, at);
    if (db) t.to(db, { rotation: a, duration: d * .55, ease: 'power2.inOut' }, at);
    t.to(ar, { rotation: 0, duration: d * .45, ease: 'power2.inOut' }, at + d * .55);
    if (db) t.to(db, { rotation: 0, duration: d * .45, ease: 'power2.inOut' }, at + d * .55);
    if (!RM) t.to(hb, { scaleY: .955, scaleX: 1.035, duration: d * .27, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at + d * .18);
  };
  /* strain layer = the hardest curl on the page right now x the fullest tension meter */
  M.strainLevel = () => {
    let lift = 0;
    for (const p of STRAIN) lift = Math.max(lift, p.v);
    if (lift < .01) return 0;
    let m = 0;
    for (const e of $$('.mf')) m = Math.max(m, +gsap.getProperty(e, 'scaleX') || 0);
    return Math.min(1, lift * (.3 + .7 * (m > .05 ? m : .65)));
  };
  M.capeLoop = id => { if (RM) return null; const c = $('#' + id + ' .cape'); return c ? gsap.to(c, { skewX: 5, scaleX: 1.04, duration: .55, yoyo: true, repeat: -1, ease: 'sine.inOut' }) : null; };
  M.zzzLoop = sel => {
    const z = $$(sel);
    if (RM) { gsap.set(z, { opacity: 1 }); return; }
    const t = gsap.timeline({ repeat: -1 });
    z.forEach((e, i) => {
      t.fromTo(e, { opacity: 0, y: 10, x: -4 }, { opacity: 1, y: -4, x: 2, duration: .7, ease: 'sine.out' }, i * .45);
      t.to(e, { opacity: 0, y: -14, x: 6, duration: .6, ease: 'sine.in' }, i * .45 + .9);
    });
  };
  /* ---- sidekicks ---- */
  M.hopKid = (id, fromX, n = 3) => {
    const e = el(id), kb = $('.kb', e), t = gsap.timeline();
    if (RM) { t.set(e, { x: 0, y: 0 }); t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .3 }); return t; }
    t.set(e, { x: fromX, y: 0, opacity: 1 });
    let tt = 0;
    for (let k = 1; k <= n; k++) {
      const x = fromX * (1 - k / n), D = .27;
      t.to(kb, { scaleX: .85, scaleY: 1.18, duration: .07 }, tt);
      t.to(e, { x, duration: D, ease: 'none' }, tt);
      t.to(e, { y: -26, duration: D / 2, ease: 'power2.out' }, tt);
      t.to(e, { y: 0, duration: D / 2, ease: 'power2.in' }, tt + D / 2);
      t.to(kb, { scaleX: 1.25, scaleY: .75, duration: .06 }, tt + D);
      t.to(kb, { scaleX: 1, scaleY: 1, duration: .35, ease: 'elastic.out(1,.4)' }, tt + D + .06);
      cueAt(t, 'obj.hop', tt + D);
      tt += D + .07;
    }
    return t;
  };
  M.hammerOnce = (t, id, at) => {
    const e = el(id), tool = $('.tool', e), bang = $('.bang', e);
    if (RM) { t.fromTo(bang, { opacity: 1 }, { opacity: 0, duration: .3, immediateRender: false }, at + .2); return; }
    t.to(tool, { rotation: -60, duration: .15, ease: 'power2.out' }, at);
    t.to(tool, { rotation: 18, duration: .09, ease: 'power3.in' }, at + .15);
    t.fromTo(bang, { opacity: 1, scale: .4 }, { opacity: 0, scale: 1.3, duration: .35, immediateRender: false }, at + .24);
    t.to(tool, { rotation: 0, duration: .2 }, at + .33);
  };
  M.hammerLoop = (id, delay = 0) => {
    const t = gsap.timeline({ repeat: -1, repeatDelay: .4, delay });
    M.hammerOnce(t, id, 0);
    cueAt(t, 'obj.hit', .24);
    if (!RM) t.to('#' + id + ' .kb', { scaleY: .9, scaleX: 1.08, duration: .08, yoyo: true, repeat: 1 }, .22);
    return t;
  };
  M.cheerLoop = ids => {
    if (RM) return;
    ids.forEach((id, i) => {
      const e = $('#' + id), b = $(e.classList.contains('hero') ? '.hb' : '.kb', e);
      const t = gsap.timeline({ repeat: -1, repeatDelay: 1.1, delay: i * .22 });
      t.to(e, { y: -16, duration: .2, ease: 'power2.out' });
      t.to(e, { y: 0, duration: .2, ease: 'power2.in' });
      t.to(b, { scaleY: .82, scaleX: 1.16, duration: .06 });
      t.to(b, { scaleY: 1, scaleX: 1, duration: .4, ease: 'elastic.out(1,.4)' });
    });
  };
  /* ---- batch 1 · start-myths additions ---- */
  /* effort without a hero curl (a band pulled, a vest straining): the strain layer rises over `up` s, then lets
     go at `rel` (obj.strain at the start, obj.release at the let-go) */
  M.tension = (t, at, up, rel, amt = 1) => {
    const p = M.strainProxy();
    t.to(p, { v: amt, duration: up, ease: 'power1.in' }, at);
    t.to(p, { v: 0, duration: .2, ease: 'power2.out' }, rel);
    cueAt(t, 'obj.strain', at, amt); cueAt(t, 'obj.release', rel, amt);
    return p;
  };
  /* one raised eyebrow over the hero's right eye (added once, hidden) + M.browUp to raise it at `at` */
  M.oneBrow = h => {
    const f = $('.face', el(h));
    if (!f) return null;
    let b = $('.brow1', f);
    if (!b) {
      b = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      [['class', 'brow1'], ['d', 'M8 -128q12 -9 24 -1'], ['fill', 'none'], ['stroke', INK], ['stroke-width', '5.5'], ['stroke-linecap', 'round'], ['opacity', '0']].forEach(([k, v]) => b.setAttribute(k, v));
      f.appendChild(b);
    }
    return b;
  };
  M.browUp = (t, h, at, lift = 9) => {
    const b = M.oneBrow(h);
    if (!b) return;
    t.set(b, { attr: { opacity: 1 } }, at);
    if (!RM) t.fromTo(b, { y: 4, rotation: 6 }, { y: -lift, rotation: -10, transformOrigin: '50% 50%', duration: .24, ease: 'back.out(3)', immediateRender: false }, at);
  };
  /* swing any needle / plank / door to `deg` (set its pivot with M.pivot first) */
  M.swing = (t, e, at, deg, d = .35, ease = 'back.out(2.5)') => { e = el(e); if (e) t.to(e, { rotation: deg, duration: RM ? .01 : d, ease }, at); };
  /* a gadget powering up (P.gauntlet): the aura flickers, sparks crackle, the lamp lights — FZZT */
  M.powerUp = (t, g, at, d = 1) => {
    g = el(g);
    if (!g) return;
    t.to($('.lamp', g), { fill: YEL, duration: .1 }, at);
    if (RM) { t.to([$('.aura', g), $('.fz', g)], { opacity: .5, duration: .2 }, at); t.to($('.fz', g), { opacity: 0, duration: .2 }, at + d); return; }
    t.fromTo($('.aura', g), { opacity: 0 }, { opacity: .75, duration: .06, repeat: Math.max(3, Math.round(d / .12)), yoyo: true, ease: 'none', immediateRender: false }, at);
    t.to($('.aura', g), { opacity: .45, duration: .2 }, at + d);
    t.fromTo($('.fz', g), { opacity: 0 }, { opacity: 1, duration: .05, repeat: Math.max(3, Math.round(d / .1)), yoyo: true, ease: 'none', immediateRender: false }, at);
    t.to($('.fz', g), { opacity: 0, duration: .15 }, at + d);
    cueAt(t, 'meter.max', at);
  };
  return M;
}

/* ============================================================ CONTACT SHEET */
const sheet = () => {
  const show = s => s.replace(/ opacity="0"/g, '');
  return [
    ['hero (smile, heavy dumbbell)', P.hero('sh', 60, 170, .9, { db: 'heavy' })], ['hero (grit, phone)', P.hero('sh2', 60, 170, .9, { face: 'grit', phone: true })],
    ['kid (sidekick)', P.kid('k', 30, 70, 1.1, YEL)], ['HQ', P.hq('q', 80, 220, .9, { floor: 1, face: 'smile' })], ['dossier', `<g transform="translate(70 50)">${P.dossier(true)}</g>`],
    ['gremlin', `<g transform="translate(40 40)">${P.gremlin()}</g>`], ['meter', P.meter('m', 10, 24, 200)], ['trophy', `<g transform="translate(50 90)">${P.trophy()}</g>`],
    ['fx sound-word', show(P.fx('f', 'POW!', 70, 46, { size: 34 }))], ['capbox + bubble', P.capbox('MEANWHILE…', 10, 24) + show(P.bubble('b', 140, 50, 40, 26, 'NOPE!', 100, 90, { fxfont: true, fill: RED }))],
    ['stamp', show(P.stamp('s', 90, 30, 'URGENT', { color: RED }))], ['tick', show(P.tick('t', 20, 20))],
    ['phone + textMsg', `<g transform="translate(30 50)">${P.phone({ buzz: 1 })}</g><g transform="translate(160 40)">${P.textMsg()}</g>`],
    ['scooter', `<g transform="translate(110 110)">${show(P.scooter())}</g>`], ['camera', `<g transform="translate(40 110)">${P.camera()}</g>`],
    ['bill + coin', `<g transform="translate(40 50)">${P.bill()}</g><g transform="translate(100 80)">${P.coin()}</g>`], ['stairs', P.stairs()],
    ['uncle', `<g transform="translate(40 110)">${P.uncle()}</g>`], ['bro (ego-lifter)', `<g transform="translate(70 110)">${P.bro()}</g>`],
    ['spotter', `<g transform="translate(50 150)">${P.spotter()}</g>`], ['tumbleweed + grade', `<g transform="translate(20 50)">${P.tumbleweed()}</g><g transform="translate(110 50)">${P.grade()}</g>`],
    ['logbook', `<g transform="translate(70 50)">${P.logbook()}</g>`], ['scoreboard', `<g transform="translate(10 10)">${P.scoreboard()}</g>`],
    ['villain (myths)', `<g transform="translate(80 140)">${P.villain({ emblem: 'C' })}</g>`], ['rubberBand (myths)', `<g transform="translate(90 30)">${P.rubberBand('SPOT REDUCTION', { hw: 80 })}</g>`],
    ['detector (myths)', `<g transform="translate(70 120)">${P.detector()}</g>`], ['lifter (myths)', `<g transform="translate(70 120)">${P.lifter()}</g>`],
    ['sweatDrops + thermometer', `<g transform="translate(30 40)">${P.sweatDrops()}</g><g transform="translate(90 100)">${P.thermometer()}</g>`],
    ['scroll', `<g transform="translate(70 50)">${P.scroll()}</g>`],
    ['bathScale + bottle (myths)', `<g transform="translate(60 80)">${P.bathScale()}</g><g transform="translate(150 84)">${P.bottle()}</g>`],
    ['sun + skyline (myths)', `<g transform="translate(0 150)">${P.skyline(200)}</g><g transform="translate(140 64) scale(.7)">${P.sun()}</g>`],
    ['gauntlet: THE myth detector (myths)', `<g transform="translate(140 100)">${show(P.gauntlet()).replace('class="lit"', 'class="lit" opacity="1"')}</g>`],
    ['seesaw (myths)', `<g transform="translate(130 110)">${P.seesaw()}</g>`],
    ['flask ×2 (myths)', `<g transform="translate(46 80)">${P.flask('MUSCLE')}</g><g transform="translate(130 80)">${P.flask('FAT', YEL)}</g>`],
    ['crystalBall + gate (myths)', `<g transform="translate(46 110)">${P.crystalBall()}</g><g transform="translate(160 140)">${P.gate('KEEP OUT')}</g>`],
    ['clipboard + calendar + bolt + pin', `<g transform="translate(34 70)">${P.clipboard('COACH')}</g><g transform="translate(110 60)">${P.calendar()}</g><g transform="translate(180 60)">${P.bolt()}</g><g transform="translate(226 90)">${P.pin()}</g>`],
    ['bodyMap (myths)', `<g transform="translate(70 100) scale(.95)">${P.bodyMap()}</g>`],
    ['fwdMsg + blob (myths)', `<g transform="translate(90 34)">${P.fwdMsg('GOOD MORNING!')}</g><g transform="translate(80 150)">${P.blob()}</g>`],
    ['villain + hood / tightVest', `<g transform="translate(60 150)">${P.villain({ color: '#9aa3ad', emblem: 'S' })}${P.hood('#6b7480')}</g><g transform="translate(170 150)">${P.villain({ color: DRED, emblem: 'N' })}${P.tightVest()}</g>`],
    ['bands + form (myths)', `<g transform="translate(90 60)">${P.bands(160, 60)}</g><g transform="translate(220 70) scale(.8)">${P.form('POLICE REPORT')}</g>`],
    ['panel', P.panel('pn', [8, 8, 200, 8, 190, 120, 8, 130], BLUE, P.hero('ph', 100, 160, .6), { show: 1, ht: 'htBlue', hto: .7, burst: P.burst(100, 70, 18, '#3f8af0') })]
  ];
};

(window.ReelKit = window.ReelKit || {}).comic = { id: 'comic', C, parts: P, use, defs, sheet };
})();
