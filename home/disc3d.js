// The disc, the pod and the light they sit in. Sizes are real, in metres:
// a 211 mm driver, a 33 mm pod in a 36 mm mount, 11 mm tall together.
import * as THREE from 'three';
import { DISC, POD, MOUNT, PLATE } from './profile.js';

const smooth = (pts, n) => new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(n);

export function discProfile() {
  const parts = [smooth(DISC.top, 44), smooth(DISC.nose, 14), smooth(DISC.foot, 10), smooth(DISC.wall, 14), smooth(DISC.plate, 14)];
  return parts.flatMap((p, i) => i ? p.slice(1) : p);
}

export function makeDisc({ color = '#2f86c9', segments = 200, shade = false } = {}) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.LatheGeometry(discProfile(), segments),
    new THREE.MeshPhysicalMaterial({ color, roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .35, side: THREE.DoubleSide })
  );

  // Corners catch less light: where the plate meets the rim, and around the mount.
  if (shade) {
    const p = shell.geometry.attributes.position, row = p.count / (segments + 1), UNDER = 45 + 14 + 10, c = new Float32Array(p.count * 3), hit = (r, a, b) => Math.exp(-(((r - a) / b) ** 2));
    for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)), under = i % row >= UNDER ? 1 : 0; c.fill(1 - under * (.42 * hit(r, .0815, .006) + .3 * hit(r, .018, .008)), i * 3, i * 3 + 3); }
    shell.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); shell.material.vertexColors = true;
  }

  // The tag sits underneath, so mark its place on top as if seen through the plastic, with a ring that goes out when it reads.
  const top = Math.max(...DISC.top.map(p => p[1])), flat = (geo, color, opacity) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthTest: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = top; return m;
  };
  const mark = new THREE.Group(), ping = flat(new THREE.RingGeometry(.0172, .0182, 72), '#ffffff', 0);
  mark.add(flat(new THREE.CircleGeometry(.0175, 48), '#a9bd93', .95), flat(new THREE.RingGeometry(.0175, .0212, 72), '#ffffff', 1), ping);

  // Everything below hangs from the flight plate, so y runs down.
  const pod = new THREE.Group();
  const podShell = new THREE.Mesh(
    new THREE.LatheGeometry([...smooth(POD.slice(1, 7), 30), new THREE.Vector2(0, .011)], 96),
    new THREE.MeshPhysicalMaterial({ color: '#8fa07c', roughness: .62, side: THREE.DoubleSide })
  );
  const ring = new THREE.Mesh(
    new THREE.LatheGeometry(MOUNT.map(p => new THREE.Vector2(...p)), 96),
    new THREE.MeshPhysicalMaterial({ color: '#17181a', roughness: .55, side: THREE.DoubleSide })
  );
  const key = new THREE.Mesh(new THREE.BoxGeometry(.0018, .0035, .0026), podShell.material);
  key.position.set(.0172, .0019, 0);
  pod.add(podShell, ring, key);
  pod.rotation.x = Math.PI;
  pod.position.y = PLATE;
  // Turn about the middle of the rim, not its foot.
  const spin = new THREE.Group();
  spin.add(shell, pod, mark); spin.position.y = -.006; g.add(spin);
  g.userData = { spin, shell, pod, mark, ping };
  return g;
}

// Light the disc with the same evening sky it is drawn over.
export function skyLight(renderer, image, horizon) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d'), h = image.naturalHeight, w = image.naturalWidth;
  x.drawImage(image, 0, 0, w, h * horizon, 0, 0, 1024, 256);
  x.drawImage(image, 0, h * horizon, w, h * (1 - horizon), 0, 256, 1024, 256);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  const p = new THREE.PMREMGenerator(renderer), env = p.fromEquirectangular(t).texture;
  p.dispose(); t.dispose();
  return env;
}
