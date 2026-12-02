/* LiftLog live reels — SOUND KIT: "sprite" (real recorded / generated sounds).
   One small audio file per style holds every sound back to back (an audio sprite, Opus in Ogg with an
   MP3 fallback); a kit file (kit.json) maps each cue to one or more segments with a gain, pitch
   jitter and an intensity curve, defines the continuous LOOPS (the strain layer, ambience beds), the
   MUSIC bed, the music DUCK table and the MIX (bus gains). Built by engine/sound/build/ — see
   engine/sound/README.md.

   skin.js:   sound: { kit: 'sprite', src: 'sound/kits/toybox/kit.json', flavor: 'toybox' }

   Nothing is downloaded while sound is off: the kit file and the sprite are fetched after the first
   unlock (Play / sound-on tap). Until the sprite is decoded, cues fall back to the style's synth
   flavour, so the first seconds are never silent. Missing cues are silent no-ops.

   kit.json
   { "sprite": { "ogg": "sfx.ogg", "mp3": "sfx.mp3", "marker": 0.1 },
     "sounds": { "pop1": [start, dur], … },
     "cues":   { "obj.pop": { "v": ["pop1","pop2"], "g": .8, "j": .05, "r": 1, "ig": .8, "ir": 0 }, "ui.skip": null, … },
     "loops":  { "strain": { "s": "strainSoft", "g": .2, "rate": [1, 1], "curve": 1.25,
                             "peak": { "v": ["creak1","creak2"], "g": .3, "j": .04 } }, "ambient.night": { "s": "night", "g": .5 } },
     "music":  { "ogg": "music.ogg", "mp3": "music.mp3", "loopStart": 0, "loopEnd": 64 },
     "duck":   { "fanfare": [.3, 1.8] },
     "mix":    { "sfx": 1, "music": .4, "ambience": .5 } }
   v = variants (never the same one twice in a row) · g = gain · j = random pitch jitter (±fraction)
   · r = base playback rate · ig = how much intensity scales gain (gain × i^ig) · ir = how much
   intensity raises pitch (rate × (1 + ir × (i − 1))) · max = polyphony cap for that cue.
   loops.strain: gain g·level^curve; rate [lo, hi] = playbackRate lo + (hi−lo)·level (since the Dec 2026 strain
   redesign every kit uses ONE rate, [r, r]: the pitch no longer climbs with tension) · peak = a cue-style entry
   (v, g, j, r) played once per lift by sound.js when the strain level tops out (kit.accent('strain', …)). */
