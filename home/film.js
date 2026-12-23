// How it works: one throw, start to finish. The camera chases the disc, circles it when time stops, shows each
// reading on it, takes the tag apart, follows the numbers to the phone, then rides the disc into the basket.
// render(t) draws any moment on its own, so the film can be scrubbed.
import * as THREE from 'three';
import { makeDisc, skyLight } from './disc3d.js';
import { makePhone, PHONE } from './phone.js';
import { makeBasket } from './basket.js';
import { makeFinish } from './finish.js';

const THROW = { hyzer: 14, rpm: 940, mph: 52 };
const PHOTO = { w: 1672, h: 941, cx: 836, horizon: 700, focal: 1300, eye: 1.7 };
const R = .1053, V = 23.25, FROZEN = .62, SLOPE = .03, LIGHT = '#ffd9a3';    // m, m/s, s after release
const BEAT = 1.3, HOLD = .8;                                               // how long each disc gets when the tag changes discs, and how much running time that adds
export const CHAPTERS = [['throw', 0], ['angle', 6.85], ['spin', 10.75], ['speed', 15.95], ['tag', 20.85], ['phone', 35.61 + HOLD]];
export const LENGTH = 50.2 + HOLD;
export const SETTLED = { throw: 1.25, angle: 9.65, spin: 14.85, speed: 19.85, tag: 25.2, phone: 50.1 + HOLD };   // a good still of each

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ramp = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const out = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
const spring = (t, a, k = 6, w = 9) => t < a ? 0 : 1 - Math.exp(-(t - a) * k) * Math.cos((t - a) * w);
const rad = d => d * Math.PI / 180;

/* The camera, measured from the disc: time, around, up, roll (degrees), then distance (m) and place on screen, for wide and for tall screens. */
const KEYS = [
  [.9, 16, 5, 0, [1.3, .1, 0], [1.7, 0, .2]],
  [2, -46, 2, -9, [.95, .14, 0], [1.4, 0, .2]],                              // alongside
  [3, -122, -8, 9, [.74, .22, .02], [1.15, 0, .2]],                          // out in front, looking back as time stops
  [4.2, -252, 13, 6, [.64, .3, .04], [1.05, 0, .2]],                         // all the way round it
  [5.7, -351, 4, 0, [.82, .36, .06], [1.56, 0, .18]],                        // angle: straight from behind
  [7.2, -359, 3, 0, [.86, .36, .06], [1.64, 0, .18]],
  [8.8, -366, 4, 0, [.78, .36, .06], [1.52, 0, .18]],
  [10.4, -462, 52, -7, [.82, .36, .06], [1.24, 0, .2]],                      // spin: up and over
  [12.3, -566, 40, 6, [.64, .37, .08], [1.02, 0, .21]],
  [14, -640, 19, 4, [.56, .34, .1], [.94, 0, .22]],                          // down to the rim
  [15.4, -778, 7, -7, [.92, .12, .08], [1.4, -.1, .2]],                      // speed: swing out ahead of it
  [16.6, -826, 10, 0, [1.12, -.06, .12], [1.75, -.34, .22]],
  [18.8, -839, 15, 0, [1.3, -.02, .12], [1.98, -.34, .22]],
  [20.4, -1030, -36, 11, [.5, .32, .06], [.76, 0, .22]],                     // tag: dive underneath
  [21.7, -1112, -31, 0, [.27, .34, .1], [.37, -.14, .24]],
  [23.6, -1128, -31, 0, [.235, .34, .1], [.345, -.2, .24]],
  [25.2, -1150, -31, -3, [.215, .34, .1], [.31, -.14, .24]],
  [26.2, -1140, -43, 3, [.38, .36, .06], [.58, 0, .22]],
  [28.2, -1096, -27, 0, [1.04, -.06, .5], [1.5, -.34, .62]],                  // phone
  [30.8, -1089, -21, 0, [1, -.12, .46], [1.44, -.36, .62]],
  [33.4, -1084, -15, 0, [.94, -.12, .44], [1.4, -.36, .6]],
  [34.7, -1077, 7, -6, [.95, .1, .06], [1.4, 0, .16]],                       // and off down the fairway
  [35.8, -1071, 7, 4, [1.25, .12, .04], [1.7, -.1, .22]],
  [36.5, -1064, 3, 0, [2.5, .13, 0], [3.9, -.26, .3]],
  [42, -1040, 3, 0, [2.36, .13, 0], [4.3, -.34, .3]]
];
// A smooth curve through the keys that never swings past one.
const track = (pick, V_ = KEYS.map(pick), T = KEYS.map(k => k[0])) => {
  const n = T.length, d = V_.slice(1).map((v, i) => (v - V_[i]) / (T[i + 1] - T[i])), m = V_.map((_, i) => !i || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 3 * (T[i + 1] - T[i - 1]) / ((2 * T[i + 1] - T[i] - T[i - 1]) / d[i - 1] + (T[i + 1] + T[i] - 2 * T[i - 1]) / d[i]));
  return t => { if (t <= T[0]) return V_[0]; if (t >= T[n - 1]) return V_[n - 1]; let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * V_[i] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * V_[i + 1] + (x3 - x2) * h * m[i + 1]; };
};
const AZ = track(k => k[1]), EL = track(k => k[2]), ROLL = track(k => k[3]), FRAME = [4, 5].map(j => [0, 1, 2].map(i => track(k => k[j][i])));

const PULL = [21.7, 22, 22.25], SHUT = [25.1, 25.65];                      // cover, board and battery come out one by one, then click together
// Each reading is sent on its own: when it leaves the tag, and how long it takes to reach its row on the phone.
const SEND = [[28.7, .75], [30.15, 1], [31.85, .38]], LAND = SEND.map(([a, b]) => a + b);
const GO = 33.7, HIT = 36.3, BASKET = new THREE.Vector3(0, 0, -57.5);       // time starts again, and it goes in

/* Clocks that speed up and slow down, added up once so any moment can be looked up. */
const DT = 1 / 120, STEPS = Math.ceil(54 / DT), lookup = rate => { const a = new Float64Array(STEPS + 1); for (let i = 0; i < STEPS; i++) a[i + 1] = a[i] + rate((i + .5) * DT) * DT; return t => { const x = clamp(t / DT, 0, STEPS - 1), i = Math.floor(x); return a[i] + (a[i + 1] - a[i]) * (x - i); }; };
const START = .3, FROM_S = .047;                                          // it enters beside the lens
const lazy = t => t < START ? 0 : .034 * (1 - ramp(t, 1.1, 1.5)), quick = t => ramp(t, .85, 1.5) * (1 - ramp(t, 1.9, 3.15));
const slowPart = lookup(lazy), quickPart = lookup(quick), K = (FROZEN - FROM_S - slowPart(41)) / quickPart(41);
// For speed, time runs back a fifth of a second and plays again.
const BACK = .22, again = t => 1 - (1 - clamp((t - 15.4) / 2)) ** 3, rewound = t => BACK * ramp(t, 14.3, 15.35) * (1 - again(t));
const flown = t => FROM_S + slowPart(t) + K * quickPart(t) - rewound(t);
const shown = lookup(t => 60 * ramp(t, 9.8, 10.5) * (1 - ramp(t, 11.7, 12.5)) + 2.7 * ramp(t, 11.8, 12.5) * (1 - ramp(t, 13.9, 14.3)) + 80 * ramp(t, GO, GO + .5) * (1 - ramp(t, HIT, HIT + .35)));
const turned = t => 98.4 * flown(t) + shown(t);

/* Three clocks. The page counts in running time (clock). The film waits while the tag is clipped on, which gives T.
   Then it nearly holds still twice more, to look at the tag and to move it between discs, which gives t, the time everything else is written in. */
