/* LiftLog live reels — skin: ARCADE (style layer; lesson-independent).
   16-bit pixel art on indigo night with neon accents; the lesson plays as a level. Notched pixel dialog
   boxes, typewriter captions with chiptune blips, stepped easing everywhere, stepped progress bar.
   Owns: theme tokens, pixel chrome icons/classes/strings, stepped chrome motion, sound flavour, layout.
   The sprites + per-beat choreography for a lesson live in scenes/<lesson-id>.js. */
(() => {
const P = (d, w = 22, vb = 10) => `<svg viewBox="0 0 ${vb} ${vb}" width="${w}" height="${w}" shape-rendering="crispEdges">${d}</svg>`;
ReelEngine.registerSkin({
  id: 'arcade',
  name: 'Arcade',
  scenes: ['start-how-muscle-grows', 'start-first-8-weeks'],
  kit: ['kit/kit.js'],   /* SCENE KIT: reusable parts, loaded before a scene module (KIT.md) */
  theme: { bg: '#1b1440', ink: '#0d0826', panel: '#120c33', white: '#fff8e7', lime: '#b6ff3b', pink: '#ff4fa3', cyan: '#3be8ff', gold: '#ffd23f' },
  sound: { kit: 'sprite', src: 'sound/kits/arcade/kit.json', flavor: 'arcade' }   /* synth flavour = fallback until the sprite decodes */,
  layout: { fit: 'scale', vw: 96, vh: 118, gap: 16, reserve: true },   /* reserve: fit for the beat's tallest caption + chips ahead of time; gap 14/16 absorbs the panels' entrance overshoot (fast check: dock never covers the art) */
  ui: {
    themeColor: '#1b1440',
    tag: 'tag',
    panelClass: 'pbox',
    plateClass: 'pbox',
    plateExtra: '<i class="more" aria-hidden="true"></i>',
    quizPanelClass: 'boss-panel',
    panelTags: { start: 't-gold', tap: 't-pink', drag: 't-pink', quiz: 't-cyan', end: 't-lime' },
    capTagCycle: ['t-gold', 't-lime', 't-cyan'],
    chipClasses: ['c-lime', 'c-cyan', 'c-gold'],
    pauseHTML: '<div id="pauseOv" aria-hidden="true"><b class="pbox pause-box">PAUSED</b><span>tap to play</span></div>',
    strings: {
      play: 'Press play',
      quizTag: 'Boss round · check yourself',
      nextQ: 'Next question ►',
      toEnd: 'See takeaways ►',
      lede: l => (l.lede || '').replace(/^Watch the story\./, 'Play the level.')
    },
    icons: {
      sound: P('<path fill="currentColor" d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z"/><g class="on" fill="currentColor"><path d="M8 4h1v4H8zM10 2h1v8h-1z"/></g><g class="off" fill="#ff4fa3"><path d="M7 4h1v1H7zM8 5h1v1H8zM9 6h1v1H9zM10 7h1v1h-1zM10 4h1v1h-1zM9 5h1v1H9zM8 6h1v1H8zM7 7h1v1H7z"/></g>', 24, 12),
      playBig: P('<path fill="currentColor" d="M2 1h1v6H2zM3 2h1v4H3zM4 3h1v2H4z"/>', 26, 8),
      back: P('<path fill="currentColor" d="M1 1h2v8H1zM7 1h2v8H7zM6 2h1v6H6zM5 3h1v4H5zM4 4h1v2H4z"/>'),
      playPause: P('<g class="i-play" fill="currentColor"><path d="M2 1h2v8H2zM4 2h1v6H4zM5 3h1v4H5zM6 4h1v2H6z"/></g><g class="i-pause" fill="currentColor"><path d="M2 1h2v8H2zM6 1h2v8H6z"/></g>', 26),
      fwd: P('<path fill="currentColor" d="M7 1h2v8H7zM1 1h2v8H1zM3 2h1v6H3zM4 3h1v4H4zM5 4h1v2H5z"/>'),
      replay: P('<path fill="currentColor" d="M3 1h5v1H3zM2 2h1v1H2zM1 3h1v4H1zM2 7h1v1H2zM3 8h5v1H3zM8 7h1v1H8zM8 2h1v1H8zM6 3h3v1H6zM8 4h1v1H8z"/>'),
      replayBtn: P('<path fill="currentColor" d="M3 1h5v1H3zM2 2h1v1H2zM1 3h1v4H1zM2 7h1v1H2zM3 8h5v1H3zM8 7h1v1H8zM8 2h1v1H8zM6 3h3v1H6zM8 4h1v1H8z"/>', 20)
    }
  },
  motion: ({ gsap, RM, cue, $$ }) => {
    const esc = ReelEngine.util.esc;
    let typeTw = null;
    return {
      quantize: v => Math.round(v * 8) / 8,                     // stepped, like a pixel bar
      dragFinish: [1.3, 2.7],
      chipCue: 'ui.tap',
      panelIn(p) {
        if (RM) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .2 });
        else gsap.fromTo(p, { opacity: 0, scaleY: .2 }, { opacity: 1, scaleY: 1, duration: .2, ease: 'steps(4)', clearProps: 'transform' });
      },
      feedback(el) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .15, ease: 'steps(2)' }); },
      /* typewriter: word spans (no-wrap) holding char spans, so the typing never reflows lines */
      caption(p, text, o) {
        const marked = String(text).replace(/\*(.+?)\*/g, '\u0001$1\u0002');
        let html = '', word = '';
        const flush = () => { if (word) { html += `<span class="w">${word}</span>`; word = ''; } };
        for (const ch of marked) {
          if (ch === '\u0001') { flush(); html += '<mark>'; continue; }
          if (ch === '\u0002') { flush(); html += '</mark>'; continue; }
          if (ch === ' ') { flush(); html += '<span class="c"> </span>'; continue; }
          word += `<span class="c">${esc(ch)}</span>`;
        }
        flush();
        p.innerHTML = `<span class="inner">${html}</span>`;
        if (typeTw) typeTw.kill();
        if (o && o.karaoke) {                                     /* voiced: words are typed as they are spoken (see karaoke) */
          p.classList.remove('all'); p.classList.add('kara');
          if (!RM) gsap.fromTo('#plate', { y: 4 }, { y: 0, duration: .12, ease: 'steps(2)' });
          return;
        }
        p.classList.remove('kara');
        const chars = $$('.c', p);
        if (RM) { p.classList.add('all'); return; }
        p.classList.remove('all');
        let n = 0;
        typeTw = gsap.to({ v: 0 }, {
          v: chars.length, duration: Math.min(.9, chars.length * .022), ease: 'none',
          onUpdate() { const k = Math.floor(this.targets()[0].v); while (n < k && n < chars.length) { chars[n].classList.add('on'); if (n % 3 === 0) cue('caption.type'); n++; } },
          onComplete() { chars.forEach(c => c.classList.add('on')); }
        });
        gsap.fromTo('#plate', { y: 4 }, { y: 0, duration: .12, ease: 'steps(2)' });
      },
      /* karaoke on the typewriter: a word's chars show when it is spoken; punctuation after a <mark>
         (its own .w) rides along with the word before it */
      words(el) {
        const ws = $$('.w', el);
        if (!ws.length) return ReelEngine.util.wrapWords(el);
        const out = [];
        ws.forEach(w => { if (/[A-Za-z0-9]/.test(w.textContent) || !out.length) { w._tail = []; out.push(w); } else out[out.length - 1]._tail.push(w); });
        return out;
      },
      karaoke(spans, idx) {
        spans.forEach((w, i) => { [w, ...(w._tail || [])].forEach(x => { x.classList.toggle('on', i <= idx); x.classList.toggle('now', i === idx); }); });
      },
      chipsIn(chips) {
        if (RM) gsap.fromTo(chips, { opacity: 0 }, { opacity: 1, duration: .3, stagger: .4 });
        else gsap.fromTo(chips, { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: .18, ease: 'steps(3)', stagger: .55 });
      },
      chipsOut(chips, done) { gsap.to(chips, { opacity: 0, duration: .15, ease: 'steps(2)', stagger: .06, onComplete: done }); },
      quizIn(els) {
        if (RM) gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: .3 });
        else gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: .12, ease: 'steps(2)', stagger: .1 });
      },
      reveal(els) { gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: .15, stagger: .1, ease: 'steps(2)' }); },
      cardWrong(card) { if (!RM) gsap.fromTo(card, { x: -6 }, { x: 0, duration: .3, ease: 'steps(4)' }); },
      cardRight(card) { if (!RM) gsap.fromTo(card, { y: -4 }, { y: 0, duration: .2, ease: 'steps(2)' }); },
      selectNudge(tok) { if (!RM) gsap.fromTo(tok, { y: -4 }, { y: 0, duration: .2, ease: 'steps(2)' }); },
      nudge(tok) { if (!RM) gsap.fromTo(tok, { x: -6 }, { x: 0, duration: .3, ease: 'steps(4)' }); },
      tokenHome(tok) { gsap.to(tok, { x: 0, y: 0, duration: RM ? .2 : .3, ease: RM ? 'none' : 'steps(5)' }); },
      acceptFly(tok, to, viaTap, done) {
        gsap.set(tok, { zIndex: 50 });
        gsap.to(tok, {
          x: to.x, y: to.y, scale: .3, opacity: 0, duration: viaTap ? .4 : .24, ease: RM ? 'none' : 'steps(4)',
          onComplete() { gsap.set(tok, { x: 0, y: 0, scale: 1, zIndex: '' }); gsap.to(tok, { opacity: 1, duration: .2 }); done(); }
        });
      },
      reject(tok, g, onHit) {
        const t = gsap.timeline();
        gsap.set(tok, { zIndex: 50 });
        if (g.viaTap) t.to(tok, { x: g.cx + g.dx * .8, y: g.cy + g.dy * .8, scale: .75, duration: .3, ease: RM ? 'none' : 'steps(4)' });
        t.call(onHit);
        if (RM) t.to(tok, { x: 0, y: 0, scale: 1, duration: .3 });
        else {
          t.to(tok, { x: 0, y: 0, scale: 1, rotation: -12, duration: .45, ease: 'steps(6)' });
          t.to(tok, { y: -10, rotation: 6, duration: .12, ease: 'steps(2)' });
          t.to(tok, { y: 0, rotation: 0, duration: .12, ease: 'steps(2)' });
        }
        t.set(tok, { zIndex: '' });
        return t;
      }
    };
  }
});
})();
