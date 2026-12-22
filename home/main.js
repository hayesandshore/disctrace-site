import { mountBirds } from './birds.js';
import { DISC, POD, MOUNT, PLATE } from './profile.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- The headline ---------- */
// Each letter gets its own box so they can rise from behind the trees one after another.
function splitHeadline() {
  const h1 = document.querySelector('.hero h1'); let i = 0;
  h1.setAttribute('aria-label', h1.textContent);
  const letters = text => text.split(/(\s+)/).map(word => word.trim() ? `<span class="word" aria-hidden="true">${[...word].map(c => `<i style="--i:${i++}">${c}</i>`).join('')}</span>` : word).join('');
  h1.innerHTML = [...h1.childNodes].map(n => n.nodeType === 3 ? letters(n.data) : `<span>${letters(n.textContent)}</span>`).join('');
}

/* ---------- The first screen ---------- */
async function startHero() {
  const root = $('view');
  await Promise.all([$('fairway').decode(), document.fonts.ready]);
  root.parentElement.classList.add('go');                                  // the photo and font are in, so the headline can start
  // One clock for the birds, running only while the sky is on screen.
  const birds = mountBirds($('birds'));
  let raf = 0, prev = 0, sky = 0, seen = true, paused = false;
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    if (ms - prev < 15) return;
    sky += Math.min(.1, (ms - prev) / 1000); prev = ms; birds.draw(sky - 1.6);
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const go = () => { if (!raf && seen && !paused && !calm.matches) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? go() : stop(); }).observe(root);
  go();
  let wait = 0; addEventListener('resize', () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(birds.resize); });
  return { birds, stop() { paused = true; stop(); } };
}

/* ---------- How it works ---------- */
// The film is 3D, so it loads once the first screen has settled.
let how = null, asked = null;
const loadHow = () => asked ??= import('./how.js').then(m => m.mountHow($('how'))).then(h => how = h).catch(e => { console.warn('The 3D film could not start; showing the still picture.', e); $('how').classList.add('plain'); });
document.querySelectorAll('a[href="#how"]').forEach(a => a.addEventListener('click', () => { loadHow(); how?.restart(); }));

/* ---------- The tag ---------- */
let tag = null;
const loadTag = () => tag ??= Promise.all([import('./tag3d.js'), $('fairway').decode()]).then(([m]) => m.mountTag($('tag'), $('fairway'))).catch(e => { console.warn('The 3D disc could not start; showing the drawing.', e); $('tag').classList.add('plain'); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); loadTag(); } }, { rootMargin: '120% 0px' }).observe($('tag'));
window.__tag = loadTag;

// Without 3D, the same thing as a flat drawing.
function drawCut() {
  const svg = $('cut');
  const paint = () => {
    const W = svg.parentElement.clientWidth, k = (W - 8) / 211, base = 4 + 16.8 * k, cx = W / 2, H = base + 4;
    const at = ([x, y], s) => `${(cx + s * x * 1000 * k).toFixed(2)} ${(base - y * 1000 * k).toFixed(2)}`;
    const edge = [...DISC.top, ...DISC.nose.slice(1), ...DISC.foot.slice(1), ...DISC.wall.slice(1), ...DISC.plate.slice(1)];
    // Smooth the profile with a curve through its points.
    const spline = pts => pts.slice(0, -1).map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[i + 1], c = pts[Math.min(pts.length - 1, i + 2)]; return [[p[0] + (b[0] - a[0]) / 6, p[1] + (b[1] - a[1]) / 6], [b[0] - (c[0] - p[0]) / 6, b[1] - (c[1] - p[1]) / 6], b]; });
    const half = s => `M${at(edge[0], s)}` + [DISC.top, DISC.nose, DISC.foot, DISC.wall, DISC.plate].map(p => spline(p).map(q => 'C' + q.map(v => at(v, s)).join(' ')).join('')).join('') + 'Z';
    const hang = (pts, s) => pts.map(([x, y]) => at([x * 25 / 36, PLATE - y * 7.2 / 11], s));
    const pod = `M${hang(POD, -1).join('L')}L${hang(POD, 1).reverse().join('L')}Z`;
    const mount = [-1, 1].map(s => `<path d="M${hang(MOUNT, s).join('L')}Z" fill="#17181a"/>`).join('');
    svg.setAttribute('viewBox', `0 0 ${W} ${H.toFixed(0)}`);
    svg.innerHTML = `<path d="${half(1)}${half(-1)}" fill="#1673c2"/><path d="${pod}" fill="#93a77d" stroke="#93a77d" stroke-linejoin="round" stroke-width="1"/>${mount}`;
  };
  new ResizeObserver(paint).observe(svg.parentElement);
}

