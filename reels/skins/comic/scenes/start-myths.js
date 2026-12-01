/* LiftLog live reel — COMIC scene for lesson "start-myths" (Gym myths beginners believe; narration v1, batch 1).
   Built on the comic SCENE KIT (../kit/kit.js, catalogue ../KIT.md). Story: Captain Muscle vs the Myth-Peddlers —
   each villain stretches one small true thing far too wide, and the hero lets it SNAP back. One comic page per beat,
   each with its own panel grid. Choreography is written in VOICE seconds (scene s = voice s: lines laid end to end
   0.3 s apart, see BUILD-start-myths.md), so the time-warp runs at 1x; every moment / gag key frame sits on its word.
   SHOWPIECE: the Myth Detector wrist gauntlet (drag beat) — three question slots click in, the EYEBROW LEVEL dial
   climbs, it powers up (FZZZT) and the hero raises ONE eyebrow on "feature". */
(() => {
'use strict';
const K = ReelKit.comic, P = K.parts, { INK, RED, BLUE, YEL, CAP, PAPER, NIGHT, SKY, GREY, GRN, PURP, DRED } = K.C;
const { panel, hero, fx, capbox, bubble, burst, speedLines, sparkG, tick, st } = P;
/* the rogues' gallery: one colour + emblem per Myth-Peddler */
const V = {
  crunch: { color: '#ff7a1a', emblem: 'C' }, sweat: { color: '#9aa3ad', emblem: 'S', cape: '#3b3f45' }, toner: { color: '#ff6fb5', emblem: 'T' },
  trans: { color: GRN, emblem: 'X' }, bulk: { color: PURP, emblem: 'B', cape: '#5a2a00' }, stunt: { color: '#a0662f', emblem: 'G' },
  sarge: { color: '#5f8f3e', emblem: 'N', cape: '#2e4a1e' }
};
const vil = (k, extra = '') => P.villain(V[k]) + extra;
const ICONS = {
  claim: '<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="11" fill="#fff" stroke="#111" stroke-width="3.4"/><path d="M25 25l9 9" stroke="#111" stroke-width="5" stroke-linecap="round"/><text x="17" y="22" text-anchor="middle" font-size="15" font-weight="900" fill="#e63946" font-family="sans-serif">?</text></svg>',
  explain: '<svg viewBox="0 0 40 40"><rect x="5" y="22" width="30" height="13" rx="4" fill="#fff" stroke="#111" stroke-width="3"/><path d="M13 30a7 7 0 0 1 14 0" fill="none" stroke="#111" stroke-width="2.6"/><path d="M20 4q8 9 0 14q-8-5 0-14z" fill="#7cc0ff" stroke="#111" stroke-width="2.6" stroke-linejoin="round"/></svg>',
  evidence: '<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" fill="#fff" stroke="#111" stroke-width="3"/><path d="M10 28l7-7 5 4 9-12" fill="none" stroke="#1d6fd8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 12h5v5" fill="none" stroke="#1d6fd8" stroke-width="3" stroke-linecap="round"/></svg>',
  stranger: '<svg viewBox="0 0 40 40"><path d="M5 6h30v20H17l-8 8v-8H5z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/><text x="20" y="22" text-anchor="middle" font-size="15" font-weight="900" fill="#e63946" font-family="sans-serif">!!</text></svg>'
};
/* a hidden gag group placed at (x, y) scale s */
const G = (id, inner, x = 0, y = 0, s = 1, show) => `<g transform="translate(${x} ${y})${s !== 1 ? ` scale(${s})` : ''}"><g id="${id}" class="gag"${show ? '' : ' opacity="0"'}>${inner}</g></g>`;
/* a visible group (animated by id) placed at (x, y) scale s */
const A = (id, inner, x = 0, y = 0, s = 1) => G(id, inner, x, y, s, true);
const pill = (id, text, x, y, o = {}) => `<g id="${id}" class="pop" opacity="0">${capbox(text, x, y, { size: o.size || 12, bg: o.bg || '#fff' })}</g>`;
const crossX = (id, cx, cy, w, h) => `<g id="${id}" opacity="0" stroke-linecap="round">
  <path d="M${cx - w / 2} ${cy - h / 2}L${cx + w / 2} ${cy + h / 2}" stroke="${INK}" stroke-width="9" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="xa"/>
  <path d="M${cx - w / 2} ${cy - h / 2}L${cx + w / 2} ${cy + h / 2}" stroke="${RED}" stroke-width="4.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="xa"/>
  <path d="M${cx + w / 2} ${cy - h / 2}L${cx - w / 2} ${cy + h / 2}" stroke="${INK}" stroke-width="9" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="xb"/>
  <path d="M${cx + w / 2} ${cy - h / 2}L${cx - w / 2} ${cy + h / 2}" stroke="${RED}" stroke-width="4.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" class="xb"/></g>`;
const POOF = (id, n = 7) => `<g id="${id}">${Array.from({ length: n }, () => `<circle r="8" fill="#fff" ${st(3)} opacity="0"/>`).join('')}</g>`;
const bigWord = (id, text, x, y, size, w, col = YEL, rot = -4) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g id="${id}" class="fxi" opacity="0">
  <text x="4" y="4" text-anchor="middle" class="fx" font-size="${size}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${INK}">${text}</text>
  <text x="0" y="0" text-anchor="middle" class="fx fxs" font-size="${size}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${col}">${text}</text></g></g>`;

/* ============================================================ the pages (one per beat) */
/* drag beat: the drop ring around the small detector while the prompt plays (RING0) and around the pushed-in
   close-up (RING1 = #zoneHit, the hit area the whole beat) */
const RING0 = [188, 188, 148, 100], RING1 = [118, 98, 230, 156];
/* the detector's small "on stage" pose (gauntlet-local units, origin = its centre) before the camera push-in */
const GNT0 = { scale: .58, x: 36, y: 58, rotation: -6 };
const SCENES = {
  cover: () => ({ H: 520, label: 'Comic cover: Captain Muscle versus the Myth-Peddlers', body:
    panel('pC', [8, 8, 352, 8, 352, 512, 8, 512], BLUE,
      [['crunch', 48, 262], ['sweat', 118, 250], ['toner', 242, 250], ['sarge', 312, 262]].map(([k, x, y]) =>
        `<g transform="translate(${x} ${y}) scale(.56)">${vil(k, k === 'sweat' ? P.hood('#6b7480') : k === 'sarge' ? P.tightVest() : '')}</g>`).join('') +
      hero('hC', 180, 506, 1.6, { face: 'grin' }),
      { show: 1, ht: 'htBlue', hto: .7, burst: burst(180, 300, 22, '#3f8af0') }) +
    `<g transform="translate(180 72) rotate(-5)"><g id="cvT" class="fxi">
      <path d="M-150 -34L146 -42 156 28-146 36Z" fill="${YEL}" ${st(5)}/>
      <text x="4" y="20" text-anchor="middle" class="fx" font-size="50" textLength="250" lengthAdjust="spacingAndGlyphs" fill="${INK}">GYM MYTHS!</text>
      <text x="0" y="16" text-anchor="middle" class="fx fxs" font-size="50" textLength="250" lengthAdjust="spacingAndGlyphs" fill="${RED}">GYM MYTHS!</text></g></g>` +
    capbox('CAPTAIN MUSCLE vs THE MYTH-PEDDLERS', 22, 150, { size: 14 })
  }),
  /* 0 hook: forwards fly between the gang; the family WhatsApp group; one small truth stretched far too wide */
  0: () => ({ H: 520, label: 'Myth-Peddlers forward messages; one stretches a small truth across the page', body:
    panel('p0a', [8, 8, 352, 8, 352, 268, 8, 290], PAPER,
      A('v0a', vil('crunch'), 64, 262, .8) + A('v0b', vil('sweat', P.hood('#6b7480')), 180, 250, .74) + A('v0c', vil('toner'), 296, 258, .8) +
      G('m0a', P.fwdMsg('GOOD MORNING!', 150), 104, 52) + G('m0b', P.fwdMsg('SHARE THIS!', 128), 262, 96) + G('m0c', P.fwdMsg('MUST READ!!', 128), 112, 128) +
      G('gPile', [[-58, 30], [58, 6], [-50, -40], [60, -58], [0, 66]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${(i % 2 ? 6 : -7)})"><g class="pm" opacity="0"><rect x="-34" y="-12" width="68" height="24" rx="5" fill="#dcf8c6" ${st(3)}/><path d="M-24 -2h40M-24 5h26" stroke="${GREY}" stroke-width="3.5" stroke-linecap="round"/></g></g>`).join(''), 180, 140) +
      G('gPh', `<g class="phb">${P.phone({ buzz: 1, screen: '#dcf8c6' })}</g><rect x="-30" y="-58" width="60" height="18" fill="#1d8a50" ${st(3)}/><text x="0" y="-45" text-anchor="middle" class="lb" font-size="9" textLength="50" lengthAdjust="spacingAndGlyphs" fill="#fff">FAMILY GROUP</text>
        <circle cx="22" cy="-30" r="11" fill="${RED}" ${st(3)}/><text x="22" y="-25.5" text-anchor="middle" class="lb" font-size="13" fill="#fff">!!</text>`, 180, 150, 1.7),
      { ht: 'htPaper', hto: .9, burst: burst(180, 150, 20, '#fbe3b0') }) +
    panel('p0b', [8, 302, 352, 278, 352, 512, 8, 512], YEL,
      `<rect x="16" y="336" width="86" height="190" fill="#5b3a1a" ${st(5)}/><rect x="26" y="348" width="66" height="170" fill="#2b1a0a"/>
       <rect x="24" y="314" width="70" height="24" fill="${RED}" ${st(4)}/><text x="59" y="332" text-anchor="middle" class="lb" font-size="17" fill="#fff">GYM</text>` +
      A('v0t', vil('toner'), 304, 512, .8) +
      A('h0w', hero('h0', 64, 512, .9, { face: 'smile' })) + `<g id="dust0" opacity="0">${[[30, 506], [98, 506], [64, 512]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" ${st(3)}/>`).join('')}</g>` +
      `<g transform="translate(266 446)"><g id="bandW"><ellipse id="bandGlow" cx="-30" cy="0" rx="44" ry="20" fill="${CAP}" opacity="0"/><g id="bandS" opacity="0"><g transform="translate(-30 0)">${P.rubberBand('TRUE THING', { hw: 30, fs: 13 })}</g></g></g></g>` +
      sparkG('spk0'),
      { ht: 'htYel', hto: .8, burst: burst(260, 420, 20, '#ffe46b') }) +
    fx('fx0w', 'BZZT!', 296, 196, { size: 26, rot: 10, bg: '#fff', fill: '#1d8a50', seed: 31 }) +
    fx('fx0g', 'GOTCHA!', 200, 330, { size: 26, rot: -6, bg: '#fff', fill: BLUE, seed: 32 }) +
    fx('fx0s', 'SNAP!', 250, 380, { size: 34, rot: 8, seed: 33 }) +
    fx('fx0l', 'WHUMP!', 150, 488, { size: 22, rot: -4, bg: '#fff', fill: RED, seed: 34 })
  }),
  /* 1 crunch: Crunch Lord at comic speed; the body map, the delivery pin and ADDRESS NOT AVAILABLE */
  1: () => ({ H: 520, label: 'Crunch Lord does crunches; fat leaves from everywhere, not the address you pick', body:
    panel('p1a', [8, 8, 352, 8, 352, 240, 8, 258], '#ffb347',
      `<rect x="150" y="214" width="190" height="14" rx="4" fill="${BLUE}" ${st(4)}/>` +
      `<g transform="translate(250 218) scale(.66)"><g id="cl">${vil('crunch')}<ellipse id="abs1" cx="0" cy="-62" rx="30" ry="26" fill="#fff36b" opacity="0"/></g></g>` +
      speedLines('sp1', 200, 160, 30, 70, '#c76a00') +
      `<g transform="translate(180 52)"><g id="ban1">${P.rubberBand('BURN BELLY FAT', { hw: 112, fs: 18 })}</g></g>` +
      `<g transform="translate(318 132)"><circle r="26" fill="#fff" ${st(4)}/><text x="0" y="-34" text-anchor="middle" class="lb" font-size="13" fill="${INK}">REPS</text>
        <path d="M0 -20v6M20 0h-6M0 20v-6M-20 0h6" ${st(3)}/><g id="cnt1"><path d="M0 0V-18" stroke="${RED}" stroke-width="4.5" stroke-linecap="round"/></g><circle r="4" fill="${INK}"/></g>` +
      A('blob1', P.blob(), 84, 224, .82) +
      `<g class="lb" fill="${INK}"><text class="z1" x="104" y="150" font-size="20" opacity="0">Z</text><text class="z1" x="118" y="132" font-size="16" opacity="0">Z</text></g>`,
      { ht: 'htYel', hto: .5, burst: burst(250, 150, 18, '#ffc875') }) +
    panel('p1b', [8, 268, 352, 250, 352, 512, 8, 512], SKY,
      `<g transform="translate(244 386) scale(.95)"><g id="map1">${P.bodyMap()}</g></g>` +
      hero('h1', 80, 508, .88, { phone: true }) +
      G('gPin', P.pin(), 244, 374) + sparkG('spk1'),
      { ht: 'htSky', hto: .8, burst: burst(244, 380, 18, '#e3edfd') }) +
    pill('tag1', 'PICK UP: BELLY', 112, 296, { size: 13, bg: CAP }) +
    fx('fx1t', 'TRAINED!', 230, 112, { size: 26, rot: -8, seed: 35 }) +
    fx('fx1d', 'DING!', 300, 312, { size: 22, rot: 10, bg: '#fff', fill: BLUE, seed: 36 }) +
    P.stamp('gAddr', 244, 392, 'ADDRESS NOT AVAILABLE', { color: RED, w: 212, h: 42, rot: -12, fs: 17 })
  }),
  /* 2 sweat: the Sweat Baron on the scale under a Delhi summer sun; the bottle; the energy-balance see-saw */
  2: () => ({ H: 520, label: 'The Sweat Baron sweats on a scale; water brings the reading back', body:
    panel('p2a', [8, 8, 352, 8, 352, 322, 8, 340], '#ff9a3c',
      `<g transform="translate(0 336) scale(1 .9)">${P.skyline(360, '#b5541f')}</g>` +
      `<g transform="translate(292 84) scale(.62)"><g id="sun2">${P.sun()}</g></g>` +
      `<g id="heat2" opacity="0" fill="none" stroke="#fff3c4" stroke-width="4" stroke-linecap="round">${[60, 150, 240].map(x => `<path d="M${x} 250q8-14 0-28t0-28q-8-14 0-28"/>`).join('')}</g>` +
      `<g transform="translate(36 318) scale(.9)"><g id="th2">${P.thermometer()}</g></g>` +
      `<g transform="translate(150 312)"><g id="sc2">${P.bathScale()}</g></g>` +
      A('bar2', vil('sweat', P.hood('#6b7480')), 150, 282, .86) +
      G('dr2a', P.sweatDrops(), 106, 196) + G('dr2b', P.sweatDrops(), 198, 190) + G('dr2c', P.sweatDrops(), 120, 236, .8) +
      `<g id="cool2" opacity="0" fill="none" stroke="#bfe0ff" stroke-width="5" stroke-linecap="round"><path d="M86 170q-20 20 0 40"/><path d="M214 170q20 20 0 40"/><path d="M76 216q-14 14 0 28"/><path d="M224 216q14 14 0 28"/></g>` +
      A('h2w', hero('h2', 0, 0, .62, { face: 'smile' }), 296, 340) +
      G('gBot', P.bottle(), 262, 280),
      { ht: 'htYel', hto: .45 }) +
    panel('p2b', [8, 352, 352, 336, 352, 512, 8, 512], SKY,
      `<g transform="translate(180 500) scale(.95)"><g id="saw2">${P.seesaw('FOOD', 'ACTIVITY')}</g></g>` + sparkG('spk2'),
      { ht: 'htSky', hto: .8, burst: burst(180, 450, 18, '#e3edfd') }) +
    pill('tagDelhi', 'DELHI', 22, 40, { size: 20, bg: CAP }) + pill('tagMay', 'MAY', 52, 236, { size: 13 }) +
    pill('tagPlan', 'FITNESS PLAN?', 22, 84, { size: 14 }) + pill('tagCool', 'MAINLY: COOLING', 22, 84, { size: 14 }) +
    pill('tagFluid', 'FLUID, NOT FAT.', 22, 128, { size: 17, bg: CAP }) +
    pill('tagLong', 'LONGER-TERM', 22, 378, { size: 14, bg: CAP }) +
    fx('fx2d', 'DRIP DRIP', 252, 168, { size: 20, rot: 8, bg: '#fff', fill: BLUE, seed: 37 }) +
    fx('fx2s', 'SIZZLE!', 196, 120, { size: 32, rot: -8, bg: RED, fill: YEL, seed: 38 }) +
    fx('fx2b', 'BOING!', 230, 262, { size: 22, rot: 8, bg: '#fff', fill: RED, seed: 39 }) +
    fx('fx2g', 'GLUG GLUG', 236, 170, { size: 22, rot: -6, bg: '#fff', fill: BLUE, seed: 40 }) +
    fx('fx2t', 'TWANG!', 232, 262, { size: 22, rot: -8, seed: 41 })
  }),
  /* 3 rogues: a 2x2 grid that fills one panel per line; the hero stands where the gutters cross */
  3: () => ({ H: 520, label: 'Four myths, four panels: tone, muscle into fat, bulky, stunted growth', body:
    panel('q1', [8, 8, 178, 8, 174, 256, 8, 262], '#ffd1e8',
      A('v3a', vil('toner', `<g transform="translate(46 -60)"><path d="M-8 0h16" ${st(3)}/><rect x="-11" y="-5" width="5" height="10" fill="#ff6fb5" ${st(2)}/><rect x="6" y="-5" width="5" height="10" fill="#ff6fb5" ${st(2)}/></g>`), 50, 246, .56) +
      `<g transform="translate(96 84)"><g id="band3">${P.rubberBand('TONE', { hw: 22, fs: 16 })}</g></g>` +
      pill('t3a', 'SOME MUSCLE', 16, 128, { size: 13, bg: CAP }) + pill('t3b', 'LESS FAT COVERING IT', 16, 154, { size: 11 }),
      { ht: 'htRed', hto: .2 }) +
    panel('q2', [186, 8, 352, 8, 352, 250, 182, 256], '#c9f2d9',
      A('v3b', vil('trans'), 214, 246, .5) +
      `<g transform="translate(252 168) scale(.72)"><g id="fl3a">${P.flask('MUSCLE', RED)}</g></g>` +
      `<g transform="translate(318 232) scale(.72)"><g id="fl3b">${P.flask('FAT', YEL)}</g></g>` +
      bubble('bb3q', 200, 158, 16, 15, '?', 210, 182, { thought: true, size: 20, fxfont: true }) +
      bubble('bb3d', 316, 140, 24, 15, '…', 318, 168, { size: 18, fxfont: true }),
      { ht: 'htGrn', hto: .3 }) +
    panel('q3', [8, 272, 174, 266, 170, 512, 8, 512], '#e3d4ff',
      A('v3c', vil('bulk'), 40, 506, .5) +
      `<g transform="translate(94 458) scale(1.05)"><g id="cb3">${P.crystalBall()}<path id="crk3" d="M-14 -70l10 14-8 6 12 16M12 -74l-6 12 8 8" fill="none" stroke="${INK}" stroke-width="3" opacity="0"/></g></g>` +
      `<g transform="translate(140 506) scale(-.62 .62)"><g id="lf3">${P.lifter({ color: GRN, hair: 'bun' })}</g></g>` +
      bubble('bb3e', 132, 402, 22, 14, '…', 140, 430, { size: 18, fxfont: true }) +
      pill('t3c', 'SUSTAINED TRAINING', 14, 296, { size: 11, bg: CAP }) + pill('t3d', 'REQUIRED.', 14, 318, { size: 11, bg: CAP }) +
      pill('t3e', 'WOMEN RESPOND WELL', 14, 296, { size: 10 }) + pill('t3f', 'TO RESISTANCE TRAINING', 14, 316, { size: 10 }),
      { ht: 'htPurp', hto: .3 }) +
    panel('q4', [182, 264, 352, 258, 352, 512, 178, 512], SKY,
      `<g transform="translate(318 494)">${P.dumbbell('heavy').replace('class="db"', '').replace(' opacity="0"', '')}</g>` +
      `<g transform="translate(302 506) scale(.72)"><g id="gt4">${P.gate()}</g></g>` +
      A('v3d', vil('stunt'), 302, 506, .5) +
      A('tn1', P.lifter({ color: '#ff9f43', hair: 'short' }), 204, 506, .48) + A('tn2', P.lifter({ color: '#ff6fb5', hair: 'bun' }), 232, 506, .48) +
      `<g transform="translate(150 506)"><g id="co4" opacity="0"><g transform="scale(.56)">${P.lifter({ color: BLUE, hair: 'short' })}</g><g transform="translate(18 -32) scale(.42)">${P.clipboard('COACH')}</g></g></g>` +
      bubble('bb3n', 318, 404, 26, 15, 'NO!', 300, 424, { size: 16, fxfont: true, fill: RED }) +
      pill('t3g', 'DESIGNED', 262, 290, { size: 12, bg: CAP }) + pill('t3h', 'SUPERVISED', 262, 312, { size: 12, bg: CAP }) + sparkG('spk3'),
      { ht: 'htSky', hto: .7 }) +
    A('h3w', hero('h3', 0, 0, .5, { face: 'grin' }), 180, 322) +
    fx('fx3a', 'SNAP!', 120, 40, { size: 26, rot: -8, seed: 42 }) + fx('fx3b', 'SNAP!', 318, 46, { size: 24, rot: 8, seed: 43 }) +
    fx('fx3c', 'SNAP!', 104, 352, { size: 24, rot: -6, seed: 44 }) + fx('fx3d', 'SNAP!', 246, 392, { size: 22, rot: -8, seed: 45 }) +
    fx('fx3t', 'TINK!', 152, 380, { size: 18, rot: 8, bg: '#fff', fill: BLUE, seed: 46 }) +
    P.stamp('st3', 268, 84, 'DIFFERENT TISSUES', { color: BLUE, w: 152, h: 30, rot: -8, fs: 14 }) +
    POOF('poof3')
  }),
  /* 4 pain: Sergeant No-Pain fills the page; then the hero sorts burn / soreness from sharp pain */
  4: () => ({ H: 520, label: 'Sergeant No-Pain shouts; the hero shows burn and soreness are fine, sharp pain is not a target', body:
    panel('p4a', [8, 8, 352, 8, 352, 262, 8, 284], YEL,
      speedLines('sp4', 180, 150, 40, 110, '#e0a400') +
      `<g transform="translate(180 336) scale(1.7)"><g id="sg4">${vil('sarge', P.tightVest())}
        <g><ellipse cx="-14" cy="-97" rx="8" ry="7" fill="#fff" ${st(2.5)}/><ellipse cx="14" cy="-97" rx="8" ry="7" fill="#fff" ${st(2.5)}/><circle cx="-12" cy="-96" r="3.4" fill="${INK}"/><circle cx="12" cy="-96" r="3.4" fill="${INK}"/>
        <path d="M-25 -110l18 7M25 -110l-18 7" ${st(4.5)}/>
        <path d="M-34 -114q34 -26 68 0z" fill="#3b5a26" ${st(3.5)}/><path d="M-38 -114h76" ${st(5)}/><path d="M-34 -114h68" stroke="#3b5a26" stroke-width="2.5"/><circle cx="0" cy="-124" r="4" fill="${YEL}" ${st(2)}/></g><g id="rip4" opacity="0"><path d="M-30 -60l6 4-4 4 6 4-4 4 6 3" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M30 -60l-6 4 4 4-6 4 4 4-6 3" fill="none" stroke="${INK}" stroke-width="2.5"/></g>
        <g id="mo4" opacity="0"><ellipse cx="0" cy="-86" rx="11" ry="9" fill="${INK}"/><ellipse cx="0" cy="-81" rx="6" ry="3.5" fill="${RED}"/></g></g></g>` +
      `<g transform="translate(180 284)"><g id="btn4" opacity="0"><circle r="7" fill="${YEL}" ${st(3)}/><circle cx="-2" cy="-1" r="1.5" fill="${INK}"/><circle cx="2" cy="1" r="1.5" fill="${INK}"/></g></g>`,
      { ht: 'htYel', hto: .7, burst: burst(180, 150, 22, '#ffe46b') }) +
    bigWord('w4a', 'NO PAIN,', 180, 52, 44, 210, '#fff', -4) + bigWord('w4b', 'NO GAIN!', 186, 100, 50, 240, RED, -3) +
    panel('p4b', [8, 296, 352, 274, 352, 512, 8, 512], SKY,
      `<ellipse id="burn4" cx="120" cy="420" rx="40" ry="40" fill="#ff8a1f" opacity="0"/>` +
      hero('h4', 70, 506, .82, { db: 'heavy' }) +
      `<g transform="translate(190 372) scale(.82)"><g id="cal4" opacity="0">${P.calendar('NEXT DAY', 'SORE')}</g></g>` +
      `<g transform="translate(296 388) scale(1.3)"><g id="bolt4" opacity="0">${P.bolt()}</g></g>` +
      `<g id="dmg4" class="pop" opacity="0">${capbox('DAMAGE REQUIRED?', 172, 466, { size: 15, bg: '#fff' })}</g>` + crossX('x4', 246, 460, 150, 30),
      { ht: 'htSky', hto: .8, burst: burst(190, 400, 18, '#e3edfd') }) +
    tick('tk4a', 154, 384, .9) + tick('tk4b', 226, 330, .9) +
    pill('t4s', 'SHARP / WORSENING', 226, 300, { size: 12, bg: '#fff' }) +
    fx('fx4p', 'PING!', 300, 214, { size: 26, rot: 10, bg: '#fff', fill: BLUE, seed: 47 }) +
    fx('fx4r', 'RIIIP!', 84, 210, { size: 24, rot: -10, bg: '#fff', fill: RED, seed: 48 }) +
    fx('fx4b', 'BURN!', 140, 312, { size: 22, rot: -6, bg: '#ff8a1f', fill: YEL, seed: 49 }) +
    P.stamp('st4', 296, 392, 'NOT A TARGET', { color: RED, w: 150, h: 36, rot: -10, fs: 20 })
  }),
  /* 5 tap: which one doesn't belong? — three mini panels A / B / C next to the hero */
  5: () => ({ H: 300, label: 'Three panels: a burning set, sharp worsening pain, soreness the next day', body:
    panel('p5', [8, 8, 352, 8, 352, 292, 8, 292], YEL,
      speedLines('sp5', 74, 200, 30, 80) + hero('h5', 76, 306, 1.05, { face: 'o' }),
      { show: 1, ht: 'htYel', hto: .8, burst: burst(74, 180, 20, '#fff', 760, .5) }) +
    panel('a5', [146, 14, 346, 10, 346, 96, 148, 98], PAPER,
      `<ellipse id="glow5" cx="222" cy="42" rx="18" ry="18" fill="#ff8a1f" opacity=".75"/>` + A('lfA', P.lifter({ color: GRN, hair: 'bun' }), 246, 94, .56) +
      `<text x="296" y="54" text-anchor="middle" class="lb" font-size="15" fill="#e06a00">BURN</text>`,
      { show: 1, ht: 'htPaper', hto: .9 }) +
    panel('b5', [148, 104, 346, 102, 346, 192, 148, 194], PAPER,
      A('lfB', P.lifter({ color: BLUE, hair: 'short' }), 236, 190, .56) + `<g transform="translate(222 140) scale(.5)"><g id="bolt5">${P.bolt()}</g></g>` +
      `<g transform="translate(300 134)"><path d="M-36 -14h72v24H-8l-8 8v-8h-20z" fill="#fff" ${st(3)}/><text x="0" y="3" text-anchor="middle" class="lb" font-size="11" textLength="60" lengthAdjust="spacingAndGlyphs" fill="${RED}">WORSE… WORSE</text></g>`,
      { show: 1, ht: 'htPaper', hto: .9 }) +
    panel('c5', [148, 200, 346, 198, 348, 288, 146, 288], PAPER,
      `<g transform="translate(160 236)">${P.stairs(3, 20, 16)}</g>` + A('lfC', P.lifter({ color: RED, hair: 'short' }), 246, 286, .52) +
      `<g transform="translate(310 244) scale(.6)"><g id="cal5">${P.calendar('NEW WORKOUT', 'DAY 2')}</g></g>`,
      { show: 1, ht: 'htPaper', hto: .9 }) +
    [['A', 154, 32], ['B', 156, 122], ['C', 156, 218]].map(([l, x, y]) => capbox(l, x, y, { size: 16, bg: CAP })).join('') +
    `<path id="pow5" d="M138 96L160 84 182 98 214 80 240 96 270 82 300 96 330 84 356 104 346 132 358 162 344 190 352 206 320 198 290 212 262 196 232 212 204 196 172 210 140 196 132 168 142 140 130 116Z" fill="none" stroke="${RED}" stroke-width="6" stroke-linejoin="round" opacity="0"/>` +
    bubble('bb5', 120, 70, 28, 26, '?', 96, 120, { thought: true, size: 32, fxfont: true }) +
    bubble('bb5g', 196, 60, 30, 16, '#@%!', 220, 76, { size: 14, fxfont: true, fill: RED }) +
    G('gRep', P.form('POLICE REPORT') + `<circle class="sirR" cx="-22" cy="-62" r="9" fill="${RED}" ${st(3)}/><circle class="sirB" cx="22" cy="-62" r="9" fill="${BLUE}" ${st(3)}/>`, 70, 132, .95) +
    crossX('x5', 70, 132, 70, 80) +
    G('gScore', P.scoreboard('SORENESS', '???'), 14, 30, .8) + crossX('x5s', 58, 56, 80, 50) +
    fx('fx5p', 'POW!', 318, 112, { size: 26, rot: 10, seed: 50 }) +
    fx('fx5o', 'OUCH!', 210, 220, { size: 18, rot: -8, bg: '#fff', fill: RED, seed: 51 }) +
    P.stamp('st5', 252, 168, 'NOT A TARGET', { color: RED, w: 140, h: 32, rot: -8, fs: 18 })
  }),
  /* 6 drag: the thought bubble (observation real, conclusion stretched — SNAP), then the MYTH DETECTOR close-up */
  6: () => ({ H: 300, label: 'Load the myth detector on the hero\'s wrist', body:
    panel('p6', [8, 8, 352, 8, 352, 292, 8, 292], NIGHT,
      speedLines('sp6', 232, 180, 36, 120, '#24519f') +
      hero('h6', 64, 336, 1.25, { face: 'smile' }) +
      `<g id="dropZone" data-testid="drop-zone" role="button" tabindex="-1" aria-label="The myth detector on the hero's wrist. Drop questions here.">
        <rect id="zoneHit" x="118" y="98" width="230" height="156" fill="#fff" fill-opacity="0"/>
        <rect id="ring" x="${RING0[0]}" y="${RING0[1]}" width="${RING0[2]}" height="${RING0[3]}" rx="18" fill="${YEL}" fill-opacity="0" stroke="${YEL}" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>
        <g transform="translate(232 190) scale(.82)"><g id="gntCam"><g id="gnt" opacity="0">${P.gauntlet()}</g></g></g>
      </g>` +
      G('gStr', P.bro({ color: '#ff7a1a' }), 300, 92, .5) + sparkG('spk6'),
      { show: 1, ht: 'htNight', hto: .8 }) +
    bubble('tb6', 206, 82, 142, 62, '', 112, 160, { thought: true }) +
    `<g id="tbIn" opacity="0">${capbox('OBSERVATION: REAL', 88, 66, { size: 15 })}${capbox('CONCLUSION:', 88, 108, { size: 15 })}</g>` + tick('tk6', 300, 60, .9) +
    `<g transform="translate(248 102)"><g id="band6" opacity="0">${P.rubberBand('STRETCHED', { hw: 30, fs: 12 })}</g></g>` +
    G('gClaim', `<g transform="scale(1.2)"><rect x="-34" y="-20" width="68" height="40" fill="#fff" ${st(3.5)}/><text x="0" y="5" text-anchor="middle" class="lb" font-size="15" fill="${INK}">CLAIM</text><g class="cpin" transform="translate(30 -14) rotate(30)">${P.pin()}</g></g>`, 290, 58) +
    G('gWater', `<g transform="scale(.95)">${P.bathScale()}</g><path class="wd" d="M30 -56q10 13 0 19q-10-6 0-19z" fill="#7cc0ff" ${st(3)}/>`, 288, 84) +
    G('gLog', P.logbook('LOGGED'), 286, 58, .92) +
    bubble('bb6a', 236, 36, 44, 20, 'ALWAYS!', 280, 60, { size: 17, fxfont: true, fill: RED }) +
    P.stamp('st6', 238, 38, 'CITATION NEEDED', { color: RED, w: 140, h: 30, rot: -10, fs: 14 }) +
    fx('fx6s', 'SNAP!', 300, 132, { size: 28, rot: 8, seed: 52 }) +
    fx('fx6w', 'WHAP!', 180, 70, { size: 24, rot: -10, bg: '#fff', fill: RED, seed: 53 }) +
    fx('fx6c', 'CLICK!', 120, 96, { size: 20, rot: -8, bg: '#fff', fill: BLUE, seed: 54 }) +
    fx('fx6z', 'FZZZT!', 236, 54, { size: 30, rot: -6, bg: CAP, fill: BLUE, seed: 55 }) +
    fx('fx6f', 'FEATURE!', 150, 84, { size: 22, rot: 8, bg: GRN, fill: '#fff', seed: 56 })
  }),
  /* 7 quiz: the villains, shrunk, heckle from the gutter */
  7: () => ({ H: 230, label: 'Quiz time; the shrunken villains heckle from the gutter', body:
    panel('p7', [8, 8, 352, 12, 348, 216, 12, 212], YEL,
      hero('h7', 180, 306, 1.25, { face: 'o' }) +
      `<g class="fx" font-size="34" fill="${BLUE}"><text class="fxs" x="40" y="70" transform="rotate(-14 40 70)">?</text><text class="fxs" x="300" y="130" transform="rotate(10 300 130)" fill="${RED}">?</text></g>`,
      { show: 1, ht: 'htYel', hto: .8, burst: burst(180, 140, 24, RED, 760, .9) }) +
    [['crunch', 36, 226, .34], ['sweat', 84, 228, .3], ['toner', 278, 228, .3], ['sarge', 326, 226, .34]].map(([k, x, y, s], i) =>
      A('hk' + i, vil(k, k === 'sweat' ? P.hood('#6b7480') : k === 'sarge' ? P.tightVest() : ''), x, y, s)).join('') +
    G('gPh7', P.phone({ buzz: 1 }), 64, 160, .55) +
    G('gFam', P.fwdMsg('FAMILY GROUP', 150), 140, 64) + P.stamp('st7', 140, 70, 'BLOCKED', { color: RED, w: 110, h: 32, rot: -10, fs: 20 }) +
    `<g id="arr7" opacity="0"><path d="M74 140q30-40 70-60" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="8 6"/><path d="M146 72l-6 14 14-4z" fill="${INK}"/></g>` +
    `<g id="gLeftW">${pill('gLeft', 'A MYTH LEFT THE CHAT', 0, 0, { size: 11, bg: '#e8e8e8' })}</g>` + POOF('poof7') +
    fx('fx7', 'QUIZ TIME!', 262, 48, { size: 30, rot: -6, bg: '#fff', fill: RED, seed: 57 }) +
    fx('fx7y', 'YES!', 84, 108, { size: 38, rot: 8, bg: BLUE, fill: YEL, seed: 58 }) +
    fx('fx7n', 'OOF!', 84, 108, { size: 38, rot: -8, bg: '#fff', fill: RED, seed: 59 })
  }),
  /* 8 end: the gang tied up with their own snapped rubber bands */
  8: () => ({ H: 300, label: 'The villains are tied up with their own rubber bands; the hero cheers', body:
    panel('p8', [8, 8, 352, 8, 352, 292, 8, 292], BLUE,
      hero('h8', 88, 292, 1.0, { face: 'grin' }) +
      `<g id="pile8">${[['crunch', 214, 292], ['toner', 262, 292], ['sarge', 310, 292], ['sweat', 238, 240], ['trans', 290, 240]].map(([k, x, y]) =>
        `<g transform="translate(${x} ${y}) scale(.5)">${vil(k, k === 'sweat' ? P.hood('#6b7480') : k === 'sarge' ? P.tightVest() : '')}</g>`).join('')}
        <g transform="translate(262 238)">${P.bands(170, 90)}</g></g>` + sparkG('spk8'),
      { show: 1, ht: 'htBlue', hto: .7, burst: burst(150, 170, 22, '#3f8af0') }) +
    `<g transform="translate(180 46) rotate(-4)"><g id="end8" class="fxi" opacity="0">
      <path d="M-120 -26L114 -32 122 22-114 28Z" fill="${CAP}" ${st(5)}/>
      <text x="3" y="15" text-anchor="middle" class="fx" font-size="38" textLength="200" lengthAdjust="spacingAndGlyphs" fill="${INK}">MYTHS BUSTED</text>
      <text x="0" y="12" text-anchor="middle" class="fx fxs" font-size="38" textLength="200" lengthAdjust="spacingAndGlyphs" fill="${RED}">MYTHS BUSTED</text></g></g>`
  })
};

ReelEngine.registerScene('comic', 'start-myths', {
  bodyHTML: K.defs(),
  html: () => '<div id="sceneWrap"></div>',
  create(ctx) {
const { gsap, RM, $, $$, cue } = ctx;
const M = K.use(ctx);
const { cueAt, panelIn, pow, popIn, popOut, shake, curl, speedOn, sparkle, look, fc, face, slam, gagT, wordT } = M;
const mount = sc => { M.mount(sc); $$('#scene .band path').forEach(e => e.setAttribute('vector-effect', 'non-scaling-stroke')); $$('#scene .gag').forEach(g => { g.setAttribute('pointer-events', 'none'); gsap.set(g, { transformOrigin: '50% 50%' }); }); };
/* idle life: a villain / prop bobbing (killed with the beat) */
const bob = (sel, amp = 3, d = .5, delay = 0) => { if (!RM && $(sel)) gsap.to(sel, { y: -amp, duration: d, yoyo: true, repeat: -1, ease: 'sine.inOut', delay }); };
const poof = (t, id, x, y, at, r = 30) => {
  if (RM) return;
  $$('#' + id + ' circle').forEach((c, i, all) => {
    const a = (i / all.length) * Math.PI * 2;
    t.fromTo(c, { x, y, scale: .5, opacity: 1 }, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .7, scale: 1.1, duration: .4, ease: 'power2.out', immediateRender: false }, at);
    t.to(c, { opacity: 0, scale: .2, duration: .25 }, at + .35);
  });
};
const drawX = (t, id, at) => {
  t.set('#' + id, { opacity: 1 }, at);
  t.to('#' + id + ' .xa', { strokeDashoffset: 0, duration: RM ? .01 : .16, ease: 'power2.out' }, at);
  t.to('#' + id + ' .xb', { strokeDashoffset: 0, duration: RM ? .01 : .16, ease: 'power2.out' }, at + .14);
};

/* ============================================================ beats (scene s = voice s) */
const BEATS = {
/* 0 — hook: "Gym myths spread faster than good-morning FORWARDS on the family WHATSAPP group. /
   Most myths contain one small TRUTH, STRETCHED far too WIDE." */
hook: t => {
  cueAt(t, 'sting.hook', 0);
  panelIn(t, 'p0a', 0, 'l');
  bob('#v0a', 3, .45); bob('#v0b', 2, .55, .2); bob('#v0c', 3, .5, .1);
  /* forwards fly between the gang */
  [['m0a', 1.84, -40], ['m0b', 2.37, 40], ['m0c', 2.83, -30]].forEach(([id, at, x]) => {
    popIn(t, id, at, { from: .2, y: 40, rot: x > 0 ? 10 : -10 });
    if (!RM) t.fromTo('#' + id, { x }, { x: 0, duration: .4, ease: 'power3.out', immediateRender: false }, at);
    cueAt(t, 'obj.pop', at, .6);
  });
  if (!RM) t.to(['#v0a', '#v0c'], { rotation: 8, duration: .14, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.37);
  /* "…on the family WHATSAPP group" — the family group phone buzzes in and the forwards pile up */
  const g = 3.43;
  popIn(t, 'gPh', g - .12, { from: .2, rot: -18, d: .3 });
  cueAt(t, 'obj.pop', g - .1);
  shake(t, 'gPh', g, 5, 15);
  cueAt(t, 'char.wobble', g, .7);
  pow(t, 'fx0w', g, .95, null);
  $$('#gPile .pm').forEach((m, i) => { popIn(t, m, g + .06 + i * .1, { from: .3 }); });
  cueAt(t, 'obj.tick', g + .2, .5); cueAt(t, 'obj.tick', g + .4, .5);
  if (!RM) t.to(['#m0a', '#m0b', '#m0c'], { y: '+=10', duration: .1, yoyo: true, repeat: 3 }, g);
  popOut(t, 'gPh', 4.35); popOut(t, '#gPile', 4.35); popOut(t, 'm0a', 4.4); popOut(t, 'm0b', 4.45); popOut(t, 'm0c', 4.5);
  /* "Most myths…" — the hero lands in the gym doorway */
  panelIn(t, 'p0b', 4.62, 'd');
  bob('#v0t', 3, .5, .3);
  if (RM) popIn(t, 'h0w', 4.75);
  else {
    t.fromTo('#h0w', { y: -330 }, { y: 0, duration: .3, ease: 'power2.in', immediateRender: false }, 4.75);
    t.fromTo('#h0 .hb', { scaleY: 1 }, { scaleY: .82, scaleX: 1.14, duration: .07, yoyo: true, repeat: 1, immediateRender: false }, 5.05);
  }
  cueAt(t, 'obj.land', 5.05);
  pow(t, 'fx0l', 5.05, .7, null);
  if (!RM) { t.fromTo('#dust0', { opacity: 1, scale: .6, transformOrigin: '50% 100%' }, { scale: 1.4, opacity: 0, duration: .5, immediateRender: false }, 5.05); }
  t.call(() => M.capeLoop('h0'), null, 5.2);
  look(t, 'h0', 5.4, 5, 0);
  /* "one small TRUTH" — the villain holds up a tiny glowing word ribbon */
  popIn(t, 'bandS', 6.32, { from: .1 });
  t.fromTo('#bandGlow', { opacity: 0 }, { opacity: .9, duration: .25, immediateRender: false }, 6.32);
  if (!RM) t.to('#bandGlow', { opacity: .5, duration: .2, yoyo: true, repeat: 5 }, 6.6);
  sparkle(t, 'spk0', 6.32, 240, 446, 36);
  fc(t, 'h0', 'o', 6.4);
  /* "STRETCHED far too wide" — pulled across the page (rubber-band strain rising) */
  t.to('#bandS', { scaleX: 6.2, scaleY: .8, duration: RM ? .01 : .73, ease: 'power1.in' }, 6.82);
  M.tension(t, 6.82, .73, 8.05, 1);
  if (!RM) t.to('#v0t', { rotation: 10, x: 8, transformOrigin: '50% 100%', duration: .7, ease: 'power1.in' }, 6.82);
  /* "WIDE" — the hero catches it */
  t.to('#h0 .ar', { rotation: -62, duration: .14, ease: 'back.out(2)' }, 7.48);
  fc(t, 'h0', 'grit', 7.55);
  pow(t, 'fx0g', 7.55, .28, null);
  cueAt(t, 'obj.hit', 7.55, .7);
  shake(t, 'bandW', 7.56, 3, 5);
  /* …and lets it SNAP back to its real size */
  t.to('#bandS', { scaleX: .55, scaleY: .55, duration: RM ? .01 : .16, ease: 'back.out(4)' }, 8.05);
  t.to('#h0 .ar', { rotation: 0, duration: .25 }, 8.05);
  pow(t, 'fx0s', 8.05, 0, 'pow');
  if (!RM) t.to('#v0t', { rotation: -14, x: -6, duration: .14, ease: 'power3.out' }, 8.05);
  fc(t, 'h0', 'grin', 8.1);
  t.set({}, {}, 8.43);
},
/* 1 — crunch: "Hundreds of CRUNCHES for belly fat? Crunches can train abdominal ENDURANCE. / But they don't let you
   CHOOSE where fat LEAVES. / Fat loss isn't a delivery APP. You don't get to pick the ADDRESS." */
crunch: t => {
  panelIn(t, 'p1a', 0, 'l');
  if (!RM) t.fromTo('#ban1', { scaleX: 1 }, { scaleX: 1.05, duration: .4, yoyo: true, repeat: 25, ease: 'sine.inOut', transformOrigin: '50% 50%', immediateRender: false }, 0);
  M.pivot('#cl', 0, -24);
  M.pivot('#cnt1', 0, 0);
  gsap.set('#cl', { rotation: -88 });
  t.call(() => M.zzzLoop('.z1'), null, .3);
  /* comic-speed crunches; the effort strain rides each one, the counter spins */
  let n = 0;
  for (let at = .58; at < 10.3; at += .52, n++) {
    const strain = at > .9 && at < 4.2;   /* the first crunch hops: the hook's snap-release gets a clear silence */
    if (!RM) {
      t.to('#cl', { rotation: -30, duration: .22, ease: 'power2.out' }, at);
      t.to('#cl', { rotation: -88, duration: .24, ease: 'power2.in' }, at + .24);
    }
    if (strain) M.tension(t, at, .2, at + .4, .45 + Math.min(.4, n * .06));
    else cueAt(t, 'obj.hop', at + .2, .25);
    M.swing(t, '#cnt1', at + .22, 36 * (n + 1), .15, 'power2.out');
  }
  speedOn(t, 'sp1', .6, 3.6);
  /* "ENDURANCE" — the abs glow: trained!  The belly blob does not budge */
  t.fromTo('#abs1', { opacity: 0 }, { opacity: .85, duration: .2, immediateRender: false }, 3.62);
  if (!RM) t.to('#abs1', { opacity: .4, duration: .25, yoyo: true, repeat: 7 }, 3.85);
  pow(t, 'fx1t', 3.62, 1.1, 'good');
  if (!RM) t.to('#blob1 .sign', { rotation: 10, transformOrigin: '30px -40px', duration: .2, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 3.9);
  /* "CHOOSE where fat leaves" — the body map; droplets leave from all over, not the picked spot */
  panelIn(t, 'p1b', 4.52, 'd');
  t.call(() => M.capeLoop('h1'), null, 4.6);
  look(t, 'h1', 4.9, 5, -2);
  t.to('#h1 .ar', { rotation: -110, duration: .3, ease: 'back.out(2)' }, 5.3);
  popIn(t, 'tag1', 5.46, { from: .3, rot: -6 });
  cueAt(t, 'obj.pop', 5.46, .6);
  if (!RM) t.fromTo('#map1 .belly', { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.25, duration: .2, yoyo: true, repeat: 3, immediateRender: false }, 5.46);
  $$('#map1 .drop').forEach((d, i) => {
    const at = 5.81 + (i % 5) * .1;
    if (RM) { t.to(d, { opacity: 0, duration: .3 }, at); return; }
    const sx = gsap.getProperty(d, 'x'), sy = gsap.getProperty(d, 'y');
    t.to(d, { x: sx + (sx < 0 ? -22 : 22), y: sy - 46, opacity: 0, duration: .7, ease: 'power1.in' }, at);
  });
  cueAt(t, 'obj.whoosh', 5.81, .6);
  cueAt(t, 'obj.sparkle', 6.25, .5);
  t.to('#h1 .ar', { rotation: 0, duration: .3 }, 6.6);
  fc(t, 'h1', 'o', 6.4);
  popOut(t, 'tag1', 7.3);
  /* "a delivery APP" — phone up, the pin drops on the belly: DING */
  M.pose(t, 'h1', 7.9, 'phone', .3);
  fc(t, 'h1', 'grin', 8.0);
  if (RM) t.set('#gPin', { opacity: 1 }, 8.43);
  else t.fromTo('#gPin', { opacity: 1, y: -90 }, { y: 0, duration: .3, ease: 'bounce.out', immediateRender: false }, 8.2);
  cueAt(t, 'obj.tick', 8.43);
  pow(t, 'fx1d', 8.43, .8, null);
  sparkle(t, 'spk1', 8.5, 244, 340, 30);
  /* "pick the ADDRESS" — ADDRESS NOT AVAILABLE */
  M.pose(t, 'h1', 9.1, 'rest', .3);
  fc(t, 'h1', 'smile', 9.2);
  slam(t, 'gAddr', 9.86);
  cueAt(t, 'obj.stamp', 9.86);
  shake(t, 'p1b', 9.88, 5);
  fc(t, 'h1', 'o', 9.9);
  if (!RM) t.to('#gPin', { rotation: 50, y: 14, opacity: .6, transformOrigin: '50% 100%', duration: .3, ease: 'power2.in' }, 9.95);
  t.set({}, {}, 10.74);
},
/* 2 — sweat: "More SWEAT, more fat loss? Then a Delhi SUMMER would be a fitness plan. / Sweat mainly COOLS you. A lower
   SCALE reading after a sweaty session mostly reflects lost FLUID. / It returns when you DRINK. Fat change depends on
   longer-term energy BALANCE." */
sweat: t => {
  panelIn(t, 'p2a', 0, 'l');
  M.pivot('#sc2 .needle', 0, -9);
  M.pivot('#saw2 .plank', 0, -35);
  gsap.set('#sun2 .rays', { transformOrigin: '50% 50%' });
  if (!RM) gsap.to('#sun2 .rays', { rotation: 360, duration: 14, repeat: -1, ease: 'none' });
  bob('#bar2', 2, .6);
  M.capeLoop('h2');
  look(t, 'h2', .5, -4, -2);
  fc(t, 'h2', 'o', 2.4); fc(t, 'h2', 'smile', 3.6);
  /* sweat sprays: DRIP DRIP */
  ['dr2a', 'dr2b', 'dr2c'].forEach((id, i) => {
    const at = .4 + i * .14;
    t.set('#' + id, { opacity: 1 }, at);
    if (!RM) t.fromTo('#' + id, { y: -6 }, { y: 30, duration: .7, repeat: 5, ease: 'power1.in', immediateRender: false }, at);
    cueAt(t, 'obj.tick', at, .3);
  });
  pow(t, 'fx2d', .45, 1.0, null);
  /* "more fat loss?" — the needle drops */
  M.swing(t, '#sc2 .needle', 1.2, -45, .5, 'elastic.out(1,.4)');
  cueAt(t, 'char.wobble', 1.2, .6);
  /* "a Delhi SUMMER" — the sun blazes, the thermometer bursts, the baron melts */
  popIn(t, 'tagDelhi', 2.0, { from: .3, rot: -8 });
  cueAt(t, 'obj.pop', 2.0, .5);
  popIn(t, 'tagMay', 2.15, { from: .3 });
  const g = 2.37;
  if (!RM) t.to('#sun2', { scale: 1.6, duration: .25, ease: 'back.out(3)', transformOrigin: '50% 50%' }, g - .2);
  t.to('#th2 .mercury', { scaleY: 1.18, y: -12, transformOrigin: '50% 100%', duration: .2 }, g - .1);
  t.fromTo('#heat2', { opacity: 0 }, { opacity: 1, duration: .1, repeat: 9, yoyo: true, immediateRender: false }, g);
  pow(t, 'fx2s', g, 1.1, 'pow');
  shake(t, 'p2a', g, 5);
  if (!RM) t.to('#bar2', { scaleY: .9, scaleX: 1.08, transformOrigin: '50% 100%', duration: .2, yoyo: true, repeat: 1 }, g);
  /* "…a fitness plan." */
  popIn(t, 'tagPlan', 3.34, { from: .3, rot: 6 });
  cueAt(t, 'obj.pop', 3.4, .5);
  if (!RM) t.to('#sun2', { scale: 1, duration: .5, ease: 'power2.inOut' }, 3.6);
  popOut(t, 'tagPlan', 4.5);
  /* "Sweat mainly COOLS you" */
  t.fromTo('#cool2', { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, 4.85);
  if (!RM) t.fromTo('#cool2', { scale: .85, transformOrigin: '50% 50%' }, { scale: 1.08, duration: .4, yoyo: true, repeat: 3, immediateRender: false }, 4.9);
  popIn(t, 'tagCool', 4.91, { from: .3 });
  cueAt(t, 'obj.whoosh', 4.91, .4);
  t.to('#cool2', { opacity: 0, duration: .3 }, 6.4);
  /* "A lower SCALE reading" — the needle sinks again: BOING */
  if (!RM) t.fromTo('#sc2', { scale: 1, transformOrigin: '50% 100%' }, { scale: 1.12, duration: .15, yoyo: true, repeat: 1, immediateRender: false }, 6.1);
  M.swing(t, '#sc2 .needle', 6.15, -72, .5, 'elastic.out(1,.35)');
  pow(t, 'fx2b', 6.15, .9, null);
  cueAt(t, 'char.wobble', 6.15, .7);
  popOut(t, 'tagCool', 8.6);
  /* "lost FLUID" */
  popIn(t, 'tagFluid', 9.32, { from: 2, ease: 'power4.in', d: .2 });
  cueAt(t, 'obj.stamp', 9.32, .7);
  /* the hero brings water; "DRINK" — GLUG GLUG, the needle springs back */
  look(t, 'h2', 9.8, -5, 0);
  if (!RM) t.to('#h2w', { x: -14, duration: .3, ease: 'power2.out' }, 9.9);
  cueAt(t, 'obj.hop', 9.95, .5);
  t.to('#h2 .al', { rotation: 70, duration: .3, ease: 'back.out(2)' }, 10.1);
  popIn(t, 'gBot', 10.2, { from: .3 });
  if (!RM) t.to('#gBot', { x: -84, y: -48, rotation: -120, duration: .4, ease: 'power2.inOut' }, 10.5);
  t.to('#h2 .al', { rotation: 0, duration: .3 }, 10.6);
  pow(t, 'fx2g', 10.92, 1.0, null);
  cueAt(t, 'obj.pop', 10.92, .5); cueAt(t, 'obj.pop', 11.2, .4);
  t.to('#gBot .wat', { scaleY: .15, transformOrigin: '50% 100%', duration: .7 }, 10.92);
  M.swing(t, '#sc2 .needle', 11.3, 0, .55, 'elastic.out(1.2,.3)');
  pow(t, 'fx2t', 11.3, .8, null);
  cueAt(t, 'obj.release', 11.3, .8);
  popOut(t, 'gBot', 11.8);
  fc(t, 'h2', 'grin', 11.3);
  /* "Fat change depends on LONGER-TERM energy BALANCE" — the see-saw tilts slowly, then levels */
  panelIn(t, 'p2b', 11.49, 'u');
  popIn(t, 'tagLong', 12.65, { from: .3, rot: -6 });
  cueAt(t, 'obj.pop', 12.65, .5);
  if (!RM) {
    t.to('#saw2 .plank', { rotation: -9, duration: .6, ease: 'sine.inOut' }, 11.9);
    t.to('#saw2 .plank', { rotation: 7, duration: .6, ease: 'sine.inOut' }, 12.5);
    t.to('#saw2 .plank', { rotation: -3, duration: .5, ease: 'sine.inOut' }, 13.1);
  }
  cueAt(t, 'obj.flip', 11.9, .4); cueAt(t, 'obj.flip', 12.5, .4);
  M.swing(t, '#saw2 .plank', 13.6, 0, .25, 'back.out(2)');
  cueAt(t, 'obj.tick', 13.72);
  sparkle(t, 'spk2', 13.72, 180, 440, 50);
  t.set({}, {}, 14.72);
},
/* 3 — rogues: four panels, one per line, four SNAPs */
rogues: t => {
  M.capeLoop('h3');
  const pt = (at, l, r, x, y) => { t.to('#h3 .al', { rotation: l, duration: .3, ease: 'back.out(2)' }, at); t.to('#h3 .ar', { rotation: r, duration: .3, ease: 'back.out(2)' }, at); look(t, 'h3', at, x, y); };
  /* panel 1 — the Toner: "Light weights TONE?" — the band stretches; "TONED" — SNAP */
  panelIn(t, 'q1', 0, 'l');
  bob('#v3a', 2, .5);
  pt(.2, 120, 0, -5, -4);
  t.to('#band3', { scaleX: 3.4, duration: RM ? .01 : .58, ease: 'power1.in', transformOrigin: '50% 50%' }, .12);
  M.tension(t, .12, .58, 1.23, .7);
  t.to('#band3', { scaleX: .7, duration: RM ? .01 : .16, ease: 'back.out(4)' }, 1.23);
  pow(t, 'fx3a', 1.23, 1.0, 'pow');
  t.to('#band3', { opacity: 0, y: 20, duration: .3 }, 2.1);
  shake(t, 'q1', 1.25, 4);
  popIn(t, 't3a', 2.41, { from: .3 }); cueAt(t, 'obj.pop', 2.41, .5);
  popIn(t, 't3b', 2.96, { from: .3 }); cueAt(t, 'obj.pop', 2.96, .5);
  pt(3.3, 0, 0, 0, 0);
  /* panel 2 — the Transmuter: "Muscle TURNS into fat?" — he pours… nothing transfers; "TISSUES" — SNAP + stamp */
  panelIn(t, 'q2', 4.38, 'r');
  bob('#v3b', 2, .55, .2);
  pt(4.6, 0, -120, 5, -4);
  if (!RM) t.to('#fl3a', { rotation: 72, x: 30, y: 16, transformOrigin: '80% 100%', duration: .4, ease: 'power2.inOut' }, 4.76);
  cueAt(t, 'obj.whoosh', 4.76, .4);
  popIn(t, 'bb3d', 5.3, { from: .2 }); cueAt(t, 'obj.pop', 5.3, .4);
  slam(t, 'st3', 6.47);
  cueAt(t, 'obj.stamp', 6.47);
  pow(t, 'fx3b', 6.47, 1.0, 'pow');
  shake(t, 'q2', 6.49, 4);
  if (!RM) t.to('#fl3a', { rotation: 0, x: 0, y: 0, duration: .35, ease: 'back.out(2)' }, 6.8);
  popOut(t, 'bb3d', 6.9);
  /* "One did not TRANSFORM into the other" — the villain is stumped */
  popIn(t, 'bb3q', 7.74, { from: .2 }); cueAt(t, 'obj.pop', 7.74, .4);
  if (!RM) t.to('#v3b', { rotation: -8, transformOrigin: '50% 100%', duration: .18, yoyo: true, repeat: 3 }, 7.74);
  pt(8.4, 0, 0, 0, 0);
  /* panel 3 — Bulk Panic: "BULKY?" — the crystal ball shows a giant; "not ACCIDENTAL CONTACT with a dumbbell" */
  panelIn(t, 'q3', 9.38, 'l');
  bob('#v3c', 2, .5);
  pt(9.6, -100, 0, -5, 4);
  if (!RM) t.fromTo('#cb3 .vision', { scale: .6, transformOrigin: '50% 100%' }, { scale: 1.25, duration: .3, ease: 'back.out(3)', immediateRender: false }, 10.32);
  if (!RM) t.to('#cb3 .vision', { scale: 1.12, duration: .2, yoyo: true, repeat: 3 }, 10.65);
  cueAt(t, 'sting.reveal', 10.32, .6);
  popIn(t, 't3c', 11.70, { from: .3 }); popIn(t, 't3d', 11.9, { from: .3 }); cueAt(t, 'obj.pop', 11.7, .5);
  t.set('#crk3', { opacity: 1 }, 12.71);
  t.to('#cb3 .vision', { opacity: 0, duration: .2 }, 12.71);
  pow(t, 'fx3c', 12.71, .7, 'pow');
  shake(t, 'cb3', 12.72, 4);
  /* the gag: she taps the dumbbell… nothing happens (…), and she keeps training */
  const g = 13.59;
  if (!RM) t.to('#lf3 .ldb', { rotation: -16, transformOrigin: '50% 50%', duration: .1, yoyo: true, repeat: 1 }, g - .1);
  pow(t, 'fx3t', g, .7, 'tick');
  popIn(t, 'bb3e', g + .1, { from: .2 });
  cueAt(t, 'char.sleep', g + .25, .4);
  popOut(t, 'bb3e', 14.5);
  if (!RM) t.to('#lf3 .ldb', { y: 14, duration: .3, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 14.5);
  popOut(t, 't3c', 14.6); popOut(t, 't3d', 14.6);
  popIn(t, 't3e', 14.8, { from: .3 }); popIn(t, 't3f', 14.95, { from: .3 }); cueAt(t, 'obj.pop', 14.8, .4);
  /* panel 4 — the Stunter: blocks the teens; the coach arrives; the gate opens on "SUPERVISED" */
  panelIn(t, 'q4', 15.47, 'r');
  pt(15.7, 0, 100, 5, 4);
  popIn(t, 'bb3n', 15.91, { from: .2 }); cueAt(t, 'char.no', 15.91, .6);
  if (!RM) t.to('#v3d', { rotation: 6, transformOrigin: '50% 100%', duration: .15, yoyo: true, repeat: 5 }, 15.91);
  popOut(t, 'bb3n', 16.9);
  if (RM) t.set('#co4', { opacity: 1 }, 17.19);
  else t.fromTo('#co4', { opacity: 1, x: -60 }, { x: 104, duration: .5, ease: 'power2.out', immediateRender: false }, 16.9);
  cueAt(t, 'obj.hop', 17.4, .5);
  popIn(t, 't3g', 17.63, { from: .3 }); cueAt(t, 'obj.pop', 17.63, .5);
  popIn(t, 't3h', 18.31, { from: .3 });
  M.pivot('#gt4 .gl', -60, -50); M.pivot('#gt4 .gr', 60, -50);
  t.to('#gt4 .gl', { scaleX: .12, duration: RM ? .01 : .4, ease: 'power2.out' }, 18.31); t.to('#gt4 .gr', { scaleX: .12, duration: RM ? .01 : .4, ease: 'power2.out' }, 18.31);
  cueAt(t, 'obj.flip', 18.31);
  if (!RM) t.to('#v3d', { x: 80, y: -120, rotation: 200, duration: .5, ease: 'power2.in' }, 18.33);
  t.to('#v3d', { opacity: 0, duration: .1 }, 18.8);
  pow(t, 'fx3d', 18.35, 1.0, 'pow');
  /* "resistance TRAINING" — the teens step through and lift light, coached */
  ['tn1', 'tn2'].forEach((id, i) => {
    if (!RM) t.to('#' + id, { x: 44, duration: .45, ease: 'power1.inOut' }, 19.2 + i * .1);
    if (!RM) t.fromTo('#' + id, { y: 0 }, { y: -12, duration: .11, yoyo: true, repeat: 3, immediateRender: false }, 19.2 + i * .1);
    if (!RM) t.to('#' + id + ' .ldb', { y: 12, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 19.8 + i * .12);
  });
  cueAt(t, 'obj.hop', 19.3, .5); cueAt(t, 'obj.hop', 19.5, .5);
  /* "YOUNG people" */
  sparkle(t, 'spk3', 20.66, 256, 440, 40);
  cueAt(t, 'success', 20.66, .6);
  M.heroJump(t, 'h3w', 20.7, 10);
  t.set({}, {}, 21.74);
},
/* 4 — pain: "The loudest myth: no pain, no GAIN. Usually printed on a VEST two sizes too SMALL. /
   Hard effort can BURN, and unfamiliar training can cause SORENESS later. /
   But SHARP or worsening pain is not a growth TARGET. Muscle DAMAGE is not required to build muscle." */
pain: t => {
  panelIn(t, 'p4a', 0, 'd');
  /* the shout */
  t.set('#mo4', { opacity: 1 }, 1.12);
  if (!RM) t.fromTo('#sg4', { scale: 1 }, { scale: 1.05, duration: .12, yoyo: true, repeat: 5, transformOrigin: '50% 100%', immediateRender: false }, 1.12);
  pow(t, 'w4a', 1.3, 0, null);
  cueAt(t, 'obj.impact', 1.3, .6);
  pow(t, 'w4b', 1.97, 0, 'pow');
  cueAt(t, 'sting.reveal', 1.97, .7);
  speedOn(t, 'sp4', 1.97, 1.6);
  shake(t, 'p4a', 1.99, 7, 7);
  t.set('#mo4', { opacity: 0 }, 2.6);
  /* the vest: he puffs up (strain), the button PINGS off on "VEST", the seam RIPS on "SMALL" */
  if (!RM) t.to('#sg4', { scaleX: 1.08, scaleY: 1.03, transformOrigin: '50% 100%', duration: 1.0, ease: 'power1.in' }, 2.7);
  M.tension(t, 2.7, 1.0, 4.88, .85);
  const g = 3.73;
  t.set('#btn4', { opacity: 1 }, g);
  if (RM) t.to('#btn4', { opacity: 0, duration: .3 }, g + .4);
  else t.fromTo('#btn4', { x: 0, y: -20, rotation: 0 }, { x: 140, y: -250, rotation: 900, duration: .55, ease: 'power2.out', immediateRender: false }, g);
  t.set('#btn4', { opacity: 0 }, g + .56);
  t.set('#sg4 .btn', { opacity: 0 }, g);
  pow(t, 'fx4p', g, .9, 'tick');
  cueAt(t, 'obj.pop', g, .8);
  t.set('#rip4', { opacity: 1 }, 4.88);
  pow(t, 'fx4r', 4.88, .7, null);
  shake(t, 'sg4', 4.9, 4);
  if (!RM) t.to('#sg4', { scaleX: 1, scaleY: 1, duration: .3, ease: 'back.out(2)' }, 4.95);
  t.to(['#w4a', '#w4b'], { opacity: 0, duration: .25 }, 5.3);
  /* the hero: "Hard effort can BURN" — a hard curl, the burn glows, tick */
  panelIn(t, 'p4b', 5.6, 'd');
  t.call(() => M.capeLoop('h4'), null, 5.7);
  /* the curl starts on "effort", >= 1.1 s after the vest's release, so the strain is heard dropping to 0 in between */
  fc(t, 'h4', 'grit', 5.66);
  curl(t, 'h4', 6.1, 1.2);
  t.fromTo('#burn4', { opacity: 0 }, { opacity: .7, duration: .3, immediateRender: false }, 6.4);
  if (!RM) t.to('#burn4', { opacity: .35, scale: 1.15, transformOrigin: '50% 50%', duration: .25, yoyo: true, repeat: 3 }, 6.7);
  pow(t, 'fx4b', 6.56, 1.0, null);
  cueAt(t, 'obj.sparkle', 6.56, .4);
  t.to('#burn4', { opacity: 0, duration: .3 }, 7.8);
  fc(t, 'h4', 'smile', 7.2);
  popIn(t, 'tk4a', 7.3, { from: .2, ease: 'back.out(3)' }); cueAt(t, 'obj.tick', 7.3, .6);
  /* "SORENESS later" — the next-day calendar, tick */
  popIn(t, 'cal4', 8.67, { from: .3, rot: -10 }); cueAt(t, 'obj.pop', 8.67, .6);
  popIn(t, 'tk4b', 9.13, { from: .2, ease: 'back.out(3)' }); cueAt(t, 'obj.tick', 9.13, .6);
  /* "But SHARP or worsening pain is not a growth TARGET" */
  fc(t, 'h4', 'frown', 10.0);
  popIn(t, 'bolt4', 10.13, { from: .2, rot: -20, ease: 'back.out(3)' });
  cueAt(t, 'obj.impact', 10.13, .7);
  shake(t, 'bolt4', 10.4, 4, 9);
  popIn(t, 't4s', 10.67, { from: .3 }); cueAt(t, 'obj.pop', 10.67, .5);
  slam(t, 'st4', 12.04);
  cueAt(t, 'obj.stamp', 12.04);
  shake(t, 'p4b', 12.06, 5);
  fc(t, 'h4', 'grin', 12.2);
  /* "Muscle DAMAGE is not REQUIRED" — crossed out */
  popIn(t, 'dmg4', 13.10, { from: .3, rot: 6 }); cueAt(t, 'obj.pop', 13.1, .6);
  drawX(t, 'x4', 13.82);
  cueAt(t, 'obj.stamp', 13.82, .6);
  t.to('#h4 .ar', { rotation: -140, duration: .35, ease: 'back.out(2)' }, 14.4);
  t.set({}, {}, 15.61);
},
/* 5 — TAP: which one doesn't belong? (prompt spoken by the player) */
'tap-pain': t => {
  M.capeLoop('h5');
  popIn(t, 'bb5', .3, { from: .2 });
  cueAt(t, 'obj.pop', .3, .5);
  look(t, 'h5', .3, 4, -4);
  if (!RM) {
    gsap.to('#glow5', { opacity: .35, scale: 1.2, transformOrigin: '50% 50%', duration: .5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.to('#bolt5', { x: 2, duration: .06, yoyo: true, repeat: -1, ease: 'none' });
    t.fromTo('#p5', { scale: .94, rotation: -2 }, { scale: 1, rotation: 0, duration: .5, ease: 'back.out(2.5)' }, 0);
  }
  ['a5', 'b5', 'c5'].forEach((id, i) => panelIn(t, id, .2 + i * .18, 'r'));
  /* the answer cards light up as the question is asked ("…WHICH one doesn't belong?", 2.57 s into the prompt the
     player says at .3 s), so an early tap can't cut the prompt's last caption card */
  t.call(cardsReady, [false], .01);
  t.call(cardsReady, [true], .3 + wordT('tap-prompt', 'Which', 2.57) + .02);
},
/* 6 — DRAG: "Each observation behind a myth is REAL. The CONCLUSION attached to it is the PROBLEM. So LOAD the myth detector." */
'drag-detector': t => {
  const o = .3, w = (wd, fb) => o + wordT('drag-prompt', wd, fb);
  M.capeLoop('h6');
  M.pivot('#gnt .needle', 60, -4);
  /* the detector is on stage from the start — small, tilted, lower right, under its own drop ring — so the drop
     zone has art under it and the drag arms at 0.8 s like the pilot; the camera push-in comes on "LOAD" */
  gsap.set('#gntCam', { svgOrigin: '0 0', ...GNT0 });
  gsap.set('#gnt', { transformOrigin: '50% 50%' });
  popIn(t, 'gnt', .2, { from: .3, rot: -20 }); cueAt(t, 'obj.pop', .2, .5);
  t.to('#ring', { opacity: 1, duration: .3 }, .55);
  t.call(ctx.armDrag, null, .8);
  t.call(gntIdle, null, .8);
  /* the prompt's own choreography lives on a child timeline: a drop before "LOAD" cuts it and pushes in at once */
  const pt = promptTl = gsap.timeline();
  pushed = false;
  t.add(pt, 0);
  look(pt, 'h6', .2, 4, -5);
  popIn(pt, 'tb6', .3, { from: .3 }); cueAt(pt, 'obj.pop', .3, .5);
  popIn(pt, 'tbIn', w('observation', .4) - .05, { from: .5 });
  popIn(pt, 'tk6', w('real', 1.65), { from: .2, ease: 'back.out(3)' }); cueAt(pt, 'obj.tick', w('real', 1.65), .7);
  const wc = w('conclusion', 2.05), wp = w('problem', 3.87);
  popIn(pt, 'band6', wc + .1, { from: .3 }); cueAt(pt, 'obj.pop', wc + .1, .5);
  pt.to('#band6', { scaleX: 2.1, duration: RM ? .01 : (wp - wc - .6), ease: 'power1.in', transformOrigin: '20% 50%' }, wc + .5);
  M.tension(pt, wc + .5, wp - wc - .6, wp, .8);
  pt.to('#band6', { scaleX: .6, rotation: 30, y: 30, opacity: 0, duration: RM ? .01 : .3, ease: 'power2.in' }, wp);
  pow(pt, 'fx6s', wp, .8, 'pow');
  /* "So LOAD the myth detector" — the camera pushes in on the gauntlet */
  const wl = w('load', 4.82);
  popOut(pt, 'tb6', wl - .2); popOut(pt, 'tbIn', wl - .2); popOut(pt, 'tk6', wl - .2);
  pt.call(() => { pushed = true; }, null, wl - .25);
  pushIn(pt, wl);
},
/* 7 — quiz intro: "Two questions. Please don't FORWARD the answers to the FAMILY group." */
quiz: t => {
  M.capeLoop('h7');
  for (let i = 0; i < 4; i++) bob('#hk' + i, 4, .3 + i * .04, i * .1);
  pow(t, 'fx7', .25, 1.4, null);
  cueAt(t, 'sting.reveal', .25, .8);
  look(t, 'h7', .3, -4, -2);
  const sf = .25 + wordT('quiz-intro', 'forward', 1.69), g = gagT('family', 3.0);
  popIn(t, 'gPh7', sf - .3, { from: .3, rot: -20 });
  cueAt(t, 'char.wobble', sf - .3, .5);
  t.fromTo('#arr7', { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, sf);
  cueAt(t, 'obj.whoosh', sf, .5);
  popIn(t, 'gFam', g - .3, { from: .3 });
  slam(t, 'st7', g);
  cueAt(t, 'obj.stamp', g);
  t.call(ctx.mark, ['family'], g);
  fc(t, 'h7', 'grin', g);
  shake(t, 'gPh7', g, 4);
  t.to(['#gFam', '#st7', '#arr7', '#gPh7'], { opacity: 0, duration: .3 }, g + 1.0);
}
};

/* the end page (its timeline is the beat's own) */
BEATS.end = t => {
  M.capeLoop('h8');
  pow(t, 'end8', .2, 0, null);
  cueAt(t, 'fanfare', .2);
  t.to('#h8 .al', { rotation: 140, duration: .4, ease: 'back.out(2)' }, .4);
  t.to('#h8 .ar', { rotation: -140, duration: .4, ease: 'back.out(2)' }, .4);
  if (!RM) t.fromTo('#pile8', { y: -40 }, { y: 0, duration: .5, ease: 'bounce.out', immediateRender: false }, .3);
  cueAt(t, 'obj.land', .7, .7);
  sparkle(t, 'spk8', 1.0, 88, 140, 50);
  t.call(() => { M.cheerLoop(['h8']); if (!RM) gsap.to('#pile8', { rotation: 2, transformOrigin: '50% 100%', duration: .3, yoyo: true, repeat: -1, ease: 'sine.inOut' }); }, null, 1.4);
};

/* reactions on the drag beat: a new drop cuts the previous drop's gag (the player cuts its line too) */
let dragTl = null;
function dragGag() {
  if (dragTl) dragTl.kill();
  gsap.set(['#gClaim', '#gWater', '#gLog', '#gStr', '#bb6a', '#st6', '#fx6w'], { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 });
  return (dragTl = gsap.timeline());
}
let quizLeft = 0;
function cardsReady(on) {
  if (ctx.state.tap && ctx.state.tap.done) return;
  $$('.card[data-k]').forEach(c => { if (c.classList.contains('wrong')) return; c.disabled = !on; c.style.opacity = on ? '' : '.55'; });
}

/* the drag beat's camera: the detector waits small (idle bob + blinking lamp) until "LOAD" — or until the user
   reaches for it first (hover / select / a drop), which cuts the prompt's choreography and pushes in at once */
let promptTl = null, pushed = true, idleTw = [];
function gntIdle() {
  if (RM || pushed || !$('#gnt')) return;
  idleTw = [gsap.to('#gnt', { y: -5, duration: .6, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
    gsap.to('#gnt .lamp', { fill: YEL, duration: .4, yoyo: true, repeat: -1, ease: 'steps(1)' })];
}
function pushIn(tl, at) {
  tl.call(() => { idleTw.forEach(x => x.kill()); idleTw = []; if ($('#gnt .lamp')) gsap.set('#gnt .lamp', { fill: GREY }); }, null, Math.max(0, at - .1));
  tl.to('#h6 .ar', { rotation: -62, duration: .3, ease: 'back.out(2)' }, Math.max(0, at - .1));
  look(tl, 'h6', at, 5, 2);
  const R = { x: RING1[0], y: RING1[1], width: RING1[2], height: RING1[3] };
  if (RM) { tl.set('#gntCam', { scale: 1, x: 0, y: 0, rotation: 0 }, at); tl.set('#gnt', { y: 0 }, at); tl.set('#ring', { attr: R }, at); }
  else {
    tl.to('#gntCam', { scale: 1, x: 0, y: 0, rotation: 0, duration: .5, ease: 'back.out(1.7)' }, at);
    tl.to('#gnt', { y: 0, duration: .2 }, at);
    tl.to('#ring', { attr: R, duration: .5, ease: 'back.out(1.7)' }, at);
  }
  speedOn(tl, 'sp6', at, .8);
  cueAt(tl, 'obj.whoosh', at);
  cueAt(tl, 'obj.land', at + .35, .6);
}
function earlyPush() {
  if (pushed || !$('#gntCam')) return;
  pushed = true;
  if (promptTl) promptTl.kill();
  promptTl = null;
  M.resetStrain();
  const t = gsap.timeline();
  ['tb6', 'tbIn', 'tk6'].forEach(id => popOut(t, id, 0, { d: .2 }));
  t.to(['#band6', '#fx6s'], { opacity: 0, duration: .15 }, 0);
  pushIn(t, .05);
}

/* ============================================================ hooks for the engine */
return {
  /* voice sync: scene time of each named moment (= its word's voice time; the lesson maps them to words) */
  moments: {
    hook: { forward: 2.37, whatsapp: 3.43, most: 4.75, truth: 6.32, stretch: 6.82, catch: 7.55 },
    crunch: { crunches: .58, endurance: 3.62, choose: 5.46, leaves: 6.25, app: 8.43, address: 9.86 },
    sweat: { sweat: .40, summer: 2.37, cools: 4.91, scale: 6.15, fluid: 9.32, drink: 10.92, balance: 13.72 },
    rogues: { tone: 1.23, p2: 4.38, tissues: 6.47, p3: 9.38, bulky: 10.32, sustained: 11.70, contact: 13.59, p4: 15.47, supervised: 18.31, young: 20.66 },
    pain: { shout: 1.97, vest: 3.73, burn: 6.56, soreness: 8.67, sharp: 10.13, target: 12.04, damage: 13.10 }
  },
  rests: {},
  ends: { hook: 8.43, crunch: 10.74, sweat: 14.72, rogues: 21.74, pain: 15.61 },
  target: 'the myth detector',
  reactFinish: true,
  tokenIcon: tok => ({ cls: 'i-' + tok.id, html: ICONS[tok.id] || '' }),
  beats: BEATS,
  reset: n => { M.resetStrain(); dragTl = null; quizLeft = 0; promptTl = null; pushed = true; idleTw = []; mount(SCENES[String(n)]()); cue('ambient.day'); },
  tick() { ctx.hold('strain', M.strainLevel()); },
  /* boot: the comic cover */
  boot() {
    mount(SCENES.cover());
    M.capeLoop('hC');
    gsap.set('#hC .ar', { rotation: -150 });
    if (!RM) {
      gsap.fromTo('#pC', { scale: .92, rotation: -3 }, { scale: 1, rotation: 0, duration: .7, ease: 'back.out(2)' });
      gsap.fromTo('#cvT', { scale: .2, rotation: -20 }, { scale: 1, rotation: 0, duration: .6, delay: .3, ease: 'back.out(3)' });
      gsap.to('#hC', { y: -8, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  },
  tap: {
    pre() {
      ['#gRep', '#x5', '#gScore', '#x5s', '#bb5g', '#fx5o'].forEach(s => gsap.set(s, { opacity: 0, scale: 1, rotation: 0, x: 0, y: 0 }));
      gsap.set('#gRep', { scale: 1 });
      $$('#x5 path, #x5s path').forEach(p => gsap.set(p, { strokeDashoffset: 1 }));
      gsap.set(['#a5', '#b5', '#c5'], { scale: 1, rotation: 0 });
    },
    wrong(k, react) {
      popOut(react, 'bb5', 0);
      if (k === 'a') {
        /* "That burn is just hard effort. Your muscles are COMPLAINING, not filing a POLICE report." */
        const g = gagT('police', 4.09), sC = wordT('tap-a', 'complaining', 2.58), sR = wordT('tap-a', 'report', 4.37);
        if (!RM) react.fromTo('#a5', { scale: 1 }, { scale: 1.05, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, .05);
        fc(react, 'h5', 'smile', .2);
        look(react, 'h5', .2, 6, -5);
        popIn(react, 'bb5g', sC, { from: .2 });
        cueAt(react, 'char.wobble', sC, .5);
        if (!RM) react.to('#bb5g', { rotation: 6, duration: .1, yoyo: true, repeat: 5 }, sC + .2);
        popOut(react, 'bb5g', g - .3);
        popIn(react, 'gRep', g - .12, { from: .3, rot: -12, d: .3 });
        cueAt(react, 'obj.pop', g, .7);
        if (!RM) {
          react.fromTo('#gRep .sirR', { opacity: 1 }, { opacity: .15, duration: .12, yoyo: true, repeat: 7, immediateRender: false }, g);
          react.fromTo('#gRep .sirB', { opacity: .15 }, { opacity: 1, duration: .12, yoyo: true, repeat: 7, immediateRender: false }, g);
        }
        react.call(ctx.mark, ['police'], g);
        fc(react, 'h5', 'o', g);
        drawX(react, 'x5', sR + .1);
        cueAt(react, 'obj.stamp', sR + .1, .6);
        fc(react, 'h5', 'grin', sR + .3);
        react.to(['#gRep', '#x5'], { opacity: 0, duration: .3 }, sR + 1.0);
        popIn(react, 'bb5', sR + 1.2, { from: .2 });
      } else {
        /* "Unfamiliar training can cause SORENESS later. Still not a SCOREBOARD, but it's not the odd one out." */
        const sS = wordT('tap-c', 'soreness', 1.52), sB = wordT('tap-c', 'scoreboard', 3.03), sO = wordT('tap-c', 'odd', 4.82);
        if (!RM) react.fromTo('#c5', { scale: 1 }, { scale: 1.05, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, .05);
        if (!RM) react.to('#lfC', { rotation: -8, transformOrigin: '50% 100%', duration: .15, yoyo: true, repeat: 3 }, sS);
        pow(react, 'fx5o', sS, .9, null);
        cueAt(react, 'char.wobble', sS, .5);
        popIn(react, 'gScore', sB - .1, { from: .3 });
        cueAt(react, 'obj.pop', sB, .5);
        drawX(react, 'x5s', sB + .5);
        cueAt(react, 'obj.stamp', sB + .5, .5);
        react.to(['#gScore', '#x5s'], { opacity: 0, duration: .3 }, sO);
        look(react, 'h5', sO, 3, -4);
        popIn(react, 'bb5', sO + .3, { from: .2 });
      }
    },
    right(k, react) {
      /* "Right. SHARP or worsening pain is not a growth TARGET." — POW around panel B */
      popOut(react, 'bb5', 0);
      const sT = wordT('tap-b', 'target', 2.74);
      react.fromTo('#pow5', { opacity: 0 }, { opacity: 1, duration: .08, repeat: 5, yoyo: true, immediateRender: false }, .1);
      react.set('#pow5', { opacity: 1 }, .6);
      pow(react, 'fx5p', .15, 1.5, 'pow');
      fc(react, 'h5', 'grit', .2);
      look(react, 'h5', .2, 6, 0);
      slam(react, 'st5', sT);
      cueAt(react, 'obj.stamp', sT);
      shake(react, 'b5', sT + .02, 4);
      fc(react, 'h5', 'grin', sT + .2);
    }
  },
  drag: {
    hover(on) {
      if (on) earlyPush();
      gsap.to('#ring', { fillOpacity: on ? .18 : 0, stroke: on ? '#fff' : YEL, duration: .2 });
      if (!RM) gsap.to('#gnt', { scale: on ? 1.05 : 1, duration: .3, ease: 'back.out(3)' });
    },
    select() { earlyPush(); gsap.to('#ring', { stroke: '#fff', duration: .2 }); },
    clear() { if ($('#ring')) gsap.set('#ring', { stroke: YEL }); },
    arm() { if (!RM) gsap.to('#ring', { strokeDashoffset: -48, duration: 1.2, ease: 'none', repeat: -1 }); },
    reject(tok, k) {
      earlyPush();
      if (k !== 'stranger') return;
      const G2 = dragGag();
      /* "A confident stranger said ALWAYS? BOUNCED. That's weak evidence. Confidence is not a CITATION." */
      const sB = wordT('drag-stranger', 'Bounced', 2.03), g = gagT('citation', 5.10);
      if (ctx.state.drag.skipping) return;
      popIn(G2, 'gStr', .05, { from: .3, y: 20 }); cueAt(G2, 'obj.pop', .05, .5);
      popIn(G2, 'bb6a', wordT('drag-stranger', 'always', 1.56) - .1, { from: .2 });
      cueAt(G2, 'char.no', wordT('drag-stranger', 'always', 1.56), .5);
      /* the hero's cape swats the "ALWAYS!" back */
      if (!RM) {
        G2.to('#h6 .cape', { rotation: 28, duration: .12, ease: 'power3.out' }, sB - .1);
        G2.to('#h6 .cape', { rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }, sB + .05);
        G2.to('#bb6a', { x: 46, y: -14, rotation: 14, duration: .25, ease: 'power2.out' }, sB);
        G2.to('#bb6a', { x: 0, y: 0, rotation: 0, duration: .5, ease: 'elastic.out(1,.5)' }, sB + .3);
      }
      pow(G2, 'fx6w', sB, .8, null);
      cueAt(G2, 'obj.whoosh', sB, .7);
      slam(G2, 'st6', g);
      cueAt(G2, 'obj.stamp', g);
      G2.call(ctx.mark, ['citation'], g);
      shake(G2, 'gStr', g + .02, 4);
      G2.to(['#gStr', '#bb6a', '#st6'], { opacity: 0, duration: .3 }, g + .9);
    },
    accept(k, idx) {
      earlyPush();
      const t = gsap.timeline();
      const s = '#gnt .s' + idx;
      cueAt(t, 'drag.drop.ok', 0);
      if (!RM) { t.to('#gnt', { scale: .95, duration: .07 }, 0); t.to('#gnt', { scale: 1, duration: .45, ease: 'elastic.out(1,.4)' }, .07); }
      t.set(s + ' .lit', { opacity: 1 }, .08);
      t.set(s + ' .q', { opacity: 0 }, .08);
      if (!RM) t.fromTo(s + ' .lit', { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, .08);
      cueAt(t, 'obj.hit', .08, .7);
      pow(t, 'fx6c', .1, .6, null);
      M.swing(t, '#gnt .needle', .2, 32 * (idx + 1), .4, 'back.out(2.5)');
      cueAt(t, 'obj.tick', .3, .5);
      /* the third good question completes the detector: success on the drop itself (the outro only starts after the
         token's line, seconds later) */
      if (ctx.state.drag.delivered.length >= 3) cueAt(t, 'success', .45, .7);
      if (ctx.state.drag.skipping) return;
      const G2 = dragGag();
      if (k === 'claim') {
        /* "What exactly is being claimed? PIN it down." */
        const p = wordT('drag-claim', 'Pin', 1.73);
        popIn(G2, 'gClaim', .5, { from: .3 });
        if (!RM) G2.fromTo('#gClaim .cpin', { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .2, ease: 'power3.in', immediateRender: false }, p - .2);
        cueAt(G2, 'obj.stamp', p, .5);
        G2.to('#gClaim', { opacity: 0, duration: .3 }, p + 1.2);
      } else if (k === 'explain') {
        /* "…Like lost WATER on the scale." */
        const wv = wordT('drag-explain', 'water', 2.51);
        popIn(G2, 'gWater', wv - .2, { from: .3 });
        if (!RM) G2.fromTo('#gWater .wd', { y: -10, opacity: 1 }, { y: 30, opacity: 0, duration: .6, repeat: 1, immediateRender: false }, wv);
        cueAt(G2, 'obj.tick', wv, .4);
        G2.to('#gWater', { opacity: 0, duration: .3 }, wv + 1.3);
      } else if (k === 'evidence') {
        /* "…Like LOGGED weight improving over time." */
        const wv = wordT('drag-evidence', 'logged', 2.51);
        popIn(G2, 'gLog', wv - .2, { from: .3 });
        M.drawTick(G2, '#gLog .tk', wv + .5, .25);
        cueAt(G2, 'obj.tick', wv + .5, .6);
        G2.to('#gLog', { opacity: 0, duration: .3 }, wv + 1.8);
      }
    },
    finish() { gsap.to('#ring', { opacity: 0, duration: .4, delay: .4 }); },
    /* "Detector loaded. Your EYEBROWS may RISE. That is a FEATURE." (said on the plate from 0.05 s) */
    outro(out) {
      const o = .05, g = o + gagT('feature', 3.18), sE = o + wordT('drag-done', 'eyebrows', 1.55), sR = o + wordT('drag-done', 'rise', 2.25);
      M.powerUp(out, 'gnt', .15, 1.0);
      pow(out, 'fx6z', .2, 1.0, null);
      cueAt(out, 'obj.impact', .2, .5);
      M.swing(out, '#gnt .needle', .6, 150, .5, 'back.out(2)');
      cueAt(out, 'obj.sparkle', .65, .6);
      look(out, 'h6', sE - .2, 6, -6);
      fc(out, 'h6', 'smile', sE);
      M.browUp(out, 'h6', sR, 9);
      cueAt(out, 'obj.hop', sR, .4);
      /* the gag: the brow pings — FEATURE! */
      sparkle(out, 'spk6', g, 104, 166, 26);
      pow(out, 'fx6f', g, 0, null);
      cueAt(out, 'obj.tick', g, .8);
      out.call(ctx.mark, ['feature'], g);
      fc(out, 'h6', 'grin', g);
    }
  },
  quiz: {
    render() { if ($('#h7')) { face('h7', 'o'); gsap.set(['#fx7y', '#fx7n', '#fx7'], { opacity: 0 }); } },
    answer(i, j, ok) {
      const t = gsap.timeline();
      face('h7', ok ? 'grin' : 'frown');
      pow(t, ok ? 'fx7y' : 'fx7n', 0, 1.6, null);
      if (!ok) {
        shake(t, 'h7', 0, 5);
        for (let k = 0; k < 4; k++) if ($('#hk' + k) && +gsap.getProperty('#hk' + k, 'opacity') > .5) M.heroJump(t, 'hk' + k, .1 + k * .08, 14);
        cueAt(t, 'char.hum', .2, .5);
        return;
      }
      if (!RM) t.fromTo('#h7', { y: 0 }, { y: -14, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
      /* "Correct. Another myth has LEFT the chat." — a heckler poofs out of the gutter */
      const g = gagT('left', 1.57), k = Math.min(3, quizLeft++), h = '#hk' + [3, 0, 2, 1][k];
      const hx = [326, 36, 278, 84][k];
      $('#gLeftW').setAttribute('transform', `translate(${Math.max(8, Math.min(224, hx - 64))} 160)`);
      gsap.set('#gLeft', { opacity: 0 });
      t.to(h, { opacity: 0, duration: .12 }, g - .05);
      poof(t, 'poof7', hx, 205, g - .05, 28);
      cueAt(t, 'obj.whoosh', g, .6);
      popIn(t, 'gLeft', g, { from: .3 });
      t.call(ctx.mark, ['left'], g);
      popOut(t, 'gLeft', g + 1.6);
    }
  }
};
  }
});
})();
