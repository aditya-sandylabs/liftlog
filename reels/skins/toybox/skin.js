/* LiftLog live reels — skin: TOYBOX (style layer; lesson-independent).
   Cream world, saturated toy colours, thick ink outlines, chunky sticker plates.
   Owns: theme tokens, chrome icons/classes/strings, chrome motion, sound flavour, layout fit.
   The drawing + per-beat choreography for a lesson live in scenes/<lesson-id>.js.
   (The engine's default chrome motion IS the toybox pilot's, so no motion overrides here.) */
(() => {
const INK = '#2a2340';
const I = (d, w = 22) => `<svg viewBox="0 0 28 28" width="${w}" height="${w}">${d}</svg>`;
ReelEngine.registerSkin({
  id: 'toybox',
  name: 'Toybox',
  scenes: ['start-how-muscle-grows', 'start-safety'],
  kit: ['kit/kit.js'],   /* SCENE KIT: reusable parts, loaded before a scene module (KIT.md) */
  theme: { cream: '#fff6e8', paper: '#fffdf8', tomato: '#ff6b4a', sun: '#ffc83d', mint: '#34c99a', sky: '#4aa8ff', ink: INK, plum: '#3b3260' },
  sound: { kit: 'sprite', src: 'sound/kits/toybox/kit.json', flavor: 'toybox' }   /* synth flavour = fallback until the sprite decodes */,
  layout: { fit: 'scale', vw: 360, vh: 440, gap: 8, reserve: true },   /* reserve: fit for the beat's tallest caption + chips ahead of time (player fitScene) */
  ui: {
    themeColor: '#fff6e8',
    tag: 'tag',
    panelTags: { start: 't-sun', tap: 't-tomato', drag: 't-tomato', quiz: 't-sky', end: 't-mint' },
    capTagCycle: ['t-sun', 't-mint', 't-sky'],
    chipClasses: ['c-mint', 'c-sky', 'c-sun'],
    chipText: (t, i) => (i === 0 ? '+1 ' : '') + t,
    pauseHTML: `<div id="pauseOv" aria-hidden="true"><span class="pbig"><svg viewBox="0 0 40 40" width="40" height="40"><path d="M14 9l18 11-18 11z" fill="${INK}"/></svg></span><b>Paused · tap to play</b></div>`,
    icons: {
      sound: I(`<path d="M5 11h4l6-5v16l-6-5H5z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><g class="on" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"><path d="M19 10q3 4 0 8M22 7q6 7 0 14"/></g><g class="off" stroke="#ff6b4a" stroke-width="3" stroke-linecap="round"><path d="M19 10l6 8M25 10l-6 8"/></g>`, 24),
      playBig: `<svg viewBox="0 0 40 40" width="30" height="30"><path d="M14 9l18 11-18 11z" fill="${INK}"/></svg>`,
      back: I(`<path d="M8 7v14" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M21 7L11 14l10 7z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
      playPause: I(`<g class="i-play"><path d="M10 6l13 8-13 8z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g><g class="i-pause" fill="${INK}"><rect x="7" y="6" width="5" height="16" rx="2"/><rect x="16" y="6" width="5" height="16" rx="2"/></g>`, 26),
      fwd: I(`<path d="M20 7v14" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M7 7l10 7-10 7z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
      replay: I(`<path d="M7 14a7 7 0 1 0 2-5" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M6 4v6h6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`)
    }
  }
});
})();
