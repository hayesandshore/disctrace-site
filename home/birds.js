// A small flock crossing the evening sky, drawn behind the headline and the trees.
//
// Nobody flies a set path. A loose route curves through the sky, nearer and farther, and each bird only does three
// things on the way: stay with the others, match their heading, and not get too close. The bunching, stretching and
// late turns come out of that. Distances are in wingspans, times in seconds.
const COUNT = 9, CRUISE = 4.2, STEP = 1 / 60;

export function mountBirds(canvas) {
  const g = canvas.getContext('2d');
  let W = 1, H = 1, span = 20, ground = 100, tall = 6, half = 30;
  let seed = 11;
  const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function resize() {
    const r = Math.min(devicePixelRatio, 2); W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * r; canvas.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    span = clamp(W * .02, 14, 34); half = W / 2 / span;
    // The open sky: over the headline on wide screens, under it on tall ones.
    const top = W > H ? 40 : H * .4, low = W > H ? Math.max(130, H - Math.max(W, H * 1.777) * .305) : H * .6;
    ground = low + span; tall = (ground - top) / span;
  }

  // Depth z is a multiple of the usual distance, so a step in z is worth FAR wingspans.
  const FAR = 16;

  /* The route: a handful of points, joined smoothly. */
  let route = [], leg = 0, flock = [], rest = 0, gone = 0, pass = 0, now = 0;
  function plan() {
    const dir = pass % 2 ? -1 : 1, edge = half * 1.6 + 7, turn = rand() < .5 ? 1 : -1, deep = Math.min(1, half / 26);
    // They hold their height, more or less, and swing toward us and away. Coming closer is what carries them up the sky.
    const z = v => 1.25 + v * deep, y = (lo, hi) => rand(lo, hi) * tall;
    const p = [[-edge, y(.6, .75), z(.1 * turn)], [-half * .62, y(.68, .85), z(.24 * turn)]];
    if (pass % 3 === 1 && W > 700) {                                       // now and then they wheel round once before going on
      const r = Math.min(10, half * .34), h = y(.55, .62);
      for (let a = 0; a <= 6; a++) { const th = -.9 + a * 1.2; p.push([Math.sin(th) * r, h + a * tall * .012, 1.36 - Math.cos(th) * r / FAR * .5]); }
    } else p.push([rand(-.15, .05) * half, y(.6, .8), z(-.21 * turn)]);
    p.push([half * .7, y(.66, .86), z(.12 * turn)], [edge * 1.25, y(.75, .95), z(.3)], [edge * 3, tall * .95, z(.4)]);
    route = []; leg = 0; gone = 0;
    const q = [p[0], ...p, p[p.length - 1]];
    for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < 24; k++) {
      const u = k / 24, c = j => .5 * (2 * q[i][j] + (q[i + 1][j] - q[i - 1][j]) * u + (2 * q[i - 1][j] - 5 * q[i][j] + 4 * q[i + 1][j] - q[i + 2][j]) * u * u + (3 * q[i][j] - q[i - 1][j] - 3 * q[i + 1][j] + q[i + 2][j]) * u ** 3);
      route.push({ x: c(0) * dir, y: c(1), z: c(2) });
    }
    const s = route[0];
    flock = Array.from({ length: COUNT }, (_, i) => ({
      x: s.x - dir * rand(0, 7), y: s.y + rand(-1.6, 1.6), z: s.z + rand(-.12, .12), vx: dir * CRUISE, vy: 0, vz: 0,
      size: rand(.86, 1.08), keen: i > COUNT - 3 ? .78 : rand(.85, 1.15), beat: rand(2.2, 2.9), wing: rand(0, 6), work: 1, burst: rand(0, 6), roll: 0, w: rand(0, 50)
    }));
    pass++;
  }

  function step() {
    now += STEP;
    if (rest > 0) { rest -= STEP; if (rest <= 0) plan(); return; }
    let cx = 0, cy = 0, cz = 0; for (const b of flock) { cx += b.x; cy += b.y; cz += b.z; }
    cx /= COUNT; cy /= COUNT; cz /= COUNT;
    // They follow a point that runs along the route just ahead of them. It waits a little when they fall behind, but never stops.
    const from = route[leg], lag = Math.hypot(from.x - cx, from.y - cy, (from.z - cz) * FAR);
    gone += CRUISE * clamp(1 + (6.5 - lag) * .16, .55, 1.8) * STEP;
    for (; leg < route.length - 1; leg++) {
      const p = route[leg], q = route[leg + 1], d = Math.hypot(q.x - p.x, q.y - p.y, (q.z - p.z) * FAR);
      if (gone < d) break; gone -= d;
    }
    // Aim past that point, along the route, so a bird out in front carries on instead of turning back.
    const on = route[Math.max(0, leg - 1)], up = route[Math.min(route.length - 1, leg + 1)], run = 7 / (Math.hypot(up.x - on.x, up.y - on.y, (up.z - on.z) * FAR) || 1);
    const to = { x: route[leg].x + (up.x - on.x) * run, y: route[leg].y + (up.y - on.y) * run, z: route[leg].z + (up.z - on.z) * run };
    for (const b of flock) {
      let ax = 0, ay = 0, az = 0, mx = 0, my = 0, mz = 0, hx = 0, hy = 0, hz = 0, near = 0;
      for (const o of flock) if (o !== b) {
        const dx = o.x - b.x, dy = o.y - b.y, dz = (o.z - b.z) * FAR, d = Math.hypot(dx, dy, dz) || .01;
        if (d < 2.1) { const k = (2.1 - d) / d * 2.6; ax -= dx * k; ay -= dy * k * 1.3; az -= dz * k; }
        if (d < 8) { near++; mx += dx; my += dy; mz += dz; hx += o.vx - b.vx; hy += o.vy - b.vy; hz += o.vz - b.vz; }
      }
      if (near) { ax += mx / near * .2 + hx / near * .75; ay += my / near * .2 + hy / near * .75; az += mz / near * .2 + hz / near * .75; }
      const gx = to.x - b.x, gy = to.y - b.y, gz = (to.z - b.z) * FAR, gd = Math.hypot(gx, gy, gz) || 1, pull = 2.3 * b.keen;
      ax += gx / gd * pull; ay += gy / gd * pull; az += gz / gd * pull;
      ax += Math.sin(now * .9 + b.w) * .35; ay += Math.sin(now * 1.3 + b.w * 2) * .5; az += Math.sin(now * .7 + b.w * 3) * .5;   // air is never quite still
      if (b.z < .95) az += (.95 - b.z) * 30;
      const a = Math.hypot(ax, ay, az), most = 4.6; if (a > most) { ax *= most / a; ay *= most / a; az *= most / a; }
      const before = Math.atan2(b.vz, b.vx);
      b.vx += ax * STEP; b.vy += ay * STEP; b.vz += az * STEP; b.vy = clamp(b.vy * (1 - .8 * STEP), -1.1, 1);
      const v = Math.hypot(b.vx, b.vy, b.vz), want = clamp(v, CRUISE * .8, CRUISE * 1.3 * Math.min(1.05, b.keen + .15)), f = 1 + (want / v - 1) * .1;
      b.vx *= f; b.vy *= f; b.vz *= f;
      b.x += b.vx * STEP; b.y += b.vy * STEP; b.z += b.vz * STEP / FAR;
      // Lean into the turn.
      let turn = Math.atan2(b.vz, b.vx) - before; if (turn > Math.PI) turn -= 6.283; if (turn < -Math.PI) turn += 6.283;
      b.roll += (clamp(turn / STEP * .75, -.75, .75) - b.roll) * STEP * 3;
      // Climbing takes steady wingbeats. Level or sinking, they beat in bursts and coast in between.
      const coast = b.vy < .25 && Math.sin(now * .85 + b.burst) > .35;
      b.work += ((coast ? .04 : clamp(.8 + b.vy * .35, .6, 1.15)) - b.work) * STEP * 4;
      b.wing += b.beat * (.55 + .45 * Math.min(1, b.work)) * 6.283 * STEP;
    }
    if (flock.every(b => Math.abs(b.x * span / b.z) > W / 2 + span * 2) && leg > route.length * .6) rest = rand(5, 9);
  }

  // Two wings bent at the wrist, seen from behind. lift runs from -1 (down) to 1 (up).
  function bird(x, y, size, lift, roll, across) {
    const s = size / 2, wrist = -lift * s * .42, tip = -lift * s * .5 + Math.abs(lift) * s * .12;
    g.save(); g.translate(x, y); g.rotate(roll); g.scale(across, 1); g.beginPath();
    for (const k of [-1, 1]) {
      g.moveTo(0, s * .1);
      g.quadraticCurveTo(k * s * .3, wrist - s * .14, k * s, tip);
      g.quadraticCurveTo(k * s * .4, wrist + s * .12, 0, s * .22);
    }
    g.ellipse(0, s * .13, s * .1, s * .2, 0, 0, 7);
    g.fill(); g.restore();
  }
  function draw(t) {
    if (t < 0) return;
    if (!flock.length) plan();
    for (let n = 0; now < t && n < 6000; n++) step();
    g.clearRect(0, 0, W, H);
    if (rest > 0) return;
    for (const b of [...flock].sort((a, c) => c.z - a.z)) {
      const k = 1 / b.z, side = Math.abs(b.vx) / Math.hypot(b.vx, b.vz);
      g.fillStyle = `rgb(22 38 40 / ${clamp(1.06 - b.z * .2, .55, .92).toFixed(2)})`;                                                        // farther birds sink into the haze
      bird(W / 2 + b.x * span * k, ground - b.y * span * k, span * b.size * k, Math.sin(b.wing) * b.work + .26 * (1 - Math.min(1, b.work)), b.roll - clamp(b.vy * .07, -.2, .2) * Math.sign(b.vx), 1 - .22 * side);
    }
  }
  resize();
  return { draw, resize, get flock() { return flock; }, where: b => [W / 2 + b.x * span / b.z, ground - b.y * span / b.z] };
}
