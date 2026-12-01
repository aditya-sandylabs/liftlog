/* LiftLog live reel — ARCADE scene for lesson "start-first-8-weeks" (narration v1, batch 1).
   Built on the arcade SCENE KIT (../kit/kit.js, catalogue ../KIT.md). The lesson plays as a new game: WEEK 1 title
   screen, a stat HUD (SKILL / STRENGTH / MIRROR, unlabelled bars), World 1-1 kart race where DRIVER power-ups
   straighten a wobbly racing line (the showpiece), the SORENESS boss that shrinks with every repeat, the PUMP
   balloon in a photo booth, a laggy WEEK 6, a level map whose XP coins shrink, the quest log, boss round and
   STAGE CLEAR. Scene s = voice s (lines end to end, 0.3 s gap); 11 joke gags, each key frame on its word. */
(() => {
'use strict';
const K = ReelKit.arcade, P = K.parts, S = K.sprites, C = K.C;
const { spr, ptext, pbox, mirror, textW } = P;
const PAL = { K: C.ink, S: C.cyan, W: '#ffffff', B: C.cyan, H: C.pinkL, L: C.lime, G: C.gold, Y: C.goldL, P: C.pink, M: C.metal, R: C.red, V: C.violet };
const HP = P.HP;
const SPR = (id, rows, pal = PAL, extra = '', x = 0, y = 0) => `<g id="${id}" opacity="0">${spr(rows, pal, x, y)}${extra}</g>`;
/* a label centred on its origin (puppet-ready), hidden */
const CL = (id, text, fill, o = {}) => {
  const s = o.s || 1, w = textW(text) * s + 6, h = 5 * s + 4;
  return P.label(id, -Math.ceil(w / 2), -Math.ceil(h / 2), w, h, text, fill, o.bd || C.white, { hidden: true, tc: o.tc, s });
};
const ITEMS = {
  show: { rows: S.SHOE, pal: { K: C.ink, W: '#ffffff', R: C.red }, x: 0, y: 2 },
  log: { rows: S.BILL, pal: { K: C.ink, W: '#ffffff' }, x: 1, y: 0 },
  practise: { rows: S.DB_HEAVY, pal: { K: C.ink, G: C.gold, Y: C.goldL }, x: -1, y: 2 },
  perfect: { rows: S.CROWN, pal: { K: C.ink, G: C.gold, Y: C.goldL }, x: 1, y: 2 }
};
const itemRows = k => spr(ITEMS[k].rows, ITEMS[k].pal, ITEMS[k].x, ITEMS[k].y);
const ROWOF = { show: 0, log: 1, practise: 2 };
/* the hero as a small still sprite (mirror reflection, photos) */
const heroStill = (eyes = 'open', mouth = 'smile') => spr(S.HERO, HP) + spr(S.EYES[eyes][1], HP, 0, S.EYES[eyes][0]) + spr(S.MOUTHS[mouth][1], HP, 0, S.MOUTHS[mouth][0]);
const MAP = [[6, 96], [12, 93], [18, 90], [24, 87], [30, 84], [42, 76], [56, 65], [72, 52], [88, 36]];
const COIN_S = [2, 2, 2, 2, 2, 1.5, 1.1, .8, .6];
const BOSS_PAL = { K: C.ink, V: C.violet, L: C.violetL, Q: C.violetD, W: '#ffffff' };
const MULLET_PAL = { K: C.ink, H: C.brown, S: C.skin, R: C.red, B: '#2a5bd7', W: '#ffffff' };
const SIL = { K: C.ink, H: '#3a2f78', S: '#3a2f78', R: '#3a2f78', B: '#3a2f78', W: '#3a2f78' };

const LB = `<g id="lb" opacity="0">${pbox(0, 0, 72, 36, C.panel, C.gold)}${ptext('RANKS', 36, 3, C.gold, { anchor: 'middle' })}
  <g transform="translate(3 11)">${spr(S.MINI, HP)}</g>${ptext('YOU', 15, 13, C.white)}${ptext('WEEK 8', 29, 13, C.lime)}<rect id="lbB0" x="55" y="13" width="0" height="5" fill="${C.lime}"/>
  <g id="avQ" transform="translate(1 22)">${spr(S.MULLET, SIL, 0, 0)}</g><g id="avM" opacity="0" transform="translate(1 22)"><g id="avMa">${spr(S.MULLET, MULLET_PAL)}</g><g id="avMb" opacity="0">${spr(S.MULLET_B, MULLET_PAL)}</g></g>
  ${ptext('???', 15, 26, C.white)}${ptext('YEAR 8', 29, 26, C.cyan)}<rect id="lbB1" x="55" y="26" width="0" height="5" fill="${C.cyan}"/></g>`;

const WORLD = `
${P.sky()}
${P.ground()}
<g id="setTrack" opacity="0">${P.track()}</g>
<rect id="tint" x="-300" y="-400" width="696" height="900" fill="#6b4a1a" opacity="0"/>
<g id="setHook" opacity="0">
  <g id="ttl">${ptext('WEEK 1', 48, 30, C.gold, { anchor: 'middle', s: 2, shadow: C.pinkD })}</g>
  <g id="press">${ptext('PRESS START', 48, 46, C.white, { anchor: 'middle' })}</g>
  <g id="mirror" opacity="0">${pbox(0, 0, 26, 44, '#8fe3f2', C.gold)}<rect x="2" y="2" width="22" height="40" fill="#5cc6dc"/>
    <path fill="#c8f6ff" opacity=".6" d="M4 4h2v1h-2zM4 5h1v3h-1zM19 30h2v1h-2z"/><g transform="translate(4 16) scale(1.1)">${spr(mirror(S.HERO), HP)}${spr(mirror(S.EYES.open[1]), HP, 0, S.EYES.open[0])}${spr(mirror(S.MOUTHS.smile[1]), HP, 0, S.MOUTHS.smile[0])}</g>
    <rect x="11" y="44" width="4" height="12" fill="${C.goldD}"/><rect x="6" y="55" width="14" height="2" fill="${C.goldD}"/></g>
</g>
<g id="setSore" opacity="0">${P.spot()}<g id="garland">${P.garland(-6, 102, 25, 6)}</g><g id="mat">${P.mat(16, 99, 66)}</g></g>
<g id="setSwell" opacity="0">${P.photoBooth(34)}
  <g id="trendL">${P.pixLine([[4, 60], [16, 59], [24, 61], [34, 57], [44, 58], [54, 54], [64, 55], [74, 51], [92, 48]], C.lime, 'tr', [3, 1])}</g>
  <g id="ph0" opacity="0">${P.photo(30, 36, '#4a3d90')}<rect id="ph0dull" x="2" y="2" width="26" height="28" fill="#6fa58a" opacity="0"/><g transform="translate(7 10) scale(1)">${heroStill()}</g>${ptext('WK 1', 15, 30, C.ink, { anchor: 'middle', shadow: false })}</g>
  <g id="ph1" opacity="0">${P.photo(30, 36, '#4a3d90')}<rect id="ph1warm" x="2" y="2" width="26" height="28" fill="${C.gold}" opacity="0"/><rect id="ph1flash" x="0" y="0" width="30" height="36" fill="#fff" opacity="0"/><g transform="translate(7 10) scale(1)">${heroStill('happy', 'smile')}</g>${ptext('WK 2', 15, 30, C.ink, { anchor: 'middle', shadow: false })}</g>
  <g id="tube" opacity="0">${spr(['KKKKKKKKKKKKKKKKKK', 'KDDDDDDDDDDDDDDDDK', 'KKKKKKKKKKKKKKKKKK'], { K: C.ink, D: '#8aa69a' })}<g id="tubeOn">${spr(['..................', '.WWWWWWWWWWWWWWWW.'], { W: '#eafff4' })}<rect x="-2" y="3" width="22" height="3" fill="#eafff4" opacity=".25"/></g></g>
  <g id="bulbs" opacity="0">${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 4}" y="${i % 2}" width="1" height="2" fill="${C.ink}"/><rect class="bulb" x="${i * 4 - 1}" y="${2 + (i % 2)}" width="3" height="3" fill="${[C.red, C.gold, C.cyan, C.pink][i % 4]}" opacity=".35"/>`).join('')}<path fill="${C.ink}" d="M0 0h30v1h-30z"/></g>
</g>
<g id="setMap" opacity="0"><g id="mapP">${P.mapPath(MAP)}</g>${MAP.map((_, i) => SPR('mc' + i, S.COIN)).join('')}${LB}</g>
<g id="setQuiz" opacity="0">${P.boss({ label: 'BOSS' })}</g>
<g id="setEnd" opacity="0">
  <g id="clear">${ptext('STAGE', 48, 34, C.lime, { anchor: 'middle', s: 2, shadow: C.ink })}${ptext('CLEAR!', 48, 46, C.gold, { anchor: 'middle', s: 2, shadow: C.pinkD })}</g>
  <g id="wk8">${CL('wk8L', 'WEEK 8', C.violetD, { bd: C.gold, tc: C.gold })}</g>
  <g id="cont">${ptext('CONTINUE?', 48, 106, C.white, { anchor: 'middle' })}</g>
  ${[0, 1, 2].map(i => SPR('st' + i, S.STAR)).join('')}
</g>
<g id="setQuest" opacity="0">${P.questLog('QUEST LOG', ['SHOW UP', 'LOG SESSION', 'PRACTISE'], { x: 34, y: 26, w: 58 })}
  <g id="streakG" transform="translate(35 86)">${P.streak(8)}</g>
  <g id="streakL">${SPR('flameS', S.FLAME, { P: C.pink, G: C.gold, Y: C.goldL })}${CL('strkL', 'STREAK +1', C.pink)}</g>
