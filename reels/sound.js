/* LiftLog live reels — SOUND CUE BUS.
   Skins and the player never make sound directly. They emit NAMED cues (see CUES.md):
       ctx.cue('obj.stamp', { intensity: 1 })
   inside GSAP timeline callbacks, so sound stays in sync with the motion that caused it.
   The bus logs every cue (window.reel.cues; on-screen with ?debug=cues) and, when sound is on,
   hands it to the active SOUND KIT. A kit maps cue names to sounds (WebAudio synth functions or
   audio-sprite segments). Unknown cues are silent no-ops.

   Beyond one-shot cues the bus runs:
     • LAYERS — continuous sounds whose level follows the animation every frame:
           ctx.hold('strain', 0..1)   (the scene's tick() reads the lift × the tension meter)
       Kits supply the loop; the bus sets its level, silences it on pause, mute and beat change. Since the
       Dec 2026 strain redesign the loop is quiet and low at ONE pitch (no climb with tension), and the bus
       finds the PEAK of each lift on the same level curve (it stops rising, or starts falling) and plays the
       kit's short peak creak there once (kit.accent('strain')) — scenes need no extra cue.
     • AMBIENCE — 'ambient.*' cues switch a quiet looping bed (night crickets, day room, …).
     • MUSIC BED — one loop per kit (or lesson.music), WebAudio so it loops gaplessly. It DUCKS:
           voice      → 15 %            (bus.duck('voice', .15) while a narration line sounds; was 25 % until
                                         Dec 2026 — Aditya found the bed too loud under Thoma)
           key SFX    → per-kit table   (kit.duck: { 'fanfare': [level, seconds] })
           strain     → dips while the lift strains, so the effort reads
           interaction beats (tap / drag / quiz) → 45 % + low-pass "thinking" filter; end card 60 %
     • VOICE — narration lines as decoded WebAudio buffers (bus.voice.play(id, offset)); the player
       decides when (its timeline is the clock), the bus ducks music to 15 % and SFX a little under it.
   Gains: master · sfx · music · voice · ambience. Muted by default. Audio unlock happens on a user
   gesture. Pausing the reel suspends the AudioContext, so every sound (tails, loops, music)
   freezes exactly where the picture freezes and resumes from there. */
