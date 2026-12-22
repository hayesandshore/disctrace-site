// The end of the page: the same fairway after sunset. A few stars come out, and fireflies wander over the grass.
export function mountDusk(scene, calm) {
  const [sky, field] = scene.querySelectorAll('canvas'), a = sky.getContext('2d'), b = field.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 120 }, () => ({ x: rnd(), y: rnd() ** 1.5, r: .5 + rnd() ** 3 * 1.3, s: .5 + rnd() * 1.6, p: rnd() * 7 }));
  const flies = Array.from({ length: 34 }, () => ({ x: rnd(), y: rnd(), d: .4 + rnd() * .6, s: .5 + rnd() * .7, p: rnd() * 40 }));
  const glow = document.createElement('canvas'); glow.width = glow.height = 64;
  { const g = glow.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fffbd0'); r.addColorStop(.12, '#ffe98a'); r.addColorStop(.3, 'rgb(255 214 90 / .32)'); r.addColorStop(1, 'rgb(255 200 70 / 0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  let W = 1, H = 1, land = 1, t = 4, raf = 0, prev = 0, seen = false;
  function size() {
    W = scene.clientWidth; H = scene.clientHeight; land = Math.max(W, H * 1.7768) * .125;                         // the height of the grass in the photo
    const k = Math.min(devicePixelRatio, 2); for (const [c, x] of [[sky, a], [field, b]]) { c.width = W * k; c.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); }
    draw();
  }
  function draw() {
    a.clearRect(0, 0, W, H); a.fillStyle = '#fff'; const top = (H - land * 2.6) * .8;
    for (const s of stars) { a.globalAlpha = (1 - s.y) * (.5 + .4 * Math.sin(t * s.s + s.p)); a.beginPath(); a.arc(s.x * W, s.y * top, s.r, 0, 7); a.fill(); }
    b.clearRect(0, 0, W, H); b.globalCompositeOperation = 'lighter'; const n = Math.min(flies.length, Math.max(14, W / 38));
    for (let i = 0; i < n; i++) {
      const f = flies[i], u = t * f.s, lit = Math.max(0, Math.sin(u * 1.1 + f.p)) ** 1.6, near = .45 + f.y * .75, r = 15 * near;
      const x = f.x * W + Math.sin(u * .31 + f.p) * 60 * near + Math.sin(u * .83 + f.p * 2) * 18, y = H - land * (1.34 - f.y * 1.2) - f.d * 40 * near + Math.sin(u * .57 + f.p * 3) * 22 * near;
      b.globalAlpha = lit * .95; b.drawImage(glow, x - r, y - r, r * 2, r * 2);
    }
  }
  function frame(ms) { raf = seen ? requestAnimationFrame(frame) : 0; if (ms - prev < 30) return; t += Math.min(.1, (ms - prev) / 1000); prev = ms; draw(); }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting && !calm; if (seen && !raf) { prev = performance.now(); raf = requestAnimationFrame(frame); } }).observe(scene);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); scene.classList.add('go'); } }, { threshold: .45 }).observe(scene);
  new ResizeObserver(size).observe(scene);
}
