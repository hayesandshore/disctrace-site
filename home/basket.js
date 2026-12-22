// The basket at the end of the fairway: real linked chains that hang from the band and gather round the pole.
// swing(s, disc) poses the chains, s seconds after the disc hits the pole. disc is its centre, measured from the foot of the pole; it comes in from +z.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const TOP = 1.352, WIRE = .0021, LINK = { long: .0405, wide: .017 }, PITCH = LINK.long - WIRE * 4;       // each link sits inside the next

/* One link: a round wire bent into a long oval, standing upright. */
class Oval extends THREE.Curve {
  getPoint(t, o = new THREE.Vector3()) {
    const r = LINK.wide / 2 - WIRE, h = LINK.long / 2 - WIRE - r, side = h * 2, bend = Math.PI * r; let d = t * 2 * (side + bend), flip = 1; if (d >= side + bend) { d -= side + bend; flip = -1; }
    if (d <= side) return o.set(r * flip, (d - h) * flip, 0); const a = (d - side) / r; return o.set(Math.cos(a) * r * flip, (h + Math.sin(a) * r) * flip, 0);
  }
}

export function makeBasket() {
  const g = new THREE.Group(), steel = new THREE.MeshPhysicalMaterial({ color: '#bccbdd', metalness: .72, roughness: .34 }), post = new THREE.MeshPhysicalMaterial({ color: '#8f9dac', metalness: .55, roughness: .5 }), yellow = new THREE.MeshPhysicalMaterial({ color: '#f2b705', roughness: .42, clearcoat: .4, side: THREE.DoubleSide });
  const add = (geo, m, y = 0) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; }, hoop = (r, y, thick, m = steel) => { const o = add(new THREE.TorusGeometry(r, thick, 10, 72), m, y); o.rotation.x = Math.PI / 2; };
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), twist = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), size = new THREE.Vector3(1, 1, 1), v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  add(new THREE.CylinderGeometry(.024, .024, 1.46, 28), post, .73); add(new THREE.CylinderGeometry(.028, .028, .03, 24), steel, 1.47);
  add(new THREE.CylinderGeometry(.285, .285, .115, 72, 1, true), yellow, 1.415); hoop(.285, 1.3575, .004, yellow); hoop(.285, 1.4725, .004, yellow); hoop(.258, TOP, .004); hoop(.165, TOP, .003);

  // The tray. Each wire runs out from the pole, turns up the side and hooks over the rim.
  const round = (geo, n) => { const m = new THREE.InstancedMesh(geo, steel, n); for (let i = 0; i < n; i++) m.setMatrixAt(i, M.makeRotationY((i + .5) / n * Math.PI * 2)); g.add(m); };
  round(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(.022, .612), v(.15, .607), v(.29, .602), v(.307, .605), v(.313, .62), v(.3235, .71), v(.3385, .79), v(.336, .7995), v(.329, .7995), v(.3245, .79), v(.323, .772)], false, 'centripetal'), 90, .0034, 8), 16);
  round(new THREE.CylinderGeometry(.003, .003, .24, 8).rotateZ(Math.PI / 2).translate(.142, TOP, 0), 12);
  hoop(.331, .79, .005); hoop(.3235, .7, .0034); hoop(.2, .605, .0032); hoop(.1, .608, .0032); add(new THREE.CylinderGeometry(.03, .03, .05, 24), steel, .612);

  // The chains: twelve outside, twelve inside. Each falls almost straight, then turns in under its own weight to a ring round the pole.
  const chains = []; for (let i = 0; i < 24; i++) {
    const out = i < 12, turn = (i % 12 + (out ? .2 : .72)) / 12 * Math.PI * 2, r0 = out ? .258 : .165, low = out ? .702 : .722, end = out ? .036 : .034, radius = w => end + (r0 - end) * (1 - w) ** .4;
    const N = 600, len = [0]; let x = r0, y = TOP; for (let k = 1; k <= N; k++) { const w = 1 - (1 - k / N) ** 1.6, X = radius(w), Y = TOP + (low - TOP) * w; len.push(len[k - 1] + Math.hypot(X - x, Y - y)); x = X; y = Y; }
    const n = Math.round(len[N] / PITCH), rest = []; for (let j = 0, k = 0; j <= n; j++) { const want = len[N] * j / n; while (k < N && len[k] < want) k++; const f = k ? (want - len[k - 1]) / (len[k] - len[k - 1]) : 0, w = 1 - (1 - Math.max(0, k - 1 + f) / N) ** 1.6; rest.push([radius(w), TOP + (low - TOP) * w]); }
    chains.push({ c: Math.cos(turn), z: Math.sin(turn), turn, low, n, rest, pts: rest.map(() => v(0, 0)), beat: 10.5 + (i * 7 % 5) * .55, lag: i * 2.4 });
  }
  const links = new THREE.InstancedMesh(new THREE.TubeGeometry(new Oval(), 22, WIRE, 6, true), new THREE.MeshPhysicalMaterial({ color: '#c3d6f0', metalness: .94, roughness: .2, envMapIntensity: 1.15 }), chains.reduce((s, c) => s + c.n, 0)); links.frustumCulled = false; g.add(links); hoop(.036, .702, .0035);

  const mid = v(0, 0), dir = v(0, 0); let was = NaN;
  return { group: g, swing(s, disc) {
    const now = s < -.5 ? -1 : s; if (now === was) return; was = now;
    const held = 1 - smooth(.95 - disc.y, 0, .16), free = Math.max(0, s - .05), start = smooth(free, 0, .16), fade = Math.exp(-free * 1.35); let i = 0;
    for (const c of chains) {
      // Where the disc has reached this chain, it carries it along; the rest of the chain is pulled into a V.
      const h = clamp((TOP - disc.y) / (TOP - c.low), .02, .98), r = c.rest[Math.round(h * c.n)][0], across = (c.c * r - disc.x) / .118, inFront = smooth(c.z * r, .0, .05);
      const reach = Math.abs(across) < 1 ? disc.z - .118 * Math.sqrt(1 - across * across) - .006 : 9, push = Math.min(0, reach - c.z * r) * inFront * held * (disc.z < .5 ? 1 : 0);
      const near = .5 + .5 * Math.max(0, c.z), back = -.085 * near * fade * Math.sin(free * c.beat + 1.1 + c.lag * .12) * start, side = .046 * fade * Math.sin(free * (c.beat + 2.6) + c.lag) * start, wave = .011 * Math.exp(-free * 2.4) * start;
      for (let k = 0; k <= c.n; k++) {
        const [rad, y] = c.rest[k], u = (TOP - y) / (TOP - c.low), pull = u < h ? u / h : (1 - u) / (1 - h), hang = Math.sin(Math.PI * Math.min(1, u)) ** .9, ripple = wave * Math.sin(k * .75 - free * 26 + c.lag) * hang;
        c.pts[k].set(c.c * rad + side * hang + ripple * c.z, y, c.z * rad + push * pull ** .85 + back * hang - ripple * c.c);
      }
      for (let k = 0; k < c.n; k++) {
        const a = c.pts[k], b = c.pts[k + 1], d = dir.subVectors(a, b).length(); mid.addVectors(a, b).multiplyScalar(.5); q.setFromUnitVectors(UP, dir.divideScalar(d)); q.multiply(twist.setFromAxisAngle(UP, (k % 2) * 1.5708 - c.turn + .5 + Math.sin(k * 5.1 + c.lag) * .16));
        links.setMatrixAt(i++, M.compose(mid, q, size.set(1, d / PITCH, 1)));
      }
    }
    links.instanceMatrix.needsUpdate = true;
  } };
}
