/* LiftLog live reel — TOYBOX scene for lesson "start-how-muscle-grows".
   "Training sends the order; recovery brings the crew; repeating that cycle changes the building."
   Built on the toybox SCENE KIT (../kit/kit.js, catalogue ../KIT.md): the parts (sky, hero, rig, crew, props,
   gag props) and the motion/gag/sound helpers come from the kit; this file is the lesson's COMPOSITION —
   which parts, where, the per-beat choreography timed to narration v3 and the 18 joke gags.
   (Refactored onto the kit with zero behaviour change: same DOM, same tweens, same timings.) */
(() => {
'use strict';
const K = ReelKit.toybox, P = K.parts, C = K.C, I = C.ink;
const SCENE_SVG = K.svg([
  P.defs(), P.sky(), P.ground(), P.gauge(), P.cableRig(),
  P.hero({ inner: P.dropRing() }),
  '<g id="crew"></g>',
  '<!-- stickers & props -->',
  P.sticker({ id: 'badge', x: 114, y: 104, w: 132, h: 32, sw: 3.5, fs: 13.5, tx: 193, ty: 125, text: 'CONTROLLED',
    pre: `<path d="M128 120l5 5 9-10" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>\n` }),
  P.sticker({ id: 'newTag', x: 14, y: 200, w: 92, h: 28, fs: 11.5, ls: .5, ty: 219, text: 'NEW TISSUE',
    extra: `<path d="M108 214h9M112 208.5l6 5.5-6 5.5" fill="none" stroke="${I}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` }),
  P.bubble(),
  P.sticker({ id: 'ttag', x: 252, y: 250, w: 80, h: 26, dy: 3, fill: C.sun, fs: 12.5, ls: .5, ty: 268, text: 'TENSION' }),
  P.zigzag(), P.envelope(),
  P.card({ id: 'board', x: 208, y: 18, w: 136, h: 68, title: 'REPAIR CREW', inner: '<g id="slots"></g>' }),
  P.card({ id: 'cal', x: 208, y: 18, w: 136, h: 68, title: 'SESSIONS', inner: '<g id="calDots"></g>\n<text x="314" y="68" class="st" font-size="18">…</text>' }),
  P.bolt(), P.clipboard(), P.fxLayers()
]);
const ICONS = {"food":"<svg viewBox=\"0 0 40 40\"><path d=\"M11 21c0-6 4-10 9-10s9 4 9 10\" fill=\"#34c99a\" stroke=\"#2a2340\" stroke-width=\"3\"/><path d=\"M6 20h28a14 14 0 0 1-28 0z\" fill=\"#ff6b4a\" stroke=\"#2a2340\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M16 4c-2 2 2 3 0 5M24 3c-2 2 2 3 0 5\" stroke=\"#2a2340\" stroke-width=\"2.5\" fill=\"none\" stroke-linecap=\"round\"/></svg>","sleep":"<svg viewBox=\"0 0 40 40\"><path d=\"M24 6a14 14 0 1 0 11 22A12 12 0 0 1 24 6z\" fill=\"#ffc83d\" stroke=\"#2a2340\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M27 8h6l-6 7h6\" fill=\"none\" stroke=\"#2a2340\" stroke-width=\"2.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></svg>","time":"<svg viewBox=\"0 0 40 40\"><path d=\"M13 6c0 9 7 10 7 14s-7 5-7 14h14c0-9-7-10-7-14s7-5 7-14z\" fill=\"#fff\" stroke=\"#2a2340\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M15.5 31.5c1-4 3.5-5 4.5-6 1 1 3.5 2 4.5 6z\" fill=\"#ffc83d\"/><path d=\"M16.5 11h7c-1 3-3.5 4-3.5 5-.1-1-2.5-2-3.5-5z\" fill=\"#ffc83d\"/><path d=\"M10 6h20M10 34h20\" stroke=\"#2a2340\" stroke-width=\"3.5\" stroke-linecap=\"round\"/></svg>","soreness":"<svg viewBox=\"0 0 40 40\"><g transform=\"rotate(-30 20 20)\"><rect x=\"2\" y=\"12\" width=\"36\" height=\"16\" rx=\"8\" fill=\"#ffd2ad\" stroke=\"#2a2340\" stroke-width=\"3\"/><rect x=\"13\" y=\"12\" width=\"14\" height=\"16\" fill=\"#ffe9d6\" stroke=\"#2a2340\" stroke-width=\"2.5\"/><circle cx=\"7\" cy=\"20\" r=\"1.4\" fill=\"#2a2340\"/><circle cx=\"33\" cy=\"20\" r=\"1.4\" fill=\"#2a2340\"/></g><path d=\"M15 17.5l3.5 2M25 17.5l-3.5 2\" stroke=\"#2a2340\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M16.5 25q3.5-3 7 0\" fill=\"none\" stroke=\"#2a2340\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>"};
ReelEngine.registerScene('toybox', 'start-how-muscle-grows', {
  stageHTML: '<div id="tint" aria-hidden="true"></div>',
  html: () => SCENE_SVG,
  create(ctx) {
const { gsap, RM, $, $$, cue, cap } = ctx;
const M = K.use(ctx);
const svg = $('#scene');
const { cueAt, popIn, popOut, sparkle, poof, slam, flash, orig, face, look, envPop, setNight, toNight, zzzLoop, gauge, gagT, wordT } = M;
const bubble = M.bubble, bldNo = M.heroNo, bldYay = M.heroCheer;

/* ============================================================ the lesson's parts */
/* the repair crew: two on the ground, one rides the hat (rises with the new floor) */
const W = [
  { id: 'w1', x: 76, y: 392, path: [[-50, 0], [-4, 0], [38, 0], [76, 392]] },
  { id: 'w2', x: 286, y: 392, path: [[420, 0], [372, 0], [328, 0], [286, 392]] },
  { id: 'w3', x: 180, y: 166, path: [[420, 0], [346, 0], [272, 0], [180, 166]] }
];
$('#crew').innerHTML = P.worker('w1', C.mint, C.sun) + P.worker('w2', C.sky, C.sun, true);
$('#w3slot').innerHTML = P.worker('w3', C.sun, C.tomato);
const CREW = M.crew(W, { groundY: id => (id === 'w3' ? 392 - (gsap.getProperty('#hat', 'y') || 0) : 392) });
const { hopIn, hopOut, hammerOnce, hammerLoop, cheerLoop } = CREW;
$('#slots').innerHTML = P.slots([242, 276, 310], 63);
$('#calDots').innerHTML = P.dots([248, 274, 300], 63);
$('#rows').innerHTML = P.checkRows(['Weight', 'Clean reps', 'Recover', 'Small upgrade']);
$('#poof').innerHTML = P.poofs(7);
$('#spark').innerHTML = P.sparks(4);

/* ============================================================ joke gags (narration v3): one prop per joke, all
   hidden until their beat; pointer-events off so none of them can swallow a tap meant for the drop zone */
const G = (id, inner, o) => P.gag(id, inner, o), PE = { attrs: ' pointer-events="none"' };
$('#bld').insertAdjacentHTML('afterbegin', G('gCape', P.cape(), PE));                 /* behind the body: the heroic cape */
$('#bld').insertAdjacentHTML('beforeend', G('gSelfie', P.selfiePhone(), PE));        /* in the hand: the selfie phone */
const stamp = (id, o) => G(id, P.stampPlate(o));
svg.insertAdjacentHTML('beforeend', `<g id="gags" pointer-events="none">
${P.flashStar()}
${P.flashAll()}
${G('gScoot', P.scooter())}
${G('gUrg', P.textAlert())}
${G('gIpl', P.scoreboard())}
${G('gChat1', P.chat({ x: 54, y: 232, w: 50 }))}
${G('gChat2', P.chat({ x: 58, y: 266, w: 46, fill: C.sun, text: 'SIX!' }))}
${G('gChat3', P.chat({ x: 54, y: 198, w: 52, fill: C.mint, text: 'haha' }))}
${G('gUncle', `<g transform="translate(52 392) scale(1.12)">${P.dancer()}</g>`)}
${G('gNotes', P.notes(), { cls: 'st', attrs: ` fill="${I}"` })}
${G('gCam', `<g transform="translate(58 392)">${P.camera()}</g>`)}
<g transform="translate(304 146) scale(1.25) translate(-304 -146)">${G('gBill', P.bill())}
${G('gCoin', P.coin())}
${stamp('gPaid', { cx: 301, cy: 146.5, ty: 151.5, rcx: 300, rcy: 147, w: 52, h: 23, rx: 4, rot: -12, fo: .9, sw: 3, color: C.grass, text: 'PAID', fs: 13.5, ls: 1 })}</g>
${G('gNight', P.nightPhone())}
${G('gStairs', P.stairs())}
${G('gSore', P.soreBuddy())}
${G('gWind', P.wind(), { attrs: ` stroke="${I}" stroke-width="3" stroke-linecap="round" fill="none"` })}
${G('gEgo', `<g transform="translate(306 392)">${P.egoLifter()}</g>`)}
${stamp('gBoring', { cx: 268, cy: 262, ty: 270, w: 120, h: 38, rx: 6, rot: -14, fill: C.cream, fo: .88, sw: 3.5, color: C.slate, text: 'BORING', fs: 21, ls: 2 })}
${stamp('gWorking', { cx: 268, cy: 300, ty: 308, w: 140, h: 38, rx: 6, rot: -8, fill: C.cream, fo: .92, sw: 3.5, color: C.grass, text: 'WORKING', fs: 21, ls: 1.5 })}
${G('gSpot', P.spotter())}
${G('gWeed', `<g id="gWeedB" transform="translate(0 380)">${P.tumbleweed()}</g>`)}
${G('gAplus', P.starSticker())}
${G('gLog', P.logbook())}
</g>`);
const GAG_PARTS = ['#gScootB', '#gScootBox', '#gUrgPh', '#gUrgSt', '#gIplBat', '#gIplBall', '#gUncleB', '#gUncleAL', '#gUncleAR', '#gCamBody', '#gNightPh', '#gNightFeed', '#gNightClock', '#gSoreB', '#gEgoB', '#gEgoBar', '#gWeedB', '#gPen', '#gCapeP'];

/* ============================================================ transform origins */
gsap.set(['#bld', '#bldIdle', '#bldPos', '#rig', '#gauge', '#floor', '#rec', '#gfill', '#clip'], { transformOrigin: '50% 100%' });
gsap.set(['#badge', '#ttag', '#envIn', '#stamp', '#cal', '#eyes', '#blink', '#sweat', '#wLight', '#wHeavy', '#zz', '#gHard', '#sunRays'], { transformOrigin: '50% 50%' });
gsap.set('#board', { transformOrigin: '50% 0%' });
gsap.set('#bubble', { transformOrigin: '15% 95%' });
gsap.set('#newTag', { transformOrigin: '100% 50%' });
gsap.set('#armL', { transformOrigin: '88% 12%' });
gsap.set(['#slots .sf', '#calDots .df', '#spark path', '#poof circle'], { transformOrigin: '50% 50%' });
gsap.set('#rows .row', { transformOrigin: '0% 50%' });
CREW.origins();
/* gag pivots: things that stand on the ground pivot at their feet, the cape at the neck, arms at the shoulders */
gsap.set('.gag', { transformOrigin: '50% 50%' });
orig('#gScoot', 0, 0); orig('#gScootB', 0, 0); gsap.set('#gScootBox', { transformOrigin: '50% 100%' });
orig('#gCape', 198, 232); orig('#gUncleB', 0, 0); orig('#gUncleAL', -14, -50); orig('#gUncleAR', 14, -50);
orig('#gCamBody', 2, -74); orig('#gNightPh', 300, 164); orig('#gSoreB', 0, 0); orig('#gEgoB', 0, 0);
orig('#gUrgPh', 127, 84); gsap.set(['#gUrgSt', '#gNightClock', '#gIplBall'], { transformOrigin: '50% 50%' });
orig('#gIplBat', 216, 96); orig('#gSelfie', 94, 322); orig('#gPen', 318, 252);
gsap.set('#gUrg .ln', { transformOrigin: '0% 50%' });
const GAGS_OFF = () => {
  gsap.set('.gag', { opacity: 0, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0, skewY: 0 });
  gsap.set(GAG_PARTS, { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0 });
  gsap.set('#gWeedB', { x: 0, y: 380 });
  gsap.set('#gFlashAll', { opacity: 0 });
  gsap.set('#gScoot', { x: -220, y: 396 });
  gsap.set('#gScoot .sl', { opacity: 0 });
  gsap.set('#gCapeP', { fill: C.sky });
  gsap.set('#gNightScr', { fill: '#bfe3ff' }); gsap.set('#gNightGlow', { opacity: .45, scale: 1 });
  gsap.set(['#gCamRec', '#gCamTxt'], { opacity: 1 });
  gsap.set('#gLogTick', { strokeDashoffset: 1 });
  gsap.set('#gEgoUp, #gEgoSweat', { opacity: 0 }); gsap.set('#gEgoChest', { opacity: 1 });
  gsap.set('#gUrg .ln', { scaleX: 1 }); gsap.set('#gUrgSt', { opacity: 1 });
};
gsap.set('#gNightGlow', { transformOrigin: '50% 50%' });

/* ============================================================ the cable rig (kit: drawn every tick) */
const RIG = M.cableRig(), R = RIG.R, drawRig = RIG.draw, strainLevel = RIG.strain, reps = RIG.reps;

/* ============================================================ per-beat start states */
const TAGC = ['t-sun', 't-mint', 't-tomato', 't-sky', 't-tomato', 't-mint', 't-sun', 't-sky', 't-sky', 't-mint'];
const BASE = { rig: 1, heavy: 0, gauge: 0, level: 0, night: 0, floor: 0, board: 0, slots: 0, workers: 0, clip: 0, ticks: 0, shift: 0 };
const START = [
  {}, {},
  { heavy: 1, gauge: 1 },
  { heavy: 1, gauge: 1, level: .95 },
  { rig: 0, heavy: 1, night: 1 },
  { rig: 0, heavy: 1, night: 1, board: 1, slots: 3, workers: 3 },
  { rig: 0, heavy: 1, floor: 1 },
  { rig: 1, heavy: 1, gauge: 1, floor: 1 },
  { rig: 0, heavy: 1, floor: 1, clip: 1, ticks: 4, shift: 1 },
  { rig: 0, heavy: 1, floor: 1 }
];

/* ============================================================ reset to the start state of a beat */
function resetScene(S) {
  S = Object.assign({}, BASE, S);
  gsap.set('#env', { x: 180, y: 112, rotation: 0, scale: 1 });
  gsap.set('#envIn', { opacity: 0, scale: 1, scaleX: 1, scaleY: 1, y: 0, rotation: 0 });
  gsap.set('#stamp', { opacity: 1, scale: 1, rotation: 0 });
  gsap.set('#speed', { opacity: 0 });
  gsap.set(['#badge', '#bubble', '#ttag', '#zz', '#rec', '#newTag'], { opacity: 0, scale: 1, x: 0, y: 0, rotation: 0 });
  gsap.set('#ropeGlow', { opacity: 0, strokeWidth: 12 });
  gsap.set('.z', { opacity: 0, x: 0, y: 0 });
  gsap.set('#bld', { rotation: 0, scaleX: 1, scaleY: 1, x: 0, y: 0 });
  gsap.set('#armL', { rotation: 0 });
  gsap.set('.pupil', { x: 0, y: 0 });
  gsap.set('#gHard', { scale: 1 });
  face('smile');
  bubble('?');
  R.p = 0; R.free = S.rig ? 0 : 1; R.heavy = S.heavy ? 1 : 0;
  gsap.set('#rig', { opacity: S.rig ? 1 : 0, scale: 1 });
  gsap.set('#wLight', { opacity: S.heavy ? 0 : 1, scale: 1 });
  gsap.set('#wHeavy', { opacity: S.heavy ? 1 : 0, scale: 1 });
  gsap.set('#gauge', { opacity: S.gauge ? 1 : 0, scale: 1 });
  gsap.set('#gfill', { scaleY: S.level, fill: S.level > .72 ? C.tomato : C.sun });
  setNight(S.night);
  gsap.set('#floor', { scaleY: S.floor });
  gsap.set('#hat', { y: -36 * S.floor });
  gsap.set('#board', { opacity: S.board ? 1 : 0, y: 0, scale: 1 });
  $$('#slots .sf').forEach((el, i) => gsap.set(el, { opacity: i < S.slots ? 1 : 0, scale: 1 }));
  gsap.set('#cal', { opacity: 0, scale: 1, y: 0 });
  gsap.set('#calDots .df', { opacity: 0, scale: 1 });
  CREW.reset(S.workers);
  gsap.set('#clip', { opacity: S.clip ? 1 : 0, scale: 1, y: 0, rotation: 0 });
  $$('#rows .row').forEach((r, i) => {
    gsap.set(r, { scale: 1 });
    gsap.set(r.querySelector('.box'), { fill: i < S.ticks ? C.mint : '#fff' });
    gsap.set(r.querySelector('.tick'), { strokeDashoffset: i < S.ticks ? 0 : 1 });
  });
  gsap.set('#bldPos', { x: S.shift ? -66 : 0, scale: S.shift ? .84 : 1 });
  gsap.set('#dropZone', { opacity: 0 });
  gsap.set('#ring', { stroke: C.sky, strokeDashoffset: 0 });
  gsap.set('#poof circle, #spark path', { opacity: 0 });
  GAGS_OFF();
  RIG.reset();
}

/* drag-beat gags: a new drop cuts the previous drop's gag (the player cuts its line too) */
let dragTl = null;
function dragGag() {
  if (dragTl) dragTl.kill();
  gsap.set(['#gBill', '#gCoin', '#gPaid', '#gNight', '#gStairs', '#gSore'], { opacity: 0 });
  gsap.set(['#gNightPh', '#gSoreB', '#gNightFeed', '#gNightClock', '#gCoin', '#gPaid', '#gBill'], { rotation: 0, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1 });
  gsap.set('#gNightGlow', { opacity: .45, scale: 1 }); gsap.set('#gNightScr', { fill: '#bfe3ff' });
  return (dragTl = gsap.timeline());
}

/* ============================================================ beats (keyed by lesson beat id) */
/* Narration v3: each beat's scene time is laid out on its own words (scene s ≈ voice s), so the time-warp
   barely bends it; every joke gets its own gag landing on its punchline word (lesson `gags`). */
const BEATS = {
/* 0 — Hook: "Bad news for every gym mirror SELFIE: LIFTING doesn't build your muscle. / It just places the
   ORDER. Like SWIGGY. The cooking happens later." */
hook: t => {
  cueAt(t, 'sting.hook', 0);
  look(t, .3, 3, 0);
  popIn(t, '#gSelfie', .45, { from: .3, rot: -15 });
  cueAt(t, 'obj.pop', .5, .6);
  look(t, .7, -5, -4);
  if (!RM) {
    t.to('#bld', { rotation: -4, duration: .3, ease: 'back.out(2)' }, 1.0);
    t.to('#gSelfie', { rotation: 5, duration: .22, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1.3);
  }
  /* FLASH on "selfie" — the muscle is dazzled by its own flash */
  flash(t, 1.85);
  cueAt(t, 'obj.tick', 1.85);
  cueAt(t, 'obj.sparkle', 1.87, .8);
  t.call(face, ['sleep'], 1.85);
  t.call(face, ['smile'], 2.15);
  popOut(t, '#gSelfie', 2.2);
  if (!RM) t.to('#bld', { rotation: 0, duration: .3, ease: 'power2.out' }, 2.2);
  look(t, 2.3, 5, 3);
  t.call(face, ['strain'], 2.5);
  reps(t, 2.63, [[1.4, 1]]);                           /* the lift on "lifting" */
  t.call(bubble, ['?'], 3.75);
  popIn(t, '#bubble', 3.75, { from: .2 });
  cueAt(t, 'obj.pop', 3.75, .6);
  t.call(face, ['smile'], 4.0);
  look(t, 3.8, -2, -5);
  if (!RM) t.to('#bld', { scaleX: 1.05, scaleY: .95, duration: .14, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3.9);
  popOut(t, '#bubble', 4.75);
  look(t, 4.9, 0, -6);
  t.call(face, ['o'], 5.45);
  cueAt(t, 'sting.reveal', 5.6);
  envPop(t, 5.66);                                     /* the order on "order" */
  t.call(face, ['smile'], 6.0);
  sparkle(t, 5.9, 180, 104);
  /* "Like Swiggy." — a delivery scooter zips in, takes the order, zooms off */
  if (RM) {
    t.set('#gScoot', { x: 62 }, 6.2);
    t.fromTo('#gScoot', { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, 6.21);
    t.to('#envIn', { opacity: 0, duration: .3 }, 6.7);
    t.to('#gScoot', { opacity: 0, duration: .3 }, 7.4);
  } else {
    t.set('#gScoot', { x: -170, opacity: 1, scaleX: 1 }, 5.85);
    t.set('#gScoot .sl', { opacity: 1 }, 5.85);
    t.to('#gScoot', { x: 62, duration: .61, ease: 'power3.out' }, 5.85);
    t.to('#gScoot .sl', { opacity: 0, duration: .25 }, 6.3);
    t.to('#gScootB', { rotation: -7, duration: .08, yoyo: true, repeat: 1, ease: 'power1.out' }, 6.46);
    poof(t, 6.46, 32, 390, 22);
    t.to('#env', { x: 27, y: 336, scale: .34, rotation: -15, duration: .45, ease: 'power2.in' }, 6.62);
    t.to('#gScootBox', { scaleY: .82, duration: .06, yoyo: true, repeat: 1 }, 7.07);
    t.set('#envIn', { opacity: 0 }, 7.1);
    t.to('#gScoot', { scaleX: -1, duration: .14, ease: 'power1.inOut' }, 7.14);
    t.set('#gScoot .sl', { opacity: 1 }, 7.3);
    t.to('#gScoot', { x: -180, duration: .55, ease: 'power2.in' }, 7.3);
    t.set('#gScoot', { opacity: 0 }, 7.86);
    t.to('#armL', { rotation: -38, duration: .16, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 7.4);
  }
  cueAt(t, 'obj.whoosh', 5.9, .8);
  cueAt(t, 'obj.hop', 6.46);
  cueAt(t, 'obj.tick', 7.07, .7);
  cueAt(t, 'obj.whoosh', 7.35, .7);
  look(t, 6.4, -6, 2);
  look(t, 7.4, -7, 0);
  look(t, 8.3, 0, 0);
  t.set({}, {}, 9.0);
},
/* 1 — The signal: "...it creates tension. / And TENSION is the signal. Basically, your muscle getting a text
   marked URGENT. / LIGHT weight or HEAVY weight ... genuinely HARD and your form stays CONTROLLED." */
signal: t => {
  popIn(t, '#gauge', .2, { from: .4 });
  cueAt(t, 'obj.pop', .2, .5);
  look(t, .3, 5, 3);
  let tt = .8;
  [[1.0, .35], [1.15, .62], [1.35, .85]].forEach(([d, g], i) => {
    reps(t, tt, [[d, 1]]);
    gauge(t, tt + d * .4, g, .5);
    if (i === 2) t.call(face, ['strain'], tt);
    tt += d;
  });
  t.to(R, { p: 1, duration: .5, ease: 'power2.out' }, 4.3);
  cueAt(t, 'obj.strain', 4.3, 1);
  t.to('#ropeGlow', { opacity: 1, duration: .25 }, 4.4);
  if (!RM) {
    t.to(R, { p: .93, duration: .07, yoyo: true, repeat: 11, ease: 'sine.inOut' }, 4.8);
    t.fromTo('#ropeGlow', { strokeWidth: 12 }, { strokeWidth: 18, duration: .3, yoyo: true, repeat: 5, immediateRender: false }, 4.4);
    t.to('#gHard', { scale: 1.35, duration: .2, yoyo: true, repeat: 1 }, 5.0);
  }
  popIn(t, '#ttag', 4.5, { rot: -12 });
  cueAt(t, 'sting.reveal', 4.5);
  cueAt(t, 'meter.max', 5.0);
  popIn(t, '#zz', 4.6);
  gauge(t, 4.4, .97, .6);
  t.to(R, { p: 0, duration: .6, ease: 'power2.inOut' }, 6.1);
  cueAt(t, 'obj.release', 6.68, 1);
  t.to('#ropeGlow', { opacity: 0, duration: .3 }, 6.1);
  popOut(t, '#ttag', 6.2);
  popOut(t, '#zz', 6.2);
  t.call(face, ['smile'], 6.3);
  gauge(t, 6.3, 0, .5);
  /* "your muscle getting a text marked URGENT" — the phone buzzes, the bubble gets stamped */
  popIn(t, '#gUrg', 6.62, { from: .3, y: 12 });
  cueAt(t, 'obj.pop', 6.62, .6);
  t.set('#gUrgSt', { opacity: 0 }, 6.62);
  t.fromTo('#gUrg .ln', { scaleX: 0 }, { scaleX: 1, duration: .25, stagger: .15, immediateRender: false }, 7.0);
  look(t, 6.7, -1, -6);
  if (!RM) t.to('#gUrgPh', { x: 2.5, duration: .05, yoyo: true, repeat: 13, ease: 'none' }, 6.85);
  cueAt(t, 'char.wobble', 6.85, .45);
  slam(t, '#gUrgSt', 7.84);
  cueAt(t, 'obj.stamp', 7.84);
  t.call(face, ['o'], 7.84);
  t.to('#sweat', { opacity: 1, duration: .15 }, 7.9);
  if (!RM) {
    t.to('#bld', { y: -14, duration: .12, ease: 'power2.out', yoyo: true, repeat: 1 }, 7.84);
    t.to('#gUrgPh', { rotation: 9, duration: .05, yoyo: true, repeat: 9, ease: 'none' }, 7.86);
  }
  popOut(t, '#gUrg', 8.45);
  t.to('#sweat', { opacity: 0, duration: .2 }, 8.45);
  t.call(face, ['smile'], 8.5);
  look(t, 8.55, 5, 3);
  /* light weight, heavy weight */
  if (!RM) t.to('#wLight', { scale: 1.25, duration: .15, yoyo: true, repeat: 1 }, 8.74);
  cueAt(t, 'obj.pop', 8.74, .45);
  popOut(t, '#wLight', 9.2, { to: .2 });
  t.call(() => { R.heavy = 1; }, null, 9.5);
  popIn(t, '#wHeavy', 9.5, { from: .2, ease: 'back.out(3)' });
  cueAt(t, 'obj.land', 9.6);
  tt = 10.0;
  [[1.3, .55], [1.5, .95]].forEach(([d, g], i) => {
    reps(t, tt, [[d, 1]]);
    gauge(t, tt + d * .4, g, .55);
    if (i === 1) t.call(face, ['strain'], tt);
    tt += d;
  });
  if (!RM) t.to('#gHard', { scale: 1.35, duration: .2, yoyo: true, repeat: 1 }, 12.55);
  cueAt(t, 'meter.max', 12.55, .8);
  popIn(t, '#badge', 13.77, { y: 14 });
  cueAt(t, 'success', 13.77);
  t.call(face, ['smile'], 13.9);
  gauge(t, 14.4, 0, .5);
  popOut(t, '#badge', 14.55);
  t.set({}, {}, 14.95);
},
/* 2 — TAP: which set sends the signal? */
'tap-signal': t => {
  t.call(bubble, ['?'], .2);
  popIn(t, '#bubble', .2, { from: .2 });
  cueAt(t, 'obj.pop', .2, .6);
  look(t, .2, -2, -5);
  gauge(t, 0, 0, .3);
},
/* 3 — Order sent: "Order PLACED. Now comes the part nobody FILMS for Instagram. / The actual building happens
   LATER, DURING recovery." (the voice waits ~0.18 s for the envelope, so scene s = word + 0.18) */
'order-sent': t => {
  popOut(t, '#gauge', .02, { to: .4 });
  popOut(t, '#badge', .02);
  popOut(t, '#bubble', .02);
  t.set('#stamp', { opacity: 0 }, 0);
  envPop(t, .02);
  look(t, .1, 0, -6);
  if (RM) t.to('#stamp', { opacity: 1, duration: .2 }, .45);
  else {
    t.fromTo('#stamp', { opacity: 0, scale: 2.6, rotation: -20 }, { opacity: 1, scale: 1, rotation: 0, duration: .22, ease: 'power4.in', immediateRender: false }, .4);
    t.to('#envIn', { scaleY: .82, scaleX: 1.12, duration: .08 }, .62);
    t.to('#envIn', { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.4)' }, .7);
    poof(t, .62, 180, 124, 46);
  }
  cueAt(t, 'obj.stamp', .62);
  if (RM) t.to('#envIn', { opacity: 0, duration: .4 }, 1.3);
  else {
    t.to('#env', { x: 166, y: 124, rotation: -10, duration: .25, ease: 'power2.out' }, 1.05);
    t.to('#speed', { opacity: 1, duration: .1 }, 1.3);
    t.to('#env', { x: 500, y: -40, rotation: 22, duration: .8, ease: 'power2.in' }, 1.3);
    t.to('#armL', { rotation: -38, duration: .16, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1.4);
  }
  cueAt(t, 'obj.whoosh', 1.32);
  look(t, 1.3, 7, -6);
  /* "the part nobody FILMS for Instagram" — the camera on its tripod turns away */
  popIn(t, '#gCam', 1.75, { from: .3, y: 20 });
  cueAt(t, 'obj.pop', 1.78, .6);
  look(t, 1.95, -6, 0);
  if (!RM) t.to('#gCamRec', { opacity: .2, duration: .15, yoyo: true, repeat: 3 }, 1.95);
  t.call(face, ['smile'], 1.95);
  if (!RM) {
    t.to('#armL', { rotation: -55, duration: .2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 2.1);
    t.to('#bld', { scaleY: 1.04, scaleX: .97, duration: .2, yoyo: true, repeat: 1 }, 2.1);
    t.to('#gCamBody', { scaleX: -1, duration: .18, ease: 'back.out(2)' }, 2.6);
  }
  t.set(['#gCamRec', '#gCamTxt'], { opacity: 0 }, 2.69);
  cueAt(t, 'obj.flip', 2.62);
  t.call(face, ['o'], 2.72);
  t.call(face, ['frown'], 3.0);
  if (!RM) {
    t.to('#gCam', { x: -130, duration: .5, ease: 'power2.in' }, 3.35);
    t.to('#gCam', { y: -16, duration: .12, yoyo: true, repeat: 3, ease: 'power1.out' }, 3.35);
    t.set('#gCam', { opacity: 0 }, 3.86);
  } else popOut(t, '#gCam', 3.35);
  cueAt(t, 'obj.hop', 3.4, .6);
  t.call(face, ['smile'], 3.6);
  look(t, 3.6, 0, 0);
  /* recovery: the rig goes on "later", night falls on "during" */
  look(t, 4.5, 0, -3);
  popOut(t, '#rig', 5.76, { to: .6 });
  cueAt(t, 'obj.pop', 5.76, .4);
  t.to(R, { free: 1, duration: .5, ease: 'back.out(2)' }, 5.76);
  look(t, 5.8, 0, 0);
  toNight(t, 6.24, true, 1.2);
  cueAt(t, 'ambient.night', 6.24);
  t.call(face, ['o'], 6.7);
  t.call(face, ['sleep'], 7.1);
  cueAt(t, 'char.sleep', 7.15);
  t.call(zzzLoop, null, 7.15);
  t.set({}, {}, 7.6);
},
/* 4 — DRAG: supply the repair crew (intro only; interaction drives the rest) */
'drag-crew': t => {
  t.call(face, ['o'], .2);
  t.call(face, ['smile'], .5);
  if (RM) t.fromTo('#board', { opacity: 0 }, { opacity: 1, duration: .3 }, .2);
  else t.fromTo('#board', { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: .8, ease: 'bounce.out' }, .2);
  cueAt(t, 'obj.land', .7);
  t.fromTo('#dropZone', { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, .7);
  t.call(ctx.armDrag, null, .8);
},
/* 5 — Adapt: "REPEAT that cycle ... / Across many SESSIONS. Not overnight. Not even after one HEROIC MONDAY."
   (voice lead ~0.1 s → scene s = word + 0.1) */
adapt: t => {
  popOut(t, '#board', .15);
  popIn(t, '#cal', .3, { y: -10 });
  cueAt(t, 'obj.pop', .3, .6);
  const dfs = $$('#calDots .df');
  let tt = .2;
  for (let i = 0; i < 3; i++) {
    toNight(t, tt, false, .4);
    t.call(face, ['strain'], tt + .2);
    cueAt(t, 'obj.strain', tt + .2, .55);
    if (!RM) {
      t.to('#armL', { rotation: -50, duration: .2, yoyo: true, repeat: 1 }, tt + .2);
      t.to('#bld', { scaleY: 1.04, scaleX: .97, duration: .2, yoyo: true, repeat: 1 }, tt + .2);
    }
    popIn(t, dfs[i], tt + .3, { from: .2, ease: 'back.out(3)' });
    cueAt(t, 'obj.tick', tt + .3);
    t.call(face, ['smile'], tt + .7);
    toNight(t, tt + .85, true, .4);
    W.forEach((w, k) => hammerOnce(t, w.id, tt + 1.02 + k * .06));
    cueAt(t, 'obj.hit', tt + 1.22);
    t.to('#floor', { scaleY: (i + 1) / 3, duration: .5, ease: RM ? 'power1.out' : 'back.out(2.4)' }, tt + 1.28);
    t.to('#hat', { y: -12 * (i + 1), duration: .5, ease: RM ? 'power1.out' : 'back.out(2.4)' }, tt + 1.28);
    cueAt(t, 'obj.build', tt + 1.28, .7 + i * .15);
    tt += 1.6;
  }
  /* "many sessions" — day breaks on the new tissue */
  toNight(t, 4.85, false, .4);
  cueAt(t, 'ambient.day', 4.85);
  sparkle(t, 4.89, 180, 186);
  popIn(t, '#newTag', 4.89, { from: .3, rot: -10, ease: 'back.out(2.6)' });
  cueAt(t, 'success', 4.89, .7);
  t.call(face, ['smile'], 4.95);
  look(t, 5.2, -4, -4);
  popOut(t, '#cal', 5.9);
  t.call(() => { [0, 1, 2].forEach(i => gsap.delayedCall(i * .12, () => { hopOut(i); })); }, null, 6.15);
  popOut(t, '#newTag', 6.3);
  look(t, 6.6, 0, 0);
  /* "one HEROIC MONDAY" — a hero cape billows out, then deflates on "Monday" */
  if (RM) t.fromTo('#gCape', { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, 7.37);
  else t.fromTo('#gCape', { opacity: 0, scaleX: .1, scaleY: .3 }, { opacity: 1, scaleX: 1, scaleY: 1, duration: .25, ease: 'back.out(2)', immediateRender: false }, 7.32);
  cueAt(t, 'obj.whoosh', 7.4, .5);
  t.call(face, ['smile'], 7.4);
  look(t, 7.45, 6, -6);
  popIn(t, '#gWind', 7.5, { from: .5 });
  if (!RM) {
    t.to('#bld', { scaleY: 1.05, scaleX: .97, duration: .2, ease: 'power2.out' }, 7.45);
    t.to('#gCape', { skewY: -5, scaleX: 1.05, duration: .1, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 7.62);
  }
  sparkle(t, 7.57, 300, 262);
  if (!RM) {
    t.to('#gCape', { scaleY: .42, scaleX: .62, rotation: 12, duration: .35, ease: 'power2.in' }, 7.95);
    t.to('#bld', { scaleY: .95, scaleX: 1.03, duration: .3 }, 7.98);
    t.to('#bld', { scaleY: 1, scaleX: 1, duration: .45, ease: 'elastic.out(1,.4)' }, 8.45);
  }
  t.to('#gCapeP', { fill: '#a9b4c6', duration: .3 }, 7.95);
  cueAt(t, 'obj.release', 7.95, .9);
  popOut(t, '#gWind', 7.95);
  t.call(face, ['o'], 7.98);
  look(t, 8.0, 4, 6);
  t.call(face, ['smile'], 8.5);
  look(t, 8.55, 0, 0);
  popOut(t, '#gCape', 8.65);
  t.set({}, {}, 9.0);
},
/* 6 — Repeat with progress: "...feel EASY... / ADD one small, sensible challenge: one more clean rep, a little
   more WEIGHT, or better control. / That's PROGRESSIVE overload. Not EGO-LIFTING to impress the GUY next to you." */
progress: t => {
  popIn(t, '#rig', .2, { from: .5 });
  cueAt(t, 'obj.pop', .2, .5);
  t.to(R, { free: 0, duration: .5, ease: 'back.out(2)' }, .35);
  popIn(t, '#gauge', .4, { from: .4 });
  look(t, .5, 5, 3);
  reps(t, 1.0, [[.9, 1], [.9, 1]]);
  gauge(t, 1.3, .38, .4);
  t.call(bubble, ['♪'], 2.09);
  popIn(t, '#bubble', 2.09, { from: .2 });
  cueAt(t, 'char.hum', 2.09);
  popOut(t, '#bubble', 3.2);
  /* "Add one small, sensible challenge:" — a "+" bubble (the options pop in as dock chips on their words) */
  t.call(bubble, ['+'], 3.92);
  popIn(t, '#bubble', 3.92, { from: .2 });
  cueAt(t, 'obj.pop', 3.92, .5);
  t.call(face, ['o'], 3.92);
  look(t, 3.92, -2, -5);
  if (!RM) t.to('#bubble', { rotation: 6, duration: .25, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 4.4);
  t.call(face, ['smile'], 4.8);
  popOut(t, '#bubble', 5.6);
  look(t, 5.8, 0, 5);
  if (!RM) [6.14, 7.05].forEach(w => t.to('#bld', { scaleY: .96, scaleX: 1.03, duration: .1, yoyo: true, repeat: 1 }, w));
  look(t, 7.3, 5, 3);
  t.call(face, ['strain'], 7.45);
  reps(t, 7.57, [[1.6, 1]]);                           /* the heavier set on "weight" */
  gauge(t, 7.97, .95, .6);
  popIn(t, '#badge', 8.53, { y: 14 });
  cueAt(t, 'success', 8.53, .7);
  t.call(face, ['smile'], 9.2);
  cueAt(t, 'sting.reveal', 9.79);
  gauge(t, 9.9, 0, .5);
  popOut(t, '#badge', 10.2);
  /* "Not EGO-LIFTING to impress the GUY next to you" — the show-off next door wobbles and topples */
  popOut(t, '#rig', 10.55, { to: .6 });
  cueAt(t, 'obj.pop', 10.55, .4);
  t.to(R, { free: 1, duration: .5, ease: 'back.out(2)' }, 10.55);
  if (RM) t.fromTo('#gEgo', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, 10.95);
  else {
    t.fromTo('#gEgo', { opacity: 1, x: 120 }, { x: 0, duration: .45, ease: 'power2.out', immediateRender: false }, 10.85);
    t.to('#gEgoB', { y: -24, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out' }, 10.85);
  }
  cueAt(t, 'obj.hop', 11.27, .8);
  look(t, 11.0, 6, 0);
  t.set('#gEgoChest', { opacity: 0 }, 11.42);
  t.set('#gEgoUp', { opacity: 1 }, 11.42);
  if (RM) t.set('#gEgoBar', { y: -52 }, 11.42);
  else t.fromTo('#gEgoBar', { y: 0 }, { y: -52, duration: .14, ease: 'back.out(2)', immediateRender: false }, 11.4);
  cueAt(t, 'obj.strain', 11.48, .8);
  t.to('#gEgoSweat', { opacity: 1, duration: .2 }, 11.7);
  if (!RM) {
    t.to('#gEgoB', { rotation: 6, duration: .17, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 11.6);
    t.to('#gEgoB', { rotation: -9, duration: .16, ease: 'sine.inOut' }, 12.52);
    t.to('#gEgoB', { rotation: 78, x: 26, duration: .32, ease: 'power2.in' }, 12.68);
  }
  cueAt(t, 'char.wobble', 11.62, .7);
  cueAt(t, 'obj.land', 13.0);
  poof(t, 13.0, 352, 384, 30);
  t.call(face, ['o'], 12.75);
  popOut(t, '#gEgo', 13.2);
  t.call(face, ['smile'], 13.2);
  look(t, 13.25, 0, 0);
  if (!RM) t.to('#bld', { y: -10, duration: .16, yoyo: true, repeat: 1, ease: 'power2.out' }, 13.3);
  cueAt(t, 'obj.hop', 13.6, .6);
  t.call(ctx.hideChips, null, 13.6);
  t.set({}, {}, 14.2);
},
/* 7 — Monday: "...log your WEIGHT and CLEAN reps. RECOVER. Then IMPROVE one small thing. / Small UPGRADES.
   BORING? Yes. WORKING? Also yes." */
monday: t => {
  popOut(t, '#gauge', .1, { to: .4 });
  popOut(t, '#rig', .15, { to: .6 });
  t.to(R, { free: 1, duration: .5 }, .15);
  t.to('#bldPos', { x: -66, scale: .84, duration: .8, ease: RM ? 'power1.inOut' : 'back.out(1.5)' }, .4);
  cueAt(t, 'obj.whoosh', .4, .35);
  popIn(t, '#clip', .65, { from: .5, y: 30, rot: 8, ease: 'back.out(1.8)', d: .6 });
  cueAt(t, 'obj.pop', .65, .7);
  look(t, .9, 7, 0);
  const rows = $$('#rows .row');
  const tick = (i, when) => {
    t.to(rows[i].querySelector('.box'), { fill: C.mint, duration: .15 }, when);
    t.to(rows[i].querySelector('.tick'), { strokeDashoffset: 0, duration: .3, ease: 'power2.out' }, when);
    if (!RM) t.fromTo(rows[i], { scale: 1 }, { scale: 1.08, duration: .12, yoyo: true, repeat: 1, immediateRender: false }, when);
    cueAt(t, 'obj.tick', when);
  };
  tick(0, 1.68); tick(1, 2.16); tick(2, 2.97); tick(3, 3.87);
  look(t, 4.4, 4, -3);
  if (!RM) t.to('#bld', { scaleY: .96, scaleX: 1.03, duration: .12, yoyo: true, repeat: 1 }, 4.6);
  /* "Small upgrades." */
  sparkle(t, 5.87, 270, 334);
  if (!RM) t.fromTo(rows[3], { scale: 1 }, { scale: 1.1, duration: .14, yoyo: true, repeat: 1, immediateRender: false }, 5.87);
  /* "Boring?" — a grey BORING stamp; the muscle yawns */
  slam(t, '#gBoring', 6.57);
  cueAt(t, 'obj.stamp', 6.57, .8);
  if (!RM) t.to('#clip', { scaleY: .97, duration: .06, yoyo: true, repeat: 1 }, 6.57);
  t.call(face, ['sleep'], 6.62);
  t.fromTo('.z', { opacity: 0, y: 10 }, { opacity: 1, y: -6, duration: .35, stagger: .1, immediateRender: false }, 6.65);
  t.to('.z', { opacity: 0, duration: .2 }, 7.12);
  if (!RM) t.to('#bld', { scaleY: .95, duration: .1, yoyo: true, repeat: 1 }, 7.04);
  /* "Working?" — WORKING slams over it and knocks BORING off */
  slam(t, '#gWorking', 7.30, { rot: 20 });
  cueAt(t, 'obj.stamp', 7.30);
  if (!RM) t.to('#gBoring', { rotation: -40, x: -40, y: 140, duration: .55, ease: 'power2.in' }, 7.32);
  t.to('#gBoring', { opacity: 0, duration: .25 }, 7.62);
  t.call(face, ['o'], 7.32);
  cueAt(t, 'success', 7.45, .6);
  t.call(face, ['smile'], 7.6);
  /* "Also yes." */
  if (!RM) t.to('#bld', { y: -14, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out' }, 7.9);
  cueAt(t, 'obj.hop', 8.1, .7);
  sparkle(t, 8.06, 268, 300);
  t.set({}, {}, 9.0);
},
/* 8 — Quiz intro: "Pop quiz. Relax, NOBODY'S spotting you." (the spotter's spot is empty) */
quiz: t => {
  popOut(t, '#clip', .1, { to: .5 });
  t.to('#bldPos', { x: 0, scale: 1, duration: .7, ease: RM ? 'power1.inOut' : 'back.out(1.5)' }, .25);
  cueAt(t, 'obj.whoosh', .25, .35);
  look(t, .3, 0, 0);
  t.call(bubble, ['?'], .6);
  popIn(t, '#bubble', .6, { from: .2 });
  cueAt(t, 'obj.pop', .6, .6);
  const g = gagT('spot', 1.92);
  popIn(t, '#gSpot', g - .12, { from: .5 });
  cueAt(t, 'obj.pop', g, .6);
  t.call(ctx.mark, ['spot'], g);
  look(t, g, 6, 0);
  t.call(face, ['o'], g + .1);
  if (!RM) {
    t.set('#gWeed', { opacity: 1 }, g + .35);
    t.fromTo('#gWeedB', { x: 420, rotation: 0 }, { x: -60, rotation: -720, duration: 1.7, ease: 'none', immediateRender: false }, g + .35);
    t.to('#gWeedB', { y: 368, duration: .2, yoyo: true, repeat: 7, ease: 'power1.out' }, g + .35);
    cueAt(t, 'obj.whoosh', g + .4, .3);
    t.set('#gWeed', { opacity: 0 }, g + 2.06);
  }
  t.call(face, ['smile'], g + .9);
  look(t, g + 1.0, 0, 0);
  popOut(t, '#gSpot', g + 1.15);
},
/* 9 — End card: "Signal. Recover. Repeat. Now go log that SET." */
end: t => {
  t.call(face, ['smile'], 0);
  cueAt(t, 'fanfare', .15);
  W.forEach((w, i) => t.add(hopIn(i), .2 + i * .25));
  sparkle(t, .5, 180, 120);
  t.call(cheerLoop, null, 2.4);
  const g = gagT('logset', 3.67);
  popIn(t, '#gLog', g - .75, { from: .3, rot: -8 });
  cueAt(t, 'obj.pop', g - .75, .6);
  if (!RM) {
    t.fromTo('#gPen', { x: 26, y: -22 }, { x: 0, y: 0, duration: .3, ease: 'power2.out', immediateRender: false }, g - .5);
    t.to('#gPen', { x: -5, duration: .07, yoyo: true, repeat: 3 }, g - .3);
    t.to('#gPen', { x: 8, y: -12, duration: .22, ease: 'power2.out' }, g);
  }
  t.to('#gLogTick', { strokeDashoffset: 0, duration: .22, ease: 'power2.out' }, g);
  cueAt(t, 'obj.tick', g);
  t.call(ctx.mark, ['logset'], g);
  sparkle(t, g + .1, 312, 226);
}
};

/* ============================================================ hooks for the engine */
return {
  /* voice sync: when each named moment happens in THIS scene (scene seconds). The lesson says which word
     it lands on (lesson voice.moments); the player time-warps the beat so they meet. rests = where the
     scene may hold still if the narration needs more time. */
  moments: {
    hook: { selfie: 1.85, lift: 2.63, order: 5.66, swiggy: 6.46 },
    signal: { pull: .8, tension: 4.5, urgent: 7.84, light: 8.74, heavy: 9.5, hard: 12.55, controlled: 13.77 },
    'order-sent': { stamp: .62, films: 2.69, later: 5.76, night: 6.24 },
    adapt: { cycle: .2, grown: 4.89, cape: 7.57, deflate: 7.95 },
    progress: { easy: 2.09, add: 3.92, heavy: 7.57, overload: 9.79, ego: 11.48, topple: 12.68 },
    monday: { weight: 1.68, clean: 2.16, recover: 2.97, improve: 3.87, work: 5.87, boring: 6.57, working: 7.30 }
  },
  rests: {},
  /* idle = spans where nothing but ambient loops moves (the warp may pass them quickly); ends = earliest
     scene time a voiced beat may be cut at once its words are done (the rest is settling) */
  idle: {},
  ends: { hook: 8.9, signal: 14.85, 'order-sent': 7.45, adapt: 8.9, progress: 14.0, monday: 8.9 },
  target: 'the muscle',
  tagClasses: TAGC,
  tokenIcon: tok => ({ cls: { food: 'i-food', sleep: 'i-sleep', time: 'i-time', soreness: 'i-sore' }[tok.id] || '', html: ICONS[tok.id] || '' }),
  beats: BEATS,
  reset: n => { resetScene(START[n] || {}); cue((START[n] || {}).night ? 'ambient.night' : 'ambient.day'); },
  boot: () => resetScene(START[0]),
  /* the strain layer follows the lift (R.p) scaled by the tension gauge, so the rubber creak rises
     with the meter and stops the moment the weight is down: paused, skipped or reduced-motion alike */
  tick: () => { drawRig(); ctx.hold('strain', strainLevel()); },
  ambient() {
    if (RM) return;
    const amb = ctx.amb;
    amb(gsap.to('#bldIdle', { scaleY: 1.014, scaleX: .993, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.timeline({ repeat: -1, repeatDelay: 2.8 }).to('#blink', { scaleY: .1, duration: .07 }).to('#blink', { scaleY: 1, duration: .1 }));
    amb(gsap.to('#cloud1', { x: 16, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.to('#cloud2', { x: -14, duration: 7.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.to('#sunRays', { rotation: 360, duration: 24, ease: 'none', repeat: -1 }));
    $$('.star').forEach((s, i) => amb(gsap.to(s, { scale: .55, transformOrigin: '50% 50%', duration: .9 + i * .2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .3 })));
  },
  tap: {
    pre: react => {
      /* a new tap cuts the previous reaction: its gag props go at once */
      gsap.set(['#gIpl', '#gChat1', '#gChat2', '#gChat3', '#gUncle', '#gNotes', '.z'], { opacity: 0 });
      gsap.set(['#gUncleB', '#gUncleAL', '#gUncleAR', '#gIplBat', '#gIplBall'], { rotation: 0, x: 0, y: 0 });
      gsap.set('#bld', { rotation: 0 });
      gsap.set('#gauge', { opacity: 1, scale: 1 });
      react.to(R, { p: 0, duration: .2 }, 0);
    },
    wrong(k, react) {
      if (k === 'a') {
        /* "Twenty easy reps while discussing IPL? That's not a set. That's a social event." */
        const g = gagT('ipl', 1.9), sNot = wordT('tap-a', 'not', 3.0), sSoc = wordT('tap-a', 'social', 3.97);
        react.call(face, ['smile'], .1);
        reps(react, .2, [[.6, .45], [.6, .45], [.6, .45]]);
        gauge(react, .3, .22, .4);
        [1.15, 1.4, 1.65, 2.0, 2.3].forEach((w, i) => react.call(face, [i % 2 ? 'smile' : 'o'], w));   /* chatting */
        popIn(react, '#gChat1', g - .62, { from: .3 });
        cueAt(react, 'obj.pop', g - .62, .4);
        popIn(react, '#gChat2', g - .3, { from: .3 });
        cueAt(react, 'obj.pop', g - .3, .4);
        popIn(react, '#gIpl', g - .14, { from: .3, rot: -6 });
        if (!RM) {
          react.fromTo('#gIplBat', { rotation: -45 }, { rotation: 12, duration: .14, ease: 'power3.in', immediateRender: false }, g - .14);
          react.fromTo('#gIplBall', { x: 0, y: 0, opacity: 1 }, { x: 70, y: -60, opacity: 0, duration: .6, ease: 'power1.out', immediateRender: false }, g);
        }
        cueAt(react, 'obj.tick', g);
        react.call(ctx.mark, ['ipl'], g);
        look(react, g, -4, -6);
        react.call(face, ['sleep'], sNot);
        cueAt(react, 'char.sleep', sNot + .05, .7);
        react.fromTo('.z', { opacity: 0, y: 10 }, { opacity: 1, y: -6, duration: .4, stagger: .12, immediateRender: false }, sNot);
        react.to('.z', { opacity: 0, duration: .25 }, sSoc - .2);
        popIn(react, '#gChat3', sSoc - .1, { from: .3 });
        react.call(face, ['smile'], sSoc - .05);
        sparkle(react, sSoc, 150, 150);
        cueAt(react, 'obj.pop', sSoc, .5);
        popOut(react, ['#gIpl', '#gChat1', '#gChat2', '#gChat3'], sSoc + .65);
        look(react, sSoc + .65, -2, -5);
      } else {
        react.call(face, ['o'], .1);
        react.call(bubble, ['!'], .1);
        react.set('#bubble', { opacity: 1, scale: 1 }, .1);
        reps(react, .2, [[.7, 1]]);
        gauge(react, .2, 1, .3);
        cueAt(react, 'char.wobble', .3);
        if (!RM) {
          react.to('#bld', { rotation: 7, duration: .12, ease: 'sine.out' }, .3);
          react.to('#bld', { rotation: -6, duration: .16, ease: 'sine.inOut' }, .42);
          react.to('#bld', { rotation: 4, duration: .14, ease: 'sine.inOut' }, .58);
          react.to('#bld', { rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }, .72);
        }
        react.call(face, ['frown'], .9);
        gauge(react, 1.2, 0, .5);
        react.call(face, ['smile'], 2.2);
        react.call(bubble, ['?'], 2.2);
        /* "...looked like an uncle DANCING at a wedding. Keep it controlled." — the uncle's light-bulb dance,
           and the muscle wobbles along */
        const g = gagT('dance', 2.87), sWed = wordT('tap-c', 'wedding', 3.43), sKeep = wordT('tap-c', 'Keep', 4.14);
        popOut(react, '#gauge', g - .5, { to: .4 });
        popIn(react, '#gUncle', g - .36, { from: .2, y: 16 });
        cueAt(react, 'obj.pop', g - .36, .6);
        look(react, g - .3, -6, 2);
        if (!RM) {
          react.to('#gUncleB', { rotation: 12, duration: .19, yoyo: true, repeat: 5, ease: 'sine.inOut' }, g);
          react.to('#gUncleAL', { rotation: -35, duration: .19, yoyo: true, repeat: 5, ease: 'sine.inOut' }, g);
          react.to('#gUncleAR', { rotation: 35, duration: .19, yoyo: true, repeat: 5, ease: 'sine.inOut' }, g + .1);
          react.to('#bld', { rotation: 5, duration: .19, yoyo: true, repeat: 5, ease: 'sine.inOut' }, g + .12);
          react.fromTo('#gNotes', { opacity: 0, y: 8 }, { opacity: 1, y: -8, duration: .5, immediateRender: false }, g + .05);
        } else popIn(react, '#gNotes', g);
        cueAt(react, 'char.wobble', g, .8);
        react.call(ctx.mark, ['dance'], g);
        cueAt(react, 'obj.hop', g + .42, .45);
        sparkle(react, sWed, 72, 300);
        react.to('#bld', { rotation: 0, duration: .3, ease: 'power2.out' }, sKeep - .1);
        popOut(react, ['#gUncle', '#gNotes'], sKeep);
        popIn(react, '#gauge', sKeep + .3, { from: .4 });
        look(react, sKeep, -2, -5);
      }
    },
    right(k, react) {
      popOut(react, '#bubble', 0);
      react.call(face, ['strain'], .2);
      reps(react, .2, [[1.0, 1], [1.2, 1]]);
      gauge(react, .4, .7, .5);
      gauge(react, 1.4, .95, .5);
      popIn(react, '#badge', 1.6, { y: 14 });
      cueAt(react, 'success', 1.6, .6);
      react.call(face, ['smile'], 2.4);
    }
  },
  drag: {
    hover(on) {
      gsap.to('#ring', { stroke: on ? C.mint : C.sky, fillOpacity: on ? .14 : 0, duration: .2 });
      if (!RM) gsap.to('#bld', { scaleY: on ? 1.04 : 1, scaleX: on ? .98 : 1, duration: .3, ease: 'back.out(3)' });
      face(on ? 'o' : 'smile');
    },
    select() { gsap.to('#ring', { stroke: C.mint, duration: .2 }); },
    clear() { gsap.set('#ring', { stroke: C.sky }); },
    arm() {
      if (!RM) gsap.to('#ring', { strokeDashoffset: -44, duration: 1.2, ease: 'none', repeat: -1 });
      gsap.to('.z', { opacity: 0, duration: .2 });
    },
    reject(tok, k) {
      bldNo(); if (!RM) poof(gsap.timeline(), 0, 180, 300, 30);
      if (k !== 'soreness' || ctx.state.drag.skipping) return;
      /* "More soreness? Nope. LIMPING down the stairs is not a progress report." — a sore buddy limps down */
      const G = dragGag(), g = gagT('limp', 1.54);
      const steps = [[g, 46, 344], [wordT('drag-soreness', 'down', 1.93), 74, 370], [wordT('drag-soreness', 'stairs', 2.27), 102, 396]];
      popIn(G, '#gStairs', g - .62, { from: .5, y: 16 });
      G.set('#gSore', { x: 18, y: 318 }, g - .62);
      popIn(G, '#gSore', g - .55, { from: .3 });
      cueAt(G, 'obj.pop', g - .55, .5);
      steps.forEach(([w, x, y], i) => {
        if (RM) { G.set('#gSore', { x, y }, w); return; }
        G.to('#gSore', { x, duration: .24, ease: 'none' }, w - .24);
        G.to('#gSore', { y: y - 14, duration: .1, ease: 'power1.out' }, w - .24);
        G.to('#gSore', { y, duration: .14, ease: 'power2.in' }, w - .14);
        G.fromTo('#gSoreB', { scaleY: .78, scaleX: 1.2 }, { scaleY: 1, scaleX: 1, duration: .3, ease: 'elastic.out(1,.4)', immediateRender: false }, w);
        G.to('#gSoreB', { rotation: i % 2 ? -12 : 12, duration: .08, yoyo: true, repeat: 1 }, w + .02);
        cueAt(G, 'obj.hop', w, .55);
      });
      cueAt(G, 'char.wobble', g, .6);
      G.call(ctx.mark, ['limp'], g);
      if (!RM) G.to('#gSoreB', { rotation: 10, duration: .12, yoyo: true, repeat: 3, ease: 'sine.inOut' }, steps[2][0] + .4);
      popOut(G, ['#gStairs', '#gSore'], wordT('drag-soreness', 'report', 3.71) + .25);
    },
    accept(k, idx) {
      const t = gsap.timeline();
      poof(t, 0, 180, 290, 40);
      cueAt(t, 'drag.drop.ok', 0);
      if (!RM) {
        t.to('#bld', { scaleY: .94, scaleX: 1.05, duration: .08 }, 0);
        t.to('#bld', { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.4)' }, .08);
      }
      const sf = $$('#slots .sf')[idx];
      popIn(t, sf, .1, { from: .2, ease: 'back.out(3)' });
      cueAt(t, 'obj.tick', .1, .7);
      t.add(hopIn(idx), .2);
      t.call(() => hammerLoop(W[idx].id), null, 1.4);
      if (ctx.state.drag.skipping) return;
      if (k === 'food') {
        /* "Food. The crew does not work for FREE." — the bill comes, a coin drops: PAID */
        const G = dragGag(), g = gagT('free', 1.7);
        popIn(G, '#gBill', g - .75, { from: .3, rot: 10 });
        cueAt(G, 'obj.pop', g - .75, .5);
        if (RM) G.set('#gCoin', { opacity: 1 }, g);
        else G.fromTo('#gCoin', { opacity: 1, y: -100, rotation: 0 }, { y: 0, rotation: 360, duration: .34, ease: 'power2.in', immediateRender: false }, g - .34);
        if (!RM) G.to('#gCoin', { y: -9, duration: .1, yoyo: true, repeat: 1, ease: 'power1.out' }, g);
        cueAt(G, 'obj.tick', g);
        G.call(ctx.mark, ['free'], g);
        popIn(G, '#gPaid', g + .06, { from: 1.8, ease: 'power3.out', d: .25 });
        sparkle(G, g + .06, 304, 146);
        popOut(G, ['#gBill', '#gCoin', '#gPaid'], g + 1.15);
      } else if (k === 'sleep') {
        /* "Sleep. Yes, SCROLLING reels at TWO in the morning is working against you. INCLUDING this one." */
        const G = dragGag(), g = gagT('putdown', 4.0), s1 = wordT('drag-sleep', 'scrolling', 1.08), s2 = wordT('drag-sleep', 'two', 1.93);
        popIn(G, '#gNight', s1 - .1, { from: .3 });
        cueAt(G, 'obj.pop', s1 - .1, .5);
        if (!RM) {
          G.to('#gNightGlow', { scale: 1.12, opacity: .3, duration: .45, yoyo: true, repeat: 3, ease: 'sine.inOut' }, s1);
          G.fromTo('#gNightFeed', { y: 0 }, { y: -24, duration: .5, ease: 'none', repeat: Math.max(1, Math.floor((g - s1) / .5) - 1), immediateRender: false }, s1 + .1);
          G.fromTo('#gNightClock', { scale: 1.6 }, { scale: 1, duration: .35, ease: 'back.out(2)', immediateRender: false }, s2);
        }
        cueAt(G, 'obj.tick', s2, .5);
        G.set('#gNightGlow', { opacity: 0 }, g);
        G.set('#gNightScr', { fill: '#3b3260' }, g);
        if (!RM) G.to('#gNightPh', { rotation: 90, y: 28, duration: .22, ease: 'power2.in' }, g);
        cueAt(G, 'obj.land', g + .22, .45);
        G.call(ctx.mark, ['putdown'], g);
        popOut(G, '#gNight', g + .95);
      }
    },
    finish() { gsap.to('#dropZone', { opacity: 0, duration: .4, delay: .4 }); }
  },
  quiz: {
    answer(i, j, ok) {
      gsap.to('#bubble', { opacity: 0, duration: .2 });
      if (ok) bldYay(); else bldNo();
      if (!ok) return;
      /* "Correct. Look at you, actually LISTENING." — a gold A+ sticker, the muscle beams */
      const t = gsap.timeline(), g = gagT('aplus', 1.52);
      gsap.set('#gAplus', { opacity: 0 });
      popIn(t, '#gAplus', g - .14, { from: .2, rot: -20, ease: 'back.out(3)' });
      cueAt(t, 'obj.pop', g - .1, .7);
      t.call(ctx.mark, ['aplus'], g);
      sparkle(t, g, 300, 172);
      t.call(face, ['smile'], g);
      if (!RM) t.to('#bld', { scaleY: 1.06, scaleX: .96, duration: .14, yoyo: true, repeat: 1, ease: 'sine.inOut' }, g + .05);
      popOut(t, '#gAplus', g + 1.9);
    }
  }
};
  }
});
})();
