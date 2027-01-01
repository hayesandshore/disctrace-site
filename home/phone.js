// The phone, and what is on its screen. The app isn't built yet, so this is only how one throw could look in it.
import * as THREE from 'three';

const W = 660, H = 1400, BLUE = '#2f86c9', INK = '#0f2119';
export const PHONE = { w: .0705, h: .1495, d: .008 };

function rounded(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

export function makePhone(throwData) {
  const g = new THREE.Group(), bevel = .0011;
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rounded(PHONE.w - bevel * 2, PHONE.h - bevel * 2, .0105), { depth: PHONE.d - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 20 }),
    new THREE.MeshPhysicalMaterial({ color: '#23272a', metalness: .85, roughness: .34 })
  );
  body.position.z = -PHONE.d + bevel;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const face = new THREE.ShapeGeometry(rounded(PHONE.w - .0036, PHONE.h - .0036, .0092), 20), p = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (PHONE.w - .0036) + .5, p.getY(i) / (PHONE.h - .0036) + .5);
  const screen = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.z = .00006 + bevel;
  // a soft band of light across the glass, and the side buttons
  const shine = document.createElement('canvas'); shine.width = shine.height = 128; const sx = shine.getContext('2d'), sg = sx.createLinearGradient(0, 128, 128, 0); [[0, 0], [.46, 0], [.5, .16], [.68, .1], [.72, 0], [1, 0]].forEach(([k, o]) => sg.addColorStop(k, `rgb(255 255 255 / ${o})`)); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const glass = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shine), transparent: true, toneMapped: false, depthWrite: false })); glass.position.z = screen.position.z + .0001;
  for (const [y, h, side] of [[.03, .016, 1], [.036, .009, -1], [.02, .009, -1]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.0012, h, .0024), body.material); b.position.set(side * PHONE.w / 2, y, -PHONE.d / 2 + bevel); g.add(b); }
  // the back, seen as it swings round
  const lens = new THREE.MeshPhysicalMaterial({ color: '#0b0d0f', roughness: .08, clearcoat: 1 }), island = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(.031, .031, .008), { depth: .001, bevelSize: .0005, bevelThickness: .0005, bevelSegments: 3 }), body.material); island.position.set(.0155, .054, -PHONE.d - .001 + bevel); g.add(island);
  for (const [a, b] of [[-.0065, .0065], [-.0065, -.0065], [.0065, 0]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.0052, .0055, .0018, 40), lens); l.rotation.x = Math.PI / 2; l.position.set(.0155 + a, .054 + b, -PHONE.d - .0012); g.add(l); }
  g.add(body, screen, glass);

  const french = document.documentElement.lang === 'fr-CA';
  const font = (px, w = 700) => { x.font = `${w} ${px}px "National Park", "Trebuchet MS", sans-serif`; };
  let was = '';
  const blend = (a, b, k) => { const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = n(a), q = n(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join(' ')})`; };
  // In the order angle, spin, speed: how far each number has counted up, how far its landing has played, and whether a beam is on its way.
  // ask: the rows close up and the button slides in under them. tap: how far a press on it has played.
  const mix = (a, b, k) => a + (b - a) * k;
  function draw(got, land = got, aimed = [0, 0, 0], ask = 0, tap = 0) {
    const key = [...got, ...land, ...aimed, ask, tap].map(v => v.toFixed(3)).join(); if (key === was) return; was = key;
    x.fillStyle = '#f7f4ef'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#111'; x.beginPath(); x.roundRect(W / 2 - 88, 26, 176, 48, 24); x.fill();
    x.fillStyle = INK; x.textBaseline = 'alphabetic'; font(66, 750); x.fillText(french ? 'Votre lancer' : 'Your throw', 48, 190);
    const rows = [['Angle', `${Math.round(throwData.hyzer * got[0])}°`, 'hyzer'], [french ? 'Rotation' : 'Spin', `${Math.round(throwData.rpm * got[1])}`, 'rpm'], [french ? 'Vitesse' : 'Speed', `${Math.round(throwData.mph * got[2])}`, 'mph']];
    rows.forEach(([name, num, unit], i) => {
      const y = mix(250, 236, ask) + i * mix(372, 312, ask), on = got[i], base = y + mix(232, 206, ask), under = y + mix(296, 262, ask);
      // The row floods with colour from where the beam lands, then drains back to paper.
      const l = land[i], wet = l > 0 && l < 1 ? 1 - Math.min(1, Math.max(0, (l - .5) / .5)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (l - .5) / .5))) : 0, ink = blend(INK, '#ffffff', wet), pen = blend(BLUE, '#ffffff', wet);
      if (wet > 0) { x.save(); x.beginPath(); x.roundRect(18, y + 12, W - 36, 346, 34); x.clip(); x.globalAlpha = wet; x.fillStyle = BLUE; x.beginPath(); x.arc(30, y + 180, 20 + 680 * (1 - (1 - Math.min(1, l * 3.2)) ** 3), 0, 7); x.fill();
        x.strokeStyle = '#fff'; for (const d of [0, .12]) { const r = Math.min(1, Math.max(0, (l - d) * 2.2)); if (r > 0 && r < 1) { x.globalAlpha = (1 - r) * .7; x.lineWidth = 10 * (1 - r) + 2; x.beginPath(); x.arc(30, y + 180, 40 + 560 * r, 0, 7); x.stroke(); } } x.restore(); }
      if (aimed[i] > 0) { x.save(); x.globalAlpha = aimed[i]; x.strokeStyle = BLUE; x.lineWidth = 7; x.beginPath(); x.roundRect(20, y + 14, W - 40, 342, 32); x.stroke(); x.restore(); }
      x.globalAlpha = .16; x.fillStyle = INK; x.fillRect(48, y, W - 96, 3); x.globalAlpha = 1;
      font(38, 650); x.fillStyle = ink; x.fillText(name, 48, y + 66);
      if (on <= 0) { x.globalAlpha = .14; x.beginPath(); x.roundRect(48, y + 150, 230, 96, 20); x.fill(); x.globalAlpha = 1; return; }
      font(mix(158, 142, ask), 750); x.letterSpacing = '-6px'; x.fillText(num, 42, base); const w = x.measureText(num).width; x.letterSpacing = '0px';
      font(42, 650); if (i) x.fillText(unit, 56 + w, base); else x.fillText(unit, 48, under);
      if (i === 1) { x.globalAlpha = .7; font(34, 550); x.fillText(french ? 'Près de 16 tours par seconde' : 'Almost 16 turns a second', 48, under); x.globalAlpha = 1; }
      if (i === 2) { x.globalAlpha = .7; font(34, 550); x.fillText(french ? 'Au lâcher' : 'As it left your hand', 48, under); x.globalAlpha = 1; }
      x.save(); x.lineCap = 'round';
      if (i === 0) {                                                       // the disc from behind, and level
        x.translate(W - 190, y + mix(178, 158, ask)); x.strokeStyle = ink; x.globalAlpha = .3; x.lineWidth = 4; x.setLineDash([4, 13]); x.beginPath(); x.moveTo(-146, 0); x.lineTo(146, 0); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
        x.rotate(-throwData.hyzer * on * Math.PI / 180); x.fillStyle = pen; x.beginPath(); x.moveTo(-134, 8); x.bezierCurveTo(-130, -14, -80, -26, 0, -28); x.bezierCurveTo(80, -26, 130, -14, 134, 8); x.quadraticCurveTo(128, 18, 108, 14); x.lineTo(-108, 14); x.quadraticCurveTo(-128, 18, -134, 8); x.fill();
      } else if (i === 1) {
        x.translate(W - 142, y + mix(158, 146, ask)); x.strokeStyle = pen; x.lineWidth = 13; x.beginPath(); x.arc(0, 0, 72, -.4, -.4 + 5.2 * on); x.stroke();
        x.fillStyle = pen; x.beginPath(); x.arc(0, 0, 15, 0, 7); x.fill();
      } else for (let k = 0; k < 4; k++) {
        x.globalAlpha = [.2, .38, .62, 1][k] * on; x.fillStyle = pen; x.beginPath(); x.ellipse(W - 252 + k * 58, y + mix(168, 152, ask), 25, 9, -.12, 0, 7); x.fill();
      }
      x.restore();
    });
    if (ask > 0) {
      const push = Math.sin(Math.PI * Math.min(1, tap / .45)), bw = W - 68, bh = 156;
      x.save(); x.translate(W / 2, mix(H + 110, 1276, ask)); x.scale(1 - .05 * push, 1 - .05 * push);
      x.beginPath(); x.roundRect(-bw / 2, -bh / 2, bw, bh, 46); x.fillStyle = blend(BLUE, '#1f6aa6', push); x.fill(); x.clip();
      if (tap > .15 && tap < 1) { const r = (tap - .15) / .85; x.globalAlpha = .4 * (1 - r); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 40 + 330 * r, 0, 7); x.fill(); x.globalAlpha = 1; }
      font(66, 750); const label = french ? 'Analyser' : 'Review throw', w = x.measureText(label).width, left = -(w + 112) / 2;
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(left, -36, 88, 72, 20); x.fill(); x.fillStyle = BLUE; font(46, 750); x.textAlign = 'center'; x.fillText(french ? 'IA' : 'AI', left + 44, 16); x.textAlign = 'left';
      x.fillStyle = '#fff'; font(66, 750); x.fillText(label, left + 112, 23); x.restore();
    }
    tex.needsUpdate = true;
  }
  draw([0, 0, 0]);
  return { group: g, draw };
}