</g>
${SPR('soreMini', S.SORE)}
${SPR('boss2', S.SPIKY, BOSS_PAL)}
${SPR('legsB', S.LEGS_X, { K: C.ink, P: C.violet })}
${CL('bName', 'SORENESS', C.violetD, { bd: C.violetL })}${CL('bHp1', 'WEEK 1', C.pinkD)}${CL('bHp2', 'FAMILIAR', C.lime, { tc: C.ink })}
${SPR('wave', ['.GG', '..G', '..G', '..G', '.GG'], { G: C.gold })}
<g id="trail">${Array.from({ length: 9 }, (_, i) => `<rect class="trl" x="0" y="0" width="2" height="2" fill="${i % 2 ? C.pink : C.cyan}" opacity="0"/>`).join('')}</g>
${[0, 1, 2].map(i => `<g id="pu${i}" opacity="0">${spr(S.QBLOCK, PAL, -4, -4)}${ptext(['SETUP', 'BALANCE', 'PATH'][i], 0, -11, C.gold, { anchor: 'middle' })}</g>`).join('')}
${P.trafficLight()}
${P.racer()}
${[0, 1, 2].map(i => SPR('smk' + i, S.SMOKE, { G: C.grey, W: C.white })).join('')}
<g id="spd" opacity="0">${spr(['WWWWWW......', '............', '..WWWWWWWW..', '............', 'WWWW........'], { W: C.white })}</g>
<g id="grp" opacity="0">${[0, 1, 2, 3, 4].map(i => `<g class="gh" transform="translate(${i * 11} 0)">${spr(S.MINI, i === 2 ? HP : { K: C.ink, P: C.grey, L: C.metal, W: '#ffffff', R: C.ink })}</g>`).join('')}</g>
<g id="chartW" opacity="0">${P.chart2()}</g>
<g id="cal" opacity="0">${P.calendar('MY WEEK')}</g>
${CL('flashB', 'FLASHBACK', '#6b4a1a', { bd: C.goldL, tc: C.goldL })}
${CL('drvUp', 'DRIVER UP!', C.gold, { tc: C.ink })}${CL('chipTag', 'DRIVER', C.cyanD)}${CL('same', 'SAME', C.violetD, { bd: C.grey })}
${P.glitch(8)}
${CL('wk6', 'WEEK 6', C.pinkD, { s: 2 })}${CL('wk6ok', 'TREND UP', C.lime, { tc: C.ink })}
<g id="moonI" opacity="0"><g transform="scale(1.5)">${spr(S.MOON_S, { K: C.ink, Y: C.goldL }, -3, -3)}</g>${ptext('SLEEP', -7, -2, C.goldL, { anchor: 'end' })}</g>
<g id="cloudI" opacity="0"><g transform="scale(1.2)">${spr(S.CLOUD, { K: C.ink, G: C.metal, Y: C.gold }, -6, -4)}</g>${ptext('STRESS', -9, -2, C.metal, { anchor: 'end' })}</g>
<g id="tArrow" opacity="0">${P.pixLine([[4, 66], [14, 62], [22, 64], [32, 57], [42, 58], [52, 51], [62, 52], [72, 45], [84, 40]], C.lime, 'ta')}<g id="tHead" opacity="0">${spr(['..L', '.LL', 'LLL'], { L: C.lime }, 83, 37)}</g></g>
<g id="hero0">${P.hero()}</g>
${SPR('legsH', S.LEGS_X, HP)}
${SPR('lad', S.LADDOO, { K: C.ink, G: '#ff8c1a', M: C.metal })}
${SPR('bicep', S.BICEP, HP)}
<g id="pump" opacity="0">${spr(S.QBLOCK, PAL, -4, -4)}${ptext('PUMP!', 0, -11, C.pink, { anchor: 'middle' })}</g>
<g id="tempI" opacity="0">${spr(S.HOURGLASS, { K: C.ink, Y: C.goldL }, -2, -3)}${ptext('TEMP', 0, 6, C.gold, { anchor: 'middle' })}</g>
${SPR('camPh', S.PHONE)}
${[0, 1, 2].map(i => `<g id="cd${i}" opacity="0">${pbox(-12, -13, 24, 26, C.panel, C.white)}${[
    spr(S.BICEP, HP, -5, -10),
    spr(S.SUN, { K: C.ink, G: C.gold, Y: C.goldL }, -6, -10) + spr(S.SORE, PAL, -4, -3),
    spr(S.TAPE, { K: C.ink, G: C.gold, Y: C.goldL, W: '#ffffff' }, -5, -8)][i]}${ptext('1/?', 0, 6, C.gold, { anchor: 'middle' })}</g>`).join('')}
<g id="cdS" opacity="0">${pbox(-6, -6, 12, 12, C.white, C.ink)}${ptext('1', 0, -2, C.ink, { anchor: 'middle', shadow: false })}</g>
<g id="neq" opacity="0">${spr(S.NEQ, PAL, -3, -2)}</g>
${SPR('gCtrl', S.CTRL, PAL)}
<g id="gPhone" opacity="0">${spr(S.PHONE, PAL, -3, -5)}</g>
${CL('wrongPin', 'WRONG PIN!', C.red)}
${SPR('gStar', S.STAR, PAL)}
<g id="quitBox" opacity="0">${pbox(-24, -13, 48, 26, C.panel, C.white)}${ptext('QUIT?', 0, -9, C.gold, { anchor: 'middle' })}
  <rect id="qNoHi" x="3" y="1" width="17" height="9" fill="${C.pinkD}" opacity="0"/>${ptext('YES', -10, 3, C.white, { anchor: 'middle' })}${ptext('NO', 12, 3, C.white, { anchor: 'middle' })}
  <g id="qCur">${spr(S.CURSOR, PAL, -21, 3)}</g></g>
${CL('gProg', 'PROGRAM', C.violet)}
<g id="chatPh" opacity="0">${pbox(-9, -14, 18, 28, C.ink, C.metal)}<rect x="-7" y="-11" width="14" height="20" fill="${C.cyanD}"/>
  <g id="dots">${pbox(-6, -9, 12, 7, C.white, C.ink, { shadow: false })}<rect class="dt" x="-3" y="-6" width="1" height="1" fill="${C.ink}"/><rect class="dt" x="0" y="-6" width="1" height="1" fill="${C.ink}"/><rect class="dt" x="3" y="-6" width="1" height="1" fill="${C.ink}"/></g>
  <g id="hL" opacity="0">${spr(S.HEART_L, PAL, -4, 0)}</g><g id="hR" opacity="0">${spr(S.HEART_R, PAL, 0, 0)}</g></g>
<g id="bigM" opacity="0"><g id="bigMa">${spr(S.MULLET, MULLET_PAL, -6, -12)}</g><g id="bigMb" opacity="0">${spr(S.MULLET_B, MULLET_PAL, -6, -12)}</g>${spr(S.BAT, { K: C.ink, W: '#ffffff', Y: C.goldL }, 6, -11)}</g>
${CL('bugS', 'BUG?', C.red, { s: 2 })}${CL('notBug', 'NOT A BUG', C.lime, { tc: C.ink })}
<g id="codeBox" opacity="0">${pbox(-24, -8, 48, 16, C.panel, C.white)}${ptext('CODE:', -21, -2, C.white)}${[0, 1, 2, 3].map(i => `<g class="cc" opacity="0">${spr([['.G.', 'GGG', '.G.', '.G.'], ['.G.', 'GGG', '.G.', '.G.'], ['.G.', '.G.', 'GGG', '.G.'], ['.G.', '.G.', 'GGG', '.G.']][i], { G: C.gold }, 2 + i * 5, -2)}</g>`).join('')}</g>
${CL('denied', 'DENIED', C.red, { s: 2 })}
<g id="itemF" opacity="0"><g id="itemFIn"></g></g>
${P.statHud()}
${P.bubble()}${P.tag()}
<g id="nope">${pbox(-22, -2, 44, 15, C.pink, C.white)}${ptext('NOPE!', 0, 1, C.white, { anchor: 'middle', s: 2 })}</g>
<g id="zzz"></g>
<g id="dropZone" data-testid="drop-zone" role="button" tabindex="-1" aria-label="The quest log. Drop power-ups here.">
  <rect id="ringFill" x="33" y="25" width="60" height="56" fill="${C.lime}" opacity="0"/>
  <rect id="ring" x="33.5" y="25.5" width="59" height="55" fill="none" stroke="${C.cyan}" stroke-width="1" stroke-dasharray="3 2"/>
  <rect id="zoneHit" x="33" y="25" width="60" height="56" fill="#fff" fill-opacity="0"/>
</g>
<!-- screen-sized gag pop-ups (M.lens): fitted every tick into the free room beside / above the squeezed drawing -->
<g id="lensGame" pointer-events="none"><g id="gPan" opacity="0">${pbox(-18, -17, 36, 34, C.panel, C.white)}</g>
  <g id="cons" opacity="0">${spr(S.CONSOLE, PAL, -8, -4)}</g><g id="cart" opacity="0">${spr(S.CART, PAL, -4, -8)}</g>${CL('playL', 'PLAY!', C.lime, { tc: C.ink })}
  <g id="saveI" opacity="0">${spr(S.SAVE, PAL, -4, -4)}</g>${CL('savedL', 'SAVED', C.cyanD)}</g>
<g id="lensTue" pointer-events="none"><g id="daysG" opacity="0">${pbox(-21, -15, 42, 30, C.panel, C.white)}<g transform="translate(-18 -11)">${P.days(['MON', 'TUE'])}</g>
  <rect id="tueX" x="0.5" y="-11.5" width="19" height="11" fill="none" stroke="${C.red}" stroke-width="1" opacity="0"/></g>${CL('skipX', 'SKIP', C.red)}</g>
<g id="lensAch" pointer-events="none"><g id="aPan" opacity="0">${pbox(-36, -13, 72, 26, C.panel, C.gold)}</g>
  <g id="lockG" opacity="0"><g id="shk">${spr(S.SHACKLE, { K: C.metal }, -2, -9)}</g>${spr(S.LOCK, PAL, -3, -5)}</g>${CL('achL', 'ACHIEVEMENT', C.gold, { tc: C.ink })}${CL('unlL', 'UNLOCKED!', C.lime, { tc: C.ink })}</g>
