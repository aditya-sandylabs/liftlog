/* LiftLog live reels — ARCADE SCENE KIT (reusable parts; lesson-independent). Catalogue: ../KIT.md
   16-bit sprites on a 96 x 118 grid, puppets drawn every tick with pixel-snapped transforms, stepped easing,
   HUD boxes with notched corners, 3x5 pixel font. The lesson plays as a level.

     const K = ReelKit.arcade, P = K.parts, S = K.sprites;   // pure markup: P.spr(rows, pal, x, y), P.ptext, P.pbox …
     world.innerHTML = …P.hero() … P.crew(0) …;             // compose the level
     const M = K.use(ctx); M.init();                        // after the markup: puppets for hero / bubble / tag / crew
     M.pup('#myProp', { ox, oy, x, y, s })                  // any prop becomes a pixel-snapped puppet
     tick: () => M.tick()                                    // draws hero, crew and every puppet each frame

   The hero rig: H = { cx, gy, s, jy, shx, bob } (bottom-centre anchor), R = { p: curl 0..1, wt: 0/1/2, drop, l: left
   hand up }, expressions via M.face(smile|strain|o|sleep|frown|joy). Sound cues: M.cueAt / M.sfx.<name>. */
(() => {
'use strict';
const C = {
  bg: '#1b1440', ink: '#0d0826', panel: '#120c33', white: '#fff8e7',
  lime: '#b6ff3b', limeD: '#5fae12', pink: '#ff4fa3', pinkL: '#ffb8dc', pinkD: '#c42a7f', cheek: '#ff86c2',
  cyan: '#3be8ff', cyanD: '#1593b8', gold: '#ffd23f', goldL: '#fff2a8', goldD: '#d48a00',
  violet: '#6b5bd6', violetL: '#9d8ff0', violetD: '#3f3394', red: '#ff3d5e', brown: '#a35a2a', brownL: '#e08a45',
  metal: '#c9c5ea', screen: '#2b2066', ground: '#261c5e', groundL: '#33277a', brick: '#3a2d86', mortar: '#1d1550',
  hill1: '#221858', hill2: '#2b2070', heartE: '#3b2a66', skin: '#ffc8a0', grey: '#8c86b4'
};

/* ============================================================ pixel toolkit */
/* rows of chars -> one <path> per palette colour, horizontal runs merged */
function spr(rows, pal, ox = 0, oy = 0) {
  const out = {};
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !pal[ch]) { x++; continue; }
      let w = 1; while (row[x + w] === ch) w++;
      (out[ch] = out[ch] || []).push(`M${x + ox} ${y + oy}h${w}v1h-${w}z`);
      x += w;
    }
  });
  return Object.keys(out).map(k => `<path fill="${pal[k]}" d="${out[k].join('')}"/>`).join('');
}
const mirror = rows => rows.map(r => r.split('').reverse().join(''));
const FONT = {
  A: '111/101/111/101/101', B: '110/101/110/101/110', C: '011/100/100/100/011', D: '110/101/101/101/110', E: '111/100/111/100/111',
  F: '111/100/110/100/100', G: '011/100/101/101/011', H: '101/101/111/101/101', I: '111/010/010/010/111', J: '001/001/001/101/010',
  K: '101/101/110/101/101', L: '100/100/100/100/111', M: '10001/11011/10101/10001/10001', N: '1001/1101/1011/1001/1001',
  O: '111/101/101/101/111', P: '110/101/110/100/100', Q: '111/101/101/111/001', R: '110/101/110/101/101', S: '011/100/010/001/110',
  T: '111/010/010/010/010', U: '101/101/101/101/111', V: '101/101/101/101/010', W: '10001/10001/10101/11011/10001',
  X: '101/101/010/101/101', Y: '101/101/010/010/010', Z: '111/001/010/100/111',
  0: '010/101/101/101/010', 1: '010/110/010/010/111', 2: '110/001/010/100/111', 3: '110/001/010/001/110', 4: '101/101/111/001/001',
  5: '111/100/110/001/110', 6: '011/100/111/101/111', 7: '111/001/010/010/010', 8: '111/101/111/101/111', 9: '111/101/111/001/110',
  '!': '1/1/1/0/1', '?': '110/001/010/000/010', '+': '000/010/111/010/000', '-': '000/000/111/000/000', ':': '0/1/0/1/0',
  '.': '0/0/0/0/1', "'": '1/1/0/0/0', ' ': '00/00/00/00/00', '/': '001/001/010/100/100', '#': '101/111/101/111/101'
};
const glyphs = str => [...str.toUpperCase()].map(ch => (FONT[ch] || FONT[' ']).split('/'));
const textW = str => glyphs(str).reduce((a, g) => a + g[0].length + 1, 0) - 1;
/* pixel text with a chunky drop shadow; o: s scale, anchor 'middle'|'end', shadow colour|false */
function ptext(str, x, y, fill, o = {}) {
  const s = o.s || 1, w = textW(str) * s;
  const x0 = o.anchor === 'middle' ? Math.round(x - w / 2) : o.anchor === 'end' ? x - w : x;
  let d = '', cx = 0;
  for (const g of glyphs(str)) {
    g.forEach((row, ry) => {
      let i = 0;
      while (i < row.length) {
        if (row[i] === '1') { let k = 1; while (row[i + k] === '1') k++; d += `M${cx + i} ${ry}h${k}v1h-${k}z`; i += k; } else i++;
      }
    });
    cx += g[0].length + 1;
  }
  const sh = o.shadow === undefined ? C.ink : o.shadow;
  return (sh ? `<path transform="translate(${x0} ${y + s}) scale(${s})" fill="${sh}" d="${d}"/>` : '') + `<path transform="translate(${x0} ${y}) scale(${s})" fill="${fill}" d="${d}"/>`;
}
const notch = (x, y, w, h) => `M${x + 1} ${y}h${w - 2}v1h1v${h - 2}h-1v1h-${w - 2}v-1h-1v-${h - 2}h1z`;
/* a notched pixel box with an ink drop shadow */
function pbox(x, y, w, h, fill, bd, o = {}) {
  return (o.shadow === false ? '' : `<path fill="${C.ink}" transform="translate(0 1)" d="${notch(x, y, w, h)}"/>`) +
    `<path fill="${bd}" d="${notch(x, y, w, h)}"/><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" fill="${fill}"/>`;
}

