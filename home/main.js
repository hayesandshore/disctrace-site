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

splitHeadline(); drawCut(); mountQuestions();
startHero().then(h => { window.__dt = h; setTimeout(loadHow, calm.matches ? 0 : 1800); }, () => { document.querySelector('.hero').classList.add('go'); loadHow(); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); loadHow(); } }, { rootMargin: '50% 0px' }).observe($('how'));
window.__how = () => loadHow().then(() => how);
