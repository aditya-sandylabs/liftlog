/* LiftLog live reels — EMBED API, host side (ES module). The app imports this to put a reel inside
   one of its own elements instead of a full page.

     import { mountReel } from '<reel base>/embed.js';
     const reel = mountReel(container, {
       base,                    // URL of the reel runtime folder (where embed.html lives); must be same-origin
       lesson, skin,            // lesson id + style id (the lesson's assigned style from rotation-assignments.json)
       title,                   // for the iframe's accessible name
       onReady({ quiz, beats }), onStart(), onBeat({ beat, id, kind, total }), onQuiz({ answers }), onEnd(),
       onRead(),                // the end card's "Read instead"
       onError(message)         // the frame failed to load / start (timeout, 404, bad lesson or skin)
     });
     reel.freeze() / reel.thaw() // stop / allow sound + motion (also automatic: hidden or scrolled away)
     reel.unmount()             // synchronous cleanup + removes the iframe
     reel.frame                 // the <iframe> (tests: reel.frame.contentWindow.reel is the player API)

   The reel runs in a same-origin <iframe> (embed.html + embed-frame.js) so the skin's page-level CSS,
   global ids and document listeners stay out of the app. The frame is invisible until it says "ready";
   while it is hidden (display:none, scrolled off, tab hidden) it is frozen: no sound, no animation.
   Nothing in here creates audio — sound starts only from the viewer's tap inside the reel. */
export function mountReel(container, opts = {}) {
  if (!container) throw new TypeError('mountReel needs a container element');
  const id = s => String(s || '').replace(/[^a-z0-9-]/gi, '');
  const lesson = id(opts.lesson), skin = id(opts.skin);
  if (!lesson || !skin) throw new Error('mountReel needs a lesson id and a skin id');
  const baseURL = new URL(opts.base || './', document.baseURI);
  if (!baseURL.pathname.endsWith('/')) baseURL.pathname += '/';
  if (baseURL.origin !== location.origin) throw new Error('reel runtime must be same-origin');
  const token = 'r' + Math.random().toString(36).slice(2, 10);
  const url = new URL('embed.html', baseURL);
  url.searchParams.set('lesson', lesson); url.searchParams.set('skin', skin); url.searchParams.set('token', token);

  const frame = document.createElement('iframe');
  frame.className = opts.className || 'reel-embed-frame';
  frame.title = 'Live lesson' + (opts.title ? ': ' + opts.title : '');
  frame.dataset.state = 'loading';
  frame.dataset.lesson = lesson; frame.dataset.skin = skin;
  frame.setAttribute('scrolling', 'no');
  frame.style.visibility = 'hidden';
  let ready = false, gone = false, failed = false, frozen = false, visible = true;
  const call = (name, ...args) => { try { const f = frame.contentWindow && frame.contentWindow.ReelEmbedFrame; return f && f[name] ? f[name](...args) : undefined; } catch (e) { return undefined; } };
  const fire = (name, arg) => { try { if (typeof opts[name] === 'function') opts[name](arg); } catch (e) { console.warn('[reel] ' + name + ' handler failed', e); } };
  function fail(message) {
    if (failed || gone) return;
    failed = true; frame.dataset.state = 'error';
    fire('onError', message);
  }
  function onMessage(e) {
    if (gone || e.source !== frame.contentWindow || e.origin !== location.origin) return;
    const d = e.data;
    if (!d || d.source !== 'liftlog-reel' || d.token !== token) return;
    switch (d.type) {
      case 'ready':
        ready = true; clearTimeout(timer);
        frame.dataset.state = 'ready'; frame.style.visibility = '';
        if (!visible || document.hidden) freeze();
        fire('onReady', { quiz: d.quiz || [], beats: d.beats || 0 }); break;
      case 'start': frame.dataset.state = 'playing'; fire('onStart'); break;
      case 'beat': fire('onBeat', { beat: d.beat, id: d.id, kind: d.kind, total: d.total }); break;
      case 'quiz': fire('onQuiz', { answers: Array.isArray(d.answers) ? d.answers.slice() : [] }); break;
      case 'end': fire('onEnd'); break;
      case 'read': fire('onRead'); break;
      case 'error': clearTimeout(timer); fail(d.message || 'the lesson could not start'); break;
    }
  }
  window.addEventListener('message', onMessage);
  /* embed.html itself missing (404 page) never says anything: check the bridge exists once it loads */
  frame.addEventListener('load', () => {
    if (gone || ready || failed) return;
    let bridge = false;
    try { bridge = !!(frame.contentWindow && frame.contentWindow.ReelEmbedFrame); } catch (e) { bridge = false; }
    if (!bridge) fail('reel runtime not found');
  });
  const timer = setTimeout(() => { if (!ready) fail('timed out loading the reel'); }, opts.timeout ?? 20000);

  function freeze() { frozen = true; call('freeze'); }
  function thaw() { frozen = false; call('thaw'); }
  /* hidden view (display:none gives ratio 0), scrolled mostly off screen, or app in background → freeze */
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(entries => {
      const e = entries[entries.length - 1];
      visible = e.isIntersecting && e.intersectionRatio >= 0.2;
      if (!ready) return;
      if (visible && !document.hidden) { if (frozen) thaw(); } else if (!frozen) freeze();
    }, { threshold: [0, 0.2, 0.5] });
    io.observe(frame);
  }
  function onVisibility() { if (!ready) return; if (document.hidden) { if (!frozen) freeze(); } else if (visible && frozen) thaw(); }
  document.addEventListener('visibilitychange', onVisibility);

  frame.src = url.href;
  container.append(frame);

  return {
    frame, token,
    get ready() { return ready; },
    get failed() { return failed; },
    get frozen() { return frozen; },
    freeze, thaw,
    unmount() {
      if (gone) return null;
      gone = true;
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      document.removeEventListener('visibilitychange', onVisibility);
      if (io) io.disconnect();
      const result = call('teardown') || null;
      frame.remove();
      return result;
    }
  };
}
