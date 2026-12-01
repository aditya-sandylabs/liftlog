/* LiftLog live reels — skin: COMIC (style layer; lesson-independent).
   Comic-book pages with angled gutters, thick ink, halftone shading, yellow narrator boxes,
   sound-words and a caped muscle hero. Every beat is its own page, so the page box (not an SVG
   transform) is fitted between the header and the dock.
   Owns: theme tokens, chrome icons/classes/strings, chrome motion, sound flavour, layout fit.
   The pages + per-beat choreography for a lesson live in scenes/<lesson-id>.js. */
(() => {
const INK = '#111';
const I = (d, w = 22) => `<svg viewBox="0 0 28 28" width="${w}" height="${w}">${d}</svg>`;
ReelEngine.registerSkin({
  id: 'comic',
  name: 'Comic',
  scenes: ['start-how-muscle-grows', 'start-myths'],
  kit: ['kit/kit.js'],   /* SCENE KIT: reusable parts, loaded before a scene module (KIT.md) */
  theme: { ink: INK, red: '#e63946', blue: '#1d6fd8', yellow: '#ffd21f', caption: '#ffe14d', paper: '#fdf3dc', night: '#123a7e' },
  sound: { kit: 'sprite', src: 'sound/kits/comic/kit.json', flavor: 'comic' }   /* synth flavour = fallback until the sprite decodes */,
  layout: { fit: 'box', gap: 14, minH: 70, reserve: true },   /* reserve: the page box is fitted for the beat's tallest caption card from the beat start, so it eases (skin.css) instead of jumping */
  ui: {
    themeColor: '#111111',
    tag: 'tag',
    chips: false,                                   // quick options are drawn as comic panels instead
    panelTags: { start: '', tap: 't-red', drag: 't-red', quiz: 't-blue', end: '' },
    tokenClass: tok => (tok.accept ? '' : 'bad'),
    pauseHTML: '<div id="pauseOv" aria-hidden="true"><b>PAUSED</b><span>tap to play</span></div>',
    strings: { yourTurn: 'Your turn!' },
    icons: {
      sound: I(`<path d="M5 11h4l6-5v16l-6-5H5z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><g class="on" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"><path d="M19 10q3 4 0 8M22 7q6 7 0 14"/></g><g class="off" stroke="#e63946" stroke-width="3.2" stroke-linecap="round"><path d="M19 10l6 8M25 10l-6 8"/></g>`, 24),
      playBig: `<svg viewBox="0 0 40 40" width="30" height="30"><path d="M14 9l18 11-18 11z" fill="${INK}"/></svg>`,
      back: I(`<path d="M8 7v14" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M21 7L11 14l10 7z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
      playPause: I(`<g class="i-play"><path d="M10 6l13 8-13 8z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g><g class="i-pause" fill="${INK}"><rect x="7" y="6" width="5" height="16"/><rect x="16" y="6" width="5" height="16"/></g>`, 26),
      fwd: I(`<path d="M20 7v14" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M7 7l10 7-10 7z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
      replay: I(`<path d="M7 14a7 7 0 1 0 2-5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M6 4v6h6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)
    }
  },
  motion: ({ gsap, RM }) => ({
    reactFinish: true,
    panelIn(p, name) {
      if (RM) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .25 });
      else gsap.fromTo(p, { opacity: 0, x: name === 'caption' ? -30 : 0, y: name === 'caption' ? 0 : 50, rotation: name === 'caption' ? 0 : 2 },
        { opacity: 1, x: 0, y: 0, rotation: 0, duration: .45, ease: 'back.out(1.8)', clearProps: 'transform' });
    },
    caption(p, text) {
      p.innerHTML = `<span class="inner">${this.fmt(text)}</span>`;
      if (RM) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .25 });
      else {
        gsap.fromTo(p, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .32, ease: 'power3.out' });
        gsap.fromTo('#plate', { rotation: -2.6, scale: .97 }, { rotation: -.8, scale: 1, duration: .45, ease: 'back.out(3)' });
      }
    },
    quizIn(els) {
      if (RM) gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: .3 });
      else gsap.fromTo(els, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: .36, ease: 'back.out(2)', stagger: .07 });
    }
  })
});
})();