(() => {
'use strict';
const RE = window.ReelEngine;
const canOgg = (() => { try { return !!new Audio().canPlayType('audio/ogg; codecs="opus"'); } catch (e) { return false; } })();

RE.registerKit('sprite', (opts = {}) => {
  const fb = RE.kits.synth ? RE.kits.synth({ flavor: opts.flavor }) : null;
  const kitUrl = opts.src ? new URL(opts.src, location.href) : null;
  const rel = f => new URL(f, kitUrl).href;
  let data = opts.data || null, buf = null, loading = null, off = 0, readyRes, tries = 0;
  const ready = new Promise(r => { readyRes = r; });
  const last = {}, voices = {};
  const api = {
    name: 'sprite:' + (opts.flavor || opts.src || 'none'),
    get cues() { return data ? Object.keys(data.cues).filter(k => data.cues[k]) : []; },
    get loaded() { return !!buf; },
    get failed() { return !buf && !loading && tries >= 2; },
    get duration() { return buf ? buf.duration : 0; },
    get data() { return data; },
    get offset() { return off; },
    ready,
    music: null, duck: null, mix: null,
    has: cue => !!(data && data.cues[cue]),
    /* every cue → segment(s) it would play (for tests) */
    resolve(cue) {
      const c = data && data.cues[cue];
      if (!c) return [];
      return c.v.map(v => ({ v, seg: data.sounds[v] }));
    },
    init(ctx) { load(ctx); return ready; },
    play(cue, o, env) {
      if (!data || !buf) { load(env.ctx); return fb ? fb.play(cue, o, env) : false; }
      return playDef(cue, data.cues[cue], o, env);
    },
    /* a layer's accent (loops.<name>.peak): the strain's peak creak. No synth fallback (silent until loaded). */
    accent(name, o, env) {
      const L = data && buf && data.loops && data.loops[name];
      return L && L.peak ? playDef(name + '.peak', L.peak, o || {}, env) : false;
    },
    /* a continuous loop: returns { set(level, { attack, release }), stop() } or null if not ready */
    loop: null
  };
  function playDef(cue, c, o, env) {
    if (!c) return false;
    const k = Math.max(0, o.intensity ?? 1);
    const vs = c.v;
    let vi = Math.floor(Math.random() * vs.length);
    if (vs.length > 1 && vi === last[cue]) vi = (vi + 1) % vs.length;
    last[cue] = vi;
    const seg = data.sounds[vs[vi]];
    if (!seg) return false;
    const live = (voices[cue] = (voices[cue] || []).filter(n => n.end > env.ctx.currentTime));
    if (live.length >= (c.max || 4)) { const old = live.shift(); try { old.g.gain.setTargetAtTime(0, env.ctx.currentTime, .01); old.s.stop(env.ctx.currentTime + .05); } catch (e) { /* */ } }
    const s = env.ctx.createBufferSource(), g = env.ctx.createGain();
    s.buffer = buf;
    const rate = (c.r || 1) * (1 + (c.j || 0) * (Math.random() * 2 - 1)) * (1 + (c.ir || 0) * (k - 1));
    s.playbackRate.value = Math.max(.25, rate);
    g.gain.value = (c.g ?? 1) * Math.pow(k, c.ig ?? .8);
    s.connect(g).connect(env.out);
    const t = env.ctx.currentTime;
    s.start(t, Math.max(0, seg[0] + off), seg[1]);
    live.push({ s, g, end: t + seg[1] / s.playbackRate.value });
    return true;
  }
  api.loop = function loop(name, env) {
    const L = data && buf && data.loops && data.loops[name];
    if (!L) return null;
    const seg = data.sounds[L.s];
    if (!seg) return null;
    const c = env.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = buf; s.loop = true;
    s.loopStart = Math.max(0, seg[0] + off); s.loopEnd = s.loopStart + seg[1];
    g.gain.value = 0;
    s.connect(g).connect(name.startsWith('ambient.') ? env.amb : env.out);
    const [r0, r1] = L.rate || [1, 1];
    s.playbackRate.value = r0;                         /* a fixed-rate loop ([r, r]) still plays at r */
    s.start(c.currentTime, s.loopStart + (L.random ? Math.random() * seg[1] * .9 : 0));
    let dead = false;
    return {
      set(v, o = {}) {
        if (dead) return;
        const t = c.currentTime, lv = Math.max(0, Math.min(1, v));
        const tc = lv === 0 ? (o.release ?? L.release ?? .06) : (o.attack ?? L.attack ?? .03);
        g.gain.setTargetAtTime((L.g ?? 1) * Math.pow(lv, L.curve ?? 1), t, tc / 3);
        if (r0 !== r1) s.playbackRate.setTargetAtTime(r0 + (r1 - r0) * lv, t, .04);
      },
      stop() { if (dead) return; dead = true; try { s.stop(); } catch (e) { /* */ } s.disconnect(); g.disconnect(); }
    };
  };
  function adopt(d) {
    data = d;
    if (d.music) api.music = { srcs: [canOgg && d.music.ogg ? rel(d.music.ogg) : null, d.music.mp3 ? rel(d.music.mp3) : null].filter(Boolean),
      loopStart: d.music.loopStart || 0, loopEnd: d.music.loopEnd || 0, startAt: d.music.startAt || 0 };
    api.duck = d.duck || null;
    api.mix = d.mix || null;
  }
  function load(ctx) {
    if (buf || loading || !ctx || tries >= 2) return loading;   /* give up after 2 failed loads: stay on synth */
    tries++;
    const getData = data ? Promise.resolve(data) : fetch(kitUrl).then(r => { if (!r.ok) throw new Error('kit ' + r.status); return r.json(); });
    loading = getData.then(d => {
      adopt(d);
      const urls = [canOgg && d.sprite.ogg ? rel(d.sprite.ogg) : null, d.sprite.mp3 ? rel(d.sprite.mp3) : null].filter(Boolean);
      const next = i => i >= urls.length ? Promise.reject(new Error('no playable sprite')) :
        fetch(urls[i]).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).catch(() => next(i + 1));
      return next(0);
    }).then(b => {
      buf = b;
      /* codecs may shift audio by a few ms (MP3 encoder delay): find the sync click and correct */
      const m = data.sprite.marker;
      if (m != null) {
        const ch = b.getChannelData(0), sr = b.sampleRate, lim = Math.min(ch.length, Math.floor(sr * (m + .15)));
        for (let i = 0; i < lim; i++) if (Math.abs(ch[i]) > .1) { off = Math.max(-.05, Math.min(.08, i / sr - m)); break; }
      }
      readyRes(api);
      return api;
    }).catch(e => { console.warn('[sound] sprite kit failed to load: ' + e.message); loading = null; });
    return loading;
  }
  return api;
});
})();
