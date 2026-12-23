// The tag section: scroll, and the tag clips into the disc, then the disc comes apart so you can see how it sits.
// It plays once and never backwards. After the end it stays there, swaying a little, however you scroll. Same shapes as the film, in real metres.
import * as THREE from 'three';
import { DISC, POD, PLATE } from './profile.js';
import { discProfile, makeDisc, skyLight } from './disc3d.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); }, rad = d => d * Math.PI / 180;
const WIDE = .2106, FOV = 20, TAG = { across: .025, tall: .0072 };            // the tag's planned size; the shared model is 36 x 11 mm

function logo() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.scale(12.8, 12.8); x.fillStyle = '#22382a'; x.beginPath(); x.roundRect(3, 2.5, 7, 35, 1.4); x.fill(); x.fill(new Path2D('M14 2.5H19.5A17.5 17.5 0 0 1 19.5 37.5H14Z'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function mountTag(section, photo) {
  const stage = section.querySelector('.pin'), canvas = stage.querySelector('canvas'), lines = stage.querySelector('.lines'), facts = [...stage.querySelectorAll('.facts li')], title = stage.querySelector('h2');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .05, 20), pose = new THREE.Group(); scene.add(pose);
  scene.environment = skyLight(renderer, photo, 700 / 941); scene.environmentIntensity = .5;

  /* The disc in two halves. The back one stays, with its cut face showing. */
  const blue = new THREE.MeshPhysicalMaterial({ color: '#1b7fd0', roughness: .5, clearcoat: .22, clearcoatRoughness: .3, side: THREE.DoubleSide });
  const face = new THREE.MeshBasicMaterial({ color: '#7cc0f2', side: THREE.DoubleSide, toneMapped: false });
  const edge = discProfile(), outline = new THREE.Shape([...edge.map(p => p.clone()), ...edge.slice(1, -1).reverse().map(p => new THREE.Vector2(-p.x, p.y))]);
  const half = from => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.LatheGeometry(edge, 120, from, Math.PI), blue), cut = new THREE.Mesh(new THREE.ShapeGeometry(outline), face); m.castShadow = m.receiveShadow = true; g.add(m, cut); g.userData.cut = cut; return g; };
  const back = half(Math.PI / 2), front = half(-Math.PI / 2), disc = new THREE.Group(); disc.add(back, front); disc.position.y = -.0085; pose.add(disc);

  /* The tag: its mount stays on the disc, the rest clips in. */
  const { pod } = makeDisc({ segments: 8 }).userData, [shell, mount, key] = pod.children, tag = new THREE.Group(), seat = new THREE.Group();
  shell.material.color.set('#9db386'); shell.castShadow = shell.receiveShadow = mount.castShadow = true;
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(.0135, .0135), new THREE.MeshStandardMaterial({ map: logo(), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }));
  stamp.rotation.set(-Math.PI / 2, 0, 0); stamp.position.y = .01106;
  tag.add(shell, key, stamp); seat.add(mount, tag); seat.rotation.x = Math.PI; seat.position.y = PLATE; seat.scale.set(TAG.across / .036, TAG.tall / .011, TAG.across / .036); disc.add(seat);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.0184, .0196, 90), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.y = .0006; seat.add(ring);

  const lamp = (color, power, x, y, z, shadow) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z).setLength(.7); scene.add(l, l.target); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -.15, right: .15, top: .15, bottom: -.15, near: .2, far: 1.3 }); l.shadow.bias = -.0004; l.shadow.normalBias = .0006; l.shadow.radius = 6; } return l; };
  const sun = lamp('#fff3e4', 2.7, -2.2, 2.6, 4, true); lamp('#ffb27a', 1.1, 4, -1, 2); lamp('#eaf1ff', 1.7, -1.5, -4, 3);

  let W = 1, H = 1, p = 0, raf = 0, prev = 0, clock = 0, seen = false, best = 0, done = false, idle = 0, touching = false, wheeled = -1e4;
  const v = new THREE.Vector3(), on = (x, y, z = 0) => { v.set(x, y, z); disc.localToWorld(v).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  function resize() { W = stage.clientWidth; H = stage.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(4.2e6 / (W * H)))); renderer.setSize(W, H, false); camera.aspect = W / H; lines.setAttribute('viewBox', `0 0 ${W} ${H}`); }

  function render(at) {
    const tall = W < H * .95, clip = part(at, .04, .3), turn = part(at, .37, .63), split = part(at, .58, .82), told = [.78, .83, .88].map(a => part(at, a, a + .08));
    const top = title.offsetTop + title.offsetHeight, list = facts[0].parentElement, foot = list.offsetTop, room = foot - top;
    // How wide the disc is drawn, and where its middle sits, first from below and then edge-on.
    const first = tall ? Math.min(W * 1.36, (H - top) * 1.2) : Math.min(W * .84, (H - top) * 1.55);
    const wide = mix(first, tall ? W * 2.7 : Math.min(W * .93, room * 4.6), turn);
    const cy = mix(tall ? top + (H - top) * .48 : top + H * .025 + first * .36, top + room * .45, turn) + Math.sin(turn * Math.PI) * H * .06;
    camera.position.z = WIDE / wide * H / (2 * Math.tan(rad(FOV / 2))); camera.setViewOffset(W, H, 0, H / 2 - cy, W, H); camera.updateProjectionMatrix();
    const life = calm.matches ? 0 : part(at, .9, 1), wave = (speed, lag = 0) => Math.sin(clock * speed + lag) * life;           // the finished picture sways, and the light moves over it
    pose.rotation.set(rad(mix(-40, -12, turn) + wave(.75) * .9), rad(wave(.45, 1) * 2.6), rad(mix(-7, 0, turn) + wave(.6, 2) * .5)); pose.position.y = wave(.9) * .0006;
    sun.position.set(-2.2 + wave(.6, .5) * 2.4, 2.6, 4).setLength(.7);

    const off = 1 - clip, bob = Math.sin(clock * 1.7) * off;
    tag.position.set(off * .016, off * .076 + bob * .0018, off * -.016); tag.rotation.set(off * rad(-30 + bob * 3), 0, off * rad(-13));
    const ping = clamp((at - .29) / .13); ring.visible = ping > 0 && ping < 1; ring.scale.setScalar(1 + ping * 2.6); ring.material.opacity = (1 - ping) * .9;
    front.visible = split < .999; front.position.set(0, -split * .2, split * .08); front.rotation.set(split * .5, 0, split * -.22);
    back.userData.cut.visible = front.userData.cut.visible = split > 0;
    renderer.render(scene, camera);

    /* The sizes, measured off the picture and led down to the numbers. */
    pose.updateMatrixWorld(true);
    const r = TAG.across / 2, under = PLATE - TAG.tall, [xl, yb] = on(-r, under, r), [xr] = on(r, under, r), [, yt] = on(r, PLATE, r), [, low] = on(0, under, -r * .78), gap = tall ? 14 : 24, mid = facts.map(f => list.offsetLeft + f.offsetLeft + f.offsetWidth / 2), floor = foot - 12, y = low + gap * .8;
    const run = (d, t) => `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - t).toFixed(3)}" opacity="${t > 0 ? 1 : 0}"/>`;
    lines.innerHTML = run(`M${xl} ${y - 7}V${y + 7}M${xl} ${y}H${xr}M${xr} ${y - 7}V${y + 7}M${(xl + xr) / 2} ${y}V${floor}`, told[0])
      + run(`M${xr + gap - 7} ${yt}H${xr + gap + 7}M${xr + gap} ${yt}V${yb}M${xr + gap - 7} ${yb}H${xr + gap + 7}M${xr + gap} ${(yt + yb) / 2}H${mid[2]}V${floor}`, told[1])
      + run(`M${xl + (xr - xl) * .12} ${(yt + yb) / 2}H${mid[0]}V${floor}`, told[2]) + `<circle cx="${xl + (xr - xl) * .12}" cy="${(yt + yb) / 2}" r="5" fill="currentColor" stroke="none" opacity="${told[2] > 0 ? 1 : 0}"/>`;
    [told[2], told[0], told[1]].forEach((t, i) => { facts[i].style.opacity = t; facts[i].style.transform = `translateY(${(1 - t) * 18}px)`; });
  }

  // It only ever goes forward: scrolling back up leaves it where it got to. Near the end it finishes by itself.
  const goal = (dt = 0) => {
    if (calm.matches || done) return 1;
    const box = section.getBoundingClientRect(); best = Math.max(best, clamp(-box.top / Math.max(1, box.height - H)));
    if (best > .7) best += dt * .34;
    if (best > .985) { done = true; settle(); }
    return done ? 1 : best;
  };
  // Once it has finished there is nothing left to scroll through, so take that room away without moving what's on screen.
  function fold() {
    if (!done || touching || section.classList.contains('done')) return;
    const root = document.documentElement, before = stage.getBoundingClientRect().top; root.style.overflowAnchor = 'none';
    section.classList.add('done'); scrollBy({ top: stage.getBoundingClientRect().top - before, behavior: 'instant' });
    requestAnimationFrame(() => { root.style.overflowAnchor = ''; });
  }
  const settle = () => { clearTimeout(idle); if (!section.classList.contains('done')) idle = setTimeout(fold, 160); };
  // On a wheel or trackpad it can go as soon as the disc is out of sight, so scrolling straight back up doesn't get stuck on it.
  const slip = () => { if (done && performance.now() - wheeled < 120 && stage.getBoundingClientRect().bottom < 0) fold(); };
  function frame(ms) {
    const dt = Math.min(.1, (ms - prev) / 1000), to = goal(dt); prev = ms; clock += dt;
    p = Math.abs(to - p) < .0004 ? to : mix(p, to, 1 - Math.exp(-dt * 9)); render(p);
    raf = seen && !calm.matches && (p !== to || p < .3 || p > .7) ? requestAnimationFrame(frame) : 0;          // it floats before it is clipped in, and sways at the end
  }
  const wake = () => { if (!raf && seen) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
  // The margin keeps it from drawing while it only waits under the film.
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else if (goal() === 1) p = 1; }, { rootMargin: '-2% 0px' }).observe(section);
  addEventListener('scroll', () => { goal(); wake(); slip(); settle(); }, { passive: true });
  addEventListener('wheel', () => { wheeled = performance.now(); }, { passive: true });
  addEventListener('touchstart', () => { touching = true; }, { passive: true });
  for (const end of ['touchend', 'touchcancel']) addEventListener(end, e => { touching = e.touches.length > 0; settle(); }, { passive: true });
  new ResizeObserver(() => { resize(); p = goal(); render(p); }).observe(stage);
  section.classList.add('live'); resize(); p = goal(); render(p);
  return { at(x) { seen = false; cancelAnimationFrame(raf); raf = 0; render(x); } };
}