const LEAD = 1.65, started = lookup(c => ramp(c, 1.35, 1.95));
const warp = lookup(T => (1 - .9304 * ramp(T, 20.5, 21.3) * (1 - ramp(T, 24.8, 25.6))) * (1 - (2.76 + HOLD) / (3 + HOLD) * ramp(T, 29.76, 30.16) * (1 - ramp(T, 32.66 + HOLD, 33.26 + HOLD))));   // t gains the same however long the hold is
const SWAP = 29.65;                                                       // T when the tag clicks shut and the discs start to change
const CLICKS = [.95, SWAP + LEAD, ...[0, 1, 2].map(k => SWAP + LEAD + 1.2 + k * BEAT)], WEIGHED = 22.12 + LEAD;
const twirl = lookup(T => ramp(T, 22.4, 23.3) * (1 - ramp(T, 24.9, 26))), TWIRL = Math.PI * 2 * 5 / twirl(49);     // whole turns, so the tag ends up facing the same way
const turnOf = T => turned(warp(T)) + TWIRL * twirl(T), rateOf = T => Math.abs(turnOf(T + .008) - turnOf(T - .008)) / .016;

const LINEAR = '\n#include <colorspace_fragment>\n';

export function mountFilm({ root, canvas, photo, soft, blur, onFrame }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .05, 200), cam0 = cam.clone(), finish = makeFinish(renderer, cam);
  scene.environment = skyLight(renderer, photo, PHOTO.horizon / PHOTO.h);

  /* The photo is laid out in space from where it was taken: the ground lies flat, the trees stand along the sides and the end.
     So the camera can leave the tee and the fairway moves past it, and it smears when the camera is fast. */
  const load = img => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const sky = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { a: { value: load(photo) }, b: { value: load(soft) }, c: { value: load(blur) }, inv: { value: new THREE.Matrix4() }, inv0: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, eye0: { value: new THREE.Vector3() }, smear: { value: 0 }, focus: { value: 0 }, away: { value: 0 }, dim: { value: 0 }, flash: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `uniform sampler2D a, b, c; uniform mat4 inv, inv0; uniform vec3 eye, eye0; uniform float smear, focus, away, dim, flash; varying vec2 q;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      vec3 look(vec3 o, vec3 d){
        float tx = (26. - (d.x < 0. ? -o.x : o.x)) / max(1e-4, abs(d.x)), tz = (d.z < 0. ? 85. + o.z : 60. - o.z) / max(1e-4, abs(d.z)), side = min(tx, tz), fall = d.y < 0. ? o.y / -d.y : 1e6, t = min(side, fall); bool ground = fall < side;
        vec3 p = o + d * t; float w = 9.17 + abs(-p.z - 9.17);
        vec2 e = vec2(p.x, p.y - ${PHOTO.eye.toFixed(2)}) / w * ${PHOTO.focal.toFixed(1)};
        vec2 uv = vec2((${PHOTO.cx.toFixed(1)} + e.x) / ${PHOTO.w.toFixed(1)}, 1. - (${PHOTO.horizon.toFixed(1)} - e.y) / ${PHOTO.h.toFixed(1)}), k = vec2(uv.x, clamp(uv.y, .004, .99));
        if (!ground) k.y = max(k.y, mix(.004, .255, away));                  // the sides are trees all the way down
        float s = max(focus, smoothstep(.9, 1., uv.y));
        vec3 col = s < .5 ? mix(texture2D(a, k).rgb, texture2D(b, k).rgb, s * 2.) : mix(texture2D(b, k).rgb, texture2D(c, k).rgb, s * 2. - 1.);
        // Below the crowns the photo runs out, so the trees go on as leaves and shade down to the grass.
        if (!ground && away > 0.) {
          float side_ = 26. - abs(p.x); vec2 g = vec2(tx < tz ? -p.z - 85. : d.z < 0. ? side_ : -145. - side_, p.y); float sharp = 1. - focus, f = .5 + (n(g * vec2(.42, .2)) - .5) * .62 + (n(g * vec2(1.1, .55) + 9.) - .5) * (.12 + .3 * sharp) + (n(g * vec2(3.2, 2.4)) - .5) * .34 * sharp;
          vec3 leaf = mix(vec3(.016, .038, .018), vec3(.115, .135, .036), smoothstep(.18, .86, f)); leaf = mix(leaf, vec3(.30, .17, .055), .3 * smoothstep(.4, .95, n(g * vec2(.16, .1) + 31.)));
          col = mix(col, leaf * mix(.3, 1., smoothstep(0., 7., p.y)), away * (1. - smoothstep(.27, .37, uv.y)));
        }
        // Close to the camera the photo has no detail left, so the ground there is grass with evening light across it.
        if (ground && away > 0.) {
          vec2 g = p.xz; float f = n(g * vec2(.22, 1.05) + 3.) * .6 + mix(.14, n(g * vec2(.7, 2.6)) * .28, smoothstep(55., 20., t)) + mix(.06, n(g * vec2(2., 5.)) * .12, smoothstep(30., 10., t)), sun = smoothstep(.22, .86, f);   // long evening shadows across the fairway
          vec3 grass = mix(vec3(.040, .092, .020), vec3(.30, .31, .052), sun) * (.80 + .22 * n(g * vec2(9., 5.)) + .3 * n(g * vec2(34., 14.)) * (1. - focus * .6) * smoothstep(9., 2., t));
          float pad = smoothstep(.40, .29, abs(.5 - abs(mod(uv.x, 2.) - 1.))) * smoothstep(.26, .18, uv.y); col = mix(col, grass, away * max(smoothstep(32., 9., t), pad * away));
        }
        col = mix(vec3(.028, .058, .016), col, 1. - away * focus * .85 * (1. - smoothstep(0., .3, abs(fall - side) / side)));   // soft shade where the grass meets the trees
        // Above the photo: deeper blue, with thin cloud still catching the sun.
        float high = smoothstep(.95, 1.9, uv.y); col = mix(col, vec3(.10, .20, .56), high * .75);
        if (high > 0. && away > 0.) {
          vec2 g = d.xz / max(.22, d.y + .1) * vec2(1.1, 2.6) + vec2(d.y * .8, 0.); float f = n(g) * .5 + n(g * 2.3 + 7.) * .3 + n(g * 5.1) * .2;
          col = mix(col, vec3(1., .60, .42), smoothstep(.46, .84, f) * high * away * .62);
        }
        return col;
      }
      vec3 ray(mat4 m){ vec4 e = m * vec4(q, 1., 1.); return normalize(e.xyz); }
      void main(){
        vec3 d1 = ray(inv), col = vec3(0.);
        if (smear > .5) { vec3 d0 = ray(inv0); float j = h(gl_FragCoord.xy); for (int i = 0; i < 8; i++) { float k = (float(i) + j) / 8.; col += look(mix(eye, eye0, k), normalize(mix(d1, d0, k))); } col /= 8.; }
        else col = look(eye, d1);
        // Stopping time takes some light and colour out of the world, and leaves the disc bright.
        col = mix(col, vec3(dot(col, vec3(.3, .6, .1))), dim * .06);
        col *= 1. - dim * (.17 + .38 * smoothstep(.3, 1.5, length(q)));
        col += flash * vec3(1., .86, .66);
        gl_FragColor = vec4(col, 1.);${LINEAR}
      }`
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sky); back.frustumCulled = false; back.renderOrder = -10; scene.add(back);

  /* The disc, tilted into its hyzer. Everything drawn on it lives in the same frame. */
  const disc = makeDisc({ color: '#1673c2', shade: true }), pose = new THREE.Group(); disc.userData.mark.visible = false;
  disc.rotation.z = rad(THROW.hyzer); Object.assign(disc.userData.shell.material, { roughness: .36, clearcoat: .55, clearcoatRoughness: .2, envMapIntensity: .72 }); pose.add(disc); scene.add(pose);
  // The lights travel with it, so its shadows stay sharp.
  const lamp = (color, x, y, z, shadow) => {
    const l = new THREE.DirectionalLight(color, 1); l.position.set(x, y, z).setLength(.7); pose.add(l, l.target);
    if (shadow) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -.14, right: .14, top: .14, bottom: -.14, near: .3, far: 1.1 }); l.shadow.bias = -.0032; l.shadow.radius = 5; }
    return l;
  };
  const sun = lamp('#ffb066', 6, 3.2, -4), fill = lamp('#fff1e0', -3, 5, 4), under = lamp('#eef2ff', -2.6, -3.4, 2.2, true); sun.intensity = 2.6; fill.intensity = 1.1;

  const print = (draw, size = 1024) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const mark = x => { x.beginPath(); x.roundRect(3, 2.5, 7, 35, 1.4); x.fill(); x.fill(new Path2D('M14 2.5H19.5A17.5 17.5 0 0 1 19.5 37.5H14Z')); };
  const { spin, pod } = disc.userData;
  // The stamp on top. A second one, smeared all the way round, takes over when the disc spins too fast to read.
  const stamps = [x => {
    x.translate(512, 512); x.fillStyle = x.strokeStyle = '#fff'; x.save(); x.scale(11.5, 11.5); x.translate(-20.5, -20); mark(x); x.restore();
    x.lineWidth = 9; for (const a of [0, Math.PI]) { x.beginPath(); x.arc(0, 0, 440, a + .5, a + Math.PI - .5); x.stroke(); }
  }, x => {
    x.translate(512, 512); const g = x.createRadialGradient(0, 0, 0, 0, 0, 240); g.addColorStop(0, 'rgb(255 255 255 / .62)'); g.addColorStop(.45, 'rgb(255 255 255 / .55)'); g.addColorStop(.8, 'rgb(255 255 255 / .34)'); g.addColorStop(1, 'rgb(255 255 255 / 0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 240, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = 'rgb(255 255 255 / .66)'; x.beginPath(); x.arc(0, 0, 440, 0, 7); x.stroke();
  }].map(draw => {
    const at = r => .0168 - .0168 * .089 * (r / .06) ** 2, prof = []; for (let i = 0; i <= 14; i++) { const r = .064 * i / 14; prof.push(new THREE.Vector2(r, at(r) + .00035)); }
    const g = new THREE.LatheGeometry(prof, 96), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / .128 + .5, -p.getZ(i) / .128 + .5);
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: print(draw), transparent: true, roughness: .24, metalness: .45, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [260, 260], side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
    m.renderOrder = 2; spin.add(m); return m;
  });

  /* The tag: its shell, with the logo on the end, over a small board. The inside is simplified. */
  const shell = new THREE.Group(), [case_, mount, key] = pod.children; shell.add(case_, key); pod.add(shell);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(.0165, .0165), new THREE.MeshPhysicalMaterial({ map: print(x => { x.fillStyle = '#1c2c1e'; x.scale(25.6, 25.6); mark(x); }), transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.rotation.set(-Math.PI / 2, 0, -1.45); m.position.y = .01108; m.renderOrder = 2; shell.add(m); }
  const guts = new THREE.Group(), cell = new THREE.Group(), stack = new THREE.Group(); stack.add(shell, guts, cell); pod.add(stack); let sensor;
  {
    const mat = (color, roughness = .5, metalness = 0) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness }), put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); guts.add(o); return o; };
    const steel = mat('#c9ccd0', .28, .95), gold = mat('#d9a94e', .35, .9), black = mat('#15171a', .45), tan = mat('#b9a58c', .5);
    cell.add(put(new THREE.CylinderGeometry(.0118, .0118, .0034, 72), steel, 0, .0022, 0), put(new THREE.CylinderGeometry(.0101, .0101, .0002, 72), mat('#dfe2e4', .38, .9), 0, .00395, 0));   // the battery, under the board
    { const r = put(new THREE.TorusGeometry(.0108, .0002, 8, 72), black, 0, .0039, 0); r.rotation.x = Math.PI / 2; cell.add(r); }
    put(new THREE.CylinderGeometry(.0149, .0149, .001, 96), mat('#0f4a38', .42), 0, .0052, 0);
    const rim = put(new THREE.TorusGeometry(.0141, .00016, 8, 96), gold, 0, .0057, 0); rim.rotation.x = Math.PI / 2;
    put(new THREE.BoxGeometry(.0088, .0014, .0076), steel, -.0042, .0064, -.0012);                      // radio and processor, in a can
    put(new THREE.BoxGeometry(.0066, .0002, .0054), mat('#b3b7bb', .4, .9), -.0042, .00718, -.0012);
    sensor = put(new THREE.BoxGeometry(.0046, .0011, .0046), new THREE.MeshPhysicalMaterial({ color: '#15171a', roughness: .4, emissive: LIGHT, emissiveIntensity: 0 }), .0058, .0063, .0026);
    for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { put(new THREE.BoxGeometry(.0004, .0003, .0008), gold, .0058 + i * .00085, .0058, .0026 + s * .0026); }
    for (const [x, z, r] of [[.0052, -.0052, 0], [.0074, -.0040, 0], [.0032, -.0072, 1], [.0002, .0068, 0], [.0022, .0084, 1], [-.0028, .0082, 0], [-.0062, .0070, 1], [-.0094, .0050, 0], [.0104, -.0014, 1]]) { const o = put(new THREE.BoxGeometry(.0016, .0007, .0009), r ? tan : black, x, .0061, z); o.rotation.y = r * 1.57; }
    // fine gold traces
    const v = []; for (const [x1, z1, x2, z2] of [[.0002, -.001, .0034, .0012], [.0002, .0006, .0034, .0022], [.0002, .0022, .0034, .0034], [-.004, .0028, -.004, .0074], [-.0062, .0028, -.0074, .0062], [.0058, .0054, .0036, .0078], [.0064, .0, .0072, -.0032]]) v.push(x1, .00578, z1, x2, .00578, z2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); guts.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#c99a45' })));
  }
  /* Two more discs for the tag to move to, each with its own mount. */
  const others = ['#e2542f', '#e9b32b'].map(color => {
    const g = new THREE.Group(), a = new THREE.Mesh(disc.userData.shell.geometry, disc.userData.shell.material.clone()), b = mount.clone(); a.material.color.set(color);
    b.rotation.x = Math.PI; b.position.y = pod.position.y; g.add(a, b); g.position.y = -.006; g.visible = false; disc.add(g); return g;
  });
  disc.traverse(o => { if (o.isMesh && o.material.isMeshPhysicalMaterial && !o.material.map) { o.castShadow = o.receiveShadow = true; } });

  const glow = (opacity = 1, extra = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(LIGHT).multiplyScalar(1.7), transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, ...extra });
  /* Angle: a dial behind the disc. The hand starts at level and stops on the disc's own tilt. */
  const DIAL = R * 2.05, dial = new THREE.Mesh(new THREE.PlaneGeometry(DIAL * 2, DIAL * 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { on: { value: 0 }, hand: { value: 0 }, tint: { value: new THREE.Color(LIGHT).multiplyScalar(1.35) } },
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float on, hand; uniform vec3 tint; varying vec2 p;
      float line(float d, float w){ float f = fwidth(d); return 1. - smoothstep(w - f * .5, w + f, abs(d)); }
      void main(){
        float r = length(p) / ${R.toFixed(4)}; vec2 s = p.x < 0. ? -p : p; float t = degrees(atan(s.y, s.x)), arc = r * ${R.toFixed(4)};
        float near = 1. - smoothstep(20., 34., abs(t - 5.)), reach = mix(1.1, 1.94, on);
        float five = abs(mod(t + 2.5, 5.) - 2.5), one = abs(mod(t + .5, 1.) - .5);
        float ticks = max(line(radians(five) * arc, .00055) * step(1.72, r) * step(r, 1.86), line(radians(one) * arc, .0003) * step(1.79, r) * step(r, 1.86) * .55);
        float ring = line((r - 1.865) * ${R.toFixed(4)}, .0004) * .8;
        float level = line(radians(t) * arc, .0005) * step(1.08, r) * step(r, 1.72) * step(.42, fract(r * 13.));
        float needle = line(radians(t - hand) * arc, .0011) * step(1.03, r) * step(r, 1.86);
        float fan = step(0., t) * step(t, hand) * step(1.08, r) * step(r, 1.7) * mix(.08, .36, smoothstep(1.08, 1.7, r));
        float a = max(max((ticks + ring) * near, level * .9), max(needle, fan)) * step(r, reach) * step(abs(t), 60.) * on; if (a < .004) discard;
        gl_FragColor = vec4(tint, a);${LINEAR}
      }` })); dial.position.z = -R * .4; pose.add(dial);
  /* Spin: a light that follows one point on the rim. */
  const comet = new THREE.Mesh(new THREE.RingGeometry(R * 1.08, R * 1.28, 200, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { head: { value: 0 }, len: { value: 0 }, on: { value: 0 }, fast: { value: 0 }, tint: { value: new THREE.Color(LIGHT).multiplyScalar(2) } },
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float head, len, on, fast; uniform vec3 tint; varying vec2 p;
      void main(){ float back = mod(atan(p.y, p.x) - head, 6.28318), age = back / max(.001, len), r = (length(p) / ${R.toFixed(4)} - 1.18) / .062, w = 1. - age, f = fwidth(r);
        float tail = (1. - smoothstep(w - f, w + f, abs(r))) * step(age, 1.) * (.2 + .8 * w * w);
        float all = 0.; for (int i = -1; i < 2; i++) all += (1. - smoothstep(.1, .1 + f, abs(r - float(i) * .7))) * (i == 0 ? .8 : .4);
        float a = mix(tail, all, fast) * on; if (a < .004) discard; gl_FragColor = vec4(tint, a);${LINEAR}
      }` }));
  comet.rotation.x = -Math.PI / 2; disc.add(comet);
  /* Balance: the line the disc spins around, straight through the tag. */
  const axis = new THREE.Mesh(new THREE.CylinderGeometry(.0009, .0009, 1, 12), glow(0)); disc.add(axis);
  /* Speed: a copy of the disc left behind every hundredth of a second, with marks under them. */
  const ghosts = [1, 2, 3, 4, 5, 6, 7].map(k => {
    const g = disc.clone(true); g.remove(...g.children.filter(c => c !== g.children[0])); g.traverse(o => { o.castShadow = o.receiveShadow = false; });
    const body = g.children[0], mats = []; body.children.slice().forEach(c => { if (c.isGroup) body.remove(c); }); body.remove(body.children[body.children.length - 1]);   // no tag, no smeared stamp
    g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); o.renderOrder = -k; } });
    pose.add(g); return { g, body, mats, k };
  });
  const rule = new THREE.Group(), bar = new THREE.Mesh(new THREE.BoxGeometry(.0018, .0018, 1), glow(1)); rule.add(bar);
  const ticks = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(.0018, .02, .0018), glow(1)); rule.add(m); return m; }); pose.add(rule);
  /* Rings of light go out across the underside each time the tag speaks. */
  const pulses = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(.95, 1, 96), glow(0)); m.rotation.x = Math.PI / 2; m.position.y = .0142 - .006 - .0012; disc.add(m); return m; });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.0184, .0005, 10, 96), glow(0)); halo.rotation.x = Math.PI / 2; halo.position.y = .0142 - .006 - .0016; disc.add(halo);

  /* Dust in the evening light. It stays where it is in the world, so it rushes past in flight and hangs still when time stops; a fast spin drags it round. */
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, many = (n, k, f) => new THREE.BufferAttribute(Float32Array.from({ length: n * k }, f), k);
  const POINT = `varying float v; uniform vec3 tint; uniform float on; void main(){ float r = length(gl_PointCoord - .5) * 2., k = v * on * (1. - smoothstep(.6, 1., r)); if (k < .004) discard; gl_FragColor = vec4(tint, k);${LINEAR}}`;
  const points = (n, attrs, uniforms, vertexShader, tint) => { const g = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(attrs)) g.setAttribute(k, a); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { px: { value: 1 }, on: { value: 0 }, tint: { value: tint }, ...uniforms }, vertexShader, fragmentShader: POINT })); m.frustumCulled = false; m.renderOrder = 4; return m; };
  const dust = points(900, { position: many(900, 3, rnd), a: many(900, 1, rnd) }, { mid: { value: new THREE.Vector3() }, swirl: { value: 0 }, wind: { value: 0 }, focus: { value: 1 } }, `attribute float a; uniform float px, wind, focus, swirl; uniform vec3 mid; varying float v;
    void main(){ vec3 box = vec3(2.8, 1.9, 3.), p = position * box; p += vec3(wind * (.4 + a) * .4, sin(wind * 2. + a * 40.) * .02, 0.); p = mod(p - mid + box * .5, box) - box * .5;
      float r = length(p.xz), k = swirl * exp(-r * r * 9.) * exp(-p.y * p.y * 20.), c = cos(k), s = sin(k); p.xz = mat2(c, s, -s, c) * p.xz;
      vec4 e = viewMatrix * vec4(p + mid, 1.); float d = max(.05, -e.z), soft = abs(1. / d - 1. / focus) * .008, size = (.0011 + .0012 * a) / d; vec3 q = abs(p) / box * 2.;
      gl_Position = projectionMatrix * e; float z = size + soft; gl_PointSize = min(70., z * px); v = (.35 + .65 * a) * min(1., pow(size / z, 1.35) * 1.5) * smoothstep(.06, .2, d) * (1. - smoothstep(.7, 1., max(q.x, max(q.y, q.z)))); }`, new THREE.Color('#ffcf94').multiplyScalar(1.3)); scene.add(dust);
  /* Air going past, only when it moves fast. */
  const rush = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { mid: { value: new THREE.Vector3() }, len: { value: 0 }, on: { value: 0 } },
    vertexShader: `attribute vec3 r; uniform vec3 mid; uniform float len; varying float v; void main(){ vec3 box = vec3(2.4, 1.7, 5.), c = mod(r * box - mid + box * .5, box) - box * .5; float out_ = length(c.xy);
      vec3 p = c + position * vec3(.0016, .0016, len); vec4 e = viewMatrix * vec4(p + mid, 1.); v = smoothstep(.14, .3, out_) * (.4 + .6 * r.x) * (.5 - position.z) * smoothstep(.45, 1.1, -e.z) * (1. - smoothstep(1.6, 2.5, abs(c.z))); gl_Position = projectionMatrix * e; }`,
    fragmentShader: `uniform float on; varying float v; void main(){ gl_FragColor = vec4(1., .87, .7, v * on);${LINEAR}}` }), 130);
  rush.geometry.setAttribute('r', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 390 }, rnd), 3)); rush.frustumCulled = false; rush.renderOrder = 3; scene.add(rush);
  /* Sparks: off the rim while it spins, and out from the tag when it clicks shut. */
  const spark = points(260, { position: many(260, 3, rnd), a: many(260, 1, rnd) }, { now: { value: 0 }, since: { value: 9 } }, `attribute float a; uniform float px, now, since; varying float v;
    void main(){ bool rim = a < .72; float life = rim ? .75 : .5 + .5 * position.x, x = (rim ? now - 10.1 - position.x * 2.1 : since) / life, k = position.y * 6.2832, go = 1. - pow(1. - clamp(x, 0., 1.), 2.);
      vec2 u = vec2(cos(k), sin(k)); vec3 p = rim ? vec3(u.x, 0., u.y) * ${(R * 1.03).toFixed(4)} + (vec3(-u.y, 0., u.x) * (.12 + .2 * position.z) + vec3(u.x, (a - .36) * .5, u.y) * .07) * go : vec3(u.x, 0., u.y) * (.019 + (.03 + .07 * position.z) * go) + vec3(0., -.003 - .03 * position.x * go, 0.);
      vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = max(1.5, .0022 * (1. - .6 * x) * (rim ? 1. : .55) / -e.z * px); v = x > 0. && x < 1. ? (1. - x) * (1. - x) : 0.; }`, new THREE.Color(LIGHT).multiplyScalar(2.6)); disc.add(spark);
  const basket = makeBasket(); basket.group.position.copy(BASKET); scene.add(basket.group);

  /* The phone hangs off the camera. */
  const phone = makePhone(THROW); cam.add(phone.group); scene.add(cam);
  /* Three beams from the tag to the phone. Angle swoops in, spin corkscrews, speed goes straight and fast. */
  const SEG = 200, beams = [0, 1, 2].map(kind => {
    const g = new THREE.BufferGeometry(), k = [], idx = []; for (let i = 0; i <= SEG; i++) { k.push(i / SEG, -1, i / SEG, 1); if (i < SEG) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(k, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: { lo: { value: 0 }, hi: { value: 0 }, now: { value: 0 }, fly: { value: 0 }, tint: { value: new THREE.Color(LIGHT).multiplyScalar(2) } },
      vertexShader: 'attribute vec2 k; varying vec2 u; void main(){ u = k; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float lo, hi, now, fly; uniform vec3 tint; varying vec2 u;
        void main(){ if (u.x < lo || u.x > hi) discard; float e = u.y * u.y, core = exp(-e * 70.), haze = exp(-e * 7.) * (1. - e), back = hi - u.x;
          float flow = ${['.6 + .4 * sin((u.x * 4. - now * 3.) * 6.283)', '.75 + .25 * sin((u.x * 7. - now * 5.) * 6.283)', 'smoothstep(.25, .5, abs(fract(u.x * 5. - now * 7.) - .5) * 2.)'][kind]};
          float a = core * (.35 + .65 * flow) + haze * .17 * flow + haze * exp(-back * 15.) * fly; a *= smoothstep(lo, lo + .05, u.x);
          if (a < .004) discard; gl_FragColor = vec4(tint * (.6 + min(a, 1.)), min(a, 1.));${LINEAR} }` }));
    m.frustumCulled = false; m.renderOrder = 9; scene.add(m); return m;
  });

  const GRAINS = 240, grain = points(GRAINS, { position: many(GRAINS, 3, () => 0), a: many(GRAINS, 1, rnd), r: many(GRAINS, 3, rnd) }, {}, `attribute float a; uniform float px; varying float v; void main(){ vec4 e = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; gl_PointSize = max(1.5, (.0012 + .002 * a * a) / -e.z * px); v = .3 + .7 * a; }`, new THREE.Color(LIGHT).multiplyScalar(2)); grain.material.depthTest = false; grain.renderOrder = 8; scene.add(grain);

  let sharp = 1, W = 1, H = 1, tall = false, lens0 = 30, pitch0 = 0;
  function resize() {
    W = root.clientWidth; H = root.clientHeight; tall = W < H * 1.05;
    const ratio = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    const k = ratio * Math.min(1, Math.sqrt(3.4e6 / (W * H * ratio * ratio))) * sharp; finish.resize(Math.round(W * k), Math.round(H * k));
    // Start on the same crop of the photo as the top of the page.
    const s = Math.max(W / PHOTO.w, H / PHOTO.h), h = H / s, mid = PHOTO.h - h / 2;
    lens0 = 2 * Math.atan(h / 2 / PHOTO.focal); pitch0 = Math.atan((PHOTO.horizon - mid) / PHOTO.focal);
  }

  const v3 = () => new THREE.Vector3(), at = v3(), still = v3(), P0 = v3(), v = v3(), side = v3(), next = v3(), eye = v3(), aim = v3(), q = new THREE.Quaternion(), look = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), euler = new THREE.Euler();
  const homeEye = new THREE.Vector3(0, PHOTO.eye, 0), homeQ = new THREE.Quaternion(), seatAim = v3();
  const project = p => { v.copy(p).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
  const path = (s, o) => o.set((tall ? .19 : .46) - (tall ? .4 : 1.2) * s, (tall ? 1.655 : 1.585) + V * SLOPE * s, .9 - V * s);
  const FROM = v3(), WAY = [0, 1, 2].map(() => [v3(), v3(), v3()]), RIGHT = v3(), DOWN = v3(), NEAR = v3(), ENTRY = new THREE.Vector3(-.03, 1.04, BASKET.z + .15);
  const curve = (k, u, o) => { const [a, b, c] = WAY[k], w = 1 - u; return o.set(0, 0, 0).addScaledVector(FROM, w * w * w).addScaledVector(a, 3 * w * w * u).addScaledVector(b, 3 * w * u * u).addScaledVector(c, u * u * u); };
  const twist = (u, t, o, turnBy = 0, wide = 1) => { const f = u * 47 - t * 13 + turnBy, r = .021 * wide * Math.sin(Math.PI * clamp(u)) ** .7 * cam.position.distanceTo(o); return o.addScaledVector(DOWN, Math.cos(f) * r).addScaledVector(NEAR, Math.sin(f) * r).addScaledVector(RIGHT, Math.sin(f) * r * .35); };

  const gone = t => clamp((t - GO) / (HIT - GO)) ** 1.75, along = (u, o) => { path(FROZEN, o); const w = 4 * u * (1 - u); return o.set(mix(o.x, ENTRY.x, u) + 1.5 * w, mix(o.y, ENTRY.y, u) + 1.5 * w, mix(o.z, ENTRY.z, u)); };
  // The camera rides behind the disc, then brakes just later than the disc does, so the disc goes in ahead of it.
  const EASE = 35.7, STOP = 36.75, ridden = t => { if (t <= EASE) return gone(t); const x = clamp((t - EASE) / (STOP - EASE)), a = gone(EASE), m = (a - gone(EASE - .01)) / .01 * (STOP - EASE); return (2 * x ** 3 - 3 * x * x + 1) * a + (x ** 3 - 2 * x * x + x) * m + (3 * x * x - 2 * x ** 3); };
  function place(t, o) {
    path(flown(t), o); if (t <= GO) return o;
    const d = t - HIT; along(gone(t), o);
    if (d > 0) {                                                             // into the chains, a small bounce back, down into the tray
      o.z += -.05 * Math.sin(Math.min(1, d / .16) * Math.PI) + .055 * ramp(d, .1, .5); const y = ENTRY.y - 3.4 * Math.max(0, d - .1) ** 2, floor = .665; let h = y;
      if (y < floor) { const land = .1 + Math.sqrt((ENTRY.y - floor) / 3.4), x = (d - land) / .22; h = floor + (x < 1 ? .045 * 4 * x * (1 - x) : 0); } o.y = h;
    }
    return o;
  }
  /* Everything about the camera at one moment. It is asked for twice a frame: now, and a blink earlier for the blur. */
  function aimCamera(T, c) {
    const t = warp(T), hold = ramp(T, 19.7, 20.9) * (1 - ramp(T, 25, 26.2)), low = ramp(T, 22, 23.5) * (1 - ramp(T, 25, 26.3));
    place(t, aim); at.copy(aim); if (t > GO) along(ridden(t), at); const chase = ramp(t, .75, 2.25), [D, SX, SY] = FRAME[tall ? 1 : 0], end = ramp(t, 35.7, 36.5), float_ = clamp((t - 3) / 2);
    const az = rad(AZ(t) + Math.sin(t * .9) * .8 * float_ - 55 * low * (1 - low * .3)), el = rad(EL(t) + Math.sin(t * .7 + 1) * .6 * float_ - 8 * hold + 15 * low), close = ramp(t, 20.9, 21.9) * (1 - ramp(t, 25.5, 26.4));
    eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(D(t) * (1 + low * (tall ? .95 : .75))).add(at); aim.y -= .034 * close; eye.y -= .034 * close;
    aim.lerp(seatAim.set(0, 1.05, BASKET.z), end);
    c.position.lerpVectors(homeEye, eye, chase); look.lookAt(c.position, aim, UP); q.setFromRotationMatrix(look); homeQ.setFromAxisAngle(v.set(1, 0, 0), pitch0);
    c.quaternion.slerpQuaternions(homeQ, q, ramp(t, .7, 1.9));
    const fast = clamp((quick(t) * K + lazy(t)) / (K * .8)) + .8 * clamp((t - GO) / 1.6) * (1 - ramp(t, 35.6, HIT)), bang = x => t > x ? Math.exp(-(t - x) * 7) : 0;
    const jolt = Math.exp(-(((t - 1.05) / .28) ** 2)) * .0035 + fast * .0016 + bang(3.05) * .006 + bang(SHUT[1]) * .008 + bang(HIT) * .012;
    euler.set(Math.sin(t * 61) * jolt, Math.sin(t * 47 + 1) * jolt, rad(ROLL(t)) * chase + Math.sin(t * 53 + 2) * jolt); c.quaternion.multiply(q.setFromEuler(euler));
    c.fov = THREE.MathUtils.radToDeg(mix(lens0, rad(30), chase)) * (1 + .22 * fast * chase); c.aspect = W / H; c.updateProjectionMatrix();
    c.userData.sx = SX(t) * chase; c.userData.sy = mix(tall ? .26 : 0, SY(t) + hold * (tall ? .1 : 0), chase);
    c.projectionMatrix.elements[8] = -c.userData.sx; c.projectionMatrix.elements[9] = -c.userData.sy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
    c.userData.fast = fast; return c;
  }

  const show = v3(), inBasket = v3(), IN = new THREE.Vector3(), OUT = new THREE.Vector3(), turnQ = new THREE.Quaternion();
  function render(clock) {
    const T = started(clock), lay = ramp(clock, 1.45, 2.75), lead = 1 - lay, since = clock - CLICKS.reduce((a, x) => clock >= x ? x : a, -9);
    const t = warp(T), turn = turnOf(T), rate = rateOf(T), pace = Math.abs(flown(t + .01) - flown(t - .01)) / .02 + (t > GO && t < HIT ? (clamp((t - GO) / (HIT - GO)) ** .75) * .75 : 0), rest = ramp(t, HIT, HIT + .5);
    place(t, still); path(FROZEN, P0);
    // It opens on the disc held up in front of you, underside first, while the tag clips on. Then it draws back and goes.
    if (lead > 0) {
      const up = 1 - out(clock, -.1, .75); show.set(tall ? .01 : .165, (tall ? .0 : .015) - up * .5 + Math.sin(clock * 2.2) * .003, tall ? -.98 : -.64).applyQuaternion(homeQ.setFromAxisAngle(v.set(1, 0, 0), pitch0)).add(homeEye);
      still.lerp(show, lead);
    }
    if (t < 2.2) { still.x -= (tall ? .05 : .13) * (1 - ramp(t, 1.1, 2.1)) * lay; still.z -= .3 * (1 - ramp(t, 1, 1.9)) * lay; }
    pose.position.copy(still); pose.visible = true;
    const snap = lead > 0 ? Math.exp(-Math.max(0, clock - .95) * 7) * Math.sin(Math.max(0, clock - .95) * 30) : 0;
    disc.rotation.set(.3 * rest - (1.12 + .5 * (1 - out(clock, -.1, 1)) - .08 * snap) * lead, 0, rad(mix(THROW.hyzer, 5, ramp(t, GO, HIT))) + .16 * rest + lead * (.12 - .3 * (1 - out(clock, 0, 1.3))));
    spin.rotation.y = -turn + lead * 5.2;
    const smear = clamp((rate - 12) / 24); stamps[0].material.opacity = 1 - smear; stamps[1].material.opacity = smear; stamps[0].visible = smear < 1; stamps[1].visible = smear > 0;
    aimCamera(T - 1 / 45, cam0); aimCamera(T, cam);
    const { sx, sy, fast } = cam.userData, dist = cam.position.distanceTo(still), end = ramp(t, 35.7, 36.5), stopped = ramp(t, 2.8, 3.4) * (1 - ramp(t, GO, GO + .8)), rolling = ramp(t, 14.3, 14.9) * (1 - ramp(t, 16.6, 17.6));

    /* Background */
    const u = sky.uniforms; look.copy(cam.matrixWorld).setPosition(0, 0, 0); u.inv.value.multiplyMatrices(look, cam.projectionMatrixInverse); look.copy(cam0.matrixWorld).setPosition(0, 0, 0); u.inv0.value.multiplyMatrices(look, cam0.projectionMatrixInverse); u.eye.value.copy(cam.position); u.eye0.value.copy(cam0.position);
    u.smear.value = t > .7 && cam.position.distanceTo(cam0.position) + cam.quaternion.angleTo(cam0.quaternion) > .002 ? 1 : 0;
    const off = ramp(t, .75, 2.25); u.away.value = off; u.focus.value = .62 * lead + off * mix(mix(.62, 1, stopped), .7, rolling) + end * .2; u.dim.value = stopped * mix(.62, .3, rolling);
    u.flash.value = t > 3 ? .2 * Math.exp(-(t - 3) * 5) * ramp(t, 3, 3.06) : 0;
    under.intensity = 2.8 * Math.max(lead, ramp(t, 19.2, 20.6) * (1 - ramp(t, GO, GO + .8))); sun.intensity = 2.6 + 1.4 * end; renderer.shadowMap.autoUpdate = under.intensity > 0;
    const px = finish.main.height / (2 * Math.tan(rad(cam.fov) / 2)), du = dust.material.uniforms; du.mid.value.copy(still); du.on.value = clamp((off - .35) * 2.2) * (1 - end * .6); du.wind.value = t * .012; du.swirl.value = shown(Math.min(t, 14.3)) * .05; du.focus.value = Math.max(.2, dist); du.px.value = px;
    const ru = rush.material.uniforms; ru.mid.value.copy(still); ru.len.value = .06 + pace * .9; ru.on.value = clamp(pace * 2.2 - .1) * .55 * off * (1 - end); rush.visible = ru.on.value > .01;
    spark.material.uniforms.now.value = t; spark.material.uniforms.px.value = px; spark.material.uniforms.on.value = 1; spark.material.uniforms.since.value = since; spark.visible = (t > 10 && t < 13.2) || since < 1.1;
    basket.group.visible = t > 34.6; if (basket.group.visible) basket.swing(t - HIT, inBasket.subVectors(still, BASKET));

    /* Angle: a copy of the disc lifts off to level, and the dial measures the gap. */
    const A = out(t, 5.5, 6.3) * (1 - ramp(t, 8.7, 9.3)), open = ramp(t, 6.2, 7.3), swing = spring(t, 6.3, 3.6, 6.5); dial.visible = A > 0; dial.material.uniforms.on.value = A; dial.material.uniforms.hand.value = THROW.hyzer * swing;
    /* Spin */
    const S = ramp(t, 9.8, 10.3) * (1 - ramp(t, 13.9, 14.4)), B = ramp(T, 22.6, 23.3) * (1 - ramp(T, 25.2, 25.8)), cu = comet.material.uniforms; comet.visible = S + B > 0; cu.on.value = S + B; cu.fast.value = B > 0 ? 0 : clamp((rate - 5) / 22); cu.head.value = -turn + .4; cu.len.value = 5.1;
    /* Speed: it flies the last fifth of a second again, leaving a copy every hundredth. */
    const G = ramp(t, 18.9, 19.6), s = flown(t), forward = t > 15.4, laid = forward ? clamp((s - FROZEN) * 100 + 7, 0, 7) : 0;
    const trail_ = t < 4 || t > GO ? clamp(pace * 1.6) * (1 - rest) : 0;
    for (const { g, body, mats, k } of ghosts) {
      let o = 0; g.rotation.z = disc.rotation.z;
      if (k === 1 && A > 0) { o = .34 * A * clamp(swing * 3); g.position.set(0, 0, 0); g.rotation.z = rad(THROW.hyzer * (1 - swing)); body.rotation.y = -turn; }
      else if (forward && laid > 7 - k && t < 19.8) { path(FROZEN - k * .01, g.position).sub(still); o = ([0, .62, .5, .4, .32, .26, .2, .15][k] + .5 * Math.exp(-(laid - 7 + k) * 2.5)) * (1 - G); body.rotation.y = -(98.4 * (FROZEN - k * .01) + shown(t)); }
      else if (trail_ > .02) { g.position.set(0, -k * pace * .035 * SLOPE, k * pace * .035); body.rotation.y = -turn; o = [0, .4, .3, .22, .16, .11, .07, .04][k] * trail_; }
      g.visible = o > .003; for (const m of mats) m.opacity = m.map && trail_ > .02 ? 0 : o;       // no logo in the motion trail
    }
    const gap = V / 100, M = clamp(laid) * (1 - G) * (forward ? 1 : 0), len = Math.max(.001, gap * laid), mid = 7 * gap - len / 2;
    rule.visible = M > 0; rule.position.set(-R * 1.15, -.105, 0).add(P0).sub(still); bar.scale.z = len; bar.position.set(0, -mid * SLOPE, mid); bar.rotation.x = Math.atan(SLOPE); bar.material.opacity = M;
    ticks.forEach((m, k) => { m.position.set(0, -k * gap * SLOPE, k * gap); m.scale.y = Math.max(.001, spring(laid, 7 - k - .001, 3, 5)); m.material.opacity = M; });

    /* Weight and balance */
    const X = out(T, 22.4, 23.3) * (1 - ramp(T, 25.2, 25.8)); axis.visible = X > 0; axis.scale.y = Math.max(.001, .24 * X); axis.material.opacity = Math.min(1, X * 1.4);

    /* The tag comes apart layer by layer, turns once, and snaps shut. */
    const shut = clamp((t - SHUT[0]) / (SHUT[1] - SHUT[0])) ** 3, [a1, a2, a3] = PULL.map(x => spring(t, x, 5, 6) * (1 - shut)), apart = Math.max(a1, a2, a3);
    shell.position.y = a1 * .043; guts.position.y = a2 * .0235; cell.position.y = a3 * .0085; guts.visible = cell.visible = apart > .001;
    stack.rotation.y = Math.PI * 2 * ramp(t, 21.7, 23.5) + .35 * ramp(t, 23.2, 25.1) * (1 - shut); shell.rotation.z = -.16 * a1;
    /* One tag, several discs: it lifts off, the disc slides away, the next one slides in, and it clicks on again. */
    const c = T - SWAP, [e0, e1, e2] = [0, 1, 2].map(k => ramp(c, .5 + k * BEAT, 1.1 + k * BEAT)), lift = [0, 1, 2].reduce((a, k) => a + out(c, .38 + k * BEAT, .56 + k * BEAT) - clamp((c - 1.06 - k * BEAT) / .14) ** 2, 0), float = ramp(T, 20.2, 20.9) * (1 - clamp((T - 21.85) / .27) ** 2), away_ = lead * (1 - ramp(clock, .3, .95) ** .8);
    stack.position.y = .024 * lift + .2 * away_ + float * (.017 + .0015 * Math.sin(T * 4)); stack.rotation.x = -.5 * away_; stack.rotation.z = .12 * lift; stack.rotation.y += 2.4 * away_ + Math.PI * 2 * ramp(T, 20.1, 22.1); stack.rotation.x += .16 * float;
    IN.set(1, 0, 0).applyQuaternion(cam.quaternion).applyQuaternion(turnQ.setFromEuler(disc.rotation).invert()).setY(0).normalize().multiplyScalar(tall ? .34 : .4);
    const mine = c > .3 + 2 * BEAT ? 1 - e2 : -e0; OUT.copy(IN).multiplyScalar(mine).applyAxisAngle(UP, -spin.rotation.y); disc.userData.shell.position.copy(OUT); stamps.forEach(m => m.position.copy(OUT)); mount.position.set(OUT.x, -OUT.y, -OUT.z); disc.userData.shell.visible = mount.visible = Math.abs(mine) < .999;
    others.forEach((g, k) => { const x = k ? (1 - e1) - e2 : (1 - e0) - e1; g.visible = c > 0 && Math.abs(x) < .999; g.position.set(IN.x * x, -.006, IN.z * x); g.rotation.y = x * 2.5; });
    sensor.material.emissiveIntensity = ramp(t, 23.1, 23.6) * (1 - shut) * (1.6 + .9 * Math.sin(t * 7));
    const lit = ramp(t, SHUT[1] - .05, SHUT[1] + .12) * (1 - ramp(t, GO, GO + .6)); halo.material.opacity = lit * (1 - clamp(lift * 2)) * (.75 + .25 * Math.sin(t * 5)); halo.visible = lit > 0;
    const swapping = c > -.01 && c < .6 + 2 * BEAT, slide = [e0, e1, e2].reduce((a, e) => a + e * (1 - e), 0);
    pulses.forEach((m, k) => { const x = clamp(t > 27.6 ? (t - SEND[k][0] + .12) / 1.1 : clock > WEIGHED && clock < WEIGHED + 2 ? (clock - WEIGHED - k * .3) / 1.1 
        : k < (swapping ? 1 : 2) ? (since - k * .16) / (swapping ? .5 : .9) : 0); m.visible = x > 0 && x < 1 && t < GO; m.scale.setScalar(mix(.018, .083, out(x, 0, 1))); m.material.opacity = (1 - x) * .95 * (1 - clamp(8 * slide)); });

    /* The phone swings round to face you, leaves for the flight, and comes back at the end. */
    const first = out(t, 27.4, 28.9), last = out(t, 37, 38.3), here = t < 35 ? first * (1 - ramp(t, 33.5, 34.2)) : last, late = t < 35 ? 0 : 1, tan = Math.tan(rad(cam.fov) / 2), z = .5;
    const a = tall ? (H < 740 ? [.42, .1, .35, -.38, .12] : [.36, .02, .37, -.38, .12]) : [.58, -.02, .72, -.44, .08], b = tall ? (H < 740 ? [.36, .2, .42, -.2, .03] : [.34, .02, .44, -.2, .03]) : [.7, .08, .74, -.22, .02], Q = late ? b : a;
    const land = LAND.map(a => clamp((t - a) / 1.05)), got = land.map(x => 1 - (1 - clamp(x * 1.5)) ** 3), aimed = SEND.map(([a], k) => ramp(t, a - .1, a + .25) * (land[k] > 0 ? 0 : 1)), knock = LAND.reduce((n, a) => { const x = t - a; return n + (x > 0 ? Math.exp(-x * 7) * Math.sin(x * 26) : 0); }, 0);
    phone.group.visible = here > .001; phone.group.position.set((Q[0] - sx) * z * tan * cam.aspect, (mix(-2.4, Q[1], here) - sy) * z * tan - knock * .0022 + Math.sin(t * 1.3) * .0008, -z); phone.group.scale.setScalar(Q[2] * 2 * z * tan / PHONE.h);
    phone.group.rotation.set(mix(-.6, -.04, here) + knock * .1, Q[3] + (1 - here) * 2.6 + (late ? 0 : .2 * ramp(t, 28.8, 33)) + Math.sin(t * .8) * .04, Q[4] + (1 - here) * .5 + knock * .015); phone.draw(got, land, aimed, ramp(clock, 46.9 + HOLD, 47.7 + HOLD), clamp((clock - 48.5 - HOLD) / .9));
    phone.group.updateMatrixWorld(true); disc.updateWorldMatrix(true, true);

    /* One beam at a time: it shoots out with its number, pours into its row, then lets go of the tag. */
    const heads = SEND.map(([a, b], k) => { const x = clamp((t - a) / b); return k === 2 ? x * x * (2 - x) : x * x * (3 - 2 * x); }), gones = LAND.map(a => ramp(t, a + .4, a + .95)), live = heads.map((h, k) => h > 0 && gones[k] < 1);
    beams.forEach((m, k) => m.visible = live[k]); grain.visible = live.some(Boolean);
    if (grain.visible) {
      RIGHT.set(1, 0, 0).applyQuaternion(cam.quaternion); DOWN.set(0, -1, 0).applyQuaternion(cam.quaternion); NEAR.set(0, 0, 1).applyQuaternion(cam.quaternion);
      FROM.set(0, .0142 - .006 - .011, 0).applyMatrix4(disc.matrixWorld);
      WAY.forEach(([a, b, c], k) => {
        c.set(-PHONE.w * .455, PHONE.h * (.5 - (430 + k * 372) / 1400), .003).applyMatrix4(phone.group.matrixWorld);
        const [d1, r1, d2, r2] = (tall ? [[.09, .0, .012, -.075], [.13, -.02, -.02, -.07], [.14, -.05, -.03, -.05]] : [[.05, .16, -.05, -.06], [.15, .05, .01, -.11], [.13, .04, -.03, -.06]])[k];
        a.copy(FROM).addScaledVector(DOWN, d1).addScaledVector(RIGHT, r1); b.copy(c).addScaledVector(DOWN, d2).addScaledVector(RIGHT, r2).addScaledVector(NEAR, .03);
      });
      beams.forEach((m, k) => {
        if (!live[k]) return; const mu = m.material.uniforms, pos = m.geometry.attributes.position; mu.lo.value = gones[k]; mu.hi.value = heads[k]; mu.now.value = t; mu.fly.value = 1 - .6 * ramp(t, LAND[k] + .1, LAND[k] + .5);
        const thick = [30, 17, 34][k] * (tall ? .7 : 1) * 2 * tan / H, point = (u, o) => { curve(k, u, o); return k === 1 ? twist(u, t, o) : o; };
        for (let i = 0; i <= SEG; i++) { point(i / SEG, at); point((i + .5) / SEG, next); side.subVectors(at, cam.position); const far = side.length(); side.cross(next.sub(at)).normalize().multiplyScalar(thick * far); pos.setXYZ(i * 2, at.x - side.x, at.y - side.y, at.z - side.z); pos.setXYZ(i * 2 + 1, at.x + side.x, at.y + side.y, at.z + side.z); }
        pos.needsUpdate = true;
      });
      const gp = grain.geometry.attributes.position, gr = grain.geometry.attributes.r, k = live.lastIndexOf(true);
      for (let i = 0; i < GRAINS; i++) {
        const x = gr.getX(i), y = gr.getY(i), z_ = gr.getZ(i), w = mix(gones[k], heads[k], (x + t * [.7, .8, 2.2][k] * (.6 + .5 * y)) % 1); curve(k, w, at);
        if (k === 1) twist(w, t, at, z_ * 1.4 - .7, .75 + .6 * y); else { const wide = [.016, 0, .006][k] * Math.sin(Math.PI * w) * (.25 + y) * cam.position.distanceTo(at), f = z_ * 6.283 + w * 5; at.addScaledVector(DOWN, Math.cos(f) * wide).addScaledVector(NEAR, Math.sin(f) * wide); }
        gp.setXYZ(i, at.x, at.y, at.z);
      }
      gp.needsUpdate = true; grain.material.uniforms.on.value = .9 * (1 - gones[k]); grain.material.uniforms.px.value = px;
    }

    /* The finish: focus blur up close, colour split and dark corners at speed. */
    const f = finish.last, close = ramp(t, 20.9, 21.9) * (1 - ramp(t, 25.8, 26.8)), rim = ramp(t, 12.4, 13.2) * (1 - ramp(t, 14, 14.6));
    f.dof.value = close * .009 + rim * .016; f.focus.value = Math.max(.05, dist - .02 * close - .05 * rim); f.edge.value = off * .34; f.split.value = off * clamp(fast) * .035; f.seed.value = (t * 60 | 0) % 97;
    finish.render(scene);

    /* Words that sit in the picture. */
    const carry = heads.map((h, k) => ({ on: h > 0 && h < 1 ? clamp(Math.min((h - .22) * 9, (1 - h) * 7)) : 0, ...project(curve(k, h, v3())) }));
    const spot = (x, y, z, o = pose) => project(v3().set(x, y, z).applyMatrix4(o.matrixWorld)), named = ramp(t, 23.2, 23.6) * (1 - ramp(t, 24.8, 25.1));
    // What kind of disc the tag has just clipped onto, in the space under it.
    const kind = k => {
      const from = 1.08 + k * BEAT, till = from + (k < 2 ? BEAT - .46 : .95), on = out(c, from, from + .18) * (1 - ramp(c, till, till + .22)); if (on <= 0) return { on: 0, x: 0, y: 0 };
      let low = 0; for (let i = 0; i < 24; i++) low = Math.max(low, spot(Math.cos(i * .2618) * R, 0, Math.sin(i * .2618) * R, disc).y);
      return { on, x: spot(0, 0, 0, disc).x, y: low + (tall ? 18 : 24) + 26 * (1 - spring(c, from, 9, 13)) };
    };
    onFrame?.({ t: clock, weighed: out(T, 19.5, 20.7), open, spun: ramp(t, 9.9, 11), sped: clamp((t - 15.4) / 2) ** .6, carry, labels: {
      level: { on: A, ...spot(-R * 1.42, 0, -R * .4) },
      axis: { on: ramp(T, 23.1, 23.5) * (1 - ramp(T, 25.1, 25.4)), ...spot(0, -.085, 0, disc) },
      tick: { on: clamp((laid - 6) * 2) * M, ...spot(-R * 1.15, -.127, gap * .5) },
      sensor: { on: named, ...spot(0, 0, 0, sensor) }, battery: { on: named, ...spot(.0118, .0022, 0, cell) },
      putter: kind(0), midrange: kind(1), driver: kind(2)
    } });
  }
  /* If frames come slowly, draw fewer pixels rather than drop frames. */
  let slow = 0; const tune = ms => { slow = ms > 26 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24 && sharp > .65) { sharp *= .78; slow = -20; resize(); } };
  resize(); renderer.setRenderTarget(finish.main); renderer.compile(scene, cam);               // so nothing stutters the first time it appears
  return { render, resize, renderer, tune };
}
