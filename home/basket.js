// The basket at the end of the fairway. hit(s) swings the chains, s seconds after the disc arrives (from +z).
import * as THREE from 'three';

export function makeBasket() {
  const g = new THREE.Group(), steel = new THREE.MeshPhysicalMaterial({ color: '#aeb4b8', metalness: .92, roughness: .32 }), dark = new THREE.MeshPhysicalMaterial({ color: '#5d6367', metalness: .85, roughness: .42 }), yellow = new THREE.MeshPhysicalMaterial({ color: '#f2b705', roughness: .42, clearcoat: .4, side: THREE.DoubleSide });
  const add = (geo, m, y = 0) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; }, hoop = (r, y, thick, m = steel) => { const o = add(new THREE.TorusGeometry(r, thick, 10, 72), m, y); o.rotation.x = Math.PI / 2; };
  add(new THREE.CylinderGeometry(.024, .024, 1.46, 28), dark, .73);
  add(new THREE.CylinderGeometry(.285, .285, .115, 72, 1, true), yellow, 1.415); hoop(.285, 1.3575, .004, yellow); hoop(.285, 1.4725, .004, yellow); hoop(.262, 1.352, .004); add(new THREE.CylinderGeometry(.028, .028, .03, 24), steel, 1.47);
  hoop(.335, .79, .0065); hoop(.33, .7, .0035); hoop(.325, .61, .005); hoop(.2, .605, .003); hoop(.1, .605, .003);
  const rod = (n, a, b, r) => { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 8), steel, n), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const k = i / n * Math.PI * 2, A = new THREE.Vector3(Math.cos(k) * a[0], a[1], Math.sin(k) * a[0]), B = new THREE.Vector3(Math.cos(k) * b[0], b[1], Math.sin(k) * b[0]), d = B.clone().sub(A), l = d.length(); M.compose(A.add(B).multiplyScalar(.5), q.setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, l, 1)); m.setMatrixAt(i, M); } g.add(m); };
  rod(28, [.335, .79], [.325, .61], .0024); rod(14, [.022, .605], [.325, .605], .0024); rod(12, [.022, 1.352], [.262, 1.352], .003);

  // Two rings of chain, link by link.
  const rows = []; for (let i = 0; i < 12; i++) rows.push([i / 12 * 6.2832 + .13, .258, 1.35, .05, .83, 21, .03]); for (let i = 0; i < 6; i++) rows.push([i / 6 * 6.2832 + .4, .14, 1.35, .04, .86, 18, .016]);
  const links = new THREE.InstancedMesh(new THREE.TorusGeometry(.0105, .0024, 6, 14).scale(.72, 1.5, 1), new THREE.MeshPhysicalMaterial({ color: '#cfd4d8', metalness: .95, roughness: .24 }), rows.reduce((s, r) => s + r[5], 0)); links.frustumCulled = false; g.add(links);
  const p = new THREE.Vector3(), n = new THREE.Vector3(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), t = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const at = (r, u, s, o) => {
    const [k, r0, y0, r1, y1, , sag] = r, c = Math.cos(k), z = Math.sin(k), rad = r0 + (r1 - r0) * u - sag * Math.sin(Math.PI * u) * (1 - u * .5), shape = Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 1.2;
    let push = 0, side = 0; if (s > 0) { const fade = Math.exp(-s * 1.7), near = .45 + .55 * Math.max(0, z); push = -(near * .115 * Math.exp(-s * 5) + .05 * fade * Math.sin(s * 11 + k * 1.7)) * Math.min(1, s * 22) * shape; side = .034 * fade * Math.sin(s * 14.5 + k * 3.1) * shape * Math.min(1, s * 10); }
    return o.set(c * rad + side, y0 + (y1 - y0) * u, z * rad + push);
  };
  let was = null;
  return { group: g, hit(s) {
    s = Math.max(0, s); if (s === was) return; was = s; let i = 0;
    for (const r of rows) for (let k = 0; k < r[5]; k++) { const u = (k + .5) / r[5]; at(r, u, s, p); at(r, u + .02, s, n).sub(p).normalize(); q.setFromUnitVectors(up, n.negate()); q.multiply(t.setFromAxisAngle(up, (k % 2 ? 1.57 : 0) + r[0])); M.compose(p, q, one); links.setMatrixAt(i++, M); }
    links.instanceMatrix.needsUpdate = true;
  } };
}