${P.fxLayer()}
<rect id="flashLoc" x="0" y="23" width="96" height="78" fill="#fff" opacity="0" pointer-events="none"/>
<rect id="flashAll" x="-300" y="-400" width="696" height="900" fill="#fff" opacity="0" pointer-events="none"/>`;

ReelEngine.registerScene('arcade', 'start-first-8-weeks', {
  html: () => P.svg() + '<div id="scan" aria-hidden="true"></div>',
  create(ctx) {
const { gsap, RM, $, $$, cue } = ctx;
const M = K.use(ctx);
$('#world').innerHTML = WORLD;
M.init();
const { cueAt, H, R, SQ, BUB, pup, pop, unpop, slam, heroTo, hop, squash, shakeHead, shake, sparkle, poof, face, fc, gagT, wordT, STEP, EFF } = M;
const pc = (sel, o) => pup(sel, o);
/* ---- puppets ---- */
const TTL = pc('#ttl', { ox: 48, oy: 35, x: 48, y: 35 }), MIR = pc('#mirror', { ox: 13, oy: 57, x: 74, y: 101 });
const SOREM = pc('#soreMini', { ox: 4, oy: 4, x: 76, y: 66, s: 2 });
const HUD = pc('#statHud', {});
const RAC = pc('#racer', { ox: 8, oy: 16, x: 46, y: 92, s: 2.4 });
const PU = [0, 1, 2].map(i => pc('#pu' + i, { x: 120, y: 80, s: 1.5 }));
const TL = pc('#tLight', { ox: 3, oy: 29, x: 86, y: 68, s: 1.2 });
const SMK = [0, 1, 2].map(i => pc('#smk' + i, { ox: 2, oy: 2, s: 1.5 }));
const SPD = pc('#spd', { ox: 12, oy: 2, s: 1 });
const CHW = pc('#chartW', { ox: 32, oy: 25, x: 48, y: 51, s: 1 });
const GRP = pc('#grp', { x: 6, y: 74, s: 1 });
const CAL = pc('#cal', { ox: 13, oy: 13, x: 77, y: 44, s: 1 });
const W = { y: 92, a: 0, ph: 0, jy: 0, trail: 0 };
const TSP = pc('#trackScroll', {});
const L = id => pc('#' + id, {});
const FLB = L('flashB'), DUP = L('drvUp'), CTAG = L('chipTag'), SAME = L('same'), NOTY = (() => { $('#cal').insertAdjacentHTML('afterend', CL('notY', 'NOT YOURS', C.red)); return L('notY'); })();
const BOSS2 = pc('#boss2', { ox: 9.5, oy: 16, x: 71, y: 101, s: 2.6 }), LEGB = pc('#legsB', { ox: 8, oy: 2, x: 72, y: 101, s: .9 });
const BN = L('bName'), BH1 = L('bHp1'), BH2 = L('bHp2'), WAVE = pc('#wave', { ox: 1, oy: 2, s: 2 });
const GAR = pc('#garland', {}), MAT = pc('#mat', {}), LAD = pc('#lad', { ox: 5, oy: 4, x: 51, y: 99, s: 1.2 });
const LEGH = pc('#legsH', { ox: 8, oy: 3, s: 2 });
const BIC = pc('#bicep', { ox: 1, oy: 6, s: 1 }), PUMP = pc('#pump', { x: 66, y: 56, s: 1.5 }), TEMP = pc('#tempI', { x: 72, y: 54, s: 1.5 });
const CAM = pc('#camPh', { ox: 3, oy: 5, x: 12, y: 46, s: 2 });
const CD = [0, 1, 2].map(i => pc('#cd' + i, { x: 16 + i * 32, y: 46, s: 1 })), CDS = pc('#cdS', { x: 48, y: 46, s: 1 });
const PH0 = pc('#ph0', { x: 6, y: 28 }), PH1 = pc('#ph1', { x: 60, y: 28 }), TUBE = pc('#tube', { x: 9, y: 22, s: 1.3 }), BULB = pc('#bulbs', { x: 61, y: 24 });
const NEQ = pc('#neq', { x: 48, y: 46, s: 2 });
const CTRL = pc('#gCtrl', { ox: 5.5, oy: 3, s: 1.6 }), GPH = pc('#gPhone', { s: 2, r: 0 }), WPIN = L('wrongPin'), STAR = pc('#gStar', { ox: 4.5, oy: 4, s: 1.2 });
const GL = L('glitch'), WK6 = L('wk6'), WK6OK = L('wk6ok'), MOON = pc('#moonI', { x: 88, y: 31, s: 1 }), CLOUD = pc('#cloudI', { x: 86, y: 47, s: 1 });
const QB = pc('#quitBox', { x: 48, y: 44 }), PROG = L('gProg'), CHAT = pc('#chatPh', { x: 78, y: 44, s: 1.5 }), HL = pc('#hL', {}), HR2 = pc('#hR', {});
const TARR = pc('#tArrow', {});
const MC = MAP.map((_, i) => pc('#mc' + i, { ox: 2.5, oy: 2.5, x: MAP[i][0], y: MAP[i][1] - 8, s: COIN_S[i] }));
const BIGM = pc('#bigM', { x: 78, y: 50, s: 2 }), BUG = L('bugS'), NBUG = L('notBug'), LBP = pc('#lb', { x: 12, y: 66 });
const QST = pc('#quest', {}), FLS = pc('#flameS', { ox: 4, oy: 8, x: 86, y: 24, s: 1.2 }), STRK = L('strkL');
/* the drag + quiz punchline gags live in lenses (pop-up panels sized for the screen, M.lens): their coordinates are
   lens-local — lensGame 36 x 34, lensTue 42 x 30, lensAch 72 x 26 */
const GPAN = pc('#gPan', { x: 18, y: 17 }), CONS = pc('#cons', { x: 18, y: 27, s: 1.5 }), CART = pc('#cart', { x: 18, y: 23, s: 1.2 }), PLAY = pc('#playL', { x: 18, y: 8 });
const SAVE = pc('#saveI', { x: 18, y: 22, s: 2 }), SAVED = pc('#savedL', { x: 18, y: 8 });
const DAYS = pc('#daysG', { x: 21, y: 15 }), SKIPX = pc('#skipX', { x: 31, y: 23 });
/* drag: the left column beside the squeezed drawing, or the room left of the quest log (over the hero) */
const DRAG_RG = [{ x0: 'L', x1: -1, y0: 'T', y1: 100 }, { x0: 'L', x1: 33, y0: 27, y1: 100 }];
const LGAME = M.lens('#lensGame', { w: 36, h: 34, regions: DRAG_RG, on: 0 }), LTUE = M.lens('#lensTue', { w: 42, h: 30, regions: DRAG_RG, on: 0 });
/* quiz: an achievement toast across the top (over the HUD), above the hero's and the boss's heads */
const LACH = M.lens('#lensAch', { w: 72, h: 26, regions: [{ x0: 'L', x1: 'R', y0: 'T', y1: 50 }], kMax: 2.6, on: 0 });
const NOPE = pc('#nope', { x: 16, y: 50 });
const BOSSP = pc('#bossBody', { ox: 9, oy: 17, x: 72, y: 101, s: 2 });
const CODE = pc('#codeBox', { x: 48, y: 36 }), DEN = L('denied'), LOCK = pc('#lockG', { x: 12, y: 21, s: 2 }), SHK = pc('#shk', {}), ACH = pc('#achL', { x: 46, y: 8 });
const APAN = pc('#aPan', { x: 36, y: 13 }), UNL = pc('#unlL', { x: 46, y: 19 });
const CLR = pc('#clear', { ox: 48, oy: 44, x: 48, y: 44 }), WK8 = pc('#wk8', { x: 48, y: 28 }), STS = [[14, 78], [82, 78], [48, 62]].map(([x, y], i) => pc('#st' + i, { ox: 4.5, oy: 4, x, y, s: i === 2 ? 1.2 : 1.6 }));
const ITEMF = pc('#itemF', { ox: 5, oy: 5, s: 2 });
const HOLD = { on: 0 };
const TRL = $$('#trail .trl');
/* hearts sit above the quiz boss */
$$('#bossHp .heart, #bossHp .heartE').forEach((h, i) => h.setAttribute('transform', `translate(${i % 2 ? 73 : 63} 56)`));
$$('#bossHp .heart').forEach(h => h.parentNode.appendChild(h));

const SETS = ['setTrack', 'setHook', 'setSore', 'setSwell', 'setMap', 'setQuiz', 'setEnd', 'setQuest'];
const BASE = { set: [], hero: null, stats: [0, 0, 0], hud: 1, racer: 0, face: 'smile', wt: 0 };
const START = [
  { set: ['setHook'], hero: [-20, 101, 2.5], stats: [0, 0, 0], hud: 0 },
  { set: ['setTrack'], racer: 1, stats: [9, 8, 1] },
  { set: ['setSore'], hero: [22, 101, 2.25], stats: [28, 14, 1] },
  { set: ['setSwell'], hero: [34, 101, 2.25], stats: [28, 30, 2] },
  { set: ['setTrack'], racer: 1, rx: 34, stats: [28, 30, 3] },
  { set: ['setMap'], hero: [6, 96, 1.2], stats: [28, 30, 3] },
  { set: ['setQuest'], hero: [16, 101, 2], stats: [42, 40, 5], lensD: 1 },
  { set: ['setQuiz'], hero: [22, 101, 2.25], stats: [46, 42, 5], lensQ: 1 },
  { set: ['setEnd'], hero: [48, 101, 2], stats: [50, 46, 6] }
];
const GAGP = [BIGM, CTRL, GPH, WPIN, STAR, SOREM, MIR, PU[0], PU[1], PU[2], TL, ...SMK, SPD, CHW, GRP, CAL, NOTY, FLB, DUP, CTAG, SAME, BOSS2, LEGB, BN, BH1, BH2, WAVE, LAD, LEGH, BIC, PUMP, TEMP, CAM, ...CD, CDS,
  PH0, PH1, TUBE, BULB, NEQ, WK6, WK6OK, MOON, CLOUD, QB, PROG, CHAT, TARR, BUG, NBUG, LBP, FLS, STRK, CONS, CART, PLAY, SAVE, SAVED, DAYS, SKIPX, NOPE, CODE, DEN, LOCK, ACH, ITEMF, GPAN, APAN, UNL, ...MC, ...STS];
const HOME = new Map(GAGP.map(p => [p, { x: p.x, y: p.y, s: p.s, r: 0, sx: 1, sy: 1, f: 1 }]));
let loopT = null;
const killLoop = () => { if (loopT) { loopT.kill(); loopT = null; } };
function hideAll(list) { (list || GAGP).forEach(p => { Object.assign(p, HOME.get(p)); gsap.set(p.el, { opacity: 0 }); }); }

function resetScene(Sx) {
  Sx = Object.assign({}, BASE, Sx);
  killLoop();
  if (dragTl) { dragTl.kill(); dragTl = null; }
  if (quizTl) { quizTl.kill(); quizTl = null; }
  LGAME.on = LTUE.on = Sx.lensD ? 1 : 0; LACH.on = Sx.lensQ ? 1 : 0;
  gsap.set('#tueX', { opacity: 0 });
  SETS.forEach(id => gsap.set('#' + id, { opacity: Sx.set.includes(id) ? 1 : 0 }));
  hideAll();
  HOLD.on = 0;
  if (Sx.hero) Object.assign(H, { cx: Sx.hero[0], gy: Sx.hero[1], s: Sx.hero[2], jy: 0, shx: 0 });
  gsap.set('#heroPos', { opacity: Sx.hero ? 1 : 0 });
  Object.assign(SQ, { sx: 1, sy: 1 });
  Object.assign(R, { p: 0, wt: Sx.wt, drop: 0, l: 0 });
  Object.assign(M.WORLD, { x: 0, y: 0 });
  EFF.v = 0;
  face(Sx.face);
  gsap.set(['#armour', '#cape', '#phoneL'], { opacity: 0 });
  gsap.set('#nameTag', { opacity: 0 });
  gsap.set('#bubble', { opacity: 0 }); BUB.s = 1; M.setBubble('?');
  gsap.set('#statHud', { opacity: Sx.hud ? 1 : 0 }); Object.assign(HUD, { x: 0, y: 0 });
  M.resetStats(Sx.stats);
  gsap.set('#racer', { opacity: Sx.racer ? 1 : 0 }); Object.assign(RAC, { x: Sx.rx || 46, s: 2.4 }); Object.assign(W, { y: 92, a: Sx.racer ? 3 : 0, ph: 0, jy: 0, trail: 0 });
  gsap.set('#racerChipOn', { opacity: 0 });
  gsap.set('#trail .trl', { opacity: 0 });
  gsap.set('#tint', { opacity: 0 });
  gsap.set(['#tlR', '#tlA', '#tlG', '#tLight .tlGlow'], { opacity: 0 });
  $$('.lnA, .lnB, .tr, .ta').forEach(e => { e.style.opacity = 0; });
  gsap.set('#tHead', { opacity: 0 });
  TSP.x = 0;
  gsap.set(['#ttl', '#press'], { opacity: 1 }); TTL.s = 1;
  gsap.set('#trendL', { opacity: 1 });
  gsap.set(['#ph0dull', '#ph1warm'], { opacity: 0 }); gsap.set('#tubeOn', { opacity: 1 }); gsap.set('#bulbs .bulb', { opacity: .35 });
  Object.assign(GAR, { y: 0 }); Object.assign(MAT, { x: 0 }); gsap.set(['#garland', '#mat'], { opacity: 0 });
  gsap.set('#qNoHi', { opacity: 0 }); gsap.set('#qCur', { x: 0 });
  gsap.set(['#hL', '#hR'], { opacity: 0 }); Object.assign(HL, { x: 0, r: 0 }); Object.assign(HR2, { x: 0, r: 0 });
  gsap.set('#dots .dt', { opacity: 1 });
  gsap.set('#avQ', { opacity: 1 }); gsap.set('#avM', { opacity: 0 }); gsap.set(['#avMb', '#bigMb'], { opacity: 0 }); gsap.set(['#avMa', '#bigMa'], { opacity: 1 });
  gsap.set(['#lbB0', '#lbB1'], { attr: { width: 0 } });
  $$('#quest .qrow').forEach(r => gsap.set(r.querySelectorAll('.qtick, .qtxt, .qcur'), { opacity: 0 }));
  gsap.set('#streakG .sq', { fill: C.screen });
  gsap.set(['#boss', '#bossHp'], { opacity: Sx.set.includes('setQuiz') ? 1 : 0 });
  Object.assign(BOSSP, { s: 2, sx: 1, sy: 1, x: 72, y: 101, r: 0 });
  gsap.set('#bossHp .heart', { opacity: 1 }); gsap.set('#bossHp .heartE', { opacity: 1 });
  gsap.set('#codeBox .cc', { opacity: 0 }); Object.assign(SHK, { x: 0, y: 0 });
  gsap.set(['#clear', '#cont'], { opacity: 0 }); CLR.s = 1;
  gsap.set('#dropZone', { opacity: 0 });
  gsap.set('#ring', { stroke: C.cyan, strokeDashoffset: 0 }); gsap.set('#ringFill', { opacity: 0 });
  gsap.set('#fx .spk, #fx .pf, #heal .hp', { opacity: 0 });
  gsap.set(['#flashAll', '#flashLoc', '#ph1flash'], { opacity: 0 });
  M.redraw();
}
const heroTop = () => H.gy - 17 * H.s;
/* strain heard = effort (squats / revs / the pump) or a curl */
const strainLevel = () => Math.min(1, Math.max(EFF.v, R.wt ? R.p * .6 : 0));
function draw() {
  /* the racer: base line + wobble; trail dots show the line it is driving */
  RAC.y = W.y + W.a * Math.sin(W.ph) + W.jy;
  if (W.trail) TRL.forEach((e, k) => { e.setAttribute('x', Math.round(RAC.x - 24 - k * 5)); e.setAttribute('y', Math.round(W.y - 4 + W.a * Math.sin(W.ph - (k + 1) * .6))); });
  if (HOLD.on) { CTRL.x = H.cx + 9 * H.s + H.shx; CTRL.y = H.gy - 6 * H.s + H.jy; GPH.x = CTRL.x; GPH.y = CTRL.y; }
  LEGH.x = H.cx + H.shx; LEGH.y = H.gy + H.jy; LEGH.s = H.s * 1.25;
  BIC.x = H.cx + 7 * H.s; BIC.y = H.gy - 7 * H.s;
}
/* a power-up box scrolls in to the kart and is driven through on `at` */
function powerUp(t, i, at) {
  const p = PU[i];
  t.set(p.el, { opacity: 1 }, at - 1.05);
  if (RM) t.set(p, { x: 68 }, at - 1.05);
  else t.fromTo(p, { x: 124 }, { x: 68, duration: 1.05, ease: 'steps(12)', immediateRender: false }, at - 1.05);
  t.set(p.el, { opacity: 0 }, at);
  poof(t, at, 68, 80, 9);
  sparkle(t, at, 62, 70, 12, .6);
  cueAt(t, 'drag.drop.ok', at, .8);
  t.set('#racerChipOn', { opacity: 1 }, at); t.set('#racerChipOn', { opacity: 0 }, at + .3);
  t.set(DUP, { x: 46, y: 34 }, at);
  pop(t, DUP, at);
  t.to(W, { a: [4, 2, 0][i], duration: .3, ease: STEP(3) }, at);
  M.stat(t, at, 0, 13 + i * 5, .2);
}
/* the soreness boss is hit by a squat shockwave; it shrinks a size */
function bossHit(t, at, s, k) {
  t.set(WAVE.el, { opacity: 1 }, at - .2);
  if (RM) t.set(WAVE, { x: 50, y: 88 }, at - .2);
  else t.fromTo(WAVE, { x: 34, y: 88 }, { x: 47 + (2.6 - s) * 8, duration: .2, ease: 'steps(4)', immediateRender: false }, at - .2);
  t.set(WAVE.el, { opacity: 0 }, at);
  cueAt(t, 'obj.hit', at, k);
  if (!RM) { t.set(BOSS2, { sx: 1.15, sy: .85 }, at); t.set(BOSS2, { sx: 1, sy: 1 }, at + .12); }
  t.to(BOSS2, { s, duration: RM ? .01 : .24, ease: STEP(3) }, at + .04);
  poof(t, at, 71 - s * 9, 90, 8);
  cueAt(t, 'obj.whoosh', at + .1, .35);
}

/* ============================================================ beats (scene s = voice s) */
const BEATS = {
/* 0 — hook: "Week ONE. New game. The controls feel like someone else's PHONE. / Expect SMOOTHER movement, quick
   STRENGTH gains, and less SORENESS. / The MIRROR may change more slowly. That does not erase real IMPROVEMENT." */
hook: t => {
  cueAt(t, 'sting.hook', 0);
  [0, .2].forEach(a => { t.set('#press', { opacity: 0 }, a + .1); t.set('#press', { opacity: 1 }, a + .2); });
  /* the hero walks in holding the controller upside down */
  t.call(() => { HOLD.on = 1; }, null, .05);
  t.set(CTRL.el, { opacity: 1 }, .05); t.set(CTRL, { sy: -1 }, .05);
  heroTo(t, .05, 30, 101, 2.5, .8, 'steps(8)');
  if (!RM) [0, 1, 2, 3].forEach(k => t.set(H, { jy: k % 2 ? 0 : -2 }, .1 + k * .2));
  t.set(H, { jy: 0 }, .9);
  cueAt(t, 'obj.hop', .85, .5);
  /* START (on "one"): PRESS START blinks out, the HUD drops in */
  t.set('#press', { opacity: 0 }, .46);
  cueAt(t, 'ui.tap', .46);
  sparkle(t, .46, 48, 48, 12, .5);
  t.set('#statHud', { opacity: 1 }, .5);
  if (!RM) t.fromTo(HUD, { y: -26 }, { y: 0, duration: .35, ease: 'steps(5)', immediateRender: false }, .5);
  cueAt(t, 'obj.whoosh', .5, .4);
  /* "New game" */
  if (!RM) { t.to(TTL, { s: 1.2, duration: .08, ease: 'steps(1)' }, .95); t.to(TTL, { s: 1, duration: .08, ease: 'steps(1)' }, 1.1); }
  cueAt(t, 'obj.pop', .95, .5);
  /* "The CONTROLS feel like…": button mashing, upside down */
  fc(t, 'o', 1.83);
  if (!RM) for (let k = 0; k < 8; k++) t.set(CTRL, { r: k % 2 ? -15 : 15 }, 1.9 + k * .18);
  t.set(CTRL, { r: 0 }, 3.35);
  [1.95, 2.35, 2.75].forEach(a => cueAt(t, 'ui.tap', a, .4));
  t.call(M.setBubble, ['?'], 2.35); pop(t, BUB, 2.35);
  unpop(t, BUB, 3.2);
  /* GAG "someone else's PHONE": the pad turns into a locked phone, WRONG PIN! */
  t.set(CTRL.el, { opacity: 0 }, 3.42);
  pop(t, GPH, 3.42, { s: 2 });
  t.set(WPIN, { x: 62, y: 52 }, 3.42);
  slam(t, WPIN, 3.60);
  cueAt(t, 'char.no', 3.60, .7);
  shake(t, 3.62, 1);
  fc(t, 'frown', 3.60);
  if (!RM) for (let k = 0; k < 4; k++) t.set(H, { shx: k % 2 ? -1 : 1 }, 3.65 + k * .1);
  t.set(H, { shx: 0 }, 4.05);
  unpop(t, WPIN, 4.3); unpop(t, GPH, 4.3);
  /* he turns the pad the right way up */
  t.set(CTRL.el, { opacity: 1 }, 4.5); t.set(CTRL, { sy: 1, r: 0 }, 4.5);
  cueAt(t, 'obj.flip', 4.5, .5);
  fc(t, 'smile', 4.5);
  /* SMOOTHER: the skill bar blips up, a smooth hop */
  M.stat(t, 4.82, 0, 6, .2);
  hop(t, 4.82, 4);
  /* STRENGTH: two steps */
  fc(t, 'strain', 5.8);
  squash(t, 5.95, .88);
  M.stat(t, 6.0, 1, 4, .08); M.stat(t, 6.16, 1, 8, .08);
  sparkle(t, 6.18, 52, 13, 8, .4);
  fc(t, 'joy', 6.2);
  /* SORENESS: a little spiky sprite pops up… and shrinks away */
  pop(t, SOREM, 6.85, { s: 2 });
  cueAt(t, 'obj.pop', 6.85, .5);
  t.to(SOREM, { s: .2, duration: RM ? .01 : .36, ease: STEP(4) }, 7.21);
  cueAt(t, 'obj.release', 7.21, .4);
  t.set(SOREM.el, { opacity: 0 }, 7.6);
  poof(t, 7.6, 76, 66, 6);
  fc(t, 'smile', 7.4);
  /* the title leaves; the MIRROR slides in */
  unpop(t, TTL, 7.7);
  t.set(CTRL.el, { opacity: 0 }, 7.8); t.call(() => { HOLD.on = 0; }, null, 7.8);
  t.set(MIR.el, { opacity: 1 }, 7.95);
  if (RM) t.set(MIR, { x: 74 }, 7.95);
  else t.fromTo(MIR, { x: 120 }, { x: 74, duration: .36, ease: 'steps(6)', immediateRender: false }, 7.95);
  cueAt(t, 'obj.whoosh', 7.95, .6);
  cueAt(t, 'obj.land', 8.31, .4);
  fc(t, 'o', 8.4);
  /* "may change more SLOWLY": the mirror bar crawls one pixel */
  M.stat(t, 9.33, 2, 1, .6);
  t.call(M.setBubble, ['...'], 9.5); pop(t, BUB, 9.5);
  fc(t, 'frown', 9.5);
  unpop(t, BUB, 10.1);
  fc(t, 'smile', 10.2);
  /* "real IMPROVEMENT": a gold star flies up and lands on the SKILL bar */
  t.set(STAR.el, { opacity: 1 }, 10.6);
  if (RM) t.set(STAR, { x: 44, y: 5 }, 10.6);
  else t.fromTo(STAR, { x: 30, y: 58, s: .6 }, { x: 44, y: 5, s: 1.2, duration: .6, ease: 'steps(8)', immediateRender: false }, 10.6);
  cueAt(t, 'obj.whoosh', 10.6, .4);
  M.stat(t, 11.2, 0, 9, .15);
  sparkle(t, 11.2, 46, 5, 10, .8);
  cueAt(t, 'success', 11.2, .6);
  fc(t, 'joy', 11.2);
  unpop(t, STAR, 11.7);
  hop(t, 11.5, 4);
  t.set({}, {}, 12.3);
},
/* 1 — driver: the showpiece — World 1-1. "First, your nervous system learns. / Your BRAIN … the SETUP, BALANCE and
   PATH. / Upgrading the driver before rebuilding the ENGINE. Same car, you've just stopped STALLING at SIGNALS. /
   In an early STUDY … Muscle growth contributed more LATER. / That's a group pattern, not your personal TIMETABLE." */
driver: t => {
  /* the kart drives in, wobbling; the track scrolls */
  t.set(W, { a: 6, trail: 1 }, 0);
  t.set('#trail .trl', { opacity: .9 }, .3);
  t.fromTo(W, { ph: 0 }, { ph: Math.PI * 2 * 14, duration: 11.3, ease: 'none', immediateRender: false }, 0);
  M.zipIn(t, RAC, .05, -30, 46, .7);
  cueAt(t, 'obj.strain', .1, .6);
  t.to(EFF, { v: .55, duration: .3 }, .15); t.to(EFF, { v: 0, duration: .4 }, .75);
  cueAt(t, 'obj.release', 1.15, .5);
  M.scrollLoop(t, TSP, .2, 11.1, 24, 48);
  /* "nervous system": the DRIVER chip glows */
  [.56, .9].forEach(a => { t.set('#racerChipOn', { opacity: 1 }, a); t.set('#racerChipOn', { opacity: 0 }, a + .2); });
  cueAt(t, 'obj.tick', .56, .4);
  /* BRAIN */
  t.set('#racerChipOn', { opacity: 1 }, 2.23);
  t.set(CTAG, { x: 46, y: 34 }, 2.23);
  pop(t, CTAG, 2.23);
  cueAt(t, 'ui.tap', 2.23);
  sparkle(t, 2.25, 46, 42, 8, .4);
  M.stat(t, 3.51, 1, 10, .2);
  unpop(t, CTAG, 3.9);
  t.set('#racerChipOn', { opacity: 0 }, 3.9);
  /* SETUP · BALANCE · PATH: driver power-ups straighten the line */
  powerUp(t, 0, 5.74); powerUp(t, 1, 6.38); powerUp(t, 2, 6.88);
  unpop(t, DUP, 7.35);
  /* "Upgrading the DRIVER": the chip lights for good */
  t.set('#racerChipOn', { opacity: 1 }, 8.2);
  sparkle(t, 8.2, 46, 42, 10, .6);
  cueAt(t, 'obj.build', 8.2, .6);
  M.stat(t, 8.25, 0, 28, .25);
  /* ENGINE: same size — SAME */
  t.set(SAME, { x: 22, y: 62 }, 9.66);
  pop(t, SAME, 9.66);
  cueAt(t, 'ui.tap', 9.66, .6);
  [0, 1].forEach(k => { t.set('#racerEng', { opacity: .3 }, 9.8 + k * .4); t.set('#racerEng', { opacity: 1 }, 10.0 + k * .4); });
  if (!RM) { t.set(W, { jy: -2 }, 10.36); t.set(W, { jy: 0 }, 10.5); }
  unpop(t, SAME, 10.9);
  /* flashback: a red light; STALLING */
  t.to('#tint', { opacity: .35, duration: .2, ease: STEP(2) }, 11.25);
  t.set(FLB, { x: 48, y: 30 }, 11.25); pop(t, FLB, 11.25);
  cueAt(t, 'obj.swipe', 11.25, .5);
  t.set(TL.el, { opacity: 1 }, 11.3);
  if (!RM) t.fromTo(TL, { s: 0 }, { s: 1, duration: .15, ease: 'steps(3)', immediateRender: false }, 11.3);
  t.set('#tlR', { opacity: 1 }, 11.35);
  cueAt(t, 'obj.strain', 11.45, .5);
  t.to(EFF, { v: .45, duration: .15 }, 11.5);
  [11.77, 12.0, 12.2].forEach((a, k) => {
    t.set(SMK[k], { x: 24, y: 78 }, a); t.set(SMK[k].el, { opacity: 1 }, a);
    if (!RM) t.to(SMK[k], { x: 14, y: 70, s: 2.4, duration: .4, ease: 'steps(4)' }, a);
    t.set(SMK[k].el, { opacity: 0 }, a + .42);
    t.to(EFF, { v: k % 2 ? .5 : .12, duration: .1 }, a);
    if (!RM) { t.set(RAC, { x: 47 }, a); t.set(RAC, { x: 45 }, a + .08); t.set(RAC, { x: 46 }, a + .16); }
  });
  cueAt(t, 'char.wobble', 11.77, .6);
  t.set(W, { a: 0 }, 11.4);
  /* GAG "stopped stalling at SIGNALS": green — a clean start */
  t.set('#tlR', { opacity: 0 }, 12.49); t.set('#tlG', { opacity: 1 }, 12.49); t.set('#tLight .tlGlow', { opacity: 0 }, 12.49);
  t.set($$('#tLight .tlGlow')[2], { opacity: .4 }, 12.49);
  t.to(EFF, { v: 1, duration: .08 }, 12.49); t.to(EFF, { v: 0, duration: .3 }, 12.55);
  cueAt(t, 'obj.whoosh', 12.49, .9);
  cueAt(t, 'obj.release', 12.85, .8);
  t.set(SPD, { x: 22, y: 80 }, 12.49); t.set(SPD.el, { opacity: 1 }, 12.49);
  if (!RM) { t.to(RAC, { x: 120, duration: .5, ease: 'steps(6)' }, 12.49); t.to(SPD, { x: 98, duration: .5, ease: 'steps(6)' }, 12.49); }
  else t.set(RAC.el, { opacity: 0 }, 12.6);
  t.set(SPD.el, { opacity: 0 }, 13.0);
  t.set('#trail .trl', { opacity: 0 }, 12.5);
  sparkle(t, 12.5, 86, 38, 10, .6);
  t.to('#tint', { opacity: 0, duration: .2, ease: STEP(2) }, 12.9);
  unpop(t, FLB, 12.9); unpop(t, TL, 13.0);
  /* the STUDY: an unlabelled two-line chart, ILLUSTRATION only */
  pop(t, CHW, 13.85);
  cueAt(t, 'sting.reveal', 13.85, .6);
  M.drawPx(t, '.lnA', 14.43, 3.0);
  [14.43, 15.24, 16.08, 16.9].forEach(a => cueAt(t, 'obj.draw', a, .35));
  M.stat(t, 17.04, 1, 14, .25);
  sparkle(t, 17.4, 64, 31, 8, .4);
  M.drawPx(t, '.lnB', 18.22, 1.45);
  [18.22, 18.85].forEach(a => cueAt(t, 'obj.draw', a, .35));
  sparkle(t, 19.71, 74, 41, 10, .6);
  cueAt(t, 'obj.tick', 19.71, .6);
  /* "a GROUP pattern, not your personal TIMETABLE" */
  t.to(CHW, { x: 29, y: 44, s: .72, duration: RM ? .01 : .3, ease: STEP(4) }, 20.45);
  t.set(GRP.el, { opacity: 1 }, 20.83);
  if (!RM) t.fromTo(GRP, { y: 100 }, { y: 74, duration: .25, ease: 'steps(4)', immediateRender: false }, 20.83);
  cueAt(t, 'obj.pop', 20.83, .5);
  if (!RM) { t.set($$('#grp .gh')[2], { y: -3 }, 21.5); t.set($$('#grp .gh')[2], { y: 0 }, 21.7); }
  pop(t, CAL, 21.68);
  cueAt(t, 'obj.pop', 21.68, .5);
  t.set(NOTY, { x: 76, y: 46 }, 22.22);
  slam(t, NOTY, 22.22);
  cueAt(t, 'obj.stamp', 22.22);
  shake(t, 22.24, 1);
  t.set({}, {}, 23.4);
},
/* 2 — soreness: "New exercises can leave you SORE… / REPEATING a familiar challenge often REDUCES that response. /
   Less soreness doesn't mean it stopped WORKING. It means you can sit CROSS-LEGGED at family functions again." */
soreness: t => {
  fc(t, 'o', .2);
  if (!RM) { t.set(H, { shx: 2 }, .3); t.set(H, { shx: -2 }, .45); t.set(H, { shx: 0 }, .6); }
  squash(t, .5, .9);
  fc(t, 'strain', .9);
  /* the SORENESS boss lands */
  t.set(BOSS2.el, { opacity: 1 }, 1.4);
  if (RM) t.set(BOSS2, { y: 101 }, 1.4);
  else t.fromTo(BOSS2, { y: 30 }, { y: 101, duration: .25, ease: 'steps(4)', immediateRender: false }, 1.4);
  shake(t, 1.65, 2);
  cueAt(t, 'obj.land', 1.65);
  poof(t, 1.65, 71, 98, 14);
  fc(t, 'frown', 1.7);
  t.set(BN, { x: 71, y: 46 }, 1.85); pop(t, BN, 1.85);
  t.set(BH1, { x: 71, y: 56 }, 2.05); pop(t, BH1, 2.05);
  cueAt(t, 'obj.pop', 1.85, .5);
  cueAt(t, 'char.wobble', 2.3, .5);
  if (!RM) [0, 1, 2].forEach(k => { t.set(BOSS2, { sy: 1.08, sx: .94 }, 2.3 + k * .25); t.set(BOSS2, { sy: 1, sx: 1 }, 2.42 + k * .25); });
  fc(t, 'smile', 2.9);
  /* REPEATING: three squats, three shockwaves, a smaller boss each time */
  fc(t, 'strain', 3.0);
  M.squat(t, 3.01, .7); bossHit(t, 3.56, 2.0, 1);
  M.stat(t, 3.56, 1, 18, .15);
  M.squat(t, 3.92, .7); bossHit(t, 4.47, 1.45, .7);
  M.stat(t, 4.47, 1, 22, .15);
  M.squat(t, 4.70, .7); bossHit(t, 5.25, .9, .45);
  M.stat(t, 5.25, 1, 26, .15);
  /* …REDUCES: the label reads FAMILIAR */
  unpop(t, BH1, 5.25);
  t.set(BH2, { x: 71, y: 56 }, 5.3); pop(t, BH2, 5.3);
  cueAt(t, 'obj.pop', 5.3, .5);
  fc(t, 'joy', 5.5);
  t.to(BN, { y: 72, duration: RM ? .01 : .25, ease: STEP(3) }, 5.6);
  t.to(BH2, { y: 81, duration: RM ? .01 : .25, ease: STEP(3) }, 5.6);
  /* "Less soreness doesn't mean it stopped WORKING": strength keeps climbing */
  if (!RM) { t.set(BOSS2, { y: 98 }, 7.0); t.set(BOSS2, { y: 101 }, 7.15); }
  cueAt(t, 'obj.hop', 7.0, .3);
  fc(t, 'o', 8.3);
  M.stat(t, 9.15, 1, 30, .15);
  M.stat(t, 9.2, 2, 2, .1);
  sparkle(t, 9.15, 66, 12, 9, .6);
  cueAt(t, 'success', 9.15, .5);
  fc(t, 'joy', 9.15);
  hop(t, 9.15, 4);
  /* family function: marigolds, a floor mat */
  unpop(t, BN, 9.55); unpop(t, BH2, 9.55);
  t.set('#garland', { opacity: 1 }, 9.7);
  if (!RM) t.fromTo(GAR, { y: -14 }, { y: 0, duration: .3, ease: 'steps(4)', immediateRender: false }, 9.7);
  cueAt(t, 'obj.whoosh', 9.7, .5);
  t.set('#mat', { opacity: 1 }, 10.0);
  if (!RM) t.fromTo(MAT, { x: -90 }, { x: 0, duration: .3, ease: 'steps(5)', immediateRender: false }, 10.0);
  heroTo(t, 10.15, 28, 101, 2.25, .4, 'steps(4)');
  if (!RM) { t.to(BOSS2, { x: 69, duration: .4, ease: 'steps(4)' }, 10.15); t.to(BOSS2, { y: 97, duration: .1, ease: 'steps(1)' }, 10.25); t.to(BOSS2, { y: 101, duration: .1, ease: 'steps(1)' }, 10.45); }
  else t.set(BOSS2, { x: 69 }, 10.15);
  cueAt(t, 'obj.hop', 10.3, .4);
  /* GAG "sit CROSS-LEGGED": both sit down on the mat, no groan */
  t.set(LEGB, { x: 69, y: 102, s: 1.15 }, 11.11);
  t.set(['#legsH', '#legsB'], { opacity: 1 }, 11.11);
  t.set(SQ, { sx: 1.04, sy: .8 }, 11.11);
  if (!RM) t.set(BOSS2, { sy: .85 }, 11.11);
  t.set(BOSS2, { y: 99 }, 11.11);
  cueAt(t, 'obj.land', 11.11, .5);
  sparkle(t, 11.15, 50, 82, 14, .6);
  fc(t, 'joy', 11.11);
  /* family FUNCTIONS: a plate of laddoos */
  pop(t, LAD, 12.18, { s: 1.2 });
  cueAt(t, 'obj.pop', 12.18, .5);
  fc(t, 'smile', 12.5);
  fc(t, 'joy', 12.94);
  sparkle(t, 12.94, 52, 88, 10, .4);
  t.set({}, {}, 13.85);
},
/* 3 — swelling: "Early on, measured size can include temporary SWELLING from unfamiliar training. / One PUMPED arm, one
   sore morning, or one tape measurement can't tell the whole STORY. / Compare PHOTOS under similar conditions. Not
   tube light one week, and WEDDING lighting the next." */
swelling: t => {
  fc(t, 'o', .2);
  pop(t, PUMP, .8, { s: 1.5 });
  if (!RM) t.fromTo(PUMP, { y: 26 }, { y: 56, duration: .3, ease: 'steps(4)', immediateRender: false }, .8);
  cueAt(t, 'obj.land', 1.1, .5);
  fc(t, 'joy', 1.2);
  if (!RM) t.to(PUMP, { x: 56, y: 76, s: .6, duration: .2, ease: 'steps(3)' }, 1.5);
  t.set(PUMP.el, { opacity: 0 }, 1.72);
  poof(t, 1.72, 56, 76, 8);
  cueAt(t, 'drag.drop.ok', 1.72, .6);
  /* the arm inflates like a balloon (the strain loop rises with it) … SWELLING */
  t.set(BIC.el, { opacity: 1 }, 1.76);
  cueAt(t, 'obj.strain', 1.76, .9);
  fc(t, 'strain', 1.76);
  t.fromTo(BIC, { s: 1 }, { s: 3.3, duration: RM ? .01 : .89, ease: 'steps(6)', immediateRender: false }, 1.76);
  t.fromTo(EFF, { v: .12 }, { v: 1, duration: .89, ease: 'steps(6)', immediateRender: false }, 1.76);
  M.stat(t, 2.15, 2, 16, .5);
  pop(t, CAM, 2.25, { s: 2 });
  cueAt(t, 'obj.pop', 2.25, .4);
  flashLoc(t, 2.65);
  cueAt(t, 'obj.tick', 2.65, .9);
  sparkle(t, 2.67, 70, 72, 12, .7);
  fc(t, 'joy', 2.7);
  /* TEMP … deflates on "training" */
  t.set(TEMP, { x: 74, y: 44 }, 3.09); pop(t, TEMP, 3.09, { s: 1.5 });
  cueAt(t, 'obj.pop', 3.09, .4);
  t.to(BIC, { s: 1, duration: RM ? .01 : .5, ease: 'steps(5)' }, 3.33);
  t.to(EFF, { v: 0, duration: .5, ease: 'steps(5)' }, 3.33);
  cueAt(t, 'obj.release', 3.83, .9);
  M.stat(t, 3.33, 2, 3, .45);
  fc(t, 'o', 3.5);
  unpop(t, TEMP, 4.1); unpop(t, CAM, 4.1);
  t.set(BIC.el, { opacity: 0 }, 4.2);
  fc(t, 'smile', 4.3);
  /* one PUMPED arm · one SORE morning · one TAPE measurement — each a 1/? card */
  [[4.97, 0], [5.93, 1], [6.92, 2]].forEach(([a, i]) => { pop(t, CD[i], a); cueAt(t, 'obj.tick', a, .5); });
  /* …can't tell the whole STORY: they become one small card on a long trend line */
  M.drawPx(t, '.tr', 7.84, .7);
  cueAt(t, 'obj.draw', 7.84, .4);
  CD.forEach((p, i) => { if (!RM) t.to(p, { x: 48, y: 46, s: .45, duration: .3, ease: 'steps(4)' }, 8.3 + i * .02); t.set(p.el, { opacity: 0 }, 8.64); });
  pop(t, CDS, 8.64);
  cueAt(t, 'obj.land', 8.64, .4);
  sparkle(t, 8.66, 48, 46, 10, .5);
  /* PHOTOS */
  unpop(t, CDS, 9.3);
  t.to('#trendL', { opacity: 0, duration: .2, ease: STEP(2) }, 9.3);
  heroTo(t, 9.3, 48, 101, 2, .3, 'steps(3)');
  t.set([PH0.el, PH1.el], { opacity: 1 }, 9.5);
  if (!RM) { t.fromTo(PH0, { x: -40 }, { x: 6, duration: .36, ease: 'steps(6)', immediateRender: false }, 9.5); t.fromTo(PH1, { x: 130 }, { x: 60, duration: .36, ease: 'steps(6)', immediateRender: false }, 9.5); }
  cueAt(t, 'obj.whoosh', 9.5, .6);
  cueAt(t, 'obj.land', 9.86, .4);
  /* "under SIMILAR conditions": both frames nod */
  if (!RM) [PH0, PH1].forEach(p => { t.set(p, { y: 26 }, 10.6); t.set(p, { y: 28 }, 10.75); });
  cueAt(t, 'obj.tick', 10.6, .4);
  /* TUBE light: a flickering tube over week one */
  pop(t, TUBE, 12.05, { s: 1.3 });
  t.set('#ph0dull', { opacity: .45 }, 12.05);
  cueAt(t, 'obj.tick', 12.05, .3);
  [12.4, 12.8].forEach(a => { t.set('#tubeOn', { opacity: 0 }, a); t.set('#tubeOn', { opacity: 1 }, a + .14); });
  fc(t, 'frown', 12.1);
  /* GAG "WEDDING lighting": stage lights + gold glow on the other photo */
  pop(t, BULB, 13.0);
  t.set('#bulbs .bulb', { opacity: 1 }, 13.26);
  t.set('#ph1warm', { opacity: .45 }, 13.26);
  flashLoc(t, 13.26, '#ph1flash');
  sparkle(t, 13.27, 75, 44, 16, .8);
  cueAt(t, 'success', 13.26, .5);
  fc(t, 'joy', 13.3);
  [13.6, 13.95, 14.3].forEach((a, k) => $$('#bulbs .bulb').forEach((b, i) => t.set(b, { opacity: (i + k) % 2 ? .45 : 1 }, a)));
  /* "the NEXT": ≠ */
  t.set(NEQ, { x: 48, y: 46 }, 14.06);
  slam(t, NEQ, 14.06, 2);
  cueAt(t, 'obj.stamp', 14.06);
  fc(t, 'o', 14.1);
  t.set({}, {}, 14.9);
},
/* 4 — TAP: week six, lag spikes (intro only; reactions below) */
'tap-week6': t => {
  t.set(W, { a: 3, trail: 0 }, 0);
  t.set(WK6, { x: 30, y: 31 }, .1); pop(t, WK6, .1);
  cueAt(t, 'obj.pop', .1, .5);
  t.call(startLag, null, .2);
  /* the answer cards light up as the question is asked ("…Have you FAILED?", 3.6 s into the prompt) */
  t.call(cardsReady, [false], .01);
  t.call(cardsReady, [true], .3 + M.wordT('tap-prompt', 'Have', 3.63) + .02);
  pop(t, MOON, 1.3); cueAt(t, 'obj.pop', 1.3, .4);
  pop(t, CLOUD, 1.82); cueAt(t, 'obj.pop', 1.82, .4);
  shake(t, 2.79, 1);
  cueAt(t, 'char.wobble', 2.79, .4);
},
/* 5 — newbie: "Beginners often improve QUICKLY… / LATER, the easy wins get smaller and progress SLOWS. That's normal
   adaptation, not a BROKEN PROGRAM. / Don't COMPARE your week eight with someone else's year eight. He's been playing
   since Dhoni had long HAIR." */
newbie: t => {
  t.set('#mapP', { opacity: 1 }, 0);
  MC.forEach((p, i) => pop(t, p, .2 + i * .06, { s: COIN_S[i] }));
  cueAt(t, 'obj.pop', .2, .4);
  fc(t, 'o', .4);
  collect(t, 0, .75, .3);
  /* the fast run: big XP coins, one after another */
  const run = [[1, .99], [2, 1.34], [3, 1.6], [4, 1.85]];
  run.forEach(([i, a], k) => {
    if (RM) t.set(H, { cx: MAP[i][0], gy: MAP[i][1] }, a);
    else { t.to(H, { cx: MAP[i][0], gy: MAP[i][1], duration: .2, ease: 'steps(2)' }, a - .2); t.set(H, { jy: -3 }, a - .12); t.set(H, { jy: 0 }, a); }
    collect(t, i, a, .35 + k * .18);
    M.stat(t, a, 0, 30 + k * 2, .06); M.stat(t, a + .05, 1, 32 + k * 2, .06);
  });
  fc(t, 'joy', 1.0);
  hop(t, 2.4, 5);
  sparkle(t, 2.65, 30, 66, 10, .4);
  /* LATER: walking, not zipping; the coins get smaller */
  fc(t, 'smile', 3.6);
  walk(t, 4.05, 5, 1.1);
  collect(t, 5, 5.2, .4);
  M.stat(t, 5.2, 0, 38, .1); M.stat(t, 5.25, 1, 40, .1);
  fc(t, 'strain', 6.19);
  walk(t, 6.19, 6, 1.6);
  collect(t, 6, 7.85, .3);
  M.stat(t, 7.85, 0, 39, .1); M.stat(t, 7.9, 1, 41, .1);
  fc(t, 'o', 8.0);
  /* BROKEN program? NOT A BUG */
  t.set(BUG, { x: 24, y: 36 }, 8.4); pop(t, BUG, 8.4);
  cueAt(t, 'obj.pop', 8.4, .6);
  t.set(NBUG, { x: 24, y: 48 }, 8.72);
  slam(t, NBUG, 8.72);
  cueAt(t, 'obj.stamp', 8.72);
  shake(t, 8.74, 1);
  fc(t, 'smile', 9.0);
  unpop(t, BUG, 9.6); unpop(t, NBUG, 9.6);
  /* COMPARE: the leaderboard drops in */
  t.set(LBP.el, { opacity: 1 }, 9.75);
  if (!RM) t.fromTo(LBP, { y: 20 }, { y: 66, duration: .25, ease: 'steps(4)', immediateRender: false }, 9.75);
  shake(t, 10.0, 1);
  cueAt(t, 'obj.land', 10.0);
  t.to('#lbB0', { attr: { width: 4 }, duration: .2, ease: STEP(2) }, 10.54);
  cueAt(t, 'obj.tick', 10.54, .4);
  t.to('#lbB1', { attr: { width: 15 }, duration: .4, ease: STEP(5) }, 11.78);
  cueAt(t, 'obj.tick', 11.78, .6);
  fc(t, 'o', 12.1);
  /* "since Dhoni had long HAIR": the ??? avatar is a cricketer with a flowing mullet */
  if (!RM) [13.69, 13.9].forEach(a => { t.set('#avQ', { opacity: .4 }, a); t.set('#avQ', { opacity: 1 }, a + .1); });
  t.set('#avQ', { opacity: 0 }, 14.53); t.set('#avM', { opacity: 1 }, 14.53);
  pop(t, BIGM, 14.33, { s: 2 });
  cueAt(t, 'obj.pop', 14.33, .5);
  if (!RM) [14.73, 14.93, 15.13, 15.33].forEach((a, k) => { t.set(['#avMa', '#bigMa'], { opacity: k % 2 }, a); t.set(['#avMb', '#bigMb'], { opacity: 1 - k % 2 }, a); });
  sparkle(t, 14.53, 78, 44, 14, .8);
  cueAt(t, 'success', 14.53, .5);
  cueAt(t, 'char.hum', 14.7, .4);
  fc(t, 'joy', 14.55);
  hop(t, 14.6, 3);
  t.set({}, {}, 15.4);
},
/* 6 — DRAG: load your quest log (intro only; interaction drives the rest) */
'drag-quest': t => {
  t.set('#setQuest', { opacity: 1 }, 0);
  if (!RM) t.fromTo(QST, { x: 70 }, { x: 0, duration: .35, ease: 'steps(6)', immediateRender: false }, .1);
  cueAt(t, 'obj.whoosh', .1, .45);
  fc(t, 'o', .3);
  hop(t, .35, 3);
  fc(t, 'smile', .7);
  t.fromTo('#dropZone', { opacity: 0 }, { opacity: 1, duration: .2, ease: STEP(2), immediateRender: false }, .7);
  t.call(ctx.armDrag, null, .8);
},
/* 7 — quiz: the boss round ("Boss round. Two questions. No cheat CODES.") */
quiz: t => {
  cueAt(t, 'sting.reveal', .1, .8);
  fc(t, 'o', .2);
  if (!RM) {
    t.fromTo(BOSSP, { y: 40 }, { y: 101, duration: .35, ease: 'steps(5)', immediateRender: false }, .1);
    shake(t, .45, 2);
    cueAt(t, 'obj.land', .45);
  }
  fc(t, 'smile', .9);
  const g = gagT('codes', 2.7);
  pop(t, CODE, g - 1.2);
  cueAt(t, 'obj.pop', g - 1.2, .5);
  $$('#codeBox .cc').forEach((c, i) => { t.set(c, { opacity: 1 }, g - .62 + i * .13); cueAt(t, 'ui.tap', g - .62 + i * .13, .35); });
  t.set(DEN, { x: 48, y: 52 }, g);
  slam(t, DEN, g);
  cueAt(t, 'char.no', g, .8);
  t.call(ctx.mark, ['codes'], g);
  shake(t, g + .02, 2);
  fc(t, 'frown', g);
  unpop(t, DEN, g + 1.0); unpop(t, CODE, g + 1.0);
  fc(t, 'smile', g + 1.1);
},
/* 8 — end card: "Strength can rise before size. Keep showing up, and judge the trend." */
end: t => {
  fc(t, 'joy', 0);
  t.set('#clear', { opacity: 1 }, .1);
  if (!RM) t.fromTo(CLR, { s: 0 }, { s: 1, duration: .3, ease: 'steps(4)', immediateRender: false }, .1);
  cueAt(t, 'fanfare', .1);
  t.set('#wk8L', { opacity: 1 }, .5);
  pop(t, WK8, .5);
  STS.forEach((p, i) => { pop(t, p, .8 + i * .3, { s: i === 2 ? 1.2 : 1.6 }); cueAt(t, 'obj.tick', .8 + i * .3, .4 + i * .2); });
  t.set('#cont', { opacity: 1 }, 1.8);
  if (!RM) {
    const bl = gsap.timeline({ repeat: -1 });
    bl.set('#cont', { opacity: 0 }, .5).set('#cont', { opacity: 1 }, .9).set({}, {}, 1.2);
    t.add(bl, 2.2);
    const fw = gsap.timeline({ repeat: -1, repeatDelay: .8 });
    [[16, 50], [80, 50], [48, 88]].forEach(([x, y], i) => sparkle(fw, i * .7, x, y, 12, .3));
    t.add(fw, 1.2);
    t.call(cheerLoop, null, 2.4);
  }
  M.stat(t, 1.2, 0, 56, .3); M.stat(t, 1.5, 1, 52, .3);
}
};

/* a camera flash over the drawing only (never over the dock) */
function flashLoc(t, at, sel = '#flashLoc') { t.fromTo(sel, { opacity: .8 }, { opacity: 0, duration: .4, ease: RM ? 'none' : 'steps(4)', immediateRender: false }, at); }
/* collect XP coin i at `at` (coin hops up and vanishes) */
function collect(t, i, at, k) {
  const p = MC[i];
  if (!RM) t.to(p, { y: MAP[i][1] - 16, duration: .12, ease: 'steps(2)' }, at);
  t.set(p.el, { opacity: 0 }, at + .14);
  cueAt(t, 'obj.tick', at, k);
  sparkle(t, at + .02, MAP[i][0], MAP[i][1] - 14, 6, .2);
}
/* walk (not zip) along the map to point i, arriving at `at + d` */
function walk(t, at, i, d) {
  if (RM) { t.set(H, { cx: MAP[i][0], gy: MAP[i][1] }, at + d); return; }
  t.to(H, { cx: MAP[i][0], gy: MAP[i][1], duration: d, ease: `steps(${Math.round(d / .15)})` }, at);
  for (let k = 0; k < Math.floor(d / .3); k++) { t.set(H, { jy: -1 }, at + k * .3); t.set(H, { jy: 0 }, at + k * .3 + .15); cueAt(t, 'obj.hop', at + k * .3, .15); }
}
/* the week-six lag: stuttering scroll, wobble and glitch tears (a loop until the right answer) */
function startLag() {
  killLoop();
  const t = loopT = gsap.timeline({ repeat: -1 });
  const TS = TSP;
  if (!RM) {
    t.to(TS, { x: -12, duration: .3, ease: 'none' }, 0).set(TS, { x: -12 }, .3).to(TS, { x: -24, duration: .2, ease: 'none' }, .7).set(TS, { x: 0 }, .9)
      .to(TS, { x: -18, duration: .4, ease: 'none' }, .9).set(TS, { x: -18 }, 1.3).to(TS, { x: -24, duration: .1, ease: 'none' }, 1.6).set(TS, { x: 0 }, 1.7);
    t.fromTo(W, { ph: 0 }, { ph: Math.PI * 4, duration: 1.8, ease: 'none', immediateRender: false }, 0);
    M.glitch(t, 0, 1.8, 30, 100, 11);
  }
  t.set({}, {}, 1.8);
}
function cardsReady(on) {
  if (ctx.state.tap && ctx.state.tap.done) return;
  $$('.card[data-k]').forEach(c => { if (c.classList.contains('wrong')) return; c.disabled = !on; c.style.opacity = on ? '' : '.55'; });
}
function cheerLoop() {
  if (RM) return;
  const t = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
  hop(t, 0, 5);
}
/* drag-beat gags: a new drop cuts the previous drop's gag */
let dragTl = null, quizTl = null;
const DRAG_GAGS = [GPAN, CONS, CART, PLAY, SAVE, SAVED, DAYS, SKIPX];
function dragGag() { if (dragTl) dragTl.kill(); hideAll(DRAG_GAGS); gsap.set('#tueX', { opacity: 0 }); return (dragTl = gsap.timeline()); }

/* ============================================================ hooks for the engine */
return {
  /* voice sync: scene time of each named moment (the lesson maps them to words); scene s = voice s */
  moments: {
    hook: { start: .46, phone: 3.60, smooth: 4.82, strong: 6.00, sore: 7.21, mirror: 8.31, real: 11.20 },
    driver: { brain: 2.23, setup: 5.74, balance: 6.38, path: 6.88, engine: 9.66, stall: 11.77, signals: 12.49, chart: 13.85, later: 19.71, pattern: 22.22 },
    soreness: { boss: 1.65, repeat: 3.36, shrink: 5.25, still: 9.15, sit: 11.11 },
    swelling: { pump: 2.65, cards: 4.97, story: 8.64, photos: 9.86, wedding: 13.26 },
    newbie: { fast: 1.34, later: 4.05, slow: 6.19, bug: 8.40, board: 10.00, mullet: 14.53 }
  },
  rests: {},
  idle: {},
  ends: { hook: 12.3, driver: 23.4, soreness: 13.85, swelling: 14.9, newbie: 15.4 },
  target: 'the quest log',
  tagClasses: ['t-gold', 't-lime', 't-pink', 't-cyan', 't-pink', 't-gold', 't-lime', 't-cyan', 't-lime'],
  tokenIcon: tok => ({ cls: '', html: ITEMS[tok.id] ? `<svg viewBox="-1 -1 12 12" shape-rendering="crispEdges" aria-hidden="true">${itemRows(tok.id)}</svg>` : '' }),
  beats: BEATS,
  reset: n => { resetScene(START[n] || {}); cue('ambient.day'); },
  boot() { resetScene(START[0]); Object.assign(H, { cx: 30 }); gsap.set('#heroPos', { opacity: 1 }); M.redraw(); },
  onKill() { killLoop(); },
  tick: () => { draw(); M.tick(); ctx.hold('strain', strainLevel()); },
  ambient() {
    const amb = ctx.amb;
    M.heroIdle(amb);
    if (RM) return;
    $$('#stars .tw').forEach((s, i) => amb(gsap.to(s, { opacity: .25, duration: 1.4 + (i % 3) * .5, ease: 'steps(2)', yoyo: true, repeat: -1, delay: i * .37 })));
  },
  tap: {
    pre(react) {
      gsap.ticker.tick();   /* catch the clock up before the player creates the reaction's voice track (see right) */
      react.set(H, { shx: 0, jy: 0 }, 0);
      hideAll([QB, PROG, CHAT, CTRL]);
      gsap.set(['#hL', '#hR', '#qNoHi'], { opacity: 0 }); gsap.set('#qCur', { x: 0 });
      Object.assign(HL, { x: 0, r: 0 }); Object.assign(HR2, { x: 0, r: 0 });
    },
    wrong(k, react) {
      if (k === 'a') {
        /* "RAGE-QUIT over one messy week? NO. SLEEP, STRESS and normal variation can move performance around." */
        const g = gagT('quit', 2.04), wS = wordT('tap-a', 'Sleep', 2.36), wT = wordT('tap-a', 'stress', 2.94), wP = wordT('tap-a', 'performance', 4.71);
        react.set(CTRL.el, { opacity: 1 }, .14);
        if (RM) react.set(CTRL, { x: 80, y: 30 }, .14);
        else { react.fromTo(CTRL, { x: 38, y: 62, r: 0 }, { x: 96, y: 26, duration: .5, ease: 'steps(6)', immediateRender: false }, .14); for (let i = 0; i < 6; i++) react.set(CTRL, { r: i * 60 }, .14 + i * .08); }
        cueAt(react, 'obj.whoosh', .14, .7);
        react.set(CTRL.el, { opacity: 0 }, .66);
        if (!RM) { react.set(W, { jy: -3 }, .14); react.set(W, { jy: 0 }, .3); }
        pop(react, QB, .8);
        cueAt(react, 'obj.pop', .8, .5);
        react.set('#qNoHi', { opacity: 1 }, g);
        react.set('#qCur', { x: 22 }, g);
        cueAt(react, 'ui.tap', g, .8);
        sparkle(react, g, 60, 47, 8, .5);
        react.call(ctx.mark, ['quit'], g);
        unpop(react, QB, g + .3);
        if (!RM) { react.set(MOON, { y: 27 }, wS); react.set(MOON, { y: 31 }, wS + .16); react.set(CLOUD, { x: 88 }, wT); react.set(CLOUD, { x: 84 }, wT + .08); react.set(CLOUD, { x: 86 }, wT + .16); }
        cueAt(react, 'obj.hop', wS, .4);
        cueAt(react, 'char.wobble', wT, .4);
        if (!RM) [0, 1, 2, 3].forEach(i => react.set(W, { jy: [-4, 3, -2, 0][i] }, wP - .5 + i * .2));
      } else {
        /* "DITCH the program after one bad week? That's breaking up over one late REPLY. Judge the trend across sessions." */
        const g = gagT('reply', 4.27), wA = wordT('tap-c', 'after', 1.08), wB = wordT('tap-c', "That's", 2.36), wJ = wordT('tap-c', 'Judge', 5.01);
        react.set(PROG, { x: 34, y: 36 }, .14); pop(react, PROG, .14);
        unpop(react, MOON, wB - .2); unpop(react, CLOUD, wB - .2);
        cueAt(react, 'obj.pop', .14, .5);
        if (!RM) react.to(PROG, { x: 120, y: 20, r: 90, duration: .4, ease: 'steps(5)' }, wA);
        else unpop(react, PROG, wA);
        cueAt(react, 'obj.whoosh', wA, .6);
        react.set(PROG.el, { opacity: 0 }, wA + .42);
        pop(react, CHAT, wB, { s: 1.5 });
        cueAt(react, 'obj.pop', wB, .5);
        if (!RM) for (let i = 0; i < 4; i++) $$('#dots .dt').forEach((d, j) => react.set(d, { opacity: j <= i % 3 ? 1 : 0 }, wB + .4 + i * .35));
        react.set('#dots .dt', { opacity: 1 }, g - .2);
        react.set(['#hL', '#hR'], { opacity: 1 }, g);
        if (!RM) { react.to(HL, { x: -2, r: -15, duration: .15, ease: 'steps(2)' }, g); react.to(HR2, { x: 2, r: 15, duration: .15, ease: 'steps(2)' }, g); }
        cueAt(react, 'char.no', g, .6);
        react.call(ctx.mark, ['reply'], g);
        unpop(react, CHAT, wJ);
        pop(react, MOON, wJ + .2); pop(react, CLOUD, wJ + .2);
      }
    },
    right(k, react) {
      /* render the reaction in the click's own frame: tap-b's first word starts 20 ms into the clip, sooner than the
         next ticker frame would show its caption (KIT-NEEDS.md, start-first-8-weeks) */
      gsap.ticker.tick();
      /* "Correct. One messy week isn't failure. Judge the TREND across sessions." */
      const wJ = wordT('tap-b', 'Judge', 2.55), wS = wordT('tap-b', 'sessions', 3.73);
      react.call(killLoop, null, 0);
      react.set('#glitch .gl', { opacity: 0 }, 0);
      react.set(W, { a: 0, ph: 0 }, 0);
      M.scrollLoop(react, TSP, .05, 4.5, 24, 40);
      react.set(TARR.el, { opacity: 1 }, .3);
      M.drawPx(react, '.ta', .3, wS - .3);
      [.3, wJ].forEach(a => cueAt(react, 'obj.draw', a, .4));
      react.set('#tHead', { opacity: 1 }, wS);
      sparkle(react, wS, 84, 40, 10, .6);
      unpop(react, WK6, wS);
      react.set(WK6OK, { x: 30, y: 31 }, wS); pop(react, WK6OK, wS);
      cueAt(react, 'success', wS, .6);
    }
  },
  drag: {
    hover(on) {
      gsap.set('#ring', { stroke: on ? C.lime : C.cyan });
      gsap.set('#ringFill', { opacity: on ? .14 : 0 });
      face(on ? 'o' : 'smile');
    },
    select() { gsap.set('#ring', { stroke: C.lime }); },
    clear() { gsap.set('#ring', { stroke: C.cyan }); },
    arm() { if (!RM) gsap.to('#ring', { strokeDashoffset: -5, duration: .6, ease: 'steps(5)', repeat: -1 }); },
    /* "Be perfect" hits the quest log and bounces: the hero says NOPE */
    reject(tok, k) {
      const t = gsap.timeline();
      $('#itemFIn').innerHTML = itemRows(k);
      t.set('#itemF', { opacity: 1 });
      t.set(ITEMF, { x: 63, y: 20, s: 2, r: 0 });
      if (!RM) {
        t.to(ITEMF, { y: 46, duration: .2, ease: 'steps(3)' });
        t.call(() => cue('obj.land'));
        t.to(ITEMF, { x: 104, y: 10, r: 180, duration: .55, ease: 'steps(7)' }, .25);
      } else t.to('#itemF', { opacity: 0, duration: .4 }, .5);
      t.set('#itemF', { opacity: 0 }, .8);
      t.set(NOPE, { x: H.cx, y: heroTop() - 13 }, .22);
      t.set('#nope', { opacity: 1 }, .22);
      pop(t, NOPE, .22);
      cueAt(t, 'char.no', .22, .8);
      t.call(face, ['frown'], .22);
      shakeHead(t, .3, 3);
      unpop(t, NOPE, 1.4);
      t.call(face, ['smile'], 1.5);
      if (k !== 'perfect' || ctx.state.drag.skipping) return;
      /* "…reasons to skip TUESDAY": the TUE box gets a SKIP stamp */
      const G2 = dragGag(), g = gagT('tuesday', 3.72);
      pop(G2, DAYS, g - .9);
      cueAt(G2, 'obj.pop', g - .9, .5);
      G2.set(SKIPX, { r: -15 }, g - .2);
      slam(G2, SKIPX, g, 1.2);
      G2.set('#tueX', { opacity: 1 }, g);
      shake(G2, g + .02, 1);
      cueAt(G2, 'obj.stamp', g);
      G2.call(ctx.mark, ['tuesday'], g);
      unpop(G2, SKIPX, g + 1.1); unpop(G2, DAYS, g + 1.1);
    },
    accept(k, idx) {
      const t = gsap.timeline(), row = $$('#quest .qrow')[ROWOF[k] ?? idx];
      $('#itemFIn').innerHTML = itemRows(k);
      const ry = 26 + 17 + (ROWOF[k] ?? idx) * 12 + 2;
      t.set('#itemF', { opacity: 1 });
      t.set(ITEMF, { x: 63, y: 18, s: 2, r: 0 });
      if (!RM) {
        t.fromTo(ITEMF, { s: 0 }, { s: 2.4, duration: .15, ease: 'steps(3)', immediateRender: false }, 0);
        t.to(ITEMF, { s: 2, duration: .06, ease: 'steps(1)' }, .15);
        t.to(ITEMF, { x: 41, y: ry, s: .8, duration: .35, ease: 'steps(5)' }, .3);
      }
      t.set('#itemF', { opacity: 0 }, .7);
      cueAt(t, 'drag.drop.ok', ctx.state.drag.skipping ? 0 : .7);   /* Skip: the drop sounds at once */
      t.set(row.querySelectorAll('.qtxt, .qtick'), { opacity: 1 }, .7);
      t.set(row.querySelector('.qcur'), { opacity: .6 }, .7); t.set(row.querySelector('.qcur'), { opacity: 0 }, 1.3);
      poof(t, .7, 40, ry, 6);
      sparkle(t, .72, 60, ry, 10, .4);
      t.call(face, ['joy'], .75);
      squash(t, .75, .86);
      pop(t, FLS, .8, { s: 1.2 });
      t.set(STRK, { x: 72, y: 20 }, .8); pop(t, STRK, .8);
      unpop(t, FLS, 1.8); unpop(t, STRK, 1.8);
      M.stat(t, .8, 0, M.ST[0].v + 2, .1);
      t.call(face, ['smile'], 1.6);
      /* the last power-up completes the quest log */
      if (ctx.state.drag.delivered.length >= Object.keys(ROWOF).length) {
        cueAt(t, 'success', .8, .7);
        sparkle(t, .85, 63, 50, 22, .6);
      }
      if (ctx.state.drag.skipping) return;
      if (k === 'show') {
        /* "You can't LEVEL up if you never load the GAME": the cartridge clicks into the console — PLAY! */
        const G2 = dragGag(), g = gagT('game', 2.75);
        hop(G2, wordT('drag-show', 'level', 1.42), 4);
        pop(G2, GPAN, g - 1.25);
        pop(G2, CONS, g - 1.2, { s: 1.5 });
        cueAt(G2, 'obj.pop', g - 1.2, .5);
        G2.set(CART, { y: RM ? 23 : 15 }, g - .9);
        pop(G2, CART, g - .9, { s: 1.2 });
        if (!RM) G2.to(CART, { y: 23, duration: .25, ease: 'steps(3)' }, g - .25);
        cueAt(G2, 'obj.tick', g, .8);
        pop(G2, PLAY, g, { s: 1.2 });
        const [gx, gy] = M.lensXY(LGAME, 18, 22);
        sparkle(G2, g, gx, gy, 10 * LGAME.k, .5);
        G2.call(ctx.mark, ['game'], g);
        [GPAN, CONS, CART, PLAY].forEach(p => unpop(G2, p, g + 1.2));
      } else if (k === 'log') {
        /* "…Now your progress has a SAVE file" */
        const G2 = dragGag(), s = wordT('drag-log', 'save', 4.03);
        pop(G2, GPAN, s - .35);
        pop(G2, SAVE, s - .3, { s: 2 });
        cueAt(G2, 'obj.pop', s - .3, .5);
        pop(G2, SAVED, s, { s: 1.2 });
        cueAt(G2, 'obj.tick', s, .6);
        [GPAN, SAVE, SAVED].forEach(p => unpop(G2, p, s + 1.1));
      } else if (k === 'practise') {
        /* "Same moves, more chances to learn": two easy curls */
        const G2 = dragGag(), s = wordT('drag-practise', 'Same', 2.46);
        G2.set(R, { wt: 1 }, s - .2);
        M.reps(G2, s, [[.4, 1], [.4, 1]]);
        G2.set(R, { wt: 0 }, s + 1.0);
      }
    },
    finish() { gsap.to('#dropZone', { opacity: 0, duration: .2, delay: .4, ease: 'steps(2)' }); },
    /* the drag outro: the streak squares light up one by one */
    outro(o) {
      $$('#streakG .sq').forEach((q, i) => { o.set(q, { fill: C.lime }, .3 + i * .4); cueAt(o, 'obj.tick', .3 + i * .4, .3 + i * .08); });
      M.stat(o, 1.0, 1, 44, .4); M.stat(o, 2.0, 2, 6, .3);
      sparkle(o, 3.5, 63, 89, 12, .6);
      o.call(face, ['joy'], 3.55);
    }
  },
  quiz: {
    answer(i, j, ok) {
      if (quizTl) quizTl.kill();
      const t = quizTl = gsap.timeline();
      gsap.set('#statHud', { opacity: 1 });
      if (ok) {
        if (!RM) {
          t.to(H, { cx: H.cx + 18, duration: .2, ease: 'steps(3)' }, 0);
          t.to(H, { cx: H.cx, duration: .25, ease: 'steps(3)' }, .3);
          [3, -3, 2, -2, 0].forEach((x, k) => t.set(BOSSP, { x: 72 + x }, .2 + k * .06));
          t.set(BOSSP, { sx: 1.12, sy: .88 }, .2); t.set(BOSSP, { sx: 1, sy: 1 }, .45);
          shake(t, .2, 2);
        }
        sparkle(t, .2, 72, 80, 16);
        t.set($$('#bossHp .heart')[1 - i] || {}, { opacity: 0 }, .25);
        cueAt(t, 'obj.land', .2);
        t.call(face, ['joy'], .2);
        /* "Correct. Achievement UNLOCKED." — the padlock pops open */
        const g = gagT('unlocked', 1.05);
        hideAll([APAN, LOCK, ACH, UNL]); SHK.x = 0; SHK.y = 0;
        /* the toast takes the HUD's place for a moment (it would peek out above it) */
        t.set('#statHud', { opacity: 0 }, g - .6);
        t.set('#statHud', { opacity: 1 }, g + 1.76);
        pop(t, APAN, g - .6);
        pop(t, LOCK, g - .55, { s: 2 });
        pop(t, ACH, g - .5);
        cueAt(t, 'obj.pop', g - .5, .6);
        t.set(SHK, { y: -3, x: 2 }, g);
        slam(t, UNL, g);
        cueAt(t, 'obj.tick', g, .9);
        t.call(ctx.mark, ['unlocked'], g);
        const [ax, ay] = M.lensXY(LACH, 12, 8);
        sparkle(t, g, ax, ay, 9 * LACH.k);
        [APAN, LOCK, ACH, UNL].forEach(p => unpop(t, p, g + 1.6));
      } else {
        t.call(face, ['frown'], 0);
        if (!RM) {
          t.to(BOSSP, { y: 95, duration: .12, ease: 'steps(2)' }, 0);
          t.to(BOSSP, { y: 101, duration: .12, ease: 'steps(2)' }, .12);
          t.to(BOSSP, { y: 95, duration: .12, ease: 'steps(2)' }, .3);
          t.to(BOSSP, { y: 101, duration: .12, ease: 'steps(2)' }, .42);
          shakeHead(t, .1, 2);
        }
      }
      t.call(face, ['smile'], 1.4);
    }
  }
};
  }
});
})();
