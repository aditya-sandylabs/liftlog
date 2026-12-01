/* LiftLog live reel — TOYBOX scene for lesson "start-safety" (Training safely and gym basics).
   The metaphor, made literal: an AIRLINE SAFETY BRIEFING. The toy gym is built inside a cutaway toy aeroplane
   cabin; Muscle (crew cap + scarf) runs the briefing, and every item is a gym safety rule from the lesson.
   Built on the toybox SCENE KIT (../kit/kit.js, catalogue ../KIT.md) — hero, bench, rack, sign, dumbbell, plate,
   camera, stamps + the cabin set, toys, dashboard, stage/mirror/medal, help desk and cockpit added for this lesson.
   SHOWPIECE (drawn from scratch): the EMPTY-BAR DROP TEST — the EXIT signs flip to SAFETY SETUP, the floor path
   lights chase to the pins, Muscle squats an empty bar, drops it, the pins catch it with a chunky clunk and a
   green gap shows he is not trapped. One gag per joke, its key frame on the punchline word. */
(() => {
'use strict';
const K = ReelKit.toybox, P = K.parts, C = K.C, I = C.ink;
/* a placed part: the outer group carries the static placement, the inner (id) group is free for GSAP (its own x/y/rotation
   are then in the part's local units; GSAP would otherwise replace the placement transform) */
const T = (x, y, s, inner, id, extra = '') => { const tr = `transform="translate(${x} ${y})${s && s !== 1 ? ` scale(${s})` : ''}"`;
  return id ? `<g ${tr}><g id="${id}"${extra}>${inner}</g></g>` : `<g ${tr}${extra}>${inner}</g>`; };
const G = (id, inner, o) => P.gag(id, inner, Object.assign({ attrs: ' pointer-events="none"' }, o || {}));
const tick = (x, y, r = 12, id = '', fill = C.mint) => `<g${id ? ` id="${id}"` : ''}><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${I}" stroke-width="3"/><path d="M${x - r * .45} ${y}l${r * .32} ${r * .34} ${r * .6}-${r * .7}" fill="none" stroke="${I}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const pill = (id, cx, cy, w, h, text, o = {}) => P.sticker({ id, x: cx - w / 2, y: cy - h / 2, w, h, fill: o.fill || C.sun, fs: o.fs || 12, ls: o.ls ?? .8, ty: cy + (o.fs || 12) * .36, text, tc: o.tc, sw: 3 });

/* ---------------------------------------------------------------- the sets (one per beat composition) */
/* 0 hook: front-row seat + the passenger (a dumbbell glued to its phone) */
const S_HOOK = `<g id="sHook" class="set">${T(64, 398, 1, P.seat({ color: C.sky }))}${T(58, 366, 1, P.dbPal({ id: 'pal' }), 'palPos')}
  ${T(70, 300, 1, `<text class="st" font-size="22" fill="${C.tomato}">!</text>`, 'palBang', ' opacity="0"')}</g>`;
/* 1 signals: the toy dashboard of warning lights + the three red-side warning stickers + breath clouds */
const warnCard = (id, y, label, art) => `<g id="${id}" opacity="0">${P.SH(240, y, 108, 58, 12)}<rect x="240" y="${y}" width="108" height="58" rx="12" fill="#fff" stroke="${I}" stroke-width="3.2"/>${art}<text x="316" y="${y + 33}" text-anchor="middle" class="st" font-size="9" letter-spacing=".3">${label}</text></g>`;
const S_SIG = `<g id="sSig" class="set">${P.dashboard({ id: 'dash' })}
  ${warnCard('wv1', 132, 'SHARP', `<path d="M252 ${132 + 46}q0-26 22-30q14 0 16 14" fill="${C.skin}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path id="wv1Z" d="M282 ${132 + 8}l-8 14h9l-9 16" fill="none" stroke="${C.sun}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M282 ${132 + 8}l-8 14h9l-9 16" fill="none" stroke="${I}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`)}
  ${warnCard('wv2', 198, 'CATCHES', `<g transform="translate(270 ${198 + 30})"><rect x="-18" y="-14" width="14" height="28" rx="4" fill="${C.lilac}" stroke="${I}" stroke-width="2.6"/><rect x="4" y="-14" width="14" height="28" rx="4" fill="${C.lilac}" stroke="${I}" stroke-width="2.6"/><rect x="-4" y="-16" width="8" height="32" rx="4" fill="${C.slate}" stroke="${I}" stroke-width="2.6"/><g id="wv2G"><circle r="9" fill="${C.sun}" stroke="${I}" stroke-width="2.6" stroke-dasharray="4 2.2"/><circle r="3" fill="${I}"/></g></g>`)}
  ${warnCard('wv3', 264, 'FAINT', `<g transform="translate(272 ${264 + 32})"><circle r="15" fill="${C.skin}" stroke="${I}" stroke-width="3"/><path d="M-9 -3q3-4 6 0q-3 3-6 0M3 -3q3-4 6 0q-3 3-6 0" fill="none" stroke="${I}" stroke-width="2"/><path d="M-4 7q4-3 8 0" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round"/><g id="wv3S" fill="${C.sun}" stroke="${I}" stroke-width="1.6">${[0, 1, 2].map(i => `<path transform="rotate(${i * 120}) translate(0 -24)" d="M0-5Q1-1 5 0Q1 1 0 5Q-1 1-5 0Q-1-1 0-5Z"/>`).join('')}</g></g>`)}
  <g id="breath">${[[74, 300, 11], [56, 284, 9], [42, 264, 7]].map(([x, y, r], i) => `<circle class="br" id="br${i}" cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${I}" stroke-width="2.6" opacity="0"/>`).join('')}</g>
  ${pill('effTag', 70, 196, 84, 24, 'EFFORT', { fill: C.mint, fs: 11 })}</g>`;
const S_SIG_F = `<g id="sSigF" class="set">${T(150, 398, 1, P.bench({ id: 'sigBench', w: 150, h: 40, color: C.sky }))}</g>`;
/* 2 pain-info: a toy stage, the TOUGHNESS medal, the mirror that refuses to clap, the END button */
const S_PAIN = `<g id="sPain" class="set">${T(96, 22, 1, P.medal({ id: 'medal', len: 116 }), 'medalPos')}${P.toyStage({ id: 'stg', spotX: 140 })}
  ${T(292, 214, 1, P.mirror({ id: 'mir' }), 'mirPos')}${T(236, 398, 1, P.bigButton({ id: 'endB' }))}
  ${G('clap', `<g transform="translate(292 262)"><path d="M-14 -6l-8-8M0 -12v-11M14 -6l8-8" stroke="${I}" stroke-width="3" stroke-linecap="round"/></g>`)}
  ${G('iBub', `<g transform="translate(214 214)"><path d="M-10 18l-8 16 18-10z" fill="#fff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle r="24" fill="#fff" stroke="${I}" stroke-width="3.5"/><circle cy="-10" r="4" fill="${C.sky}"/><path d="M0 -1v14" stroke="${C.sky}" stroke-width="7" stroke-linecap="round"/></g>`)}</g>`;
/* 3 exits: THE SHOWPIECE set — rack with PINS safety arms, EXIT signs that flip to SAFETY SETUP, gym staff */
const exitSign = (id, cx) => `<g id="${id}"><rect id="${id}Glow" x="${cx - 46}" y="62" width="92" height="44" rx="14" fill="${C.glow}" opacity="0"/><path d="M${cx - 26} 56V68M${cx + 26} 56V68" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
  <g id="${id}F">${P.SH(cx - 38, 68, 76, 32, 8)}<rect x="${cx - 38}" y="68" width="76" height="32" rx="8" fill="${C.mint}" stroke="${I}" stroke-width="3.5"/>
  <text class="exT st" x="${cx}" y="89.5" text-anchor="middle" font-size="15" letter-spacing="2">EXIT</text>
  <g class="ssT" opacity="0"><text x="${cx}" y="82" text-anchor="middle" class="st" font-size="9.5" letter-spacing=".5">SAFETY</text><text x="${cx}" y="94" text-anchor="middle" class="st" font-size="9.5" letter-spacing=".5">SETUP</text></g></g>
  ${P.arrow({ x1: cx, y1: 108, x2: cx, y2: 132, sw: 4 })}</g>`;
const S_EXIT = `<g id="sExit" class="set">${T(180, 398, 1, P.rack({ id: 'rk', half: 104, h: 268, armY: -78, hookY: -168 }))}
  ${exitSign('ex1', 66)}${exitSign('ex2', 294)}
  ${pill('pin1', 66, 337, 40, 17, 'PINS', { fs: 9, fill: C.sun })}${pill('pin2', 294, 337, 40, 17, 'PINS', { fs: 9, fill: C.sun })}
  ${T(340, 398, .9, P.toy({ id: 'staff', color: C.sky, lanyard: true }), 'staffPos')}</g>`;
const S_EXIT_F = `<g id="sExitF" class="set">${T(180, 224, 1, P.emptyBar({ id: 'barIn', half: 150 }), 'bar')}
  ${G('emptyTag', pill('emptyTagS', 180, 190, 96, 24, 'EMPTY BAR', { fill: '#fff', fs: 11 }))}
  ${G('gapMark', `<path d="M146 317V336M214 317V336" stroke="${C.grass}" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 4"/>${tick(250, 300, 13)}`)}
  ${G('clearMark', `<path d="M70 303V312M290 303V312" stroke="${C.grass}" stroke-width="4" stroke-linecap="round"/>${tick(40, 286, 12)}${tick(320, 286, 12)}`)}</g>`;
/* 3b exits — bench pressing seen from the side: the safety arm sits above chest and neck height */
const S_BENCHS = `<g id="sBenchS" class="set"><g transform="translate(180 398) scale(1.32) translate(-180 -398)">${T(180, 398, 1, P.benchSide({ id: 'bs', armY: -94 }))}
  ${T(222, 333, .82, `<g transform="rotate(-90)">${P.toy({ id: 'lm', color: C.tomato, hat: 'crew' })}</g>`, 'lmPos')}
  <circle cx="186" cy="297" r="9" fill="${C.lilac}" stroke="${I}" stroke-width="3"/><circle cx="186" cy="297" r="3" fill="${I}"/>
  ${G('ckChest', `<path d="M198 310V318" stroke="${C.grass}" stroke-width="4" stroke-linecap="round"/>${tick(198, 262, 13)}`)}
  ${G('ckNeck', `<path d="M168 310V318" stroke="${C.grass}" stroke-width="4" stroke-linecap="round"/>${tick(160, 262, 13)}`)}
  ${pill('bsTagChest', 214, 236, 58, 18, 'CHEST', { fs: 9, fill: '#fff' }).replace('<g id="bsTagChest">', '<g id="bsTagChest" opacity="0">')}
  ${pill('bsTagNeck', 146, 236, 52, 18, 'NECK', { fs: 9, fill: '#fff' }).replace('<g id="bsTagNeck">', '<g id="bsTagNeck" opacity="0">')}</g></g>`;
/* 4 drag: the PRE-SET CHECKLIST bench (drop zone), loose kit to clear, spotter, outro dumbbell rack */
const ROWS = ['Area clear', 'Setup tested empty', 'Spotter plan agreed', 'Weight I can control'];
const ROW_OF = { area: 0, test: 1, spotter: 2, weight: 3 };
const S_DRAG = `<g id="sDrag" class="set"><g transform="translate(180 398) scale(1.25) translate(-180 -398)">
  ${T(78, 392, 1, P.toy({ id: 'dsp', color: C.sky, lanyard: true }), 'dspPos', ' opacity="0"')}
  <path d="M170 282V352" stroke="${I}" stroke-width="6" stroke-linecap="round"/><path d="M170 282V352" stroke="${C.slate}" stroke-width="2.5" stroke-linecap="round"/>
  ${P.card({ id: 'dCard', x: 85, y: 150, w: 170, h: 134, title: 'PRE-SET CHECKLIST', inner: `<g id="dRows">${P.checkRows(ROWS, { x: 97, y0: 196, step: 24, fs: 11.5 })}</g>` })}
  ${T(170, 398, 1, P.bench({ id: 'dBench', w: 150, h: 46, color: C.tomato }))}
  ${T(170, 352, 1, P.dumbbell({ id: 'dWeightIn', half: 16, color: C.mint }), 'dWeight', ' opacity="0"')}
  <path id="dArc" d="M136 336Q170 286 204 336" fill="none" stroke="${C.grass}" stroke-width="3.5" stroke-dasharray="5 6" stroke-linecap="round" opacity="0"/>
  ${T(170, 120, 1, `<path d="M-26 -16V0M26 -16V0" stroke="${I}" stroke-width="3" stroke-linecap="round"/>${P.SH(-46, 0, 92, 28, 8)}<rect x="-46" y="0" width="92" height="28" rx="8" fill="${C.mint}" stroke="${I}" stroke-width="3.5"/><text x="-8" y="19" text-anchor="middle" class="st" font-size="13" letter-spacing="1.5">EXITS</text>${tick(28, 14, 10)}`, 'dExit', ' opacity="0"')}
  ${T(112, 386, 1, P.plate({ id: 'lPlateIn', r: 15, text: '5' }), 'lPlate')}
  ${T(70, 398, 1, P.gymBag({ color: C.mint }), 'lBag')}
  ${T(246, 393, 1, `<g transform="rotate(-90)">${P.bottle({ color: C.sky })}</g>`, 'lBottle')}
  ${T(238, 398, 1, P.dbRack({ id: 'oRack', w: 44, slots: 1 }), 'oRackPos', ' opacity="0"')}
  ${T(238, 343, 1, P.dumbbell({ id: 'oDbIn', half: 13, color: C.plum }), 'oDb', ' opacity="0"')}
  <g id="dropZone" data-testid="drop-zone" role="button" tabindex="-1" aria-label="The bench. Drop checks here.">
  <rect id="ring" x="76" y="132" width="188" height="274" rx="30" fill="${C.mint}" fill-opacity="0" stroke="${C.sky}" stroke-width="4" stroke-dasharray="12 10" stroke-linecap="round"/>
  <rect id="zoneHit" x="76" y="132" width="188" height="274" rx="30" fill="#fff" fill-opacity="0"/></g></g></g>`;
/* 5 tap: the gym floor map (a seat-pocket card) with three vignettes A / B / C */
const letter = (id, x, y, ch) => `<g id="${id}"><circle cx="${x}" cy="${y}" r="16" fill="${C.sun}" stroke="${I}" stroke-width="3.5"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="st" font-size="17">${ch}</text></g>`;
const S_MAP = `<g id="sMap" class="set"><g id="mapCard">${P.SH(6, 6, 348, 426, 22)}<rect x="6" y="6" width="348" height="426" rx="22" fill="#fff" stroke="${I}" stroke-width="4"/>
  <rect x="6" y="6" width="348" height="34" rx="17" fill="${C.sky}" stroke="${I}" stroke-width="4"/><text x="180" y="29" text-anchor="middle" class="st" font-size="15" letter-spacing="2">GYM FLOOR MAP</text>
  <g id="zA"><rect id="zAbg" x="16" y="50" width="160" height="186" rx="14" fill="${C.sand}" stroke="${I}" stroke-width="2.5" stroke-dasharray="6 5"/>
    ${T(136, 226, 1, P.bench({ w: 70, h: 28, color: C.mint }))}${T(140, 220, 1.2, P.toy({ id: 'mT2', color: C.mint }), 'mT2Pos')}${T(58, 226, 1.3, P.toy({ id: 'mT1', color: C.sun }), 'mT1Pos')}
    <g id="mAsk">${P.SH(30, 62, 140, 46, 14)}<rect x="30" y="62" width="140" height="46" rx="14" fill="#fff" stroke="${I}" stroke-width="3"/><path d="M58 106l-4 14 15-12z" fill="#fff" stroke="${I}" stroke-width="2.8" stroke-linejoin="round"/><path d="M57 104h13" stroke="#fff" stroke-width="4"/><text x="100" y="81" text-anchor="middle" class="st" font-size="13">Are you using</text><text x="100" y="98" text-anchor="middle" class="st" font-size="13">this?</text></g></g>
  <g id="zC"><rect id="zCbg" x="184" y="50" width="160" height="186" rx="14" fill="${C.sand}" stroke="${I}" stroke-width="2.5" stroke-dasharray="6 5"/>
    ${T(282, 226, 1, P.dbRack({ id: 'mRack', w: 112, slots: 3 }))}${T(243, 171, 1, P.dumbbell({ half: 11, color: C.plum }))}${T(282, 171, 1, P.dumbbell({ half: 11, color: C.plum }))}
    ${T(212, 226, 1.25, P.toy({ id: 'mT3', color: C.grape }), 'mT3Pos')}${T(240, 196, 1, P.dumbbell({ id: 'mDbIn', half: 11, color: C.tomato }), 'mDb')}</g>
  <g id="zB">${P.walkway({ id: 'zBbg', x: 16, y: 246, w: 328, h: 176 })}<rect id="zBred" x="16" y="246" width="328" height="176" rx="10" fill="none" stroke="${C.tomato}" stroke-width="5" opacity="0"/>
    <text x="296" y="272" text-anchor="middle" class="st" font-size="11" letter-spacing="1.5" opacity=".55">WALKWAY</text>
    ${T(168, 410, 1.25, P.camera({ id: 'mCam' }), 'mCamPos')}${T(236, 410, 1.3, P.toy({ id: 'mT4', color: C.tomato, arms: 'up' }), 'mT4Pos')}
    ${T(52, 410, 1.2, P.toy({ id: 'mT5', color: C.sky }), 'mT5Pos')}${T(96, 410, 1.2, P.toy({ id: 'mT6', color: C.mint }), 'mT6Pos')}</g>
  ${letter('lA', 24, 54, 'A')}${letter('lC', 192, 54, 'C')}${letter('lB', 24, 250, 'B')}</g></g>`;
/* 6 room: the tidy-up montage — plate tree, dumbbell rack, bench with a sweat puddle, a lifter, the know-it-all */
const S_ROOM = `<g id="sRoom" class="set">${T(30, 398, 1, P.plateTree())}${T(106, 398, 1, P.dbRack({ id: 'rRack', w: 90, slots: 3 }))}
  ${T(304, 398, 1, P.bench({ id: 'rBench', w: 100, h: 42, color: C.mint }))}${T(304, 352, 1, P.puddle({ id: 'rPudIn' }), 'rPud')}</g>`;
const S_ROOM_F = `<g id="sRoomF" class="set">
  ${[0, 1, 2].map(i => T(0, 0, 1, P.plate({ r: 14, color: [C.plum, C.tomato, C.sky][i] }), 'rp' + i)).join('')}
  ${[0, 1, 2].map(i => T(0, 0, 1, P.dumbbell({ half: 11, color: [C.plum, C.grape, C.tomato][i] }), 'rd' + i)).join('')}
  ${T(304, 340, 1, P.sponge({ id: 'rSpIn' }), 'rSponge', ' opacity="0"')}
  ${T(306, 398, 1, `${T(0, -40, 1, P.spaceBubble({ rx: 44, ry: 58 }), 'rSpace', ' opacity="0"')}${P.toy({ id: 'rLift', color: C.sky, arms: 'up' })}${T(0, -64, 1, P.dumbbell({ half: 16, color: C.plum }), 'rLiftDb')}`, 'rLiftPos', ' opacity="0"')}
  ${T(240, 398, 1, P.toy({ id: 'rKnow', color: C.sun, glasses: true }), 'rKnowPos', ' opacity="0"')}
  ${T(0, 0, 1, P.plate({ r: 14, color: C.grape }), 'rFall', ' opacity="0"')}
  <g transform="translate(0 20)"><g id="rBub" opacity="0">${P.SH(118, 74, 200, 150, 22)}<rect id="rBubBg" x="118" y="74" width="200" height="150" rx="22" fill="#fff" stroke="${I}" stroke-width="3.5"/><path d="M206 222l22 48 6-50z" fill="#fff" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><path d="M208 220h24" stroke="#fff" stroke-width="6"/>
    <g id="rbDots" opacity="0">${[198, 218, 238].map(x => `<circle cx="${x}" cy="150" r="5" fill="${I}"/>`).join('')}</g>
    <text id="rbWatch" x="218" y="158" text-anchor="middle" class="st" font-size="22" fill="${C.tomato}" opacity="0">WATCH OUT!</text>
    <g id="rbTips" opacity="0">${['TIP #1: ELBOWS', 'TIP #2: BREATHE', 'TIP #3: CHIN UP', 'TIP #4: LIKE ME'].map((s, i) => `<text x="134" y="${104 + i * 26}" class="st" font-size="12">${s}</text><path d="M134 ${109 + i * 26}h${90 + (i % 2) * 30}" stroke="${C.lilac}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
    <g id="rbWed" opacity="0"><path d="M128 92Q172 112 218 92Q262 112 308 92" fill="none" stroke="${I}" stroke-width="2.5"/>${[146, 172, 198, 238, 264, 290].map((x, i) => `<path d="M${x - 7} ${98 + (i % 3)}l7 13 7-13z" fill="${[C.tomato, C.sun, C.mint][i % 3]}" stroke="${I}" stroke-width="2"/>`).join('')}
      ${T(170, 214, .95, P.toy({ id: 'rRel', color: C.grape, hat: 'party' }), 'rRelPos')}
      <g id="rSal">${P.SH(206, 140, 96, 44, 10)}<path d="M226 184v30" stroke="${I}" stroke-width="5" stroke-linecap="round"/><rect x="206" y="140" width="96" height="44" rx="10" fill="${C.sun}" stroke="${I}" stroke-width="3.5"/><text x="254" y="169" text-anchor="middle" class="st" font-size="17" letter-spacing="1">SALARY?</text></g></g></g></g></g>`;
/* 7 help: a calm help-desk corner — toy phone, calendar, dotted path, clinic door, the general-education sticker */
const S_HELP = `<g id="sHelp" class="set"><rect x="24" y="330" width="78" height="10" rx="5" fill="${C.wood}" stroke="${I}" stroke-width="3"/><path d="M38 340V398M88 340V398" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
  ${T(63, 330, 1, P.toyPhone({ id: 'hPh' }))}${T(104, 72, 1, P.calendar({ id: 'hCal', days: 4 }), 'hCalPos')}
  <path id="hPath" d="M190 148Q250 170 268 228" fill="none" stroke="${C.grass}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" opacity="0"/>
  ${T(302, 398, 1, P.door({ id: 'hDoor', spill: 0 }))}
  <g id="hSign">${P.SH(244, 196, 116, 38, 9)}<rect x="244" y="196" width="116" height="38" rx="9" fill="#fff" stroke="${I}" stroke-width="3.2"/><text x="302" y="212" text-anchor="middle" class="st" font-size="9.5" letter-spacing=".6">QUALIFIED</text><text x="302" y="226" text-anchor="middle" class="st" font-size="9.5" letter-spacing=".6">PROFESSIONAL</text></g></g>`;
const S_HELP_F = `<g id="sHelpF" class="set"><g id="hEdu" opacity="0">${P.SH(40, 156, 280, 52, 14)}<rect x="40" y="156" width="280" height="52" rx="14" fill="${C.cream}" stroke="${I}" stroke-width="3.5"/>
  <text x="180" y="178" text-anchor="middle" class="st" font-size="14" letter-spacing="1">GENERAL EDUCATION</text><text x="180" y="198" text-anchor="middle" class="st" font-size="12" letter-spacing="1" fill="${C.rust}">NOT MEDICAL ADVICE</text></g></g>`;
/* 8 quiz: the cockpit on approach */
const S_QUIZ = `<g id="sQuiz" class="set"><rect x="-3000" y="-300" width="6400" height="3400" fill="${C.plum}"/>${P.cockpit({ id: 'ck', deck: 260 })}${T(0, 0, 1, `<g transform="scale(.55)">${P.plane({ id: 'qPl' })}</g>`, 'qPlane', ' opacity="0"')}</g>`;
/* 9 end: the runway, the plane taxiing in */
const S_END = `<g id="sEnd" class="set"><rect x="-3000" y="-300" width="6400" height="560" fill="#cfe9ff"/>${P.cloud('eC1', 40, 120, '.8', 4)}${P.cloud('eC2', 250, 80, '.65', 4)}
  <rect x="-3000" y="260" width="6400" height="3000" fill="${C.mint}" stroke="${I}" stroke-width="4"/><rect x="-3000" y="330" width="6400" height="68" fill="${C.slate}" stroke="${I}" stroke-width="3.5"/>
  <g stroke="#fff" stroke-width="5" stroke-linecap="round">${[-20, 40, 100, 160, 220, 280, 340].map(x => `<path d="M${x} 364h28"/>`).join('')}</g>
  ${T(250, 398, 1.25, P.plane({ id: 'ePl' }), 'ePlane')}</g>`;

/* the hero's hand-held props (hero-local, positioned on the hand every frame by the arm rig) */
const HELD = `<g id="hCard" opacity="0"><g transform="translate(-16 -6)">${P.SH(0, -178, 132, 178, 14)}<rect x="0" y="-178" width="132" height="178" rx="14" fill="#fff" stroke="${I}" stroke-width="4"/>
  <rect x="0" y="-178" width="132" height="30" rx="14" fill="${C.sun}" stroke="${I}" stroke-width="4"/><text x="66" y="-157" text-anchor="middle" class="st" font-size="12.5" letter-spacing="1">SAFETY CARD</text>
  ${[[34, -112], [98, -112], [34, -46], [98, -46]].map(([x, y]) => `<rect x="${x - 26}" y="${y - 26}" width="52" height="52" rx="10" fill="${C.sand}" stroke="${I}" stroke-width="2.5" stroke-dasharray="5 4"/>`).join('')}
  <g class="cs" id="cs0" transform="translate(34 -112)"><rect x="-27" y="-27" width="54" height="54" rx="11" fill="${C.ice}" stroke="${I}" stroke-width="3"/>${P.dumbbell({ half: 13, color: C.plum })}<path d="M-13 15q13 -8 26 0" fill="none" stroke="${C.grass}" stroke-width="4" stroke-linecap="round"/><text y="-14" text-anchor="middle" class="st" font-size="8">LOAD</text></g>
  <g class="cs" id="cs1" transform="translate(98 -112)"><rect x="-27" y="-27" width="54" height="54" rx="11" fill="${C.mint}" stroke="${I}" stroke-width="3"/><path d="M-12 12L8 -8" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M-12 12L8 -8" stroke="${C.cream}" stroke-width="3.5" stroke-linecap="round"/><path d="M4 -16a9 9 0 1 0 12 12l-6-1-5-5z" fill="${C.cream}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/><text y="22" text-anchor="middle" class="st" font-size="7.5">CHECK</text></g>
  <g class="cs" id="cs2" transform="translate(34 -46)"><rect x="-27" y="-27" width="54" height="54" rx="11" fill="${C.blush}" stroke="${I}" stroke-width="3"/><g transform="translate(0 8) scale(.62)">${P.warnLight({ color: C.tomato })}</g><text y="22" text-anchor="middle" class="st" font-size="8">PAIN</text></g>
  <g class="cs" id="cs3" transform="translate(98 -46)"><rect x="-27" y="-27" width="54" height="54" rx="11" fill="${C.sun}" stroke="${I}" stroke-width="3"/><path d="M0 14V-16" stroke="${I}" stroke-width="4" stroke-linecap="round"/>${[[-8, 4, 9], [-8, -8, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.plum}" stroke="${I}" stroke-width="2.4"/>`).join('')}<circle cx="9" cy="4" r="9" fill="${C.tomato}" stroke="${I}" stroke-width="2.4"/><text y="23.5" text-anchor="middle" class="st" font-size="7.5">READY</text></g></g></g>
<g id="hDb" opacity="0"><g transform="rotate(90)">${P.dumbbell({ half: 14, color: C.plum })}</g></g>
<g id="hDbL" opacity="0">${P.dumbbell({ half: 13, color: C.plum })}</g>
<g id="hSt" opacity="0"><path d="M226 244l10-6 6 8 8-4" fill="none" stroke="${C.tomato}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="222" y="250" width="26" height="12" rx="4" fill="${C.cream}" stroke="${I}" stroke-width="2.4" transform="rotate(-18 235 256)"/></g>
<g id="qStrap" opacity="0"><path d="M112 252L248 352" stroke="${I}" stroke-width="15" stroke-linecap="round"/><path d="M112 252L248 352" stroke="${C.slate}" stroke-width="9" stroke-linecap="round"/><g id="qBuckle"><rect x="168" y="288" width="26" height="20" rx="4" fill="${C.sun}" stroke="${I}" stroke-width="3" transform="rotate(36 181 298)"/></g></g>`;

const SCENE_SVG = K.svg([
  P.defs(), P.cabin({ id: 'cab' }),
  `<rect id="dim" x="-3000" y="-300" width="6400" height="3400" fill="${I}" opacity="0"/>`,
  S_HOOK, S_SIG, S_PAIN, S_EXIT, S_BENCHS, S_DRAG, S_ROOM, S_HELP, S_QUIZ, S_END, S_MAP,
  P.hero({ cap: 'crew', scarf: true }),
  S_SIG_F, S_EXIT_F, S_ROOM_F, S_HELP_F,
  `<g id="gags" pointer-events="none">
  ${G('gHeavy', T(168, 214, 1, `<g id="gHeavyB"><g transform="scale(1.7)">${P.dumbbell({ half: 40, color: C.grape })}</g><rect x="-24" y="-20" width="48" height="40" rx="12" fill="${C.grape}" stroke="${I}" stroke-width="3.5"/><g id="gHeavyGl"><rect x="-21" y="-12" width="18" height="11" rx="4" fill="${I}"/><rect x="3" y="-12" width="18" height="11" rx="4" fill="${I}"/><path d="M-3 -8h6" stroke="${I}" stroke-width="3"/><path d="M-17 -10l5-1" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g><path d="M-8 8q8 6 16-2" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/></g>${T(0, 0, 1, P.dumbbell({ half: 12, color: C.grape }), 'gHeavySm', ' opacity="0"')}`))}
  ${G('gDome', T(58, 240, 1, P.displayDome({ id: 'gDm', w: 72, h: 118 })))}
  ${G('gRule', P.stampPlate({ cx: 264, cy: 112, w: 96, h: 32, rot: -10, text: 'THE RULE', fs: 15, ls: 1.5, color: C.grass, fill: '#fff', fo: .92, sw: 3.5 }))}
  ${G('gClap', T(140, 312, 1.25, P.clapper({ id: 'gCl' })))}
  ${G('gFlashAll', '<rect x="-600" y="-600" width="1600" height="1700" fill="#fff"/>')}
  ${G('gStars', `<g transform="translate(180 120)"><g id="gStarsR" fill="${C.sun}" stroke="${I}" stroke-width="2">${[0, 1, 2, 3].map(i => `<path transform="rotate(${i * 90}) translate(0 -40)" d="M0-8Q2-2 8 0Q2 2 0 8Q-2 2-8 0Q-2-2 0-8Z"/>`).join('')}</g></g>`)}
  ${G('gThanks', pill('gThanksS', 180, 150, 220, 34, 'THANK YOU FOR FLYING', { fill: C.sun, fs: 14 }))}
  </g>`,
  P.fxLayers()
]);

/* drag-token icons (40 x 40, same ink rules) */
const ICO = {
  area: `<svg viewBox="0 0 40 40"><circle cx="17" cy="17" r="10" fill="#bfe3ff" stroke="${I}" stroke-width="3"/><path d="M24.5 24.5L34 34" stroke="${I}" stroke-width="5" stroke-linecap="round"/><path d="M12 17l4 4 7-8" fill="none" stroke="${C.grass}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  test: `<svg viewBox="0 0 40 40"><path d="M9 36V6M31 36V6" stroke="${I}" stroke-width="4" stroke-linecap="round"/><rect x="3" y="23" width="12" height="5" rx="2" fill="${C.sun}" stroke="${I}" stroke-width="2"/><rect x="25" y="23" width="12" height="5" rx="2" fill="${C.sun}" stroke="${I}" stroke-width="2"/><path d="M4 19H36" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/><path d="M4 19H36" stroke="#d9d2e6" stroke-width="1.2"/></svg>`,
  spotter: `<svg viewBox="0 0 40 40"><path d="M5 34C3 20 8 12 15 12C22 12 27 20 25 34Z" fill="#4aa8ff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="22" r="1.6" fill="${I}"/><circle cx="18" cy="22" r="1.6" fill="${I}"/><rect x="21" y="4" width="16" height="14" rx="5" fill="#fff" stroke="${I}" stroke-width="2.5"/><path d="M25 11l3 3 5-6" fill="none" stroke="${C.grass}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  weight: `<svg viewBox="0 0 40 40"><path d="M11 20H29" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/><rect x="5" y="12" width="9" height="16" rx="3" fill="#34c99a" stroke="${I}" stroke-width="2.6"/><rect x="26" y="12" width="9" height="16" rx="3" fill="#34c99a" stroke="${I}" stroke-width="2.6"/><path d="M9 33q11 6 22 0" fill="none" stroke="${C.grass}" stroke-width="3" stroke-linecap="round"/></svg>`,
  heaviest: `<svg viewBox="0 0 40 40"><path d="M8 20H32" stroke="${I}" stroke-width="5" stroke-linecap="round"/><rect x="1" y="6" width="12" height="28" rx="4" fill="#a77bff" stroke="${I}" stroke-width="2.6"/><rect x="27" y="6" width="12" height="28" rx="4" fill="#a77bff" stroke="${I}" stroke-width="2.6"/><rect x="14" y="13" width="12" height="7" rx="2.5" fill="${I}"/></svg>`
};

ReelEngine.registerScene('toybox', 'start-safety', {
  html: () => SCENE_SVG,
  create(ctx) {
const { gsap, RM, $, $$, cue } = ctx;
const M = K.use(ctx);
const { cueAt, popIn, popOut, sparkle, poof, face, look, gagT, wordT } = M;
const sfx = M.sfx;

/* ============================================================ rig */
$('#bld').insertAdjacentHTML('beforeend', HELD);
const A = M.arms();
A.hold('R', '#hCard'); A.hold('R', '#hDb'); A.hold('L', '#hDbL');
const BODY = $('#bld rect[width="140"]');
gsap.set('#bldPos', { svgOrigin: '180 398' });
gsap.set(['#bld', '#bldIdle'], { svgOrigin: '180 396' });
gsap.set(['#eyes', '#blink', '#sweat'], { transformOrigin: '50% 50%' });
gsap.set('#floor', { opacity: 0 });
gsap.set('.z', { opacity: 0 });
gsap.set('#medalPos', { svgOrigin: '0 0' });
gsap.set('#endBBtn', { svgOrigin: '0 -44' });
gsap.set('#mirAL', { svgOrigin: '-44 10' }); gsap.set('#mirAR', { svgOrigin: '44 10' });
gsap.set('#staffPos', { svgOrigin: '0 0' });
gsap.set(['#ex1F'], { svgOrigin: '66 84' }); gsap.set(['#ex2F'], { svgOrigin: '294 84' });
gsap.set(['#wv2G', '#wv3S'], { svgOrigin: '0 0' });
gsap.set('#gStarsR', { svgOrigin: '0 0' });
gsap.set(['#wv1', '#wv2', '#wv3', '#effTag', '#emptyTag', '#gapMark', '#clearMark', '#ckChest', '#ckNeck', '#bsTagChest', '#bsTagNeck', '#iBub', '#clap', '#gRule', '#hEdu', '#rSal', '#gThanks', '#dExit', '#gClap'], { transformOrigin: '50% 50%' });
gsap.set(['#palPos', '#mT1Pos', '#mT2Pos', '#mT3Pos', '#mT4Pos', '#mT5Pos', '#mT6Pos', '#mCamPos', '#rKnowPos', '#rLiftPos', '#rRelPos', '#dspPos', '#oRackPos'], { transformOrigin: '50% 100%' });
gsap.set('#gHeavyB', { svgOrigin: '0 0' }); gsap.set('#hPhBtn', { transformOrigin: '50% 50%' });
gsap.set('#hDoorLeaf', { svgOrigin: '-32 -75' });
gsap.set('#gClTop', { svgOrigin: '0 -46' });
gsap.set('#qBuckle', { transformOrigin: '50% 50%' });
gsap.set('#cs0, #cs1, #cs2, #cs3', { transformOrigin: '50% 50%' });
$('#poof').innerHTML = P.poofs(7);
$('#spark').innerHTML = P.sparks(4);
['#poof', '#spark'].forEach(s => $(s).setAttribute('pointer-events', 'none'));   /* fx never swallow a tap on the drop zone */

/* the press (signals): p = how far the dumbbell is pressed, eff = how hard the set is; strain heard = p x eff */
const PR = { p: 0, eff: .45, on: 0 };
/* the empty bar (exits): held = follows the hands on the hero's back; y = world y of the bar when dropped;
   on = a squat is under way (strain heard = squat depth x .7, between its obj.strain and obj.release) */
const BAR = { held: 0, y: 224, on: 0 };
let curBeat = '';

const SETS = ['sHook', 'sSig', 'sSigF', 'sPain', 'sExit', 'sExitF', 'sBenchS', 'sDrag', 'sMap', 'sRoom', 'sRoomF', 'sHelp', 'sHelpF', 'sQuiz', 'sEnd'];
const SET_OF = { hook: ['sHook'], signals: ['sSig', 'sSigF'], 'pain-info': ['sPain'], exits: ['sExit', 'sExitF', 'sBenchS'],
  'drag-checklist': ['sDrag'], 'tap-room': ['sMap'], room: ['sRoom', 'sRoomF'], help: ['sHelp', 'sHelpF'], quiz: ['sQuiz'], end: ['sEnd'] };
/* hero placement per beat: x (shift), y, s (scale about the feet at 180,398), shown */
const HERO = { hook: [-10, 0, .78, 1], signals: [-30, 8, .72, 1], 'pain-info': [-40, 0, .74, 1], exits: [0, 0, .7, 1],
  'drag-checklist': [138, 0, .62, 1], 'tap-room': [0, 0, .5, 0], room: [12, 0, .48, 1], help: [0, 0, .55, 1], quiz: [0, 0, .5, 1], end: [-90, 0, .55, 1] };
const heroAt = id => { const [x, y, s, on] = HERO[id] || HERO.hook; gsap.set('#bldPos', { x, y, scale: s, opacity: on }); };
/* hero-local point of a world point for the current placement (to aim the hands at props) */
const local = (wx, wy, id = curBeat) => { const [x, y, s] = HERO[id]; return [180 + (wx - 180 - x) / s, 398 - (398 + y - wy) / s]; };

/* ============================================================ start state of each beat */
function resetScene(id) {
  curBeat = id;
  /* hidden sets are visibility:hidden too, so none of them can swallow a tap meant for the drop zone */
  SETS.forEach(s => gsap.set('#' + s, { autoAlpha: (SET_OF[id] || []).includes(s) ? 1 : 0, y: 0 }));
  gsap.set('#sBenchS', { autoAlpha: 0 });
  heroAt(id);
  gsap.set('#bld', { rotation: 0, scaleX: 1, scaleY: 1, x: 0, y: 0 });
  gsap.set(BODY, { fill: C.tomato });
  gsap.set('.pupil', { x: 0, y: 0 });
  face('smile');
  A.reset();
  gsap.set(['#hCard', '#hDb', '#hDbL', '#hSt', '#qStrap'], { opacity: 0, scale: 1, rotation: 0 });
  gsap.set('.cs', { opacity: 0, scale: 1, rotation: 0 });
  gsap.set('#dim', { opacity: 0 });
  gsap.set('#cabBeltLamp', { opacity: 0, scale: 1 }); gsap.set('#cabBeltIco path', { stroke: C.slate }); gsap.set('#cabBeltIco rect', { fill: C.slate });
  gsap.set('.pathL', { opacity: .35 });
  gsap.set('.gag', { opacity: 0, x: 0, y: 0, scale: 1, rotation: 0 });
  gsap.set(['#gHeavyB', '#gHeavySm'], { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 });
  gsap.set('#gHeavyB', { opacity: 1 }); gsap.set('#gHeavySm', { opacity: 0 });
  gsap.set('#gClTop', { rotation: -24 });
  gsap.set('#poof circle, #spark path', { opacity: 0 });
  PR.p = 0; PR.eff = .45; PR.on = 0;
  /* hook */
  gsap.set('#palPos', { x: 0, y: 0, rotation: 0 }); gsap.set('#palEyes', { y: 3 }); gsap.set('#palPh', { x: 0, y: 0, rotation: 0 });
  gsap.set(['#palSw', '#palBang'], { opacity: 0 }); gsap.set('#palM', { attr: { d: 'M-4 -43.5q4 2.5 8 0' } });
  /* signals */
  gsap.set('#dash', { y: 0 }); gsap.set('#dashG', { fill: '#5e8f7f' }); gsap.set('#dashR', { fill: '#8f5d55' });
  gsap.set(['#dashGGlow', '#dashRGlow'], { opacity: 0, scale: 1, transformOrigin: '50% 50%' });
  gsap.set('#dashNeedle', { rotation: 0, svgOrigin: '180 60' });
  gsap.set(['#wv1', '#wv2', '#wv3', '#effTag'], { opacity: 0, scale: 1, x: 0, rotation: 0 });
  gsap.set('#wv2G', { rotation: 0 }); gsap.set('#wv3S', { rotation: 0 });
  gsap.set('.br', { opacity: 0, scale: 1, transformOrigin: '50% 50%' });
  /* pain */
  gsap.set('#medalPos', { rotation: 0 }); gsap.set('#stgSpot', { opacity: .8 });
  gsap.set(['#mirAL', '#mirAR'], { rotation: 0, opacity: 1 }); gsap.set('#mirX', { opacity: 0 }); gsap.set(['#mirMf', '#mirBr'], { opacity: 0 }); gsap.set('#mirMs', { opacity: 1 });
  gsap.set('#endBBtn', { scaleY: 1 });
  /* exits */
  gsap.set(['#ex1F', '#ex2F'], { scaleX: 1 }); gsap.set('.exT', { opacity: 1 }); gsap.set('.ssT', { opacity: 0 });
  gsap.set(['#ex1Glow', '#ex2Glow'], { opacity: 0 });
  gsap.set('#rk .rkSafety rect', { fill: C.sun });
  gsap.set('#staffPos', { x: 0, y: 0, opacity: 1 }); gsap.set(['#staffAL', '#staffAR'], { rotation: 0 });
  BAR.held = 0; BAR.y = 224; BAR.on = 0; gsap.set('#bar', { y: 0, opacity: 1 });
  gsap.set(['#lmPos'], { opacity: 1 });
  /* drag */
  gsap.set(['#lPlate', '#lBag', '#lBottle'], { x: 0, y: 0, rotation: 0, opacity: 1 });
  gsap.set(['#dspPos', '#dWeight', '#dArc', '#dExit', '#oRackPos', '#oDb'], { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 });
  $$('#dRows .row').forEach(r => { gsap.set(r, { scale: 1, transformOrigin: '0% 50%' }); gsap.set(r.querySelector('.box'), { fill: '#fff' }); gsap.set(r.querySelector('.tick'), { strokeDashoffset: 1 }); });
  gsap.set('#ring', { stroke: C.sky, strokeDashoffset: 0, fillOpacity: 0 });
  /* map */
  gsap.set(['#mT1Pos', '#mT2Pos', '#mT3Pos', '#mT4Pos', '#mT5Pos', '#mT6Pos', '#mCamPos'], { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1 });
  gsap.set('#mDb', { x: 0, y: 0, opacity: 1 }); gsap.set('#zBred', { opacity: 0 }); gsap.set('#mAsk', { opacity: 1 });
  gsap.set(['#zAbg', '#zCbg'], { fill: C.sand });
  /* room */
  [[0, 236, 384], [1, 262, 384], [2, 210, 384]].forEach(([i, x, y]) => gsap.set('#rp' + i, { x, y, rotation: 0, opacity: 1 }));
  [[0, 150, 392], [1, 232, 392], [2, 262, 392]].forEach(([i, x, y]) => gsap.set('#rd' + i, { x, y, rotation: 0, opacity: 1 }));
  gsap.set('#rFall', { x: 38, y: 280, rotation: 0 });
  gsap.set('#rPud', { opacity: 1, scale: 1, transformOrigin: '50% 50%' }); gsap.set('#rSponge', { opacity: 0, x: 0 });
  gsap.set(['#rLiftPos', '#rKnowPos', '#rFall', '#rBub', '#rSpace'], { opacity: 0, x: 0, y: 0, rotation: 0, scale: 1 });
  gsap.set(['#rbDots', '#rbWatch', '#rbTips', '#rbWed'], { opacity: 0 }); gsap.set('#rBubBg', { fill: '#fff' });
  gsap.set('#rBub', { transformOrigin: '50% 100%' });
  gsap.set('#rSal', { opacity: 0, scale: 1, rotation: 0 });
  /* help */
  gsap.set('#hPhGlow', { opacity: 0, scale: 1, transformOrigin: '50% 50%' }); gsap.set('#hPhBtn', { scale: 1 });
  gsap.set('#hCalPos', { opacity: 0, y: 0 }); gsap.set('#hCal .cp', { opacity: 0, scale: 1, transformOrigin: '50% 50%' });
  gsap.set('#hPath', { opacity: 0, strokeDashoffset: 0 }); gsap.set('#hDoorLeaf', { scaleX: 1 }); gsap.set('#hDoorSpill', { opacity: 0 });
  gsap.set('#hEdu', { opacity: 0, scale: 1 });
  /* quiz / end */
  gsap.set('#qPlane', { opacity: 0, x: 0, y: 0, rotation: 0 }); gsap.set('#ePlane', { x: 0, y: 0, rotation: 0 });
  gsap.set('#ePlBody', { rotation: 0, y: 0 });
}

/* ============================================================ small motion helpers */
const lamp = (t, at, k, on, d = .12) => {
  t.to('#dash' + k, { fill: on ? (k === 'G' ? C.mint : C.tomato) : (k === 'G' ? '#5e8f7f' : '#8f5d55'), duration: d }, at);
  t.to('#dash' + k + 'Glow', { opacity: on ? .55 : 0, duration: d }, at);
};
const flashLamp = (t, at, k, n = 2) => {
  for (let i = 0; i < n; i++) { lamp(t, at + i * .3, k, true, .06); lamp(t, at + i * .3 + .16, k, false, .08); }
  lamp(t, at + n * .3, k, true, .08);
};
const slap = (t, sel, at, o = {}) => {      /* a sticker slapped on: lands ON `at` */
  if (RM) { t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, at - .2); return; }
  t.fromTo(sel, { opacity: 0, scale: o.from ?? 1.7, rotation: o.rot ?? -16 }, { opacity: 1, scale: 1, rotation: 0, duration: .18, ease: 'power3.in', immediateRender: false }, at - .18);
  t.to(sel, { scale: 1.07, duration: .07, yoyo: true, repeat: 1 }, at);
};
const hop = (t, sel, at, h = 14, d = .14) => { if (!RM) t.to(sel, { y: '-=' + h, duration: d, ease: 'power2.out', yoyo: true, repeat: 1 }, at); };
const heroMove = (t, at, x, s, d = .6) => t.to('#bldPos', { x, scale: s ?? undefined, duration: RM ? .3 : d, ease: RM ? 'power1.inOut' : 'back.out(1.4)' }, at);
const tagIn = (t, sel, at) => popIn(t, sel, at, { from: .3, rot: -8 });
const toyFace = (t, at, id, m) => t.call(() => ['Ms', 'Mo', 'Mf'].forEach(k => { const e = $('#' + id + k); if (e) e.style.opacity = k === m ? 1 : 0; }), null, at);

/* ============================================================ beats (scene seconds ≈ the words' beat time) */
const BEATS = {
/* 0 — Hook: "WELCOME aboard. Unlike on a flight, please actually WATCH this safety briefing. / Control the LOAD,
   check the EQUIPMENT, pay attention to PAIN, and leave the space READY." */
hook: t => {
  /* bing-bong: the seatbelt sign lights on "Welcome" */
  sfx.hook(t, .05);
  t.to('#cabBeltLamp', { opacity: .9, duration: .12 }, .12);
  t.to('#cabBeltIco path', { stroke: C.sun, duration: .1 }, .12); t.to('#cabBeltIco rect', { fill: C.sun, duration: .1 }, .12);
  if (!RM) t.fromTo('#cabBeltLamp', { scale: .6, transformOrigin: '50% 50%' }, { scale: 1.15, duration: .3, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, .12);
  look(t, .2, 0, -6);
  /* the safety demo: exits here … and here … and here */
  A.to(t, .45, 'L', 50, 268, .3, 'back.out(2)'); look(t, .45, -6, 0); sfx.pop(t, .5, .35);
  A.to(t, .95, 'R', 312, 268, .3, 'back.out(2)'); look(t, .95, 6, 0); sfx.pop(t, 1.0, .4);
  A.to(t, 1.45, 'L', 70, 210, .25); A.to(t, 1.45, 'R', 290, 210, .25); look(t, 1.45, 0, -6); sfx.pop(t, 1.5, .45);
  if (!RM) t.to('#bld', { scaleY: 1.04, scaleX: .97, duration: .16, yoyo: true, repeat: 1 }, 1.5);
  A.to(t, 1.95, 'L', 95, 327, .35); A.to(t, 1.95, 'R', 272, 304, .35);
  /* the passenger scrolls … */
  if (!RM) t.to('#palPh', { y: -2, duration: .2, yoyo: true, repeat: 7, ease: 'sine.inOut' }, .3);
  look(t, 2.3, -7, 3);
  t.call(face, ['frown'], 2.6);
  /* "please actually WATCH" — the passenger looks up from its phone, guiltily */
  t.to('#palEyes', { y: -2, duration: .1 }, 3.0);
  if (!RM) {
    t.to('#palPh', { y: 12, x: -4, rotation: -30, duration: .16, ease: 'power2.in' }, 2.97);
    t.to('#palPos', { y: -10, duration: .1, yoyo: true, repeat: 1, ease: 'power2.out' }, 2.99);
  }
  t.set('#palM', { attr: { d: 'M-4 -42h8' } }, 3.09);
  t.set(['#palSw', '#palBang'], { opacity: 1 }, 3.09);
  cueAt(t, 'char.wobble', 3.09, .5);
  t.call(face, ['o'], 3.12);
  t.to('#palBang', { opacity: 0, duration: .3 }, 3.9);
  t.call(face, ['smile'], 3.55);
  /* the safety card comes up in the right hand */
  t.set('#hCard', { opacity: 1 }, 3.7);
  if (!RM) t.fromTo('#hCard', { scale: .2 }, { scale: 1, duration: .45, ease: 'back.out(2)', immediateRender: false }, 3.7);
  A.to(t, 3.7, 'R', 300, 246, .4, 'back.out(1.6)');
  sfx.pop(t, 3.75, .6);
  look(t, 3.9, 6, -5);
  /* four stickers slap on, one per item */
  [[5.36, .5], [6.24, .65], [7.79, .8], [9.01, .95]].forEach(([w, k], i) => {
    slap(t, '#cs' + i, w);
    cueAt(t, 'obj.pop', w, k);
    if (!RM) t.to('#hCard', { rotation: i % 2 ? 2 : -2, duration: .08, yoyo: true, repeat: 1 }, w);
  });
  look(t, 6.6, 6, -2);
  t.call(face, ['o'], 7.79); t.call(face, ['smile'], 8.1);
  sparkle(t, 9.25, 290, 170);
  M.heroHop(t, 9.4, 12);
  sfx.hop(t, 9.62, .6);
  t.set({}, {}, 10.05);
},
/* 1 — Signals: "WARNING lights first. EFFORT is not the same as pain. / Tired, SHAKY or warm muscles, and breathing that
   SETTLES when you stop? Common training EFFORT. / SHARP, sudden or rapidly worsening pain? A joint that CATCHES?
   Feeling FAINT or unwell? STOP and reassess." */
signals: t => {
  if (RM) t.fromTo('#dash', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, .1);
  else t.fromTo('#dash', { y: -130 }, { y: 0, duration: .55, ease: 'bounce.out', immediateRender: false }, .05);
  sfx.land(t, .42, .5);
  lamp(t, .62, 'G', true, .05); lamp(t, .74, 'G', false, .08); lamp(t, .78, 'R', true, .05); lamp(t, .9, 'R', false, .08);
  sfx.tick(t, .62, .5); sfx.tick(t, .78, .5);
  t.set('#hDb', { opacity: 1 }, 0);
  A.to(t, 0, 'R', 268, 318, .01);
  look(t, .3, 0, -6);
  /* the set: four presses, getting harder (strain = press height x effort) */
  const rep = (at, d, eff) => {
    t.to(PR, { eff, duration: .3 }, at);
    t.to(PR, { p: 1, duration: d * .5, ease: 'power2.inOut' }, at);
    t.to(PR, { p: 0, duration: d * .45, ease: 'power2.inOut' }, at + d * .5);
    cueAt(t, 'obj.strain', at, eff);
    cueAt(t, 'obj.release', at + d * .95, eff);
  };
  t.set(PR, { on: 1 }, .9);
  rep(1.0, 1.1, .5); rep(2.25, 1.15, .62); rep(3.55, 1.3, .9); rep(5.0, 1.25, 1);
  /* "EFFORT" — the green light, the needle in the green */
  lamp(t, 1.41, 'G', true); tagIn(t, '#effTag', 1.41); sfx.tick(t, 1.41, .6);
  t.to('#dashNeedle', { rotation: -40, duration: .4, ease: 'back.out(2)' }, 1.41);
  t.call(face, ['strain'], 2.3);
  /* "SHAKY or warm" — the wobble, the colour warms, breath clouds puff */
  if (!RM) {
    t.to('#bld', { rotation: 2.5, duration: .07, yoyo: true, repeat: 15, ease: 'sine.inOut' }, 4.08);
    t.to('#bld', { rotation: 0, duration: .1 }, 5.2);
  }
  t.to(BODY, { fill: '#ff8a3d', duration: .5 }, 4.3);
  $$('.br').forEach((b, i) => { popIn(t, b, 4.5 + i * .25, { from: .3 }); if (!RM) t.to(b, { scale: 1.35, duration: .35, yoyo: true, repeat: 1 }, 5.3 + i * .15); });
  sfx.pop(t, 4.5, .3); sfx.pop(t, 4.75, .3);
  t.to('#dashNeedle', { rotation: -10, duration: .5 }, 4.3);
  /* "SETTLES" — racked, the clouds shrink, colour back */
  t.call(face, ['o'], 6.2);
  t.to('.br', { scale: .3, opacity: 0, duration: .5, stagger: .12 }, 6.31);
  t.to(BODY, { fill: C.tomato, duration: .8 }, 6.4);
  t.call(face, ['smile'], 6.6);
  t.to('#dashNeedle', { rotation: -40, duration: .5 }, 6.6);
  look(t, 6.7, -5, -6);
  /* "Common training EFFORT." — the green light pulses: this is normal */
  if (!RM) t.fromTo('#dashGGlow', { scale: 1 }, { scale: 1.35, duration: .25, yoyo: true, repeat: 3, immediateRender: false }, 8.3);
  cueAt(t, 'success', 8.3, .5);
  popOut(t, '#effTag', 8.95);
  lamp(t, 8.95, 'G', false, .3);
  /* the red side: a fresh press … "SHARP" */
  rep(8.45, 1.15, .7);
  t.set({}, {}, 9.4);
  t.call(face, ['o'], 9.08);
  flashLamp(t, 9.08, 'R', 1);
  cueAt(t, 'char.no', 9.08);
  slap(t, '#wv1', 9.08);
  if (!RM) t.to('#wv1Z', { opacity: .2, duration: .06, yoyo: true, repeat: 7 }, 9.1);
  t.to('#dashNeedle', { rotation: 42, duration: .3, ease: 'back.out(3)' }, 9.08);
  t.set('#hSt', { opacity: 1 }, 9.1);
  look(t, 9.2, 6, -2);
  sfx.land(t, 9.62, .55);
  t.call(face, ['frown'], 9.7);
  if (!RM) t.to('#wv1', { x: 3, duration: .05, yoyo: true, repeat: 5 }, 10.45);
  /* "A joint that CATCHES?" */
  lamp(t, 11.6, 'R', false, .1);
  slap(t, '#wv2', 12.05); flashLamp(t, 12.05, 'R', 1); cueAt(t, 'char.no', 12.05, .85);
  if (!RM) { t.to('#wv2G', { rotation: 50, duration: .25, ease: 'power2.in' }, 12.08); t.to('#wv2G', { rotation: 44, duration: .06, yoyo: true, repeat: 5 }, 12.33); }
  /* "Feeling FAINT" — dizzy stars */
  lamp(t, 12.75, 'R', false, .1);
  slap(t, '#wv3', 13.13); flashLamp(t, 13.13, 'R', 1); cueAt(t, 'char.no', 13.13, .85);
  if (!RM) t.to('#wv3S', { rotation: 360, duration: 1.2, ease: 'none' }, 13.13);
  /* "STOP and reassess" — red light stays on, Muscle's stop hand */
  lamp(t, 14.22, 'R', true, .1);
  if (!RM) t.fromTo('#dashRGlow', { scale: 1 }, { scale: 1.4, duration: .22, yoyo: true, repeat: 3, immediateRender: false }, 14.22);
  cueAt(t, 'meter.max', 14.22, .6);
  A.to(t, 14.1, 'L', 60, 222, .22, 'back.out(2)');
  t.call(face, ['o'], 14.22);
  look(t, 14.7, 7, -3);
  t.call(face, ['smile'], 15.0);
  t.set({}, {}, 15.8);
},
/* 2 — Pain is INFORMATION… / Don't force one more just to prove TOUGHNESS. The gym mirror is not CLAPPING. */
'pain-info': t => {
  t.set('#hSt', { opacity: 1 }, 0);
  look(t, .1, 0, -4);
  if (!RM) t.fromTo('#stgSpot', { opacity: .3 }, { opacity: .8, duration: .4, immediateRender: false }, .05);
  if (!RM) t.to('#medalPos', { rotation: -6, duration: .9, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .1);
  /* "INFORMATION" — an "i" bubble pops out of the sore shoulder */
  popIn(t, '#iBub', .58, { from: .2 });
  sfx.pop(t, .58, .6);
  look(t, .7, 6, -6);
  t.call(face, ['o'], .7); t.call(face, ['smile'], 1.2);
  sparkle(t, 1.6, 96, 138);
  look(t, 1.65, -6, -5);
  popOut(t, '#iBub', 2.6);
  /* the medal lures him … he shakes his head … pushes it away on "TOUGHNESS" */
  if (!RM) t.to('#medalPos', { rotation: -16, duration: .5, ease: 'sine.inOut' }, 3.0);
  t.call(face, ['frown'], 3.5);
  if (!RM) t.to('#bld', { rotation: 3, duration: .1, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 3.55);
  sfx.no(t, 3.6, .5);
  A.to(t, 4.25, 'L', 84, 214, .3, 'power3.in');
  if (RM) t.to('#medalPos', { rotation: 70, duration: .3 }, 4.56);
  else t.to('#medalPos', { rotation: 86, duration: .5, ease: 'power2.out' }, 4.56);
  sfx.whoosh(t, 4.58);
  cueAt(t, 'obj.hit', 5.02, .8);
  A.to(t, 4.8, 'L', 95, 327, .35);
  t.call(face, ['smile'], 4.9);
  /* "The gym MIRROR is not CLAPPING" — one slow clap … arms crossed */
  look(t, 5.5, 7, -2);
  if (!RM) {
    t.to('#mirAL', { rotation: -38, duration: .3, ease: 'power2.inOut' }, 5.6);
    t.to('#mirAR', { rotation: 38, duration: .3, ease: 'power2.inOut' }, 5.6);
    t.to(['#mirAL', '#mirAR'], { rotation: 0, duration: .3 }, 6.05);
  }
  t.fromTo('#clap', { opacity: 1, scale: .6 }, { scale: 1.2, opacity: 0, duration: .4, immediateRender: false }, 5.9);
  cueAt(t, 'obj.tick', 5.9, .4);
  t.set(['#mirAL', '#mirAR', '#mirMs'], { opacity: 0 }, 6.51);
  t.set(['#mirX', '#mirMf', '#mirBr'], { opacity: 1 }, 6.51);
  if (!RM) t.fromTo('#mirPos', { y: -6 }, { y: 0, duration: .3, ease: 'bounce.out', immediateRender: false }, 6.51);
  cueAt(t, 'obj.pop', 6.51, .5);
  t.call(face, ['o'], 6.55);
  /* … so he ends the set: the big red END button */
  const [bx, by] = local(236, 346);
  A.to(t, 6.7, 'R', bx, by, .3, 'power2.in');
  if (!RM) t.to('#endBBtn', { scaleY: .55, duration: .08, yoyo: true, repeat: 1 }, 7.0);
  cueAt(t, 'obj.stamp', 7.02, .7);
  t.call(face, ['smile'], 7.15);
  A.to(t, 7.25, 'R', 272, 304, .3);
  t.set({}, {}, 7.75);
},
/* 3 — THE SHOWPIECE. "Now, locate your nearest EXIT. Here, it's called the safety SETUP. / Ask gym STAFF to show you,
   then test it with an EMPTY bar. / The supports should CLEAR your normal movement, and CATCH the bar before it can
   TRAP you. / BENCH pressing? Confirm your CHEST and NECK are protected, or use a different setup." */
exits: t => {
  look(t, .1, 0, -6);
  /* two-finger point: exits here … and here */
  const [lx, ly] = local(40, 300), [rx, ry] = local(320, 300);
  A.to(t, 1.0, 'L', lx, ly, .3, 'back.out(2)'); A.to(t, 1.0, 'R', rx, ry, .3, 'back.out(2)');
  look(t, 1.1, -6, 2);
  ['#ex1Glow', '#ex2Glow'].forEach(s => t.to(s, { opacity: .9, duration: .15 }, 1.32));
  sfx.pop(t, 1.32, .55);
  const pl = $$('.pathL').filter(e => +e.getAttribute('cx') > -20 && +e.getAttribute('cx') < 380);
  const mid = pl.length / 2;
  M.chase(t, pl.slice(0, Math.floor(mid)).reverse(), 1.32, { gap: .045 });
  M.chase(t, pl.slice(Math.floor(mid)), 1.32, { gap: .045 });
  sfx.tick(t, 1.4, .4); sfx.tick(t, 1.7, .4);
  look(t, 1.7, 6, 2);
  A.to(t, 2.2, 'L', 95, 327, .3); A.to(t, 2.2, 'R', 272, 304, .3);
  /* "the safety SETUP" — the EXIT signs flip and become SAFETY SETUP; the pins glow */
  if (RM) { t.set('.exT', { opacity: 0 }, 3.19); t.set('.ssT', { opacity: 1 }, 3.19); }
  else {
    t.to(['#ex1F', '#ex2F'], { scaleX: 0, duration: .14, ease: 'power2.in' }, 2.92);
    t.set('.exT', { opacity: 0 }, 3.06); t.set('.ssT', { opacity: 1 }, 3.06);
    t.to(['#ex1F', '#ex2F'], { scaleX: 1, duration: .13, ease: 'back.out(3)' }, 3.06);
  }
  sfx.flip(t, 2.94);
  t.to('#rk .rkSafety rect', { fill: C.glow, duration: .08, yoyo: true, repeat: 3 }, 3.19);
  cueAt(t, 'sting.reveal', 3.19, .7);
  sparkle(t, 3.19, 180, 300);
  t.call(face, ['o'], 3.2); t.call(face, ['smile'], 3.6);
  /* "gym STAFF" — the staff toy hops in and points at the setup */
  if (RM) t.fromTo('#staffPos', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, 4.2);
  else {
    t.fromTo('#staffPos', { x: 70 }, { x: 0, duration: .5, ease: 'power2.out', immediateRender: false }, 4.03);
    t.to('#staffPos', { y: -16, duration: .12, yoyo: true, repeat: 3, ease: 'power2.out' }, 4.03);
  }
  sfx.hop(t, 4.53, .7);
  if (!RM) t.to('#staffAL', { rotation: 80, svgOrigin: '-17 -34', duration: .2, ease: 'back.out(2)' }, 4.7);
  look(t, 4.6, 7, 0);
  t.to('#rk .rkSafety rect', { fill: C.glow, duration: .1, yoyo: true, repeat: 3 }, 4.9);
  /* "test it with an EMPTY bar" — un-rack the empty bar onto his back */
  const g1 = local(120, 224), g2 = local(240, 224);
  A.to(t, 5.4, 'L', g1[0], g1[1], .3); A.to(t, 5.4, 'R', g2[0], g2[1], .3);
  t.to(BAR, { y: 282, duration: .5, ease: 'power2.inOut' }, 5.75);
  t.set(BAR, { held: 1 }, 6.26);
  t.to(A.L, { y: local(120, 282)[1], duration: .5, ease: 'power2.inOut' }, 5.75); t.to(A.R, { y: local(240, 282)[1], duration: .5, ease: 'power2.inOut' }, 5.75);
  sfx.pop(t, 5.8, .5);
  if (!RM) t.to('#staffAL', { rotation: 0, duration: .2 }, 6.0);
  popIn(t, '#emptyTag', 6.71, { from: .3, rot: -8 });
  sfx.pop(t, 6.71, .6);
  look(t, 6.8, 0, -6);
  popOut(t, '#emptyTag', 7.9);
  /* "should CLEAR your normal movement" — a normal squat: the bar stays above the pins */
  const squat = (at, down, up, sy) => {
    t.to('#bld', { scaleY: sy, scaleX: 1 + (1 - sy) * .35, duration: down, ease: 'power2.inOut' }, at);
    t.to('#bld', { scaleY: 1, scaleX: 1, duration: up, ease: 'power2.inOut' }, at + down);
  };
  t.call(face, ['strain'], 8.0);
  squat(8.1, .73, .75, .84);
  sfx.strain(t, 8.1, .45); sfx.release(t, 9.55, .45);
  t.set(BAR, { on: 1 }, 8.1); t.set(BAR, { on: 0 }, 9.55);
  popIn(t, '#clearMark', 8.83, { from: .4 });
  sfx.tick(t, 8.83, .7);
  popOut(t, '#clearMark', 9.7);
  t.call(face, ['smile'], 9.6);
  /* "and CATCH the bar" — down again, he lets go: the pins catch it (CLUNK + ring + bounce) */
  t.call(face, ['strain'], 9.9);
  t.to('#bld', { scaleY: .84, scaleX: 1.056, duration: .5, ease: 'power2.inOut' }, 9.86);
  sfx.strain(t, 9.86, .5);
  t.set(BAR, { on: 1 }, 9.86); t.set(BAR, { on: 0 }, 10.46);
  t.set(BAR, { held: 0 }, 10.36);
  t.to(BAR, { y: 311.5, duration: .12, ease: 'power2.in' }, 10.36);
  t.to('#bld', { scaleY: .46, scaleX: 1.12, duration: .16, ease: 'power2.in' }, 10.36);
  t.to(A.L, { y: 300, x: 60, duration: .16 }, 10.36); t.to(A.R, { y: 300, x: 300, duration: .16 }, 10.36);
  cueAt(t, 'obj.land', 10.48, 1); cueAt(t, 'obj.hit', 10.5, .8); sfx.release(t, 10.48, .6);
  if (!RM) {
    t.to(BAR, { y: 304, duration: .09, ease: 'power2.out', yoyo: true, repeat: 1 }, 10.48);
    t.to(BAR, { y: 309, duration: .06, ease: 'power2.out', yoyo: true, repeat: 1 }, 10.66);
    poof(t, 10.48, 74, 316, 22); 
  }
  sfx.hop(t, 10.68, .5);
  t.call(face, ['o'], 10.5);
  look(t, 10.6, 0, -7);
  /* "before it can TRAP you" — a clear green gap */
  popIn(t, '#gapMark', 12.02, { from: .4 });
  cueAt(t, 'success', 12.02, .6);
  t.call(face, ['smile'], 12.1);
  /* cut: "BENCH pressing?" — the bench seen from the side */
  sfx.whoosh(t, 12.84, .5);
  t.to(['#sExit', '#sExitF'], { autoAlpha: 0, duration: .2 }, 12.8); t.to('#bldPos', { opacity: 0, duration: .2 }, 12.8);
  t.to('#sBenchS', { autoAlpha: 1, duration: .2 }, 12.86);
  if (!RM) t.fromTo('#sBenchS', { y: 30 }, { y: 0, duration: .4, ease: 'back.out(2)', immediateRender: false }, 12.86);
  sfx.pop(t, 13.02, .5);
  popIn(t, '#bsTagChest', 14.32, { from: .4 }); popIn(t, '#ckChest', 14.32, { from: .3 }); sfx.tick(t, 14.32, .7);
  popIn(t, '#bsTagNeck', 14.74, { from: .4 }); popIn(t, '#ckNeck', 14.74, { from: .3 }); sfx.tick(t, 14.74, .8);
  t.to('#bs .rkSafety rect', { fill: C.glow, duration: .1, yoyo: true, repeat: 3 }, 15.1);
  sparkle(t, 15.9, 180, 290);
  if (!RM) t.to('#lmPos', { y: '-=6', duration: .14, yoyo: true, repeat: 1 }, 16.3);
  t.set({}, {}, 17.5);
},
/* 4 — DRAG: the pre-set checklist (intro; the interaction drives the rest) */
'drag-checklist': t => {
  popIn(t, '#dCard', .15, { from: .5, y: -20 }); sfx.pop(t, .15, .6);
  if (!RM) t.to('#lBottle', { x: 6, rotation: 8, duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .4);
  look(t, .5, -6, 0);
  t.fromTo('#dropZone', { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, .6);
  t.call(ctx.armDrag, null, .8);
},
/* 5 — TAP: which one breaks the room rules? (the map) */
'tap-room': t => {
  popIn(t, '#mapCard', .05, { from: .7 });
  sfx.pop(t, .1, .5);
  [['#lA', .35], ['#lB', .5], ['#lC', .65]].forEach(([s, w]) => { popIn(t, s, w, { from: .2 }); sfx.pop(t, w, .35); });
  if (!RM) {
    t.to('#mT4Pos', { y: -8, duration: .35, yoyo: true, repeat: 9, ease: 'sine.inOut' }, .8);
    t.to(['#mT5Pos', '#mT6Pos'], { x: 6, duration: .4, yoyo: true, repeat: 7, ease: 'sine.inOut', stagger: .2 }, .9);
  }
},
/* 6 — Room rules: "RERACK your weights, WIPE off any sweat, and give lifters their SPACE. / Advice only when ASKED,
   unless there's immediate DANGER. UNASKED form tips? That's the gym version of a WEDDING relative asking your SALARY." */
room: t => {
  look(t, .1, -6, 0);
  /* plates roll home onto the tree (rising), dumbbells hop into the rack */
  A.to(t, .7, 'L', 58, 268, .25, 'back.out(2)');
  [[0, 38, 360], [1, 38, 320], [2, 38, 280]].forEach(([i, x, y], k) => {
    const at = .75 + k * .2;
    t.to('#rp' + i, { x, duration: .45, ease: 'power2.out' }, at);
    if (!RM) t.to('#rp' + i, { rotation: -360, duration: .45, ease: 'power2.out' }, at);
    t.to('#rp' + i, { y, duration: .2, ease: 'power2.out' }, at + .3);
    cueAt(t, 'obj.tick', at + .45, .5 + k * .2);
  });
  [[0, 77, 343], [1, 106, 343], [2, 135, 343]].forEach(([i, x, y], k) => {
    const at = 1.15 + k * .18;
    t.to('#rd' + i, { x, duration: .32, ease: 'none' }, at);
    t.to('#rd' + i, { y: y - 26, duration: .16, ease: 'power2.out' }, at);
    t.to('#rd' + i, { y, duration: .16, ease: 'power2.in' }, at + .16);
    sfx.hop(t, at + .32, .5);
  });
  A.to(t, 1.6, 'L', 95, 327, .3);
  /* "WIPE off any sweat" — the sponge squeaks the puddle away */
  t.set('#rSponge', { opacity: 1 }, 2.0);
  if (!RM) t.fromTo('#rSponge', { x: -24 }, { x: 24, duration: .2, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, 2.11);
  cueAt(t, 'obj.swipe', 2.11, .5); cueAt(t, 'obj.swipe', 2.5, .5);
  t.to('#rPud', { scale: 0, opacity: 0, duration: .7 }, 2.2);
  popOut(t, '#rSponge', 2.95);
  sparkle(t, 2.95, 304, 344);
  look(t, 2.2, 7, 2);
  /* "give lifters their SPACE" — a lifter, the personal-space bubble, Muscle steps back */
  if (RM) t.fromTo('#rLiftPos', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, 3.4);
  else { t.fromTo('#rLiftPos', { opacity: 1, x: 70 }, { x: 0, duration: .4, ease: 'power2.out', immediateRender: false }, 3.35); }
  sfx.hop(t, 3.75, .5);
  if (!RM) t.to('#rLiftDb', { y: -10, duration: .35, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 3.9);
  popIn(t, '#rSpace', 4.42, { from: .4 }); sfx.pop(t, 4.42, .6);
  heroMove(t, 4.5, -8, .48, .5);
  t.call(face, ['o'], 4.45); t.call(face, ['smile'], 4.9);
  /* "Advice only when ASKED" — the know-it-all waddles in … and holds it in */
  if (RM) t.fromTo('#rKnowPos', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, 6.1);
  else {
    t.fromTo('#rKnowPos', { opacity: 1, x: -230 }, { x: 0, duration: 1.0, ease: 'power1.out', immediateRender: false }, 5.44);
    t.to('#rKnowPos', { rotation: 7, duration: .13, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 5.44);
  }
  sfx.hop(t, 6.44, .5);
  popIn(t, '#rBub', 6.44, { from: .3 }); t.set('#rbDots', { opacity: 1 }, 6.44); sfx.pop(t, 6.44, .5);
  look(t, 6.5, 7, -4);
  /* "unless there's immediate DANGER" — a plate slips; the know-it-all rightly shouts */
  t.set('#rFall', { opacity: 1 }, 7.2);
  if (!RM) {
    t.to('#rFall', { y: 384, duration: .35, ease: 'power2.in' }, 7.3);
    t.to('#rFall', { x: 250, rotation: 540, duration: .9, ease: 'power1.out' }, 7.65);
  }
  t.set('#rbDots', { opacity: 0 }, 7.69); t.set('#rbWatch', { opacity: 1 }, 7.69); t.set('#rBubBg', { fill: '#ffe1d9' }, 7.69);
  if (!RM) t.fromTo('#rBub', { scale: 1.12 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, 7.69);
  cueAt(t, 'char.no', 7.69, .6); sfx.land(t, 7.65, .5);
  if (!RM) t.to('#rLiftPos', { x: 24, duration: .25, ease: 'power2.out' }, 7.8);
  sfx.hop(t, 8.0, .5);
  /* "UNASKED form tips?" — the bubble stuffs itself with tips, leaning into the lifter's space */
  t.set('#rbWatch', { opacity: 0 }, 8.39); t.set('#rbTips', { opacity: 1 }, 8.39); t.set('#rBubBg', { fill: '#fff' }, 8.39);
  t.set('#rFall', { opacity: 0 }, 8.39);
  if (!RM) {
    t.fromTo('#rBub', { scale: .9 }, { scale: 1.06, duration: .35, ease: 'back.out(3)', immediateRender: false }, 8.39);
    t.to('#rKnowPos', { x: 22, rotation: 10, duration: .3 }, 8.45);
    t.to('#rBub', { rotation: 1.5, duration: .12, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 8.9);
  }
  sfx.pop(t, 8.39, .6);
  toyFace(t, 8.6, 'rLift', 'Mf');
  look(t, 9.0, 7, -6); t.call(face, ['frown'], 9.2);
  /* "a WEDDING relative" — the bubble becomes a wedding; "SALARY?" */
  t.set('#rbTips', { opacity: 0 }, 11.34); t.set('#rbWed', { opacity: 1 }, 11.34); t.set('#rBubBg', { fill: '#fff4d6' }, 11.34);
  if (!RM) t.fromTo('#rBub', { scale: .85, rotation: 0 }, { scale: 1, duration: .4, ease: 'back.out(3)', immediateRender: false }, 11.34);
  if (!RM) t.fromTo('#rRelPos', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'back.out(2)', immediateRender: false }, 11.4);
  sfx.pop(t, 11.34, .6);
  if (!RM) t.to('#rRelPos', { rotation: 6, duration: .2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 11.9);
  t.call(face, ['o'], 11.4);
  slap(t, '#rSal', 13.06, { from: 1.8, rot: 14 });
  cueAt(t, 'fanfare', 13.06, .55);
  if (!RM) t.to('#rSal', { rotation: -4, duration: .1, yoyo: true, repeat: 3 }, 13.2);
  t.call(face, ['frown'], 13.1);
  look(t, 13.2, 5, -7);
  t.set({}, {}, 14.1);
},
/* 7 — When to get help (calm; no joke): "Seek URGENT help… / Pain that's PERSISTENT, worsening, keeps RETURNING …
   deserves a professional ASSESSMENT. / This is general EDUCATION, not medical advice." */
help: t => {
  t.to('#dim', { opacity: .16, duration: .6 }, 0);
  look(t, .2, -6, 0);
  /* "URGENT" — the help phone's red-cross button lights */
  t.to('#hPhGlow', { opacity: .9, duration: .2 }, .44);
  if (!RM) t.to('#hPhBtn', { scale: .82, duration: .1, yoyo: true, repeat: 1 }, .44);
  cueAt(t, 'obj.tick', .44, .5);
  if (!RM) t.to('#hPhGlow', { scale: 1.25, duration: .45, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .7);
  A.to(t, .6, 'L', ...local(80, 300, 'help'), .4);
  A.to(t, 2.4, 'L', 95, 327, .4);
  t.to('#hPhGlow', { opacity: .35, duration: .5 }, 3.0);
  /* the calendar: the same pain sticker coming back day after day */
  popIn(t, '#hCalPos', 3.5, { from: .6, y: -10 }); sfx.pop(t, 3.5, .45);
  look(t, 3.6, -3, -7);
  const cps = $$('#hCal .cp');
  [4.04, 4.7, 5.49, 6.03].forEach((w, i) => { popIn(t, cps[i], w, { from: .2 + i * .1 }); cueAt(t, 'obj.tick', w, .35 + i * .05); });
  /* the dotted path to the clinic door, Muscle follows it, the door opens on "ASSESSMENT" */
  t.set('#hPath', { opacity: 1 }, 6.4);
  t.fromTo('#hPath', { strokeDasharray: '2 9', strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: .9, ease: 'none', immediateRender: false }, 6.4);
  look(t, 6.6, 7, 0);
  heroMove(t, 7.0, 45, .55, 1.2);
  if (!RM) t.to('#bld', { rotation: 3, duration: .2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 7.0);
  sfx.hop(t, 7.6, .35);
  if (RM) t.to('#hDoorLeaf', { scaleX: .25, duration: .3 }, 8.6);
  else t.to('#hDoorLeaf', { scaleX: -.3, duration: .45, ease: 'power2.out' }, 8.45);
  t.to('#hDoorSpill', { opacity: .8, duration: .4 }, 8.6);
  cueAt(t, 'success', 8.6, .4);
  /* "general EDUCATION, not medical advice" */
  popIn(t, '#hEdu', 10.42, { from: .6, d: .5, ease: 'back.out(1.6)' });
  sfx.pop(t, 10.42, .45);
  look(t, 10.5, -4, -7);
  M.heroSquish(t, 11.75, { sy: .97, sx: 1.02, d: .2 });
  t.set({}, {}, 12.85);
},
/* 8 — Quiz intro: "Two questions before landing. SEATBELTS on." */
quiz: t => {
  if (!RM) t.to('#ckLines .rl', { y: 14, duration: .35, repeat: -1, ease: 'none' }, 0);
  if (!RM) t.to('#ckClouds', { x: -30, duration: 4, ease: 'none' }, 0);
  look(t, .2, 0, -6);
  const g = gagT('seatbelt', 1.98);
  t.set('#qStrap', { opacity: 1 }, g - .3);
  if (!RM) t.fromTo('#qStrap', { scaleX: 0, svgOrigin: '112 252' }, { scaleX: 1, duration: .3, ease: 'power2.out', immediateRender: false }, g - .3);
  if (!RM) t.fromTo('#qBuckle', { scale: 1.6 }, { scale: 1, duration: .14, ease: 'power3.in', immediateRender: false }, g - .14);
  cueAt(t, 'obj.tick', g, .9);
  cueAt(t, 'sting.reveal', g + .05, .5);
  t.call(ctx.mark, ['seatbelt'], g);
  t.call(face, ['o'], g); t.call(face, ['smile'], g + .4);
  M.heroSquish(t, g, { sy: .95, sx: 1.04, d: .1 });
},
/* 9 — End: "… Thank you for FLYING safely." */
end: t => {
  t.call(face, ['smile'], 0);
  cueAt(t, 'fanfare', .15, .8);
  if (!RM) t.fromTo('#ePlane', { x: 160 }, { x: 0, duration: 1.4, ease: 'power2.out', immediateRender: false }, .2);
  sfx.whoosh(t, .25, .6);
  M.wave(t, .6, 5, -38);
  A.to(t, .6, 'L', 60, 250, .25, 'back.out(2)');
  if (!RM) t.to(A.L, { x: 70, duration: .18, yoyo: true, repeat: 7, ease: 'sine.inOut' }, .9);
  A.to(t, 2.6, 'L', 95, 327, .3);
  const g = gagT('flying', 6.0);
  popIn(t, '#gThanks', g - .35, { from: .4, rot: -6 });
  if (!RM) { t.to('#ePlBody', { y: -18, rotation: -8, svgOrigin: '0 -20', duration: .2, ease: 'power2.out' }, g - .2); t.to('#ePlBody', { y: 0, rotation: 0, duration: .3, ease: 'bounce.out' }, g); }
  sfx.hop(t, g, .7);
  t.call(ctx.mark, ['flying'], g);
  sparkle(t, g, 250, 330);
  A.to(t, g - .2, 'R', 262, 236, .2, 'back.out(2)');
  t.call(face, ['smile'], g);
}
};

/* drag gags: a new drop cuts the previous drop's gag */
let dragTl = null;
const dragGag = () => { if (dragTl) dragTl.kill(); gsap.set('#gHeavy', { opacity: 0 }); gsap.set(['#gHeavyB'], { opacity: 1, scale: 1, scaleX: 1, scaleY: 1, rotation: 0, x: 0, y: 0 }); gsap.set('#gHeavySm', { opacity: 0 }); return (dragTl = gsap.timeline()); };
const rowTick = (t, k, at) => {
  const r = $$('#dRows .row')[ROW_OF[k]];
  if (!r) return;
  t.to(r.querySelector('.box'), { fill: C.mint, duration: .15 }, at);
  t.to(r.querySelector('.tick'), { strokeDashoffset: 0, duration: .3, ease: 'power2.out' }, at);
  if (!RM) t.fromTo(r, { scale: 1 }, { scale: 1.08, duration: .12, yoyo: true, repeat: 1, immediateRender: false }, at);
  cueAt(t, 'obj.tick', at, .7);
};

/* ============================================================ hooks for the engine */
return {
  moments: {
    hook: { chime: .12, watch: 3.09, load: 5.36, equipment: 6.24, pain: 7.79, ready: 9.01 },
    signals: { effort: 1.41, shaky: 4.08, settles: 6.31, green: 8.3, sharp: 9.08, catches: 12.05, faint: 13.13, stop: 14.22 },
    'pain-info': { info: .58, medal: 4.56, mirror: 6.51 },
    exits: { exit: 1.32, setup: 3.19, staff: 4.53, empty: 6.71, clear: 8.83, catch: 10.48, trap: 12.02, bench: 13.02, chest: 14.32, neck: 14.74 },
    room: { rerack: .9, wipe: 2.11, space: 4.42, asked: 6.44, danger: 7.69, tips: 8.39, wedding: 11.34, salary: 13.06 },
    help: { urgent: .44, persistent: 4.04, returning: 5.49, door: 8.6, edu: 10.42 }
  },
  rests: {},
  idle: {},
  ends: { hook: 9.95, signals: 15.6, 'pain-info': 7.6, exits: 17.3, room: 13.9, help: 12.6 },
  target: 'the bench',
  tagClasses: (n, B) => ({ hook: 't-sun', signals: 't-mint', 'pain-info': 't-tomato', exits: 't-sky', 'drag-checklist': 't-tomato', 'tap-room': 't-tomato', room: 't-mint', help: 't-sky', quiz: 't-sky', end: 't-mint' })[B && B.id] || 't-sun',
  tokenIcon: tok => ({ cls: { area: 'i-food', test: 'i-time', spotter: 'i-sleep', weight: 'i-time', heaviest: 'i-sore' }[tok.id] || '', html: ICO[tok.id] || '' }),
  beats: BEATS,
  reset: (n, B) => { resetScene((B || ctx.lesson.beats[n]).id); cue('ambient.day'); },
  boot: () => resetScene('hook'),
  tick: () => {
    if (curBeat === 'signals') {
      A.R.x = 268 + (292 - 268) * PR.p; A.R.y = 318 + (218 - 318) * PR.p;
      ctx.hold('strain', PR.on ? Math.min(1, PR.p * PR.eff) : 0);
    } else if (curBeat === 'exits') {
      const sy = +gsap.getProperty('#bld', 'scaleY');
      ctx.hold('strain', BAR.on ? Math.max(0, Math.min(1, (1 - sy) / .16)) * .7 : 0);
    } else ctx.hold('strain', 0);
    if (curBeat === 'exits') {
      if (BAR.held) {
        const sy = +gsap.getProperty('#bld', 'scaleY');
        const yl = 396 - (396 - local(0, 282, 'exits')[1]) * sy;
        BAR.y = 398 - (398 - yl) * HERO.exits[2];
      }
      gsap.set('#bar', { y: BAR.y - 224 });
    }
    A.draw();
  },
  ambient() {
    if (RM) return;
    const amb = ctx.amb;
    M.heroIdle(amb);
    amb(gsap.to('#cabClouds', { x: -40, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  },
  tap: {
    pre: react => {
      gsap.set(['#gDome', '#gRule', '#gClap'], { opacity: 0 });
      gsap.set(['#zAbg', '#zCbg'], { fill: C.sand }); gsap.set('#zBred', { opacity: 0 });
      gsap.set(['#mT1Pos', '#mT3Pos', '#mT4Pos', '#mCamPos', '#mT5Pos', '#mT6Pos'], { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 });
      gsap.set('#mDb', { x: 0, y: 0 });
    },
    wrong(k, react) {
      if (k === 'a') {
        /* "That's not breaking the rules. That's manners, the RAREST equipment in any gym." — under glass, MANNERS */
        const g = gagT('manners', 2.99), sMan = wordT('tap-a', 'manners,', 2.19);
        react.to('#zAbg', { fill: '#d6f5e9', duration: .2 }, .1);
        toyFace(react, .2, 'mT2', 'Ms');
        if (!RM) react.to('#mT1Pos', { rotation: -14, duration: .2, yoyo: true, repeat: 1 }, sMan);
        sfx.hop(react, sMan, .4);
        popIn(react, '#gDome', g - .3, { from: .2, y: -40, d: .3, ease: 'power3.in' });
        cueAt(react, 'obj.land', g, .45);
        react.call(ctx.mark, ['manners'], g);
        sparkle(react, g + .05, 58, 140);
        popOut(react, '#gDome', g + 1.5);
      } else {
        /* "Reracking is the RULE, not the crime. Plates and dumbbells go BACK where they belong." */
        const r = wordT('tap-c', 'rule,', .82), b = wordT('tap-c', 'back', 3.15);
        react.to('#zCbg', { fill: '#d6f5e9', duration: .2 }, .1);
        M.slam(react, '#gRule', r);
        cueAt(react, 'obj.stamp', r, .7);
        if (!RM) { react.to('#mDb', { x: 40, y: -60, duration: .18, ease: 'power2.out' }, b - .32); react.to('#mDb', { y: -25, x: 81, duration: .16, ease: 'power2.in' }, b - .14); }
        else react.set('#mDb', { x: 81, y: -25 }, b);
        sfx.hop(react, b, .6);
        sparkle(react, b + .55, 321, 150);
        popOut(react, '#gRule', b + .8);
      }
    },
    right(k, react) {
      /* "That's the one. Filming shouldn't BLOCK shared space. The walkway is not your FILM set." */
      const g = gagT('film', 3.83), bl = wordT('tap-b', 'block', 1.6);
      react.fromTo('#gFlashAll', { opacity: .55 }, { opacity: 0, duration: .35, ease: 'power2.out', immediateRender: false }, .1);
      cueAt(react, 'obj.flip', .1, .6);
      cueAt(react, 'sting.reveal', .2, .5);
      react.to('#zBred', { opacity: 1, duration: .15 }, bl - .1);
      if (!RM) { react.to(['#mT5Pos', '#mT6Pos'], { scaleX: .75, scaleY: 1.12, duration: .12, yoyo: true, repeat: 3 }, bl); }
      cueAt(react, 'char.wobble', bl, .45);
      /* CUT! — the clapper snaps on "film" */
      popIn(react, '#gClap', g - .45, { from: .4, rot: -8 });
      if (!RM) react.to('#gClTop', { rotation: 0, duration: .1, ease: 'power3.in' }, g - .1);
      cueAt(react, 'obj.stamp', g, .75);
      react.call(ctx.mark, ['film'], g);
      /* the tripod and the filming toy clear the walkway; the others walk through */
      if (!RM) {
        react.to(['#mCamPos', '#mT4Pos'], { x: 72, duration: .45, ease: 'power2.inOut', stagger: .08 }, g + .15);
        react.to(['#mCamPos', '#mT4Pos'], { y: -12, duration: .11, yoyo: true, repeat: 3, stagger: .08 }, g + .15);
        react.to(['#mT5Pos', '#mT6Pos'], { x: 92, duration: .6, ease: 'power1.inOut', stagger: .1 }, g + .3);
      }
      react.to('#zBred', { opacity: 0, duration: .3 }, g + .2);
      popOut(react, '#gClap', g + .6);
      sfx.hop(react, g + .45, .5);
    }
  },
  drag: {
    hover(on) { gsap.to('#ring', { stroke: on ? C.mint : C.sky, fillOpacity: on ? .14 : 0, duration: .2 }); face(on ? 'o' : 'smile'); },
    select() { gsap.to('#ring', { stroke: C.mint, duration: .2 }); },
    clear() { gsap.set('#ring', { stroke: C.sky }); },
    arm() { if (!RM) gsap.to('#ring', { strokeDashoffset: -44, duration: 1.2, ease: 'none', repeat: -1 }); },
    reject(tok, k) {
      M.heroNo(); if (!RM) poof(gsap.timeline(), 0, 168, 320, 30);
      if (k !== 'heaviest' || ctx.state.drag.skipping) return;
      /* "…The heaviest dumbbell is not a PERSONALITY." — the show-off dumbbell in shades deflates to a normal one */
      const D = dragGag(), g = gagT('personality', 3.93), h = wordT('drag-heaviest', 'heaviest', 2.35);
      popIn(D, '#gHeavy', h - .2, { from: .3, y: -30 });
      sfx.land(D, h + .2, .5);
      if (!RM) D.to('#gHeavyB', { rotation: 5, duration: .16, yoyo: true, repeat: 5, ease: 'sine.inOut' }, h + .3);
      cueAt(D, 'char.wobble', h + .3, .5);
      if (!RM) D.to('#gHeavyB', { scaleX: .25, scaleY: .25, rotation: 0, duration: .3, ease: 'power2.in' }, g - .3);
      else D.set('#gHeavyB', { opacity: 0 }, g);
      D.set('#gHeavyB', { opacity: 0 }, g);
      D.set('#gHeavySm', { opacity: 1 }, g);
      cueAt(D, 'obj.release', g, .8);
      D.call(ctx.mark, ['personality'], g);
      poof(D, g, 168, 214, 26);
      popOut(D, '#gHeavy', g + .9);
    },
    accept(k, idx) {
      const t = gsap.timeline();
      poof(t, 0, 168, 336, 40);
      cueAt(t, 'drag.drop.ok', 0);
      M.squash(t, '#bld', 0);
      rowTick(t, k, .1);
      if (ctx.state.drag.skipping) {
        if (k === 'area') t.to(['#lPlate', '#lBag', '#lBottle'], { opacity: 0, duration: .25 }, .1);
        if (k === 'test') popIn(t, '#dExit', .1, { from: .4 });
        if (k === 'spotter') popIn(t, '#dspPos', .1, { from: .4 });
        if (k === 'weight') popIn(t, '#dWeight', .1, { from: .4 });
        return;
      }
      const w = (word, fb, n) => wordT('drag-' + k, word, fb, n);
      if (k === 'area') {
        /* "No loose PLATES, BAGS or BOTTLES, and the BENCH and attachments are SECURE." */
        const zip = (sel, at, dx) => { if (RM) t.to(sel, { opacity: 0, duration: .25 }, at); else { t.to(sel, { x: dx, rotation: dx < 0 ? -360 : 360, duration: .45, ease: 'power2.in' }, at); t.set(sel, { opacity: 0 }, at + .46); } sfx.whoosh(t, at, .45); };
        zip('#lPlate', w('plates,', 1.34), -160); zip('#lBag', w('bags', 1.82), -140); zip('#lBottle', w('bottles,', 2.38), 160);
        const b = w('bench', 3.17);
        if (!RM) t.to('#dBench', { x: 2, duration: .05, yoyo: true, repeat: 7 }, b);
        cueAt(t, 'obj.tick', w('secure.', 4.51), .6);
        sparkle(t, w('secure.', 4.51), 170, 340);
      } else if (k === 'test') {
        /* "Safety setup tested with an EMPTY bar. EXITS confirmed." */
        popIn(t, '#dExit', w('Exits', 2.11), { from: .3, y: -20 });
        cueAt(t, 'obj.pop', w('Exits', 2.11), .6);
        sparkle(t, w('confirmed.', 2.46), 200, 70);
      } else if (k === 'spotter') {
        /* "Spotter plan AGREED before the lift, including when they should TOUCH the weight." */
        popIn(t, '#dspPos', .3, { from: .3, y: 10 }); sfx.hop(t, .4, .5);
        if (!RM) t.to('#dspAL', { rotation: 70, svgOrigin: '-17 -34', duration: .2, yoyo: true, repeat: 1 }, w('agreed', .86));
        cueAt(t, 'obj.pop', w('agreed', .86), .5);
        if (!RM) t.to('#dspAR', { rotation: -60, svgOrigin: '17 -34', duration: .25, ease: 'back.out(2)' }, w('touch', 3.13));
        cueAt(t, 'obj.tick', w('touch', 3.13), .5);
      } else if (k === 'weight') {
        /* "A weight you can CONTROL through the PLANNED movement." */
        if (RM) t.fromTo('#dWeight', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, .2);
        else { t.fromTo('#dWeight', { opacity: 1, y: -60 }, { y: 0, duration: .35, ease: 'bounce.out', immediateRender: false }, .2); }
        sfx.hop(t, .5, .5);
        const c = w('control', .82), pl = w('planned', 1.59);
        t.set('#dArc', { opacity: 1 }, c);
        if (!RM) { t.to('#dWeight', { x: -34, y: -14, duration: .3, ease: 'power1.inOut' }, c); t.to('#dWeight', { x: 34, duration: .6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, pl - .2); t.to('#dWeight', { x: 0, y: 0, duration: .3 }, pl + 1.1); }
        cueAt(t, 'obj.tick', pl, .5);
        t.to('#dArc', { opacity: 0, duration: .3 }, pl + 1.2);
      }
    },
    finish() { gsap.to('#dropZone', { opacity: 0, duration: .4, delay: .4 }); },
    /* outro: "Checks done. At the end, RETURN the weight SECURELY before you relax. The set isn't finished while the
       equipment is still MOVING." — he racks it and waits for the dumbbell to stop rocking before he relaxes */
    outro(out) {
      const at = (word, fb) => .05 + wordT('drag-done', word, fb);
      popIn(out, '#oRackPos', .3, { from: .3 }); sfx.pop(out, .3, .5);
      out.set('#hDbL', { opacity: 1 }, .45);
      if (!RM) out.fromTo('#hDbL', { scale: .3 }, { scale: 1, duration: .3, ease: 'back.out(2)', immediateRender: false }, .45);
      A.to(out, .5, 'L', 120, 250, .35);
      A.to(out, .9, 'L', 100, 320, .35);
      const r = at('return', 1.24), s = at('securely', 1.88), mv = at('moving.', 5.61);
      const [cx, cy] = local(252.5, 329, 'drag-checklist');
      A.to(out, r, 'L', cx, cy, s - r, 'power2.inOut');
      out.set('#hDbL', { opacity: 0 }, s); out.set('#oDb', { opacity: 1, rotation: 0 }, s);
      cueAt(out, 'obj.tick', s, .9); cueAt(out, 'obj.land', s + .02, .4);
      out.call(face, ['o'], s + .05);
      A.to(out, s + .1, 'L', 95, 327, .3);
      if (!RM) {
        const n = 10, span = mv - s - .05;
        for (let i = 0; i < n; i++) out.to('#oDb', { rotation: (i % 2 ? -1 : 1) * 10 * (1 - i / n), svgOrigin: '0 8', duration: span / n, ease: 'sine.inOut' }, s + .05 + i * span / n);
        out.to('#oDb', { rotation: 0, duration: .1 }, mv - .02);
      }
      cueAt(out, 'char.wobble', s + .1, .45);
      look(out, s + .2, -6, 4);
      out.call(face, ['smile'], mv);
      M.heroSquish(out, mv + .05, { sy: .94, sx: 1.04, d: .2 });
      sparkle(out, mv + .1, 252, 318);
    }
  },
  quiz: {
    answer(i, j, ok) {
      if (ok) M.heroCheer(); else M.heroNo();
      if (!ok) return;
      /* "Correct. Smooth LANDING." — the little plane touches down on the runway */
      const t = gsap.timeline(), g = gagT('landing', .93);
      gsap.set('#qPlane', { opacity: 0 });
      if (RM) t.fromTo('#qPlane', { opacity: 0, x: 150, y: 150 }, { opacity: 1, duration: .3, immediateRender: false }, g - .3);
      else t.fromTo('#qPlane', { opacity: 1, x: 40, y: 92, rotation: 10 }, { x: 150, y: 152, rotation: 0, duration: .55, ease: 'power1.out', immediateRender: false }, g - .55);
      sfx.hop(t, g, .7);
      t.call(ctx.mark, ['landing'], g);
      poof(t, g, 182, 152, 16);
      if (!RM) t.to('#qPlane', { x: 186, duration: .6, ease: 'power2.out' }, g);
      popOut(t, '#qPlane', g + 1.4);
    }
  }
};
  }
});
})();