/* ---------- Reviews ---------- */
// Placeholders for now: a backdrop, and a disc drawn on it. Each backdrop is a colour or a crop of the fairway photo (x%, y%, zoom).
const REVIEWS = [
  { photo: [50, 78, 320], disc: ['#e2542f', 238, 74, 62, -16, .34] }, { back: '#f2b632', disc: ['#1c79c4', 160, 92, 92, -10, .8] },
  { hand: true, back: '#c9dbe8' }, { photo: [92, 96, 230], disc: ['#f2b632', 92, 96, 70, 14, .42] },
  { back: '#e2542f', disc: ['#f7f4ef', 206, 84, 108, 18, .62] }, { photo: [12, 60, 260], disc: ['#1c79c4', 206, 62, 50, -22, .3] },
  { back: '#8b9b7a', disc: ['#e2542f', 118, 98, 96, -14, .72] }, { hand: true, photo: [30, 40, 200] }
];
function mountReviews() {
  const reel = document.querySelector('.reel');
  const under = ([c, x, y, r, turn, flat]) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1 ${flat})"><circle r="${r}" fill="${c}"/><circle r="${r * .82}" fill="#0f2119" fill-opacity=".34"/><circle r="${r * .8}" cy="${r * .05}" fill="${c}"/><circle r="${r * .8}" cy="${r * .05}" fill="#0f2119" fill-opacity=".1"/><circle r="${r * .19}" fill="#17181a"/><circle r="${r * .165}" cy="${-r * .05}" fill="#a9b795"/></g>`;
  const card = (v, copy) => `<li class="video"${copy ? ' aria-hidden="true"' : ''}><div class="thumb" style="${v.photo ? `background: url(home/assets/fairway.webp) ${v.photo[0]}% ${v.photo[1]}% / ${v.photo[2]}% auto` : `background: ${v.back}`}">
      ${v.disc ? `<svg viewBox="0 0 320 180" aria-hidden="true">${under(v.disc)}</svg>` : ''}${v.hand ? '<img src="home/assets/hand.webp" alt="" loading="lazy">' : ''}
      <svg class="go-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><span class="time">0:00</span></div>
      <p class="title">Video title</p><p class="by">Channel name</p></li>`;
  // The row drifts slowly by itself, stops under the mouse, and can be grabbed and flung.
  const DRIFT = 52, mod = (a, n) => ((a % n) + n) % n;
  let cards = [], step = 1, W = 1, at = 0, v = 0, raf = 0, prev = 0, seen = false, over = false, focus = false, grab = null, rest = 0;
  function place() {
    const total = step * cards.length;
    cards.forEach((el, i) => {
      const x = mod(at + i * step + step, total) - step, off = x > W;
      el.style.visibility = off ? 'hidden' : ''; if (!off) el.style.transform = `translateX(${x.toFixed(2)}px)`;
    });
  }
  let gap = 0;
  function size() {
    W = reel.clientWidth; gap = Math.min(28, Math.max(16, W * .018)); const wide = Math.min(Math.max(430, W * .125), Math.max(264, W * .27)), was = step;
    step = wide + gap; at *= step / was;
    const n = REVIEWS.length * Math.ceil((W + step * 3) / step / REVIEWS.length);                                  // enough to go all the way across, however wide the screen is
    if (cards.length !== n) { reel.innerHTML = Array.from({ length: n }, (_, i) => card(REVIEWS[i % REVIEWS.length], i >= REVIEWS.length)).join(''); cards = [...reel.children]; }
    reel.style.setProperty('--wide', `${wide}px`); reel.style.height = `${cards[0].offsetHeight}px`; place();
  }
  function frame(ms) {
    const dt = Math.min(.05, (ms - prev) / 1000); prev = ms;
    if (!grab) {
      const still = over || focus || calm.matches || ms < rest, goal = still ? 0 : DRIFT;
      v += (goal - v) * (1 - Math.exp(-dt * (still && Math.abs(v) <= DRIFT * 1.5 ? 6 : 1.15)));                     // a fling runs down slowly; the drift stops quickly
      if (still && Math.abs(v) < 2) v = 0;
      at += v * dt; place();
    }
    raf = seen && (v || grab || !(over || focus || calm.matches)) ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf && seen) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  const cap = x => Math.max(-3600, Math.min(3600, x));
  reel.addEventListener('pointerdown', e => { if (e.button || grab) return; reel.setPointerCapture(e.pointerId); grab = { id: e.pointerId, x: e.clientX, t: e.timeStamp, moved: 0 }; v = 0; reel.classList.add('held'); wake(); });
  reel.addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.x, dt = Math.max(1, e.timeStamp - grab.t) / 1000; if (!dx) return;
    at += dx; grab.moved += Math.abs(dx); v = cap(v * .4 + dx / dt * .6); grab.x = e.clientX; grab.t = e.timeStamp; place();
  });
  const drop = e => { if (!grab || e.pointerId !== grab.id) return; if (e.timeStamp - grab.t > 90) v = 0; if (e.pointerType !== 'mouse') rest = performance.now() + 2500; grab = null; reel.classList.remove('held'); wake(); };
  reel.addEventListener('pointerup', drop); reel.addEventListener('pointercancel', drop);
  reel.addEventListener('dragstart', e => e.preventDefault());
  reel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') over = true; });
  reel.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { over = false; wake(); } });
  reel.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); at -= e.deltaX; v = 0; place(); }, { passive: false });
  reel.addEventListener('focus', () => { focus = reel.matches(':focus-visible'); }); reel.addEventListener('blur', () => { focus = false; wake(); });
  reel.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d) return; e.preventDefault(); focus = true; v = d * step * 1.75; wake(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(reel);
  new ResizeObserver(([e]) => { if (Math.round(e.contentRect.width) !== W) size(); }).observe(reel);
  if (!calm.matches) v = DRIFT;
  size(); document.fonts.ready.then(size);
}

