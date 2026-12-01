/* LiftLog live reels — skin: SKETCHBOOK (style layer; lesson-independent).
   A coach's notebook come alive: grid paper, self-drawing marker lines, highlighter swipes, sticky
   notes, red-pen marks on answers. Owns: theme tokens, chrome icons/classes/strings, chrome motion
   (caption wipe + highlighter, red-pen loop/strike on answer cards, sticky-note tokens), sound flavour.
   The drawing + per-beat choreography for a lesson live in scenes/<lesson-id>.js. */
(() => {
const INK = '#1f2430';
const f1 = v => (Math.round(v * 10) / 10).toString();
/* a loose red-pen loop that overshoots its start, like circling an answer */
function loop(cx, cy, rx, ry) {
  return `M${f1(cx + rx * .2)} ${f1(cy - ry * 1.02)}C${f1(cx - rx * .7)} ${f1(cy - ry * 1.05)} ${f1(cx - rx * 1.05)} ${f1(cy - ry * .5)} ${f1(cx - rx)} ${f1(cy + ry * .05)}C${f1(cx - rx * .95)} ${f1(cy + ry * .75)} ${f1(cx - rx * .3)} ${f1(cy + ry * 1.02)} ${f1(cx + rx * .15)} ${f1(cy + ry)}C${f1(cx + rx * .8)} ${f1(cy + ry * .98)} ${f1(cx + rx * 1.06)} ${f1(cy + ry * .4)} ${f1(cx + rx)} ${f1(cy - ry * .2)}C${f1(cx + rx * .94)} ${f1(cy - ry * .8)} ${f1(cx + rx * .4)} ${f1(cy - ry * 1.1)} ${f1(cx - rx * .25)} ${f1(cy - ry * .92)}`;
}
const I = (d, w = 22) => `<svg viewBox="0 0 28 28" width="${w}" height="${w}">${d}</svg>`;

ReelEngine.registerSkin({
  id: 'sketchbook',
  name: 'Sketchbook',
  scenes: ['start-how-muscle-grows', 'start-reading-a-workout'],
  kit: ['kit/kit.js'],   /* SCENE KIT: reusable parts, loaded before a scene module (KIT.md) */
  theme: { ink: INK, red: '#e5484d', yellow: '#ffe45c', pink: '#ff8fb1', blue: '#8fd3ff', blueprint: '#3d7fc0', paper: '#fbf8ef' },
  sound: { kit: 'sprite', src: 'sound/kits/sketchbook/kit.json', flavor: 'sketchbook' }   /* synth flavour = fallback until the sprite decodes */,
  layout: { fit: 'scale', vw: 360, vh: 440, gap: 14, reserve: true },   /* reserve: fit for the beat's tallest caption + chips ahead of time; gap 14/16 absorbs the panels' entrance overshoot (fast check: dock never covers the art) */
  ui: {
    themeColor: '#fbf8ef',
    tag: 'tape',
    panelTags: { start: '', tap: 't-p', drag: 't-p', quiz: 't-b', end: 't-y' },
    capTagCycle: ['t-y', 't-p', 't-b'],
    chipClasses: ['c-y', 'c-b', 'c-p'],
    chipText: (t, i) => (i === 0 ? '+1 ' : '') + t,
    cardClass: i => ['s-y', 's-p', 's-b'][i % 3],
    tokenClass: (tok, i) => ['s-y', 's-b', 's-p', 's-g'][i % 4],
    emphasis: (inner, where) => `<span class="hl ${where === 'tap' ? 'hp' : 'hy'} on">${inner}</span>`,
    pauseHTML: `<div id="pauseOv" aria-hidden="true"><span class="pbig"><svg viewBox="0 0 40 40" width="40" height="40"><path d="M14 9l18 11-18 11z" fill="${INK}"/></svg></span><b>Paused · tap to play</b></div>`,
    icons: {
      sound: I(`<path d="M5 11h4l6-5v16l-6-5H5z" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><g class="on" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"><path d="M19 10q3 4 0 8M22 7q6 7 0 14"/></g><g class="off" stroke="#e5484d" stroke-width="2.8" stroke-linecap="round"><path d="M19 10l6 8M25 10l-6 8"/></g>`, 24),
      playBig: `<svg viewBox="0 0 40 40" width="28" height="28"><path d="M14 9l18 11-18 11z" fill="${INK}"/></svg>`,
      back: I(`<path d="M8 7v14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M21 7L11 14l10 7z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
      playPause: I(`<g class="i-play"><path d="M10 6l13 8-13 8z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></g><g class="i-pause" fill="${INK}"><rect x="7" y="6" width="5" height="16" rx="2"/><rect x="16" y="6" width="5" height="16" rx="2"/></g>`, 26),
      fwd: I(`<path d="M20 7v14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M7 7l10 7-10 7z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`),
      replay: I(`<path d="M7 14a7 7 0 1 0 2-5" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M6 4v6h6" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`)
    }
  },
  motion: ({ gsap, RM }) => {
    const esc = ReelEngine.util.esc;
    /* red-pen marks on dock cards: a loop around the right answer, a strike through a wrong one.
       Built at the card's real pixel size so the stroke self-draws cleanly. */
    function penMark(el, kind) {
      el.querySelectorAll('.pm').forEach(n => n.remove());
      const NS = 'http://www.w3.org/2000/svg', w = el.offsetWidth, h = el.offsetHeight, pad = 9;
      const sv = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
      sv.setAttribute('class', 'pm'); sv.setAttribute('aria-hidden', 'true');
      let d;
      if (kind === 'circ') {
        sv.setAttribute('width', w + pad * 2); sv.setAttribute('height', h + pad * 2);
        sv.style.left = -pad + 'px'; sv.style.top = -pad + 'px';
        d = loop(w / 2 + pad, h / 2 + pad, w / 2 + pad - 3, h / 2 + pad - 3);
      } else {
        sv.setAttribute('width', w); sv.setAttribute('height', h);
        sv.style.left = '0px'; sv.style.top = '0px';
        const y = h / 2 + 2, x0 = 52, x1 = w - 14, q = (x1 - x0) / 4;
        d = `M${x0} ${y + 2}C${f1(x0 + q)} ${y - 4} ${f1(x0 + 2 * q)} ${y + 5} ${f1(x0 + 2.4 * q)} ${y}C${f1(x0 + 3 * q)} ${y - 4} ${f1(x1 - q * .4)} ${y + 3} ${x1} ${y - 2}`;
      }
      path.setAttribute('d', d);
      sv.appendChild(path); el.appendChild(sv);
      const L = path.getTotalLength();
      path.style.strokeDasharray = `${L + 2} ${L + 20}`;
      if (RM) path.style.strokeDashoffset = 0;
      else gsap.fromTo(path, { strokeDashoffset: L + 2 }, { strokeDashoffset: 0, duration: kind === 'circ' ? .55 : .3, ease: 'power1.inOut' });
    }
    return {
      /* *x* = yellow highlighter; a caption can ask for pink/blue with { hl: 'hp' | 'hb' } */
      fmt: (s, o = {}) => esc(s).replace(/\*(.+?)\*/g, `<mark class="${o.hl || 'hy'}">$1</mark>`),
      panelIn(p) {
        if (RM) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .25 });
        else gsap.fromTo(p, { opacity: 0, y: 50, rotation: 2 }, { opacity: 1, y: 0, rotation: 0, duration: .5, ease: 'back.out(1.6)', clearProps: 'transform' });
      },
      feedback(el) { gsap.fromTo(el, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: .3, ease: 'back.out(2)' }); },
      caption(p, text, o) {
        p.innerHTML = `<span class="inner">${this.fmt(text, o)}</span>`;
        const marks = [...p.querySelectorAll('mark')];
        if (RM) { gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .25 }); marks.forEach(m => m.classList.add('on')); }
        else {
          gsap.fromTo(p, { clipPath: 'inset(-10% 100% -10% 0%)' }, { clipPath: 'inset(-10% 0% -10% 0%)', duration: .55, ease: 'power1.inOut', clearProps: 'clipPath' });
          gsap.fromTo('#plate', { rotation: -1.2, y: 4 }, { rotation: 0, y: 0, duration: .5, ease: 'back.out(2.5)' });
          gsap.delayedCall(.45, () => marks.forEach(m => m.classList.add('on')));
        }
      },
      chipsIn(chips) {
        if (RM) gsap.fromTo(chips, { opacity: 0 }, { opacity: 1, duration: .3, stagger: .4 });
        else gsap.fromTo(chips, { opacity: 0, scale: .5, y: -30, rotation: i => [-8, 6, -5][i % 3] },
          { opacity: 1, scale: 1, y: 0, rotation: i => [-2.5, 2, -1.5][i % 3], duration: .45, ease: 'back.out(2.4)', stagger: .55 });
      },
      chipsOut(chips, done) { gsap.to(chips, { opacity: 0, y: 10, duration: .25, stagger: .06, onComplete: done }); },
      quizIn(els) {
        if (RM) gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: .3 });
        else gsap.fromTo(els, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .35, ease: 'power2.out', stagger: .08 });
      },
      cardWrong(card) { penMark(card, 'strike'); if (!RM) gsap.fromTo(card, { x: -10 }, { x: 0, duration: .6, ease: 'elastic.out(1.2,.3)' }); },
      cardRight(card) { penMark(card, 'circ'); },
      quizMark(b, kind) { requestAnimationFrame(() => penMark(b, kind)); },
      dragStart(tok) { if (!RM) gsap.to(tok, { rotation: -4, scale: 1.05, duration: .2 }); },
      tokenHome(tok) { gsap.to(tok, { x: 0, y: 0, rotation: 0, scale: 1, duration: RM ? .2 : .5, ease: 'back.out(2)' }); },
      acceptFly(tok, to, viaTap, done) {
        gsap.set(tok, { zIndex: 50 });
        gsap.to(tok, {
          x: to.x, y: to.y, scale: .3, rotation: 20, opacity: 0, duration: viaTap ? .55 : .32, ease: 'power2.in',
          onComplete() { gsap.set(tok, { x: 0, y: 0, scale: 1, rotation: 0, zIndex: '' }); gsap.to(tok, { opacity: 1, duration: .3 }); done(); }
        });
      },
      reject(tok, g, onHit) {
        const t = gsap.timeline();
        gsap.set(tok, { zIndex: 50 });
        if (g.viaTap) t.to(tok, { x: g.cx + g.dx * .8, y: g.cy + g.dy * .8, scale: .75, duration: .4, ease: 'power2.in' });
        t.call(onHit);
        t.to(tok, { x: 0, y: 0, scale: 1, duration: RM ? .3 : 1.15, ease: RM ? 'power1.out' : 'elastic.out(1,.32)' });
        if (!RM) t.fromTo(tok, { rotation: -18 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1,.3)' }, '<');
        t.set(tok, { zIndex: '' });
        return t;
      }
    };
  }
});
})();
