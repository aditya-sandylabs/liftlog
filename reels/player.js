/* LiftLog live reels — THE PLAYER (one engine for every lesson and every style).

   What lives here (shared, style-free):
     start screen · beat sequencing · segmented story progress · tap-to-pause · back / forward / replay
     · interaction beats (tap-choice, drag-to-target with tap-tap fallback, Skip after ~6 s) · quiz
     · end card (takeaways, sources, Replay, "Read instead") · reduced motion · sound toggle (muted by
     default) via the cue bus · window.reel test API · stable data-testids.

   What does NOT live here: art, colours, scene choreography. A SKIN (skins/<id>/skin.js) brings the
   look of the chrome (icons, CSS classes, motion of panels/captions/feedback) and a SCENE module
   (skins/<id>/scenes/<lesson>.js) brings the drawing + per-beat GSAP choreography for one lesson.
   Lessons with no scene module still play on a generic fallback scene (captions from the lesson
   file + a drop target), so every lesson is authorable as data first. See README.md.

   API:  ReelEngine.registerSkin(def) · ReelEngine.registerScene(skinId, lessonId, def)
         ReelEngine.start({ lesson, skin, debug, forceFallback }) → window.reel */
(() => {
'use strict';
const RE = window.ReelEngine = window.ReelEngine || {};
RE.skins = RE.skins || {};
RE.scenes = RE.scenes || {};
RE.registerSkin = def => { RE.skins[def.id] = def; };
RE.registerScene = (skinId, lessonId, def) => { (RE.scenes[skinId] = RE.scenes[skinId] || {})[lessonId] = def; };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = s => String(s).replace(/\*(.+?)\*/g, '$1');
const tpl = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const LETTERS = 'ABCDEFGH';
RE.util = { $, $$, esc, plain, tpl };

/* ------------------------------------------------------------------ defaults (neutral; skins override) */
const ICON = (d, w = 22) => `<svg viewBox="0 0 28 28" width="${w}" height="${w}">${d}</svg>`;
const DEFAULT_ICONS = {
  sound: ICON('<path d="M5 11h4l6-5v16l-6-5H5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><g class="on" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M19 10q3 4 0 8M22 7q6 7 0 14"/></g><g class="off" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M19 10l6 8M25 10l-6 8"/></g>', 24),
  playBig: '<svg viewBox="0 0 40 40" width="30" height="30"><path d="M14 9l18 11-18 11z" fill="currentColor"/></svg>',
  back: ICON('<path d="M8 7v14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M21 7L11 14l10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
  playPause: ICON('<g class="i-play"><path d="M10 6l13 8-13 8z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></g><g class="i-pause" fill="currentColor"><rect x="7" y="6" width="5" height="16" rx="2"/><rect x="16" y="6" width="5" height="16" rx="2"/></g>', 26),
  fwd: ICON('<path d="M20 7v14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M7 7l10 7-10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
  replay: ICON('<path d="M7 14a7 7 0 1 0 2-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M6 4v6h6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')
};
const DEFAULT_UI = {
  tag: 'tag', panelClass: '', plateClass: '', plateExtra: '', quizPanelClass: '',
  chips: true, chipClasses: [], chipText: t => esc(t), cardClass: () => '', tokenClass: () => '',
  panelTags: {}, capTagCycle: [],
  emphasis: (inner) => inner,
  pauseHTML: '<div id="pauseOv" aria-hidden="true"><b>Paused · tap to play</b></div>',
  themeColor: null
};
const DEFAULT_STRINGS = {
  play: 'Play', yourTurn: 'Your turn', quizTag: 'Check yourself', endTag: 'Takeaways', skip: 'Skip ›',
  nextQ: 'Next question', toEnd: 'See takeaways', replay: 'Replay', readInstead: 'Read instead', sources: 'Sources:',
  rotateTitle: 'Turn your phone upright', rotateText: 'This lesson plays in portrait.',
  lede: lesson => lesson.lede || '', right: 'Right. ', notQuite: 'Not quite. '
};
const DEFAULT_LAYOUT = { fit: 'scale', vw: 360, vh: 440, gap: 8 };

/* wrap every word of an element's text in <span class="kw"> (keeps <mark> etc.), return the spans */
function wrapWords(el) {
  if (!el) return [];
  const have = el.querySelectorAll('.kw');
  if (have.length) return Array.from(have);
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach(n => {
    if (!n.nodeValue.trim()) return;
    const frag = document.createDocumentFragment();
    n.nodeValue.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part) || !/[A-Za-z0-9]/.test(part)) frag.appendChild(document.createTextNode(part));   /* punctuation after a <mark> is not a word */
      else { const sp = document.createElement('span'); sp.className = 'kw'; sp.textContent = part; frag.appendChild(sp); }
    });
    n.parentNode.replaceChild(frag, n);
  });
  return Array.from(el.querySelectorAll('.kw'));
}
RE.util.wrapWords = wrapWords;