/* ============================================================ sprites (rows) */
const S = {
  HERO: ['....KKKKKKKK....', '..KKPPPPPPPPKK..', '.KPPHHPPPPPPPPK.', 'KPPHHPPPPPPPPPPK', 'KLLLLLLLLLLLLLLK', 'KDDDDDDDDDDDDDDK', 'KPPPPPPPPPPPPPPK',
    'KPPPPPPPPPPPPPPK', 'KPPPPPPPPPPPPPPK', 'KPPPPPPPPPPPPPPK', 'KPCCPPPPPPPPCCPK', 'KPPPPPPPPPPPPPSK', 'KSPPPPPPPPPPPPSK', '.KSSPPPPPPPPSSK.', '..KKSSSSSSSSKK..', '....KKKKKKKK....', '...KKKK..KKKK...'],
  EYES: { open: [7, ['....WK....WK....', '....KK....KK....', '....KK....KK....']], strain: [7, ['...KK......KK...', '.....K....K.....', '...KK......KK...']],
    shut: [8, ['...KKK....KKK...']], happy: [7, ['....K......K....', '...K.K....K.K...']] },
  MOUTHS: { smile: [11, ['......KKKK......', '......KRRK......', '.......KK.......']], strain: [11, ['.....KKKKKK.....', '.....KWWWWK.....', '......KKKK......']],
    o: [11, ['.......KK.......', '......KRRK......', '.......KK.......']], sleep: [12, ['.......KK.......']], frown: [11, ['.......KK.......', '......K..K......']] },
  HAND: ['.KK.', 'KHPK', 'KPPK', '.KK.'],
  DB_LIGHT: ['.KK..KK.', 'KBBKKBBK', 'KBBKKBBK', '.KK..KK.'],
  DB_HEAVY: ['.KKK....KKK.', 'KGGGK..KGGGK', 'KGYGKKKKGYGK', 'KGGGKKKKGGGK', 'KGGGK..KGGGK', '.KKK....KKK.'],
  PAD: ['.KKKK.', 'KGGGGK', 'KGYYGK', 'KKKKKK'], BELT: ['KGGGGYYGGGGK'], TAIL: ['LL.', 'DLL', '.DL'],
  CREW: ['...KKKK...', '..KHHHHK..', '.KHWHHHHK.', 'KKKKKKKKKK', '.KDDDDDDK.', '.KDEDDEDK.', '.KDDDDDDK.', '..KKKKKK..', '.KUUUUUUK.', '.KUUUUUUK.'],
  LEGS_A: ['..KK..KK..'], LEGS_B: ['.KK....KK.'], TOOL_UP: ['MMM', 'MMM', '.W.', '.W.', '.W.'], TOOL_DN: ['...MM', 'WWWMM', '...MM'],
  TROPHY: ['.KKKKKKKKKK.', 'KKGYGGGGGGKK', 'KGKGYGGGGKGK', 'KGKGYGGGGKGK', '.KKGGGGGGKK.', '...KGGGGK...', '....KGGK....', '....KGGK....', '...KGGGGK...', '..KKKKKKKK..', '..KDDDDDDK..', '..KKKKKKKK..'],
  BOSS: ['.....KKKKKKKK.....', '....KMMMMMMMMK....', '...KMKKKKKKKKMK...', '...KMK......KMK...', '..KKMKKKKKKKKMKK..', '.KVVVVVVVVVVVVVVK.', 'KVVLVVVVVVVVVVVVVK', 'KVLLVVVVVVVVVVVVVK',
    'KVLVVVVVVVVVVVVVVK', 'KVVVVVVVVVVVVVVVVK', 'KVVVVVVVVVVVVVVVVK', 'KVVVVVVVVVVVVVVVVK', 'KVVVVVVVVVVVVVVVQK', 'KQVVVVVVVVVVVVVQQK', '.KQQVVVVVVVVVVQQK.', '..KKQQQQQQQQQQKK..', '....KKKKKKKKKK....'],
  BOSS_FACE: ['..................', '....KK......KK....', '.....KK....KK.....', '.....WK....WK.....', '.....KK....KK.....', '..................', '.....KKKKKKKK.....', '......WKWKWK......'],
  HEART: ['.KK.KK.', 'KPPKPPK', 'KPPPPPK', '.KPPPK.', '..KPK..', '...K...'],
  FLAME: ['...P....', '...PP...', '..PGP...', '..PGGP..', '.PGYGP..', '.PGYYGP.', 'PGGYYGGP', '.PGGGGP.'],
  FLAME2: ['........', '....P...', '...PP...', '..PGGP..', '..PGYP..', '.PGYYGP.', 'PGGYYGGP', '.PGGGGP.'],
  CHECK: ['......K', '.....KK', 'K...KK.', 'KK.KK..', '.KKK...', '..K....'],
  /* NEW: gag + batch-1 sprites */
  PHONE: ['KKKKKK', 'KSSSSK', 'KSWSSK', 'KSSSSK', 'KSSSSK', 'KSSSSK', 'KSSSSK', 'KKKKKK', 'KKWWKK', 'KKKKKK'],
  SCOOTER: ['.......KKK.........', '......KBBBK........', '......KHHHK....KK..', '.KKKK..KLLK...K....', 'KGGGGK.KLLLKKK.....', 'KGYGGK.KLLK..K.....', 'KGGGGKKKKKK..K.....',
    '.KKKKKPPPPPKKK.....', '..KPPPPPPPPPPPK....', '.KKKKKKKKKKKKKKK...', 'KWWK.........KWWK..', 'KWWK.........KWWK..', '.KK...........KK...'],
  UNCLE: ['.K........K.', 'KHK......KHK', '.KH......HK.', '..KH.KK.HK..', '...KKHHKK...', '....KHHK....', '....KKKK....', '...KGGGGK...', '..KGGGGGGK..', '..KGGYGGGK..', '..KGGGGGGK..', '...KGGGGK...', '...KK..KK...', '...KK..KK...', '..KKK..KKK..'],
  CAMERA: ['KKKKKKK...', 'KMMMMMKKK.', 'KMRMMMKBK.', 'KMMMMMKKK.', 'KKKKKKK...', '...KK.....', '...KK.....', '..K..K....', '..K..K....', '.K....K...', '.K....K...', 'K......K..'],
  BILL: ['KKKKKKKK', 'KWWWWWWK', 'KWKKKKWK', 'KWWWWWWK', 'KWKKKWWK', 'KWWWWWWK', 'KWKKKKWK', 'KWWWWWWK', 'KKKKKKKK'],
  COIN: ['.KKK.', 'KGYGK', 'KGYGK', 'KGGGK', '.KKK.'],
  SORE: ['..KKKK..', '.KPPPPK.', 'KPWWWWPK', 'KPKPPKPK', 'KPPPPPPK', 'KPPKKPPK', '.KPPPPK.', '..K..K..'],
  STEPS: ['KKKKKK..........', 'KBBBBK..........', 'KBBBBKKKKKK.....', 'KBBBBBBBBBK.....', 'KBBBBBBBBBKKKKKK', 'KBBBBBBBBBBBBBBK', 'KBBBBBBBBBBBBBBK', 'KKKKKKKKKKKKKKKK'],
  CAPE: ['..KKKKKKKKKKKK..', '.KRRRRRRRRRRRRK.', 'KRRRRRRRRRRRRRRK', 'KRRRRRRRRRRRRRRK', 'KRRRRRRRRRRRRRRK', 'KRRRRRRRRRRRRRRK', 'KRRRKRRRRRKRRRRK', 'KKK.KKRRRK.KKKKK', '......KKK.......'],
  CAPE_DROOP: ['..KKKKKKKKKKKK..', '..KGGGGGGGGGGK..', '...KGGGGGGGGK...', '...KGGGGGGGGK...', '....KGGKGGGK....', '....KKK.KKK.....'],
  BRO: ['...KKKKKK...', '..KVVVVVVK..', '..KKKKKKKK..', '..KVKVVKVK..', '..KVVVVVVK..', '...KVKKVK...', '.KKVVVVVVKK.', 'KVVVVVVVVVVK', 'KVVVVVVVVVVK', 'KVVKVVVVKVVK', '.KKVVVVVVKK.', '..KVVVVVVK..', '..KKK..KKK..', '..KK....KK..'],
  BAR: ['KKK..............KKK', 'KMK..............KMK', 'KMKKKKKKKKKKKKKKKKMK', 'KMK..............KMK', 'KKK..............KKK'],
  SPOT_OUT: ['...D.D.D...', '..D.....D..', '...D...D...', '...........', '.D.D.D.D.D.', 'D.........D', '.D.......D.', 'D.........D', '.D.......D.', 'D.........D', '.D.D...D.D.', '..D.....D..', '.D.......D.'],
  WEED: ['.KKKK.', 'KBLBLK', 'KLBBLK', 'KBLLBK', 'KLBLBK', '.KKKK.'],
  STAR: ['....K....', '...KGK...', 'KKKKGKKKK', 'KGGGYGGGK', '.KGGGGGK.', '..KGGGK..', '.KGGKGGK.', '.KGK.KGK.', '.KK...KK.'],
  KART: ['......KKKK.......', '.....KBBBBK......', 'KKK..KBBBBKKKKKK.', 'KRKKKKKKKKKRRRRRK', 'KRRRRRRRRRRRRRRRK', 'KRRWWRRRRRRRWWRRK', '.KKWWKKKKKKKWWKK.', '..KKK.......KKK..'],
  BALLOON: ['..KKKK..', '.KPPPPK.', 'KPPHPPPK', 'KPPHPPPK', 'KPPPPPPK', '.KPPPPK.', '..KPPK..', '...KK...', '...K....', '....K...', '...K....'],
  QBLOCK: ['KKKKKKKKK', 'KGGGGGGGK', 'KGGKKKGGK', 'KGGGGKGGK', 'KGGGKKGGK', 'KGGGGGGGK', 'KGGGKGGGK', 'KGGGGGGGK', 'KKKKKKKKK'],
  FLAG: ['KK......', 'KWKWKWK.', 'KKWKWKW.', 'KWKWKWK.', 'KK......', 'K.......', 'K.......', 'K.......']
};
const HP = { K: C.ink, P: C.pink, H: C.pinkL, S: C.pinkD, L: C.lime, D: C.limeD, W: '#ffffff', R: C.red, C: C.cheek, G: C.gold, Y: C.goldL, B: C.cyan, M: C.metal };
const CREW_COL = [{ H: C.gold, U: C.cyan }, { H: C.cyan, U: C.gold }, { H: C.pink, U: C.lime }];