/* ---------- Questions ---------- */
// One answer at a time: the open one folds away while the next one unfolds.
function mountQuestions() {
  const all = [...document.querySelectorAll('.questions details')], ease = 'cubic-bezier(.22, 1, .3, 1)', running = new Map();
  function fold(d, open) {
    const box = d.querySelector('.answer'), text = box.firstElementChild, from = d.open ? box.offsetHeight : 0, seen = d.open ? +getComputedStyle(text).opacity : 0;
    running.get(d)?.forEach(a => a.cancel());
    d.classList.toggle('on', open); if (open) d.open = true;
    const to = open ? box.scrollHeight : 0, time = calm.matches ? 0 : open ? 520 : 380;
    const grow = box.animate({ height: [`${from}px`, `${to}px`] }, { duration: time, easing: ease, fill: 'both' });
    const show = text.animate({ opacity: [seen, open ? 1 : 0], transform: [open ? `translateY(${(1 - seen) * 18}px)` : 'none', open ? 'none' : 'translateY(-10px)'] }, { duration: time * (open ? 1 : .6), delay: open && time ? 70 : 0, easing: ease, fill: 'both' });
    running.set(d, [grow, show]);
    grow.onfinish = () => { if (!open) d.open = false; grow.cancel(); show.finished.then(() => show.cancel(), () => {}); };
  }
  for (const d of all) {
    d.classList.toggle('on', d.open);
    d.querySelector('summary').addEventListener('click', e => { e.preventDefault(); const open = !d.classList.contains('on'); for (const o of all) if (o !== d && o.classList.contains('on')) fold(o, false); fold(d, open); });
  }
}

/* ---------- The end: the same fairway after sunset ---------- */
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); import('./dusk.js').then(m => m.mountDusk($('dusk'), calm.matches)).catch(() => $('dusk').classList.add('go')); } }, { rootMargin: '80% 0px' }).observe($('dusk'));

splitHeadline(); drawCut(); mountReviews(); mountQuestions();
startHero().then(h => { window.__dt = h; setTimeout(loadHow, calm.matches ? 0 : 1800); }, () => { document.querySelector('.hero').classList.add('go'); loadHow(); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); loadHow(); } }, { rootMargin: '50% 0px' }).observe($('how'));
window.__how = () => loadHow().then(() => how);
