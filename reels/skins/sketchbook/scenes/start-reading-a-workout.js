/* LiftLog live reel — SKETCHBOOK scene for lesson "start-reading-a-workout" (narration v1, batch 1).
   Built on the sketchbook SCENE KIT (../kit/kit.js, catalogue ../KIT.md). This file is the lesson's COMPOSITION:
   the scary workout line `3 × 8–10 @ 2 RIR, 2 MIN REST` is decoded page by page. One notebook page per beat,
   choreography laid out on the recorded words (scene s = voice s), every joke's gag key frame on its punchline word.
   SHOWPIECE (drawn from scratch for this lesson): the exam paper turns over and the line breaks apart — its four
   chunks lift off, hang while the page flips, and drop one by one into the tick-box rows of a to-do sticky. */
(() => {
'use strict';
const K = ReelKit.sketchbook, P = K.parts, { INK, RED, YEL, PNK, BLU, BP, SY, SP, SB, GRY, LIL, MNT } = K.C;
const { ink, fil, oval, loop, rectD, rrect, sbox, dashL, dashQ, arcPts, cloud, star4, asterisk, check, cross, letters } = P;
const PUR = '#8a5cd6';
const SV = (inner, fill) => `<svg viewBox="0 0 40 40">${fill || ''}${inner}</svg>`;
const ST = 'fill="none" stroke="#1f2430" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  sets: SV(`<path d="M7 9h14v12H7zM13 15h14v12H13zM19 21h14v12H19z" ${ST}/>`, '<path d="M7 9h14v12H7z" fill="#fff3a3"/><path d="M13 15h14v12H13z" fill="#ffd9e5"/><path d="M19 21h14v12H19z" fill="#d8f0ff"/>'),
  reps: SV(`<path d="M10 9l1 22M17 9l1 22M24 9l1 22M31 9l1 22M6 26L36 13" ${ST}/>`, '<path d="M6 17h30v8H6z" fill="#ffe45c"/>'),
  rir: SV(`<path d="M20 5C21 11 30 16 30 24C30 30 25 34 20 34C15 34 10 30 10 24C10 16 19 11 20 5Z" ${ST}/>`, '<path d="M20 5C21 11 30 16 30 24C30 30 25 34 20 34C15 34 10 30 10 24C10 16 19 11 20 5Z" fill="#8fd3ff"/>'),
  rest: SV(`<path d="M10 5h20M10 35h20M13 5c0 9 7 10 7 15s-7 6-7 15M27 5c0 9-7 10-7 15s7 6 7 15" ${ST}/>`, '<path d="M15 31c1-4 3-5 5-6 2 1 4 2 5 6zM16 11h8c-1 3-3 4-4 5-1-1-3-2-4-5z" fill="#ffe45c"/>'),
  skip: SV(`<path d="M5 10l13 10-13 10zM19 10l13 10-13 10z" ${ST}/>`, '<path d="M5 10l13 10-13 10zM19 10l13 10-13 10z" fill="#ff8fb1"/>')
};
/* a hidden gag group (placement transform on a wrapper so GSAP x/y/scale on the gag never wipe it) */
const G = (id, inner, x) => { const g = `<g id="${id}" class="gag" opacity="0">${inner}</g>`; return x ? `<g transform="${x}">${g}</g>` : g; };
/* a resettable group (GSAP moves it; reset puts it back) */
const R = (id, inner, cls = '') => `<g id="${id}" class="rs ${cls}">${inner}</g>`;

/* ---- the workout line, split into its four chunks (laid out with the kit's lettering metrics) ---- */
const CH = ['3 ×', '8–10', '@ 2 RIR,', '2 MIN REST'];
const lw = (str, size) => { const s = size / 12; let w = 0; for (const c of str) w += c === ' ' ? 5 * s : ((/[!:.,']/.test(c) ? 3 : /[()]/.test(c) ? 6 : c === '@' ? 10 : 8) * s + 2.6 * s); return w - 2.6 * s; };
const layout = (size, cx, gap) => { const ws = CH.map(c => lw(c, size)); const W = ws.reduce((a, b) => a + b, 0) + gap * (CH.length - 1); let x = cx - W / 2; return ws.map(w => { const c = x + w / 2; x += w + gap; return { c, w, x0: c - w / 2 }; }); };
const HL = layout(13, 193, 11);           /* hook: across the exam paper at y 84 */
/* drag: today's plan in two big rows (the tokens fill a tall dock, so the drawing is small there) */
const PL = (() => { const out = []; [[[0, 1], 104, 32, 18], [[2, 3], 172, 24, 12]].forEach(([ids, y, size, gap]) => {
  const ws = ids.map(i => lw(CH[i], size)), W = ws.reduce((a, b) => a + b, 0) + gap * (ids.length - 1); let x = 180 - W / 2;
  ids.forEach((i, k) => { out[i] = { c: x + ws[k] / 2, w: ws[k], x0: x, y, size }; x += ws[k] + gap; }); }); return out; })();
/* a chunk in marker; the "@" is drawn with a finer stroke so it stays readable at small sizes */
const chunkInk = (str, cx, y, size, o = {}) => {
  if (str[0] !== '@') return letters(str, cx, y, size, o);
  const s = size / 12, x0 = cx - lw(str, size) / 2, rest = str.slice(2);
  return letters('@', x0 + 5 * s, y, size, Object.assign({}, o, { w: Math.max(1.5, (o.w || 2.6) * .6) })) + letters(rest, x0 + 17.6 * s + lw(rest, size) / 2, y, size, o);
};
/* the tea-cup gag drawn 1.4x (it pops up while the five drag tokens keep the page small) */
const CUPX = 'translate(72 420) scale(1.4) translate(-70 -402)';
const HY = 84, TODO_X = 98, TODO_Y = i => 72 + i * 30;

/* ---- reps beat: number line 1..12 ---- */
const NX0 = 36, NX1 = 324, NY = 392, NXof = i => NX0 + (i - 1) * (NX1 - NX0) / 11;

/* ============================================================ the notebook pages (one composition per beat) */
const PG = {};
/* start screen */
PG.pgStart = `
  ${P.examPaper(40, 40, 280, 150, '')}
  ${letters('Q1.', 92, 66, 14, { seed: 3 })}${letters('3 × 8–10 @ 2 RIR', 186, 112, 15, { seed: 4 })}${letters('2 MIN REST', 186, 146, 15, { seed: 5 })}
  ${letters('?', 300, 226, 40, { s: RED, w: 5, seed: 6 })}${letters('?', 60, 240, 24, { s: RED, seed: 7 })}
  ${ink(star4(330, 300, 8), { w: 2 })}${ink(asterisk(34, 320, 6), { s: BP, w: 2 })}`;
/* 0 hook: the exam paper -> the to-do list (showpiece) */
PG.pgHook = `
  ${R('hkPaper', `${P.examPaper(16, 14, 330, 174, '', { step: 34 })}
    ${letters('Q1.', 70, 42, 15, { seed: 11 })}${letters('(10 MARKS)', 280, 42, 10, { s: RED, seed: 12, w: 2 })}
    ${ink('M60 124C80 118 100 130 120 122C140 116 160 128 180 121C200 116 220 127 236 121', { s: GRY, w: 2.4 })}
    ${ink('M60 158C84 152 104 162 128 156C150 150 170 160 196 154', { s: GRY, w: 2.4 })}${letters('Q2.', 290, 124, 10, { s: GRY, seed: 13, w: 1.8 })}`)}
  ${R('todo', `${P.sticky(192, 100, 296, 162, SY, -1.2, `${letters('TO DO', 192, 38, 15, { seed: 14 })}
    ${[0, 1, 2, 3].map(i => ink(sbox(66, TODO_Y(i) - 9, 18, 18, 1.5), { w: 2.6 })).join('')}`)}`)}
  ${CH.map((c, i) => R('ch' + i, chunkInk(c, HL[i].c, HY, 13, { seed: 100 + i, w: 2.7 }), 'chunk')).join('')}
  ${G('gQ', letters('?', 300, 238, 58, { s: RED, w: 6.5, seed: 15 }))}
  ${G('hkSweat', `${P.drop(140, 268, 5)}${P.drop(224, 262, 5)}${P.drop(186, 246, 4)}`)}
  ${G('hkLoop', ink(loop(92 + HL[1].w / 2 + 8, TODO_Y(1), HL[1].w / 2 + 40, 15), { s: RED, w: 3.6 }))}
  ${G('hkPen', `<g id="hkPenI">${P.redPen('hkPenP')}</g>`)}`;
PG.pgDesk = P.deskFront(180, 420, 196);
/* 1 reps: number line, tallies, the dumbbell rack */
PG.pgReps = `
  ${R('rpStk', P.sticky(78, 50, 116, 62, SY, -4, `${letters('8–10', 78, 44, 20, { seed: 21, w: 3.4 })}${letters('REPS', 78, 70, 10, { seed: 22, w: 2 })}`), 'stk')}
  ${ink('M14 302C110 299 250 304 346 300', { w: 3 })}
  ${P.rackDb(296, 300, 2)}${R('rkDb', P.dumbbell(326, 258, false))}
  <g id="rpBand">${P.highlight(NXof(8) - 13, NXof(10) + 13, NY + 1, { w: 20 })}</g>
  ${P.numberLine(NX0, NX1, NY, 1, 12)}
  <g id="rpBrk">${ink(`M${NXof(8) - 10} 330L${NXof(8) - 10} 320L${NXof(10) + 10} 320L${NXof(10) + 10} 330`, { s: RED, w: 3.2 })}${letters('8–10', (NXof(8) + NXof(10)) / 2, 304, 13, { s: RED, seed: 23 })}</g>
  ${Array.from({ length: 8 }, (_, i) => `<g class="rt">${ink(`M${NXof(i + 1) - 1} 336L${NXof(i + 1) + 1} 370`, { w: 3.4 })}</g>`).join('')}
  ${[9, 10].map(n => `<g class="rg">${ink(dashL(NXof(n), 336, NXof(n) + 1, 370, 4), { s: BP, w: 3 })}</g>`).join('')}
  <g id="rpLoop">${ink(P.dashArc(214, 214, 36, -150, 150, 9), { s: RED, w: 3 })}${ink('M240 236L245 249L232 248', { s: RED, w: 3 })}${letters('1 REP', 214, 150, 12, { s: RED, seed: 24 })}</g>
  ${G('rpDown', P.dumbbell(204, 296, false))}
  <g id="rpRem">${letters('2 LEFT', (NXof(9) + NXof(10)) / 2, 432, 9, { s: BP, seed: 25, w: 1.8 })}</g>`;
/* 2 set: the logbook page, SET 1 sticky, Ego's thought bubble */
PG.pgSet = `
  ${Array.from({ length: 8 }, (_, i) => R('stT' + i, ink(`M${60 + i * 16} 40L${62 + i * 16} 76`, { w: 3.4 }), 'stt')).join('')}
  <g id="stLog" transform="rotate(-2 140 260)">
    ${fil(rectD(22, 112, 236, 290), 'rgba(31,36,48,.12)', { dx: 5, dy: 6 })}${fil(rectD(22, 112, 236, 290), '#fff', { dx: 0, dy: 0 })}
    ${ink([196, 256, 316, 376].map(y => `M26 ${y}L254 ${y}`).join(''), { s: BLU, w: 1.6 })}${ink('M118 150L118 398', { s: PNK, w: 2 })}
    ${ink(sbox(22, 112, 236, 290, 3), { w: 3 })}
    ${letters('LOGBOOK', 140, 136, 15, { seed: 31 })}${letters('SET', 70, 176, 11, { seed: 32 })}${letters('REPS', 186, 176, 11, { seed: 33 })}
  </g>
  ${R('stStk', P.sticky(70, 226, 84, 46, SY, -5, letters('SET 1', 70, 228, 13, { seed: 34 })), 'stk')}
  <g id="stHonest">${letters('8', 182, 228, 30, { seed: 35, w: 4 })}</g>
  ${G('stEgoNum', `${letters('12!!', 196, 230, 30, { s: PUR, w: 4.4, seed: 36 })}`)}
  ${G('stStrike', ink('M146 236C170 226 214 222 246 214', { s: RED, w: 5 }))}
  ${G('stBubble', P.thought(286, 108, 66, 50, 300, 250))}
  ${G('stEgo', `<g id="stEgoB">${P.egoBuddy('stE')}</g>`, 'translate(286 150) scale(.62)')}
  ${G('stPhone', `<g id="stPhoneI">${P.phone(332, 70, { w: 22, h: 36 })}</g>`)}
  ${G('stFlash', P.flashStar(332, 62, 22))}
  ${G('stLike', `${P.heart(250, 56, 13)}${letters('+1', 278, 52, 11, { s: RED, seed: 37 })}`)}
  <g id="stTick">${ink(check(234, 250, .9), { s: RED, w: 4.2 })}</g>`;
/* 3 rir: A the tank · B estimate / lab / monitor · C practice pages */
PG.pgTank = `
  <g id="rA">
    <g id="rT1">${letters('RIR', 62, 40, 24, { seed: 41, w: 4 })}</g>
    <g id="rT2">${letters('= REPS IN RESERVE', 214, 40, 13, { seed: 42 })}</g>
    <g id="rT2u">${ink('M118 58C170 54 250 56 316 54', { s: RED, w: 3.4 })}</g>
    ${R('rTank', P.tank(222, 168, 196, 100, 'tk', 4, { label: 'CLEAN REPS LEFT', ls: 9, r: 12 }))}
    <g id="tkGlow">${[1, 0].map(i => `<circle class="fl" cx="${(124 + 196 * (i + .5) / 4).toFixed(1)}" cy="176" r="21" fill="${YEL}" fill-opacity=".55"/>`).join('')}</g>
    ${R('rStk', P.sticky(276, 262, 96, 54, PNK, 6, letters('2 RIR', 276, 264, 17, { seed: 43, w: 3 })), 'stk')}
    ${G('rThink', `${P.thought(206, 330, 62, 34, 120, 360)}
      <g id="rG1">${ink(dashL(168, 330, 196, 330, 5), { s: BP, w: 3 })}${letters('+1', 182, 312, 11, { s: BP, seed: 44 })}</g>
      <g id="rG2">${ink(dashL(220, 330, 248, 330, 5), { s: BP, w: 3 })}${letters('+1', 234, 312, 11, { s: BP, seed: 45 })}</g>`)}
  </g>
  <g id="rB">
    <g id="rEst">${letters('ABOUT 2?', 196, 52, 20, { seed: 46, w: 3.4 })}${ink('M110 72C160 68 240 70 290 66', { s: YEL, w: 10, op: .8, c: 'nob' })}</g>
    <g id="rLab">${P.flask(84, 236)}${ink(oval(80, 210, 3) + oval(90, 196, 2.4) + oval(78, 186, 2), { w: 2 })}${letters('LAB', 84, 256, 11, { seed: 47 })}</g>
    <g id="rMon">${P.monitor(196, 140, 120, 70)}</g>
    <g id="rWire">${ink('M200 200C186 260 168 300 138 346', { w: 2.4 })}${ink('M216 210C210 280 182 330 145 360', { w: 2.4, s: RED })}${fil(oval(138, 346, 4.5), GRY, { dx: 0, dy: 0 })}${fil(oval(145, 360, 4.5), GRY, { dx: 0, dy: 0 })}</g>
    <g id="rX1">${ink(cross(84, 210, 34), { s: RED, w: 6 })}</g>
    <g id="rX2">${ink(cross(256, 178, 50), { s: RED, w: 6.5 })}</g>
  </g>
  <g id="rC">
    ${['WEEK 6', 'WEEK 3', 'WEEK 1'].map((w, i) => {
      const cx = 206 + (2 - i) * 7, cy = 196 + (2 - i) * 7;
      return `<g class="rPg" id="rPg${i}">${fil(rectD(cx - 92, cy - 70, 184, 140), '#fff', { dx: 4, dy: 4 })}${ink(sbox(cx - 92, cy - 70, 184, 140, 2), { w: 2.8 })}
        ${letters(w, cx, cy - 48, 12, { seed: 50 + i })}${ink(arcPts(cx, cy + 40, 56, 180, 360, 12), { w: 3 })}
        ${letters('0', cx - 56, cy + 56, 9, { seed: 53 })}${letters('2', cx - 28, cy - 12, 10, { s: RED, seed: 54 })}${letters('4', cx + 56, cy + 56, 9, { seed: 55 })}
        <g class="rNd" id="rNd${i}">${ink(`M${cx} ${cy + 40}L${cx} ${cy - 6}`, { s: RED, w: 3.4 })}</g>${fil(oval(cx, cy + 40, 5), INK, { dx: 0, dy: 0 })}</g>`;
    }).join('')}
    <g id="rOk">${ink(check(286, 232, 1.2), { s: RED, w: 5 })}</g>
  </g>`;
/* 4 tap: three sticky notes, each a mini Buddy at the end of a set */
const TAPS = [[64, 'a', SY, -5, 'yawn', 'COMFORTABLE'], [180, 'b', SP, 3, 'grit', 'HARD'], [296, 'c', SB, -3, 'dizzy', 'AT THE LIMIT']];
PG.pgTap = `
  ${TAPS.map(([cx, k, col, rot, mood], i) => '<g class="tStk">' + P.sticky(cx, 84, 104, 112, col, rot, `${letters(k.toUpperCase(), cx - 34, 46, 16, { seed: 61 + i })}${P.miniBuddy(cx + (mood === 'dizzy' ? 10 : 0), mood === 'dizzy' ? 128 : 126, { mood, s: .82, lying: mood === 'dizzy' })}`) + '</g>').join('')}
  ${TAPS.map(([cx, k, , , , tag], i) => `<g class="tTag" id="tTag${k}">${letters(tag, cx, 158, 9, { s: RED, seed: 64 + i, w: 1.8 })}</g>`).join('')}
  <g id="tSlashA">${ink('M22 40L110 132', { s: RED, w: 5 })}</g><g id="tSlashC">${ink('M250 42L338 132', { s: RED, w: 5 })}</g>
  <g id="tCircB">${ink(loop(180, 84, 66, 64), { s: RED, w: 4 })}</g>
  <g id="tQ">${letters('?', 300, 226, 30, { seed: 67 })}${letters('?', 70, 214, 20, { seed: 68 })}</g>
  ${G('tFour', letters('4 IN RESERVE', 70, 196, 11, { s: RED, seed: 69 }))}
  ${G('tSofa', `<g id="tSofaI">${P.sofa(180, 428, 196)}</g>`)}
  ${G('tZero', letters('0 LEFT', 296, 196, 14, { s: RED, seed: 70 }))}
  ${G('tPlan', P.sticky(300, 252, 92, 52, SY, 5, `${letters('PLAN:', 300, 242, 10, { seed: 71 })}${letters('2 LEFT', 300, 262, 12, { s: RED, seed: 72 })}`))}
  ${G('tDrops', `${P.drop(146, 216, 12)}${P.drop(214, 216, 12)}`)}`;
/* 5 rest: bench + timer (left), the furniture-move frame (right) */
PG.pgRest = `
  ${ink('M8 420C90 417 250 422 352 418', { w: 3 })}
  ${P.bench(140, 420, 130)}
  ${R('rsDb', P.dumbbell(150, 368, false))}
  ${R('rsTimer', P.sandTimer(250, 92, 1.7))}
  <g id="rsClock">${letters('2:00', 250, 160, 18, { s: RED, seed: 81 })}</g>
  <g id="rsSand">${ink('M250 96L250 120', { s: '#d9a95f', w: 3, c: 'nob' })}</g>
  <g id="rsCheat">${letters('CHEATING?', 120, 70, 15, { s: GRY, seed: 82 })}</g>
  <g id="rsCheatX">${ink('M42 74C80 66 150 70 200 60', { s: RED, w: 4.4 })}</g>
  <g id="rsOk">${ink(check(30, 250, 1.1), { s: RED, w: 5 })}</g>
  ${G('rsFrame', `${ink(dashL(214, 246, 350, 246, 11) + dashL(350, 246, 350, 412, 12) + dashL(350, 412, 214, 412, 11) + dashL(214, 412, 214, 246, 12), { w: 2.6, s: BP })}
    ${letters('SKIP THE REST?', 282, 232, 10, { s: BP, seed: 83, w: 1.8 })}
    <g id="rsDrag"><g id="rsBar">${P.barbell(254, 392, 30)}</g><g id="rsScr">${P.scrape(232, 404, 14)}</g>
      <g transform="translate(318 412) rotate(-12)">${P.miniBuddy(0, 0, { mood: 'grit', s: .9 })}</g>${ink('M280 380L298 382', { w: 3 })}</g>
    <g id="rsX">${ink(cross(282, 330, 58), { s: RED, w: 6.5 })}</g>`)}`;
/* 6 adjust: too easy | too hard, the balance scale, information not failure */
PG.pgAdjust = `
  ${R('ajE', P.sticky(84, 40, 140, 46, SY, -4, letters('TOO EASY', 84, 42, 15, { seed: 91 })), 'stk')}
  ${R('ajH', P.sticky(276, 40, 140, 46, SP, 3, letters('TOO HARD', 276, 42, 15, { seed: 92 })), 'stk')}
  <g id="ajLoopE">${ink(loop(84, 40, 84, 34), { s: RED, w: 3.4 })}</g><g id="ajLoopH">${ink(loop(276, 40, 84, 34), { s: RED, w: 3.4 })}</g>
  ${R('ajScale', P.scale(180, 120, 'aj'))}
  <g id="ajPlus">${letters('+', 52, 128, 30, { s: RED, w: 5, seed: 93 })}${letters('SMALL', 52, 158, 9, { s: RED, seed: 94 })}</g>
  <g id="ajMinus">${letters('-', 312, 128, 30, { s: RED, w: 5, seed: 95 })}${letters('A LITTLE', 312, 158, 9, { s: RED, seed: 96 })}</g>
  <g id="ajFour">${P.fuelTank(170, 330, 'ajT')}${letters('4 LEFT', 170, 290, 10, { s: BP, seed: 97 })}</g>
  <g id="ajSquig">${ink('M318 290C326 300 308 310 318 320C328 330 308 340 318 350C326 360 312 370 318 380', { s: RED, w: 3 })}</g>
  <g id="ajHL">${P.highlight(84, 276, 239, { w: 18 })}</g>
  <g id="ajInfo">${letters('INFORMATION,', 180, 238, 15, { seed: 98 })}${letters('NOT FAILURE', 180, 264, 15, { seed: 99 })}</g>
  ${G('ajHeart', `<g id="ajHL1">${fil('M180 330C150 314 146 296 160 290C170 286 178 292 180 300L176 312L182 320Z', PNK, { dx: 2, dy: 2 })}${ink('M180 330C150 314 146 296 160 290C170 286 178 292 180 300', { w: 3 })}${ink('M180 300L176 312L182 320L180 330', { w: 2.6 })}</g>
    <g id="ajHL2">${fil('M180 330C210 314 214 296 200 290C190 286 182 292 180 300L176 312L182 320Z', PNK, { dx: 2, dy: 2 })}${ink('M180 330C210 314 214 296 200 290C190 286 182 292 180 300', { w: 3 })}</g>`)}
  ${G('ajScrib', ink('M146 298L214 304L150 312L216 318L152 326L212 332', { s: RED, w: 4 }))}`;
/* 7 drag: today's plan */
PG.pgPlan = `
  ${letters("TODAY'S PLAN", 180, 38, 18, { seed: 111, w: 3.2 })}${ink('M86 56C140 52 220 54 276 52', { s: RED, w: 3 })}
  <g id="plGlow">${ink('M16 104C120 100 240 108 344 103', { s: YEL, w: 44, op: .3, c: 'nob' })}${ink('M12 172C120 168 240 176 348 171', { s: YEL, w: 36, op: .3, c: 'nob' })}</g>
  ${PL.map((L, i) => `<g class="plHL" id="plHL${i}">${P.highlight(L.x0 - 4, L.x0 + L.w + 4, L.y + 1, { w: L.size * 1.15 })}</g>`).join('')}
  ${P.blank(20, 340, 128, 16)}${P.blank(20, 340, 194, 16)}
  ${PL.map((L, i) => `<g class="plCh" id="plCh${i}">${chunkInk(CH[i], L.c, L.y, L.size, { seed: 120 + i, w: L.size * .19 })}</g>`).join('')}
  ${[0, 1, 2].map(i => R('plSet' + i, P.sticky(84 + i * 96, 252 + (i % 2) * 6, 80, 56, [SY, SP, SB][i], [-6, 2, 7][i], `${letters('SET ' + (i + 1), 84 + i * 96, 238 + (i % 2) * 6, 10, { seed: 130 + i })}${ink(Array.from({ length: 5 }, (_, k) => `M${66 + i * 96 + k * 8} ${272 + (i % 2) * 6 - (22 - i * 2.5)}L${67 + i * 96 + k * 8} ${272 + (i % 2) * 6}`).join(''), { w: 2.6 })}`), 'stk plSet')).join('')}
  <g id="plMarker">${fil(rrect(322, 268, 22, 140, 9), RED, { dx: 2, dy: 2 })}${ink(rrect(322, 268, 22, 140, 9), { w: 3 })}${ink('M322 300L344 300', { w: 2.6 })}${fil('M325 268L333 248L341 268Z', INK, { dx: 0, dy: 0 })}${letters('MARKER', 333, 352, 7, { s: '#fff', seed: 133, w: 1.4 })}</g>
  ${G('plCup', `<g id="plCupI">${P.teaCup(70, 392)}${ink('M30 402L110 402', { w: 3 })}</g>`, CUPX)}
  ${G('plEarn', letters('EARNED?', 156, 334, 15, { seed: 134, w: 2.9 }))}
  ${G('plCupX', ink(cross(66, 370, 27), { s: RED, w: 4.4 }), CUPX)}
  ${G('plStar', `<g id="plStarI">${P.goldStar(314, 104, 26)}</g>`)}
  ${G('plFly', `<g id="plFlyI">${P.flyer(104, 352, 136, 100, 'TUITION', { sub: 'CLASSES', ts: 14, ss: 12 })}</g>`)}
  ${G('plFlyX', ink(cross(104, 352, 50), { s: RED, w: 6.5 }))}`;
/* 8 quiz: back at the desk, relaxed, the decoded line taped on */
PG.pgQuiz = `
  ${letters('?', 300, 120, 50, { seed: 141, w: 6 })}${letters('?', 60, 150, 26, { seed: 142 })}
  <g id="qOk">${ink(loop(300, 116, 40, 40), { s: RED, w: 4 })}${ink(check(300, 120, 1.4), { s: RED, w: 6 })}</g>
  <g id="qNo">${ink('M272 74C288 98 304 140 322 162', { s: RED, w: 4 })}</g>
  ${G('qCalc', `<g id="qCalcI">${P.calculator(300, 270)}</g>`)}
  ${G('qCalcX', ink(cross(300, 274, 40), { s: RED, w: 6 }))}
  ${G('qStar', `<g id="qStarI">${P.goldStar(70, 250, 30)}</g>`)}`;
PG.pgQuizDesk = `${P.deskFront(180, 420, 196)}
  <g transform="rotate(-2 180 377)">${fil(rectD(96, 364, 168, 26), '#fff', { dx: 2, dy: 2 })}${ink(sbox(96, 364, 168, 26, 1.5), { w: 2.4 })}
    ${letters('3 × 8–10 @ 2 RIR, 2 MIN', 180, 378, 8.5, { seed: 143, w: 1.8 })}
    ${fil(rectD(88, 360, 18, 10), 'rgba(255,255,255,.75)', { dx: 0, dy: 0 })}${fil(rectD(254, 360, 18, 10), 'rgba(255,255,255,.75)', { dx: 0, dy: 0 })}</g>`;
/* 9 end: the notebook, closed, with the decoded line as a badge */
PG.pgEnd = `
  ${fil(rrect(70, 30, 230, 290, 16), SB, { dx: 5, dy: 5 })}${ink(rrect(70, 30, 230, 290, 16), { w: 3.4 })}
  ${ink([60, 100, 140, 180, 220, 260, 300].map(y => oval(70, y, 7, 5)).join(''), { w: 2.6 })}
  ${fil(rectD(110, 62, 160, 44), '#fff', { dx: 2, dy: 2 })}${ink(sbox(110, 62, 160, 44, 2), { w: 2.8 })}${letters('MY PLAN', 190, 85, 15, { seed: 151 })}
  ${fil(oval(190, 190, 70, 56), YEL, { dx: 3, dy: 3 })}${ink(oval(190, 190, 70, 56), { w: 3.2 })}
  ${letters('3 × 8–10', 190, 174, 15, { seed: 152 })}${letters('@ 2 RIR', 190, 198, 13, { seed: 153 })}${letters('2 MIN REST', 190, 220, 10, { seed: 154 })}
  ${ink(star4(40, 60, 9), { w: 2.2 })}${ink(star4(330, 120, 8), { w: 2.2 })}${ink(asterisk(330, 300, 6), { s: RED, w: 2.4 })}${ink(asterisk(36, 260, 6), { s: BP, w: 2.4 })}
  ${G('enStamp', P.stamp(206, 280, 150, 42, 'DECODED', { rot: -8, size: 19 }))}`;

ReelEngine.registerScene('sketchbook', 'start-reading-a-workout', {
  html: () => P.svg({ zone: P.dropRing({ x: 8, y: 62, w: 344, h: 144, label: "Today's plan. Drop the parts here." }) }),
  create(ctx) {
const { gsap, RM, $, $$, cue, stage } = ctx;
const M = K.use(ctx);
const svg = $('#scene');
const { cueAt, draw, erase, page, unpage, pageOn, pageOff, hideInk, showInk, pose, props, face, fc, look, hop, place, curl, burst, popIn, popOut, pivot, gagT, wordT } = M;
const TAGC = ['t-y', 't-p', 't-b', 't-y', 't-p', 't-b', 't-y', 't-p', 't-b', 't-y'];

/* ---- build ---- */
$('#buddy').innerHTML = P.buddy();
const { buddy, bdy } = M.buddyRig();
/* lesson props in Buddy's hands: a "?" tag on the dumbbell (a first pick is a guess), an extra plate pair, a bottle */
$('#bDb').insertAdjacentHTML('beforeend', `<g id="bTag" opacity="0"><g id="bTagI">${ink('M62 -41L70 -24', { w: 1.8 })}${fil(rrect(62, -24, 18, 16, 3), '#fff', { dx: 1, dy: 1 })}${ink(rrect(62, -24, 18, 16, 3), { w: 2 })}${letters('?', 71, -16, 10, { s: RED, seed: 9, w: 2 })}</g></g>
  <g id="bPlate" opacity="0">${fil(rectD(35, -55, 6, 28), RED, { dx: 0, dy: 0 })}${fil(rectD(83, -55, 6, 28), RED, { dx: 0, dy: 0 })}${ink(rectD(35, -55, 6, 28) + rectD(83, -55, 6, 28), { w: 2 })}</g>`);
$('#foreL').insertAdjacentHTML('beforeend', `<g id="bBottle" opacity="0">${P.waterBottle(-62, -34)}</g><g id="bMark" opacity="0">${fil(rrect(-68, -96, 12, 62, 5), RED, { dx: 0, dy: 0 })}${ink(rrect(-68, -96, 12, 62, 5), { w: 2.4 })}</g>`);
$('#pages').innerHTML = Object.keys(PG).filter(k => k !== 'pgDesk' && k !== 'pgQuizDesk').map(id => P.page(id, PG[id])).join('');
$('#over').innerHTML = `${P.page('pgDesk', PG.pgDesk)}${P.page('pgQuizDesk', PG.pgQuizDesk)}${M.burstMarkup()}`;
$$('.gag').forEach(g => g.setAttribute('pointer-events', 'none'));
M.initInk(svg);
const gIn = (t, sel, at, d = .45) => { t.set(sel, { opacity: 1 }, at); draw(t, sel, at, d, { quiet: true }); };
const gPop = (t, sel, at, o) => { t.call(showInk, [sel], at); t.set(sel, { opacity: 1 }, at); popIn(t, sel, at, o); };
/* a sticky note slaps down so it LANDS on `at` */
const slap = (t, sel, at, k = .7) => {
  t.call(showInk, [sel], at - .2);
  t.set(sel, { opacity: 1 }, at - .2);
  if (!RM) t.fromTo(sel, { scale: 1.55, rotation: -9, y: -14 }, { scale: 1, rotation: 0, y: 0, duration: .2, ease: 'power3.in', immediateRender: false }, at - .2);
  cueAt(t, 'obj.land', at, k);
};
/* a self-drawn group shown from `at` */
const show = (t, sel, at, d = .4, o = {}) => { t.set(sel, { opacity: 1 }, at); draw(t, sel, at, d, o); };

/* ---- pivots ---- */
gsap.set(['.rs', '.gag', '#gQ', '#hkLoop', '#rT2u', '#tkGlow', '#rEst', '#rX1', '#rX2', '#rOk', '#tCircB', '#tSlashA', '#tSlashC', '#rsCheatX', '#ajLoopE', '#ajLoopH', '#ajPlus', '#ajMinus', '#qOk', '#plGlow'], { transformOrigin: '50% 50%' });
pivot('#ajBeam', 180, 120); pivot('#hkPen', 0, 0); pivot('#hkPenI', 0, 0);
pivot('#bTagI', 62, -41); pivot('#stEgoB', 0, 0); pivot('#rsTimer', 250, 92);
$$('.rPg').forEach(p => { const b = p.getBBox(); gsap.set(p, { transformOrigin: `0px ${b.height / 2}px` }); });
$$('.rNd').forEach((n, i) => { const cx = 206 + (2 - i) * 7, cy = 196 + (2 - i) * 7 + 40; pivot(n, cx, cy); });
pivot('#tkNeedle', 222 - 98 + 30, 168 - 50 - 4);
pivot('#ajTNeedle', 170, 340);
pivot('#tSofaI', 180, 428); pivot('#plCupI', 70, 402); pivot('#plFlyI', 104, 352); pivot('#plStarI', 314, 104); pivot('#qCalcI', 300, 270); pivot('#qStarI', 70, 250);
pivot('#ajHL1', 180, 330); pivot('#ajHL2', 180, 330);
$$('#burst .bs').forEach(b => gsap.set(b, { transformOrigin: '50% 50%' }));
requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('noanim')));

/* ---- reset ---- */
const PAGES = $$('.pg').map(g => g.id);
const DRAG = { v: 0 };
function resetScene() {
  PAGES.forEach(id => { pageOff(id); gsap.set('#' + id, { x: 0, y: 0 }); hideInk('#' + id); });
  M.resetBuddy();
  gsap.set(['#bTag', '#bPlate', '#bBottle', '#bMark'], { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 });
  gsap.set('#bTagI', { rotation: 0 });
  gsap.set('.rs', { x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, skewY: 0, opacity: 1 });
  gsap.set('.gag', { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, scaleY: 1 });
  gsap.set(['#tSofaI', '#plCupI', '#plFlyI', '#plStarI', '#qCalcI', '#qStarI', '#stEgoB', '#hkPenI', '#ajHL1', '#ajHL2', '#rsDrag', '#rsBar'], { x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, scaleY: 1 });
  gsap.set(['#rA', '#rB', '#rC', '.rPg', '#tkGlow', '.tdrop', '#gQ'], { opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, skewY: 0, rotation: 0 });
  gsap.set(['#tkNeedle', '#ajTNeedle', '.rNd', '#ajBeam', '#rsTimer'], { rotation: 0 });
  gsap.set('#burst .bs', { opacity: 0 });
  gsap.set('#dropZone', { opacity: 0 });
  gsap.set('#ring', { fillOpacity: 0, strokeDashoffset: 0 });
  gsap.set(['.plCh', '.plHL', '#plGlow'], { opacity: 0 });
  DRAG.v = 0;
}

/* ============================================================ beats (scene s = voice s; word times in comments) */
const BEATS = {
/* 0 — hook: "Your plan has a LINE like this. It looks like a board EXAM question. / RELAX. It's a short set of
   INSTRUCTIONS, not a maths exam. Let's DECODE it."  (exam 3.03 · relax 4.33 · instructions 5.78 · decode 8.25) */
hook: t => {
  pageOn('pgHook'); pageOn('pgDesk');
  showInk('#pgDesk');
  props({ pencil: true });
  gsap.set('#todo', { opacity: 0 });
  gsap.set('#hkPen', { x: 380, y: 300 });
  cueAt(t, 'sting.hook', 0);
  place(t, 180, 404, .9);
  pose('think', t, .1, .3);
  draw(t, '#hkPaper', .05, .8);
  look(t, .4, 2, -8);
  /* the line writes itself on "line" */
  $$('.chunk').forEach((c, i) => draw(t, c, .94 + i * .3, .34, { quiet: i > 0 }));
  cueAt(t, 'obj.draw', 1.5, .7);
  look(t, 1.0, -6, -8); look(t, 1.6, 6, -8);
  /* nervous pencil chewing: little ticks */
  if (!RM) t.to('#foreL', { rotation: -66, duration: .12, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 2.0);
  [2.05, 2.29, 2.53, 2.77].forEach(a => cueAt(t, 'obj.tick', a, .4));
  fc(t, 'o', 2.2);
  /* "board EXAM": the page shakes, a big red ? and sweat drops boil off Buddy */
  M.shake(t, '#hkPaper', 2.85, { amp: 3, n: 7 });
  M.shake(t, '.chunk', 2.85, { amp: 3, n: 7 });
  t.set('#gQ', { opacity: 1 }, 2.75);
  draw(t, '#gQ', 2.75, .28, { quiet: true });
  if (!RM) t.fromTo('#gQ', { scale: .4, rotation: -20 }, { scale: 1, rotation: 0, duration: .28, ease: 'back.out(3)', immediateRender: false }, 2.75);
  cueAt(t, 'obj.scribble', 2.8); cueAt(t, 'char.wobble', 3.03, .7);
  fc(t, 'strain', 3.03);
  gPop(t, '#hkSweat', 3.03, { from: .5, y: 10 });
  if (!RM) {
    t.to('#hkSweat', { y: -10, duration: .5, ease: 'power1.out' }, 3.2);
    t.fromTo(bdy, { x: -2 }, { x: 2, duration: .05, yoyo: true, repeat: 9, immediateRender: false }, 3.05);
    t.to(bdy, { x: 0, duration: .05 }, 3.6);
  }
  t.to('#hkSweat', { opacity: 0, duration: .35 }, 3.75);
  /* "RELAX." */
  erase(t, '#gQ', 4.33, .3);
  fc(t, 'smile', 4.33);
  if (!RM) { t.to(bdy, { scaleY: .94, scaleX: 1.05, duration: .3, ease: 'sine.out' }, 4.33); t.to(bdy, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.5)' }, 4.65); }
  pose('rest', t, 4.4, .35);
  look(t, 4.6, 0, -8);
  /* SHOWPIECE on "instructions": the chunks lift off, the exam paper turns over into a to-do sticky, and each chunk
     drops into its tick-box row */
  $$('.chunk').forEach((c, i) => { if (!RM) t.to(c, { y: -22 - (i % 2) * 8, rotation: [-6, 5, -4, 6][i], scale: 1.04, duration: .35, ease: 'back.out(2)' }, 5.3 + i * .06); });
  cueAt(t, 'obj.whoosh', 5.32, .5);
  M.pageTurn(t, '#hkPaper', '#todo', 5.53, .5);
  draw(t, '#todo', 5.78, .4, { quiet: true });
  fc(t, 'o', 5.78);
  $$('.chunk').forEach((c, i) => {
    const at = 6.2 + i * .28, dx = TODO_X + HL[i].w / 2 - HL[i].c, dy = TODO_Y(i) - HY;
    if (RM) t.set(c, { x: dx, y: dy, rotation: 0, scale: 1 }, at);
    else t.to(c, { x: dx, y: dy, rotation: 0, scale: 1, duration: .32, ease: 'power2.in' }, at);
    cueAt(t, 'obj.pop', at + .32, .5);
  });
  look(t, 6.3, -4, -8);
  fc(t, 'grin', 7.4);
  if (!RM) t.to(bdy, { rotation: 4, duration: .18, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 7.4);
  /* "DECODE": the red pen swoops in and circles 8–10 */
  const lx = 92 + HL[1].w / 2 + 8, ly = TODO_Y(1), rx = HL[1].w / 2 + 40;
  t.set('#hkPen', { opacity: 1 }, 7.7);
  t.call(showInk, ['#hkPen'], 7.7);
  t.to('#hkPen', { x: lx + rx * .2, y: ly - 15, duration: .5, ease: 'power2.out' }, 7.72);
  t.set('#hkLoop', { opacity: 1 }, 8.25);
  draw(t, '#hkLoop', 8.25, .5, { quiet: true });
  cueAt(t, 'obj.scribble', 8.25);
  if (!RM) t.to('#hkPen', { keyframes: [{ x: lx - rx, y: ly, duration: .14 }, { x: lx, y: ly + 15, duration: .12 }, { x: lx + rx, y: ly, duration: .12 }, { x: lx, y: ly - 16, duration: .12 }], ease: 'none' }, 8.25);
  t.to('#hkPen', { x: 380, y: 260, duration: .4, ease: 'power2.in' }, 8.8);
  pose('point', t, 8.2, .3);
  t.set({}, {}, 9.41);
},
/* 1 — reps: "First, pick a WEIGHT you expect to lift for EIGHT to ten reps, cleanly. / One repetition is one
   COMPLETE movement. / Stop inside the RANGE when you estimate that two clean reps REMAIN."
   (weight .96 · eight 2.21 · complete 5.30 · range 7.46 · remain 9.47) */
reps: t => {
  pageOn('pgReps');
  props({});
  place(t, 150, 300, .78);
  draw(t, '#pgReps > path', .05, .9);
  draw(t, '#rkDb', .3, .3, { quiet: true });
  slap(t, '#rpStk', .35);
  look(t, .4, 7, -2);
  pose('point', t, .5, .3);
  /* "pick a WEIGHT": the dumbbell leaves the rack for Buddy's hand, with its "?" tag (a first pick is a guess) */
  t.to('#rkDb', { x: -128, y: 10, duration: .26, ease: 'power2.in' }, .7);
  t.set('#rkDb', { opacity: 0 }, .96);
  t.call(props, [{ db: true }], .96);
  t.set('#bTag', { opacity: 1 }, .96);
  pose('rest', t, .9, .2);
  cueAt(t, 'obj.pop', .96, .7);
  if (!RM) t.fromTo('#bTagI', { rotation: -35 }, { rotation: 25, duration: .5, ease: 'elastic.out(1,.3)', immediateRender: false }, .98);
  fc(t, 'o', 1.0); look(t, 1.0, 6, 2);
  const marks = $$('.rt'), ghosts = $$('.rg');
  const tallyAt = (i, at) => { draw(t, marks[i], at, .16, { quiet: true }); cueAt(t, 'obj.tick', at, .5); };
  /* three quick, clean curls; "EIGHT to ten": the red bracket over 8–10 */
  fc(t, 'smile', 1.3);
  curl(t, 1.3, [[.85], [.85], [.85]]);
  if (!RM) t.to('#bTagI', { rotation: 20, duration: .425, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 1.3);
  tallyAt(0, 1.8); tallyAt(1, 2.65); tallyAt(2, 3.5);
  show(t, '#rpBrk', 2.21, .4, { quiet: true });
  cueAt(t, 'obj.scribble', 2.21, .6);
  look(t, 2.3, 6, 6);
  /* "one COMPLETE movement": one slow curl traced by a loop arrow; the tally lands on "complete" */
  look(t, 3.95, 4, -6);
  curl(t, 4.1, [[1.4]], 'sine.inOut');
  show(t, '#rpLoop', 4.4, .9, { quiet: true });
  cueAt(t, 'obj.draw', 4.4, .6);
  tallyAt(3, 5.3);
  fc(t, 'grin', 5.3);
  erase(t, '#rpLoop', 6.0, .3);
  /* four more, harder each time; "RANGE": the highlighter band over 8–10 */
  fc(t, 'strain', 5.8);
  curl(t, 5.75, [[.8], [.8], [.8, -140], [.85, -125]]);
  tallyAt(4, 6.2); tallyAt(5, 7.0); tallyAt(6, 7.8); tallyAt(7, 8.62);
  show(t, '#rpBand', 7.46, .45);
  look(t, 7.5, 6, 6);
  /* "REMAIN": he stops; two dotted ghost reps after the last tally */
  ghosts.forEach((g, i) => { draw(t, g, 9.3 + i * .17, .2, { quiet: true }); });
  cueAt(t, 'obj.tick', 9.47, .8);
  show(t, '#rpRem', 9.5, .3, { quiet: true });
  fc(t, 'grin', 9.47); look(t, 9.47, 7, 7);
  t.call(props, [{ db: false }], 9.85);
  t.set('#bTag', { opacity: 0 }, 9.85);
  gPop(t, '#rpDown', 9.85, { from: .8, y: -14, d: .25, ease: 'power2.in' });
  cueAt(t, 'obj.land', 10.05, .6);
  if (!RM) { t.to(bdy, { scaleY: .94, scaleX: 1.05, duration: .15 }, 10.05); t.to(bdy, { scaleY: 1, scaleX: 1, duration: .4, ease: 'elastic.out(1,.4)' }, 10.2); }
  t.set({}, {}, 10.47);
},
/* 2 — set: "That group of reps is one SET. / Record what you ACTUALLY did, not what your EGO hoped happened. Your
   LOGBOOK isn't INSTAGRAM."  (set 1.67 · actually 3.25 · ego 4.78 · logbook 6.10 · Instagram 6.84) */
set: t => {
  pageOn('pgSet');
  props({ pencil: true });
  place(t, 300, 412, .66);
  gsap.set(['#stStk'], { opacity: 0 });
  gsap.set(['#stEUp', '#stESweat'], { opacity: 0 }); gsap.set('#stEChest', { opacity: 1 });
  draw(t, '.stt', .05, .25, { quiet: true });
  draw(t, '#stLog', .1, .9);
  look(t, .3, -6, -8);
  /* the eight tallies sweep together into the SET 1 sticky */
  $$('.stt').forEach((m, i) => {
    if (RM) { t.to(m, { opacity: 0, duration: .2 }, 1.2); return; }
    t.to(m, { x: 70 - (61 + i * 16) + (i - 3.5) * 2, y: 168, scale: .45, rotation: 15, duration: .5, ease: 'power2.in' }, .7 + i * .06);
    t.set(m, { opacity: 0 }, 1.2 + i * .06);
  });
  cueAt(t, 'obj.whoosh', .75, .5);
  slap(t, '#stStk', 1.67);
  burst(t, 1.72, 70, 226, 30);
  look(t, 1.7, -8, 2);
  /* "ACTUALLY": Buddy writes the honest 8 */
  hop(t, 2.2, 262, 412, { d: .35, h: 18 });
  pose('think', t, 2.75, .3);
  show(t, '#stHonest', 3.05, .4, { quiet: true });
  cueAt(t, 'obj.draw', 3.05, .7);
  if (!RM) t.to('#foreL', { rotation: -64, duration: .08, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 3.05);
  fc(t, 'smile', 3.3);
  pose('rest', t, 3.7, .3);
  /* "EGO": Ego Buddy inflates out of a thought bubble and scribbles 12!! over the 8 */
  gIn(t, '#stBubble', 4.38, .35);
  cueAt(t, 'obj.draw', 4.38, .4);
  look(t, 4.4, 2, -9);
  gPop(t, '#stEgo', 4.78, { from: .15, d: .45 });
  cueAt(t, 'obj.pop', 4.78);
  fc(t, 'o', 4.85);
  t.set('#stEChest', { opacity: 0 }, 5.04); t.set('#stEUp', { opacity: 1 }, 5.04);
  if (!RM) t.fromTo('#stEBar', { y: 0 }, { y: -58, duration: .16, ease: 'back.out(2)', immediateRender: false }, 4.98);
  cueAt(t, 'obj.strain', 5.04, .5);
  gIn(t, '#stEgoNum', 5.1, .45);
  cueAt(t, 'obj.scribble', 5.12, .7);
  look(t, 5.2, -8, 4);
  fc(t, 'frown', 5.5);
  /* "LOGBOOK": Ego takes a selfie for the feed… */
  gPop(t, '#stPhone', 5.8, { from: .3, d: .3 });
  M.flash(t, 6.1, '#stFlash', null);
  t.call(showInk, ['#stFlash'], 6.08);
  cueAt(t, 'obj.sparkle', 6.1, .7); cueAt(t, 'obj.tick', 6.1, .5);
  gPop(t, '#stLike', 6.45, { from: .3, d: .3 });
  cueAt(t, 'obj.pop', 6.45, .5);
  /* "…isn't INSTAGRAM": red-pen strike through 12!!, Ego deflates and zips off the page */
  show(t, '#stStrike', 6.66, .18, { quiet: true });
  cueAt(t, 'obj.scribble', 6.84);
  M.deflate(t, '#stEgoB', 6.86, { sy: .35, sx: .55, rot: 14, d: .3 });
  cueAt(t, 'char.sleep', 6.9, .8);
  fc(t, 'grin', 6.9);
  if (!RM) { t.to('#stEgo', { x: 90, y: -190, rotation: 160, duration: .5, ease: 'power2.in' }, 7.2); t.set('#stEgo', { opacity: 0 }, 7.71); }
  else t.to('#stEgo', { opacity: 0, duration: .3 }, 7.2);
  cueAt(t, 'obj.whoosh', 7.22, .6);
  t.to(['#stBubble', '#stPhone', '#stLike', '#stEgoNum'], { opacity: 0, duration: .3 }, 7.25);
  show(t, '#stTick', 7.45, .25, { quiet: true });
  cueAt(t, 'obj.tick', 7.6);
  M.jump(t, 7.5, 14);
  t.set({}, {}, 8.1);
},
/* 3 — rir: A "Now RIR, reps in RESERVE: the clean reps you think were left in the TANK. / TWO reps in reserve means you
   stopped, believing you could do about TWO more." B "It's an ESTIMATE, not a LABORATORY reading. Nobody is WIRING
   your biceps to a hospital MONITOR." C "BEGINNERS often get better at judging it through PRACTICE." */
rir: t => {
  pageOn('pgTank');
  props({ db: true });
  place(t, 64, 410, .7);
  gsap.set(['#rB', '#rC', '#tkGlow', '#rStk'], { opacity: 0 });
  gsap.set('#tkNeedle', { rotation: 70 });
  gsap.set('.rNd', { rotation: -28 });
  /* A: the title, the tank */
  draw(t, '#rTank', .1, .9);
  draw(t, '#rT1', .5, .35, { quiet: true });
  draw(t, '#rT2', 1.0, .7, { quiet: true });
  cueAt(t, 'obj.draw', .55, .6);
  draw(t, '#rT2u', 1.74, .3);
  look(t, .5, 4, -9);
  /* two curls each drain a drop (left in the tank → out of it) */
  fc(t, 'strain', 2.25);
  curl(t, 2.3, [[.85], [.85]]);
  [[3, 2.75, 38], [2, 3.6, 4]].forEach(([d, at, rot]) => {
    const el = '#tkD' + d;
    if (RM) t.to(el, { opacity: 0, duration: .25 }, at);
    else { t.to(el, { y: 70, scale: .6, duration: .45, ease: 'power2.in' }, at); t.to(el, { opacity: 0, duration: .15 }, at + .32); }
    t.to('#tkNeedle', { rotation: rot, duration: .3, ease: 'back.out(2)' }, at);
    cueAt(t, 'obj.release', at + .3, .45);
  });
  look(t, 2.8, 8, -4);
  /* "TANK": the tank sloshes; "TWO": the two drops left glow (ding) */
  if (!RM) t.to('#rTank', { rotation: 2.5, duration: .1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 4.07);
  cueAt(t, 'obj.tick', 4.07, .4);
  fc(t, 'smile', 4.2);
  t.call(showInk, ['#tkGlow'], 4.8);
  t.to('#tkGlow', { opacity: 1, duration: .2 }, 4.81);
  if (!RM) t.fromTo('#tkGlow', { scale: .5 }, { scale: 1.15, duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, 4.81);
  cueAt(t, 'obj.tick', 4.81, 1); cueAt(t, 'obj.sparkle', 4.85, .6);
  fc(t, 'grin', 4.85);
  slap(t, '#rStk', 5.41);
  /* "stopped, believing you could do about TWO more": two dotted +1 reps in a thought cloud */
  pose('rest', t, 6.2, .3);
  look(t, 6.5, 6, -6);
  gsap.set(['#rG1', '#rG2'], { opacity: 0 });
  gIn(t, '#rThink', 6.6, .4);
  fc(t, 'o', 6.9);
  show(t, '#rG1', 7.6, .25, { quiet: true }); cueAt(t, 'obj.pop', 7.72, .5);
  show(t, '#rG2', 7.88, .25, { quiet: true }); cueAt(t, 'obj.pop', 8.0, .5);
  fc(t, 'grin', 8.1);
  /* B: estimate, laboratory, the hospital monitor (gag) */
  erase(t, '#rA', 8.6, .3);
  t.call(props, [{}], 8.75);
  t.set('#rB', { opacity: 1 }, 8.8);
  hop(t, 8.7, 96, 410, { s: .78, d: .4, h: 22 });
  show(t, '#rEst', 9.05, .45);
  pose('shrug', t, 9.26, .3); fc(t, 'o', 9.26);
  look(t, 9.3, 4, -9);
  show(t, '#rLab', 10.37, .5);
  if (!RM) t.fromTo('#rLab', { y: 0 }, { y: -4, duration: .12, yoyo: true, repeat: 5, immediateRender: false }, 10.9);
  pose('rest', t, 10.6, .3); fc(t, 'smile', 10.6);
  show(t, '#rMon', 11.6, .5);
  look(t, 11.7, 8, -6);
  show(t, '#rWire', 12.19, .45, { quiet: true });
  cueAt(t, 'obj.draw', 12.19, .6);
  fc(t, 'o', 12.3);
  if (!RM) t.fromTo(bdy, { x: -1.5 }, { x: 1.5, duration: .05, yoyo: true, repeat: 7, immediateRender: false }, 12.35);
  [12.7, 13.15, 13.55].forEach(a => { cueAt(t, 'obj.tick', a, .45); if (!RM) t.fromTo('#rMon', { scale: 1.04 }, { scale: 1, duration: .2, immediateRender: false }, a); });
  t.set(['#rX1', '#rX2'], { opacity: 1 }, 13.72);
  draw(t, ['#rX1', '#rX2'], 13.72, .14, { quiet: true });
  if (!RM) t.fromTo(['#rX1', '#rX2'], { scale: 1.5 }, { scale: 1, duration: .14, ease: 'power3.in', immediateRender: false }, 13.7);
  cueAt(t, 'obj.stamp', 13.84, .8); cueAt(t, 'obj.scribble', 13.86, .6);
  erase(t, '#rWire', 13.9, .2);
  fc(t, 'grin', 13.9);
  M.jump(t, 13.95, 12);
  /* C: practice — logbook pages turn, the guess wobbles less each page */
  erase(t, '#rB', 14.4, .25);
  t.set('#rC', { opacity: 1 }, 14.5);
  t.call(props, [{ pencil: true }], 14.5);
  hop(t, 14.4, 66, 412, { s: .64, d: .35, h: 16 });
  draw(t, $$('#rC .rPg'), 14.6, .55);
  look(t, 14.9, 8, -6);
  const nd = i => '#rNd' + i;
  if (!RM) {
    t.fromTo(nd(2), { rotation: -68 }, { rotation: 12, duration: .2, yoyo: true, repeat: 4, ease: 'sine.inOut', immediateRender: false }, 14.85);
    t.fromTo(nd(1), { rotation: -46 }, { rotation: -10, duration: .2, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, 15.95);
    t.fromTo(nd(0), { rotation: -38 }, { rotation: -28, duration: .5, ease: 'elastic.out(1,.4)', immediateRender: false }, 16.75);
  }
  M.pageTurn(t, '#rPg2', null, 15.85, .5);
  M.pageTurn(t, '#rPg1', null, 16.6, .5);
  show(t, '#rOk', 17.14, .3, { quiet: true });
  cueAt(t, 'obj.tick', 17.14); cueAt(t, 'success', 17.2, .5);
  fc(t, 'grin', 17.14);
  M.jump(t, 17.3, 12);
  t.set({}, {}, 18.26);
},
/* 4 — TAP: which set ended at 2 RIR? (intro; the reactions are below) */
'tap-rir': t => {
  pageOn('pgTap');
  props({});
  place(t, 180, 424, 1.0);
  draw(t, '#pgTap .tStk', .1, 1.0);
  draw(t, '#tQ', .9, .5, { quiet: true });
  pose('scratch', t, .5);
  if (!RM) t.to('#foreL', { rotation: 70, duration: .12, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 1.0);
  look(t, .8, 0, -8);
},
/* 5 — rest: "Then REST for two minutes. Start the timer AFTER the set ends. / Rest is not CHEATING. It keeps the NEXT
   set looking like training, not a DRAMATIC FURNITURE move."  (after 2.63 · cheating 4.65 · next 5.88 ·
   dramatic 7.89 · furniture 8.37) */
rest: t => {
  pageOn('pgRest');
  props({ db: true });
  place(t, 50, 420, .74);
  gsap.set(['#rsDb', '#rsSand'], { opacity: 0 });
  draw(t, '#pgRest > path', .05, .6);
  draw(t, '#rsTimer', .2, .5, { quiet: true });
  fc(t, 'strain', .2);
  curl(t, .2, [[.6], [.62]]);
  look(t, .5, 6, -6);
  fc(t, 'smile', 1.45);
  /* "Start the timer": the dumbbell goes down on the bench FIRST… */
  pose('point', t, 1.8, .3);
  t.call(props, [{ db: false }], 2.05);
  t.set('#rsDb', { opacity: 1 }, 2.05);
  t.call(showInk, ['#rsDb'], 2.05);
  if (!RM) t.fromTo('#rsDb', { x: -24, y: 18 }, { x: 0, y: 0, duration: .25, ease: 'power2.in', immediateRender: false }, 2.05);
  cueAt(t, 'obj.land', 2.3, .8);
  pose('rest', t, 2.35, .3);
  /* …and only "AFTER" it lands does the timer flip */
  look(t, 2.4, 7, -8);
  t.to('#rsTimer', { rotation: 180, duration: .35, ease: 'back.out(1.6)' }, 2.63);
  cueAt(t, 'obj.flip', 2.63); cueAt(t, 'obj.tick', 2.98, .7);
  show(t, '#rsClock', 2.95, .4, { quiet: true });
  show(t, '#rsSand', 3.0, .2, { quiet: true });
  if (!RM) t.fromTo('#rsSand', { opacity: 1 }, { opacity: .3, duration: .25, yoyo: true, repeat: 9, immediateRender: false }, 3.0);
  /* a sip of water */
  t.set('#bBottle', { opacity: 1 }, 3.1);
  t.call(showInk, ['#bBottle'], 3.1);
  pose('think', t, 3.15, .3);
  cueAt(t, 'obj.tick', 3.5, .35);
  fc(t, 'whistle', 3.45);
  pose('rest', t, 3.85, .3);
  t.set('#bBottle', { opacity: 0 }, 4.05);
  fc(t, 'smile', 4.0);
  /* "not CHEATING" */
  show(t, '#rsCheat', 4.05, .45, { quiet: true });
  show(t, '#rsCheatX', 4.65, .25, { quiet: true });
  cueAt(t, 'obj.scribble', 4.65, .7);
  look(t, 4.1, 0, -9);
  /* "the NEXT set looking like training": dumbbell back up, one clean curl, a red tick */
  pose('point', t, 5.55, .25);
  t.set('#rsDb', { opacity: 0 }, 5.85);
  t.call(props, [{ db: true }], 5.85);
  pose('rest', t, 5.85, .2);
  cueAt(t, 'obj.pop', 5.88, .5);
  fc(t, 'strain', 5.95);
  curl(t, 5.95, [[.9]]);
  show(t, '#rsOk', 6.86, .3, { quiet: true });
  cueAt(t, 'obj.tick', 6.86);
  fc(t, 'grin', 6.9);
  /* "DRAMATIC FURNITURE move": the what-if frame wobbles in — a sweaty Buddy drags a barbell like a sofa (gag) */
  t.call(showInk, ['#rsFrame'], 7.6);
  t.call(hideInk, ['#rsX'], 7.61);
  t.set('#rsFrame', { opacity: 1 }, 7.6);
  if (!RM) {
    t.fromTo('#rsFrame', { scale: .4, rotation: -8 }, { scale: 1, rotation: 0, duration: .32, ease: 'back.out(2)', immediateRender: false }, 7.6);
    t.to('#rsFrame', { rotation: 1.6, duration: .12, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 7.92);
    [7.95, 8.17, 8.37, 8.58].forEach(a => t.to('#rsDrag', { x: '+=7', duration: .12, ease: 'power2.out' }, a));
  }
  cueAt(t, 'obj.pop', 7.65, .6); cueAt(t, 'char.wobble', 7.89, .6);
  cueAt(t, 'obj.strain', 7.92, .9);
  t.to(DRAG, { v: 1, duration: .45, ease: 'power1.in' }, 7.92);
  look(t, 7.9, 9, 2); fc(t, 'o', 7.95);
  t.set('#rsX', { opacity: 1 }, 8.25);
  draw(t, '#rsX', 8.25, .12, { quiet: true });
  cueAt(t, 'obj.scribble', 8.3, .8); cueAt(t, 'obj.stamp', 8.37, .55);
  t.to(DRAG, { v: 0, duration: .35, ease: 'power1.out' }, 8.6);
  cueAt(t, 'obj.release', 8.85, .8);
  M.headShake(t, 8.5, 5, 5);
  t.to(bdy, { rotation: 0, duration: .1 }, 9.15);
  fc(t, 'smile', 9.2);
  t.set({}, {}, 9.75);
},
/* 6 — adjust: "Ten reps, with about FOUR in reserve? Too EASY. Next set, consider a small weight INCREASE. / MISSED
   eight, or lost clean technique? Too HARD. REDUCE the weight a little. / Useful INFORMATION, not failure.
   Definitely not a BREAKUP." */
adjust: t => {
  pageOn('pgAdjust');
  props({ db: true });
  place(t, 80, 420, .62);
  gsap.set('#ajTNeedle', { rotation: -60 });
  slap(t, '#ajE', .3, .5);
  slap(t, '#ajH', .55, .5);
  draw(t, '#ajScale', .2, .6, { quiet: true });
  /* too easy: whistling curls, the tank still shows four left */
  fc(t, 'whistle', .4); cueAt(t, 'char.hum', .5, .6);
  curl(t, .4, [[.55, -120], [.55, -120]]);
  look(t, .6, 6, -6);
  show(t, '#ajFour', 1.25, .4, { quiet: true });
  t.to('#ajTNeedle', { rotation: 55, duration: .35, ease: 'back.out(2)' }, 1.42);
  cueAt(t, 'obj.tick', 1.42, .6);
  show(t, '#ajLoopE', 2.45, .3, { quiet: true });
  cueAt(t, 'obj.scribble', 2.5, .7);
  fc(t, 'sleep', 2.59);
  pose('cheer', t, 2.59, .35);
  cueAt(t, 'char.sleep', 2.65, .45);
  pose('rest', t, 3.35, .3);
  fc(t, 'smile', 3.4);
  look(t, 3.9, 8, 4);
  /* "INCREASE": a small plate goes on, the scale tips */
  t.set('#bPlate', { opacity: 1 }, 4.85);
  t.call(showInk, ['#bPlate'], 4.85);
  if (!RM) t.fromTo('#bPlate', { scale: 1.8, y: -20 }, { scale: 1, y: 0, duration: .12, ease: 'power3.in', immediateRender: false }, 4.83);
  cueAt(t, 'obj.land', 4.95, .45);
  show(t, '#ajPlus', 4.95, .3, { quiet: true });
  t.to('#ajBeam', { rotation: -9, duration: .4, ease: 'back.out(2)' }, 5.0);
  fc(t, 'grin', 5.0);
  /* "MISSED eight": hop to the too-hard side, wobble, squiggly form line */
  erase(t, '#ajFour', 5.5, .25);
  hop(t, 5.55, 278, 420, { d: .45, h: 26 });
  fc(t, 'strain', 6.3);
  curl(t, 6.3, [[1.3]]);
  M.wobble(t, 6.9, 1.2);
  cueAt(t, 'char.wobble', 6.95, .7);
  show(t, '#ajSquig', 7.0, .45, { quiet: true });
  show(t, '#ajLoopH', 7.8, .3, { quiet: true });
  cueAt(t, 'obj.scribble', 7.94, .7);
  t.to('#ajBeam', { rotation: 0, duration: .3 }, 7.95);
  /* "REDUCE": the plate comes off */
  if (!RM) t.to('#bPlate', { y: 50, rotation: 40, duration: .35, ease: 'power2.in' }, 8.48);
  t.to('#bPlate', { opacity: 0, duration: .15 }, 8.7);
  show(t, '#ajMinus', 8.48, .3, { quiet: true });
  cueAt(t, 'obj.land', 8.8, .35);
  t.to('#ajBeam', { rotation: 9, duration: .4, ease: 'back.out(2)' }, 8.52);
  fc(t, 'smile', 8.9);
  t.to('#ajBeam', { rotation: 0, duration: .6, ease: 'elastic.out(1,.4)' }, 9.6);
  /* "INFORMATION, not failure" */
  erase(t, '#ajSquig', 9.7, .25);
  hop(t, 9.75, 180, 420, { d: .45, h: 24 });
  show(t, '#ajInfo', 9.95, .5);
  show(t, '#ajHL', 10.44, .45, { quiet: true });
  cueAt(t, 'obj.draw', 10.44, .5);
  look(t, 10.5, 0, -9);
  fc(t, 'grin', 11.2);
  /* "not a BREAKUP": a heart cracks in two on the word, then the red pen scribbles it out */
  t.set('#ajHeart', { x: -70, y: -10 }, 11.8);
  gPop(t, '#ajHeart', 11.8, { from: .3, d: .35 });
  t.set('#ajHeart', { x: -70, y: -10 }, 11.81);
  cueAt(t, 'obj.pop', 11.85, .5);
  fc(t, 'o', 12.0);
  if (!RM) { t.to('#ajHL1', { rotation: -22, x: -10, duration: .2, ease: 'power2.out' }, 12.47); t.to('#ajHL2', { rotation: 22, x: 10, duration: .2, ease: 'power2.out' }, 12.47); }
  cueAt(t, 'obj.hit', 12.47, .6);
  pose('shrug', t, 12.5, .3);
  t.set('#ajScrib', { opacity: 1, x: -70, y: -10 }, 12.75);
  draw(t, '#ajScrib', 12.75, .35, { quiet: true });
  cueAt(t, 'obj.scribble', 12.75, .7);
  fc(t, 'grin', 13.1);
  t.set({}, {}, 13.57);
},
/* 7 — DRAG: write today's plan (intro; the interaction drives the rest) */
'drag-plan': t => {
  pageOn('pgPlan');
  props({});
  place(t, 262, 424, .74);
  gsap.set('.plSet', { opacity: 0 });
  draw(t, '#pgPlan > path', .1, 1.0);
  draw(t, '#plMarker', .4, .4, { quiet: true });
  look(t, .5, -8, -8);
  t.fromTo('#dropZone', { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, .9);
  t.call(ctx.armDrag, null, 1.0);
},
/* 8 — quiz intro: "Two quick questions. CALCULATORS not allowed." (Buddy relaxed at the desk, the line taped on) */
quiz: t => {
  pageOn('pgQuiz'); pageOn('pgQuizDesk');
  showInk('#pgQuizDesk');
  props({});
  gsap.set(['#qOk', '#qNo'], { opacity: 0 });
  place(t, 180, 404, .9);
  draw(t, '#pgQuiz > path', .2, .6);
  /* leaning back, hands behind his head */
  t.to('#armL', { rotation: 140, duration: .4, ease: 'back.out(1.4)' }, .3); t.to('#foreL', { rotation: 95, duration: .4 }, .3);
  t.to('#armR', { rotation: -140, duration: .4, ease: 'back.out(1.4)' }, .3); t.to('#foreR', { rotation: -95, duration: .4 }, .3);
  if (!RM) t.to(bdy, { rotation: -4, duration: .5 }, .3);
  look(t, .5, 6, -6);
  const g = gagT('calc', 1.24), na = wordT('quiz-intro', 'not', 1.69) + .25;
  M.slam(t, '#qCalc', g, { from: 2, rot: -16 });
  cueAt(t, 'obj.land', g, .6);
  t.call(ctx.mark, ['calc'], g);
  fc(t, 'o', g + .05); look(t, g, 8, -2);
  gIn(t, '#qCalcX', na, .2);
  cueAt(t, 'obj.scribble', na, .7);
  M.headShake(t, na + .05, 5, 4);
  t.to(bdy, { rotation: -4, duration: .1 }, na + .7);
  fc(t, 'grin', na + .2);
  t.to(['#qCalc', '#qCalcX'], { opacity: 0, duration: .3 }, na + 1.0);
},
/* 9 — end card: "Sets, reps, rest, and reps in reserve. DECODED. Now go log your first set." */
end: t => {
  pageOn('pgEnd');
  props({});
  cueAt(t, 'fanfare', .3);
  place(t, 316, 420, .5);
  draw(t, '#pgEnd > path', .1, 1.2);
  pose('cheer', t, .5);
  fc(t, 'grin', .5);
  burst(t, 1.2, 190, 190, 60);
  t.call(cheerArms, null, 1.8);
  const d = wordT('end-1', 'Decoded', 2.73) + .9;
  M.slam(t, '#enStamp', d);
  cueAt(t, 'obj.stamp', d);
  burst(t, d + .05, 206, 280, 40);
}
};

function cheerArms() {
  if (RM) return;
  const t = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
  t.to('#foreL', { rotation: -55, duration: .15, yoyo: true, repeat: 3 });
  t.to('#foreR', { rotation: 55, duration: .15, yoyo: true, repeat: 3 }, 0);
}
/* strain heard right now: Buddy's curl, or the furniture-move drag while its frame is on screen */
function strainLevel() {
  const drag = $('#pgRest')._on && +gsap.getProperty('#rsFrame', 'opacity') > .3 ? DRAG.v : 0;
  return Math.min(1, Math.max(M.CURL.v * .8, drag));
}
const CHI = { sets: 0, reps: 1, rir: 2, rest: 3 };
let dragTl = null;
function dragGag() {
  if (dragTl) dragTl.kill();
  gsap.set(['#plCup', '#plEarn', '#plCupX'], { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 });
  gsap.set('#plCupI', { x: 0, y: 0, rotation: 0, scale: 1 });
  return (dragTl = gsap.timeline());
}
const OUT = .05;   /* the drag outro line starts .05 s into the outro timeline (player: say(doneLine, { at: .05 })) */

/* ============================================================ hooks for the engine */
return {
  /* voice sync: the scene time of each named moment (the lesson maps them to words); scene s = voice s */
  moments: {
    hook: { line: .94, exam: 3.03, relax: 4.33, flip: 5.78, decode: 8.25 },
    reps: { pick: .96, eight: 2.21, one: 5.30, band: 7.46, stop: 9.47 },
    set: { slap: 1.67, honest: 3.25, ego: 4.78, selfie: 6.10, insta: 6.84 },
    rir: { rir: 1.74, tank: 4.07, two: 4.81, more: 8.0, estimate: 9.26, lab: 10.37, wire: 12.19, monitor: 13.84, beginners: 14.72, practice: 17.14 },
    rest: { rest: .42, timer: 2.63, cheat: 4.65, next: 5.88, dramatic: 7.89, furniture: 8.37 },
    adjust: { easy: 2.59, plateOn: 4.95, missed: 5.89, hard: 7.94, plateOff: 8.48, info: 10.44, breakup: 12.47 }
  },
  rests: {},
  idle: {},
  target: 'the plan',
  tagClasses: TAGC,
  tokenIcon: tok => ({ cls: '', html: ICONS[tok.id] || '' }),
  beats: BEATS,
  before: (n, prev) => M.beforeBeat(n, prev),
  after: () => M.afterBeat(),
  reset: () => { resetScene(); },
  tick(time, dt) { M.boilTick(time, dt); ctx.hold('strain', strainLevel()); },
  ambient() { if (!RM) M.buddyIdle(ctx.amb); },
  /* boot: the scary exam line draws itself */
  boot() {
    resetScene();
    pageOn('pgStart');
    gsap.set(buddy, { x: 180, y: 420, scale: .95 });
    hideInk(buddy);
    const t = gsap.timeline();
    draw(t, buddy, .2, 1.4, { quiet: true });
    draw(t, '#pgStart', .8, 1.8, { quiet: true });
    pose('wave', t, 1.8);
    t.to('#foreL', { rotation: 10, duration: .25, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 2.2);
    t.call(face, ['grin'], 2.0);
  },
  tap: {
    pre(react) {
      react.to('#foreR', { rotation: 0, duration: .2 }, 0);
      pose('rest', react, 0, .25);
      gsap.set(['#tFour', '#tSofa', '#tZero', '#tPlan', '#tDrops'], { opacity: 0, x: 0, y: 0, scale: 1, rotation: 0 });
      gsap.set('#tSofaI', { x: 0, y: 0, rotation: 0 });
      gsap.set(bdy, { rotation: 0, scaleX: 1, scaleY: 1 });
      gsap.set(buddy, { x: 180, y: 424, rotation: 0, scale: 1 });
      face('smile');
      react.to('#tQ', { opacity: 0, duration: .2 }, 0);
    },
    wrong(k, react) {
      const tag = '#tTag' + k;
      gsap.set(tag, { opacity: 1 });
      draw(react, tag, .2, .3, { quiet: true });
      if (k === 'a') {
        /* "Comfortable, with several clean reps left? That's more like FOUR in reserve. Comfortable is for your SOFA." */
        const g = gagT('sofa', 5.77), f4 = wordT('tap-a', 'four', 3.43);
        draw(react, '#tSlashA', 0, .3, { quiet: true });
        cueAt(react, 'obj.scribble', 0, .7);
        fc(react, 'sleep', .3);
        pose('cheer', react, .4, .4);
        cueAt(react, 'char.sleep', .5, .45);
        pose('rest', react, 1.3, .35);
        fc(react, 'smile', 1.5);
        gIn(react, '#tFour', f4 - .1, .35);
        cueAt(react, 'obj.draw', f4 - .1, .5);
        look(react, f4, -8, -6);
        /* the sofa slides in behind him; on "sofa" he flops onto it */
        react.call(showInk, ['#tSofa'], g - 1.0);
        react.set('#tSofa', { opacity: 1 }, g - 1.0);
        if (!RM) react.fromTo('#tSofaI', { x: -340 }, { x: 0, duration: .45, ease: 'power3.out', immediateRender: false }, g - 1.0);
        cueAt(react, 'obj.whoosh', g - 1.0, .6);
        look(react, g - .8, -8, 4); fc(react, 'o', g - .8);
        if (RM) react.set(buddy, { y: 396 }, g);
        else {
          react.to(buddy, { y: 392, duration: .2, ease: 'power2.out' }, g - .32);
          react.to(buddy, { y: 400, rotation: -6, duration: .12, ease: 'power2.in' }, g - .12);
          react.to(bdy, { scaleY: .82, scaleX: 1.15, duration: .08 }, g);
          react.to(bdy, { scaleY: 1, scaleX: 1, duration: .45, ease: 'elastic.out(1,.4)' }, g + .08);
        }
        cueAt(react, 'obj.land', g, .7);
        react.call(ctx.mark, ['sofa'], g);
        fc(react, 'sleep', g);
        pose('tuck', react, g, .25);
        cueAt(react, 'char.sleep', g + .3, .4);
      } else {
        /* "Nothing clean left? That's ZERO reps in reserve, your limit. Today's PLAN said stop with TWO left." */
        const z = wordT('tap-c', 'zero', 1.66), pl = wordT('tap-c', 'plan', 3.89), tw = wordT('tap-c', 'two', 4.97);
        draw(react, '#tSlashC', 0, .3, { quiet: true });
        cueAt(react, 'obj.scribble', 0, .7);
        fc(react, 'strain', .2);
        cueAt(react, 'obj.strain', .2, .8);
        M.wobble(react, .3, 1.3);
        cueAt(react, 'char.wobble', .35, .7);
        if (!RM) { react.to(buddy, { rotation: 14, duration: .3, ease: 'power2.in' }, .9); react.to(buddy, { rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }, 1.5); }
        cueAt(react, 'obj.release', 1.2, .6);
        fc(react, 'o', 1.2);
        gIn(react, '#tZero', z - .1, .35);
        cueAt(react, 'obj.draw', z - .1, .5);
        look(react, z, 8, -6);
        fc(react, 'smile', 2.4);
        react.call(showInk, ['#tPlan'], pl - .05);
        react.set('#tPlan', { opacity: 1 }, pl - .05);
        popIn(react, '#tPlan', pl - .05, { from: .4, rot: -10 });
        cueAt(react, 'obj.land', pl, .5);
        look(react, pl, 8, -2);
        react.call(showInk, ['#tDrops'], tw - .05);
        react.set('#tDrops', { opacity: 1 }, tw - .05);
        popIn(react, '#tDrops', tw - .05, { from: .3 });
        cueAt(react, 'obj.tick', tw, .7);
        pose('scratch', react, tw + .3);
      }
    },
    right(k, react) {
      gsap.set('#tTagb', { opacity: 1 });
      draw(react, '#tTagb', .2, .3, { quiet: true });
      draw(react, '#tCircB', 0, .5, { quiet: true });
      cueAt(react, 'obj.scribble', 0, .8);
      react.to('#tQ', { opacity: 0, duration: .3 }, .2);
      const tw = wordT('tap-b', 'two', 1.13);
      fc(react, 'strain', .2);
      react.call(showInk, ['#tDrops'], tw - .05);
      react.set('#tDrops', { opacity: 1 }, tw - .05);
      popIn(react, '#tDrops', tw - .05, { from: .3 });
      cueAt(react, 'obj.tick', tw, .8);
      fc(react, 'grin', tw);
      pose('cheer', react, tw, .3);
      burst(react, tw + .1, 180, 216, 50);
      cueAt(react, 'success', tw + .1, .6);
    }
  },
  drag: {
    hover(on) { gsap.to('#ring', { fillOpacity: on ? .35 : 0, duration: .2 }); face(on ? 'o' : 'smile'); },
    move(px, py) {
      const e = $('#bEyes').getBoundingClientRect(), cx = e.left + e.width / 2, cy = e.top + e.height / 2;
      const a = Math.atan2(py - cy, px - cx);
      gsap.to('.pupil', { x: Math.cos(a) * 5, y: Math.sin(a) * 5, duration: .15, overwrite: 'auto' });
    },
    end() { gsap.to('.pupil', { x: -5, y: -4, duration: .3 }); },
    select() { gsap.to('#ring', { fillOpacity: .22, duration: .2 }); },
    clear() { gsap.set('#ring', { fillOpacity: 0 }); },
    arm() { if (!RM) gsap.to('#ring', { strokeDashoffset: -38, duration: 1.2, ease: 'none', repeat: -1 }); },
    reject(tok, k) {
      face('frown');
      const t = gsap.timeline();
      M.headShake(t, 0, 5, 6);
      t.to(bdy, { rotation: 0, duration: .1 }, .65);
      cueAt(t, 'obj.scribble', .05, .5);
      if (!RM) t.fromTo('#pgPlan', { x: -5 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.3)', immediateRender: false }, 0);
      t.call(face, ['smile'], 1.3);
      if (k !== 'skip' || ctx.state.drag.skipping) return;
      /* "…not a TEA break you have to EARN." — a cup of tea pops up on a little plinth, then gets crossed out */
      const G2 = dragGag(), g = gagT('tea', 3.29), e = wordT('drag-skip', 'earn', 4.21);
      G2.call(showInk, ['#plCup'], g - .3);
      G2.set('#plCup', { opacity: 1 }, g - .3);
      if (!RM) G2.fromTo('#plCupI', { scale: .2, y: 22 }, { scale: 1, y: 0, duration: .3, ease: 'back.out(2.4)', immediateRender: false }, g - .3);
      cueAt(G2, 'obj.pop', g, .7);
      G2.call(ctx.mark, ['tea'], g);
      if (!RM) G2.fromTo('#plCup .steam', { y: 0, opacity: 1 }, { y: -8, opacity: .3, duration: .5, yoyo: true, repeat: 2, immediateRender: false }, g);
      gIn(G2, '#plEarn', g + .2, .4);
      gIn(G2, '#plCupX', e, .2);
      cueAt(G2, 'obj.scribble', e, .8);
      G2.to(['#plCup', '#plEarn', '#plCupX'], { opacity: 0, duration: .3 }, e + .9);
    },
    accept(k, idx) {
      const t = gsap.timeline(), i = CHI[k] ?? 0, L = PL[i];
      cueAt(t, 'drag.drop.ok', 0);
      gsap.set('#plCh' + i, { opacity: 1 });
      draw(t, '#plCh' + i, .05, .45);
      if (!RM) t.fromTo('#plCh' + i, { y: -6 }, { y: 0, duration: .3, ease: 'back.out(3)', immediateRender: false }, .05);
      burst(t, .3, L.c, L.y - 4, 26);
      t.call(face, ['grin'], .1);
      M.jump(t, .1, 14);
      t.call(face, ['smile'], 1.0);
      if (k === 'sets') {
        /* three SET stickies fan out under the line, tallies a little shorter each time (reps may fall slightly) */
        $$('.plSet').forEach((s, j) => slap(t, s, .55 + j * .22, .45));
      }
    },
    finish() { gsap.to('#dropZone', { opacity: 0, duration: .4, delay: .4 }); },
    /* the read-aloud: each chunk is highlighted as Thoma reads it, the gold star, then the tuition flyer (gag) */
    outro(out) {
      gsap.set('#plGlow', { opacity: 1 });
      draw(out, '#plGlow', OUT + .1, .5, { quiet: true });
      cueAt(out, 'success', OUT + .1, .5);
      [['Three', 1.34], ['eight', 2.12], ['Stop', 3.30], ['Rest', 5.51]].forEach(([w, fb], i) => {
        const at = OUT + wordT('drag-done', w, fb);
        out.set('#plHL' + i, { opacity: 1 }, at - .05);
        draw(out, '#plHL' + i, at - .05, .35, { quiet: true });
        cueAt(out, 'obj.draw', at - .05, .5);
      });
      M.look(out, OUT + 1.3, -8, -8);
      pose('point', out, OUT + 1.3, .3);
      pose('rest', out, OUT + 6.5, .3);
      const dc = OUT + wordT('drag-done', 'Decoded', 7.07);
      M.slam(out, '#plStar', dc, { from: 2.2 });
      cueAt(out, 'obj.stamp', dc, .8);
      burst(out, dc + .05, 314, 104, 34);
      fc(out, 'grin', dc);
      const g = OUT + gagT('tuition', 8.57), cl = OUT + wordT('drag-done', 'classes', 8.93);
      M.slam(out, '#plFly', g, { from: 1.8, rot: 12 });
      cueAt(out, 'obj.stamp', g, .6);
      out.call(ctx.mark, ['tuition'], g);
      fc(out, 'o', g + .05);
      gIn(out, '#plFlyX', cl, .2);
      cueAt(out, 'obj.scribble', cl, .8);
      fc(out, 'grin', cl + .2);
      M.jump(out, cl + .2, 16);
    }
  },
  quiz: {
    render() { gsap.set(['#qOk', '#qNo'], { opacity: 0 }); },
    answer(i, j, ok) {
      /* the player has just started the right/wrong line (say → a new track); its first caption card would only be
         shown on the NEXT frame. "Correct." starts 0.02 s into its clip, so one frame late misses the fast check's
         card window (want − 0.06 s … + 0.05 s). A forced ticker tick runs the player's track update now (delta ≈ 0).
         Engine note in KIT-NEEDS.md. */
      gsap.ticker.tick();
      const t = gsap.timeline();
      if (!ok) {
        face('frown');
        gsap.set('#qNo', { opacity: 1 });
        draw(t, '#qNo', 0, .3, { quiet: true });
        cueAt(t, 'obj.scribble', 0, .7);
        M.headShake(t, 0, 5, 5);
        t.to(bdy, { rotation: -4, duration: .1 }, 1.1);
        t.call(face, ['smile'], 1.2);
        return;
      }
      /* "Correct. Buddy is drawing you a gold STAR." */
      face('grin');
      gsap.set('#qOk', { opacity: 1 }); gsap.set('#qNo', { opacity: 0 });
      draw(t, '#qOk', .05, .5, { quiet: true });
      cueAt(t, 'obj.scribble', .05, .6);
      const g = gagT('star', 1.83);
      gsap.set('#qStar', { opacity: 0 });
      t.set('#qStar', { opacity: 1 }, g - .45);
      draw(t, '#qStar', g - .45, .4, { quiet: true });
      if (!RM) t.fromTo('#qStarI', { scale: 1.45, rotation: -20 }, { scale: 1, rotation: 0, duration: .22, ease: 'back.out(3)', immediateRender: false }, g - .02);
      cueAt(t, 'obj.stamp', g, .6);
      t.call(ctx.mark, ['star'], g);
      burst(t, g + .02, 70, 250, 44);
      t.to('#qStar', { opacity: 0, duration: .3 }, g + 1.6);
    }
  }
};
  }
});
})();