/* ============================================================ PARTS (markup) */
const P = {
  spr, mirror, ptext, pbox, notch, textW, HP,
  svg: inner => `<svg id="scene" viewBox="0 0 96 118" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" aria-hidden="true">\n<g id="world">${inner || ''}</g>\n</svg>`,
  horizon() {
    let s = `<rect x="-300" y="56" width="696" height="44" fill="#22195a"/><rect x="-300" y="76" width="696" height="24" fill="#2a1f68"/>`;
    let d1 = '', d2 = '';
    for (let x = -40; x < 136; x += 2) { d1 += `M${x + ((x / 2) % 2 ? 1 : 0)} 54h1v1h-1zM${x} 56h1v1h-1z`; d2 += `M${x + 1} 74h1v1h-1zM${x} 76h1v1h-1z`; }
    return s + `<path fill="#22195a" d="${d1}"/><path fill="#2a1f68" d="${d2}"/>`;
  },
  stars() {
    const pts = [[6, 24], [14, 40], [22, 30], [31, 22], [40, 44], [52, 26], [58, 38], [66, 30], [74, 42], [88, 36], [92, 50], [10, 56], [46, 52], [84, 54], [28, 50], [62, 6], [92, 4], [3, 8]];
    const cols = [C.white, C.cyan, C.pinkL, C.white, C.goldL];
    return pts.map(([x, y], i) => i % 4 === 0 ? `<path class="tw" fill="${cols[i % 5]}" d="M${x} ${y - 1}h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/>` : `<rect class="${i % 3 ? '' : 'tw'}" x="${x}" y="${y}" width="1" height="1" fill="${cols[i % 5]}"/>`).join('');
  },
  hills() {
    let a = '', b = '';
    for (let x = -40; x < 136; x++) {
      const h1 = Math.round(70 + 7 * Math.sin(x / 9) + 4 * Math.sin(x / 4.3 + 1)), h2 = Math.round(84 + 4 * Math.sin(x / 6 + 2) + 2 * Math.sin(x / 2.7));
      a += `M${x} ${h1}h1v${99 - h1}h-1z`; b += `M${x} ${h2}h1v${99 - h2}h-1z`;
    }
    return `<path fill="${C.hill1}" d="${a}"/><path fill="${C.hill2}" d="${b}"/>`;
  },
  /* night sky + moon + hills (the backdrop) */
  sky() { return `<g id="sky"><rect x="-300" y="-400" width="696" height="900" fill="${C.bg}"/>${P.horizon()}<g id="stars">${P.stars()}</g><g id="moon">${spr(['..KKKK..', '.KYYWK..', 'KYYWK...', 'KYWK....', 'KYWK..K.', 'KYYWKKWK', '.KYYYYK.', '..KKKK..'], { K: C.ink, Y: C.goldL, W: '#ffffff' }, 5, 24)}</g>${P.hills()}</g>`; },
  ground() {
    let speck = '', mort = '';
    [[6, 103], [19, 106], [33, 102], [47, 108], [58, 104], [71, 107], [84, 103], [92, 109], [12, 110], [64, 110], [40, 105], [26, 109]].forEach(([x, y]) => { speck += `M${x} ${y}h2v1h-2z`; });
    for (let y = 112; y < 190; y += 6) for (let x = -40; x < 136; x += 8) mort += `M${x} ${y}h1v3h-1zM${x + 4} ${y + 3}h1v3h-1zM-300 ${y}h436v1h-436zM-300 ${y + 3}h436v1h-436z`;
    return `<g id="ground"><rect x="-300" y="98" width="696" height="420" fill="${C.ground}"/>
    <rect x="-300" y="98" width="696" height="1" fill="${C.lime}"/><rect x="-300" y="99" width="696" height="1" fill="${C.limeD}"/>
    <path fill="${C.groundL}" d="${speck}"/>
    <rect x="-300" y="112" width="696" height="420" fill="${C.brick}"/><path fill="${C.mortar}" d="${mort}"/></g>`;
  },
  spot() {
    let d = '';
    for (let y = 0; y < 99; y += 3) { const w = Math.round(12 + y * .42); d += `M${48 - w} ${y}h${w * 2}v3h-${w * 2}z`; }
    return `<path id="spot" fill="#ffffff" opacity=".055" d="${d}"/><rect id="spotFloor" x="22" y="99" width="52" height="4" fill="#ffffff" opacity=".07"/>`;
  },
  tent() {
    let canvas = '', dark = '', door = '';
    for (let i = 0; i < 18; i++) {
      const w = i + 1, y = 81 + i;
      canvas += `M${13 - w} ${y}h${w * 2}v1h-${w * 2}z`;
      if (i > 2) dark += `M${13 - w} ${y}h2v1h-2z`;
      if (i > 7) { const dw = Math.round((i - 7) * .55); door += `M${13 - dw} ${y}h${dw * 2}v1h-${dw * 2}z`; }
    }
    return `<g id="tent"><path fill="${C.ink}" d="M12 78h2v3h-2z"/><path fill="${C.cyanD}" d="${canvas}" transform="translate(0 1)"/>
    <path fill="${C.cyan}" d="${canvas}"/><path fill="${C.cyanD}" d="${dark}"/><path fill="${C.ink}" d="${door}"/>
    <rect x="11" y="77" width="4" height="2" fill="${C.gold}"/></g>`;
  },
  campfire() {
    const fp = { P: C.pink, G: C.gold, Y: C.goldL };
    let glow = '';
    [[22, .07], [16, .09], [10, .12]].forEach(([r, o]) => {
      let d = ''; for (let dy = -r; dy <= r; dy += 2) { const w = Math.round(Math.sqrt(r * r - dy * dy) * 1.3); d += `M${84 - w} ${94 + dy}h${w * 2}v2h-${w * 2}z`; }
      glow += `<path fill="#ff9a3d" opacity="${o}" d="${d}"/>`;
    });
    return `<g id="fire"><g id="glow">${glow}</g>
    <g transform="translate(80 88)"><g class="fl" id="fl0">${spr(S.FLAME, fp)}</g><g class="fl" id="fl1" opacity="0">${spr(mirror(S.FLAME), fp)}</g><g class="fl" id="fl2" opacity="0">${spr(S.FLAME2, fp)}</g></g>
    ${spr(['KKKKKKKKKKKK', 'KBBLBBBBLBBK', '.KKKKKKKKKK.'], { K: C.ink, B: C.brown, L: C.brownL }, 78, 96)}</g>`;
  },
  /* the TENSION bar (10 segments, M.bar) + MAX tag */
  hud(label = 'TENSION') {
    let segs = '';
    for (let i = 0; i < 10; i++) segs += `<rect class="seg" x="${6 + i * 6}" y="12" width="5" height="4" fill="${C.screen}"/>`;
    return `<g id="hud">${ptext(label, 4, 3, C.white)}${pbox(4, 10, 63, 8, C.panel, C.white)}${segs}
    <g id="maxTag">${pbox(69, 9, 19, 10, C.pink, C.white)}${ptext('MAX', 78, 11, C.white, { anchor: 'middle' })}</g></g>`;
  },
  /* the quest scroll (30 x 16, local origin = centre) */
  scroll(word = 'ORDER') {
    const pal = { K: C.ink, B: '#c98a2e', L: '#f0c060', P: '#ffe9b0', S: '#e8c98a' };
    const end = ['.KK.', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', 'KLBK', '.KK.'];
    return `<g id="scroll"><g transform="translate(-15 -8)">
    <rect x="2" y="1" width="26" height="14" fill="${C.ink}"/><rect x="3" y="2" width="24" height="12" fill="${pal.P}"/>
    <rect x="3" y="12" width="24" height="2" fill="${pal.S}"/>
    ${spr(end, pal, 0, 0)}${spr(end, pal, 26, 0)}
    ${ptext(word, 15, 4, '#d81b60', { anchor: 'middle', shadow: false })}
    <g id="seal">${spr(['.RRR.', 'RRYRR', 'RYRRR', '.RRR.', '.G.G.'], { R: C.red, Y: '#ff8aa0', G: C.gold }, 13, 10)}</g>
    <g id="speed" opacity="0">${spr(['WWWW....', '........', 'WWWWWW..', '........', '..WWWW..'], { W: C.white }, -10, 5)}</g>
  </g></g>`;
  },
  bubble: () => `<g id="bubble"><g id="bubbleIn"></g></g>`,
  tag: () => `<g id="nameTag"><g id="nameTagIn"></g></g>`,
  stairs() {
    let mort = '';
    for (let y = 95; y < 118; y += 4) { mort += `M48 ${y}h48v1h-48z`; for (let x = 48 + ((y / 4) % 2 ? 4 : 0); x < 96; x += 8) mort += `M${x} ${y + 1}h1v3h-1z`; }
    return `<g id="stairs"><rect x="47" y="91" width="60" height="40" fill="${C.ink}"/>
    <rect x="48" y="92" width="60" height="40" fill="${C.brick}"/><path fill="${C.mortar}" d="${mort}"/>
    <rect x="48" y="92" width="60" height="1" fill="${C.lime}"/><rect x="48" y="93" width="60" height="1" fill="${C.limeD}"/></g>`;
  },
  /* a hanging sign with two lines (gold box) */
  sign(l1 = 'NEXT LEVEL:', l2 = '+1 CLEAN REP') {
    return `<g id="sign">${pbox(38, 22, 56, 19, C.panel, C.gold)}${ptext(l1, 66, 25, C.gold, { anchor: 'middle' })}${ptext(l2, 66, 33, C.lime, { anchor: 'middle' })}
    ${spr(Array.from({ length: 51 }, (_, i) => (i ? 'G' : 'K')), { K: C.ink, G: C.goldD }, 89, 41)}</g>`;
  },
  /* a quest-log menu with tick rows (.row > .cur, .tick) */
  menu(title = 'MONDAY', rows = ['WEIGHT', 'CLEAN REPS', 'RECOVER', 'TINY UPGRADE']) {
    return `<g id="menu">${pbox(1, 12, 61, 71, C.panel, C.white)}
    <rect x="2" y="13" width="59" height="16" fill="${C.violetD}"/>
    ${ptext(title, 31, 16, C.gold, { anchor: 'middle', s: 2 })}
    <g id="rows">${rows.map((r, i) => {
      const y = 34 + i * 12;
      return `<g class="row"><rect class="cur" x="2" y="${y - 3}" width="59" height="11" fill="${C.violetD}" opacity="0"/>
        ${pbox(3, y - 1, 7, 7, C.screen, C.white, { shadow: false })}
        <g class="tick" opacity="0">${spr(S.CHECK, { K: C.lime }, 3, y - 1)}</g>
        ${ptext(r, 12, y, C.white)}</g>`;
    }).join('')}</g></g>`;
  },
  boss(o = {}) {
    const pal = { K: C.ink, M: C.metal, V: o.color || C.violet, L: o.light || C.violetL, Q: o.dark || C.violetD, W: '#ffffff' };
    return `<g id="boss"><g id="bossBody">${spr(S.BOSS, pal)}<g id="bossFace">${spr(S.BOSS_FACE, pal, 0, 6)}</g></g></g>
  <g id="bossHp">${ptext(o.label || 'BOSS', 64, 50, C.white, { anchor: 'middle' })}
    <g class="heart">${spr(S.HEART, { K: C.ink, P: C.pink })}</g><g class="heart">${spr(S.HEART, { K: C.ink, P: C.pink })}</g>
    <g class="heartE">${spr(S.HEART, { K: C.ink, P: C.heartE })}</g><g class="heartE">${spr(S.HEART, { K: C.ink, P: C.heartE })}</g></g>`;
  },
  /* THE HERO: a pixel muscle (bottom-centre anchor via M.init/H). Extras: #armour, #sweat, #tail, #cape (behind),
     #phoneL (in the left hand), #dbL/#dbH (light/heavy dumbbell in the right hand) */
  hero() {
    const eyes = Object.entries(S.EYES).map(([k, [y, rows]]) => `<g class="eyes" data-k="${k}" opacity="0">${spr(rows, HP, 0, y)}</g>`).join('');
    const mouths = Object.entries(S.MOUTHS).map(([k, [y, rows]]) => `<g class="mouth" data-k="${k}" opacity="0">${spr(rows, HP, 0, y)}</g>`).join('');
    return `<g id="heroPos"><g id="heroSq">
    <rect x="1" y="16.4" width="14" height="1" fill="${C.ink}" opacity=".5"/>
    <g id="cape" opacity="0"><g id="capeUp">${spr(S.CAPE, { K: C.ink, R: C.red }, 9, 2)}</g><g id="capeDn" opacity="0">${spr(S.CAPE_DROOP, { K: C.ink, G: C.grey }, 6, 11)}</g></g>
    <g id="tail">${spr(S.TAIL, HP, 15, 4)}</g>
    <g id="handL">${spr(S.HAND, HP)}<g id="phoneL" opacity="0">${spr(S.PHONE, { K: C.ink, S: C.cyan, W: '#ffffff' }, -1, -10)}</g></g>
    <g id="heroBody">${spr(S.HERO, HP)}</g>
    ${eyes}${mouths}
    <g id="armour" opacity="0">${spr(S.PAD, { K: C.ink, G: C.cyan, Y: '#c8fbff' }, -2, 5)}${spr(S.PAD, { K: C.ink, G: C.cyan, Y: '#c8fbff' }, 12, 5)}${spr(S.BELT, { K: C.ink, G: C.cyan, Y: '#c8fbff' }, 2, 14)}</g>
    <g id="sweat" opacity="0">${spr(['.B', 'BB', 'BB'], HP, 16, 0)}</g>
    <g id="handR"><g id="dbL">${spr(S.DB_LIGHT, { K: C.ink, B: C.metal }, -2, 0)}</g><g id="dbH">${spr(S.DB_HEAVY, { K: C.ink, G: C.gold, Y: C.goldL }, -4, -1)}</g>${spr(S.HAND, HP)}</g>
  </g></g>`;
  },
  /* a crew member with a hammer (i = 0..2 colourway) */
  crew(i) {
    const pal = Object.assign({ K: C.ink, W: '#ffffff', D: C.screen, E: C.cyan, M: C.metal }, CREW_COL[i % 3]);
    return `<g id="c${i}" class="crew" opacity="0"><g class="cb">
    <rect x="1" y="10.6" width="8" height="1" fill="${C.ink}" opacity=".5"/>
    ${spr(S.CREW, pal)}<g class="la">${spr(S.LEGS_A, pal, 0, 10)}</g><g class="lb" opacity="0">${spr(S.LEGS_B, pal, 0, 10)}</g>
    <g class="tu">${spr(S.TOOL_UP, pal, 9, 3)}</g><g class="td" opacity="0">${spr(S.TOOL_DN, pal, 9, 7)}</g>
    <g class="bang" opacity="0">${spr(['.G.', 'GYG', '.G.'], { G: C.gold, Y: '#ffffff' }, 14, 5)}</g></g></g>`;
  },
  slots(title = 'REPAIR CREW') { return `<g id="slots">${ptext(title, 48, 3, C.white, { anchor: 'middle' })}${[0, 1, 2].map(i => `<g class="slot">${pbox(26 + i * 16, 10, 14, 14, C.panel, C.white)}<g class="sf" opacity="0"></g></g>`).join('')}</g>`; },
  xp(title = 'SESSIONS') { return `<g id="xp">${ptext(title, 44, 3, C.white, { anchor: 'middle' })}${[0, 1, 2].map(i => `${pbox(22 + i * 14, 10, 12, 10, C.panel, C.white)}<rect class="xf" x="${24 + i * 14}" y="12" width="8" height="6" fill="${C.lime}" opacity="0"/>`).join('')}${ptext('...', 66, 15, C.white)}</g>`; },
  item: id => `<g id="${id}"><g id="${id}In"></g></g>`,
  /* sparkle + poof particles (#fx) and heal plusses (#heal) */
  fxLayer: () => `<g id="heal">${Array.from({ length: 5 }, () => `<g class="hp" opacity="0"><path fill="${C.lime}" d="M1 0h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/></g>`).join('')}</g>
  <g id="fx">${Array.from({ length: 8 }, (_, i) => `<g class="spk" opacity="0"><path fill="${[C.gold, C.cyan, C.lime, C.pink][i % 4]}" d="M1 0h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/></g>`).join('')}${Array.from({ length: 8 }, () => `<rect class="pf" x="0" y="0" width="2" height="2" fill="${C.white}" opacity="0"/>`).join('')}</g>`,
  /* a pixel label box: pbox + text centred (BADGE / NOPE / stamps); o.s text scale */
  label(id, x, y, w, h, text, fill, bd = C.white, o = {}) {
    return `<g id="${id}"${o.hidden ? ' opacity="0"' : ''}>${pbox(x, y, w, h, fill, bd)}${ptext(text, x + w / 2, y + Math.round((h - 5 * (o.s || 1)) / 2), o.tc || C.white, { anchor: 'middle', s: o.s, shadow: o.shadow ?? false })}</g>`;
  },
  /* a sprite in a positioned group (puppet-ready) */
  sprite: (id, rows, pal, o = {}) => `<g id="${id}"${o.hidden === false ? '' : ' opacity="0"'}>${spr(rows, pal, o.x || 0, o.y || 0)}${o.extra || ''}</g>`,
  /* the scoreboard (IPL) — 30 x 16 */
  scoreboard: (title = 'IPL', score = '182/4') => pbox(0, 0, 30, 17, C.screen, C.white) + ptext(title, 15, 2, C.gold, { anchor: 'middle', shadow: false }) + ptext(score, 15, 9, C.white, { anchor: 'middle', shadow: false }),
  /* a text message box with grey lines — w x 12 */
  textBox: (w = 30) => pbox(0, 0, w, 12, C.white, C.ink) + `<rect x="3" y="3" width="${w - 10}" height="2" fill="${C.grey}"/><rect x="3" y="7" width="${w - 16}" height="2" fill="${C.grey}"/>` + spr(['KWWK', 'KWK.', 'KK..'], { K: C.ink, W: C.white }, 2, 11),
  /* a leaderboard (batch 1: first 8 weeks) with rows [name, barWidth] (no numbers) */
  leaderboard: (rows = [['WEEK 8', 18], ['YEAR 8', 40]], title = 'RANKS') => pbox(0, 0, 60, 12 + rows.length * 9, C.panel, C.gold) + ptext(title, 30, 3, C.gold, { anchor: 'middle' }) +
    rows.map(([n, w], i) => ptext(n, 3, 12 + i * 9, C.white) + `<rect x="30" y="${12 + i * 9}" width="${Math.min(27, Math.round(w * .6))}" height="5" fill="${i ? C.cyan : C.lime}"/>`).join(''),
  /* a dotted level-map path (batch 1) through points */
  mapPath: pts => pts.map(([x, y], i) => (i ? (() => { const [x0, y0] = pts[i - 1]; let s = ''; const n = Math.max(2, Math.round(Math.hypot(x - x0, y - y0) / 3)); for (let k = 1; k < n; k++) s += `<rect x="${Math.round(x0 + (x - x0) * k / n)}" y="${Math.round(y0 + (y - y0) * k / n)}" width="1" height="1" fill="${C.goldL}"/>`; return s; })() : '') +
    `<rect x="${x - 1}" y="${y - 1}" width="3" height="3" fill="${C.gold}"/>`).join('')
};

/* ============================================================ MOTION (bound to a scene ctx) */
function use(ctx) {
  const { gsap, RM, $, $$, cue } = ctx;
  const M = { C, P, S };
  const cueAt = M.cueAt = (t, name, when, k) => t.call(cue, [name, k != null ? { intensity: k } : {}], when);
  const SFX = { pop: 'obj.pop', whoosh: 'obj.whoosh', stamp: 'obj.stamp', tick: 'obj.tick', hop: 'obj.hop', land: 'obj.land', sparkle: 'obj.sparkle',
    strain: 'obj.strain', release: 'obj.release', hit: 'obj.hit', build: 'obj.build', flip: 'obj.flip', wobble: 'char.wobble', sleep: 'char.sleep',
    hum: 'char.hum', no: 'char.no', success: 'success', reveal: 'sting.reveal', hook: 'sting.hook', fanfare: 'fanfare', tap: 'ui.tap', step: 'meter.step', max: 'meter.max' };
  M.sfx = {}; for (const k in SFX) M.sfx[k] = (t, at, i) => cueAt(t, SFX[k], at, i);
  M.gagT = (name, fb) => { const g = ctx.gagAt(name); return g == null ? fb : g; };
  M.wordT = (line, word, fb, k) => { const w = ctx.wordAt(line, word, k); return w == null ? fb : w; };
  M.mark = (t, name, at) => t.call(ctx.mark, [name], at);
  M.STEP = n => (RM ? 'none' : `steps(${n})`);
  M.show = (t, sel, at, v = 1) => t.set(sel, { opacity: v }, at);

  /* ---- puppets: pixel-snapped transforms, drawn every tick ---- */
  const PUPS = M.PUPS = [];
  M.pup = (sel, o) => { const p = Object.assign({ el: $(sel), x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, f: 1, ox: 0, oy: 0, snap: 1, k: '' }, o); PUPS.push(p); return p; };
  const drawPup = p => {
    const x = Math.round(p.x / p.snap) * p.snap, y = Math.round(p.y / p.snap) * p.snap;
    const r = Math.round(p.r / 15) * 15, s = +p.s.toFixed(3);
    const key = `${x}|${y}|${r}|${s}|${p.sx.toFixed(3)}|${p.sy.toFixed(3)}|${p.f}`;
    if (key === p.k) return;
    p.k = key;
    p.el.setAttribute('transform', `translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${(s * p.sx * p.f).toFixed(3)} ${(s * p.sy).toFixed(3)}) translate(${-p.ox} ${-p.oy})`);
  };

  /* ---- the hero rig ---- */
  const H = M.H = { cx: 48, gy: 101, s: 3, jy: 0, shx: 0, bob: 0 };
  const R = M.R = { p: 0, wt: 1, drop: 0, l: 0 };
  const HR_F = [[15, 11], [18, 7], [16, 2]], HL_F = [[-2, 10], [-3, 4]];
  let heroKey = '', handKey = '', heroPosEl, handR, handL, dbL, dbH, SQ, BUB, TAG, ZZ, WORLD, CR = [];
  M.init = (o = {}) => {
    heroPosEl = $('#heroPos'); handR = $('#handR'); handL = $('#handL'); dbL = $('#dbL'); dbH = $('#dbH');
    M.SQ = SQ = M.pup('#heroSq', { ox: 8, oy: 17, x: 8, y: 17, snap: .001 });
    M.BUB = BUB = M.pup('#bubble', {}); M.TAG = TAG = M.pup('#nameTag', {}); M.ZZ = ZZ = M.pup('#zzz', {});
    M.WORLD = WORLD = M.pup('#world', { snap: 1 });
    M.CR = CR = $$('.crew').map((e, i) => { const p = M.pup('#' + e.id, { ox: 5, oy: 11, s: 1.5, cx: 0 }); p.cb = e.querySelector('.cb'); p.la = e.querySelector('.la'); p.lb = e.querySelector('.lb'); p.i = i; p.walk = 0; return p; });
    M.CREW_AT = o.crewAt || [{ x: 18, y: 110, f: 1, from: -14 }, { x: 77, y: 110, f: -1, from: 112 }, { x: 61, y: 110, f: -1, from: 112 }];
  };
  const drawHero = () => {
    const s = H.s;
    const x = Math.round(H.cx - 8 * s + H.shx), y = Math.round(H.gy - 17 * s + H.jy + H.bob);
    const k = `${x}|${y}|${s.toFixed(3)}`;
    if (k !== heroKey) { heroKey = k; heroPosEl.setAttribute('transform', `translate(${x} ${y}) scale(${s.toFixed(3)})`); }
    const f = R.p < .3 ? 0 : R.p < .75 ? 1 : 2;
    const [hx, hy] = f === 0 && !R.wt ? [14, 10] : HR_F[f], [lx, ly] = HL_F[R.l ? 1 : 0];
    const dropY = Math.round(R.drop), hk = `${f}|${R.wt}|${dropY}|${R.l}`;
    if (hk !== handKey) {
      handKey = hk;
      handR.setAttribute('transform', `translate(${hx} ${hy})`);
      handL.setAttribute('transform', `translate(${lx} ${ly})`);
      dbL.style.display = R.wt === 1 ? '' : 'none';
      dbH.style.display = R.wt === 2 ? '' : 'none';
      dbH.setAttribute('transform', `translate(0 ${dropY})`);
    }
    /* attachments that follow the hero's head */
    BUB.x = x + 13 * s; BUB.y = y + 1 * s;
    TAG.x = H.cx + H.shx; TAG.y = y - 2;
    ZZ.x = x + 15 * s; ZZ.y = y + 2 * s;
  };
  const drawCrew = p => {
    const step = Math.floor(Math.abs(p.cx) / 2.5) % 2;   // legs alternate with distance walked
    if (p._leg !== step) { p._leg = step; p.la.style.opacity = step ? 0 : 1; p.lb.style.opacity = step ? 1 : 0; }
    p.x = p.cx; p.y = p.gy + (p.walk ? -step : 0) + (p.jy || 0);
  };
  M.tick = () => { drawHero(); CR.forEach(drawCrew); for (const p of PUPS) drawPup(p); };
  M.redraw = () => { heroKey = ''; handKey = ''; M.tick(); };

  let curFace = '';
  /* expressions: smile · strain · o · sleep · frown · joy */
  M.face = n => {
    curFace = n;
    const F = { smile: ['open', 'smile'], strain: ['strain', 'strain'], o: ['open', 'o'], sleep: ['shut', 'sleep'], frown: ['open', 'frown'], joy: ['happy', 'smile'] }[n];
    $$('#heroSq .eyes').forEach(e => { e.style.opacity = e.dataset.k === F[0] ? 1 : 0; });
    $$('#heroSq .mouth').forEach(e => { e.style.opacity = e.dataset.k === F[1] ? 1 : 0; });
    $('#sweat').style.opacity = n === 'strain' ? 1 : 0;
  };
  M.fc = (t, n, at) => t.call(M.face, [n], at);
  M.blink = () => {
    if (curFace !== 'smile' && curFace !== 'o' && curFace !== 'frown') return;
    const open = $('#heroSq .eyes[data-k="open"]'), shut = $('#heroSq .eyes[data-k="shut"]');
    open.style.opacity = 0; shut.style.opacity = 1;
    setTimeout(() => { if (curFace === 'smile' || curFace === 'o' || curFace === 'frown') { open.style.opacity = 1; shut.style.opacity = 0; } }, 110);
  };
  M.setBubble = (str, ts) => {
    ts = ts || (str.length === 1 ? 2 : 1);
    const tw = textW(str) * ts, w = tw + 6, h = 5 * ts + 6;
    $('#bubbleIn').innerHTML = pbox(0, -h - 3, w, h, C.white, C.ink) + spr(['KWWK', 'KWK.', 'KK..'], { K: C.ink, W: C.white }, 1, -4) + ptext(str, 3, -h, C.ink, { s: ts, shadow: false });
  };
  M.setTag = (lv, name = 'MUSCLE') => {
    const str = name + ' LV' + lv, w = textW(str) + 6;
    $('#nameTagIn').innerHTML = pbox(-Math.round(w / 2), -9, w, 9, C.panel, C.pink) + ptext(str, 0, -7, C.white, { anchor: 'middle', shadow: false }) + `<rect x="-1" y="0" width="2" height="1" fill="${C.pink}"/>`;
  };

  /* ---- motion helpers ---- */
  /* stepped pop with overshoot (squash & stretch, pixel style) — p = puppet or element */
  M.pop = (t, p, at, o = {}) => {
    const e = p.el || p, to = o.s ?? (p.el ? p.baseS ?? 1 : 1);
    if (RM) { t.set(e, { opacity: 0 }, at); if (p.el) t.set(p, { s: to }, at); return t.to(e, { opacity: 1, duration: .25 }, at); }
    if (!p.el) return t.fromTo(e, { opacity: 0 }, { opacity: 1, duration: .2, ease: 'steps(2)', immediateRender: false }, at);
    t.set(e, { opacity: 1 }, at);
    t.fromTo(p, { s: 0, sy: 1.0 }, { s: to * 1.25, duration: .16, ease: 'steps(3)', immediateRender: false }, at);
    t.to(p, { s: to * .9, duration: .08, ease: 'steps(1)' }, at + .16);
    return t.to(p, { s: to, duration: .08, ease: 'steps(1)' }, at + .24);
  };
  M.unpop = (t, p, at) => {
    const e = p.el || p;
    if (RM || !p.el) return t.to(e, { opacity: 0, duration: .2, ease: RM ? 'none' : 'steps(2)' }, at);
    t.to(p, { s: 0, duration: .16, ease: 'steps(3)' }, at);
    return t.set(e, { opacity: 0 }, at + .16);
  };
  /* a stamp: lands from 3x scale in steps at `at` */
  M.slam = (t, p, at, s = 1) => {
    if (RM) { t.set(p.el, { opacity: 1 }, at - .16); return; }
    t.set(p.el, { opacity: 1 }, at - .16);
    t.fromTo(p, { s: s * 3 }, { s, duration: .16, ease: 'steps(3)', immediateRender: false }, at - .16);
  };
  M.heroTo = (t, at, cx, gy, s, d = .5, ease) => (RM ? t.to(H, { cx, gy, s, duration: .01 }, at) : t.to(H, { cx, gy, s, duration: d, ease: ease || 'steps(5)' }, at));
  M.hop = (t, at, h = 4, d = .32) => {
    if (RM) return;
    t.to(SQ, { sx: 1.12, sy: .88, duration: .06, ease: 'steps(1)' }, at);
    t.to(SQ, { sx: .9, sy: 1.12, duration: .06, ease: 'steps(1)' }, at + .06);
    t.to(H, { jy: -h, duration: d / 2, ease: 'steps(3)' }, at + .06);
    t.to(H, { jy: 0, duration: d / 2, ease: 'steps(3)' }, at + .06 + d / 2);
    t.to(SQ, { sx: 1.14, sy: .86, duration: .06, ease: 'steps(1)' }, at + .06 + d);
    t.to(SQ, { sx: 1, sy: 1, duration: .08, ease: 'steps(1)' }, at + .12 + d);
    cueAt(t, 'obj.hop', at + .06);
  };
  M.squash = (t, at, k = .9) => { if (RM) return; t.to(SQ, { sx: 2 - k, sy: k, duration: .06, ease: 'steps(1)' }, at); t.to(SQ, { sx: 1, sy: 1, duration: .1, ease: 'steps(1)' }, at + .1); };
  M.shakeHead = (t, at, n = 3) => {
    if (RM) return;
    for (let i = 0; i < n; i++) { t.to(H, { shx: 2, duration: .07, ease: 'steps(1)' }, at + i * .2); t.to(H, { shx: -2, duration: .07, ease: 'steps(1)' }, at + i * .2 + .1); }
    t.to(H, { shx: 0, duration: .05, ease: 'steps(1)' }, at + n * .2);
  };
  M.wobble = (t, at) => {   /* form falls apart */
    if (RM) return;
    [3, -3, 2, -2, 1, 0].forEach((x, i) => t.set(H, { shx: x }, at + i * .1));
    t.set(SQ, { sx: 1.1, sy: .9 }, at); t.set(SQ, { sx: .92, sy: 1.08 }, at + .15); t.set(SQ, { sx: 1, sy: 1 }, at + .4);
  };
  /* screen shake (the whole world) */
  M.shake = (t, at, a = 1) => { if (RM) return; [[a, -a], [-a, a], [a, 0], [0, a], [0, 0]].forEach(([x, y], i) => t.set(WORLD, { x, y }, at + i * .05)); };
  M.reps = (t, at, list) => {
    let tt = at;
    for (const [d, depth] of list) {
      t.to(R, { p: depth, duration: d * .55, ease: 'power1.inOut' }, tt);
      M.squash(t, tt + d * .5, .94);
      t.to(R, { p: 0, duration: d * .45, ease: 'power1.inOut' }, tt + d * .55);
      cueAt(t, 'obj.strain', tt, depth);
      cueAt(t, 'obj.release', tt + d * .97, depth);
      tt += d;
    }
    return tt;
  };
  /* tension bar: 10 segments filled in steps */
  const TB = M.TB = { v: 0 };
  let tbKey = -1, segEls = [];
  const drawBar = () => {
    const n = Math.round(TB.v);
    if (n === tbKey) return;
    tbKey = n;
    segEls.forEach((s, i) => s.setAttribute('fill', i < n ? (n >= 10 ? C.pink : n >= 7 ? C.gold : C.lime) : C.screen));
  };
  M.resetBar = v => { segEls = $$('#hud .seg'); TB.v = v; tbKey = -1; drawBar(); };
  M.bar = (t, at, v, d = .5) => t.to(TB, { v, duration: d, ease: 'none', onUpdate() {
    const prev = tbKey; drawBar();
    if (prev >= 0 && tbKey > prev && +gsap.getProperty('#hud', 'opacity') > .3) cue('meter.step', { intensity: tbKey / 10 });
  } }, at);
  M.sparkle = (t, at, x, y, r = 14, k = .7) => {
    cueAt(t, 'obj.sparkle', at, k);
    if (RM) return;
    $$('#fx .spk').forEach((s, i) => {
      const a = (i / 8) * Math.PI * 2 + .3, rr = r + (i % 2) * 5;
      t.fromTo(s, { x, y, opacity: 1 }, { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr, duration: .45, ease: 'steps(5)', immediateRender: false }, at);
      t.to(s, { opacity: 0, duration: .1, ease: 'steps(1)' }, at + .5);
    });
  };
  M.poof = (t, at, x, y, r = 10) => {
    if (RM) return;
    $$('#fx .pf').forEach((c, i) => {
      const a = (i / 8) * Math.PI * 2;
      t.fromTo(c, { x: x - 1, y: y - 1, opacity: 1 }, { x: x - 1 + Math.cos(a) * r, y: y - 1 + Math.sin(a) * r * .7, duration: .3, ease: 'steps(4)', immediateRender: false }, at);
      t.to(c, { opacity: 0, duration: .1, ease: 'steps(1)' }, at + .32);
    });
  };
  M.heal = (t, at) => {
    if (RM) return;
    $$('#heal .hp').forEach((h, i) => {
      const x = H.cx - 12 + i * 6, y0 = H.gy - 10 - (i % 2) * 6;
      t.fromTo(h, { x, y: y0, opacity: 1 }, { y: y0 - 18, duration: .8, ease: 'steps(6)', immediateRender: false }, at + i * .08);
      t.to(h, { opacity: 0, duration: .1, ease: 'steps(1)' }, at + i * .08 + .8);
    });
  };
  /* the white camera flash (#flashAll) */
  M.flash = (t, at) => t.fromTo('#flashAll', { opacity: .85 }, { opacity: 0, duration: .4, ease: RM ? 'none' : 'steps(4)', immediateRender: false }, at);
  /* zip a puppet in from x0 to x1 (lands at at + d), and out to x2 */
  M.zipIn = (t, p, at, x0, x1, d = .45) => { t.set(p.el, { opacity: 1 }, at); if (RM) { t.set(p, { x: x1 }, at); return; } t.fromTo(p, { x: x0 }, { x: x1, duration: d, ease: 'steps(6)', immediateRender: false }, at); };
  M.zipOut = (t, p, at, x2, d = .45) => { if (RM) { t.set(p.el, { opacity: 0 }, at); return; } t.to(p, { x: x2, duration: d, ease: 'steps(6)' }, at); t.set(p.el, { opacity: 0 }, at + d + .01); };
  /* topple a puppet over (lands at `at`), after a wobble of `wob` seconds */
  M.topple = (t, p, at, o = {}) => {
    if (RM) return;
    const w = o.wob ?? 1;
    for (let i = 0; i < Math.floor(w / .2); i++) t.set(p, { r: i % 2 ? -15 : 15 }, at - w + i * .2);
    t.set(p, { r: -15 }, at - .15);
    t.to(p, { r: o.deg ?? 90, x: '+=' + (o.dx ?? 6), duration: .3, ease: 'steps(3)' }, at);
  };
  M.setNight = v => { gsap.set('#dark', { opacity: v ? .38 : 0 }); gsap.set('#dawn', { opacity: 0 }); };
  M.toNight = (t, at, on, d = .6) => { t.to('#dark', { opacity: on ? .38 : 0, duration: d, ease: M.STEP(4) }, at); t.to('#dawn', { opacity: on ? 0 : .22, duration: d, ease: M.STEP(4) }, at); };
  let zzzT = null;
  M.zzzLoop = () => {
    if (zzzT) zzzT.kill();
    const all = $$('#zzz > path');
    gsap.set('#zzz', { opacity: 1 });
    if (RM) { gsap.set(all, { opacity: 1 }); return; }
    zzzT = gsap.timeline({ repeat: -1 });
    for (let i = 0; i < 3; i++) { const pair = all.slice(i * 2, i * 2 + 2); zzzT.set(pair, { opacity: 1 }, i * .5); zzzT.set(pair, { opacity: 0 }, i * .5 + 1.2); }
    zzzT.set({}, {}, 2.1);
  };
  M.stopZzz = () => { if (zzzT) { zzzT.kill(); zzzT = null; } gsap.set('#zzz', { opacity: 0 }); gsap.set('#zzz > path', { opacity: 0 }); };
  M.forgetZzz = () => { zzzT = null; };
  M.isZzz = c => c === zzzT;

  /* ---- crew ---- */
  M.walkTo = (t, at, i, x, d) => {
    const p = CR[i];
    if (RM) { t.set(p, { cx: x }, at); return; }
    t.set(p, { walk: 1 }, at); t.to(p, { cx: x, duration: d, ease: 'none' }, at); t.set(p, { walk: 0 }, at + d);
  };
  M.crewIn = i => {
    const p = CR[i], a = M.CREW_AT[i], t = gsap.timeline();
    t.set(p.el, { opacity: 1 });
    t.set(p, { cx: a.from, gy: a.y, f: a.f, jy: 0 });
    if (RM) { t.set(p, { cx: a.x }); t.fromTo(p.el, { opacity: 0 }, { opacity: 1, duration: .3 }); return t; }
    const d = Math.abs(a.x - a.from) / 60;
    M.walkTo(t, 0, i, a.x, d);
    cueAt(t, 'obj.hop', d);
    t.to(p, { jy: -4, duration: .12, ease: 'steps(2)' }, d);
    t.to(p, { jy: 0, duration: .12, ease: 'steps(2)' }, d + .12);
    return t;
  };
  M.crewOut = i => {
    const p = CR[i], a = M.CREW_AT[i], t = gsap.timeline();
    if (RM) { t.to(p.el, { opacity: 0, duration: .3 }); return t; }
    t.set(p, { f: -a.f });
    M.walkTo(t, 0, i, a.from, Math.abs(a.x - a.from) / 70);
    t.set(p.el, { opacity: 0 });
    return t;
  };
  M.hammerOnce = (t, i, at) => {
    const e = CR[i].el, tu = e.querySelector('.tu'), td = e.querySelector('.td'), bang = e.querySelector('.bang');
    t.set(tu, { opacity: 0 }, at); t.set(td, { opacity: 1 }, at);
    t.set(bang, { opacity: 1 }, at + .02); t.set(bang, { opacity: 0 }, at + .2);
    t.set(td, { opacity: 0 }, at + .28); t.set(tu, { opacity: 1 }, at + .28);
  };
  M.hammerLoop = (i, delay = 0) => {
    const t = gsap.timeline({ repeat: -1, repeatDelay: .5, delay });
    M.hammerOnce(t, i, 0);
    cueAt(t, 'obj.hit', .02);
    if (!RM) { t.to(CR[i], { jy: 1, duration: .05, ease: 'steps(1)' }, 0); t.to(CR[i], { jy: 0, duration: .05, ease: 'steps(1)' }, .12); }
    t.set({}, {}, .4);
    return t;
  };
  M.placeCrew = n => CR.forEach((p, i) => {
    const a = M.CREW_AT[i];
    Object.assign(p, { cx: a.x, gy: a.y, f: a.f, jy: 0, walk: 0 });
    gsap.set(p.el, { opacity: i < n ? 1 : 0 });
    gsap.set(p.el.querySelectorAll('.td,.bang'), { opacity: 0 });
    gsap.set(p.el.querySelector('.tu'), { opacity: 1 });
  });
  /* the hero's ambient life: blink + bob + tail wag (call from the scene's ambient hook) */
  M.heroIdle = amb => {
    amb(gsap.timeline({ repeat: -1, repeatDelay: 3.2 }).call(M.blink));
    if (RM) return;
    amb(gsap.timeline({ repeat: -1 }).set(H, { bob: 0 }, 0).set(H, { bob: 1 }, .5).set({}, {}, 1));
    amb(gsap.timeline({ repeat: -1 }).set('#tail', { y: 0 }, 0).set('#tail', { y: 1 }, .5).set({}, {}, 1));
  };
  return M;
}

/* ============================================================ CONTACT SHEET */
const sheet = () => {
  const pal = { K: C.ink, S: C.cyan, W: '#ffffff', B: C.cyan, H: C.pinkL, L: C.lime, G: C.gold, Y: C.goldL, P: C.pink, M: C.metal, R: C.red, V: C.violet, D: C.metal };
  const hero = P.hero().replace(/ opacity="0"/g, (m, i) => m).replace('class="eyes" data-k="open" opacity="0"', 'class="eyes" data-k="open"').replace('class="mouth" data-k="smile" opacity="0"', 'class="mouth" data-k="smile"');
  return [
    ['hero (smile)', `<g transform="translate(2 2)">${hero}</g>`], ['hero + cape + armour', `<g transform="translate(2 2)">${hero.replace('id="cape" opacity="0"', 'id="cape"').replace('id="armour" opacity="0"', 'id="armour"')}</g>`],
    ['crew', P.crew(0).replace('opacity="0"', '')], ['boss', spr(S.BOSS, { K: C.ink, M: C.metal, V: C.violet, L: C.violetL, Q: C.violetD })],
    ['trophy', spr(S.TROPHY, { K: C.ink, G: C.gold, Y: C.goldL, D: C.violetD })], ['heart + check', spr(S.HEART, { K: C.ink, P: C.pink }) + spr(S.CHECK, { K: C.lime }, 10, 0)],
    ['phone + textBox', spr(S.PHONE, pal) + `<g transform="translate(9 0)">${P.textBox(30)}</g>`], ['scooter', spr(S.SCOOTER, pal)], ['uncle', spr(S.UNCLE, { K: C.ink, H: C.skin, G: C.gold, Y: C.goldL })],
    ['camera', spr(S.CAMERA, pal)], ['bill + coin', spr(S.BILL, pal) + spr(S.COIN, pal, 10, 2)], ['sore buddy', spr(S.SORE, pal)], ['steps', spr(S.STEPS, { K: C.ink, B: C.brick })],
    ['cape / drooped', spr(S.CAPE, pal) + spr(S.CAPE_DROOP, { K: C.ink, G: C.grey }, 18, 0)], ['bro + barbell', spr(S.BRO, pal, 4, 4) + spr(S.BAR, pal, 0, 0)],
    ['spotter outline', spr(S.SPOT_OUT, { D: C.white })], ['tumbleweed', spr(S.WEED, { K: C.ink, B: C.brown, L: C.brownL })], ['star', spr(S.STAR, pal)],
    ['kart (8 weeks)', spr(S.KART, pal)], ['balloon (8 weeks)', spr(S.BALLOON, pal)], ['? block (8 weeks)', spr(S.QBLOCK, pal)], ['flag', spr(S.FLAG, pal)],
    ['scoreboard', P.scoreboard()], ['leaderboard (8 weeks)', P.leaderboard()], ['map path (8 weeks)', P.mapPath([[2, 20], [20, 8], [40, 18], [58, 4]])],
    ['scroll', `<g transform="translate(16 9)">${P.scroll()}</g>`], ['hud', P.hud()], ['menu', P.menu()], ['sign', P.sign()],
    ['labels', P.label('a', 0, 0, 40, 9, 'URGENT', C.pink) + P.label('b', 0, 12, 40, 9, 'PAID', C.limeD) + P.label('c', 0, 24, 50, 11, 'CONTROLLED', C.lime, C.white, { tc: C.ink })],
    ['pixel text', ptext('LEVEL UP!', 0, 0, C.gold, { s: 2, shadow: C.pinkD })]
  ];
};

/* ============================================================ ADDITIONS — batch 1 "Your first 8 weeks"
   (appended; nothing above changes behaviour). Stat HUD, race track + racer kart, traffic light, 2-line chart,
   pixel-line draw, calendar/day strip, marigold garland + floor mat, photo booth, glitch tear, quest log + streak,
   squat effort, and the sprites they need. */
Object.assign(S, {
  MINI: ['..KKKKKK..', '.KPPPPPPK.', 'KLLLLLLLLK', 'KPWKPPWKPK', 'KPKKPPKKPK', 'KPPPPPPPPK', 'KPPPKKPPPK', '.KKKKKKKK.'],
  CHIP: ['.K.K.K.', 'KKKKKKK', 'KBBBBBK', 'KBYBYBK', 'KBBBBBK', 'KKKKKKK', '.K.K.K.'],
  ENGINE: ['..K...K..', '.KMK.KMK.', 'KKKKKKKKK', 'KMMDMMDMK', 'KMMMMMMMK', 'KMKMKMKMK', 'KKKKKKKKK'],
  KART_OPEN: ['KKK..K....KKKKKK.', 'KRKKKKKKKKKRRRRRK', 'KRRRRRRRRRRRRRRRK', 'KRRWWRRRRRRRWWRRK', '.KKWWKKKKKKKWWKK.', '..KKK.......KKK..'],
  SMOKE: ['.GGG.', 'GGWGG', 'GGGGG', '.GGG.'],
  SPIKY: ['...K...K...K...K...', '..KVK.KVK.KVK.KVK..', '.KVVVKVVVKVVVKVVVK.', 'KVVVVVVVVVVVVVVVVVK', 'KVLLVKKVVVVVVKKVVVK', 'KVLVVVKKVVVVKKVVVVK',
    'KVVVVWWKVVVVKWWVVVK', 'KVVVVWKKVVVVKKWVVVK', 'KVVVVVVVVVVVVVVVVVK', 'KVVVVKKKKKKKKKVVVVK', 'KVVVKWKWKWKWKWKVVVK', 'KVVVVKKKKKKKKKVVVVK',
    'KQVVVVVVVVVVVVVVVQK', '.KQQVVVVVVVVVVVQQK.', '..KKQQQQQQQQQQQKK..', '....KKKKKKKKKKK....'],
  LEGS_X: ['.KKKKK....KKKKK.', 'KPPPPPKKKKPPPPPK', '.KKKPPPPPPPPKKK.', '...KKKKKKKKKK...'],
  BICEP: ['..KKKK...', '.KPPPPK..', 'KPPHPPPK.', 'KPHHPPPPK', 'KPPPPPPPK', '.KPPPPPKK', '..KKKKKPK', '......KK.'],
  SUN: ['.....Y......', '..Y.KKK.Y...', '...KGGGK....', 'Y.KGGGGGK.Y.', '.KGGYGGGGK..', 'KKKKKKKKKKKK'],
  TAPE: ['.KKKKKK...', 'KGGGGGGK..', 'KGGKKGGKKK', 'KGGKKGGYWY', 'KGGGGGGKKK', '.KKKKKK...'],
  HOURGLASS: ['KKKKK', 'KYYYK', '.KYK.', '..K..', '.K.K.', 'KYYYK', 'KKKKK'],
  CLOUD: ['...KKKK......', '..KGGGGK.KK..', '.KGGGGGGKGGK.', 'KGGGGGGGGGGGK', 'KGGGGGGGGGGGK', '.KKKKKKKKKKK.', '.....KY......', '....KY.......', '.....Y.......'],
  MOON_S: ['..KKK.', '.KYYK.', 'KYYK..', 'KYYK..', '.KYYKK', '..KKK.'],
  CTRL: ['.KKKKKKKKK.', 'KMMMMMMMMMK', 'KMKMMMMMRMK', 'KKKKMMMRMRK', 'KMKMMMMMRMK', '.KKKKKKKKK.'],
  CURSOR: ['K..', 'KK.', 'KGK', 'KK.', 'K..'],
  HEART_L: ['.KK.', 'KPPK', 'KPPP', '.KPK', '..KK', '...K'],
  HEART_R: ['KK.', 'PPK', 'PPK', 'PK.', 'K..', '...'],
  MULLET: ['...KKKKK....', '..KHHHHHK...', '.KHHHHHHHK..', '.KHSSSSSHK..', '.KHSKSKSHHK.', '.KHSSSSSHHHK', '..KSSRSSKHHK', '..KKSSSKKHHHK', '.KBBKKKBBKHHK', 'KBBBBBBBBBKKK', 'KBBBWBBBBBBK.', 'KBBBBBBBBBBK.'],
  MULLET_B: ['...KKKKK....', '..KHHHHHK...', '.KHHHHHHHK..', '.KHSSSSSHK..', '.KHSKSKSHHK.', '.KHSSSSSHHHHK', '..KSSRSSKHHHK', '..KKSSSKKKHHK', '.KBBKKKBBK.KK', 'KBBBBBBBBBK..', 'KBBBWBBBBBBK.', 'KBBBBBBBBBBK.'],
  BAT: ['.K', 'KW', 'KW', 'KW', 'KY', 'KY', 'KY', 'KY', 'KY', '.K'],
  CART: ['KKKKKKK.', 'KGGGGGKK', 'KGWWWGGK', 'KGWWWGGK', 'KGGGGGGK', 'KGGGGGGK', 'KKKKKKKK', '.K.K.K.K'],
  CONSOLE: ['....KKKKKKKK....', '....K......K....', 'KKKKKKKKKKKKKKKK', 'KMMMMMMMMMMMMMMK', 'KMKKKMMMMMMMRMMK', 'KMMMMMMMMMMRMRMK', 'KMMMMMMMMMMMMMMK', 'KKKKKKKKKKKKKKKK'],
  SAVE: ['KKKKKKK.', 'KBWWWBKK', 'KBWWWBBK', 'KBBBBBBK', 'KBKKKKBK', 'KBKWWKBK', 'KBKWWKBK', 'KKKKKKKK'],
  SHACKLE: ['.KKK.', 'K...K', 'K...K', 'K...K'],
  LOCK: ['KKKKKKK', 'KGGGGGK', 'KGGKGGK', 'KGGKGGK', 'KGGGGGK', 'KKKKKKK'],
  NEQ: ['.....R.', 'RRRRRRR', '....R..', 'RRRRRRR', '..R....'],
  SHOE: ['....KKK...', '...KWWK...', '..KWWWKKK.', 'KKWWWWWWWK', 'KRRRRRRRRK', 'KKKKKKKKKK'],
  CROWN: ['K..K..K', 'KGKGKGK', 'KGGGGGK', 'KGYGYGK', 'KKKKKKK'],
  LADDOO: ['..KK.KK...', '.KGGKGGK..', 'KKKKKKKKKK', '.KMMMMMMK.', '..KKKKKK..']
});
const MARI = '#ff8c1a';
Object.assign(P, {
  /* stat HUD: rows [label, colour] with unlabelled bars (no numbers); fill = #statF<i> (width in px, M.stat) */
  statHud(rows = [['SKILL', C.lime], ['STRENGTH', C.gold], ['MIRROR', C.cyan]], o = {}) {
    const x = o.x ?? 1, y = o.y ?? 1, w = o.w ?? 94, bx = x + 37, bw = x + w - 3 - bx;
    let s = pbox(x, y, w, rows.length * 7 + 3, C.panel, C.white);
    rows.forEach(([lab, col], i) => {
      const yy = y + 2 + i * 7;
      let ticks = ''; for (let k = 5; k < bw; k += 5) ticks += `M${bx + k} ${yy}h1v5h-1z`;
      s += ptext(lab, x + 3, yy, C.white) + `<rect x="${bx}" y="${yy}" width="${bw}" height="5" fill="${C.screen}"/>` +
        `<g class="statRow"><rect id="statF${i}" class="statF" x="${bx}" y="${yy}" width="0" height="5" fill="${col}"/><rect id="statS${i}" x="${bx}" y="${yy}" width="0" height="1" fill="#ffffff" opacity=".45"/></g>` +
        `<path fill="${C.panel}" opacity=".55" d="${ticks}"/>`;
    });
    return `<g id="statHud" data-bx="${bx}" data-bw="${bw}" data-y="${y + 2}">${s}</g>`;
  },
  /* the race track (road band y 66-101, kerbs + centre dashes in #trackScroll, period 24 px) */
  track() {
    let kt = '', kb = '', dash = '', post = '';
    for (let x = -48; x < 150; x += 8) { kt += `M${x} 64h4v2h-4z`; kb += `M${x + 4} 100h4v2h-4z`; }
    for (let x = -48; x < 150; x += 12) dash += `M${x} 82h6v1h-6z`;
    for (let x = -48; x < 150; x += 24) post += `M${x} 56h1v8h-1z`;
    return `<g id="track"><rect x="-300" y="64" width="696" height="38" fill="#1f1650"/><rect x="-300" y="66" width="696" height="1" fill="#2e2470"/>
    <g id="trackScroll"><path fill="${C.white}" d="${kt}"/><path fill="${C.red}" d="${kt}" transform="translate(4 0)"/><path fill="${C.white}" d="${kb}"/><path fill="${C.red}" d="${kb}" transform="translate(-4 0)"/>
    <path fill="${C.goldL}" opacity=".8" d="${dash}"/><path fill="${C.grey}" d="${post}"/></g></g>`;
  },
  /* a racer kart: open kart + mini muscle driver + DRIVER chip (#racerChip / #racerChipOn) + ENGINE block (#racerEng); 17 x 16, origin top-left */
  racer() {
    return `<g id="racer"><g id="racerEng">${spr(S.ENGINE, { K: C.ink, M: C.metal, D: C.violetL }, -2, 3)}</g>
    <g id="racerHead">${spr(S.MINI, HP, 3, 2)}<g id="racerChip">${spr(S.CHIP, { K: C.ink, B: C.cyan, Y: C.white }, 5, -5)}</g><g id="racerChipOn" opacity="0">${spr(S.CHIP, { K: C.ink, B: C.gold, Y: '#ffffff' }, 5, -5)}</g></g>
    ${spr(S.KART_OPEN, { K: C.ink, R: C.red, W: '#ffffff' }, 0, 10)}</g>`;
  },
  /* a traffic light (7 x 29): lamps #tlR #tlA #tlG (bright overlays, opacity 0..1) */
  trafficLight() {
    const lamp = (id, y, dim, on) => `<rect x="2" y="${y}" width="3" height="3" fill="${dim}"/><rect id="${id}" x="2" y="${y}" width="3" height="3" fill="${on}" opacity="0"/><rect class="tlGlow" x="1" y="${y - 1}" width="5" height="5" fill="${on}" opacity="0"/>`;
    return `<g id="tLight"><rect x="3" y="17" width="1" height="12" fill="${C.grey}"/>${pbox(0, 0, 7, 17, C.ink, C.metal)}${lamp('tlR', 2, '#5a1626', C.red)}${lamp('tlA', 7, '#5a4410', C.gold)}${lamp('tlG', 12, '#1c4a12', C.lime)}</g>`;
  },
  /* a rasterised pixel line through pts (class cls, revealed in order by M.drawPx); dash = [on, off] */
  pixLine(pts, fill, cls, dash) {
    const px = [];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      for (let x = x0; x < x1; x++) { const ya = Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)), yb = Math.round(y0 + (y1 - y0) * (x + 1 - x0) / (x1 - x0)); px.push([x, Math.min(ya, yb), Math.abs(yb - ya) + 1]); }
    }
    return px.map(([x, y, h], k) => (dash && k % (dash[0] + dash[1]) >= dash[0]) ? '' : `<rect class="${cls}" x="${x}" y="${y}" width="1" height="${h}" fill="${fill}" opacity="0"/>`).join('');
  },
  /* the 2-line trend chart (64 x 50, origin top-left): solid line (.lnA) rises first, dashed (.lnB) later; no numbers */
  chart2(o = {}) {
    const a = o.a || [[7, 38], [14, 27], [22, 20], [32, 16], [45, 14], [58, 13]], b = o.b || [[7, 39], [20, 38], [32, 35], [42, 29], [51, 21], [58, 16]];
    return `<g id="chart2">${pbox(0, 0, 64, 50, C.panel, C.white)}${ptext(o.title || 'ILLUSTRATION', 32, 2, C.gold, { anchor: 'middle' })}
    <rect x="6" y="9" width="1" height="31" fill="${C.grey}"/><rect x="6" y="39" width="54" height="1" fill="${C.grey}"/>
    ${P.pixLine(a, C.lime, 'lnA')}${P.pixLine(b, C.cyan, 'lnB', [2, 1])}
    <rect x="7" y="43" width="5" height="2" fill="${C.lime}"/>${ptext(o.la || 'SKILL', 14, 42, C.white)}
    <rect x="35" y="43" width="2" height="2" fill="${C.cyan}"/><rect x="38" y="43" width="2" height="2" fill="${C.cyan}"/>${ptext(o.lb || 'SIZE', 42, 42, C.white)}</g>`;
  },
  /* a pixel calendar page (26 x 25, origin top-left) */
  calendar(title = 'WEEK') {
    let cells = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cells += `<rect x="${3 + c * 5}" y="${11 + r * 4}" width="4" height="3" fill="${(r * 4 + c) % 5 ? '#d8d3f5' : C.pinkL}"/>`;
    return pbox(0, 2, 26, 23, C.white, C.ink) + `<rect x="1" y="3" width="24" height="7" fill="${C.red}"/>` + ptext(title, 13, 4, C.white, { anchor: 'middle', shadow: false }) +
      `<rect x="6" y="0" width="2" height="4" fill="${C.ink}"/><rect x="18" y="0" width="2" height="4" fill="${C.ink}"/>` + cells;
  },
  /* a strip of day boxes ['MON','TUE','WED'] (13 x 9 each, 1 px apart); each box in g.day */
  /* day boxes 9 tall, all as wide as the widest name needs (MON is 14 px of text: a fixed 13 px box clipped it) */
  days: (list = ['MON', 'TUE', 'WED']) => { const bw = Math.max(13, ...list.map(d => textW(d) + 4)); return list.map((d, i) => `<g class="day">${pbox(i * (bw + 1), 0, bw, 9, C.white, C.ink)}${ptext(d, i * (bw + 1) + bw / 2, 2, C.ink, { anchor: 'middle', shadow: false })}</g>`).join(''); },
  /* a sagging marigold garland from x0 to x1 at y (family-function decor) */
  garland(x0 = 0, x1 = 96, y = 24, sag = 6) {
    let a = '', b = '', l = '';
    for (let x = x0, k = 0; x <= x1; x += 2, k++) {
      const yy = Math.round(y + sag * Math.sin(Math.PI * (x - x0) / (x1 - x0)));
      (k % 2 ? b += `M${x} ${yy}h2v2h-2z` : a += `M${x} ${yy}h2v2h-2z`);
      if (k % 8 === 4) { for (let j = 1; j < 4; j++) ((j % 2) ? a += `M${x} ${yy + j * 2}h2v2h-2z` : b += `M${x} ${yy + j * 2}h2v2h-2z`); l += `M${x} ${yy + 8}h2v1h-2zM${x + 1} ${yy + 9}h1v1h-1z`; }
    }
    return `<path fill="${MARI}" d="${a}"/><path fill="${C.gold}" d="${b}"/><path fill="${C.limeD}" d="${l}"/>`;
  },
  /* a striped floor mat (dhurrie), w x 6 at (x, y) */
  mat(x = 10, y = 96, w = 76) {
    return `<rect x="${x}" y="${y + 1}" width="${w}" height="6" fill="${C.ink}"/><rect x="${x}" y="${y}" width="${w}" height="2" fill="${C.red}"/><rect x="${x}" y="${y + 2}" width="${w}" height="1" fill="${C.gold}"/>
    <rect x="${x}" y="${y + 3}" width="${w}" height="2" fill="${C.pinkD}"/><rect x="${x}" y="${y + 5}" width="${w}" height="1" fill="${C.gold}"/>` +
      Array.from({ length: 3 }, (_, i) => `<rect x="${x - 2}" y="${y + i * 2}" width="1" height="1" fill="${C.white}"/><rect x="${x + w + 1}" y="${y + i * 2}" width="1" height="1" fill="${C.white}"/>`).join('');
  },
  /* photo-booth curtains + sign (full width, top y) */
  photoBooth(y = 24, label = 'PHOTO') {
    let f = '';
    for (let x = 0; x < 12; x += 3) f += `M${x} ${y}h1v${100 - y}h-1zM${95 - x} ${y}h1v${100 - y}h-1z`;
    return `<g id="booth"><rect x="-300" y="${y}" width="312" height="${100 - y}" fill="${C.pinkD}"/><rect x="84" y="${y}" width="312" height="${100 - y}" fill="${C.pinkD}"/><path fill="#8e1d5c" d="${f}"/>
    ${pbox(28, y - 9, 40, 10, C.panel, C.gold)}${ptext(label, 48, y - 7, C.gold, { anchor: 'middle' })}</g>`;
  },
  /* a photo frame w x h (origin top-left) with a coloured backdrop */
  photo: (w = 30, h = 34, fill = C.screen) => pbox(0, 0, w, h, C.white, C.ink) + `<rect x="2" y="2" width="${w - 4}" height="${h - 8}" fill="${fill}"/>`,
  /* glitch tear bars (#glitch > rect.gl, placed by M.glitch) */
  glitch: (n = 6) => `<g id="glitch">${Array.from({ length: n }, (_, i) => `<rect class="gl" x="0" y="0" width="10" height="2" fill="${[C.cyan, C.pink, C.white][i % 3]}" opacity="0"/>`).join('')}</g>`,
  /* a quest log (w x h) with empty rows that fill in: .qrow > .qbox .qtick .qtxt */
  questLog(title = 'QUEST LOG', rows = ['SHOW UP', 'LOG SESSION', 'PRACTISE'], o = {}) {
    const x = o.x ?? 0, y = o.y ?? 0, w = o.w ?? 60;
    return `<g id="quest">${pbox(x, y, w, 18 + rows.length * 12, C.panel, C.white)}<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="12" fill="${C.violetD}"/>
    ${ptext(title, x + w / 2, y + 4, C.gold, { anchor: 'middle' })}
    ${rows.map((r, i) => { const yy = y + 17 + i * 12; return `<g class="qrow"><rect class="qcur" x="${x + 1}" y="${yy - 3}" width="${w - 2}" height="11" fill="${C.violetD}" opacity="0"/>
      ${pbox(x + 3, yy - 1, 7, 7, C.screen, C.white, { shadow: false })}<g class="qtick" opacity="0">${spr(S.CHECK, { K: C.lime }, x + 3, yy - 1)}</g>
      <g class="qtxt" opacity="0">${ptext(r, x + 12, yy, C.white)}</g><rect class="qdash" x="${x + 12}" y="${yy + 4}" width="${w - 16}" height="1" fill="${C.grey}" opacity=".6"/></g>`; }).join('')}</g>`;
  },
  /* a streak of n calendar squares (6 x 6, 1 px apart): .sq */
  streak: (n = 12) => Array.from({ length: n }, (_, i) => `<rect class="sq" x="${i * 7}" y="0" width="6" height="6" fill="${C.screen}" stroke="${C.ink}" stroke-width=".5"/>`).join('')
});

function use2(ctx) {
  const M = use(ctx);
  const { gsap, RM, $, $$, cue } = ctx;
  const { H, SQ } = M;
  /* ---- stat HUD (P.statHud): bar fills in whole pixels, a coin blip on each rise ---- */
  const ST = M.ST = [];
  let stEls = [];
  const drawStat = (i, silent) => {
    const s = ST[i], w = Math.max(0, Math.min(s.max, Math.round(s.v)));
    if (w === s.k) return;
    const up = s.k >= 0 && w > s.k;
    s.k = w;
    stEls[i][0].setAttribute('width', w); stEls[i][1].setAttribute('width', w);
    if (up && !silent && +gsap.getProperty('#statHud', 'opacity') > .3) cue('obj.tick', { intensity: .35 + .2 * i });
  };
  M.resetStats = vals => {
    const hud = $('#statHud'); if (!hud) return;
    const bw = +hud.dataset.bw;
    stEls = vals.map((_, i) => [$('#statF' + i), $('#statS' + i)]);
    vals.forEach((v, i) => { ST[i] = { v, k: -1, max: bw }; drawStat(i, true); });
  };
  M.stat = (t, at, i, v, d = .3) => t.to(ST[i], { v, duration: RM ? .01 : d, ease: 'none', onUpdate: () => drawStat(i) }, at);
  M.statXY = i => { const hud = $('#statHud'); return { x: +hud.dataset.bx + ST[i].v, y: +hud.dataset.y + i * 7 + 2 }; };
  /* ---- reveal a pixel line (P.pixLine) in order over d seconds ---- */
  M.drawPx = (t, sel, at, d) => {
    const els = $$(sel), n = els.length;
    if (RM) { t.set(els, { opacity: 1 }, at); return; }
    const k = Math.max(1, Math.round(d / .05));
    for (let j = 0; j < k; j++) t.set(els.slice(Math.floor(j * n / k), Math.floor((j + 1) * n / k)), { opacity: 1 }, at + j * d / k);
  };
  /* ---- effort for the strain layer (squats, revs, pumps): M.EFF.v 0..1, read it in tick() ---- */
  const EFF = M.EFF = { v: 0 };
  /* a squat: dip + effort; obj.strain at `at`, obj.release just before at + d; returns the end time */
  M.squat = (t, at, d = .8, depth = 1) => {
    M.cueAt(t, 'obj.strain', at, depth);
    t.to(EFF, { v: depth, duration: d * .45, ease: 'power1.in' }, at);
    if (!RM) {
      t.to(SQ, { sx: 1.12, sy: .8, duration: d * .4, ease: 'steps(3)' }, at);
      t.to(SQ, { sx: 1, sy: 1, duration: d * .3, ease: 'steps(2)' }, at + d * .55);
    }
    t.to(EFF, { v: 0, duration: d * .3, ease: 'none' }, at + d * .55);
    M.cueAt(t, 'obj.release', at + d * .85, depth);
    return at + d;
  };
  /* ---- a looping scroll of puppet p (x 0 → -period) for d seconds at `speed` px/s ---- */
  M.scrollLoop = (t, p, at, d, period = 24, speed = 40) => {
    if (RM) return;
    const one = period / speed, n = Math.max(1, Math.round(d / one));
    t.fromTo(p, { x: 0 }, { x: -period, duration: one, ease: 'none', repeat: n - 1, immediateRender: false }, at);
    t.set(p, { x: 0 }, at + n * one);
  };
  /* ---- glitch tears: the .gl bars jump to pseudo-random rows every 0.1 s for d seconds ---- */
  M.glitch = (t, at, d, y0 = 30, y1 = 100, seed = 7) => {
    const els = $$('#glitch .gl');
    if (RM) { t.set(els, { opacity: 0 }, at); return; }
    let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let k = 0; k < Math.round(d / .1); k++) els.forEach((e, i) => {
      const on = rnd() < .55;
      t.set(e, { attr: { x: Math.round(-4 + rnd() * 80), y: Math.round(y0 + rnd() * (y1 - y0)), width: Math.round(8 + rnd() * 30), height: 1 + (i % 2) }, opacity: on ? .5 : 0 }, at + k * .1);
    });
    t.set(els, { opacity: 0 }, at + d);
  };
  /* ---- screen-sized gags (M.lens). On drag / quiz beats the dock squeezes the 96 x 118 drawing to a small box in the
     middle of a much wider strip, so a gag drawn at drawing scale ends up a few dozen pixels tall. A lens is a <g>
     (put it late in the markup, pointer-events="none") whose LOCAL box (0,0)-(w,h) is fitted every tick into the
     largest of its candidate regions, in drawing units; 'L' / 'R' / 'T' = the visible stage edge (beside / above the
     viewBox when squeezed). Scale k = clamp(best fit, kMin, kMax), snapped to 0.1. Children stay normal puppets in
     local units, so pop / slam / unpop work unchanged. L.on = 0 skips the per-tick fit (set it per beat). ---- */
  const LENSES = M.LENSES = [];
  M.lens = (sel, o) => { const L = Object.assign({ el: $(sel), w: 40, h: 30, regions: [], kMin: 1, kMax: 3, pad: .92, ax: .5, ay: .5, on: 1, key: '', tx: 0, ty: 0, k: 1 }, o); LENSES.push(L); return L; };
  M.visRect = () => {
    const svg = $('#scene'), m = svg && svg.getScreenCTM && svg.getScreenCTM();
    if (!m || !m.a) return null;
    const st = ($('#stage') || document.body).getBoundingClientRect(), tp = $('#top'), top = tp ? tp.getBoundingClientRect().bottom : st.top;
    return { l: (st.left - m.e) / m.a, r: (st.right - m.e) / m.a, t: (top - m.f) / m.d, px: m.a };
  };
  M.placeLens = (L, V) => {
    V = V || M.visRect(); if (!V) return L;
    let best = null;
    for (const g of L.regions) {
      const x0 = g.x0 === 'L' ? V.l + 2 : Math.max(g.x0, V.l + 2), x1 = g.x1 === 'R' ? V.r - 2 : Math.min(g.x1, V.r - 2);
      const y0 = g.y0 === 'T' ? V.t + 2 : Math.max(g.y0, V.t + 2), y1 = g.y1;
      const k = Math.min((x1 - x0) * L.pad / L.w, (y1 - y0) * L.pad / L.h);
      if (!best || k > best.k) best = { k, x0, x1, y0, y1 };
    }
    if (!best) return L;
    const k = Math.floor(Math.min(L.kMax, Math.max(L.kMin, best.k)) * 10) / 10;
    const tx = Math.round(best.x0 + (best.x1 - best.x0 - L.w * k) * L.ax), ty = Math.round(best.y0 + (best.y1 - best.y0 - L.h * k) * L.ay);
    const key = `${tx}|${ty}|${k}`;
    if (key !== L.key) { L.key = key; L.tx = tx; L.ty = ty; L.k = k; L.el.setAttribute('transform', `translate(${tx} ${ty}) scale(${k})`); }
    return L;
  };
  /* drawing coordinates of a lens-local point (for sparkles / poofs placed in world space) */
  M.lensXY = (L, x, y) => { M.placeLens(L); return [L.tx + x * L.k, L.ty + y * L.k]; };
  const tick1 = M.tick;
  M.tick = () => {
    if (LENSES.some(L => L.on)) { const V = M.visRect(); if (V) LENSES.forEach(L => { if (L.on) M.placeLens(L, V); }); }
    tick1();
  };
  return M;
}
const sheet2 = () => {
  const pal = { K: C.ink, S: C.cyan, W: '#ffffff', B: C.cyan, H: C.pinkL, L: C.lime, G: C.gold, Y: C.goldL, P: C.pink, M: C.metal, R: C.red, V: C.violet };
  const show = s => s.replace(/ opacity="0"/g, '');
  return sheet().concat([
    ['stat HUD (8 weeks)', `<g transform="scale(.62)">${P.statHud().replace('width="0" height="5"', 'width="20" height="5"')}</g>`],
    ['racer kart (8 weeks)', `<g transform="translate(4 8)">${P.racer()}</g>`],
    ['traffic light', show(P.trafficLight())],
    ['2-line chart (8 weeks)', `<g transform="scale(.8)">${show(P.chart2())}</g>`],
    ['calendar + days', P.calendar('WEEK') + `<g transform="translate(28 8)">${P.days(['MON', 'TUE'])}</g>`],
    ['garland + mat', `<g transform="scale(.6)">${P.garland(0, 70, 2, 6)}${P.mat(4, 26, 62)}</g>`],
    ['spiky boss', spr(S.SPIKY, { K: C.ink, V: C.violet, L: C.violetL, Q: C.violetD, W: '#ffffff' })],
    ['sit legs + ladoo', spr(S.LEGS_X, HP) + spr(S.LADDOO, { K: C.ink, G: MARI, M: C.metal }, 20, 0)],
    ['bicep + hourglass', spr(S.BICEP, HP) + spr(S.HOURGLASS, { K: C.ink, Y: C.goldL }, 14, 0)],
    ['sun + tape', spr(S.SUN, { K: C.ink, G: C.gold, Y: C.goldL }) + spr(S.TAPE, { K: C.ink, G: C.gold, Y: C.goldL, W: '#ffffff' }, 14, 0)],
    ['cloud + moon', spr(S.CLOUD, { K: C.ink, G: C.grey, Y: C.gold }) + spr(S.MOON_S, { K: C.ink, Y: C.goldL }, 16, 0)],
    ['controller + cursor', spr(S.CTRL, pal) + spr(S.CURSOR, pal, 14, 0)],
    ['mullet cricketer', spr(S.MULLET, { K: C.ink, H: C.brown, S: C.skin, R: C.red, B: '#2a5bd7', W: '#ffffff' }) + spr(S.BAT, { K: C.ink, W: '#ffffff', Y: C.goldL }, 14, 2)],
    ['cart + console', spr(S.CART, pal) + spr(S.CONSOLE, pal, 10, 0)],
    ['save + lock + crown', spr(S.SAVE, pal) + spr(S.SHACKLE, pal, 11, -1) + spr(S.LOCK, pal, 10, 3) + spr(S.CROWN, pal, 20, 2)],
    ['heart halves + neq + shoe', spr(S.HEART_L, pal) + spr(S.HEART_R, pal, 5, 0) + spr(S.NEQ, pal, 10, 0) + spr(S.SHOE, pal, 0, 8)],
    ['quest log + streak', `<g transform="scale(.55)">${show(P.questLog())}<g transform="translate(0 56)">${P.streak(8)}</g></g>`],
    ['photo booth', `<g transform="scale(.4)">${P.photoBooth(12)}</g>`]
  ]);
};

(window.ReelKit = window.ReelKit || {}).arcade = { id: 'arcade', C, parts: P, sprites: S, use: use2, sheet: sheet2 };
})();