/* Default chrome motion (the toybox pilot's). Skins override any of these. env = { gsap, RM, cue, $, $$ } */
function defaultMotion(env) {
  const { gsap, RM } = env;
  return {
    fmt: s => esc(s).replace(/\*(.+?)\*/g, '<mark>$1</mark>'),
    panelIn(p) {
      if (RM) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .25 });
      else gsap.fromTo(p, { opacity: 0, y: 40, scale: .95 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: 'back.out(1.7)', clearProps: 'transform' });
    },
    feedback(el) { gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .3, ease: 'back.out(2)' }); },
    caption(p, text) {
      p.innerHTML = `<span class="inner">${this.fmt(text)}</span>`;
      if (RM) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .25 });
      else {
        gsap.fromTo(p, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .42, ease: 'back.out(2.4)' });
        gsap.fromTo('#plate', { scaleY: .93, scaleX: 1.025 }, { scaleY: 1, scaleX: 1, duration: .55, ease: 'elastic.out(1,.5)' });
      }
    },
    chipCue: 'obj.pop',
    chipsIn(chips) {
      if (RM) gsap.fromTo(chips, { opacity: 0 }, { opacity: 1, duration: .3, stagger: .4 });
      else gsap.fromTo(chips, { opacity: 0, scale: .4, y: 14, rotation: i => [-4, 3, -2][i % 3] },
        { opacity: 1, scale: 1, y: 0, rotation: i => [-2, 1.5, -1][i % 3], duration: .5, ease: 'back.out(2.6)', stagger: .55 });
    },
    chipsOut(chips, done) { gsap.to(chips, { opacity: 0, scale: .6, duration: .25, stagger: .06, onComplete: done }); },
    quizIn(els) {
      if (RM) gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: .3 });
      else gsap.fromTo(els, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .4, ease: 'back.out(2)', stagger: .07 });
    },
    reveal(els) { gsap.fromTo(els, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35, stagger: .08, ease: 'back.out(2)' }); },
    cardWrong(card) { if (!RM) gsap.fromTo(card, { x: -10 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.3)' }); },
    cardRight(card) { if (!RM) gsap.fromTo(card, { scale: 1 }, { scale: 1.04, duration: .14, yoyo: true, repeat: 1 }); },
    quizMark() {},
    dragStart() {},
    tokenHome(tok) { gsap.to(tok, { x: 0, y: 0, duration: RM ? .2 : .5, ease: 'back.out(2)' }); },
    acceptFly(tok, to, viaTap, done) {
      gsap.set(tok, { zIndex: 50 });
      gsap.to(tok, {
        x: to.x, y: to.y, scale: .3, opacity: 0, duration: viaTap ? .55 : .32, ease: 'power2.in',
        onComplete() { gsap.set(tok, { x: 0, y: 0, scale: 1, zIndex: '' }); gsap.to(tok, { opacity: 1, duration: .3 }); done(); }
      });
    },
    reject(tok, g, onHit) {
      const t = gsap.timeline();
      gsap.set(tok, { zIndex: 50 });
      if (g.viaTap) t.to(tok, { x: g.cx + g.dx * .8, y: g.cy + g.dy * .8, scale: .75, duration: .4, ease: 'power2.in' });
      t.call(onHit);
      t.to(tok, { x: 0, y: 0, scale: 1, duration: RM ? .3 : 1.15, ease: RM ? 'power1.out' : 'elastic.out(1,.32)' });
      if (!RM) t.fromTo(tok, { rotation: -16 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1,.3)' }, '<');
      t.set(tok, { zIndex: '' });
      return t;
    },
    nudge(tok) { if (!RM) gsap.fromTo(tok, { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.3)' }); },
    selectNudge(tok) { if (!RM) gsap.fromTo(tok, { y: 0 }, { y: -6, duration: .2, yoyo: true, repeat: 1, ease: 'power2.out' }); },
    /* karaoke: the word elements of a rendered caption, and how the current word shows */
    words(el) { return wrapWords(el); },
    karaoke(spans, idx) { spans.forEach((w, i) => { w.classList.toggle('on', i <= idx); w.classList.toggle('now', i === idx); }); },
    quantize: v => v,
    dragFinish: [1.2, 2.6],
    reactFinish: false
  };
}

/* ------------------------------------------------------------------ fallback scene (any lesson, any skin) */
function fallbackScene() {
  return {
    html: () => `<svg id="scene" viewBox="0 0 360 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true" class="fallback-scene">
      <g id="fbArt" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="180" cy="400" rx="96" ry="10" fill="currentColor" stroke="none" opacity=".12"/>
        <g id="fbBody"><rect x="112" y="200" width="136" height="196" rx="56" fill="var(--reel-accent, #ffc83d)"/>
          <circle cx="156" cy="268" r="9" fill="currentColor"/><circle cx="204" cy="268" r="9" fill="currentColor"/>
          <path d="M156 310q24 20 48 0"/></g>
      </g>
      <g id="dropZone" data-testid="drop-zone" role="button" tabindex="-1" aria-label="Drop zone. Drop supplies here." opacity="0">
        <rect id="ring" x="86" y="160" width="188" height="250" rx="34" fill="currentColor" fill-opacity="0" stroke="currentColor" stroke-width="4" stroke-dasharray="12 10"/>
        <rect id="zoneHit" x="86" y="160" width="188" height="250" rx="34" fill="#fff" fill-opacity="0"/>
      </g></svg>`,
    create(ctx) {
      const { gsap, RM } = ctx;
      gsap.set('#fbBody', { transformOrigin: '50% 100%' });
      const pulse = () => { if (!RM) gsap.fromTo('#fbBody', { scaleY: .94, scaleX: 1.05 }, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.4)' }); };
      return {
        reset() { gsap.set('#dropZone', { opacity: 0 }); gsap.set('#ring', { fillOpacity: 0 }); },
        ambient() { if (!RM) ctx.amb(gsap.to('#fbBody', { scaleY: 1.02, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' })); },
        tap: { right(k, react) { react.call(pulse, null, .1); } },
        drag: {
          hover(on) { gsap.to('#ring', { fillOpacity: on ? .14 : 0, duration: .2 }); },
          arm() { gsap.to('#dropZone', { opacity: 1, duration: .3 }); },
          accept() { ctx.cue('drag.drop.ok'); pulse(); },
          finish() { gsap.to('#dropZone', { opacity: 0, duration: .4, delay: .4 }); }
        },
        quiz: { answer(i, j, ok) { if (ok) pulse(); } }
      };
    }
  };
}

/* ================================================================== voice library
   ReelEngine.loadVoice(lesson) → { name, lines: { id: { text, src, duration, words: [{ w, start, end }] } } }
   from the lesson's voice manifest (audio/voice/<lesson>/manifest.json + one .words.json per line). Only
   the small JSON files are fetched here; the mp3s are fetched + decoded by the bus after the first unlock. */
/* Robust: each JSON is fetched with retries (RE.fetchRetry). If a line's word timings still fail, the line is
   NOT dropped: it keeps its mp3 and its captions run on card-level timing spread over the clip's real duration
   (`timing: 'card'`). Every failure is logged in ReelEngine.issues + the console — never a silent loss. */
const fetchRetry = (u, what) => (RE.fetchRetry ? RE.fetchRetry(u, what) : fetch(u).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r; }));
const issue = (tag, msg) => (RE.issue ? RE.issue(tag, msg) : console.warn(`[${tag}] ${msg}`));
RE.loadVoice = async function loadVoice(lesson, base = location.href) {
  if (!lesson.voice || !lesson.voice.manifest) return null;
  let m, mu;
  try {
    mu = new URL(lesson.voice.manifest, base);
    m = await (await fetchRetry(mu, 'voice manifest')).json();
  } catch (e) { issue('reel', `voice manifest failed (${e.message}): no narration, captions use estimated timings`); return null; }
  const lines = {};
  await Promise.all(Object.keys(m.lines || {}).map(async id => {
    const L = m.lines[id];
    const line = { text: L.text, src: new URL(L.file, mu).href, duration: +L.duration_s, words: null };
    try { line.words = await (await fetchRetry(new URL(L.words, mu), 'word timings ' + L.words)).json(); }
    catch (e) { line.timing = 'card'; issue('reel', `word timings for ${id} failed (${e.message}): the line still plays, its captions use card-level timing`); }
    lines[id] = line;
  }));
  return { name: m.voice || '', lines };
};
/* estimated word timings spread over a clip's real duration (by word length, pauses after punctuation) */
function spreadWords(text, dur) {
  const toks = plain(text).split(/\s+/).filter(Boolean);
  const wt = toks.map(w => w.length + 2 + (/[.?!:,;]$/.test(w) ? 4 : 0));
  const total = wt.reduce((a, b) => a + b, 0) || 1, a0 = .1, span = Math.max(.2, dur - .25);
  let acc = 0;
  return toks.map((w, i) => { const s = a0 + acc / total * span; acc += wt[i]; return { w, start: +s.toFixed(3), end: +(a0 + acc / total * span - .04).toFixed(3) }; });
}

/* ================================================================== start */
RE.start = function start(o) {
  const lesson = o.lesson;
  const skin = RE.skins[o.skin];
  if (!skin) throw new Error('ReelEngine: unknown skin "' + o.skin + '"');
  if (!window.gsap || !window.Draggable) throw new Error('ReelEngine: GSAP + Draggable must load first');
  const gsap = window.gsap, Draggable = window.Draggable;
  gsap.registerPlugin(Draggable);
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sceneDef = (!o.forceFallback && RE.scenes[skin.id] && RE.scenes[skin.id][lesson.id]) || fallbackScene();
  const usingFallback = !(RE.scenes[skin.id] && RE.scenes[skin.id][lesson.id]) || !!o.forceFallback;
  const UI = Object.assign({}, DEFAULT_UI, skin.ui || {});
  UI.icons = Object.assign({}, DEFAULT_ICONS, (skin.ui || {}).icons || {});
  UI.panelTags = Object.assign({}, (skin.ui || {}).panelTags || {});
  const STR = Object.assign({}, DEFAULT_STRINGS, (skin.ui || {}).strings || {});
  const LAY = Object.assign({}, DEFAULT_LAYOUT, skin.layout || {});
  const BEATS = lesson.beats;
  const N = BEATS.length;
  const isInter = b => b.kind === 'tap' || b.kind === 'drag' || b.kind === 'quiz';

  /* ---------------- voice: line library, word lookups, caption cards */
  const VCFG = Object.assign({ gap: .3, tail: .6 }, lesson.voice || {});
  const MAXSLOW = 1.3, MAXFAST = 1.25, LEADRATE = 1.1, MAXLEAD = 1.0, CARD_WORDS = 12;
  const lineTextMap = {};                               /* the words as the lesson writes them (may carry *emphasis*) */
  BEATS.forEach(b => {
    (b.captions || []).forEach(c => { if (c.line) lineTextMap[c.line] = c.text; });
    (b.options || []).forEach(x => { if (x.line) lineTextMap[x.line] = x.feedback; });
    (b.tokens || []).forEach(x => { if (x.line) lineTextMap[x.line] = x.feedback; });
    if (b.outro && b.outro.line) lineTextMap[b.outro.line] = b.outro.text;
  });
  const VLIB = (() => {
    if (!lesson.voice) return null;
    const lib = {};
    Object.entries((o.voice && o.voice.lines) || {}).forEach(([id, L]) => {
      lib[id] = L.words ? L : Object.assign({}, L, { timing: 'card', words: spreadWords(lineTextMap[id] || L.text || '', L.duration || 3) });
    });
    /* no manifest (offline / failed): estimate timings from the lesson text so the reel still plays silently */
    const want = new Set(Object.keys(lineTextMap));
    BEATS.forEach(b => { const v = b.voice || {}; [...(v.lines || []), v.prompt, v.done, v.intro, v.right, v.wrong].forEach(id => id && want.add(id)); });
    want.forEach(id => {
      if (lib[id]) return;
      const toks = plain(lineTextMap[id] || '').split(/\s+/).filter(Boolean);
      let t = .1;
      lib[id] = { text: plain(lineTextMap[id] || ''), src: null, estimated: true, words: toks.map(w => { const r = { w, start: +t.toFixed(3), end: +(t + .3).toFixed(3) }; t += .36 + (/[.?!:,]$/.test(w) ? .25 : 0); return r; }) };
      lib[id].duration = +(t + .15).toFixed(3);
    });
    return lib;
  })();
  const hasLine = id => !!(VLIB && id && VLIB[id]);
  const lineDur = id => VLIB[id].duration;
  const normW = w => String(w).toLowerCase().replace(/[^a-z0-9]/g, '');
  /* seconds into the line where word `ref.word` (n-th occurrence, default 1st) starts */
  function wordStart(ref) {
    const L = VLIB && VLIB[ref.line];
    if (!L) return null;
    let n = ref.n || 1;
    const key = normW(ref.word);
    for (const w of L.words) if (normW(w.w) === key && --n === 0) return w.start;
    console.warn('[reel] word not found', ref);
    return null;
  }
  /* split one line into caption cards of <= 12 words: break after . ? ! : first, then , ; — , nearest the middle */
  const cardCache = {};
  function cardsFor(id) {
    if (cardCache[id]) return cardCache[id];
    const L = VLIB[id];
    let toks = String(lineTextMap[id] || L.text || '').split(/\s+/).filter(Boolean);
    if (toks.length !== L.words.length || toks.some((t, i) => normW(plain(t)) !== normW(L.words[i].w))) {
      console.warn('[reel] caption text does not match the voice words for ' + id + ' — using the voice words');
      toks = L.words.map(w => w.w);
    }
    const split = (a, b) => {
      if (b - a <= CARD_WORDS) return [[a, b]];
      let best = -1, bs = -1e9;
      const mid = (a + b) / 2;
      for (let k = a + 2; k <= b - 2; k++) {
        const prev = toks[k - 1];
        const stars = toks.slice(a, k).join(' ').split('*').length - 1;
        if (stars % 2) continue;                          /* never break inside *emphasis* */
        const sc = (/[.?!:]["”*]*$/.test(prev) ? 30 : /[,;—–]["”*]*$/.test(prev) ? 20 : 0) - Math.abs(k - mid);
        if (sc > bs) { bs = sc; best = k; }
      }
      if (best < 0) best = Math.round(mid);
      return split(a, best).concat(split(best, b));
    };
    return (cardCache[id] = split(0, toks.length).map(([a, b], i) => ({
      i, a, b, text: toks.slice(a, b).join(' '), start: L.words[a].start, words: L.words.slice(a, b).map(w => w.start)
    })));
  }

  /* ---------------- sound bus */
  let tl = null;
  const bus = RE.createSoundBus({
    debug: o.debug === 'cues' || o.debug === true,
    beatInfo: () => ({ beat: state.beat, id: state.beat >= 0 ? BEATS[state.beat].id : 'start', time: tl ? tl.time() : 0 })
  });
  const kitDef = (skin.sound && skin.sound.kit) || 'synth';
  if (RE.kits[kitDef]) bus.setKit(RE.kits[kitDef](Object.assign({ flavor: skin.id }, skin.sound || {})));
  if (lesson.music && lesson.music.src) bus.music.set(lesson.music.src, lesson.music);
  if (VLIB) bus.voice.library(Object.fromEntries(Object.entries(VLIB).filter(([, L]) => L.src).map(([id, L]) => [id, { src: L.src, duration: L.duration, words: L.words }])));
  const cue = (name, opts) => bus.cue(name, opts || {});

  const env = { gsap, RM, cue, $, $$ };
  const M = Object.assign(defaultMotion(env), skin.motion ? skin.motion(env) : {});

  /* ---------------- build the DOM */
  const sctx0 = { lesson, RM, skin };
  const sceneHTML = typeof sceneDef.html === 'function' ? sceneDef.html(sctx0) : (sceneDef.html || '');
  const em = (s, where) => esc(s).replace(/\*(.+?)\*/g, (m, inner) => UI.emphasis(inner, where));
  const ptag = (k, txt) => `<span class="${UI.tag} ptag ${UI.panelTags[k] || ''}">${esc(txt)}</span>`;
  const pc = UI.panelClass ? ' ' + UI.panelClass : '';
  document.title = `${plain(lesson.title)} · LiftLog live lesson (${skin.id})`;
  if (UI.themeColor) { const m = $('meta[name="theme-color"]'); if (m) m.setAttribute('content', UI.themeColor); }
  const host = o.root || document.body;
  host.insertAdjacentHTML('beforeend', `${sceneDef.bodyHTML || ''}
<div id="stage" class="is-start noanim" data-skin="${skin.id}" data-lesson="${esc(lesson.id)}">
  ${sceneDef.stageHTML || ''}
  <div id="sceneBox">${sceneHTML}${UI.pauseHTML}</div>
  <header id="top">
    <div class="segs" id="segs" aria-hidden="true"></div>
    <div class="toprow">
      <span class="brand">LiftLog</span>
      <span class="toptitle">${esc(plain(lesson.title))}</span>
      <button class="ibtn" id="soundBtn" data-testid="sound" aria-pressed="false" aria-label="Sound is off. Turn sound on">${UI.icons.sound}</button>
    </div>
  </header>
  <section id="dock">
    <div class="panel${pc} start-panel" data-panel="start">
      ${ptag('start', lesson.startTag || 'Live lesson')}
      <h1>${em(lesson.title, 'title')}</h1>
      <p class="lede">${esc(STR.lede(lesson))}</p>
      <button class="playbig" id="startBtn" data-testid="play"><span class="pi">${UI.icons.playBig}</span><span>${esc(STR.play)}</span></button>
    </div>
    <div class="panel cap-panel" data-panel="caption" hidden>
      ${UI.chips ? '<div class="chips" id="chips" hidden></div>' : ''}
      <div class="plate${UI.plateClass ? ' ' + UI.plateClass : ''}" id="plate"><span class="${UI.tag}" id="capTag"></span><p id="capText" aria-live="polite"></p>${UI.plateExtra}</div>
    </div>
    <div class="panel${pc} q-panel" data-panel="tap" hidden></div>
    <div class="panel${pc} q-panel" data-panel="drag" hidden></div>
    <div class="panel${pc} q-panel${UI.quizPanelClass ? ' ' + UI.quizPanelClass : ''}" data-panel="quiz" hidden>
      ${ptag('quiz', STR.quizTag)}<span class="qcount" id="qCount">1 of ${(lesson.quiz || []).length}</span>
      <div class="pscroll" id="qScroll">
        <h2 id="qText"></h2>
        <div class="opts" id="qOpts"></div>
        <div class="why" id="qWhy" hidden role="status"><b id="qWhyL">Why:</b> <span class="say" id="qSay"></span> <span id="qWhyT"></span></div>
        <button class="btn" id="qNext" data-testid="quiz-next" hidden>Next</button>
      </div>
    </div>
    <div class="panel${pc} end-panel" data-panel="end" hidden>
      ${ptag('end', STR.endTag)}
      <div class="pscroll">
      <p class="fb say" id="endSay" role="status"></p>
      <ol class="takes">${(lesson.takeaways || []).map((t, i) => `<li><span class="num n${i % 3 + 1}">${i + 1}</span><span>${esc(t)}</span></li>`).join('')}</ol>
      <div class="endrow">
        <button class="btn" id="endReplay" data-testid="replay-end">${UI.icons.replayBtn || UI.icons.replay} ${esc(STR.replay)}</button>
        <a href="${esc(lesson.readHref || '#read')}" class="read" data-testid="read-instead">${esc(STR.readInstead)}</a>
      </div>
      <p class="src">${esc(STR.sources)} ${(lesson.sources || []).map(s => esc(s.short || s.label)).join(' · ')}</p>
      </div>
    </div>
  </section>
  <nav id="controls" aria-label="Reel controls">
    <button class="ibtn" id="backBtn" data-testid="back" aria-label="Previous beat">${UI.icons.back}</button>
    <button class="ibtn big" id="playBtn" data-testid="pause" aria-label="Play">${UI.icons.playPause}</button>
    <button class="ibtn" id="fwdBtn" data-testid="forward" aria-label="Next beat">${UI.icons.fwd}</button>
    <button class="ibtn" id="replayBtn" data-testid="replay" aria-label="Replay from the start">${UI.icons.replay}</button>
  </nav>
  <div id="rotate"><b>${esc(STR.rotateTitle)}</b><span>${esc(STR.rotateText)}</span></div>
</div>`);
  const stage = $('#stage');
  $('#segs').innerHTML = BEATS.map(b => `<i class="${isInter(b) ? 'inter' : ''}"><b></b></i>`).join('');
  const segFills = $$('#segs b');

  /* ---------------- state */
  const state = {
    started: false, beat: -1, paused: false,
    tap: { tries: [], done: false },
    drag: { delivered: [], bounces: 0, done: false, outro: null, skipping: false },
    quiz: { i: 0 },
    ended: false
  };
  let react = null, selected = null, curPanel = 'start', hovering = false;
  let tokens = [], drags = [];
  const ambient = new Set();
  const amb = t => (ambient.add(t), t);
  const captionLog = [];
  const beatDef = () => BEATS[Math.max(0, state.beat)];
  const zone = () => $('[data-testid="drop-zone"]');
  const zoneHit = () => { const z = zone(); return z ? (z.querySelector('#zoneHit') || z) : null; };

  /* ---------------- layout: keep the drawing above whatever the dock shows */
  /* the dock's real top: panel tags, chips or a Skip button may stick out above the panel box (offsets, so the
     panel's entrance transform doesn't count) */
  function dockTop() {
    const dock = $('#dock'), p = $$('#dock .panel').find(x => !x.hidden);
    if (!p) return dock.offsetTop;
    const pr = p.getBoundingClientRect();
    let over = 0;
    p.querySelectorAll('*').forEach(el => {
      if (el.offsetParent === null || el.closest('.token, .pscroll')) return;    /* a dragged token / scrolled content is not the dock's edge */
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.height > 1) over = Math.max(over, pr.top - r.top);
    });
    return Math.min(dock.offsetTop, dock.offsetTop + p.offsetTop - over);
  }
  function fitScene() {
    const box = $('#sceneBox'), dock = $('#dock');
    const dTop = dockTop();
    if (LAY.fit === 'box') {
      const minH = LAY.minH ?? 70, room = b => stage.clientHeight - b - box.offsetTop;
      let bottom = Math.max(0, stage.clientHeight - dTop + (LAY.gap ?? 10));
      /* layout.reserve: also keep the beat's planned dock growth free (unless that would leave no page at all) */
      const rb = bottom + reserveNow();
      if (rb > bottom && room(rb) >= minH) bottom = rb;
      box.style.visibility = room(bottom) < minH ? 'hidden' : '';
      /* same rule as the scale fit: the skin's CSS may ease the box (#sceneBox{transition:bottom …}), but when the
         dock is over the page right now — or must shrink it while already within half the gap (unplanned growth;
         planned growth was reserved earlier and is still far off) — jump straight to the new fit */
      const dockClient = dock.getBoundingClientRect().top - dock.offsetTop + dTop;
      const pageB = box.getBoundingClientRect().bottom, shrink = bottom > (parseFloat(box.style.bottom) || 0) + .5;
      if (pageB > dockClient + 1 || (shrink && pageB > dockClient - (LAY.gap ?? 10) / 2)) {
        box.style.transition = 'none'; box.style.bottom = bottom + 'px'; box.getBoundingClientRect(); box.style.transition = '';
      } else if (box.style.bottom !== bottom + 'px') box.style.bottom = bottom + 'px';
      return;
    }
    const svg = $('#scene');
    if (!svg) return;
    const bw = box.clientWidth, bh = box.clientHeight;
    const ch = Math.min(bh, bw * LAY.vh / LAY.vw), gap = (bh - ch) / 2;
    const avail = dTop - reserveNow() - LAY.gap - box.offsetTop;
    let s = 1, ty = 0;
    /* short frames (the app's iframe) shrink the drawing as far as needed rather than letting the dock cover it */
    if (gap + ch > avail) { s = Math.max(LAY.minScale ?? .12, Math.min(1, avail / ch)); ty = -gap * s; }
    const tf = (s === 1 && ty === 0) ? '' : `translateY(${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
    if (svg.style.transform === tf) return;
    /* the dock just grew over the drawing (feedback text, a taller card…): the skin's eased re-fit would leave
       the art covered while it eases, so jump straight to the new fit. Planned growth (layout.reserve) is
       re-fitted ahead of time and still eases. */
    const art = artBottom(svg);
    const dockClient = dock.getBoundingClientRect().top - dock.offsetTop + dTop;
    if (art != null && art > dockClient + 1) {
      svg.style.transition = 'none'; svg.style.transform = tf; svg.getBoundingClientRect(); svg.style.transition = '';
    } else svg.style.transform = tf;
  }
  /* the drawing's bottom edge on screen right now (viewBox bottom, incl. a running fit transition) */
  function artBottom(svg) {
    const vb = svg.viewBox && svg.viewBox.baseVal, m = svg.getScreenCTM && svg.getScreenCTM();
    if (!vb || !vb.height || !m) return null;
    const pt = svg.createSVGPoint(); pt.x = vb.x; pt.y = vb.y + vb.height;
    return pt.matrixTransform(m).y;
  }
  /* layout.reserve (opt-in per skin): fit the drawing for the dock's tallest state in a voiced scene beat —
     the tallest caption card of the beat (from the beat start) and the chips (RESERVE_LEAD s before the first
     one) — so the dock never has to grow over the art mid-beat */
  const RESERVE_LEAD = .75;
  let capMaxH = 0, chipRes = 0;
  function reserveNow() {
    if (!LAY.reserve) return 0;
    const capP = $('#dock [data-panel="caption"]');
    if (!capP || capP.hidden) return 0;
    let r = 0;
    if (capMaxH) r += Math.max(0, capMaxH - $('#capText').offsetHeight);
    const c = $('#chips');
    if (chipRes && c && c.hidden) r += chipRes;
    return r;
  }
  function measureCaps(texts) {
    const p = $('#capText');
    if (!p || !texts.length || !p.offsetParent) return 0;
    const cl = p.cloneNode(false);              /* keeps id="capText" for a moment so the skin's caption CSS applies */
    cl.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${getComputedStyle(p).width};transform:none`;
    p.parentNode.appendChild(cl);
    let max = 0;
    for (const t of texts) { cl.innerHTML = `<span class="inner">${M.fmt(t)}</span>`; max = Math.max(max, cl.offsetHeight); }
    cl.remove();
    return max;
  }
  function reserveChips() {
    const c = $('#chips');
    if (!c || !c.hidden) return;
    const items = beatDef().chips || [];
    const d0 = dockTop();
    c.innerHTML = items.map((t, k) => `<span class="chip ${UI.chipClasses[k % (UI.chipClasses.length || 1)] || ''}" style="visibility:hidden">${UI.chipText(t, k)}</span>`).join('');
    c.hidden = false;
    const d1 = dockTop();
    c.hidden = true;                             /* measured in one go: nothing is painted in between */
    chipRes = Math.max(0, d0 - d1);
    fitScene();
  }
  window.addEventListener('resize', fitScene);
  if (window.ResizeObserver) new ResizeObserver(() => fitScene()).observe($('#dock'));

  function dockShow(name) {
    $$('#dock .panel').forEach(p => { p.hidden = p.dataset.panel !== name; });
    const p = $(`#dock [data-panel="${name}"]`);
    if (curPanel !== name) {
      curPanel = name;
      p.scrollTop = 0;
      M.panelIn(p, name);
    }
    fitScene();
    requestAnimationFrame(fitScene);
  }
  function fb(el, text, kind) {
    el.textContent = text;
    el.className = 'fb ' + (kind || '');
    M.feedback(el, kind);
  }
  function startSkip() { gsap.delayedCall(6, () => $$('.skip').forEach(s => s.classList.add('on'))); }

  /* ---------------- captions (text always comes from the lesson file) */
  function setCap(text, opts = {}) {
    const p = $('#capText');
    captionLog.push({ beat: state.beat, text });
    cue('caption.pop');
    M.caption(p, text, opts);
    fitScene();
  }
  function capText(i, opts = {}) {
    const B = opts.beat != null ? BEATS[opts.beat] : beatDef();
    const c = (B.captions || [])[i];
    if (!c) { console.warn('[reel] no caption', i, 'in beat', B.id); return ''; }
    return opts.part != null && c.parts ? c.parts[opts.part] : c.text;
  }
  /* voiced beats take their captions from the narration (word-timed cards), so a scene's own cap() calls
     are ignored there; unvoiced lessons keep the old behaviour */
  const voicedScene = B => !!(VLIB && B && B.kind === 'scene' && B.voice && (B.voice.lines || []).length);
  const cap = (t, at, i, opts = {}) => (voicedScene(beatDef()) ? t : t.call(setCap, [capText(i, opts), opts], at));

  /* ================================================================ VOICE TRACKS
     A track = some narration lines placed on a GSAP timeline (its clock) + the caption surface they
     write to (the caption plate, or a feedback line in the dock). Only one track is active: a beat's
     narration, or the latest interaction line (a new one cuts the old one off). Every frame:
       • the current card + word come from the track's clock → captions/karaoke (works with sound off)
       • the reconciler makes the bus play the line the clock says should sound, at the right offset
         (sound on, not paused, 1× speed); audio drift > 0.12 s nudges the clock back onto the audio. */
  let track = null, trackSeq = 0;
  const voiceLog = [];                                  /* { beat, id, kind, at } — lines the player scheduled (tests) */
  const momentLog = [];                                 /* anchored scene moments as they happen (tests) */
  function makeTrack(tl, lines, surface, o = {}) {
    track = { seq: ++trackSeq, tl, lines: lines.map(L => Object.assign({ dur: lineDur(L.id), cards: cardsFor(L.id) }, L)), surface,
      kind: o.kind || '', prefix: o.prefix || '', inline: !!o.inline, card: null, idx: -2, spans: [], beat: state.beat };
    track.lines.forEach(L => voiceLog.push({ beat: state.beat, id: L.id, at: L.at, surface, seq: track.seq }));
    bus.voice.stop();
    guardLineStarts();                                  /* before the next (maybe heavy) frame is measured */
    return track;
  }
  /* say one line now (interaction prompt / feedback / quiz / end). Returns its timeline. */
  function say(id, o = {}) {
    if (!hasLine(id)) return null;
    const t = o.tl || gsap.timeline({ onComplete: o.onDone || null });
    const at = o.at || 0, d = at + lineDur(id);
    makeTrack(t, [{ id, at }], o.surface || 'plate', o);
    if (!o.tl) t.set({}, {}, d + (o.hold ?? .05));
    if (o.inline) { const el = $(o.surface); if (el) el.innerHTML = ''; }
    else if (o.surface && o.surface !== 'plate') {
      const el = $(o.surface);
      if (el) { el.hidden = false; el.className = 'fb say ' + (o.kind || ''); el.innerHTML = o.prefix ? `<b class="say-pre">${esc(o.prefix)}</b>` : ''; }
    }
    /* run the track update NOW (not on the next ticker frame): a reaction whose first word starts < 1 frame into
       its clip ("Correct." at 0.02 s) shows its first card — and starts its audio — in the click's own frame */
    trackTick();
    return t;
  }
  const audioOK = () => !bus.muted && !state.paused && bus.ctx && bus.ctx.state === 'running' && Math.abs(gsap.globalTimeline.timeScale() - 1) < .01;
  function showCard(T, L, c) {
    T.card = c; T.idx = -2;
    const txt = c.text, now = T.tl.time();
    const vc = bus.voice.current;
    captionLog.push({ beat: state.beat, text: txt, line: L.id, card: c.i, surface: T.surface, t: +now.toFixed(3), want: +(L.at + c.start).toFixed(3),
      audio: vc && vc.id === L.id ? +(L.at + vc.pos).toFixed(3) : null });
    cue('caption.pop');
    if (T.surface === 'plate') {
      const p = $('#capText');
      M.caption(p, txt, { karaoke: true });
      T.spans = M.words(p);
      fitScene();
    } else if (T.inline) {
      const el = $(T.surface);
      if (!el) { T.spans = []; return; }
      el.innerHTML = M.fmt(txt);
      T.spans = M.words(el);
      fitScene();
    } else {
      const el = $(T.surface);
      if (!el) { T.spans = []; return; }
      el.hidden = false;
      el.className = 'fb say ' + T.kind;
      el.innerHTML = (T.prefix && c.i === 0 && L === T.lines[0] ? `<b class="say-pre">${esc(T.prefix)}</b> ` : '') + `<span class="say-t">${M.fmt(txt)}</span>`;
      T.spans = M.words(el.querySelector('.say-t'));
      M.feedback(el, T.kind);
      fitScene();
    }
  }
  function trackTick() {
    const T = track;
    if (!T) return;
    const t = T.tl.time();
    let L = null, c = null;
    for (const l of T.lines) for (const k of l.cards) if (t >= l.at + k.start - .06) { L = l; c = k; }
    if (c && c !== T.card) showCard(T, L, c);
    if (c) {
      let idx = -1;
      c.words.forEach((ws, i) => { if (t >= L.at + ws - .02) idx = i; });
      if (t > L.at + L.dur) idx = c.words.length;          /* line finished: every word said */
      if (idx !== T.idx) { T.idx = idx; M.karaoke(T.spans, idx >= c.words.length ? T.spans.length : idx); }
    }
    /* ---- reconcile the audio with the clock
       A line whose clip finished by itself is DONE for this pass and is never started again: after a stall
       (a long main-thread task, or frames starved under load / a hidden tab) the clock can still be inside a
       line the audio has already said in full, and restarting it at the clock's offset replayed its tail —
       once per stall. A done line instead pulls the clock to its end. Only a new track (seek, back / forward,
       replay, a new say()) or the clock going back before the line's start plays it again. */
    if (T.playing) {
      const e = bus.voice.lastEnd;
      if (e && e.seq === T.playing.seq) { if (e.how === 'end') T.playing.L.done = true; T.playing = null; }
    }
    for (const l of T.lines) if (l.done && t < l.at - .05) l.done = false;
    const want = T.lines.find(l => t >= l.at && t < l.at + l.dur - .03);
    const cur = bus.voice.current;
    if (!audioOK()) { if (cur && (bus.muted || Math.abs(gsap.globalTimeline.timeScale() - 1) > .01)) bus.voice.stop(); return; }
    if (!want) { if (cur && T.lines.every(l => l.id !== cur.id)) bus.voice.stop(); return; }
    const off = t - want.at, lineEnd = want.at + want.dur;
    if (want.done) { if (lineEnd - t > .12 && T.tl.isActive()) T.tl.time(Math.min(T.tl.duration(), lineEnd)); return; }
    if (cur && cur.id === want.id) {
      /* never past the line's end: a clip that ran out during a stall (its ended event not handled yet) must
         not drag the clock into the next line, which would then start mid-word */
      const drift = cur.pos - off;
      if (Math.abs(drift) > .12 && T.tl.isActive()) T.tl.time(Math.max(0, Math.min(T.tl.duration(), lineEnd, t + drift)));
    } else if (off < want.dur - .25 && bus.voice.play(want.id, off)) T.playing = { L: want, seq: bus.voice.current.seq };
  }
  /* A line must never START mid-word. The reconciler starts a due line at the clock's offset, so any frame
     that takes 0.1–0.5 s (the heavy first frame of a new beat — killBeat + reset + building the beat's
     timelines + layout — or a GC / busy-CPU stall) used to jump the clock over a line's start and the line
     began 0.1–0.5 s in, clipping its first word (GSAP's lag smoothing only absorbs stalls > 0.5 s). While a
     line start is near (< 0.6 s ahead on the track clock) the lag threshold is tightened to 80 ms, so a long
     frame there advances the clock by one frame (33 ms) instead: the picture continues from where it froze
     and the line starts on time, in sync. Elsewhere GSAP's default (500 ms) stands. */
  const LAG_NEAR = 80, LAG_WINDOW = .6;
  let lagTight = false;
  function guardLineStarts() {
    const T = track;
    let near = false;
    if (T && !state.paused) { const t = T.tl.time(); near = T.lines.some(l => l.at >= t - 1e-3 && l.at - t < LAG_WINDOW); }
    if (near !== lagTight) { lagTight = near; gsap.ticker.lagSmoothing(near ? LAG_NEAR : 500, 33); }
  }

  /* ---------------- the time-warp: a voiced scene beat's choreography follows the narration
     The scene module builds its beat timeline as before (scene seconds). It may declare, per beat,
     `moments: { name: sceneTime }`; the lesson says which WORD each moment lands on
     (`voice.moments: { name: { line, word, n } }`). The scene timeline is paused and its playhead is
     driven from a master timeline through those anchors, piecewise-linear. Slow-downs are capped at
     1.3× and the extra time becomes a hold (at a `rests` point inside the stretch, else just before the
     next moment); after the last moment the scene finishes at <= 1.5× speed; the beat ends 0.6 s after
     the last word (or when the scene's tail is done, if later). */
  function planBeat(B, sceneDur) {
    const gap = B.voice.gap ?? VCFG.gap, tail = B.voice.tail ?? VCFG.tail;
    const mom = (H.moments && H.moments[B.id]) || {};
    const rests = ((H.rests && H.rests[B.id]) || []).slice().sort((a, b) => a - b);
    /* idle spans (scene seconds, nothing on screen moves but ambient loops): the warp may pass through them
       at any speed, so the animated parts around them never have to run faster than MAXFAST */
    const idle = ((H.idle && H.idle[B.id]) || []).map(([a, b]) => [+a, +b]).filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
    const idleIn = (a, b) => idle.reduce((n, [x, y]) => n + Math.max(0, Math.min(b, y) - Math.max(a, x)), 0);
    let t = 0;
    const lines = B.voice.lines.filter(hasLine).map(id => { const L = { id, at: t, dur: lineDur(id) }; t += L.dur + gap; return L; });
    const vAt = ref => { const L = lines.find(l => l.id === ref.line), w = wordStart(ref); return L && w != null ? L.at + w : null; };
    /* gags (joke moments) are anchored exactly like moments: the scene lists their scene time in `moments` */
    const refs = Object.assign({}, B.voice.moments || {}, B.gags || {});
    const all = Object.entries(refs).filter(([k]) => mom[k] != null)
      .map(([k, ref]) => ({ name: k, s: +mom[k], v: vAt(ref), ref, gag: !!(B.gags && B.gags[k]) })).filter(a => a.v != null).sort((a, b) => a.s - b.s);
    let lead = B.voice.lead || 0;
    /* the voice waits (<= 1 s) when the first moment comes later in the scene than its word; the scene's
       opening may run up to LEADRATE (1.1x) so the wait (silence) stays short */
    if (all.length) lead = Math.max(lead, Math.min(MAXLEAD, (all[0].s - idleIn(0, all[0].s)) / LEADRATE - all[0].v));
    lines.forEach(L => { L.at = +(L.at + lead).toFixed(3); });
    all.forEach(a => { a.v = +(a.v + lead).toFixed(3); });
    const anchors = [], dropped = [];
    for (const a of all) { const p = anchors[anchors.length - 1]; if (!p || (a.s > p.s + .02 && a.v > p.v + .02)) anchors.push(a); else dropped.push(a.name); }
    if (dropped.length) console.warn('[reel] ' + B.id + ': moments out of order with the words, ignored: ' + dropped.join(', '));
    const last = lines[lines.length - 1], voiceEnd = last ? last.at + last.dur : 0;
    const lastA = anchors[anchors.length - 1] || { s: 0, v: 0 };
    /* after the last moment the scene plays on at its own speed and the beat ends `tail` after the last word,
       cutting whatever is left. `ends[beat]` = the earliest scene time it may be cut at (default: its end);
       if that can't be reached at <= MAXFAST the beat runs longer. */
    const sFull = Math.max(sceneDur, lastA.s);
    const endsAt = H.ends && H.ends[B.id] != null ? +H.ends[B.id] : sFull;
    const sMin = Math.min(sFull, Math.max(lastA.s, endsAt));
    const avail = Math.max(0, voiceEnd + tail - lastA.v);
    const sCut = Math.min(sFull, Math.max(sMin, lastA.s + avail));
    const need = (sCut - lastA.s) - idleIn(lastA.s, sCut);
    const end = +Math.max(voiceEnd + tail, lastA.v + need / MAXFAST, .5).toFixed(3);
    const pts = [{ s: 0, v: 0 }, ...anchors.filter(a => a.s > 0 && a.v > 0), { s: sCut, v: end }];
    const pieces = [];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], ds = q.s - p.s, dv = q.v - p.v;
      if (ds <= 1e-3) { pieces.push({ hold: true, s: p.s, d: dv }); continue; }
      if (dv > ds * MAXSLOW + 1e-3) {
        /* hold at a declared rest, else a hair BEFORE the next moment so the moment itself lands on its word */
        const r = rests.find(x => x > p.s && x < q.s) ?? Math.max(p.s, q.s - Math.min(.03, ds / 2));
        if (r > p.s) pieces.push({ s0: p.s, s1: r, d: (r - p.s) * MAXSLOW });
        pieces.push({ hold: true, s: r, d: dv - ds * MAXSLOW });
        if (q.s > r) pieces.push({ s0: r, s1: q.s, d: (q.s - r) * MAXSLOW });
      } else if (ds / dv > MAXFAST + 1e-3 && idleIn(p.s, q.s) > 1e-3) {
        /* too fast: the animated parts run at max(1, active/dv) (<= MAXFAST if possible), idle spans take the rest */
        const act = ds - idleIn(p.s, q.s), ra = Math.max(1, act / dv), dIdle = Math.max(0, dv - act / ra), I = ds - act;
        let s = p.s;
        const cuts = [p.s, q.s];
        idle.forEach(([x, y]) => { if (x > p.s && x < q.s) cuts.push(x); if (y > p.s && y < q.s) cuts.push(y); });
        cuts.sort((x, y) => x - y);
        for (let k = 1; k < cuts.length; k++) {
          const a = cuts[k - 1], b = cuts[k];
          if (b - a < 1e-4) continue;
          const isIdle = idleIn(a, b) > (b - a) * .5;
          pieces.push(isIdle ? { s0: a, s1: b, d: dIdle * (b - a) / I, idle: true } : { s0: a, s1: b, d: (b - a) / ra });
          s = b;
        }
      } else pieces.push({ s0: p.s, s1: q.s, d: dv });
    }
    const moving = pieces.filter(x => !x.hold && !x.idle && x.d > 1e-3);
    return { beat: B.id, lead, lines, anchors: anchors.map(a => ({ name: a.name, s: a.s, v: a.v, line: a.ref.line, word: a.ref.word, gag: a.gag })), dropped, voiceEnd, end, sceneDur, sCut, pieces,
      rates: moving.map(x => +((x.s1 - x.s0) / x.d).toFixed(2)),
      maxRate: +Math.max(0, ...moving.map(x => (x.s1 - x.s0) / x.d)).toFixed(3),
      holds: pieces.filter(x => x.hold).map(x => ({ s: +x.s.toFixed(3), d: +x.d.toFixed(3) })) };
  }
  let plan = null;
  /* drive a paused scene timeline (`inner`, scene seconds) from `master` (voice seconds) through plan P, and log
     every anchored moment / gag as it happens (momentLog; `extra` tags e.g. outro moments) */
  function warpOnto(inner, P, master, beatId, extra) {
    P.anchors.forEach(a => inner.call(() => {
      const vc = bus.voice.current, L = vc && P.lines.find(l => l.id === vc.id);
      momentLog.push(Object.assign({ beat: beatId, name: a.name, want: a.v, t: +master.time().toFixed(3), audio: L ? +(L.at + vc.pos).toFixed(3) : null, line: a.line, word: a.word, gag: !!a.gag }, extra || {}));
    }, null, a.s));
    let vt = 0;
    for (const pc of P.pieces) {
      if (!pc.hold && pc.d > 1e-3) master.fromTo(inner, { time: pc.s0 }, { time: pc.s1, duration: pc.d, ease: 'none', immediateRender: false }, vt);
      vt += pc.d;
    }
  }
  function buildVoicedScene(n, B) {
    const inner = gsap.timeline({ paused: true });
    const fn = H.beats[B.id];
    if (fn) fn(inner, ctx);
    plan = planBeat(B, inner.duration());
    const master = gsap.timeline({ onComplete: () => goTo(n + 1) });
    warpOnto(inner, plan, master, B.id);
    master.set({}, {}, plan.end);
    /* chips appear on their words (e.g. "one more clean rep" when Thoma says it) */
    const ch = B.voice.chips || [];
    let firstChip = Infinity;
    ch.forEach((name, i) => {
      const ref = (B.voice.moments || {})[name];
      const L = ref && plan.lines.find(l => l.id === ref.line), w = ref && wordStart(ref);
      if (L && w != null) { master.call(showChip, [i], L.at + w - .05); firstChip = Math.min(firstChip, L.at + w - .05); }
    });
    /* layout.reserve: make room for the chips before they appear, so the drawing eases up first and the
       dock then grows into the freed space (instead of the dock jumping over the art while it eases away) */
    if (LAY.reserve && firstChip < Infinity) master.call(reserveChips, null, Math.max(0, firstChip - RESERVE_LEAD));
    if (!fn && B.chips && !ch.length) master.call(showChips, null, 1);
    makeTrack(master, plan.lines, 'plate');
    return master;
  }

  /* ---------------- chips (quick options that appear in the dock) */
  /* ---------------- gags on interaction lines (scene-beat gags are anchored moments, see planBeat) */
  const gagLog = [];                                    /* { beat, name, line, want, t, audio } — tests */
  const QINTRO_AT = .25, OUTRO_AT = .05;                /* the quiz intro / drag outro line start this far into their timelines */
  function lineOffset(B, id) {
    const V = B.voice || {};
    if (B.kind === 'quiz' && id === V.intro) return QINTRO_AT;
    if ((B.kind === 'tap' || B.kind === 'drag') && id === V.prompt) return V.lead ?? .3;
    if (B.kind === 'end' && (V.lines || []).includes(id)) return V.lead ?? .9;
    return 0;
  }
  /* the drag outro line (voice.done, else outro.line) */
  const outroLine = B => (B && B.kind === 'drag' ? (B.voice && B.voice.done) || (B.outro && B.outro.line) || null : null);
  /* word-anchored moments on INTERACTION lines (tap / drag / quiz / end beats): `voice.moments` refs (any of the
     beat's lines) + `outro.moments` (line defaults to the outro line). Scene beats anchor theirs through the warp. */
  function interMoments(B) {
    const out = {};
    if (!B || B.kind === 'scene') return out;
    Object.entries((B.voice || {}).moments || {}).forEach(([k, r]) => { out[k] = r; });
    const ol = outroLine(B);
    Object.entries((B.outro || {}).moments || {}).forEach(([k, r]) => { out[k] = Object.assign({ line: ol }, r); });
    return out;
  }
  /* gagAt keeps its meaning (seconds from the reaction's / line's start; for the outro line: from the LINE's
     start, add ctx.OUTRO_AT for outro-timeline time — scenes rely on that) */
  function gagAt(name) {
    const B = beatDef(), ref = (B.gags || {})[name];
    if (!ref || !hasLine(ref.line)) return null;
    const w = wordStart(ref);
    return w == null ? null : +(lineOffset(B, ref.line) + w).toFixed(3);
  }
  /* momentAt: time of a gag / interaction moment on the timeline the scene builds it on — the reaction timeline,
     the beat timeline (prompt / quiz intro / end line) or the UNWARPED outro timeline (outro line at OUTRO_AT) */
  function momentAt(name) {
    const B = beatDef(), ref = (B.gags || {})[name] || interMoments(B)[name];
    if (!ref || !hasLine(ref.line)) return null;
    const w = wordStart(ref);
    if (w == null) return null;
    return +((ref.line === outroLine(B) ? OUTRO_AT : lineOffset(B, ref.line)) + w).toFixed(3);
  }
  /* ctx.mark(name) at a key frame: a gag → gagLog; an interaction moment → momentLog (same fields as the warp's) */
  function markGag(name) {
    const B = beatDef(), gref = (B.gags || {})[name], mref = gref ? null : interMoments(B)[name], ref = gref || mref, T = track;
    const L = ref && T && T.lines.find(l => l.id === ref.line), w = ref && hasLine(ref.line) ? wordStart(ref) : null, vc = bus.voice.current;
    const rec = { beat: B.id, name, line: ref ? ref.line : null, want: L && w != null ? +(L.at + w).toFixed(3) : null,
      t: L ? +T.tl.time().toFixed(3) : null, audio: L && vc && vc.id === L.id ? +(L.at + vc.pos).toFixed(3) : null };
    if (mref) momentLog.push(Object.assign(rec, { word: mref.word, gag: false, mark: true }));
    else gagLog.push(rec);
  }
  function showChips(list) {
    const c = $('#chips');
    if (!c) return;
    const items = list || beatDef().chips || [];
    c.innerHTML = items.map((t, i) => `<span class="chip ${UI.chipClasses[i % (UI.chipClasses.length || 1)] || ''}">${UI.chipText(t, i)}</span>`).join('');
    c.hidden = false;
    fitScene();
    M.chipsIn($$('.chip', c));
    items.forEach((_, i) => gsap.delayedCall(i * .55, () => cue(M.chipCue)));
  }
  /* voiced beats: chip i appears on its word; all chips are laid out (hidden) on the first one, so the
     dock grows once instead of three times */
  function showChip(i) {
    const c = $('#chips');
    if (!c) return;
    const items = beatDef().chips || [];
    if (i === 0 || c.hidden || !$$('.chip', c).length) {
      c.innerHTML = items.map((t, k) => `<span class="chip ${UI.chipClasses[k % (UI.chipClasses.length || 1)] || ''}" style="visibility:hidden">${UI.chipText(t, k)}</span>`).join('');
      c.hidden = false;
      fitScene();
    }
    const el = $$('.chip', c)[i];
    if (!el) return;
    el.style.visibility = '';
    M.chipsIn([el]);
    cue(M.chipCue);
  }
  function hideChips() {
    const c = $('#chips');
    if (!c) return;
    M.chipsOut($$('.chip', c), () => { c.hidden = true; chipRes = 0; fitScene(); });
  }

  /* ================================================================ the scene module */
  const ctx = {
    gsap, Draggable, RM, $, $$, stage, lesson, skin, state, theme: skin.theme || {},
    cue, cueAt: (t, name, at, opts) => t.call(cue, [name, opts || {}], at),
    /* continuous sound layers (e.g. 'strain'): call every frame from tick() with the level the
       animation shows right now (0..1); the bus silences it on pause / mute / beat change */
    hold: (name, level) => bus.hold(name, level),
    cap, setCap, capText, fb, dockShow, fitScene, hideChips,
    /* a voiced beat with timed chips shows them on their words; the scene's own call is then ignored */
    showChips: list => { const B = beatDef(); if (voicedScene(B) && (B.voice.chips || []).length) return; showChips(list); },
    /* voice-time of a word in the current beat ({ line, word, n }) — for scenes that want to query it */
    voiceAt: ref => { const L = plan && plan.lines.find(l => l.id === ref.line), w = wordStart(ref); return L && w != null ? L.at + w : null; },
    /* gags on interaction lines: seconds until the gag's word — from the reaction's start for option / token /
       quiz right-wrong lines (the line starts with the reaction), from the beat's start for the prompt, quiz
       intro and end lines (the player starts those at a fixed offset). null if the gag / word is unknown. */
    gagAt: name => gagAt(name),
    /* time of a gag or an interaction-line moment (`voice.moments` / `outro.moments` of a tap / drag / quiz /
       end beat) on the timeline the scene builds it on (the unwarped drag outro: line at OUTRO_AT) — null if unknown */
    momentAt: name => momentAt(name),
    OUTRO_AT,
    /* seconds into a narration line where a word starts ({ line, word, n }) — null if unknown */
    wordAt: (line, word, n) => (hasLine(line) ? wordStart({ line, word, n }) : null),
    /* log a gag's / interaction moment's key frame (call it from the timeline at that frame) — tests compare it
       with the voice clock */
    mark: name => markGag(name),
    amb, ambient, zone, zoneHit,
    goTo: n => goTo(n), next: () => goTo(state.beat + 1),
    get react() { return react; },
    get timeline() { return tl; },
    get tokens() { return tokens; },
    get beat() { return beatDef(); },
    beatIndex: id => BEATS.findIndex(b => b.id === id),
    armDrag: () => armDrag(),
    usingFallback
  };
  const H = sceneDef.create(ctx) || {};
  H.tap = H.tap || {}; H.drag = H.drag || {}; H.quiz = H.quiz || {}; H.beats = H.beats || {};
  const target = () => H.target || beatDef().target || 'the target';
  const tagClass = n => {
    if (Array.isArray(H.tagClasses) && H.tagClasses[n] != null) return H.tagClasses[n];
    if (typeof H.tagClasses === 'function') return H.tagClasses(n, BEATS[n]) || '';
    const cyc = UI.capTagCycle;
    return cyc.length ? cyc[n % cyc.length] : '';
  };

  /* ================================================================ TAP beat */
  function renderTap(B) {
    const p = $('[data-panel="tap"]');
    p.innerHTML = `${ptag('tap', STR.yourTurn)}<button class="skip" data-testid="skip-tap">${esc(STR.skip)}</button>
      <h2>${em(B.prompt, 'tap')}</h2>
      <div class="cards">${B.options.map((op, i) => `<button class="card ${UI.cardClass(i, op)}" data-testid="tap-${op.id}" data-k="${op.id}"><span class="lt">${LETTERS[i]}</span><span class="ct">${esc(op.text)}</span></button>`).join('')}</div>
      <p class="fb" id="tapFb" role="status"></p>`;
    $$('.card', p).forEach(c => c.addEventListener('click', () => onTap(c.dataset.k)));
    $('[data-testid="skip-tap"]', p).addEventListener('click', () => { cue('ui.skip'); onTap(B.options.find(x => x.correct).id, true); });
  }
  function onTap(k, viaSkip) {
    const B = beatDef();
    if (B.kind !== 'tap' || state.tap.done) return;
    const card = $(`.card[data-k="${k}"]`), info = B.options.find(x => x.id === k);
    state.tap.tries.push(k);
    if (react) { if (M.reactFinish || H.reactFinish) react.progress(1); react.kill(); }
    react = gsap.timeline();
    if (H.tap.pre) H.tap.pre(react, k, info);
    const spoken = hasLine(info.line);
    if (!info.correct) {
      card.classList.add('wrong');
      card.disabled = true;
      if (spoken) say(info.line, { surface: '#tapFb', kind: 'bad' });
      else fb($('#tapFb'), info.feedback, 'bad');
      cue('ui.wrong');
      M.cardWrong(card);
      if (H.tap.wrong) H.tap.wrong(k, react, card);
      return;
    }
    state.tap.done = true;
    $$('.card').forEach(c => { c.disabled = true; });
    card.classList.add('right');
    card.disabled = false; card.setAttribute('aria-disabled', 'true');
    $$('.skip').forEach(s => s.classList.remove('on'));
    let wait = B.advanceAfter ?? 3.0;
    if (spoken) { say(info.line, { surface: '#tapFb', kind: 'good', prefix: viaSkip ? (B.skipPrefix || '') : '' }); wait = Math.max(wait, lineDur(info.line) + .45); }
    else fb($('#tapFb'), viaSkip ? (B.skipFeedback || info.feedback) : info.feedback, 'good');
    cue('ui.correct');
    M.cardRight(card);
    if (H.tap.right) H.tap.right(k, react, card, viaSkip);
    const n = state.beat;
    gsap.delayedCall(wait, () => { if (state.beat === n) goTo(n + 1); });
  }

  /* ================================================================ DRAG beat */
  function renderDrag(B) {
    drags.forEach(d => d.kill());
    const p = $('[data-panel="drag"]');
    const icon = tok => (H.tokenIcon ? H.tokenIcon(tok) : null) || { cls: '', html: `<b>${esc(tok.label[0])}</b>` };
    p.innerHTML = `${ptag('drag', STR.yourTurn)}<button class="skip" data-testid="skip-drag">${esc(STR.skip)}</button>
      <h2>${em(B.prompt, 'drag')}</h2>
      <p class="hint" id="dragHint">${esc(tpl(B.hint, { target: target() }))}</p>
      <div class="tokens">${B.tokens.map((tk, i) => { const ic = icon(tk); return `<button class="token ${UI.tokenClass(tk, i)}" data-testid="drag-${tk.id}" data-k="${tk.id}" data-good="${tk.accept ? 1 : 0}"><span class="ico ${ic.cls || ''}">${ic.html}</span><span class="tl">${esc(tk.label)}</span></button>`; }).join('')}</div>
      <p class="fb" id="dragFb" role="status"></p>`;
    tokens = $$('.token', p);
    /* many tokens (> ui.compactTokensOver, default 4): a hook for the skin's compact token layout */
    p.classList.toggle('tok-compact', B.tokens.length > (UI.compactTokensOver ?? 4));
    p.dataset.tokens = String(B.tokens.length);
    drags = tokens.map(tok => Draggable.create(tok, {
      type: 'x,y', dragClickables: true, zIndexBoost: true, minimumMovement: 6,
      onPress() { tok.classList.add('lift'); },
      onRelease() { tok.classList.remove('lift'); },
      onDragStart() { clearSel(); cue('drag.pickup'); M.dragStart(tok); },
      onDrag() { hover(overZone(this.pointerX, this.pointerY, tok)); if (H.drag.move) H.drag.move(this.pointerX, this.pointerY, tok); },
      onDragEnd() {
        const over = overZone(this.pointerX, this.pointerY, tok);
        hover(false);
        if (H.drag.end) H.drag.end(tok);
        if (over) dropToken(tok, false);
        else M.tokenHome(tok);
      },
      onClick() { selectToken(tok); }
    })[0]);
    drags.forEach(d => d.disable());
    tokens.forEach(tok => tok.addEventListener('click', e => { if (e.detail === 0) selectToken(tok); }));
    $('[data-testid="skip-drag"]', p).addEventListener('click', () => { cue('ui.skip'); skipDrag(); });
    $('#dragFb').textContent = ''; $('#dragFb').className = 'fb';
  }
  function overZone(px, py, tok) {
    const zh = zoneHit();
    if (!zh) return false;
    const r = zh.getBoundingClientRect(), pad = 14;
    const inR = (x, y) => x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
    if (inR(px, py)) return true;
    const t = tok.getBoundingClientRect();
    return inR(t.left + t.width / 2, t.top + t.height / 2);
  }
  function hover(on) {
    if (on === hovering) return;
    hovering = on;
    if (H.drag.hover) H.drag.hover(on);
  }
  function selectToken(tok) {
    if (beatDef().kind !== 'drag' || state.drag.done || tok.classList.contains('used')) return;
    if (selected === tok) { clearSel(); return; }
    clearSel();
    selected = tok;
    tok.classList.add('sel');
    $('#dragHint').textContent = tpl(beatDef().hintSelected, { target: target() });
    M.selectNudge(tok);
    if (H.drag.select) H.drag.select(tok);
    cue('ui.tap');
  }
  function clearSel() {
    if (selected) selected.classList.remove('sel');
    selected = null;
    const B = beatDef(), h = $('#dragHint');
    if (h && B.kind === 'drag') h.textContent = tpl(B.hint, { target: target() });
    if (H.drag.clear) H.drag.clear();
  }
  function zoneActivate() {
    const B = beatDef();
    if (B.kind !== 'drag' || state.drag.done) return;
    if (!selected) { fb($('#dragFb'), tpl(B.hintPickFirst, { target: target() }), ''); return; }
    const tok = selected;
    clearSel();
    dropToken(tok, true);
  }
  function dropToken(tok, viaTap) {
    const B = beatDef(), k = tok.dataset.k, good = tok.dataset.good === '1';
    const zh = zoneHit();
    if (!zh) return;
    const zr = zh.getBoundingClientRect(), tr = tok.getBoundingClientRect();
    const cx = gsap.getProperty(tok, 'x'), cy = gsap.getProperty(tok, 'y');
    const dx = zr.left + zr.width / 2 - (tr.left + tr.width / 2), dy = zr.top + zr.height * .5 - (tr.top + tr.height / 2);
    const tk = B.tokens.find(x => x.id === k);
    if (good) {
      if (state.drag.delivered.includes(k)) return;
      state.drag.delivered.push(k);
      const idx = state.drag.delivered.length - 1;
      drags[tokens.indexOf(tok)].disable();
      tok.classList.add('used');
      M.acceptFly(tok, { x: cx + dx, y: cy + dy }, viaTap, () => arrive(k, idx, tok, tk));
    } else {
      state.drag.bounces++;
      M.reject(tok, { cx, cy, dx, dy, viaTap }, () => {
        cue('drag.drop.reject');
        if (hasLine(tk.line)) say(tk.line, { surface: '#dragFb', kind: 'bad' });
        else fb($('#dragFb'), tk.feedback, 'bad');
        if (H.drag.reject) H.drag.reject(tok, k);
      });
    }
  }
  function arrive(k, idx, tok, tk) {
    if (H.drag.accept) H.drag.accept(k, idx, tok);
    else cue('drag.drop.ok');
    if (!state.drag.skipping) { if (hasLine(tk.line)) say(tk.line, { surface: '#dragFb', kind: 'good' }); else fb($('#dragFb'), tk.feedback, 'good'); }
    const need = beatDef().tokens.filter(x => x.accept).length;
    if (state.drag.delivered.length === need && !state.drag.done) finishDrag();
  }
  function finishDrag() {
    const B = beatDef(), n = state.beat;
    state.drag.done = true;
    drags.forEach(d => d.disable());
    clearSel();
    stage.classList.remove('dragmode');
    const z = zone(); if (z) z.setAttribute('tabindex', '-1');
    $$('.skip').forEach(s => s.classList.remove('on'));
    if (H.drag.finish) H.drag.finish();
    const doneLine = outroLine(B);
    if (hasLine(doneLine)) {
      /* voiced: let the last supply's line finish, then the crew line on the caption plate */
      const left = track && track.surface === '#dragFb' ? Math.max(0, track.tl.duration() - track.tl.time()) : 0;
      gsap.delayedCall(Math.max(M.dragFinish[0], left + .15), () => {
        if (state.beat !== n) return;
        cue('success');
        dockShow('caption');
        const out = gsap.timeline({ onComplete: () => goTo(n + 1) });
        state.drag.outro = out;
        const oKey = B.id + '.outro';
        if (H.drag.outro && H.moments && H.moments[oKey]) {
          /* WARPED outro (opt-in: the scene lists `moments['<beat>.outro']` in scene seconds): the scene builds
             its outro on a paused timeline and the player drives it through the outro line's words, exactly like
             a voiced scene beat — moments and gags on the outro line land on their words and are logged */
          const inner = gsap.timeline({ paused: true });
          H.drag.outro(inner, { warped: true });
          const refs = interMoments(B), gags = {};
          Object.keys(refs).forEach(k => { if (refs[k].line !== doneLine) delete refs[k]; });
          Object.entries(B.gags || {}).forEach(([k, g]) => { if (g.line === doneLine) gags[k] = g; });
          plan = planBeat({ id: oKey, kind: 'outro', voice: { lines: [doneLine], moments: refs, lead: OUTRO_AT, gap: 0, tail: .4 }, gags }, inner.duration());
          warpOnto(inner, plan, out, B.id, { outro: true });
          makeTrack(out, plan.lines, 'plate');
          trackTick();
          out.set({}, {}, Math.max(2.4, plan.end));
          return;
        }
        say(doneLine, { surface: 'plate', at: OUTRO_AT, tl: out });
        if (H.drag.outro) H.drag.outro(out);
        out.set({}, {}, Math.max(2.4, OUTRO_AT + lineDur(doneLine) + .4));
      });
      return;
    }
    const [t1, t2] = M.dragFinish;
    gsap.delayedCall(t1, () => { fb($('#dragFb'), B.doneFeedback, 'good'); cue('success'); });
    gsap.delayedCall(t2, () => {
      dockShow('caption');
      const out = gsap.timeline({ onComplete: () => goTo(n + 1) });
      state.drag.outro = out;
      if (B.outro && B.outro.text) out.call(setCap, [B.outro.text, {}], .05);
      if (H.drag.outro) H.drag.outro(out);
      out.set({}, {}, (B.outro && B.outro.duration) || 3.6);
    });
  }
  function armDrag() {
    stage.classList.add('dragmode');
    const z = zone(); if (z) z.setAttribute('tabindex', '0');
    drags.forEach((d, i) => { if (!tokens[i].classList.contains('used')) { d.enable(); d.update(); } });
    if (H.drag.arm) H.drag.arm();
  }
  function skipDrag() {
    const B = beatDef();
    if (B.kind !== 'drag' || state.drag.done) return;
    state.drag.skipping = true;
    clearSel();
    /* Skip = an intentional quick delivery: whatever line is sounding is cut, the remaining supplies fly in one
       after another with their own SFX (no voice lines), then the crew line follows once the last one landed */
    track = null; bus.voice.stop();
    fb($('#dragFb'), B.skipFeedback, 'good');
    tokens.filter(t => t.dataset.good === '0').forEach(t => M.nudge(t));
    tokens.filter(t => t.dataset.good === '1' && !t.classList.contains('used'))
      .forEach((tok, i) => gsap.delayedCall(.3 + i * .42, () => dropToken(tok, true)));
  }

  /* ================================================================ QUIZ beat */
  const QUIZ = lesson.quiz || [];
  function renderQ(i) {
    state.quiz.i = i;
    const Q = QUIZ[i];
    $('#qCount').textContent = `${i + 1} of ${QUIZ.length}`;
    $('#qText').textContent = Q.q;
    $('#qOpts').innerHTML = Q.options.map((op, j) =>
      `<button class="opt" data-testid="quiz-${i + 1}-${j}" data-j="${j}"><span class="mk">${LETTERS[j]}</span><span>${esc(op)}</span></button>`).join('');
    $('#qWhy').hidden = true;
    $('#qSay').innerHTML = ''; $('#qWhyL').hidden = false;
    $('#qNext').hidden = true;
    $('#qNext').textContent = i < QUIZ.length - 1 ? STR.nextQ : STR.toEnd;
    $$('#qOpts .opt').forEach(b => b.addEventListener('click', () => answer(i, +b.dataset.j)));
    $('#qScroll').scrollTop = 0;
    if (H.quiz.render) H.quiz.render(i);
    M.quizIn(['#qText', ...$$('#qOpts .opt')]);
    fitScene();
  }
  function answer(i, j) {
    const key = 'q' + (i + 1);
    if (beatDef().kind !== 'quiz' || state.quiz[key] !== null) return;
    const Q = QUIZ[i];
    state.quiz[key] = j;
    const ok = j === Q.answer;
    $$('#qOpts .opt').forEach((b, n) => {
      b.disabled = true;
      if (n === Q.answer) { b.classList.add('right'); b.querySelector('.mk').textContent = '✓'; M.quizMark(b, 'circ'); }
      else if (n === j) { b.classList.add('wrong'); b.querySelector('.mk').textContent = '✕'; M.quizMark(b, 'strike'); }
      else b.classList.add('gone');
    });
    const qv = beatDef().voice || {}, ql = ok ? qv.right : qv.wrong;
    const spoken = hasLine(ql);
    $('#qWhyT').textContent = (spoken ? '' : (ok ? STR.right : STR.notQuite)) + Q.why;   /* voiced: Thoma says "Correct…" / "Not quite…" above the why */
    $('#qWhy').hidden = false;
    $('#qNext').hidden = false;
    /* voiced: "Correct…" / "Not quite. Here's why." is said inline at the start of the why box (no extra row) */
    if (spoken) { $('#qWhyL').hidden = true; say(ql, { surface: '#qSay', kind: ok ? 'good' : 'bad', inline: true }); }
    M.reveal(['#qWhy', '#qNext']);
    cue(ok ? 'quiz.correct' : 'quiz.wrong');
    if (H.quiz.answer) H.quiz.answer(i, j, ok);
    fitScene();
    const sc = $('#qScroll');
    requestAnimationFrame(() => sc.scrollTo({ top: sc.scrollHeight, behavior: RM ? 'auto' : 'smooth' }));
  }
  $('#qNext').addEventListener('click', () => {
    if (state.quiz.i < QUIZ.length - 1) renderQ(state.quiz.i + 1);
    else goTo(state.beat + 1);
  });

  /* ================================================================ player */
  function killBeat() {
    gsap.globalTimeline.getChildren(false, true, true).forEach(c => { if (!ambient.has(c)) c.kill(); });
    react = null;
    track = null; plan = null;
    if (H.onKill) H.onKill();
  }
  function runBeat(n, B, t) {
    const fn = H.beats[B.id];
    if (fn) { fn(t, ctx); return; }
    /* data-only beat: captions (and chips) straight from the lesson file */
    (B.captions || []).forEach((c, i) => cap(t, c.at ?? i * 3, i));
    if (B.chips && B.chipsAt != null) t.call(showChips, null, B.chipsAt);
    if (B.chips && B.chipsHideAt != null) t.call(hideChips, null, B.chipsHideAt);
    if (B.kind === 'drag') t.call(armDrag, null, .6);
    if (B.kind === 'scene') {
      const last = Math.max(0, ...(B.captions || []).map(c => c.at || 0));
      t.set({}, {}, B.duration || last + 3);
    }
  }
  function goTo(n) {
    n = Math.max(0, Math.min(N - 1, Number(n) | 0));
    if (H.before) H.before(n, state.beat);
    if (!state.started) { state.started = true; stage.classList.remove('is-start'); }
    if (state.paused) { state.paused = false; gsap.globalTimeline.resume(); stage.classList.remove('paused'); bus.resume(); }
    killBeat();
    capMaxH = 0; chipRes = 0;
    if (selected) clearSel();
    hovering = false;
    const prevBeat = state.beat;
    const B = BEATS[n];
    state.beat = n;
    state.ended = B.kind === 'end';
    if (B.kind === 'tap') { state.tap = { tries: [], done: false }; renderTap(B); }
    if (B.kind === 'drag') { state.drag = { delivered: [], bounces: 0, done: false, outro: null, skipping: false }; renderDrag(B); }
    if (B.kind === 'quiz') { state.quiz = { i: 0 }; QUIZ.forEach((_, i) => { state.quiz['q' + (i + 1)] = null; }); }
    drags.forEach(d => d.disable());
    stage.classList.remove('dragmode');
    const z = zone(); if (z) z.setAttribute('tabindex', '-1');
    $$('.skip').forEach(s => s.classList.remove('on'));
    gsap.set('#dock .panel', { clearProps: 'opacity,transform' });
    const chips = $('#chips');
    if (chips) { chips.hidden = true; const cs = $$('.chip', chips); if (cs.length) gsap.set(cs, { clearProps: 'all' }); }
    tl = null;
    if (H.reset) H.reset(n, B);
    const tag = $('#capTag');
    tag.textContent = B.label;
    tag.className = (UI.tag + ' ' + tagClass(n)).trim();
    if (B.kind === 'tap') dockShow('tap');
    else if (B.kind === 'drag') dockShow('drag');
    else if (B.kind === 'quiz') dockShow('quiz');
    else if (B.kind === 'end') dockShow('end');
    else { $('#capText').innerHTML = ''; dockShow('caption'); }
    const qIntro = B.kind === 'quiz' && B.voice && hasLine(B.voice.intro);
    if (qIntro) { $('#capText').innerHTML = ''; dockShow('caption'); }   /* voiced quiz: the intro line on the plate, then the questions */
    else if (B.kind === 'quiz') renderQ(0);
    if (isInter(B)) startSkip();
    bus.beat(n, B);
    if (prevBeat >= 0) cue('transition', { intensity: n === prevBeat + 1 ? 1 : .8 });
    cue('beat.enter', { beat: B.id });
    if (LAY.reserve && voicedScene(B)) {
      capMaxH = measureCaps((B.voice.lines || []).filter(hasLine).flatMap(id => cardsFor(id).map(c => c.text)));
      fitScene();
    }
    if (voicedScene(B)) tl = buildVoicedScene(n, B);
    else {
      tl = gsap.timeline({ onComplete: B.kind === 'scene' ? () => goTo(n + 1) : null });
      runBeat(n, B, tl);
    }
    const V = B.voice || {};
    if (B.kind === 'tap' && hasLine(V.prompt)) say(V.prompt, { surface: '#tapFb', at: V.lead ?? .3, kind: '' });
    if (B.kind === 'drag' && hasLine(V.prompt)) say(V.prompt, { surface: '#dragFb', at: V.lead ?? .3, kind: '' });
    if (qIntro) say(V.intro, { surface: 'plate', at: QINTRO_AT, hold: .35, onDone: () => { if (state.beat === n) { dockShow('quiz'); renderQ(0); } } });
    if (B.kind === 'end' && (V.lines || []).some(hasLine)) say(V.lines.find(hasLine), { surface: '#endSay', at: V.lead ?? .9 });
    if (H.after) H.after(n, B);
    updateControls();
  }
  function setPaused(p) {
    const B = state.beat >= 0 ? BEATS[state.beat] : null;
    if (!state.started || !B || isInter(B) || B.kind === 'end') p = false;
    if (p === state.paused) return;
    state.paused = p;
    if (p) { gsap.globalTimeline.pause(); bus.pause(); } else { gsap.globalTimeline.resume(); bus.resume(); }
    stage.classList.toggle('paused', p);
    updateControls();
  }
  function updateControls() {
    const b = state.beat, B = b >= 0 ? BEATS[b] : null, inter = B && (isInter(B) || B.kind === 'end');
    stage.classList.toggle('playing', state.started && !state.paused && !inter);
    const pb = $('#playBtn');
    pb.setAttribute('aria-label', !state.started ? 'Play' : state.paused ? 'Resume' : 'Pause');
    pb.setAttribute('aria-disabled', state.started && inter ? 'true' : 'false');
    $('#backBtn').setAttribute('aria-disabled', !state.started || b <= 0 ? 'true' : 'false');
    $('#fwdBtn').setAttribute('aria-disabled', !state.started || b >= N - 1 ? 'true' : 'false');
  }
  function progressTick(time, dt) {
    if (H.tick) H.tick(time, dt);
    trackTick();
    guardLineStarts();
    bus.tick();
    const b = state.beat, B = b >= 0 ? BEATS[b] : null;
    let cur = 0;
    if (!B) cur = 0;
    else if (B.kind === 'tap') cur = state.tap.done ? 1 : 0;
    else if (B.kind === 'drag') {
      const need = B.tokens.filter(x => x.accept).length || 1;
      cur = state.drag.outro ? .6 + .4 * state.drag.outro.progress() : state.drag.delivered.length / need * .6;
    } else if (B.kind === 'quiz') cur = QUIZ.reduce((a, _, i) => a + (state.quiz['q' + (i + 1)] != null ? 1 : 0), 0) / (QUIZ.length || 1);
    else if (B.kind === 'end') cur = 1;
    else if (tl) cur = tl.progress();
    segFills.forEach((s, i) => {
      const v = M.quantize(i < b ? 1 : i > b ? 0 : cur);
      if (s._v !== v) { s._v = v; s.style.transform = `scaleX(${v})`; }
    });
  }
  gsap.ticker.add(progressTick);

  /* ---------------- controls */
  const play = () => { if (!bus.muted) bus.unlock(); goTo(0); };
  $('#startBtn').addEventListener('click', play);
  $('#playBtn').addEventListener('click', () => { if (!state.started) play(); else setPaused(!state.paused); });
  $('#backBtn').addEventListener('click', () => goTo(state.beat - 1));
  $('#fwdBtn').addEventListener('click', () => goTo(state.beat + 1));
  $('#replayBtn').addEventListener('click', () => goTo(0));
  $('#endReplay').addEventListener('click', () => goTo(0));
  const box = $('#sceneBox');
  box.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('[data-testid="drop-zone"]')) { zoneActivate(); return; }
    if (state.started) setPaused(!state.paused);
  });
  box.addEventListener('keydown', e => {
    if (!e.target.closest || !e.target.closest('[data-testid="drop-zone"]')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); zoneActivate(); }
  });
  $('#plate').addEventListener('click', () => { if (state.started) setPaused(!state.paused); });
  $('#soundBtn').addEventListener('click', () => {
    const on = bus.muted;                               // currently muted → turning on
    bus.setMuted(!on);
    if (on) bus.unlock();
    const b = $('#soundBtn');
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Sound is on. Turn sound off' : 'Sound is off. Turn sound on');
    if (on) cue('ui.toggle');
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest('button, a, [role="button"]')) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); if (!state.started) play(); else setPaused(!state.paused); }
    else if (e.key === 'ArrowRight' && state.started) goTo(state.beat + 1);
    else if (e.key === 'ArrowLeft' && state.started) goTo(state.beat - 1);
  });

  /* ---------------- boot */
  if (H.boot) H.boot();
  if (H.ambient) H.ambient();
  dockShow('start');
  updateControls();
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('noanim')));

  /* Every method returns PLAIN data (numbers / undefined), never a GSAP object: Playwright's page.evaluate
     serialises whatever comes back, and a timeline drags the whole GSAP graph along (minutes, then the lock
     watchdog). Use reel.seek(t) instead of `reel.timeline.time(t)` in preview scripts. */
  const api = {
    get beat() { return state.beat; },
    goTo: n => { goTo(n); return state.beat; },
    /* jump the current beat's timeline to t (its own seconds; voiced scene beats: voice seconds) → the time */
    seek: t => { if (tl) { tl.time(+t || 0, false); trackTick(); return +tl.time().toFixed(3); } return null; },
    state,
    get timeline() { return tl; },
    setPaused: p => { setPaused(p); return state.paused; },
    lesson, skin: skin.id, usingFallback,
    bus,
    cues: bus.log,
    captions: captionLog,
    /* voice (tests / debugging) */
    get voicePlan() { return plan; },
    get track() { return track ? { seq: track.seq, surface: track.surface, time: track.tl.time(), lines: track.lines.map(l => ({ id: l.id, at: l.at, dur: l.dur })) } : null; },
    voiceLog, momentLog, gagLog,
    /* load retries / failures (narration fetches): [{ at, tag, level: 'retry'|'fail', msg }] — never silent */
    get issues() { return RE.issues || []; },
    get ambientTimelines() { return [...ambient]; },
    voiceLines: VLIB,
    cardsFor: id => (hasLine(id) ? cardsFor(id) : null)
  };
  window.reel = api;
  return api;
};
})();