(() => {
'use strict';
const RE = window.ReelEngine = window.ReelEngine || {};
RE.kits = RE.kits || {};
RE.registerKit = (id, factory) => { RE.kits[id] = factory; };

/* Load problems are never silent: every retry and every final failure goes into ReelEngine.issues (also
   window.reel.issues) — { at, tag, level, msg }. Final failures also warn on the console as "[reel] …" /
   "[sound] …" (the real-time verifiers fail on those); retries that then succeed only log "[reel-net] …". */
RE.issues = RE.issues || [];
RE.note = RE.note || ((tag, msg) => { RE.issues.push({ at: +(performance.now() / 1000).toFixed(3), tag, level: 'retry', msg }); console.info(`[reel-net] ${msg}`); });
RE.issue = RE.issue || ((tag, msg) => { RE.issues.push({ at: +(performance.now() / 1000).toFixed(3), tag, level: 'fail', msg }); console.warn(`[${tag}] ${msg}`); });
/* fetch with retries for transient failures (network error, 5xx, 408, 429): 2 retries after 0.25 s and 0.75 s.
   A 404 or other 4xx is permanent and fails at once. Resolves to the ok Response or throws the last error. */
RE.fetchRetry = RE.fetchRetry || (async (url, what, backoff = [250, 750]) => {
  let last = null;
  for (let i = 0; ; i++) {
    let transient = true;
    try {
      const r = await fetch(url);
      if (r.ok) return r;
      transient = r.status >= 500 || r.status === 408 || r.status === 429;
      last = new Error('HTTP ' + r.status);
    } catch (e) { last = e; }
    if (!transient || i >= backoff.length) throw last;
    RE.note('net', `${what}: ${last.message}, retry ${i + 1}/${backoff.length} in ${backoff[i]} ms`);
    await new Promise(ok => setTimeout(ok, backoff[i]));
  }
});

/* The fixed cue vocabulary. Keep in step with CUES.md. Emitting a name outside this list logs a
   console warning in debug mode, so typos are caught while building a skin. */
RE.CUES = [
  'ui.toggle', 'ui.tap', 'ui.correct', 'ui.wrong', 'ui.skip',
  'beat.enter', 'transition', 'caption.pop', 'caption.type',
  'obj.pop', 'obj.hop', 'obj.tick', 'obj.land', 'obj.whoosh', 'obj.swipe', 'obj.stamp', 'obj.impact', 'obj.hit', 'obj.draw',
  'obj.strain', 'obj.release', 'obj.build', 'obj.flip', 'obj.scribble', 'obj.erase', 'obj.sparkle',
  'char.hum', 'char.no', 'char.sleep', 'char.wobble', 'meter.max', 'meter.step',
  'drag.pickup', 'drag.drop.ok', 'drag.drop.reject',
  'success', 'fanfare', 'sting.hook', 'sting.reveal', 'quiz.correct', 'quiz.wrong',
  'ambient.night', 'ambient.day'
];
/* continuous layers (driven by ctx.hold(name, level) every frame — not cues) */
RE.LAYERS = ['strain'];

RE.createSoundBus = function createSoundBus(opts = {}) {
  const debug = !!opts.debug;
  const now = () => performance.now();
  const t0 = now();
  const beatInfo = opts.beatInfo || (() => ({ beat: -1, id: '', time: 0 }));
  const known = new Set(RE.CUES);
  const log = [];
  const gains = { master: 1, sfx: 1, music: .5, voice: 1, ambience: .6, level: 1 };   /* level = kit make-up gain before the output limiter */
  const DUCK_VOICE = .15;                              /* music bed under the narration (was .25; Dec 2026 mix change) */
  const VOICE_TRIM = .84;                               /* -1.5 dB into the limiter: peaks stay under its threshold+make-up */
  let muted = true, paused = false, ctx = null, nodes = null, kit = null, mode = 'start';

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      nodes = { master: ctx.createGain(), sfx: ctx.createGain(), amb: ctx.createGain(), mus: ctx.createGain(),
        duck: ctx.createGain(), lp: ctx.createBiquadFilter(), level: ctx.createGain(), limit: ctx.createDynamicsCompressor(),
        voice: ctx.createGain(), sfxDuck: ctx.createGain(), meter: ctx.createAnalyser() };
      /* output limiter: transparent below -3 dBFS, holds the peaks of a loud kit mix near -1 dBFS (the
         compressor's automatic make-up adds ~1.7 dB). Kits raise gains.level to reach ~-16 LUFS. */
      const L = nodes.limit; L.threshold.value = -3; L.knee.value = 0; L.ratio.value = 20; L.attack.value = 0; L.release.value = .12;   /* attack 0 + the built-in 6 ms pre-delay = true peak limiting */
      nodes.lp.type = 'lowpass'; nodes.lp.frequency.value = 20000; nodes.lp.Q.value = .5;
      nodes.duck.gain.value = 0;
      nodes.sfx.connect(nodes.sfxDuck).connect(nodes.master);
      /* voice goes straight to the limiter: it is already mastered, the kit make-up gain is for SFX/music */
      nodes.voice.gain.value = 0;
      nodes.voice.connect(nodes.limit);
      nodes.meter.fftSize = 2048;
      nodes.limit.connect(nodes.meter);
      nodes.amb.connect(nodes.master);
      nodes.lp.connect(nodes.duck).connect(nodes.mus).connect(nodes.master);
      nodes.master.connect(nodes.level).connect(nodes.limit).connect(ctx.destination);
      applyGains();
      initKit();
      if (opts.onContext) opts.onContext(ctx, nodes);
    }
    if (ctx.state === 'suspended' && !paused && !muted) ctx.resume().catch(() => {});
    return ctx;
  }
  const env = () => ({ ctx, out: nodes.sfx, amb: nodes.amb, music: nodes.lp });
  /* kits may load asynchronously (sprite kits fetch their files after the first unlock); once a kit
     is ready, adopt its music bed, mix and ambience */
  function initKit() {
    if (!kit || !kit.init || !ctx) return;
    const k = kit;
    Promise.resolve(k.init(ctx, nodes.sfx, env())).then(() => { if (k === kit) adoptKit(); }).catch(() => {});
  }
  function adoptKit() {
    if (!kit) return;
    if (kit.music && !music.def) music.set(kit.music);
    if (kit.mix) for (const g in kit.mix) if (g in gains) gains[g] = kit.mix[g];
    applyGains();
    if (!muted) { music.start(); ambience.restart(); }
  }
  function applyGains() {
    if (nodes) {
      const t = ctx.currentTime;
      nodes.master.gain.setTargetAtTime(muted ? 0 : gains.master, t, .015);
      nodes.level.gain.setTargetAtTime(gains.level, t, .05);
      nodes.sfx.gain.setTargetAtTime(gains.sfx, t, .015);
      nodes.amb.gain.setTargetAtTime(gains.ambience, t, .05);
      nodes.mus.gain.setTargetAtTime(gains.music, t, .05);
    }
    voice.volume();
  }
  /* iOS / Android: audio must be started inside a user gesture. Call from the Play tap and the
     sound toggle. Plays a 1-sample silent buffer, which unlocks iOS Safari's output. */
  function unlock() {
    const c = audio();
    if (!c) return;
    try {
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
    } catch (e) { /* ignore */ }
    music.start();
    voice.preload();
  }

  /* ------------------------------------------------------------------ cues */
  let dbgEl = null;
  function dbg(rec) {
    if (!dbgEl) {
      dbgEl = document.createElement('div');
      dbgEl.id = 'cueDebug';
      dbgEl.setAttribute('aria-hidden', 'true');
      dbgEl.style.cssText = 'position:fixed;left:4px;top:4px;z-index:99;max-width:60vw;font:11px/1.3 ui-monospace,Consolas,monospace;' +
        'background:rgba(0,0,0,.72);color:#9f9;padding:4px 6px;border-radius:6px;pointer-events:none;white-space:pre';
      document.body.appendChild(dbgEl);
    }
    const st = layers.strain ? ` strain ${layers.strain.level.toFixed(2)}` : '';
    const tail = log.slice(-14).map(r => `b${r.beat} ${r.bt.toFixed(2).padStart(5)}s ${r.played ? '♪' : '·'} ${r.name}${r.i !== 1 ? ' x' + r.i : ''}`);
    dbgEl.textContent = tail.join('\n') + `\n[${mode}${st} music ${music.level.toFixed(2)}]`;
    console.info(`[cue] beat ${rec.beat} (${rec.id}) t=${rec.bt.toFixed(3)}s ${rec.name}`, rec.i !== 1 ? `intensity ${rec.i}` : '');
  }
  function cue(name, o = {}) {
    if (debug && !known.has(name)) console.warn('[cue] not in the vocabulary: ' + name);
    const b = beatInfo();
    const rec = { name, at: +((now() - t0) / 1000).toFixed(3), beat: b.beat, id: b.id, bt: +(+b.time || 0).toFixed(3), i: +(o.intensity ?? 1), played: false };
    if (name.startsWith('ambient.')) ambience.set(name);
    if (!muted && kit) {
      const c = audio();
      if (c) { try { rec.played = !!kit.play(name, { intensity: rec.i }, env()); } catch (e) { rec.played = false; } }
      const d = kit.duck && kit.duck[name];
      if (d) music.dip(d[0], d[1]);
    }
    log.push(rec);
    if (log.length > 900) log.shift();
    if (debug) dbg(rec);
    return rec.played;
  }

  /* ------------------------------------------------------------------ layers (continuous, follow the animation) */
  const layers = {};
  /* PEAK of a lift, read off the level curve alone: once the level has climbed to >= min (and at least `push`
     over its low point), the peak is where it stops rising (no new high for `hold` s) or starts falling (`drop`
     under its high). Falling only drags the low point (and the high) down with it, so the way down never counts
     as a push. One accent per push; a
     second push inside the same lift re-arms after the level falls under `rearm` × the last peak, or climbs
     `higher` over it (a stepped lift: the real top gets its creak too). `gap` = the shortest time between two
     accents. Times on an unpaused clock (frozen while the reel is paused). Mirrored
     in sound/build/ab_strain.py detect_peaks(). */
  const PEAK = { min: .3, push: .15, drop: .05, hold: .22, gap: .3, rearm: .6, higher: .15, eps: .003 };
  function peakTrack(name, L, v) {
    const t = performance.now() / 1000, dt = L.lastAt ? Math.min(.1, Math.max(0, t - L.lastAt)) : 0;
    L.lastAt = t;
    if (paused) return;
    L.pt += dt;
    if (v <= .02 && !L.pk) return;
    const P = L.pk || (L.pk = { max: v, lo: v, at: L.pt, fired: false, top: 0 });
    if (!P.fired) {
      if (v < P.lo && P.max - P.lo < PEAK.push) { P.lo = v; P.max = v; P.at = L.pt; }     /* still going down: no push yet */
      else if (v > P.max + PEAK.eps) { P.max = v; P.at = L.pt; }
      /* (a lift whose level snaps from its top straight to 0 fires here too, on that last frame) */
      else if (P.max >= PEAK.min && P.max - P.lo >= PEAK.push && (v < P.max - PEAK.drop || L.pt - P.at >= PEAK.hold) && L.pt - L.lastPeak >= PEAK.gap) {
        P.fired = true; P.top = P.max; L.lastPeak = L.pt;
        let played = false;
        if (ctx && !muted && kit && kit.accent) { try { played = !!kit.accent(name, { intensity: P.top }, env()); } catch (e) { /* */ } }
        L.peaks.push({ at: bus_clock(), level: +P.top.toFixed(3), played });
        if (L.peaks.length > 200) L.peaks.shift();
      }
    }
    if (v <= .02) { L.pk = null; return; }
    if (!P.fired) return;
    if (v < P.top * PEAK.rearm) { P.fired = false; P.max = P.lo = v; P.at = L.pt; }
    else if (v > P.top + PEAK.higher) { P.fired = false; P.lo = P.top; P.max = v; P.at = L.pt; }
  }
  function hold(name, level) {
    const L = layers[name] || (layers[name] = { level: 0, h: null, peak: 0, on: 0, pt: 0, lastAt: 0, lastPeak: -9, pk: null, peaks: [] });
    const v = Math.max(0, Math.min(1, +level || 0));
    if (v > .02 && L.level <= .02) L.on++;
    L.level = v; L.peak = Math.max(L.peak, v);
    peakTrack(name, L, v);
    if (!ctx || muted || !kit || !kit.loop) return;
    if (!L.h && v > .02) L.h = kit.loop(name, env()) || null;
    if (L.h) L.h.set(paused ? 0 : v);
  }
  /* peaks: the accents fired so far ({ at: bus clock, level, played }) — tests and the A/B renderer */
  function layerInfo(name) {
    const L = layers[name];
    if (!L) return { level: 0, audible: false, starts: 0, peak: 0, playing: false, peaks: [], ctx: ctx ? ctx.state : 'none' };
    return { level: L.level, audible: L.level > .02 && !muted && !paused && !!L.h && !!ctx && ctx.state === 'running',
      playing: !!L.h, starts: L.on, peak: L.peak, peaks: L.peaks.slice(), ctx: ctx ? ctx.state : 'none' };
  }

  /* ------------------------------------------------------------------ ambience beds */
  const ambience = (() => {
    let cur = null, h = null;
    return {
      set(name) {
        if (name === cur && h) return;
        cur = name;
        if (h) { const old = h; old.set(0, { release: 1.2 }); setTimeout(() => old.stop(), 2000); h = null; }
        if (ctx && !muted && kit && kit.loop) { h = kit.loop(name, env()) || null; if (h) h.set(1, { attack: 1.5 }); }
      },
      restart() { const n = cur; if (n) { cur = null; this.set(n); } },
      get current() { return cur; },
      get playing() { return !!h; }
    };
  })();

  /* ------------------------------------------------------------------ voice (narration lines, WebAudio)
     The player owns WHEN a line plays (its timeline clock); the bus owns HOW: decoded buffers, a voice
     gain that bypasses the kit make-up gain (the lines are mastered to -16 LUFS / -1.5 dBTP), music
     ducking to 15 % and a gentle SFX duck while a line sounds. Pausing suspends the AudioContext, so a
     line freezes with the picture. Library: { id: { src, duration, words: [{ w, start, end }] } }. */
  const voice = (() => {
    const lib = {}, bufs = {}, loading = {}, failedAt = {};
    let cur = null;                                       // { id, src, g, t0, offset, seq }
    let playSeq = 0, lastEnd = null;                      /* lastEnd = { seq, id, how } of the latest play that ended:
                                                             how = 'end' (the clip finished by itself) | 'cut' | 'stop' */
    const events = [];                                    // play / stop / end log (tests)
    const vnow = () => (ctx ? ctx.currentTime : 0);
    const RETRY_AFTER = 8000;                             /* a line that failed (after its retries) is tried again on a later play() */
    function load(id) {
      const L = lib[id];
      if (!L || bufs[id] || !ctx) return loading[id] || null;
      if (loading[id]) return loading[id];
      if (failedAt[id] && performance.now() - failedAt[id] < RETRY_AFTER) return null;
      loading[id] = RE.fetchRetry(L.src, 'voice line ' + id).then(r => r.arrayBuffer())
        .then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)))
        .then(b => { bufs[id] = b; delete failedAt[id]; return b; })
        .catch(e => {
          failedAt[id] = performance.now(); loading[id] = null;
          RE.issue('sound', `voice line ${id} failed to load (${e && e.message}), gave up after retries: captions continue on the word timings, retried on a later play`);
          return null;
        });
      return loading[id];
    }
    function end(how) {
      if (!cur) return;
      const c = cur; cur = null;
      lastEnd = { seq: c.seq, id: c.id, how };
      events.push({ ev: how, id: c.id, at: bus_clock(), pos: +(vnow() - c.t0).toFixed(3) });
      if (how !== 'end') { try { c.g.gain.setTargetAtTime(0, vnow(), .012); c.src.stop(vnow() + .06); } catch (e) { /* */ } }
      c.src.onended = null;
      voiceTail = performance.now() + 650;               /* hold the duck across the short gaps between lines (no pumping) */
      duck('voice', null); sfxDuck();
    }
    const api = {
      events,
      library(l) { Object.assign(lib, l || {}); if (ctx && !muted) api.preload(); },
      get lib() { return lib; },
      /* fetch + decode lines (all, or the given ids first); needs the AudioContext (after an unlock) */
      preload(ids) { if (!ctx) return Promise.resolve([]); return Promise.all((ids || Object.keys(lib)).map(load)); },
      loaded: id => !!bufs[id],
      get loadedCount() { return Object.keys(bufs).length; },
      /* start line `id` at `offset` s into the clip. Returns false if it can't sound right now. */
      play(id, offset = 0) {
        if (muted || paused || !ctx || ctx.state === 'closed') return false;
        const b = bufs[id];
        if (!b) { load(id); return false; }
        if (offset >= b.duration - .05) return false;
        end('cut');
        const src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = b; g.gain.value = 1;
        src.connect(g).connect(nodes.voice);
        const off = Math.max(0, offset);
        src.start(ctx.currentTime, off);
        cur = { id, src, g, t0: ctx.currentTime - off, offset: off, seq: ++playSeq };
        src.onended = () => { if (cur && cur.src === src) end('end'); };
        events.push({ ev: 'play', id, at: bus_clock(), pos: +off.toFixed(3) });
        if (events.length > 400) events.shift();
        duck('voice', DUCK_VOICE); sfxDuck();
        return true;
      },
      stop() { end('stop'); },
      /* what is sounding now: { id, pos, seq } (pos = seconds into the clip on the audio clock; seq numbers each play) */
      get current() { return cur ? { id: cur.id, pos: vnow() - cur.t0, seq: cur.seq } : null; },
      /* how the latest play ended: { seq, id, how: 'end' | 'cut' | 'stop' } — 'end' = the clip finished by itself */
      get lastEnd() { return lastEnd; },
      get active() { return !!cur; },
      pause() {}, resume() {},                            /* the AudioContext suspend/resume freezes the line */
      volume() { if (nodes) nodes.voice.gain.setTargetAtTime(muted ? 0 : gains.master * gains.voice * VOICE_TRIM, ctx.currentTime, .02); },
      tick() {}
    };
    return api;
  })();
  let voiceTail = 0;
  const bus_clock = () => +((now() - t0) / 1000).toFixed(3);
  /* SFX sit a little lower while Thoma speaks (words stay clear, effects stay audible) */
  const SFX_UNDER_VOICE = .62;
  function sfxDuck() {
    if (!nodes) return;
    const v = voice.active ? SFX_UNDER_VOICE : 1;
    nodes.sfxDuck.gain.setTargetAtTime(v, ctx.currentTime, v < 1 ? .03 : .18);
  }

  /* ------------------------------------------------------------------ output meter */
  let meterPeak = 0, meterClips = 0, meterFrames = 0, meterBuf = null;
  function meterTick() {
    if (!nodes || !ctx || ctx.state !== 'running' || muted) return;
    meterBuf = meterBuf || new Float32Array(nodes.meter.fftSize);
    nodes.meter.getFloatTimeDomainData(meterBuf);
    let p = 0;
    for (let i = 0; i < meterBuf.length; i++) { const a = Math.abs(meterBuf[i]); if (a > p) p = a; }
    meterFrames++;
    if (p > meterPeak) meterPeak = p;
    if (p >= .999) meterClips++;
  }

  /* ------------------------------------------------------------------ ducking */
  const ducks = {};                                     // reason -> level (0..1), e.g. { voice: .25 }
  function duck(reason, level) { if (level == null) delete ducks[reason]; else ducks[reason] = Math.max(0, Math.min(1, +level)); }
  const MODE_DUCK = { tap: .45, drag: .45, quiz: .45, end: .6 };

  /* ------------------------------------------------------------------ music bed (WebAudio loop) */
  const music = (() => {
    let def = null, buf = null, loading = null, src = null, failed = false;
    let dipUntil = 0, dipLevel = 1;
    const api = {
      level: 1,
      set(s, o = {}) {
        def = s ? Object.assign({}, typeof s === 'string' ? { src: s } : s, o) : null;
        if (o.gain != null) gains.music = o.gain;
        buf = null; loading = null; failed = false; api.stop();
      },
      get def() { return def; },
      get loaded() { return !!buf; },
      get failed() { return failed; },
      load() {
        if (!def || buf || loading || failed || !ctx) return loading;
        const urls = (def.srcs || [def.src]).filter(Boolean);
        const next = i => {
          if (i >= urls.length) { failed = true; return null; }
          return fetch(urls[i]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
            .then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)))
            .catch(() => next(i + 1));
        };
        loading = Promise.resolve(next(0)).then(b => { if (b) { buf = b; api.start(); } return b; });
        return loading;
      },
      start() {
        if (!def || src || muted || !ctx) return;
        if (!buf) { api.load(); return; }
        src = ctx.createBufferSource();
        src.buffer = buf; src.loop = true;
        src.loopStart = def.loopStart || 0;
        src.loopEnd = Math.min(buf.duration, def.loopEnd || buf.duration);
        src.connect(nodes.lp);
        nodes.duck.gain.cancelScheduledValues(ctx.currentTime);
        nodes.duck.gain.setValueAtTime(0, ctx.currentTime);
        src.start(0, def.startAt || 0);
        api.startedAt = ctx.currentTime;
      },
      stop() { if (src) { try { src.stop(); } catch (e) { /* */ } src.disconnect(); src = null; } },
      /* position inside the file (seconds), accounting for the loop — for tests and debugging */
      position() {
        if (!src || !ctx) return 0;
        const ls = src.loopStart, le = src.loopEnd, p = (def.startAt || 0) + ctx.currentTime - api.startedAt;
        return p < le ? p : ls + ((p - le) % (le - ls));
      },
      /* a short dip under a key sound effect: level for `sec` seconds, then back */
      dip(level, sec) {
        const t = performance.now();
        dipLevel = t < dipUntil ? Math.min(dipLevel, level) : level;
        dipUntil = Math.max(dipUntil, t + sec * 1000);
      },
      /* legacy: duck(true/false) = voice ducking */
      duck(on) { duck('voice', on ? DUCK_VOICE : null); },
      get playing() { return !!src; },
      /* the live loop settings (tests): { loop, start, end, duration } */
      get loopInfo() { return src ? { loop: src.loop, start: src.loopStart, end: src.loopEnd, duration: buf.duration } : null; },
      tick() {
        let target = 1;
        for (const k in ducks) target = Math.min(target, ducks[k]);
        if (MODE_DUCK[mode] != null) target = Math.min(target, MODE_DUCK[mode]);
        if (performance.now() < dipUntil) target = Math.min(target, dipLevel);
        if (performance.now() < voiceTail) target = Math.min(target, DUCK_VOICE);
        const st = layers.strain ? layers.strain.level : 0;
        target *= 1 - .45 * st;
        api.level = target;
        if (!ctx || !nodes || ctx.state !== 'running') return;
        const t = ctx.currentTime;
        const g = nodes.duck.gain;
        /* duck attack ~0.25 s, release ~0.6 s (to 95 %) so the bed breathes back in smoothly */
        g.setTargetAtTime(src ? target : 0, t, src && g.value < .02 ? .5 : target < g.value ? .08 : .2);
        const think = mode === 'tap' || mode === 'drag' || mode === 'quiz';
        nodes.lp.frequency.setTargetAtTime(think ? 1100 : 20000, t, .25);
      }
    };
    return api;
  })();

  return {
    cue,
    unlock,
    /* the bus clock (seconds, same clock as log[].at) — for tests / timelines */
    get clock() { return (now() - t0) / 1000; },
    hold,
    layer: layerInfo,
    duck,
    get ducks() { return Object.assign({}, ducks); },
    get muted() { return muted; },
    get paused() { return paused; },
    get mode() { return mode; },
    get ctx() { return ctx; },
    get nodes() { return nodes; },
    setMuted(m) {
      muted = !!m;
      if (!muted) {
        audio();
        if (ctx && !paused) ctx.resume().catch(() => {});
        music.start(); ambience.restart(); voice.preload();
        for (const k in layers) hold(k, layers[k].level);
      } else voice.stop();
      applyGains();
    },
    setKit(k) {
      kit = k;
      adoptKit();
      initKit();
    },
    get kit() { return kit; },
    setGain(bus, v) { if (bus in gains) { gains[bus] = Math.max(0, +v || 0); applyGains(); } },
    get gains() { return Object.assign({}, gains); },
    /* the player calls these */
    beat(n, beat) {
      mode = beat ? beat.kind || 'scene' : 'start';
      for (const k in layers) { layers[k].pk = null; hold(k, 0); }   /* a beat change is not a lift's peak */
      voice.stop();
    },
    pause() {
      paused = true;
      for (const k in layers) if (layers[k].h) layers[k].h.set(0);
      if (ctx) ctx.suspend().catch(() => {});
    },
    resume() {
      paused = false;
      if (ctx && !muted) ctx.resume().catch(() => {});
      for (const k in layers) hold(k, layers[k].level);
    },
    tick() { music.tick(); meterTick(); },
    /* output peak meter (after the limiter): { peak, clips } since the last reset — for tests */
    get meter() { return { peak: meterPeak, clips: meterClips, frames: meterFrames }; },
    resetMeter() { meterPeak = 0; meterClips = 0; meterFrames = 0; },
    voice, music, ambience,
    log
  };
};
})();
