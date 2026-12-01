/* LiftLog live reels — TOYBOX SCENE KIT (reusable parts; lesson-independent). Catalogue: ../KIT.md
   Cream world, saturated toy colours, 3.5 px ink outlines, chunky sticker plates with a 4 px ink drop shadow.

   BLOCKS, not templates: every part is a small function that returns SVG markup (or a GSAP helper that adds
   tweens to a timeline). A lesson scene composes them, draws its own metaphor / staging / showpiece, and adds
   any new part it invents back here so the kit only grows.

     const K = ReelKit.toybox, P = K.parts;            // markup builders (pure strings, no DOM needed)
     const M = K.use(ctx);                             // motion + gag + sound helpers bound to the scene ctx
     html: () => K.svg([P.sky(), P.ground(), P.hero(), …])

   Coordinates: the scene is 360 x 440. Parts drawn at fixed pilot positions take { dx, dy } (a translate
   wrapper) to move; characters/props built around their own origin take { x, y, s } or are wrapped by
   P.place(markup, x, y, s). Ids are parameters wherever a lesson might need two of a thing. */
(() => {
'use strict';
const C = {
  cream: '#fff6e8', paper: '#fffdf8', tomato: '#ff6b4a', sun: '#ffc83d', mint: '#34c99a', sky: '#4aa8ff',
  ink: '#2a2340', plum: '#3b3260', grape: '#a77bff', skin: '#ffd2ad', lilac: '#d9d2e6', grass: '#1f9f78',
  sand: '#f3e7d3', moonL: '#fff3c4', slate: '#8a86a0', blush: '#ffb4a1', coral: '#ff8f7a', rust: '#b8341a',
  red: '#c9341a', wood: '#f3c889', ice: '#bfe3ff', glow: '#fff6c9', mute: '#a9b4c6', straw: '#e8c98a'
};
const I = C.ink;
const n = v => +(+v).toFixed(2);
/* a sticker's hard ink shadow (same rect, 4 px down) */
const SH = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${I}" transform="translate(0 4)"/>`;
const mv = (o, s) => (o && (o.dx || o.dy) ? `<g transform="translate(${o.dx || 0} ${o.dy || 0})">${s}</g>` : s);
const svg = (parts, o = {}) => `<svg id="${o.id || 'scene'}" viewBox="0 0 ${o.w || 360} ${o.h || 440}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">\n${parts.join('\n')}\n</svg>`;
const place = (s, x = 0, y = 0, sc = 1, id) => `<g${id ? ` id="${id}"` : ''} transform="translate(${x} ${y})${sc !== 1 ? ` scale(${sc})` : ''}">${s}</g>`;
const gag = (id, inner, o = {}) => `<g id="${id}" class="gag${o.cls ? ' ' + o.cls : ''}" opacity="0"${o.attrs || ''}>${inner}</g>`;
const star8 = 'M0-8Q2-2 8 0Q2 2 0 8Q-2 2-8 0Q-2-2 0-8Z', star6 = 'M0-6Q1.5-1.5 6 0Q1.5 1.5 0 6Q-1.5 1.5-6 0Q-1.5-1.5 0-6Z';
const CLOUD = 'M0 0h58a14 14 0 0 0-6-27a18 18 0 0 0-34-6a14 14 0 0 0-18 33z';
const GROUND = 'M-3000 398H-200Q-100 386 0 396Q180 378 360 396Q460 386 560 398H3400V5000H-3000Z';

/* ============================================================ PARTS (markup) */
const P = {
  svg, place, gag, SH,
  /* ---- scenery ---- */
  defs: (o = {}) => `<defs>\n<clipPath id="${o.clip || 'gclip'}"><rect x="24" y="196" width="26" height="160" rx="13"/></clipPath>\n</defs>`,
  sun: () => `<g id="sun">\n<g id="sunRays" stroke="${I}" stroke-width="3.5" stroke-linecap="round">\n<path d="M62 44v-9M62 116v9M26 80h-9M98 80h9M37 55l-6-6M87 105l6 6M87 55l6-6M37 105l-6 6"/>\n</g>\n<circle cx="62" cy="80" r="24" fill="${C.sun}" stroke="${I}" stroke-width="3.5"/>\n<circle cx="54" cy="78" r="2.6" fill="${I}"/><circle cx="70" cy="78" r="2.6" fill="${I}"/>\n<path d="M55 86q7 6 14 0" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>\n</g>`,
  moon: () => `<g id="moon">\n<path d="M68 54a24 24 0 1 0 14 38a19 19 0 1 1 -14 -38z" fill="${C.moonL}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>\n<circle cx="62" cy="82" r="2.4" fill="${I}"/><path d="M58 90q4 3 8 0" fill="none" stroke="${I}" stroke-width="2.5" stroke-linecap="round"/>\n</g>`,
  stars: (pts = [[122, 40, 8], [184, 22, 6], [108, 112, 6], [342, 112, 8]]) => `<g id="stars" fill="${C.sun}" stroke="${I}" stroke-width="2" stroke-linejoin="round">\n${pts.map(([x, y, r]) => `<path class="star" transform="translate(${x} ${y})" d="${r === 6 ? star6 : star8}"/>`).join('\n')}\n</g>`,
  cloud: (id, x, y, sc, sw = 3.5) => `<g id="${id}"><path transform="translate(${x} ${y})${sc ? ` scale(${sc})` : ''}" d="${CLOUD}" fill="#fff" stroke="${I}" stroke-width="${sw}" stroke-linejoin="round"/></g>`,
  /* sun + moon + stars + two clouds (the day/night sky; see M.toNight) */
  sky: () => `<!-- sky -->\n${P.sun()}\n${P.moon()}\n${P.stars()}\n${P.cloud('cloud1', 18, 150)}\n${P.cloud('cloud2', 226, 112, '.8', 4)}`,
  /* grass hill running far past the frame (so scaling never shows an edge) + its night tint + tufts */
  ground: () => `<!-- ground (runs far past the frame so scaling never shows an edge) -->\n<path id="ground" d="${GROUND}" fill="${C.mint}" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>\n<path id="groundNight" d="${GROUND}" fill="${I}" opacity="0"/>\n<g fill="none" stroke="${C.grass}" stroke-width="3" stroke-linecap="round">\n<path d="M22 410l4-7 4 7M70 420l4-7 4 7M300 414l4-7 4 7M340 424l4-7 4 7M150 428l4-7 4 7M232 420l4-7 4 7"/>\n</g>`,

  /* ---- meters ---- */
  /* vertical effort gauge (#gfill scaled by M.gauge); top word + bottom label */
  gauge: (o = {}) => mv(o, `<!-- effort gauge -->\n<g id="${o.id || 'gauge'}">\n<text id="gHard" x="37" y="187" text-anchor="middle" class="st" font-size="12.5" fill="${C.rust}">${o.top || 'HARD'}</text>\n<rect x="24" y="196" width="26" height="160" rx="13" fill="#fff"/>\n<g clip-path="url(#${o.clip || 'gclip'})"><rect id="gfill" x="24" y="196" width="26" height="160" fill="${C.sun}"/></g>\n<path d="M50 236h-8M50 276h-8M50 316h-8" stroke="${I}" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>\n<rect x="24" y="196" width="26" height="160" rx="13" fill="none" stroke="${I}" stroke-width="3.5"/>\n<text x="37" y="377" text-anchor="middle" class="st" font-size="11">${o.label || 'EFFORT'}</text>\n</g>`),

  /* ---- gym equipment ---- */
  /* cable machine: post, jib, pulley, rope (drawn every tick by M.cableRig), LIGHT / HEAVY stacks */
  cableRig: (o = {}) => `<!-- cable rig: post, jib, pulley, rope, weight -->\n<g id="rig">\n<rect x="344" y="116" width="12" height="282" rx="6" fill="${C.sky}" stroke="${I}" stroke-width="3.5"/>\n<rect x="294" y="110" width="62" height="13" rx="6.5" fill="${C.sky}" stroke="${I}" stroke-width="3.5"/>\n<path d="M300 123v8" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/>\n<polyline id="ropeGlow" fill="none" stroke="${C.sun}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity="0" points="0,0"/>\n<polyline id="rope" fill="none" stroke="${I}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="0,0"/>\n<circle cx="300" cy="144" r="13" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<circle cx="300" cy="144" r="3.5" fill="${I}"/>\n<g id="wt">\n<g id="wLight">\n<path d="M304 362q9-14 18 0" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>\n<rect x="290" y="361" width="46" height="31" rx="9" fill="${C.plum}" stroke="${I}" stroke-width="3.5"/>\n<text x="313" y="381.5" text-anchor="middle" class="st" font-size="11" fill="${C.cream}">${o.light || 'LIGHT'}</text>\n</g>\n<g id="wHeavy">\n<path d="M302 346q11-15 22 0" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>\n<rect x="285" y="345" width="56" height="47" rx="11" fill="${C.plum}" stroke="${I}" stroke-width="3.5"/>\n<rect x="291" y="351" width="12" height="5" rx="2.5" fill="${C.cream}" opacity=".35"/>\n<text x="313" y="374" text-anchor="middle" class="st" font-size="12" fill="${C.cream}">${o.heavy || 'HEAVY'}</text>\n</g>\n</g>\n</g>`,
  /* barbell centred on (cx, y): bar half-length `half`, big + small plates each side */
  barbell: (o = {}) => {
    const x = o.cx ?? 0, y = o.y ?? -38, h = o.half ?? 40, pc = o.plate || C.plum;
    return `<g id="${o.id || 'gEgoBar'}"><path d="M${x - h} ${y}H${x + h}" stroke="${I}" stroke-width="5" stroke-linecap="round"/>\n    <rect x="${x - h - 12}" y="${y - 22}" width="13" height="44" rx="4" fill="${pc}" stroke="${I}" stroke-width="3"/><rect x="${x - h}" y="${y - 16}" width="8" height="32" rx="3" fill="${pc}" stroke="${I}" stroke-width="2.5"/>\n    <rect x="${x + h - 1}" y="${y - 22}" width="13" height="44" rx="4" fill="${pc}" stroke="${I}" stroke-width="3"/><rect x="${x + h - 8}" y="${y - 16}" width="8" height="32" rx="3" fill="${pc}" stroke="${I}" stroke-width="2.5"/></g>`;
  },
  /* NEW (kit): a dumbbell around (0,0), length 2*half */
  dumbbell: (o = {}) => { const h = o.half ?? 18, c = o.color || C.plum;
    return `<g${o.id ? ` id="${o.id}"` : ''}><path d="M${-h} 0H${h}" stroke="${I}" stroke-width="5" stroke-linecap="round"/><rect x="${-h - 6}" y="-11" width="11" height="22" rx="4" fill="${c}" stroke="${I}" stroke-width="3"/><rect x="${h - 5}" y="-11" width="11" height="22" rx="4" fill="${c}" stroke="${I}" stroke-width="3"/></g>`; },
  /* NEW (kit): a single weight plate (0,0 = centre) with a number */
  plate: (o = {}) => { const r = o.r ?? 20;
    return `<g${o.id ? ` id="${o.id}"` : ''}>${SH(-r, -r, r * 2, r * 2, r)}<circle r="${r}" fill="${o.color || C.plum}" stroke="${I}" stroke-width="3.5"/><circle r="${n(r * .3)}" fill="${C.cream}" stroke="${I}" stroke-width="2.5"/>${o.text ? `<text y="${n(-r * .48)}" text-anchor="middle" class="st" font-size="${n(r * .42)}" fill="${C.cream}">${o.text}</text>` : ''}</g>`; },
  /* NEW (kit): flat bench, feet at y=0, centred on x=0, width w */
  bench: (o = {}) => { const w = o.w ?? 120, h = o.h ?? 46;
    return `<g${o.id ? ` id="${o.id}"` : ''}><ellipse cx="0" cy="1" rx="${w / 2 + 8}" ry="5" fill="${I}" opacity=".16"/><path d="M${-w / 2 + 14} 0V${-h + 10}M${w / 2 - 14} 0V${-h + 10}" stroke="${I}" stroke-width="9" stroke-linecap="round"/><path d="M${-w / 2 + 14} 0V${-h + 10}M${w / 2 - 14} 0V${-h + 10}" stroke="${C.slate}" stroke-width="4" stroke-linecap="round"/>${SH(-w / 2, -h, w, 18, 9)}<rect x="${-w / 2}" y="${-h}" width="${w}" height="18" rx="9" fill="${o.color || C.tomato}" stroke="${I}" stroke-width="3.5"/><path d="M${-w / 2 + 12} ${-h + 5}h${n(w * .35)}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>`; },
  /* NEW (kit): squat/bench rack, feet at y=0; uprights at ±half; safety arms at armY (from the floor, negative up);
     J-hooks at hookY. Classes: .rkSafety (the arms) for M.highlight / a glow. */
  rack: (o = {}) => { const h = o.half ?? 70, H = o.h ?? 230, a = o.armY ?? -96, j = o.hookY ?? -150;
    const up = x => `<rect x="${x - 6}" y="${-H}" width="12" height="${H}" rx="5" fill="${C.sky}" stroke="${I}" stroke-width="3.5"/>`;
    return `<g${o.id ? ` id="${o.id}"` : ''}><ellipse cx="0" cy="1" rx="${h + 22}" ry="5" fill="${I}" opacity=".16"/>${up(-h)}${up(h)}<rect x="${-h - 10}" y="${-H - 8}" width="${2 * h + 20}" height="12" rx="6" fill="${C.sky}" stroke="${I}" stroke-width="3.5"/>
      <g class="rkSafety"><rect x="${-h - 26}" y="${a - 5}" width="38" height="10" rx="5" fill="${C.sun}" stroke="${I}" stroke-width="3"/><rect x="${h - 12}" y="${a - 5}" width="38" height="10" rx="5" fill="${C.sun}" stroke="${I}" stroke-width="3"/></g>
      <path d="M${-h + 6} ${j}h10v-12M${h - 6} ${j}h-10v-12" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`; },

  /* ---- the hero: a friendly building muscle (feet line y=396, centre x=180) ----
     o.label (MUSCLE) · o.inner = markup inside #bldPos after the body (e.g. the drop ring) ·
     o.cap = 'crew' swaps the hard hat for a cabin-crew cap (#hat stays the hat group) */
  hero: (o = {}) => `<!-- the muscle: a friendly building -->\n<g id="bldPos"><g id="bldIdle"><g id="bld">\n<ellipse cx="180" cy="396" rx="98" ry="9" fill="${I}" opacity=".14"/>\n<g id="armL">\n<path d="M116 298Q98 302 95 326" fill="none" stroke="${I}" stroke-width="21" stroke-linecap="round"/>\n<path d="M116 298Q98 302 95 326" fill="none" stroke="${C.tomato}" stroke-width="12.5" stroke-linecap="round"/>\n<circle cx="95" cy="327" r="9.5" fill="${C.tomato}" stroke="${I}" stroke-width="3.5"/>\n</g>\n<g id="floor">\n<rect x="114" y="184" width="132" height="44" rx="12" fill="${C.mint}" stroke="${I}" stroke-width="4"/>\n<path d="M136 196h18M174 196h18M210 196h18M152 212h18M190 212h18" stroke="${C.grass}" stroke-width="4" stroke-linecap="round"/>\n</g>\n<rect x="110" y="222" width="140" height="172" rx="24" fill="${C.tomato}" stroke="${I}" stroke-width="4"/>\n<path d="M123 262V246q0-10 9-12" fill="none" stroke="#ffa48c" stroke-width="6" stroke-linecap="round"/>\n<path d="M124 344h16M224 338h12M232 248h8M122 374h10M236 368h6" stroke="${I}" stroke-width="3" stroke-linecap="round" opacity=".22"/>\n<g id="brows" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round" opacity="0">\n<path d="M136 247l22 7M224 247l-22 7"/>\n</g>\n<g id="eyes"><g id="blink">\n<g id="eyesOpen">\n<rect x="134" y="258" width="30" height="35" rx="11" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<rect x="196" y="258" width="30" height="35" rx="11" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<g class="pupil"><circle cx="149" cy="277" r="7.5" fill="${I}"/><circle cx="151.5" cy="274.2" r="2.3" fill="#fff"/></g>\n<g class="pupil"><circle cx="211" cy="277" r="7.5" fill="${I}"/><circle cx="213.5" cy="274.2" r="2.3" fill="#fff"/></g>\n</g>\n<g id="eyesShut" opacity="0">\n<rect x="134" y="258" width="30" height="35" rx="11" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<rect x="196" y="258" width="30" height="35" rx="11" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<path d="M140 277q9 8 18 0M202 277q9 8 18 0" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round"/>\n</g>\n</g></g>\n<ellipse cx="130" cy="307" rx="9" ry="5.5" fill="${C.blush}"/>\n<ellipse cx="230" cy="307" rx="9" ry="5.5" fill="${C.blush}"/>\n<g id="mouths">\n<g id="mSmile"><path d="M163 313Q180 340 197 313Z" fill="${I}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><path d="M172 324q8-5 16 0q-8 6-16 0z" fill="${C.coral}"/></g>\n<g id="mStrain" opacity="0"><rect x="163" y="311" width="34" height="15" rx="6" fill="#fff" stroke="${I}" stroke-width="3.5"/><path d="M164 318.5h32M174 312v13M186 312v13" stroke="${I}" stroke-width="2.5"/></g>\n<g id="mO" opacity="0"><ellipse cx="180" cy="320" rx="7.5" ry="9.5" fill="${I}"/></g>\n<g id="mSleep" opacity="0"><path d="M170 320q10 6 20 0" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/></g>\n<g id="mFrown" opacity="0"><path d="M166 326q14-13 28 0" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/></g>\n</g>\n<path id="sweat" d="M240 240q7 9 0 13q-7-4 0-13z" fill="${C.sky}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round" opacity="0"/>\n<rect x="142" y="350" width="76" height="25" rx="8" fill="${C.cream}" stroke="${I}" stroke-width="3"/>\n<text x="180" y="367.5" text-anchor="middle" class="st" font-size="13.5" letter-spacing="1">${o.label || 'MUSCLE'}</text>\n<g id="armR">\n<path id="armRo" d="M246 298Q262 296 272 304" fill="none" stroke="${I}" stroke-width="21" stroke-linecap="round"/>\n<path id="armRi" d="M246 298Q262 296 272 304" fill="none" stroke="${C.tomato}" stroke-width="12.5" stroke-linecap="round"/>\n<circle id="handR" cx="272" cy="304" r="9.5" fill="${C.tomato}" stroke="${I}" stroke-width="3.5"/>\n</g>\n${o.cap === 'crew' ? P.crewCap() : P.hardHat(o)}${o.scarf ? P.crewScarf() : ''}\n<g id="zzz" class="st" fill="${I}">\n<text class="z" x="250" y="196" font-size="20">z</text>\n<text class="z" x="262" y="178" font-size="16">z</text>\n<text class="z" x="272" y="162" font-size="13">z</text>\n</g>\n</g></g>${o.inner ? '\n' + o.inner : ''}\n</g>`,
  hardHat: (o = {}) => `<g id="hat">\n<path d="M122 226Q122 166 180 164Q238 166 238 226Z" fill="${C.sun}" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>\n<path d="M170 168Q168 196 170 222M190 168Q192 196 190 222" fill="none" stroke="${I}" stroke-width="3" opacity=".3"/>\n<path d="M138 206q2-22 20-30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>\n<rect x="104" y="218" width="152" height="16" rx="8" fill="${C.sun}" stroke="${I}" stroke-width="4"/>\n<g id="${o.hatSlot || 'w3slot'}"></g>\n</g>`,
  /* NEW (kit): cabin-crew cap for the hero (same #hat id, sits on the head at y≈222) */
  crewCap: () => `<g id="hat">\n<path d="M128 226Q130 186 180 182Q230 186 232 226Z" fill="${C.plum}" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>\n<rect x="118" y="214" width="124" height="14" rx="7" fill="${C.plum}" stroke="${I}" stroke-width="4"/>\n<path d="M166 198h28l-4 10h-20z" fill="${C.sun}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/>\n<path d="M142 204q4-14 18-18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>\n<g id="w3slot"></g>\n</g>`,
  /* the dashed drop ring around the hero (testids the player needs) */
  dropRing: (o = {}) => `<g id="dropZone" data-testid="drop-zone" role="button" tabindex="-1" aria-label="${o.label || 'The muscle build site. Drop supplies here.'}">\n<rect id="ring" x="${o.x ?? 86}" y="${o.y ?? 138}" width="${o.w ?? 188}" height="${o.h ?? 262}" rx="34" fill="${C.mint}" fill-opacity="0" stroke="${C.sky}" stroke-width="4" stroke-dasharray="12 10" stroke-linecap="round"/>\n<rect id="zoneHit" x="${o.x ?? 86}" y="${o.y ?? 138}" width="${o.w ?? 188}" height="${o.h ?? 262}" rx="34" fill="#fff" fill-opacity="0"/>\n</g>`,

  /* ---- crew members ---- */
  /* a hard-hat crew member with a hammer (feet at 0,0). Rig with M.crew */
  worker: (id, body = C.mint, hat = C.sun, flip) => `<g id="${id}" class="worker" opacity="0"><g class="wf" transform="scale(${flip ? -1.2 : 1.2} 1.2)"><g class="wb">
    <ellipse cx="0" cy="1" rx="17" ry="4" fill="${I}" opacity=".16"/>
    <g class="ham"><path d="M12 -17L23 -32" stroke="${I}" stroke-width="4" stroke-linecap="round"/>
      <rect x="15" y="-41" width="18" height="10" rx="3" fill="#fff" stroke="${I}" stroke-width="3" transform="rotate(35 24 -36)"/></g>
    <path d="M-17 0C-20-24-12-39 0-39C12-39 20-24 17 0Z" fill="${body}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="-6" cy="-19" rx="2.6" ry="3.4" fill="${I}"/><ellipse cx="6" cy="-19" rx="2.6" ry="3.4" fill="${I}"/>
    <path d="M-4 -11.5Q0 -7.5 4 -11.5" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="-11" cy="-11" rx="3" ry="2" fill="#fff" opacity=".45"/>
    <g class="wh"><path d="M-15 -30Q-15 -48 0 -48Q15 -48 15 -30Z" fill="${hat}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="-19" y="-33" width="38" height="7.5" rx="3.75" fill="${hat}" stroke="${I}" stroke-width="3"/></g>
    <g class="bang" opacity="0"><path d="M36 -44l3 6 6-3-2 7 7 2-7 3 3 6-7-2-2 7-3-6-6 3 1-7-7-2 7-3-3-6 7 2z" fill="${C.sun}" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"/></g>
  </g></g></g>`,
  /* a person: the wedding uncle (feet at 0,0; arms #<id>AL / #<id>AR raised for dancing) */
  dancer: (o = {}) => { const id = o.id || 'gUncle', sk = o.skin || C.skin, sh = o.shirt || C.sun;
    return `<g id="${id}B">
  <ellipse cx="0" cy="0" rx="22" ry="4" fill="${I}" opacity=".16"/>
  <path d="M-7 -14v13M7 -14v13" stroke="${I}" stroke-width="6" stroke-linecap="round"/>
  <g id="${id}AL"><path d="M-14 -50L-20 -80" stroke="${I}" stroke-width="9" stroke-linecap="round"/><path d="M-14 -50L-20 -80" stroke="${sk}" stroke-width="4" stroke-linecap="round"/><circle cx="-20" cy="-82" r="5" fill="${sk}" stroke="${I}" stroke-width="2.5"/></g>
  <g id="${id}AR"><path d="M14 -50L20 -80" stroke="${I}" stroke-width="9" stroke-linecap="round"/><path d="M14 -50L20 -80" stroke="${sk}" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="-82" r="5" fill="${sk}" stroke="${I}" stroke-width="2.5"/></g>
  <path d="M-19 -12C-24 -40 -18 -58 0 -58C18 -58 24 -40 19 -12Z" fill="${sh}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M0 -56v14" stroke="${I}" stroke-width="2.5" opacity=".5"/><circle cx="0" cy="-36" r="1.8" fill="${I}"/><circle cx="0" cy="-28" r="1.8" fill="${I}"/>
  <circle cx="0" cy="-72" r="14" fill="${sk}" stroke="${I}" stroke-width="3.5"/>
  <path d="M-13 -76q-3-8 3-11M13 -76q3-8-3-11" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="-5.5" cy="-74" r="4.5" fill="#fff" stroke="${I}" stroke-width="2.5"/><circle cx="5.5" cy="-74" r="4.5" fill="#fff" stroke="${I}" stroke-width="2.5"/><circle cx="-5" cy="-74" r="1.6" fill="${I}"/><circle cx="6" cy="-74" r="1.6" fill="${I}"/>
  <path d="M-9 -65q4.5-4 9 0q4.5-4 9 0q-4.5 3-9 1q-4.5 2-9-1z" fill="${I}"/><path d="M-3.5 -60.5q3.5 2.5 7 0" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round"/>
</g>`; },
  /* the show-off gym bro with a barbell (feet at 0,0): #<id>B body, #<id>Up raised arms, #<id>Chest arms at chest,
     #<id>Bar the barbell, #<id>Sweat */
  egoLifter: (o = {}) => { const id = o.id || 'gEgo', c = o.color || C.grape;
    return `<g id="${id}B">
  <ellipse cx="0" cy="0" rx="26" ry="4.5" fill="${I}" opacity=".16"/>
  <path d="M-9 -16v15M9 -16v15" stroke="${I}" stroke-width="7" stroke-linecap="round"/>
  <g id="${id}Up" opacity="0"><path d="M-19 -60L-30 -90M19 -60L30 -90" stroke="${I}" stroke-width="10" stroke-linecap="round"/><path d="M-19 -60L-30 -90M19 -60L30 -90" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>
  <path d="M-25 -14C-29 -50 -21 -80 0 -80C21 -80 29 -50 25 -14Z" fill="${c}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-12 -40q6 4 12 0q6 4 12 0" fill="none" stroke="${I}" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>
  <path d="M-18 -62h36" stroke="${I}" stroke-width="3"/><rect x="-18" y="-65" width="16" height="10" rx="3.5" fill="${I}"/><rect x="2" y="-65" width="16" height="10" rx="3.5" fill="${I}"/><path d="M-14 -62.5l4-1.5M6 -62.5l4-1.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M-6 -48q7 4 13-2" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>
  <g id="${id}Chest"><path d="M-21 -48L-30 -38M21 -48L30 -38" stroke="${I}" stroke-width="10" stroke-linecap="round"/><path d="M-21 -48L-30 -38M21 -48L30 -38" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>
  ${P.barbell({ id: id + 'Bar' })}
  <path id="${id}Sweat" d="M27 -74q5 6 0 9q-5-3 0-9z" fill="${C.sky}" stroke="${I}" stroke-width="1.8" opacity="0"/>
</g>`; },
  /* a small sore muscle buddy with a bandage + sweat drop (feet at 0,0), body #<id>B */
  soreBuddy: (o = {}) => `<g id="${o.id || 'gSore'}B"><g transform="scale(1.3)">
  <path d="M-12 0C-14 -17 -9 -28 0 -28C9 -28 14 -17 12 0Z" fill="${o.color || C.tomato}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="-12" y="-16" width="24" height="7" rx="2" fill="${C.cream}" stroke="${I}" stroke-width="2" transform="rotate(-14 0 -12)"/>
  <path d="M-7 -23l3 2-3 2M7 -23l-3 2 3 2" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-4 -6q2-2 4 0q2 2 4 0" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round"/>
  <path d="M12 -26q4 5 0 8q-4-3 0-8z" fill="${C.sky}" stroke="${I}" stroke-width="1.6"/></g></g>`,
  /* the delivery scooter + rider with a food box (origin = ground under the scooter). #<id>B body, #<id>Box,
     .sl speed lines. Animate with M.zipIn / M.zipOut */
  scooter: (o = {}) => { const id = o.id || 'gScoot';
    return `<g id="${id}B">
  <g class="sl" stroke="${I}" stroke-width="3.5" stroke-linecap="round" opacity="0"><path d="M-74 -50h-24M-70 -34h-34M-76 -18h-20"/></g>
  <ellipse cx="-2" cy="0" rx="50" ry="5" fill="${I}" opacity=".15"/>
  <g id="${id}Box">${SH(-58, -74, 34, 30, 5)}<rect x="-58" y="-74" width="34" height="30" rx="5" fill="${o.box || C.sun}" stroke="${I}" stroke-width="3"/><path d="M-58 -63h34" stroke="${I}" stroke-width="2.5"/><path d="M-46 -54h10" stroke="${I}" stroke-width="2.5" stroke-linecap="round" opacity=".4"/></g>
  <path d="M-30 -40C-32 -62 -24 -74 -12 -74C0 -74 6 -62 4 -40Z" fill="${C.mint}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="-15" cy="-57" rx="2" ry="2.6" fill="${I}"/><ellipse cx="-5" cy="-57" rx="2" ry="2.6" fill="${I}"/>
  <path d="M-29 -66Q-27 -86 -12 -86Q3 -86 5 -66Z" fill="${C.sky}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><rect x="-31" y="-69" width="38" height="6" rx="3" fill="${C.sky}" stroke="${I}" stroke-width="2.5"/>
  <path d="M0 -52L30 -62" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M0 -52L30 -62" stroke="${C.mint}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-46 -22H22L34 -62" fill="none" stroke="${I}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-46 -22H22L34 -62" fill="none" stroke="${C.tomato}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M26 -64h16" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
  <path d="M-52 -24q0-17 22-17h16q9 0 10 17z" fill="${C.tomato}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="-34" cy="-11" r="11" fill="${I}"/><circle cx="-34" cy="-11" r="4" fill="${C.cream}"/><circle cx="30" cy="-11" r="11" fill="${I}"/><circle cx="30" cy="-11" r="4" fill="${C.cream}"/>
</g>`; },
  /* empty spotter: dashed person outline + a SPOTTER name plate (pilot position x≈300, feet y=392) */
  spotter: (o = {}) => mv(o, `
  <g fill="none" stroke="${I}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round" opacity=".5"><circle cx="300" cy="304" r="15"/><path d="M278 392V346q0-20 22-20q22 0 22 20V392"/></g>
  ${SH(266, 256, 68, 22, 6)}<rect x="266" y="256" width="68" height="22" rx="6" fill="#fff" stroke="${I}" stroke-width="3"/><text x="300" y="271.5" text-anchor="middle" class="st" font-size="10" letter-spacing="1">${o.text || 'SPOTTER'}</text>`),

  /* ---- props: phones, screens, paper ---- */
  /* the mirror-selfie phone on a stick, held by the hero's left hand */
  selfiePhone: () => `
  <path d="M94 322L71 256" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M94 322L71 256" stroke="${C.lilac}" stroke-width="3" stroke-linecap="round"/>
  ${SH(50, 196, 40, 62, 9)}<rect x="50" y="196" width="40" height="62" rx="9" fill="${C.sky}" stroke="${I}" stroke-width="3.5"/>
  <circle cx="61" cy="209" r="6.5" fill="${I}"/><circle cx="63" cy="207" r="2" fill="#fff"/><circle cx="77" cy="208" r="3.6" fill="${C.sun}" stroke="${I}" stroke-width="2"/>
  <rect x="58" y="226" width="24" height="5" rx="2.5" fill="#fff" opacity=".5"/>`,
  /* the camera flash star (#gFlash, at the phone's flash) + a full-screen white rect (#gFlashAll) — M.flash */
  flashStar: (x = 77, y = 208) => `<g id="gFlash" class="gag" opacity="0"><path transform="translate(${x} ${y})" d="M0-30L7-9 28-12 11 2 22 22 2 11-6 30-9 9-30 6-11-4-24-20-5-9z" fill="#fff" stroke="${C.sun}" stroke-width="3.5" stroke-linejoin="round"/></g>`,
  flashAll: () => `<rect id="gFlashAll" x="-600" y="-600" width="1600" height="1700" fill="#fff" opacity="0"/>`,
  /* buzzing phone + a text bubble with grey lines (.ln) + a slammed stamp (#<id>St). Pilot box x 112..274 */
  textAlert: (o = {}) => { const id = o.id || 'gUrg';
    return `<g transform="translate(8 0)">
  <g id="${id}Ph">${SH(112, 58, 30, 52, 7)}<rect x="112" y="58" width="30" height="52" rx="7" fill="${C.plum}" stroke="${I}" stroke-width="3.5"/><rect x="117" y="64" width="20" height="36" rx="3" fill="${C.sky}"/>
    <path d="M106 70l-6-3M106 84h-7M106 98l-6 3" stroke="${I}" stroke-width="3" stroke-linecap="round"/></g>
  ${SH(150, 48, 124, 66, 14)}<rect x="150" y="48" width="124" height="66" rx="14" fill="#fff" stroke="${I}" stroke-width="3.5"/>
  <path d="M182 112l-8 16 20-15z" fill="#fff" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><path d="M180 111h16" stroke="#fff" stroke-width="5"/>
  <rect class="ln" x="164" y="62" width="84" height="8" rx="4" fill="${C.lilac}"/><rect class="ln" x="164" y="76" width="58" height="8" rx="4" fill="${C.lilac}"/>
  <g id="${id}St"><g transform="rotate(-8 212 98)"><rect x="170" y="86" width="84" height="25" rx="5" fill="${o.stamp || C.tomato}" stroke="${I}" stroke-width="3"/><text x="212" y="104" text-anchor="middle" class="st" font-size="14.5" letter-spacing="1.5" fill="#fff">${o.text || 'URGENT'}</text></g></g>
</g>`; },
  /* a dark scoreboard screen with a heading + score, a bat (#<id>Bat) and ball (#<id>Ball) */
  scoreboard: (o = {}) => { const id = o.id || 'gIpl';
    return `${SH(112, 84, 96, 54, 10)}<rect x="112" y="84" width="96" height="54" rx="10" fill="${C.plum}" stroke="${I}" stroke-width="3.5"/>
  <text x="160" y="103" text-anchor="middle" class="st" font-size="13" fill="${C.sun}" letter-spacing="2">${o.title || 'IPL'}</text><text x="160" y="128" text-anchor="middle" class="st" font-size="18" fill="${C.cream}">${o.score || '182/4'}</text>
  <g id="${id}Bat"><path d="M211 92l5 8" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/><rect x="211" y="99" width="13" height="40" rx="5" fill="${C.wood}" stroke="${I}" stroke-width="3" transform="rotate(-20 217 119)"/></g>
  <circle id="${id}Ball" cx="232" cy="98" r="5.5" fill="${C.tomato}" stroke="${I}" stroke-width="2.5"/>`; },
  /* a pill-shaped chat bubble with a tail; text or "…" dots */
  chat: (o = {}) => { const { x, y, w, fill = '#fff', text } = o, h = 26;
    if (!text) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${fill}" stroke="${I}" stroke-width="3"/><path d="M${x + w - 6} ${y + 22}l12 8-15-2z" fill="${fill}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="${x + 15}" cy="${y + 13}" r="2.8" fill="${I}"/><circle cx="${x + 25}" cy="${y + 13}" r="2.8" fill="${I}"/><circle cx="${x + 35}" cy="${y + 13}" r="2.8" fill="${I}"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="13" fill="${fill}" stroke="${I}" stroke-width="3"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" class="st" font-size="12">${text}</text>`; },
  /* musical notes */
  notes: (o = {}) => `<text x="${o.x1 ?? 84}" y="${o.y1 ?? 282}" font-size="22">♪</text><text x="${o.x2 ?? 14}" y="${o.y2 ?? 292}" font-size="18">♫</text>`,
  /* a camera on a tripod (feet at 0,0); #<id>Body flips, #<id>Rec / #<id>Txt the REC light */
  camera: (o = {}) => { const id = o.id || 'gCam';
    return `
  <path d="M0 -58L-17 0M0 -58L17 0M0 -58V0" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/>
  <g id="${id}Body">${SH(-22, -88, 40, 28, 6)}<rect x="-22" y="-88" width="40" height="28" rx="6" fill="${C.plum}" stroke="${I}" stroke-width="3.5"/>
    <rect x="16" y="-82" width="11" height="16" rx="3" fill="${C.sky}" stroke="${I}" stroke-width="3"/>
    <circle id="${id}Rec" cx="-14" cy="-80" r="3.5" fill="${C.tomato}"/><text id="${id}Txt" x="-8" y="-76.5" class="st" font-size="8" fill="${C.cream}">REC</text></g>
`; },
  /* a paper bill (heading + faint lines); pilot box x 272..336 */
  bill: (o = {}) => `<g transform="rotate(6 304 140)">${SH(272, 100, 64, 80, 6)}<rect x="272" y="100" width="64" height="80" rx="6" fill="#fff" stroke="${I}" stroke-width="3"/>
  <text x="304" y="119" text-anchor="middle" class="st" font-size="11.5" letter-spacing="1.5">${o.title || 'BILL'}</text><path d="M282 130h44M282 142h30M282 154h38" stroke="${I}" stroke-width="2.5" stroke-linecap="round" opacity=".22"/></g>`,
  coin: (x = 318, y = 166) => `<circle cx="${x}" cy="${y}" r="10.5" fill="${C.sun}" stroke="${I}" stroke-width="3"/><path d="M${x - 4} ${y - 6}v11" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`,
  /* a rubber-stamp plate (rotated rect + spaced word) — PAID, BORING, WORKING, SENT, EXIT…
     { cx, cy, w, h, rx, rot, rcx, rcy, text, fs, ls, color, fill, fo, sw, ty } */
  stampPlate: (o) => `<g transform="rotate(${o.rot} ${o.rcx ?? o.cx} ${o.rcy ?? o.cy})"><rect x="${n(o.cx - o.w / 2 + (o.ox || 0))}" y="${n(o.cy - o.h / 2)}" width="${o.w}" height="${o.h}" rx="${o.rx ?? 5}" fill="${o.fill || '#fff'}" fill-opacity="${o.fo ?? .9}" stroke="${o.color}" stroke-width="${o.sw ?? 3}"/><text x="${o.cx}" y="${o.ty ?? n(o.cy + o.fs * .36)}" text-anchor="middle" class="st" font-size="${o.fs}" letter-spacing="${o.ls ?? 1}" fill="${o.color}">${o.text}</text></g>`,
  /* the 2 a.m. phone: glow, screen, scrolling feed (#<id>Feed), clock (#<id>Clock); pilot at (300,146) */
  nightPhone: (o = {}) => { const id = o.id || 'gNight';
    return `<g transform="translate(300 146) scale(1.3) translate(-300 -132)"><circle id="${id}Glow" cx="300" cy="132" r="44" fill="${C.glow}" opacity=".6"/>
  <g id="${id}Ph">${SH(282, 100, 36, 64, 8)}<rect x="282" y="100" width="36" height="64" rx="8" fill="${C.plum}" stroke="${I}" stroke-width="3"/><rect id="${id}Scr" x="286" y="106" width="28" height="50" rx="4" fill="${C.ice}"/>
    <clipPath id="${id}Clip"><rect x="286" y="119" width="28" height="37" rx="3"/></clipPath>
    <g clip-path="url(#${id}Clip)"><g id="${id}Feed">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="289" y="${121 + i * 12}" width="${i % 2 ? 16 : 22}" height="8" rx="2" fill="#fff"/>`).join('')}</g></g>
    <text id="${id}Clock" x="300" y="116" text-anchor="middle" class="st" font-size="8.5" fill="${I}">${o.clock || '2:00'}</text></g></g>`; },
  /* toy staircase going down to the right (pilot: x 4..88, floor 398) */
  stairs: () => `<path d="M4 398V318H32V344H60V370H88V398Z" fill="${C.sand}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><path d="M9 326h18M37 352h18M65 378h18" stroke="${I}" stroke-width="2.5" stroke-linecap="round" opacity=".22"/>`,
  /* a hero cape hung behind the hero's body (#<id>P the cloth) */
  cape: (o = {}) => `
  <path id="${o.id || 'gCape'}P" d="M196 232C236 226 268 238 300 262C318 276 328 292 332 308C320 303 314 314 302 316C294 307 282 320 270 319C264 309 255 320 249 326Z" fill="${o.color || C.sky}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M262 252q20 10 34 28" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>`,
  wind: () => `<path d="M318 252h22M322 268h28M326 284h18"/>`,
  tumbleweed: () => `<circle r="12" fill="${C.straw}" stroke="${I}" stroke-width="2.5"/><path d="M-8 -4q8-6 14 2M-6 6q6-8 12-2M-2 -10q-2 10 4 18" fill="none" stroke="${I}" stroke-width="2" stroke-linecap="round"/>`,
  /* a gold star sticker with a grade (A+) — pilot centre (300,172) */
  starSticker: (o = {}) => { const x = o.x ?? 300, y = o.y ?? 172;
    return `<path transform="translate(${x} ${y})" d="M0-31L9-12.5 29.5-9.6 14.8 4.8 18.2 25.1 0 15.5-18.2 25.1-14.8 4.8-29.5-9.6-9-12.5Z" fill="${C.sun}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><text x="${x}" y="${y + 11}" text-anchor="middle" class="st" font-size="17">${o.text || 'A+'}</text>`; },
  /* an open logbook with a tick drawn by M.drawStroke(#<id>Tick) and a pen (#gPen); pilot centre (292,232) */
  logbook: (o = {}) => `<g transform="rotate(-6 292 232)">${SH(252, 204, 80, 58, 8)}<rect x="252" y="204" width="80" height="58" rx="8" fill="#fff" stroke="${I}" stroke-width="3.5"/><path d="M292 206v54" stroke="${I}" stroke-width="2.5"/>
  <text x="272" y="223" text-anchor="middle" class="st" font-size="10.5" letter-spacing="1">${o.title || 'LOG'}</text><path d="M260 234h24M260 244h20M260 254h22" stroke="${I}" stroke-width="2.2" stroke-linecap="round" opacity=".25"/>
  <path id="${o.id || 'gLog'}Tick" d="M301 236l7 8 15-19" fill="none" stroke="${C.grass}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>
  ${P.pen()}`,
  pen: (o = {}) => `<g id="${o.id || 'gPen'}"><path d="M318 252l22-30" stroke="${I}" stroke-width="8" stroke-linecap="round"/><path d="M318 252l22-30" stroke="${C.sky}" stroke-width="4" stroke-linecap="round"/><path d="M315 256l3-4" stroke="${I}" stroke-width="3" stroke-linecap="round"/></g>`,

  /* ---- cards, signage, plates ---- */
  /* a pill sticker with the ink drop shadow: { id, x, y, w, h, r, fill, text, fs, ls, tx, ty, sw, dy, extra } */
  sticker: (o) => `<g id="${o.id}">\n<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="${o.r ?? o.h / 2}" fill="${I}" transform="translate(0 ${o.dy ?? 4})"/>\n<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="${o.r ?? o.h / 2}" fill="${o.fill || C.mint}" stroke="${I}" stroke-width="${o.sw ?? 3}"/>\n${o.pre || ''}<text x="${o.tx ?? o.x + o.w / 2}" y="${o.ty}" text-anchor="middle" class="st" font-size="${o.fs}"${o.ls != null ? ` letter-spacing="${o.ls}"` : ''}${o.tc ? ` fill="${o.tc}"` : ''}>${o.text}</text>${o.extra ? '\n' + o.extra : ''}\n</g>`,
  /* a white card with a title and a slot for content: { id, x, y, w, h, title, inner } */
  card: (o) => `<g id="${o.id}">\n<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="16" fill="${I}" transform="translate(0 5)"/>\n<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="16" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<text x="${o.x + o.w / 2}" y="${o.y + 22}" text-anchor="middle" class="st" font-size="12.5" letter-spacing="1">${o.title}</text>\n${o.inner || ''}\n</g>`,
  /* a row of dashed slots that fill with a tick (.slot > .sf) */
  slots: (xs, y, o = {}) => xs.map(x => `<g class="slot">
  <circle cx="${x}" cy="${y}" r="12" fill="${C.sand}" stroke="${I}" stroke-width="3" stroke-dasharray="4 3.6"/>
  <g class="sf"><circle cx="${x}" cy="${y}" r="12.5" fill="${o.fill || C.mint}" stroke="${I}" stroke-width="3"/>
  <path d="M${x - 6} ${y}l4 4.2 8-9" fill="none" stroke="${I}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join(''),
  /* a row of dots that fill (.df) — sessions / days / sets */
  dots: (xs, y, o = {}) => xs.map(x => `<circle cx="${x}" cy="${y}" r="9" fill="${C.sand}" stroke="${I}" stroke-width="3"/>
  <circle class="df" cx="${x}" cy="${y}" r="9" fill="${o.fill || C.sun}" stroke="${I}" stroke-width="3"/>`).join(''),
  /* checklist rows (.row > .box, .tick, text) at x, y0, step */
  checkRows: (rows, o = {}) => rows.map((t, i) => {
    const x = o.x ?? 208, y = (o.y0 ?? 226) + i * (o.step ?? 36);
    return `<g class="row"><rect class="box" x="${x}" y="${y - 12}" width="22" height="22" rx="6" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path class="tick" d="M${x + 4.5} ${y}l4.5 4.5 9-10" fill="none" stroke="${I}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
    <text x="${x + 30}" y="${y + 5.5}" class="st" font-size="${o.fs ?? 13.5}">${t}</text></g>`; }).join(''),
  /* a clipboard (yellow board, white sheet, clip, title, rule); rows go in #<rowsId> */
  clipboard: (o = {}) => `<g id="${o.id || 'clip'}">\n<rect x="190" y="150" width="164" height="232" rx="18" fill="${I}"/>\n<rect x="186" y="144" width="164" height="232" rx="18" fill="${o.board || C.sun}" stroke="${I}" stroke-width="4"/>\n<rect x="197" y="162" width="142" height="202" rx="10" fill="#fff" stroke="${I}" stroke-width="3"/>\n<rect x="246" y="134" width="44" height="20" rx="7" fill="${I}"/>\n<text x="268" y="189" text-anchor="middle" class="st" font-size="16" letter-spacing="1.5">${o.title || 'MONDAY'}</text>\n<path d="M210 198h116" stroke="${I}" stroke-width="2.5" opacity=".2"/>\n<g id="${o.rowsId || 'rows'}">${o.rows || ''}</g>\n</g>`,
  /* the round thought bubble with one big character (#bubbleT; M.bubble sets it) */
  bubble: () => `<g id="bubble">\n<path d="M232 168l-8 12 16-6z" fill="#fff" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>\n<circle cx="246" cy="150" r="22" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<text id="bubbleT" x="246" y="160" text-anchor="middle" class="st" font-size="27">?</text>\n</g>`,
  /* red strain zig-zags beside the hero */
  zigzag: () => `<g id="zz" fill="none" stroke="${C.tomato}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">\n<path d="M268 214l8-4-4 9 8-4"/><path d="M300 236l-8 4 6 5-8 4"/>\n</g>`,
  /* an envelope (#envIn) with a stamp (#stamp) + speed lines (#speed); positioned by #env (x,y) */
  envelope: (o = {}) => `<g id="env">\n<g id="speed" stroke="${I}" stroke-width="3.5" stroke-linecap="round" opacity="0">\n<path d="M-62 -10h-22M-58 6h-30M-64 20h-16"/>\n</g>\n<g id="envIn">\n<rect x="-44" y="-30" width="88" height="60" rx="9" fill="${I}" transform="translate(0 4)"/>\n<rect x="-44" y="-30" width="88" height="60" rx="9" fill="#fff" stroke="${I}" stroke-width="3.5"/>\n<path d="M-41 -26L0 4L41 -26" fill="none" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>\n<g id="stamp"><g transform="rotate(-9)">\n<rect x="-32" y="2" width="64" height="23" rx="5" fill="#fff" stroke="${C.red}" stroke-width="3"/>\n<text x="0" y="19" text-anchor="middle" class="st" font-size="14" letter-spacing="1.5" fill="${C.red}">${o.stamp || 'ORDER'}</text>\n</g></g>\n</g>\n</g>`,
  /* a dark plate with a lightning bolt (RECORD! etc.) */
  bolt: (o = {}) => `<g id="${o.id || 'rec'}">\n<rect x="248" y="166" width="104" height="64" rx="14" fill="${I}" transform="translate(0 5)"/>\n<rect x="248" y="166" width="104" height="64" rx="14" fill="${C.plum}" stroke="${I}" stroke-width="4"/>\n<text x="300" y="204" text-anchor="middle" class="st" font-size="15" fill="${C.sun}" letter-spacing=".5">${o.text || 'RECORD!'}</text>\n<path d="M262 176l-6 10h8l-6 10" fill="none" stroke="${C.sun}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>\n</g>`,
  /* NEW (kit): a hanging sign (EXIT / RULES / NO FILMING…) centred at (cx, y top), with two strings */
  sign: (o) => { const w = o.w ?? 96, h = o.h ?? 34, x = o.cx - w / 2;
    return `<g${o.id ? ` id="${o.id}"` : ''}><path d="M${x + 12} ${o.y - 18}V${o.y}M${x + w - 12} ${o.y - 18}V${o.y}" stroke="${I}" stroke-width="3" stroke-linecap="round"/>${SH(x, o.y, w, h, 8)}<rect x="${x}" y="${o.y}" width="${w}" height="${h}" rx="8" fill="${o.fill || C.mint}" stroke="${I}" stroke-width="3.5"/><text x="${o.cx}" y="${n(o.y + h / 2 + (o.fs ?? 15) * .36)}" text-anchor="middle" class="st" font-size="${o.fs ?? 15}" letter-spacing="1.5"${o.tc ? ` fill="${o.tc}"` : ''}>${o.text}</text></g>`; },
  /* NEW (kit): a chunky arrow from (x1,y1) to (x2,y2) */
  arrow: (o) => { const a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), L = 12, w = .55;
    const p1 = [o.x2 - L * Math.cos(a - w), o.y2 - L * Math.sin(a - w)], p2 = [o.x2 - L * Math.cos(a + w), o.y2 - L * Math.sin(a + w)];
    return `<g${o.id ? ` id="${o.id}"` : ''} fill="none" stroke="${o.color || I}" stroke-width="${o.sw ?? 4.5}" stroke-linecap="round" stroke-linejoin="round"><path d="M${o.x1} ${o.y1}Q${o.qx ?? (o.x1 + o.x2) / 2} ${o.qy ?? (o.y1 + o.y2) / 2} ${o.x2} ${o.y2}"/><path d="M${n(p1[0])} ${n(p1[1])}L${o.x2} ${o.y2}L${n(p2[0])} ${n(p2[1])}"/></g>`; },
  /* NEW (kit): a dome warning light on a little base (0,0 = base centre); .wlLamp is the coloured dome */
  warnLight: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}>${SH(-22, -12, 44, 14, 5)}<rect x="-22" y="-12" width="44" height="14" rx="5" fill="${C.plum}" stroke="${I}" stroke-width="3"/><path class="wlLamp" d="M-16 -12q0-24 16-24q16 0 16 24z" fill="${o.color || C.tomato}" stroke="${I}" stroke-width="3.5"/><path d="M-8 -20q2-8 8-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>`,

  /* ---- effects ---- */
  poofs: (k = 7) => Array.from({ length: k }, () => `<circle r="7" fill="#fff" stroke="${I}" stroke-width="2.6" opacity="0"/>`).join(''),
  sparks: (k = 4) => Array.from({ length: k }, () => `<path d="M0-9Q2-2 9 0Q2 2 0 9Q-2 2-9 0Q-2-2 0-9Z" opacity="0"/>`).join(''),
  fxLayers: () => `<g id="poof"></g>\n<g id="spark" fill="${C.sun}" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"></g>`
};

/* ============================================================ PARTS added for batch 1 · start-safety (airline-briefing set).
   Appended only: no existing part changed its output (hero gained an opt-in `scarf`). */
Object.assign(P, {
  /* the cabin-crew neckerchief for the hero (hero-local coords, under the mouth); P.hero({ cap: 'crew', scarf: true }) */
  crewScarf: (o = {}) => `<g id="${o.id || 'scarf'}"><path d="M180 338L160 330Q156 342 162 350Z" fill="${o.color || C.sun}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M180 338L200 330Q204 342 198 350Z" fill="${o.color || C.sun}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M175 340l-6 14 8-3zM185 340l6 14-8-3z" fill="${o.color || C.sun}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="180" cy="339" r="6" fill="${o.knot || C.sky}" stroke="${I}" stroke-width="3"/></g>`,
  /* a cutaway aeroplane cabin (wall, overhead lockers, round windows with drifting clouds #<id>Clouds, the seatbelt
     sign #<id>Belt with its lamp #<id>BeltLamp, carpet + floor path lights .pathL). Floor line y=398 like ground().
     o.span = how far the backdrop runs past the frame (default 3000; 0 for a framed preview) */
  cabin: (o = {}) => { const id = o.id || 'cab', S = o.span ?? 3000, x0 = -S, w = 360 + 2 * S, top = S ? -300 : 0;
    const wins = [-45, 30, 105, 180, 255, 330, 405].filter(x => S || (x > 0 && x < 360));
    const seams = []; for (let x = -90 * Math.ceil(S / 90); x <= 360 + S; x += 90) seams.push(x);
    const lights = []; for (let x = -24 * Math.ceil(S / 24); x <= 360 + S; x += 24) lights.push(x);
    return `<g id="${id}">
<rect x="${x0}" y="${top}" width="${w}" height="${398 - top}" fill="${o.wall || '#fdf1dc'}"/>
<rect x="${x0}" y="232" width="${w}" height="166" fill="${o.lower || '#f6e4c6'}"/><path d="M${x0} 232H${360 + S}" stroke="${I}" stroke-width="3" opacity=".25"/>
<clipPath id="${id}Win">${wins.map(x => `<ellipse cx="${x}" cy="128" rx="19" ry="27"/>`).join('')}</clipPath>
<g clip-path="url(#${id}Win)"><rect x="${x0}" y="96" width="${w}" height="70" fill="#cfe9ff"/><g id="${id}Clouds">${[-60, 50, 140, 230, 330, 420].map((x, i) => `<path transform="translate(${x} ${i % 2 ? 136 : 122}) scale(.55)" d="M0 0h58a14 14 0 0 0-6-27a18 18 0 0 0-34-6a14 14 0 0 0-18 33z" fill="#fff" stroke="${I}" stroke-width="4" stroke-linejoin="round"/>`).join('')}</g></g>
${wins.map(x => `<ellipse cx="${x}" cy="128" rx="19" ry="27" fill="none" stroke="${I}" stroke-width="3.5"/><ellipse cx="${x}" cy="128" rx="25" ry="33" fill="none" stroke="${C.lilac}" stroke-width="7" opacity=".9"/><ellipse cx="${x}" cy="128" rx="28.5" ry="36.5" fill="none" stroke="${I}" stroke-width="2.5" opacity=".5"/>`).join('')}
<rect x="${x0}" y="${top}" width="${w}" height="${46 - top}" fill="${C.sky}"/>
<g stroke="${I}" stroke-width="3" stroke-linecap="round" opacity=".55">${seams.map(x => `<path d="M${x} ${S ? 0 : 2}V44"/>`).join('')}</g>
${seams.map(x => `<rect x="${x + 33}" y="30" width="24" height="7" rx="3.5" fill="${C.cream}" stroke="${I}" stroke-width="2.5"/>`).join('')}
<rect x="${x0}" y="44" width="${w}" height="12" fill="${C.lilac}" stroke="${I}" stroke-width="3.5"/>
<g id="${id}Belt"><circle id="${id}BeltLamp" cx="180" cy="72" r="24" fill="${C.glow}" opacity="0"/>${SH(160, 60, 40, 24, 8)}<rect x="160" y="60" width="40" height="24" rx="8" fill="${C.plum}" stroke="${I}" stroke-width="3"/>
<g id="${id}BeltIco" fill="none" stroke="${C.slate}" stroke-width="2.6" stroke-linecap="round"><path d="M166 76q6-9 12-2M194 76q-6-9-12-2"/><rect x="175" y="69" width="10" height="7" rx="2" fill="${C.slate}" stroke="none"/></g></g>
<rect x="${x0}" y="398" width="${w}" height="${S ? S : 42}" fill="${C.plum}"/><path d="M${x0} 398H${360 + S}" stroke="${I}" stroke-width="4"/>
<path d="M${x0} 422H${360 + S}" stroke="${C.grape}" stroke-width="10" opacity=".5"/>
<g id="${id}Path">${lights.map(x => `<circle class="pathL" cx="${x + 12}" cy="410" r="3.6" fill="${C.sun}" stroke="${I}" stroke-width="1.5" opacity=".35"/>`).join('')}</g>
</g>`; },
  /* a small round toy person (feet at 0,0, ~60 tall): #<id>B body group, #<id>AL/#<id>AR arms (pivot at the shoulder),
     #<id>Eyes, mouths #<id>Ms (smile) #<id>Mo (o) #<id>Mf (flat). Options: color, glasses, lanyard (gym staff),
     hat: 'party' | 'crew', phone (#<id>Ph in the right hand), arms: 'down' (default) | 'up' */
  toy: (o = {}) => { const id = o.id || 'toy', c = o.color || C.sky;
    const arm = (side, d) => `<g id="${id}A${side}"><path d="${d}" stroke="${I}" stroke-width="8.5" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="3.8" stroke-linecap="round"/></g>`;
    return `<g id="${id}B">
  <ellipse cx="0" cy="0" rx="21" ry="4" fill="${I}" opacity=".16"/>
  <path d="M-7 -13v12M7 -13v12" stroke="${I}" stroke-width="6" stroke-linecap="round"/>
  ${arm('L', o.arms === 'up' ? 'M-17 -36L-27 -54' : 'M-17 -34L-26 -20')}${arm('R', o.arms === 'up' ? 'M17 -36L27 -54' : 'M17 -34L26 -20')}
  <path d="M-20 -14C-23 -44 -14 -60 0 -60C14 -60 23 -44 20 -14Z" fill="${c}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-12 -45q2-8 8-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>
  <g id="${id}Eyes"><ellipse cx="-6" cy="-39" rx="2.7" ry="3.5" fill="${I}"/><ellipse cx="6" cy="-39" rx="2.7" ry="3.5" fill="${I}"/></g>
  ${o.glasses ? `<g fill="#fff" fill-opacity=".35" stroke="${I}" stroke-width="2.2"><circle cx="-6.5" cy="-39" r="5.5"/><circle cx="6.5" cy="-39" r="5.5"/><path d="M-1 -40h2" fill="none"/></g>` : ''}
  <path id="${id}Ms" d="M-4.5 -30Q0 -25.5 4.5 -30" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse id="${id}Mo" cx="0" cy="-29" rx="3" ry="3.8" fill="${I}" opacity="0"/>
  <path id="${id}Mf" d="M-4.5 -29h9" fill="none" stroke="${I}" stroke-width="2.6" stroke-linecap="round" opacity="0"/>
  ${o.lanyard ? `<path d="M-9 -54L0 -24L9 -54" fill="none" stroke="${C.tomato}" stroke-width="2.6" stroke-linejoin="round"/><rect x="-6" y="-26" width="12" height="10" rx="2" fill="#fff" stroke="${I}" stroke-width="2"/><path d="M-3 -21h6" stroke="${I}" stroke-width="1.6" opacity=".5"/>` : ''}
  ${o.hat === 'party' ? `<path d="M-10 -57L1 -86L11 -56Z" fill="${C.sun}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M-5 -66l8 2M-2 -75l6 2" stroke="${C.tomato}" stroke-width="2.6" stroke-linecap="round"/><circle cx="1" cy="-87" r="4.5" fill="${C.tomato}" stroke="${I}" stroke-width="2.2"/>` : ''}
  ${o.hat === 'crew' ? `<path d="M-13 -55Q-12 -68 0 -69Q12 -68 13 -55Z" fill="${C.plum}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><rect x="-16" y="-58" width="32" height="6" rx="3" fill="${C.plum}" stroke="${I}" stroke-width="2.5"/><path d="M-4 -64h8" stroke="${C.sun}" stroke-width="2.5" stroke-linecap="round"/>` : ''}
  ${o.phone ? `<g id="${id}Ph">${SH(18, -40, 11, 17, 3)}<rect x="18" y="-40" width="11" height="17" rx="3" fill="${C.plum}" stroke="${I}" stroke-width="2.4"/><rect x="20.5" y="-37" width="6" height="10" rx="1.5" fill="${C.ice}"/></g>` : ''}
</g>`; },
  /* a dumbbell standing on end with a face (the front-row passenger); feet at 0,0. #<id>Eyes, #<id>Ph (phone) */
  dbPal: (o = {}) => { const id = o.id || 'pal', c = o.color || C.grape;
    return `<g id="${id}B"><ellipse cx="0" cy="0" rx="18" ry="3.5" fill="${I}" opacity=".16"/>
  <rect x="-5" y="-40" width="10" height="20" fill="${C.slate}" stroke="${I}" stroke-width="3"/>
  <rect x="-17" y="-22" width="34" height="22" rx="7" fill="${c}" stroke="${I}" stroke-width="3.2"/>
  <rect x="-19" y="-64" width="38" height="26" rx="8" fill="${c}" stroke="${I}" stroke-width="3.2"/>
  <path d="M-12 -58q2-3 6-4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>
  <g id="${id}Eyes"><ellipse cx="-6" cy="-50" rx="2.6" ry="3.3" fill="${I}"/><ellipse cx="6" cy="-50" rx="2.6" ry="3.3" fill="${I}"/></g>
  <path id="${id}M" d="M-4 -43.5q4 2.5 8 0" fill="none" stroke="${I}" stroke-width="2.3" stroke-linecap="round"/>
  <path id="${id}Sw" d="M17 -64q4 5 0 8q-4-3 0-8z" fill="${C.sky}" stroke="${I}" stroke-width="1.6" opacity="0"/>
  <g id="${id}Ph">${SH(4, -40, 14, 20, 3)}<rect x="4" y="-40" width="14" height="20" rx="3" fill="${C.plum}" stroke="${I}" stroke-width="2.4"/><rect x="7" y="-37" width="8" height="12" rx="1.5" fill="${C.ice}"/></g></g>`; },
  /* an aeroplane seat, side view facing right (feet at 0,0) */
  seat: (o = {}) => { const c = o.color || C.sky;
    return `<g${o.id ? ` id="${o.id}"` : ''}><ellipse cx="-8" cy="1" rx="34" ry="4" fill="${I}" opacity=".16"/><path d="M-26 -24V0M8 -24V0" stroke="${I}" stroke-width="5" stroke-linecap="round"/>
  <rect x="-40" y="-104" width="20" height="86" rx="9" fill="${c}" stroke="${I}" stroke-width="3.5" transform="rotate(-7 -30 -20)"/>
  <rect x="-42" y="-106" width="22" height="18" rx="6" fill="#fff" stroke="${I}" stroke-width="3" transform="rotate(-7 -30 -20)"/>
  <rect x="-38" y="-34" width="56" height="15" rx="7" fill="${c}" stroke="${I}" stroke-width="3.5"/>
  <rect x="-14" y="-50" width="30" height="8" rx="4" fill="${C.lilac}" stroke="${I}" stroke-width="2.6"/><path d="M-8 -42v8" stroke="${I}" stroke-width="3"/></g>`; },
  /* a chunky toy dashboard with two big lights: left (#<id>G, glow #<id>GGlow) and right (#<id>R, #<id>RGlow) */
  dashboard: (o = {}) => { const id = o.id || 'dash';
    const lamp = (k, x, dim, label, fs) => `<circle id="${id}${k}Glow" cx="${x}" cy="56" r="40" fill="${k === 'G' ? C.mint : C.tomato}" opacity="0"/><circle cx="${x}" cy="56" r="30" fill="${I}"/><circle id="${id}${k}" cx="${x}" cy="56" r="22" fill="${dim}" stroke="${C.cream}" stroke-width="2"/><path d="M${x - 12} 46q4-7 12-8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/><text x="${x}" y="104" text-anchor="middle" class="st" font-size="${fs}" letter-spacing=".5" fill="${C.cream}">${label}</text>`;
    return `<g id="${id}">${SH(14, 8, 332, 108, 20)}<rect x="14" y="8" width="332" height="108" rx="20" fill="${C.plum}" stroke="${I}" stroke-width="4"/>
  <rect x="22" y="16" width="316" height="8" rx="4" fill="#fff" opacity=".12"/>
  ${[[28, 24], [332, 24], [28, 100], [332, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${C.slate}"/>`).join('')}
  ${lamp('G', 92, '#5e8f7f', o.left || 'EFFORT', 12)}${lamp('R', 268, '#8f5d55', o.right || 'STOP &amp; REASSESS', 10.5)}
  <g><circle cx="180" cy="60" r="24" fill="${C.cream}" stroke="${I}" stroke-width="3"/><path d="M162 66a19 19 0 0 1 36 0" fill="none" stroke="${C.slate}" stroke-width="3" stroke-dasharray="3 4"/><path d="M160 64a21 21 0 0 1 8-15" fill="none" stroke="${C.mint}" stroke-width="5"/><path d="M192 49a21 21 0 0 1 8 15" fill="none" stroke="${C.tomato}" stroke-width="5"/>
  <path id="${id}Needle" d="M180 60L180 42" stroke="${I}" stroke-width="3.5" stroke-linecap="round"/><circle cx="180" cy="60" r="4" fill="${I}"/></g></g>`; },
  /* a toy stage: curtains + valance (scallops) + a spotlight pool on the floor (#<id>Spot) */
  toyStage: (o = {}) => { const id = o.id || 'stg', c = o.color || C.tomato;
    return `<g id="${id}"><ellipse id="${id}Spot" cx="${o.spotX ?? 150}" cy="400" rx="96" ry="14" fill="${C.glow}" opacity=".8"/>
  <path d="M-60 0H16Q30 120 8 240Q26 330 6 398H-60Z" fill="${c}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-10 20Q2 140 -12 260M2 40Q12 160 -2 330" fill="none" stroke="${I}" stroke-width="2.5" opacity=".25"/>
  <path d="M420 0H344Q330 120 352 240Q334 330 354 398H420Z" fill="${c}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/><path d="M370 20Q358 140 372 260M358 40Q348 160 362 330" fill="none" stroke="${I}" stroke-width="2.5" opacity=".25"/>
  <path d="M-60 0H420V22${Array.from({ length: 12 }, (_, i) => `Q${396 - i * 40} 46 ${376 - i * 40} 22`).join('')}Q-50 46 -60 22Z" fill="${c}" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M-60 398H420v14H-60z" fill="${C.wood}" stroke="${I}" stroke-width="3"/></g>`; },
  /* a gold medal on a string (0,0 = the nail at the top; disc centre at (0, len)); #<id>Disc */
  medal: (o = {}) => { const id = o.id || 'medal', L = o.len ?? 96, r = o.r ?? 34;
    return `<g id="${id}"><circle cx="0" cy="0" r="4" fill="${I}"/><path d="M0 0L-14 ${L - r + 4}M0 0L14 ${L - r + 4}" stroke="${C.sky}" stroke-width="7" stroke-linecap="round"/><path d="M0 0L-14 ${L - r + 4}M0 0L14 ${L - r + 4}" stroke="${I}" stroke-width="2" stroke-linecap="round" opacity=".4"/>
  <g id="${id}Disc"><circle cx="0" cy="${L + 4}" r="${r}" fill="${I}"/><circle cx="0" cy="${L}" r="${r}" fill="${C.sun}" stroke="${I}" stroke-width="3.5"/><circle cx="0" cy="${L}" r="${r - 7}" fill="none" stroke="#e0a91c" stroke-width="2.5"/>
  <path d="M${-r + 12} ${L - 12}q6-10 16-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/><text x="0" y="${L + 3.5}" text-anchor="middle" class="st" font-size="${o.fs ?? 8.5}" letter-spacing=".3">${o.text || 'TOUGHNESS'}</text></g></g>`; },
  /* a wall mirror with a face and stubby arms (centre 0,0, 84 x 120): #<id>E eyes, mouths #<id>Ms (smile) #<id>Mf (flat),
     arms #<id>AL / #<id>AR (clap: rotate towards the middle), crossed arms #<id>X (hidden) */
  mirror: (o = {}) => { const id = o.id || 'mir';
    const arm = (s) => `<g id="${id}A${s > 0 ? 'R' : 'L'}"><path d="M${s * 44} 10Q${s * 62} 18 ${s * 60} 40" fill="none" stroke="${I}" stroke-width="10" stroke-linecap="round"/><path d="M${s * 44} 10Q${s * 62} 18 ${s * 60} 40" fill="none" stroke="${C.wood}" stroke-width="5" stroke-linecap="round"/><circle cx="${s * 60}" cy="42" r="7" fill="${C.wood}" stroke="${I}" stroke-width="2.8"/></g>`;
    return `<g id="${id}"><path d="M-30 -66L0 -86L30 -66" fill="none" stroke="${I}" stroke-width="2.5"/><circle cx="0" cy="-87" r="3.5" fill="${I}"/>${arm(-1)}${arm(1)}
  ${SH(-42, -64, 84, 124, 40)}<rect x="-42" y="-64" width="84" height="124" rx="40" fill="${C.wood}" stroke="${I}" stroke-width="3.5"/><rect x="-32" y="-54" width="64" height="104" rx="31" fill="#dff1ff" stroke="${I}" stroke-width="3"/>
  <path d="M-18 -30l16-16M-20 -12l28-28" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
  <g id="${id}E"><ellipse cx="-11" cy="-4" rx="3.2" ry="4.2" fill="${I}"/><ellipse cx="11" cy="-4" rx="3.2" ry="4.2" fill="${I}"/></g>
  <path id="${id}Br" d="M-17 -14l9 3M17 -14l-9 3" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round" opacity="0"/>
  <path id="${id}Ms" d="M-9 12Q0 21 9 12" fill="none" stroke="${I}" stroke-width="3.2" stroke-linecap="round"/>
  <path id="${id}Mf" d="M-9 15h18" fill="none" stroke="${I}" stroke-width="3.2" stroke-linecap="round" opacity="0"/>
  <g id="${id}X" opacity="0"><path d="M-40 26Q0 44 36 20M40 26Q0 44 -36 20" fill="none" stroke="${I}" stroke-width="11" stroke-linecap="round"/><path d="M-40 26Q0 44 36 20M40 26Q0 44 -36 20" fill="none" stroke="${C.wood}" stroke-width="6" stroke-linecap="round"/></g></g>`; },
  /* a big push button on a pedestal (feet at 0,0): #<id>Btn the dome (press it with scaleY) */
  bigButton: (o = {}) => { const id = o.id || 'btn';
    return `<g id="${id}"><ellipse cx="0" cy="1" rx="26" ry="4" fill="${I}" opacity=".16"/>${SH(-20, -44, 40, 44, 8)}<rect x="-20" y="-44" width="40" height="44" rx="8" fill="${C.slate}" stroke="${I}" stroke-width="3.5"/>
  <text x="0" y="-16" text-anchor="middle" class="st" font-size="12" letter-spacing="1" fill="${C.cream}">${o.text || 'END'}</text>
  <g id="${id}Btn"><path d="M-15 -44q0-17 15-17q15 0 15 17z" fill="${o.color || C.tomato}" stroke="${I}" stroke-width="3.5"/><path d="M-8 -50q2-5 7-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/></g>
  <rect x="-24" y="-48" width="48" height="8" rx="4" fill="${C.lilac}" stroke="${I}" stroke-width="3"/></g>`; },
  /* an empty barbell (no plates): bar, sleeves and collars, centred on (0, y), half length `half` */
  emptyBar: (o = {}) => { const h = o.half ?? 150, y = o.y ?? 0;
    return `<g${o.id ? ` id="${o.id}"` : ''}><path d="M${-h + 30} ${y}H${h - 30}" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M${-h + 30} ${y}H${h - 30}" stroke="${C.lilac}" stroke-width="2.5" stroke-linecap="round"/>
  ${[-1, 1].map(s => `<rect x="${s < 0 ? -h : h - 34}" y="${y - 6}" width="34" height="12" rx="4" fill="${C.lilac}" stroke="${I}" stroke-width="3"/><rect x="${s < 0 ? -h + 30 : h - 36}" y="${y - 10}" width="6" height="20" rx="2" fill="${I}"/>`).join('')}</g>`; },
  /* a bench-press station seen from the side (feet at 0,0): pad, legs, an upright with a J-hook and a SAFETY ARM at
     armY (#<id>Arm, class rkSafety) running over the bench */
  benchSide: (o = {}) => { const id = o.id || 'bs', a = o.armY ?? -96, c = o.color || C.tomato;
    return `<g id="${id}"><ellipse cx="0" cy="1" rx="110" ry="5" fill="${I}" opacity=".16"/>
  <rect x="-96" y="-170" width="14" height="170" rx="6" fill="${C.sky}" stroke="${I}" stroke-width="3.5"/><rect x="-104" y="-6" width="30" height="8" rx="4" fill="${C.sky}" stroke="${I}" stroke-width="3"/>
  <path d="M-82 -150h10v-12" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-60 0V-34M60 0V-34" stroke="${I}" stroke-width="9" stroke-linecap="round"/><path d="M-60 0V-34M60 0V-34" stroke="${C.slate}" stroke-width="4" stroke-linecap="round"/>
  ${SH(-84, -48, 168, 16, 8)}<rect x="-84" y="-48" width="168" height="16" rx="8" fill="${c}" stroke="${I}" stroke-width="3.5"/>
  <g id="${id}Arm" class="rkSafety"><rect x="-100" y="${a - 5}" width="200" height="10" rx="5" fill="${C.sun}" stroke="${I}" stroke-width="3"/><rect x="96" y="${a - 2}" width="14" height="${-a + 2}" rx="5" fill="${C.sky}" stroke="${I}" stroke-width="3"/></g></g>`; },
  /* gym bag and water bottle (feet at 0,0) — the loose kit you clear before a set */
  gymBag: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><ellipse cx="0" cy="1" rx="26" ry="4" fill="${I}" opacity=".16"/><path d="M-12 -26q12-16 24 0" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>${SH(-26, -28, 52, 28, 10)}<rect x="-26" y="-28" width="52" height="28" rx="10" fill="${o.color || C.mint}" stroke="${I}" stroke-width="3.5"/><path d="M-20 -16h40" stroke="${I}" stroke-width="2.5" opacity=".4"/></g>`,
  bottle: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><rect x="-8" y="-38" width="16" height="38" rx="6" fill="${o.color || C.sky}" stroke="${I}" stroke-width="3"/><rect x="-5" y="-46" width="10" height="9" rx="2.5" fill="${C.plum}" stroke="${I}" stroke-width="2.5"/><path d="M-3 -30v18" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/></g>`,
  /* a dumbbell rack (feet at 0,0): angled shelf with `slots` cradles at xs (#<id>Shelf) */
  dbRack: (o = {}) => { const w = o.w ?? 120, cnt = o.slots ?? 3, id = o.id || 'dbr';
    const xs = Array.from({ length: cnt }, (_, i) => -w / 2 + 16 + i * ((w - 32) / Math.max(1, cnt - 1)));
    return `<g id="${id}"><ellipse cx="0" cy="1" rx="${w / 2 + 6}" ry="4" fill="${I}" opacity=".16"/><path d="M${-w / 2 + 8} 0L${-w / 2 + 14} -40M${w / 2 - 8} 0L${w / 2 - 14} -40" stroke="${I}" stroke-width="7" stroke-linecap="round"/><path d="M${-w / 2 + 8} 0L${-w / 2 + 14} -40M${w / 2 - 8} 0L${w / 2 - 14} -40" stroke="${C.slate}" stroke-width="3" stroke-linecap="round"/>
  <g id="${id}Shelf">${SH(-w / 2, -48, w, 12, 5)}<rect x="${-w / 2}" y="-48" width="${w}" height="12" rx="5" fill="${C.sky}" stroke="${I}" stroke-width="3.2"/>${xs.map(x => `<path d="M${n(x - 9)} -48q9 -9 18 0" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g></g>`; },
  /* a plate tree: post with pegs (feet at 0,0), peg tips at y -36, -76, -116 */
  plateTree: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><ellipse cx="0" cy="1" rx="30" ry="4" fill="${I}" opacity=".16"/><rect x="-26" y="-8" width="52" height="10" rx="5" fill="${C.slate}" stroke="${I}" stroke-width="3"/><rect x="-5" y="-130" width="10" height="126" rx="4" fill="${C.slate}" stroke="${I}" stroke-width="3"/>${[-36, -76, -116].map(y => `<path d="M0 ${y}l18 -6" stroke="${I}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`,
  /* a sponge and a sweat puddle (centred 0,0) */
  sponge: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><rect x="-16" y="-11" width="32" height="22" rx="6" fill="${C.sun}" stroke="${I}" stroke-width="3"/><rect x="-16" y="-11" width="32" height="8" rx="4" fill="${C.mint}" stroke="${I}" stroke-width="3"/><circle cx="-6" cy="4" r="2" fill="#e0a91c"/><circle cx="6" cy="6" r="1.6" fill="#e0a91c"/></g>`,
  puddle: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><path d="M-26 0q-4-8 8-9q4-7 14-4q10-5 18 2q12 0 9 9q-2 6-20 6q-26 2-29-4z" fill="${C.ice}" stroke="${I}" stroke-width="2.6"/><path d="M-12 -4h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`,
  /* a see-through personal-space bubble (dashed ellipse) centred at 0,0 */
  spaceBubble: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><ellipse rx="${o.rx ?? 46}" ry="${o.ry ?? 52}" fill="${C.sky}" fill-opacity=".12" stroke="${C.sky}" stroke-width="3.5" stroke-dasharray="9 7" stroke-linecap="round"/><path d="M${-(o.rx ?? 46) * .5} ${-(o.ry ?? 52) * .62}q10-8 22-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></g>`,
  /* a toy phone with a big red-cross help button (#<id>Btn, glow #<id>Glow); 0,0 = bottom centre */
  toyPhone: (o = {}) => { const id = o.id || 'tph';
    return `<g id="${id}"><circle id="${id}Glow" cx="0" cy="-44" r="34" fill="${C.glow}" opacity="0"/>${SH(-30, -84, 60, 84, 14)}<rect x="-30" y="-84" width="60" height="84" rx="14" fill="${C.cream}" stroke="${I}" stroke-width="3.5"/>
  <rect x="-20" y="-76" width="40" height="18" rx="5" fill="${C.ice}" stroke="${I}" stroke-width="2.5"/>
  <g id="${id}Btn"><circle cx="0" cy="-30" r="18" fill="${C.tomato}" stroke="${I}" stroke-width="3.2"/><path d="M0 -40v20M-10 -30h20" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/></g>
  <path d="M-38 -70q-8 26 0 52" fill="none" stroke="${I}" stroke-width="4" stroke-linecap="round" opacity=".25"/></g>`; },
  /* a small wall calendar of `days` cells (.cd) with pain stickers (.cp) hidden; 0,0 = top-left */
  calendar: (o = {}) => { const id = o.id || 'cal', n = o.days ?? 4, cw = 34;
    return `<g id="${id}">${SH(0, 0, n * cw + 16, 70, 10)}<rect x="0" y="0" width="${n * cw + 16}" height="70" rx="10" fill="#fff" stroke="${I}" stroke-width="3.5"/><rect x="0" y="0" width="${n * cw + 16}" height="20" rx="10" fill="${C.tomato}" stroke="${I}" stroke-width="3.5"/>
  ${[18, n * cw - 2].map(x => `<rect x="${x}" y="-7" width="6" height="14" rx="3" fill="${I}"/>`).join('')}
  ${Array.from({ length: n }, (_, i) => `<g class="cd"><rect x="${10 + i * cw}" y="28" width="${cw - 6}" height="32" rx="6" fill="${C.sand}" stroke="${I}" stroke-width="2.5"/><text x="${10 + i * cw + (cw - 6) / 2}" y="40" text-anchor="middle" class="st" font-size="8" opacity=".5">${['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i % 7]}</text>
  <g class="cp" opacity="0"><path d="M${10 + i * cw + 9} 45l5-2-2 5 5-2-3 7" fill="none" stroke="${C.tomato}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join('')}</g>`; },
  /* a clinic door with a sign (feet at 0,0, door 64 x 150): #<id>Leaf swings open (scaleX), #<id>Light behind */
  door: (o = {}) => { const id = o.id || 'door';
    return `<g id="${id}"><rect x="-40" y="-158" width="80" height="158" rx="6" fill="${C.plum}" stroke="${I}" stroke-width="3.5"/>
  <rect id="${id}Light" x="-32" y="-150" width="64" height="150" rx="3" fill="${C.glow}"/><path d="M-32 0L-60 18H60L32 0z" fill="${C.glow}" opacity="${o.spill ?? 0}" id="${id}Spill"/>
  <g id="${id}Leaf"><rect x="-32" y="-150" width="64" height="150" rx="3" fill="${o.color || C.mint}" stroke="${I}" stroke-width="3.5"/><rect x="-22" y="-136" width="44" height="50" rx="5" fill="#fff" opacity=".35"/><circle cx="20" cy="-72" r="4.5" fill="${C.sun}" stroke="${I}" stroke-width="2.5"/>
  <path d="M-8 -108h16M0 -116v16" stroke="${C.tomato}" stroke-width="6" stroke-linecap="round"/></g></g>`; },
  /* a cockpit windscreen view: sky, horizon, runway in perspective (#<id>Lines dashes scroll), two panes + frame,
     and a dashboard strip with dials; drawn at 0..360 x 0..300 */
  cockpit: (o = {}) => { const id = o.id || 'ck';
    return `<g id="${id}"><clipPath id="${id}Clip"><path d="M10 40Q180 0 350 40L338 230H22Z"/></clipPath>
  <g clip-path="url(#${id}Clip)"><rect x="0" y="0" width="360" height="240" fill="#bfe3ff"/><rect x="0" y="150" width="360" height="100" fill="${C.mint}"/>
  <path d="M150 150L196 150L320 240H40Z" fill="${C.slate}"/><g id="${id}Lines" stroke="#fff" stroke-width="5" stroke-linecap="round">${[0, 1, 2, 3, 4, 5].map(i => `<path class="rl" d="M180 ${158 + i * 16}v${6 + i * 2}"/>`).join('')}</g>
  <g id="${id}Clouds">${P.cloud(id + 'c1', 40, 96, '.6', 5)}${P.cloud(id + 'c2', 250, 76, '.5', 5)}</g></g>
  <path d="M10 40Q180 0 350 40L338 230H22Z" fill="none" stroke="${I}" stroke-width="7" stroke-linejoin="round"/><path d="M180 18V230" stroke="${I}" stroke-width="7"/>
  <rect x="-200" y="226" width="760" height="${o.deck ?? 200}" fill="${C.plum}" stroke="${I}" stroke-width="4"/>
  ${[60, 120, 240, 300].map((x, i) => `<circle cx="${x}" cy="262" r="17" fill="${C.cream}" stroke="${I}" stroke-width="3"/><path d="M${x} 262l${[8, -6, 9, -4][i]} ${[-9, -10, -6, -11][i]}" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`).join('')}
  <rect x="152" y="246" width="56" height="32" rx="6" fill="${I}"/><rect x="157" y="251" width="46" height="22" rx="4" fill="${C.grass}"/></g>`; },
  /* a toy aeroplane, side view facing right (0,0 = between the wheels); #<id>Body, #<id>Wheels */
  plane: (o = {}) => { const id = o.id || 'pln', c = o.color || '#fff';
    return `<g id="${id}"><g id="${id}Body"><path d="M-46 -40L-58 -66H-44L-26 -40Z" fill="${C.tomato}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
  ${SH(-54, -46, 108, 30, 15)}<path d="M-54 -31Q-54 -46 -38 -46H34Q56 -46 58 -31Q56 -16 34 -16H-38Q-54 -16 -54 -31Z" fill="${c}" stroke="${I}" stroke-width="3.5"/>
  <path d="M36 -42q12 2 16 10H36z" fill="${C.ice}" stroke="${I}" stroke-width="2.5" stroke-linejoin="round"/>${[-30, -16, -2, 12].map(x => `<circle cx="${x}" cy="-33" r="3.6" fill="${C.ice}" stroke="${I}" stroke-width="2"/>`).join('')}
  <path d="M-14 -24L4 -6H16L6 -24Z" fill="${C.sky}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/><path d="M-50 -26h96" stroke="${C.tomato}" stroke-width="3" opacity=".8"/></g>
  <g id="${id}Wheels"><path d="M-26 -16V-6M24 -16V-6" stroke="${I}" stroke-width="3"/><circle cx="-26" cy="-5" r="5" fill="${I}"/><circle cx="24" cy="-5" r="5" fill="${I}"/></g></g>`; },
  /* a clapperboard (0,0 = bottom-left of the slate); #<id>Top the hinged stick */
  clapper: (o = {}) => { const id = o.id || 'clap';
    return `<g id="${id}">${SH(0, -40, 66, 40, 4)}<rect x="0" y="-40" width="66" height="40" rx="4" fill="${I}" stroke="${I}" stroke-width="3"/><text x="33" y="-14" text-anchor="middle" class="st" font-size="13" letter-spacing="1" fill="${C.cream}">${o.text || 'CUT!'}</text>
  <g id="${id}Top"><rect x="0" y="-52" width="66" height="11" rx="2" fill="#fff" stroke="${I}" stroke-width="3"/><path d="M10 -51l8 9M26 -51l8 9M42 -51l8 9" stroke="${I}" stroke-width="5"/></g></g>`; },
  /* a museum display dome on a plinth with a label (0,0 = plinth bottom centre); #<id>Glass */
  displayDome: (o = {}) => { const id = o.id || 'dome', w = o.w ?? 70, h = o.h ?? 74;
    return `<g id="${id}"><rect x="${-w / 2 - 6}" y="-20" width="${w + 12}" height="20" rx="5" fill="${C.plum}" stroke="${I}" stroke-width="3"/><rect x="-34" y="-15" width="68" height="12" rx="3" fill="${C.sun}" stroke="${I}" stroke-width="2"/><text x="0" y="-6" text-anchor="middle" class="st" font-size="8" letter-spacing=".5">${o.text || 'MANNERS'}</text>
  <g id="${id}Glass"><path d="M${-w / 2} -20V${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V-20" fill="#dff1ff" fill-opacity=".45" stroke="${I}" stroke-width="3"/><path d="M${-w / 2 + 9} ${-h + w / 2}a${w / 2 - 12} ${w / 2 - 12} 0 0 1 18 -22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g>`; },
  /* a dotted walkway lane (x,y,w,h) with direction arrows */
  walkway: (o = {}) => `<g${o.id ? ` id="${o.id}"` : ''}><rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="10" fill="${o.fill || C.sand}"/><path d="M${o.x + 8} ${o.y + 4}H${o.x + o.w - 8}M${o.x + 8} ${o.y + o.h - 4}H${o.x + o.w - 8}" stroke="${C.sun}" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round"/>${[.25, .5, .75].map(f => `<path d="M${o.x + o.w * f - 6} ${o.y + o.h / 2 - 7}l8 7-8 7" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/>`).join('')}</g>`
});

/* ============================================================ MOTION (bound to a scene ctx) */
function use(ctx) {
  const { gsap, RM, $, $$, cue } = ctx;
  const M = { C };
  /* ---- sound cue helpers: one line per cue, timeline-friendly ---- */
  const cueAt = M.cueAt = (t, name, when, k) => t.call(cue, [name, k != null ? { intensity: k } : {}], when);
  const SFX = { pop: 'obj.pop', whoosh: 'obj.whoosh', stamp: 'obj.stamp', tick: 'obj.tick', hop: 'obj.hop', land: 'obj.land',
    sparkle: 'obj.sparkle', strain: 'obj.strain', release: 'obj.release', hit: 'obj.hit', build: 'obj.build', flip: 'obj.flip',
    wobble: 'char.wobble', sleep: 'char.sleep', hum: 'char.hum', no: 'char.no', success: 'success', reveal: 'sting.reveal',
    hook: 'sting.hook', fanfare: 'fanfare', meterMax: 'meter.max', night: 'ambient.night', day: 'ambient.day' };
  M.sfx = {}; for (const k in SFX) M.sfx[k] = (t, at, i) => cueAt(t, SFX[k], at, i);

  /* ---- gags on interaction lines: seconds to the punchline word, with a fallback ---- */
  M.gagT = (name, fb) => { const g = ctx.gagAt(name); return g == null ? fb : g; };
  M.wordT = (line, word, fb, k) => { const w = ctx.wordAt(line, word, k); return w == null ? fb : w; };
  M.mark = (t, name, at) => t.call(ctx.mark, [name], at);
  /* transform origin from a point in the element's own coordinates */
  M.orig = (sel, x, y) => { const el = $(sel), b = el.getBBox(); gsap.set(el, { transformOrigin: `${x - b.x}px ${y - b.y}px` }); };

  /* ---- pops (the toybox entrance / exit) ---- */
  M.popIn = (t, sel, at, o = {}) => {
    if (RM) return t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at);
    return t.fromTo(sel, { opacity: 0, scale: o.from ?? .3, y: o.y ?? 0, rotation: o.rot ?? 0 },
      { opacity: 1, scale: 1, y: 0, rotation: 0, duration: o.d ?? .55, ease: o.ease ?? 'back.out(2.2)', immediateRender: false }, at);
  };
  M.popOut = (t, sel, at, o = {}) => {
    if (RM) return t.to(sel, { opacity: 0, duration: .25 }, at);
    return t.to(sel, { opacity: 0, scale: o.to ?? .3, duration: o.d ?? .3, ease: 'back.in(2)' }, at);
  };
  /* sparkle burst of the 4 #spark stars from (x,y) */
  M.sparkle = (t, at, x, y) => {
    cueAt(t, 'obj.sparkle', at, .7);
    if (RM) return;
    $$('#spark path').forEach((s, i) => {
      const a = (-150 + i * 40) * Math.PI / 180, r = 40 + (i % 2) * 14;
      t.fromTo(s, { x, y, scale: .2, opacity: 1, rotation: 0 },
        { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, scale: 1, rotation: 90, duration: .5, ease: 'power2.out', immediateRender: false }, at);
      t.to(s, { opacity: 0, scale: .3, duration: .25 }, at + .45);
    });
  };
  /* dust/cloud puff ring of the 7 #poof circles */
  M.poof = (t, at, x, y, r = 34) => {
    if (RM) return;
    $$('#poof circle').forEach((c, i) => {
      const a = (i / 7) * Math.PI * 2;
      t.fromTo(c, { x, y, scale: .5, opacity: 1 },
        { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .7, scale: 1.1, duration: .45, ease: 'power2.out', immediateRender: false }, at);
      t.to(c, { opacity: 0, scale: .2, duration: .25 }, at + .35);
    });
  };

  /* ---- gag helpers ---- */
  /* a rubber stamp slamming down so it LANDS at `at` */
  M.slam = (t, sel, at, o = {}) => {
    if (RM) { t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .2, immediateRender: false }, at - .2); return; }
    t.fromTo(sel, { opacity: 0, scale: o.from ?? 2.6, rotation: o.rot ?? -24 }, { opacity: 1, scale: 1, rotation: 0, duration: .2, ease: 'power4.in', immediateRender: false }, at - .2);
  };
  /* camera flash: full-screen white + the flash star at the lens */
  M.flash = (t, at, o = {}) => {
    t.fromTo(o.all || '#gFlashAll', { opacity: .75 }, { opacity: 0, duration: .45, ease: 'power2.out', immediateRender: false }, at);
    if (RM) return;
    t.fromTo(o.star || '#gFlash', { opacity: 1, scale: .2, rotation: 0 }, { scale: 1.5, rotation: 25, duration: .3, ease: 'power2.out', immediateRender: false }, at);
    t.to(o.star || '#gFlash', { opacity: 0, duration: .2 }, at + .22);
  };
  /* jitter on x (phone buzz) or rotation (rattle): n half-swings of d seconds */
  M.shake = (t, sel, at, o = {}) => { if (RM) return; t.to(sel, { [o.prop || 'x']: o.amp ?? 2.5, duration: o.d ?? .05, yoyo: true, repeat: o.n ?? 13, ease: o.ease || 'none' }, at); };
  /* rock back and forth (dance / wobble): rotation ±deg */
  M.rock = (t, sel, at, deg, o = {}) => { if (RM) return; t.to(sel, { rotation: deg, duration: o.d ?? .19, yoyo: true, repeat: o.n ?? 5, ease: o.ease || 'sine.inOut' }, at); };
  /* squash and spring back (a landing, a bump) */
  M.squash = (t, sel, at, o = {}) => { if (RM) return; t.to(sel, { scaleY: o.sy ?? .94, scaleX: o.sx ?? 1.05, duration: o.d ?? .08 }, at); t.to(sel, { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.4)' }, at + (o.d ?? .08)); };
  /* zip across: enter from x0 to x1 (lands at at + d), optional speed lines `.sl` inside */
  M.zipIn = (t, sel, at, x0, x1, o = {}) => {
    if (RM) { t.set(sel, { x: x1 }, at); t.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: .25, immediateRender: false }, at + .01); return; }
    t.set(sel, { x: x0, opacity: 1, scaleX: 1 }, at);
    if (o.lines) t.set(o.lines, { opacity: 1 }, at);
    t.to(sel, { x: x1, duration: o.d ?? .61, ease: o.ease || 'power3.out' }, at);
    if (o.lines) t.to(o.lines, { opacity: 0, duration: .25 }, at + (o.d ?? .61) * .74);
  };
  /* turn round and zip off to x2 */
  M.zipOut = (t, sel, at, x2, o = {}) => {
    if (RM) { t.to(sel, { opacity: 0, duration: .3 }, at); return; }
    if (o.turn !== false) t.to(sel, { scaleX: -1, duration: .14, ease: 'power1.inOut' }, at - .16);
    if (o.lines) t.set(o.lines, { opacity: 1 }, at);
    t.to(sel, { x: x2, duration: o.d ?? .55, ease: 'power2.in' }, at);
    t.set(sel, { opacity: 0 }, at + (o.d ?? .55) + .01);
  };
  /* deflate: shrink, sag and lose colour */
  M.deflate = (t, sel, at, o = {}) => {
    if (!RM) t.to(sel, { scaleY: o.sy ?? .42, scaleX: o.sx ?? .62, rotation: o.rot ?? 12, duration: o.d ?? .35, ease: 'power2.in' }, at);
    if (o.fillSel) t.to(o.fillSel, { fill: o.fill || C.mute, duration: o.d ?? .3 }, at);
  };
  /* wobble then topple over (lands at `at`): rocks from at - wob, falls by deg */
  M.topple = (t, sel, at, o = {}) => {
    if (RM) return;
    const w = o.wob ?? 1.08;
    t.to(sel, { rotation: o.rock ?? 6, duration: .17, yoyo: true, repeat: 5, ease: 'sine.inOut' }, at - w);
    t.to(sel, { rotation: -(o.lean ?? 9), duration: .16, ease: 'sine.inOut' }, at - .16);
    t.to(sel, { rotation: o.deg ?? 78, x: o.x ?? 26, duration: .32, ease: 'power2.in' }, at);
  };
  /* roll a thing across the ground (tumbleweed): from x0 to x1 bouncing on y */
  M.rollAcross = (t, sel, at, o = {}) => {
    if (RM) return;
    const d = o.d ?? 1.7;
    t.fromTo(sel, { x: o.x0 ?? 420, rotation: 0 }, { x: o.x1 ?? -60, rotation: o.spin ?? -720, duration: d, ease: 'none', immediateRender: false }, at);
    t.to(sel, { y: o.yUp ?? 368, duration: .2, yoyo: true, repeat: o.bounces ?? 7, ease: 'power1.out' }, at);
  };
  /* draw a stroke (pathLength="1" dash) — ticks, underlines */
  M.drawStroke = (t, sel, at, d = .22) => t.to(sel, { strokeDashoffset: 0, duration: d, ease: 'power2.out' }, at);
  /* a pen scribbling into place (lands on `at`) and lifting off */
  M.penTick = (t, pen, at) => {
    if (RM) return;
    t.fromTo(pen, { x: 26, y: -22 }, { x: 0, y: 0, duration: .3, ease: 'power2.out', immediateRender: false }, at - .5);
    t.to(pen, { x: -5, duration: .07, yoyo: true, repeat: 3 }, at - .3);
    t.to(pen, { x: 8, y: -12, duration: .22, ease: 'power2.out' }, at);
  };
  /* a coin dropping (lands at `at`) with a little bounce */
  M.coinDrop = (t, sel, at) => {
    if (RM) t.set(sel, { opacity: 1 }, at);
    else t.fromTo(sel, { opacity: 1, y: -100, rotation: 0 }, { y: 0, rotation: 360, duration: .34, ease: 'power2.in', immediateRender: false }, at - .34);
    if (!RM) t.to(sel, { y: -9, duration: .1, yoyo: true, repeat: 1, ease: 'power1.out' }, at);
  };

  /* ---- day / night (sky parts) ---- */
  M.setNight = on => {
    gsap.set('#tint', { opacity: on ? 1 : 0 });
    gsap.set('#groundNight', { opacity: on ? .26 : 0 });
    gsap.set('#sun', { y: on ? 90 : 0, opacity: on ? 0 : 1 });
    gsap.set('#moon', { y: on ? 0 : 70, opacity: on ? 1 : 0 });
    gsap.set('#stars', { opacity: on ? 1 : 0 });
  };
  M.toNight = (t, at, on, d = 1.2) => {
    t.to('#tint', { opacity: on ? 1 : 0, duration: d, ease: 'sine.inOut' }, at);
    t.to('#groundNight', { opacity: on ? .26 : 0, duration: d, ease: 'sine.inOut' }, at);
    t.to('#sun', { y: on ? 90 : 0, opacity: on ? 0 : 1, duration: d * .9, ease: on ? 'power2.in' : 'back.out(1.6)' }, at + (on ? 0 : d * .15));
    t.to('#moon', { y: on ? 0 : 70, opacity: on ? 1 : 0, duration: d * .9, ease: on ? 'back.out(1.6)' : 'power2.in' }, at + (on ? d * .15 : 0));
    t.to('#stars', { opacity: on ? 1 : 0, duration: d * .6 }, at + (on ? d * .4 : 0));
  };
  M.zzzLoop = () => {
    const z = $$('.z');
    if (RM) { gsap.set(z, { opacity: 1 }); return; }
    const t = gsap.timeline({ repeat: -1 });
    z.forEach((el, i) => {
      t.fromTo(el, { opacity: 0, y: 12, x: -4 }, { opacity: 1, y: -4, x: 2, duration: .7, ease: 'sine.out' }, i * .45);
      t.to(el, { opacity: 0, y: -14, x: 6, duration: .6, ease: 'sine.in' }, i * .45 + .9);
    });
  };
  /* the sky's ambient life (clouds drift, sun turns, stars twinkle) */
  M.skyAmbient = amb => {
    amb(gsap.to('#cloud1', { x: 16, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.to('#cloud2', { x: -14, duration: 7.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.to('#sunRays', { rotation: 360, duration: 24, ease: 'none', repeat: -1 }));
    $$('.star').forEach((s, i) => amb(gsap.to(s, { scale: .55, transformOrigin: '50% 50%', duration: .9 + i * .2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .3 })));
  };

  /* ---- the envelope (P.envelope) ---- */
  M.envPop = (t, at) => {
    t.set('#env', { x: 180, y: 112, rotation: 0 }, at);
    if (RM) t.fromTo('#envIn', { opacity: 0 }, { opacity: 1, duration: .3, immediateRender: false }, at);
    else t.fromTo('#envIn', { opacity: 0, scale: .2, y: 50, rotation: 0 }, { opacity: 1, scale: 1, y: 0, duration: .6, ease: 'back.out(2.2)', immediateRender: false }, at);
    cueAt(t, 'obj.pop', at);
  };

  /* ---- the hero rig (P.hero): poses, expressions, actions ---- */
  const MOUTH = { smile: 'mSmile', strain: 'mStrain', o: 'mO', sleep: 'mSleep', frown: 'mFrown' };
  /* expressions: smile · strain (gritted, sweat) · o (surprised) · sleep (eyes shut) · frown (brows down) */
  M.face = nm => {
    for (const k in MOUTH) $('#' + MOUTH[k]).style.opacity = k === nm ? 1 : 0;
    const shut = nm === 'sleep';
    $('#eyesOpen').style.opacity = shut ? 0 : 1;
    $('#eyesShut').style.opacity = shut ? 1 : 0;
    $('#brows').style.opacity = nm === 'frown' ? 1 : 0;
    gsap.to('#eyes', { scaleY: nm === 'strain' ? .62 : nm === 'o' ? 1.08 : 1, duration: .18, overwrite: true });
    gsap.to('#sweat', { opacity: nm === 'strain' ? 1 : 0, duration: .2, overwrite: true });
  };
  M.look = (t, at, x, y) => t.to('.pupil', { x, y, duration: .3, ease: 'power2.out' }, at);
  M.bubble = txt => { $('#bubbleT').textContent = txt; };
  /* left-arm poses (rotation about the shoulder): rest · wave · point · up · selfie */
  M.POSES = { rest: 0, wave: -38, point: -55, up: -50, selfie: -4 };
  M.pose = (t, at, name, o = {}) => t.to('#armL', { rotation: M.POSES[name] ?? name, duration: o.d ?? .2, ease: o.ease || 'back.out(2)' }, at);
  M.wave = (t, at, n = 5, deg = -38) => { if (!RM) t.to('#armL', { rotation: deg, duration: .16, yoyo: true, repeat: n, ease: 'sine.inOut' }, at); };
  /* actions */
  M.heroHop = (t, at, h = 14, d = .12) => { if (!RM) t.to('#bld', { y: -h, duration: d, ease: 'power2.out', yoyo: true, repeat: 1 }, at); };
  M.heroSquish = (t, at, o = {}) => { if (!RM) t.to('#bld', { scaleY: o.sy ?? .96, scaleX: o.sx ?? 1.03, duration: o.d ?? .1, yoyo: true, repeat: 1, ease: o.ease }, at); };
  M.heroWobble = t => {   /* the over-heavy wobble (form falls apart) — starts 0.3 s into t's position */
    t.to('#bld', { rotation: 7, duration: .12, ease: 'sine.out' }, .3);
    t.to('#bld', { rotation: -6, duration: .16, ease: 'sine.inOut' }, .42);
    t.to('#bld', { rotation: 4, duration: .14, ease: 'sine.inOut' }, .58);
    t.to('#bld', { rotation: 0, duration: .5, ease: 'elastic.out(1,.4)' }, .72);
  };
  M.heroNo = () => {   /* head-shake no */
    M.face('frown');
    const t = gsap.timeline();
    if (!RM) t.to('#bld', { rotation: 3, duration: .1, yoyo: true, repeat: 5, ease: 'sine.inOut' });
    t.to('#bld', { rotation: 0, duration: .1 });
    t.call(M.face, ['smile'], 1.2);
    return t;
  };
  M.heroCheer = () => {   /* jump for joy + sparkle */
    M.face('smile');
    const t = gsap.timeline();
    if (!RM) {
      t.to('#bld', { y: -18, scaleY: 1.06, scaleX: .96, duration: .22, ease: 'power2.out' });
      t.to('#bld', { y: 0, duration: .2, ease: 'power2.in' });
      t.to('#bld', { scaleY: .92, scaleX: 1.06, duration: .07 });
      t.to('#bld', { scaleY: 1, scaleX: 1, duration: .5, ease: 'elastic.out(1,.4)' });
    }
    cueAt(t, 'obj.hop', .42, .8);
    M.sparkle(t, .1, 180, 150);
    return t;
  };
  M.heroSleep = (t, at) => { t.call(M.face, ['sleep'], at); cueAt(t, 'char.sleep', at + .05); t.call(M.zzzLoop, null, at + .05); };
  M.heroIdle = amb => {   /* breathing + blinking */
    amb(gsap.to('#bldIdle', { scaleY: 1.014, scaleX: .993, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    amb(gsap.timeline({ repeat: -1, repeatDelay: 2.8 }).to('#blink', { scaleY: .1, duration: .07 }).to('#blink', { scaleY: 1, duration: .1 }));
  };
  M.heroOrigins = () => {
    gsap.set(['#bld', '#bldIdle', '#bldPos'], { transformOrigin: '50% 100%' });
    gsap.set(['#eyes', '#blink', '#sweat'], { transformOrigin: '50% 50%' });
    gsap.set('#armL', { transformOrigin: '88% 12%' });
  };

  /* ---- the cable rig (P.cableRig) + effort gauge (P.gauge): drawn every tick ---- */
  M.cableRig = () => {
    const R = { p: 0, free: 0, heavy: 0 };
    const armRo = $('#armRo'), armRi = $('#armRi'), handR = $('#handR'), rope = $('#rope'), ropeGlow = $('#ropeGlow'), wt = $('#wt');
    let key0 = '';
    const draw = () => {
      const key = R.p.toFixed(3) + '|' + R.free.toFixed(3) + '|' + R.heavy;
      if (key === key0) return;
      key0 = key;
      const hx0 = 272 - 6 * R.p, hy0 = 304 + 46 * R.p;
      const hx = hx0 + (260 - hx0) * R.free, hy = hy0 + (332 - hy0) * R.free;
      const d = `M246 298Q${((246 + hx) / 2 + 6).toFixed(1)} ${(Math.min(298, hy) - 3).toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`;
      armRo.setAttribute('d', d); armRi.setAttribute('d', d);
      handR.setAttribute('cx', hx.toFixed(1)); handR.setAttribute('cy', hy.toFixed(1));
      const lift = 46 * R.p;
      wt.setAttribute('transform', `translate(0 ${(-lift).toFixed(1)})`);
      const wTop = (R.heavy ? 337 : 353) - lift;
      const pts = `${hx.toFixed(1)},${hy.toFixed(1)} 287,146 290,136 300,131 310,136 313,146 313,${wTop.toFixed(1)}`;
      rope.setAttribute('points', pts); ropeGlow.setAttribute('points', pts);
    };
    /* strain heard right now = how far the weight is lifted x how hard the set is (the gauge) */
    const strain = () => {
      if (R.free > .5 || R.p < .01) return 0;
      const g = +gsap.getProperty('#gauge', 'opacity') > .3 ? +gsap.getProperty('#gfill', 'scaleY') : .65;
      return Math.min(1, R.p * (.25 + .75 * g));
    };
    /* reps: [[duration, depth], …] — each rep sells the effort with the strain/release cues */
    const reps = (t, at, list) => {
      let tt = at;
      for (const [d, depth] of list) {
        t.to(R, { p: depth, duration: d * .55, ease: 'power2.inOut' }, tt);
        t.to(R, { p: 0, duration: d * .45, ease: 'power2.inOut' }, tt + d * .55);
        cueAt(t, 'obj.strain', tt, depth);
        cueAt(t, 'obj.release', tt + d * .97, depth);
        tt += d;
      }
      return tt;
    };
    return { R, draw, strain, reps, reset() { key0 = ''; draw(); } };
  };
  M.gauge = (t, at, v, d = .5) => t.to('#gfill', { scaleY: v, fill: v > .72 ? C.tomato : C.sun, duration: d, ease: 'power2.out' }, at);

  /* ---- crew (P.worker): W = [{ id, x, y, path: [[x, y]…] }], o.groundY(id) for riders ---- */
  M.crew = (W, o = {}) => {
    const groundY = o.groundY || (() => 392);
    const hopPath = (id, pts) => {
      const el = $('#' + id), wb = el.querySelector('.wb'), t = gsap.timeline();
      const last = pts[pts.length - 1];
      if (RM) {
        t.set(el, { x: last[0], y: last[1] });
        t.fromTo(el, { opacity: pts[0][0] < 0 || pts[0][0] > 360 ? 0 : 1 }, { opacity: last[0] < 0 || last[0] > 360 ? 0 : 1, duration: .3 });
        return t;
      }
      t.set(el, { x: pts[0][0], y: pts[0][1], opacity: 1 });
      let tt = 0;
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
        const big = Math.abs(y1 - y0) > 40, D = big ? .58 : .3, peak = Math.min(y0, y1) - (big ? 48 : 20);
        t.to(wb, { scaleX: .86, scaleY: 1.16, duration: .08 }, tt);
        t.to(el, { x: x1, duration: D, ease: 'none' }, tt);
        t.to(el, { y: peak, duration: D / 2, ease: 'power2.out' }, tt);
        t.to(el, { y: y1, duration: D / 2, ease: 'power2.in' }, tt + D / 2);
        t.to(wb, { scaleX: 1.24, scaleY: .76, duration: .07 }, tt + D);
        t.to(wb, { scaleX: 1, scaleY: 1, duration: .42, ease: 'elastic.out(1,.4)' }, tt + D + .07);
        cueAt(t, 'obj.hop', tt + D);
        tt += D + .1;
      }
      return t;
    };
    const hopIn = i => { const w = W[i], g = groundY(w.id); return hopPath(w.id, w.path.map(([x, y], k) => [x, k === w.path.length - 1 ? y : g])); };
    const hopOut = i => { const w = W[i], g = groundY(w.id); return hopPath(w.id, w.path.slice().reverse().map(([x, y], k) => [x, k === 0 ? y : g])); };
    const hammerOnce = (t, id, at) => {
      const el = $('#' + id), ham = el.querySelector('.ham'), bang = el.querySelector('.bang');
      if (RM) { t.fromTo(bang, { opacity: 1 }, { opacity: 0, duration: .3, immediateRender: false }, at + .2); return; }
      t.to(ham, { rotation: -55, duration: .15, ease: 'power2.out' }, at);
      t.to(ham, { rotation: 16, duration: .09, ease: 'power3.in' }, at + .15);
      t.fromTo(bang, { opacity: 1, scale: .4 }, { opacity: 0, scale: 1.25, duration: .35, immediateRender: false }, at + .24);
      t.to(ham, { rotation: 0, duration: .2 }, at + .33);
    };
    const hammerLoop = (id, delay = 0) => {
      const t = gsap.timeline({ repeat: -1, repeatDelay: .35, delay });
      hammerOnce(t, id, 0);
      cueAt(t, 'obj.hit', .24);
      if (!RM) t.to('#' + id + ' .wb', { scaleY: .92, scaleX: 1.06, duration: .08, yoyo: true, repeat: 1 }, .22);
      return t;
    };
    const cheerLoop = () => {
      if (RM) return;
      W.forEach((w, i) => {
        const el = $('#' + w.id), wb = el.querySelector('.wb');
        const t = gsap.timeline({ repeat: -1, repeatDelay: 1.2, delay: i * .25 });
        t.to(el, { y: w.y - 16, duration: .2, ease: 'power2.out' });
        t.to(el, { y: w.y, duration: .2, ease: 'power2.in' });
        t.to(wb, { scaleY: .8, scaleX: 1.2, duration: .06 });
        t.to(wb, { scaleY: 1, scaleX: 1, duration: .4, ease: 'elastic.out(1,.4)' });
      });
    };
    const origins = () => $$('.worker').forEach(w => {
      const wb = w.querySelector('.wb'), ham = w.querySelector('.ham'), bang = w.querySelector('.bang');
      const bb = wb.getBBox(), hb = ham.getBBox();
      gsap.set(wb, { transformOrigin: `${-bb.x}px ${-bb.y}px` });
      gsap.set(ham, { transformOrigin: `${12 - hb.x}px ${-17 - hb.y}px` });
      gsap.set(bang, { transformOrigin: '50% 50%' });
    });
    const reset = n => W.forEach((w, i) => {
      const el = $('#' + w.id);
      gsap.set(el, { x: w.x, y: w.y, opacity: i < n ? 1 : 0 });
      gsap.set(el.querySelector('.wb'), { scaleX: 1, scaleY: 1, y: 0, rotation: 0 });
      gsap.set(el.querySelector('.ham'), { rotation: 0 });
      gsap.set(el.querySelector('.bang'), { opacity: 0 });
    });
    return { hopPath, hopIn, hopOut, hammerOnce, hammerLoop, cheerLoop, origins, reset, groundY };
  };

  /* ---- NEW (batch 1 · start-safety): both arms as free rigs (hands go anywhere, rubbery toy arms) ----
     const A = M.arms() → A.L / A.R = { x, y } hand positions in HERO coordinates (rest L 95,327 · R 272,304);
     tween them, call A.draw() every tick (cheap: only redraws on change), A.reset() puts both at rest.
     A.hold(side, sel) parks a prop (hero-local markup group) on that hand each draw. Leaves #armL rotation alone. */
  M.arms = () => {
    const REST = { L: [95, 327, 116, 298], R: [272, 304, 246, 298] };
    const A = { L: { x: 95, y: 327 }, R: { x: 272, y: 304 } }, held = { L: [], R: [] };
    const el = {
      L: { o: $$('#armL path')[0], i: $$('#armL path')[1], h: $('#armL circle') },
      R: { o: $('#armRo'), i: $('#armRi'), h: $('#handR') }
    };
    let key0 = '';
    const bend = (s) => {
      const [, , sx, sy] = REST[s], hx = A[s].x, hy = A[s].y, mx = (sx + hx) / 2, my = (sy + hy) / 2;
      const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1, k = (s === 'L' ? -1 : 1) * Math.min(14, L * .22);
      return `M${sx} ${sy}Q${(mx - dy / L * k).toFixed(1)} ${(my + dx / L * k).toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`;
    };
    A.draw = () => {
      const key = [A.L.x, A.L.y, A.R.x, A.R.y].map(v => v.toFixed(2)).join('|');
      if (key === key0) return;
      key0 = key;
      for (const s of ['L', 'R']) {
        const d = bend(s), e = el[s];
        e.o.setAttribute('d', d); e.i.setAttribute('d', d);
        e.h.setAttribute('cx', A[s].x.toFixed(1)); e.h.setAttribute('cy', A[s].y.toFixed(1));
        for (const h of held[s]) h.setAttribute('transform', `translate(${A[s].x.toFixed(1)} ${A[s].y.toFixed(1)})`);
      }
    };
    A.reset = () => { for (const s of ['L', 'R']) { A[s].x = REST[s][0]; A[s].y = REST[s][1]; } key0 = ''; A.draw(); };
    A.hold = (s, sel) => { const n = $(sel); if (n && !held[s].includes(n)) held[s].push(n); key0 = ''; };
    A.drop = (s, sel) => { const n = $(sel); held[s] = held[s].filter(x => x !== n); };
    /* move a hand to (x, y) in d seconds at `at` on timeline t */
    A.to = (t, at, s, x, y, d = .3, ease = 'power2.inOut') => t.to(A[s], { x, y, duration: d, ease }, at);
    return A;
  };
  /* NEW: chase lights (e.g. the cabin floor path lights): light els one after another from `at`, `gap` apart */
  M.chase = (t, els, at, o = {}) => {
    const g = o.gap ?? .05, list = Array.from(els);
    list.forEach((e, i) => {
      t.to(e, { opacity: 1, duration: .12 }, at + i * g);
      if (!o.stay) t.to(e, { opacity: o.dim ?? .35, duration: .3 }, at + i * g + (o.hold ?? .35));
    });
  };
  return M;
}

/* ============================================================ CONTACT SHEET (skins/kit-sheet.html) */
const sheet = () => [
  ['sky (sun · moon · stars · clouds)', P.sky()], ['gauge', P.defs() + P.gauge()],
  ['cableRig', P.cableRig()], ['hero (hard hat)', P.hero()], ['hero (crew cap)', P.hero({ cap: 'crew' })],
  ['worker', P.worker('w1').replace('opacity="0"', '')], ['dancer (uncle)', P.dancer()], ['egoLifter', P.egoLifter()],
  ['soreBuddy', P.soreBuddy()], ['scooter', P.scooter()], ['spotter', P.spotter()],
  ['barbell', P.barbell({ id: 'sb', cx: 0, y: 0 })], ['dumbbell', P.dumbbell()], ['plate', P.plate({ text: '20' })],
  ['bench', P.bench()], ['rack', P.rack()], ['selfiePhone', P.selfiePhone()], ['textAlert', P.textAlert()],
  ['scoreboard', P.scoreboard()], ['chat bubbles', P.chat({ x: 0, y: 0, w: 50 }) + P.chat({ x: 0, y: 34, w: 46, fill: C.sun, text: 'SIX!' })],
  ['camera', P.camera()], ['bill + coin', P.bill() + P.coin()], ['stampPlate', P.stampPlate({ cx: 0, cy: 0, w: 70, h: 26, rot: -10, text: 'PAID', fs: 14, color: C.grass })],
  ['nightPhone', P.nightPhone()], ['stairs', P.stairs()], ['cape', P.cape()], ['tumbleweed', P.tumbleweed()],
  ['starSticker', P.starSticker()], ['logbook + pen', P.logbook()], ['envelope', P.envelope()],
  ['sticker', P.sticker({ id: 's', x: 0, y: 0, w: 132, h: 32, fs: 13.5, ty: 21, text: 'CONTROLLED' })],
  ['card + slots', P.card({ id: 'c', x: 208, y: 18, w: 136, h: 68, title: 'REPAIR CREW', inner: P.slots([242, 276, 310], 63) })],
  ['card + dots', P.card({ id: 'd', x: 208, y: 18, w: 136, h: 68, title: 'SESSIONS', inner: P.dots([248, 274, 300], 63) })],
  ['clipboard + checkRows', P.clipboard({ rows: P.checkRows(['Weight', 'Clean reps', 'Recover']) })],
  ['bubble', P.bubble()], ['zigzag', P.zigzag()], ['bolt plate', P.bolt()],
  ['sign', P.sign({ cx: 0, y: 0, text: 'EXIT' })], ['arrow', P.arrow({ x1: 0, y1: 40, x2: 70, y2: 0 })], ['warnLight', P.warnLight()],
  ['flash star', P.flashStar(0, 0)], ['notes', `<g class="st">${P.notes({ x1: 20, y1: 22, x2: 0, y2: 30 })}</g>`],
  /* batch 1 · start-safety (airline-briefing set) */
  ['hero (crew cap + scarf)', P.hero({ cap: 'crew', scarf: true })], ['cabin (span 0)', P.cabin({ id: 'shCab', span: 0 })],
  ['toy (staff · lanyard)', P.toy({ id: 'sh1', lanyard: true })], ['toy (glasses)', P.toy({ id: 'sh2', color: C.sun, glasses: true })],
  ['toy (party hat)', P.toy({ id: 'sh3', color: C.grape, hat: 'party', arms: 'up' })], ['toy (crew · phone)', P.toy({ id: 'sh4', color: C.tomato, hat: 'crew', phone: true })],
  ['dbPal (passenger)', P.dbPal({ id: 'sh5' })], ['seat', P.seat()], ['dashboard', P.dashboard({ id: 'shD' })],
  ['toyStage', P.toyStage({ id: 'shS' })], ['medal', P.medal({ id: 'shM' })], ['mirror', P.mirror({ id: 'shMi' })],
  ['bigButton', P.bigButton({ id: 'shB' })], ['emptyBar', P.emptyBar({ half: 90 })], ['benchSide', P.benchSide({ id: 'shBs' })],
  ['gymBag + bottle', P.gymBag() + `<g transform="translate(44 0)">${P.bottle()}</g>`], ['dbRack', P.dbRack({ id: 'shR' })],
  ['plateTree', P.plateTree()], ['sponge + puddle', P.sponge() + `<g transform="translate(0 26)">${P.puddle()}</g>`],
  ['spaceBubble', P.spaceBubble()], ['toyPhone', P.toyPhone({ id: 'shP' })], ['calendar', P.calendar({ id: 'shC' }).replace(/ opacity="0"/g, '')],
  ['door', P.door({ id: 'shDo' })], ['cockpit', P.cockpit({ id: 'shK', deck: 60 })], ['plane', P.plane({ id: 'shPl' })],
  ['clapper', P.clapper({ id: 'shCl' })], ['displayDome', P.displayDome({ id: 'shDm' })], ['walkway', P.walkway({ x: 0, y: 0, w: 120, h: 40 })]
];

(window.ReelKit = window.ReelKit || {}).toybox = { id: 'toybox', C, parts: P, use, sheet, svg };
})();
