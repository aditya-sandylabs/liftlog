/* LiftLog live reels — default SOUND KIT: "synth".
   WebAudio-synthesised blips (no audio files). Each FLAVOUR reproduces one pilot's original
   sfx exactly (same oscillators, frequencies, envelopes, volumes), so porting the pilots onto the
   cue bus does not change how they sound. A flavour maps every cue in the vocabulary to a recipe
   name (or null = deliberately silent). Unknown cues are silent no-ops.
   Usage: ReelEngine.kits.synth({ flavor: 'toybox' })  → { play(cue, {intensity}, {ctx, out}) } */
(() => {
'use strict';
const RE = window.ReelEngine;

/* ---- primitives (ported 1:1 from the pilots; `out` replaces ctx.destination, k = intensity) ---- */
function tone(c, out, k, f0, f1, dur, type = 'sine', vol = .16, delay = 0) {       // soft attack (toybox/sketchbook/comic)
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * k), t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + dur + .05);
}
function chip(c, out, k, f0, f1, dur, type = 'square', vol = .05, delay = 0) {     // flat sustain (arcade)
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol * k, t);
  g.gain.setValueAtTime(vol * k, t + dur * .7);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + dur + .05);
}
function noise(c, out, k, dur, freq, vol, sweepTo, q = .9) {
  const t = c.currentTime, n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  g.gain.setValueAtTime(vol * k, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

/* ---- recipes: (c, out, k) => void ---- */
const SOFT = {   // toybox (comic shares these)
  pop: (c, o, k) => tone(c, o, k, 380, 820, .12, 'sine', .16),
  hop: (c, o, k) => tone(c, o, k, 300, 640, .09, 'sine', .1),
  tick: (c, o, k) => tone(c, o, k, 1100, 1500, .05, 'sine', .07),
  boing: (c, o, k) => { tone(c, o, k, 160, 520, .1, 'triangle', .2); tone(c, o, k, 520, 130, .38, 'triangle', .16, .09); },
  stamp: (c, o, k) => { noise(c, o, k, .12, 500, .45); tone(c, o, k, 130, 55, .16, 'sine', .32); },
  whoosh: (c, o, k) => noise(c, o, k, .5, 500, .22, 2600),
  thud: (c, o, k) => tone(c, o, k, 150, 48, .26, 'sine', .34),
  good: (c, o, k) => { tone(c, o, k, 660, 660, .11, 'triangle', .15); tone(c, o, k, 990, 990, .2, 'triangle', .15, .1); },
  bad: (c, o, k) => tone(c, o, k, 230, 150, .2, 'square', .05),
  clank: (c, o, k) => { tone(c, o, k, 900, 700, .06, 'square', .04); noise(c, o, k, .05, 2400, .12); }
};
const SKETCH = Object.assign({}, SOFT, {
  pop: (c, o, k) => tone(c, o, k, 420, 900, .1, 'sine', .14),
  tick: (c, o, k) => tone(c, o, k, 1300, 1700, .04, 'sine', .06),
  scratch: (c, o, k) => noise(c, o, k, .16, 3200, .1, 2200, 1.6),
  whistle: (c, o, k) => { tone(c, o, k, 1200, 1500, .16, 'sine', .07); tone(c, o, k, 1500, 1250, .2, 'sine', .07, .18); }
});
const COMIC = Object.assign({}, SOFT, {
  whip: (c, o, k) => noise(c, o, k, .18, 900, .12, 3200, 1.4),
  pow: (c, o, k) => { noise(c, o, k, .16, 700, .4); tone(c, o, k, 220, 70, .2, 'square', .08); }
});
const arp = (c, o, k, notes, step = .07, vol = .05) => notes.forEach((f, i) => chip(c, o, k, f, f, step * 1.3, 'square', vol, i * step));
const ARCADE = {
  blip: (c, o, k) => chip(c, o, k, 1320, 1320, .025, 'square', .018),
  select: (c, o, k) => chip(c, o, k, 880, 880, .05, 'square', .04),
  pop: (c, o, k) => chip(c, o, k, 520, 1040, .08, 'square', .04),
  jump: (c, o, k) => chip(c, o, k, 260, 780, .14, 'square', .04),
  coin: (c, o, k) => { chip(c, o, k, 988, 988, .07, 'square', .05); chip(c, o, k, 1319, 1319, .2, 'square', .05, .07); },
  power: (c, o, k) => arp(c, o, k, [523, 659, 784, 1047], .06),
  lvl: (c, o, k) => arp(c, o, k, [523, 659, 784, 1047, 784, 1047, 1319], .08, .05),
  nope: (c, o, k) => { chip(c, o, k, 330, 300, .1, 'square', .06); chip(c, o, k, 220, 160, .2, 'square', .06, .11); },
  thud: (c, o, k) => { noise(c, o, k, .14, 260, .35, 0, .8); chip(c, o, k, 140, 50, .16, 'triangle', .22); },
  stamp: (c, o, k) => { noise(c, o, k, .1, 700, .35, 0, .8); chip(c, o, k, 180, 60, .14, 'square', .06); },
  whoosh: (c, o, k) => noise(c, o, k, .45, 500, .2, 3200, .8),
  clank: (c, o, k) => { chip(c, o, k, 1500, 1100, .04, 'square', .025); noise(c, o, k, .04, 3200, .08, 0, .8); },
  good: (c, o, k) => arp(c, o, k, [784, 1047, 1568], .07),
  bad: (c, o, k) => chip(c, o, k, 196, 147, .2, 'square', .05)
};

/* ---- flavours: cue → recipe (null = silent on purpose; missing = silent) ---- */
const BASE_MAP = {
  'ui.toggle': 'pop', 'ui.tap': 'tick', 'ui.correct': 'good', 'ui.wrong': 'bad', 'ui.skip': null,
  'beat.enter': null, 'caption.pop': 'tick', 'caption.type': null,
  'obj.pop': 'pop', 'obj.hop': 'hop', 'obj.tick': 'tick', 'obj.land': 'thud', 'obj.whoosh': 'whoosh', 'obj.swipe': 'whoosh',
  'obj.stamp': 'stamp', 'obj.impact': 'stamp', 'obj.hit': 'clank', 'obj.draw': 'tick',
  'char.hum': 'hop', 'char.no': 'bad', 'meter.max': 'good',
  'drag.pickup': 'pop', 'drag.drop.ok': 'pop', 'drag.drop.reject': 'boing',
  'success': 'good', 'fanfare': 'good', 'quiz.correct': 'good', 'quiz.wrong': 'bad', 'ambient.night': null,
  /* cues added with the sound-design pass: silent here (the pilots never had them), except where a
     moment that used to emit an old cue now emits the new one (floors growing used obj.pop) */
  'transition': null, 'obj.strain': null, 'obj.release': null, 'obj.build': 'pop', 'obj.flip': null,
  'obj.scribble': null, 'obj.erase': null, 'obj.sparkle': null, 'char.sleep': null, 'char.wobble': null,
  'meter.step': null, 'sting.hook': null, 'sting.reveal': null, 'ambient.day': null
};
const FLAVORS = {
  toybox: { recipes: SOFT, map: BASE_MAP },
  sketchbook: { recipes: SKETCH, map: Object.assign({}, BASE_MAP, { 'caption.pop': 'scratch', 'obj.draw': 'scratch', 'obj.scribble': 'scratch', 'char.hum': 'whistle' }) },
  comic: { recipes: COMIC, map: Object.assign({}, BASE_MAP, { 'obj.swipe': 'whip', 'obj.impact': 'pow' }) },
  arcade: { recipes: ARCADE, map: Object.assign({}, BASE_MAP, {
    'ui.toggle': 'coin', 'ui.tap': 'select', 'caption.pop': null, 'caption.type': 'blip',
    'obj.hop': 'jump', 'obj.tick': 'coin', 'obj.draw': 'blip', 'char.hum': 'select', 'char.no': 'nope',
    'meter.max': 'power', 'drag.pickup': 'select', 'drag.drop.ok': 'power', 'drag.drop.reject': 'nope', 'fanfare': 'lvl'
  }) }
};

RE.registerKit('synth', (opts = {}) => {
  const F = FLAVORS[opts.flavor] || FLAVORS.toybox;
  return {
    name: 'synth:' + (opts.flavor || 'toybox'),
    cues: Object.keys(F.map).filter(k => F.map[k]),
    has: cue => !!(F.map[cue] && F.recipes[F.map[cue]]),
    play(cue, o, env) {
      const r = F.recipes[F.map[cue]];
      if (!r) return false;
      r(env.ctx, env.out, o.intensity ?? 1);
      return true;
    }
  };
});
RE.synthFlavors = FLAVORS;
})();
