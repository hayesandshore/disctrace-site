// Plays the film: starts when it comes into view, pauses when it leaves, and lets you jump to any part.
import { CHAPTERS, LENGTH, SETTLED, mountFilm } from './film.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export async function mountHow(section) {
  const stage = section.querySelector('.stage'), $ = s => section.querySelector(s), all = s => [...section.querySelectorAll(s)];
  const french = document.documentElement.lang === 'fr-CA';
  const playLabels = french ? { again: 'Rejouer', pause: 'Pause', play: 'Lecture' }
                            : { again: 'Play it again', pause: 'Pause', play: 'Play' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const [photo, soft, blur] = await Promise.all([picture('home/assets/fairway.webp'), picture('home/assets/fairway-soft.webp'), picture('home/assets/fairway-blur.webp'), document.fonts.ready]);
  const says = all('[data-from]').map(el => ({ el, from: +el.dataset.from, to: +el.dataset.to })), nums = all('.num b'), chips = all('.carry b'), labels = Object.fromEntries(all('.label').map(el => [el.dataset.at, el]));
  const picks = all('.parts button'), play = $('.play'), ends = CHAPTERS.map((c, i) => i + 1 < CHAPTERS.length ? CHAPTERS[i + 1][1] : LENGTH);
  const film = mountFilm({
    root: stage, canvas: $('canvas'), photo, soft, blur,
    onFrame(f) {
      for (const s of says) { const on = f.t >= s.from && f.t < s.to; if (s.on !== on) { s.on = on; s.el.classList.toggle('on', on); } }
      [14 * f.open, 940 * f.spun, 52 * f.sped, 3.4 * f.weighed].forEach((v, i) => { const x = i === 3 ? v.toFixed(1).replace('.', french ? ',' : '.') : String(Math.round(v)); if (nums[i].textContent !== x) nums[i].textContent = x; });
      f.carry.forEach((c, i) => { chips[i].style.opacity = c.on; if (c.on) chips[i].style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) translate(-50%,-150%)`; });
      for (const [k, el] of Object.entries(labels)) { const l = f.labels[k]; el.style.opacity = l.on; if (l.on > 0) el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)`; }
      picks.forEach((b, i) => { const a = CHAPTERS[i][1]; b.style.setProperty('--done', clamp((f.t - a) / (ends[i] - a)).toFixed(3)); const on = f.t >= a && f.t < ends[i] || (i === picks.length - 1 && f.t >= LENGTH); if (b.on !== on) { b.on = on; on ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); } });
    }
  });

  let t = 0, playing = !calm.matches, seen = false, raf = 0, prev = 0;
  const label = () => { const s = t >= LENGTH ? 'again' : playing ? 'pause' : 'play'; play.dataset.state = s; play.setAttribute('aria-label', playLabels[s]); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    if (ms - prev < 14) return;
    film.tune(ms - prev); t = Math.min(LENGTH, t + Math.min(.1, (ms - prev) / 1000)); prev = ms;
    film.render(t);
    if (t >= LENGTH) { playing = false; stop(); label(); }
  }
  const go = () => { label(); if (!raf && playing && seen) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  const jump = (to, run) => { t = to; playing = run; film.render(t); if (!run) stop(); go(); };
  play.addEventListener('click', () => { if (t >= LENGTH) return jump(0, true); playing = !playing; if (!playing) stop(); go(); });
  picks.forEach((b, i) => b.addEventListener('click', () => { const [name, a] = CHAPTERS[i]; calm.matches ? jump(SETTLED[name], false) : jump(a, true); }));
  // It waits for most of the picture to be on screen, so nobody lands halfway through the throw.
  new IntersectionObserver(([e]) => { const on = e.intersectionRatio > .6; if (on === seen) return; seen = on; seen ? go() : stop(); }, { threshold: [0, .3, .61, .9] }).observe(stage);
  let wait = 0; new ResizeObserver(() => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => { film.resize(); film.render(t); }); }).observe(stage);

  if (calm.matches) t = SETTLED.angle;
  section.classList.add('live'); film.render(t); label();
  return { film, restart() { jump(calm.matches ? SETTLED.angle : 0, !calm.matches); }, at(x) { stop(); playing = false; seen = false; t = x; film.render(x); label(); }, get t() { return t; }, get playing() { return !!raf; } };
}
