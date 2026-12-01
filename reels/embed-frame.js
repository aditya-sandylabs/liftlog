/* LiftLog live reels — EMBED BRIDGE, frame side (runs inside embed.html, which the app puts in an iframe).

   Why an iframe: a skin's CSS styles html/body and sizes #stage to 100vw × 100dvh, uses class names the app
   also uses (.card .chip .btn .token .panel), the player keys everything on global ids, adds document/window
   listeners and killBeat() kills every GSAP tween on the page. Inside its own document all of that is
   harmless, so player.js needs no changes. The host side is embed.js (ES module).

   URL: embed.html?lesson=<lesson id>&skin=<style>&token=<host token>
   Messages to the host (window.parent.postMessage, same origin only), all { source:'liftlog-reel', token, type, … }:
     ready  { beats, quiz:[{q, options}] }        player is on its start screen
     start  {}                                     the viewer pressed Play
     beat   { beat, id, kind, total }              a beat began
     quiz   { answers:[int|null] }                 a quiz answer changed (index into the reel quiz options)
     end    {}                                     the end card is showing
     read   {}                                     the viewer tapped the end card's "Read instead"
     error  { message }                            the lesson / skin could not load
   Host → frame (direct calls, same origin): window.ReelEmbedFrame.freeze() · thaw() · teardown() · api */
(() => {
'use strict';
const q = new URLSearchParams(location.search);
const lessonId = (q.get('lesson') || '').replace(/[^a-z0-9-]/gi, '');
const skinId = (q.get('skin') || '').replace(/[^a-z0-9-]/gi, '');
const token = (q.get('token') || '').replace(/[^a-z0-9-]/gi, '');
const post = (type, data) => {
  if (window.parent === window) return;
  try { window.parent.postMessage(Object.assign({ source: 'liftlog-reel', token, type }, data || {}), location.origin); } catch (e) { /* host gone */ }
};
const load = (tag, attrs) => new Promise((ok, no) => {
  const el = document.createElement(tag);
  Object.assign(el, attrs);
  el.onload = ok; el.onerror = () => no(new Error('could not load ' + (attrs.src || attrs.href)));
  document.head.appendChild(el);
});

let api = null, torn = false, frozen = false;
const last = { started: false, beat: -2, answers: '' };

function watch() {
  if (!api || torn) return;
  const s = api.state, beats = api.lesson.beats, QZ = api.lesson.quiz || [];
  if (s.started && !last.started) { last.started = true; post('start'); }
  if (s.beat !== last.beat) {
    last.beat = s.beat;
    const B = beats[s.beat];
    if (B) post('beat', { beat: s.beat, id: B.id, kind: B.kind, total: beats.length });
    if (B && B.kind === 'end') post('end');
  }
  const B = beats[s.beat];
  if (B && B.kind === 'quiz') {
    const answers = QZ.map((_, i) => (Number.isInteger(s.quiz['q' + (i + 1)]) ? s.quiz['q' + (i + 1)] : null));
    const key = answers.join(',');
    if (key !== last.answers) { last.answers = key; if (answers.some(a => a !== null)) post('quiz', { answers }); }
  } else last.answers = '';
}

/* the end card's "Read instead" (an <a href="#read">) goes to the host instead of the hash */
function onClick(e) {
  const a = e.target && e.target.closest && e.target.closest('[data-testid="read-instead"]');
  if (!a) return;
  e.preventDefault(); e.stopPropagation();
  freeze();
  post('read');
}

/* Stop everything audible while the reel can't be seen (tab hidden, Learn view hidden, scrolled away).
   On a scene beat the player's own pause is used, so the reel waits on "Paused · tap to play"; on the
   start screen / interaction beats (which the player never pauses) GSAP + audio are frozen and thawed. */
function freeze() {
  if (!api || torn || frozen) return;
  const was = api.state.paused;
  if (was) return;                                  /* the viewer already paused it */
  api.setPaused(true);
  if (api.state.paused) { frozen = 'player'; return; }
  gsap.globalTimeline.pause();
  api.bus.pause();
  frozen = 'hard';
}
function thaw() {
  if (!api || torn) return;
  if (frozen === 'hard') { gsap.globalTimeline.resume(); api.bus.resume(); }
  frozen = false;                                   /* a player-paused reel stays paused until the viewer taps */
}
function onVisibility() { if (document.hidden) freeze(); }

/* Synchronous cleanup before the host removes the iframe: stop every sound, close the AudioContext,
   kill Draggables and every GSAP timeline, stop the ticker, drop our listeners and the DOM. */
function teardown() {
  if (torn) return { ok: true, again: true };
  torn = true;
  const out = { ok: true, ctx: 'none' };
  document.removeEventListener('click', onClick, true);
  document.removeEventListener('visibilitychange', onVisibility);
  try {
    if (window.gsap) gsap.ticker.remove(watch);
    if (api) {
      const bus = api.bus;
      try { bus.voice.stop(); } catch (e) { /* */ }
      try { bus.music.stop(); } catch (e) { /* */ }
      try { bus.pause(); } catch (e) { /* */ }
      const c = bus.ctx;
      if (c && c.state !== 'closed') { out.ctx = 'closing'; c.close().catch(() => {}); }
    }
    if (window.Draggable) document.querySelectorAll('.token').forEach(el => { const d = window.Draggable.get(el); if (d) d.kill(); });
    if (window.gsap) {
      gsap.globalTimeline.getChildren(true, true, true).forEach(t => t.kill());
      gsap.globalTimeline.clear();
      gsap.ticker.sleep();
    }
  } catch (e) { out.ok = false; out.error = String(e && e.message || e); }
  if (document.body) document.body.replaceChildren();
  api = null;
  return out;
}

window.ReelEmbedFrame = { freeze, thaw, teardown, get api() { return api; }, get frozen() { return frozen; }, get torn() { return torn; } };

(async () => {
  const boot = document.getElementById('reelBoot');
  try {
    if (!lessonId || !skinId) throw new Error('missing ?lesson= or ?skin=');
    if (!window.gsap || !window.ReelEngine) throw new Error('engine scripts did not load');
    const lesson = await fetch(`lesson-${lessonId}.json`).then(r => { if (!r.ok) throw new Error('no lesson file for ' + lessonId); return r.json(); });
    await load('link', { rel: 'stylesheet', href: `skins/${skinId}/skin.css` });
    await load('script', { src: `skins/${skinId}/skin.js` });
    const skin = ReelEngine.skins[skinId];
    if (!skin) throw new Error('unknown skin ' + skinId);
    if ((skin.scenes || []).includes(lessonId)) {
      /* SCENE KIT hook (see engine/KIT-NEEDS.md): the skin's reusable parts load before its scene */
      for (const k of skin.kit || []) await load('script', { src: `skins/${skinId}/${k}` });
      await load('script', { src: `skins/${skinId}/scenes/${lessonId}.js` });
    }
    const voice = await ReelEngine.loadVoice(lesson);   /* word timings only; the mp3s load after the sound-on tap */
    if (torn) return;
    if (boot) boot.remove();
    api = ReelEngine.start({ lesson, skin: skinId, voice });
    document.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onVisibility);
    gsap.ticker.add(watch);
    post('ready', { beats: lesson.beats.length, quiz: (lesson.quiz || []).map(x => ({ q: x.q, options: x.options.slice() })) });
  } catch (e) {
    const m = String(e && e.message || e);
    if (boot) boot.textContent = 'Could not start this lesson.';
    console.warn('[reel embed] ' + m);
    post('error', { message: m });
  }
})();
})();
