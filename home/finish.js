// The last step for every frame: the scene is drawn in high range, then bright parts glow, close-ups get a
// focus blur, and the picture gets a little grain so the evening sky doesn't band.
import * as THREE from 'three';

const VERT = 'varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (uniforms, fragmentShader, extra = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

export function makeFinish(renderer, cam) {
  const deep = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'), type = deep ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const main = new THREE.WebGLRenderTarget(2, 2, { type, samples: 4, depthTexture: new THREE.DepthTexture(2, 2) });
  main.texture.colorSpace = THREE.LinearSRGBColorSpace;
  main.isXRRenderTarget = true;                                             // makes three.js tone-map into it, as it does on screen
  const small = [0, 1, 2, 3, 4].map(() => new THREE.WebGLRenderTarget(2, 2, { type, depthBuffer: false }));
  const scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; scene.add(quad);

  const bright = pass({ a: { value: main.texture }, px: { value: new THREE.Vector2() } }, `uniform sampler2D a; uniform vec2 px; varying vec2 u;
    vec3 g(vec2 o){ return min(max(texture2D(a, u + o * px).rgb - 1., 0.), 4.); } void main(){ gl_FragColor = vec4((g(vec2(-1, -1)) + g(vec2(1, -1)) + g(vec2(-1, 1)) + g(vec2(1, 1))) * .25, 1.); }`);
  const down = pass({ a: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D a; uniform vec2 px; varying vec2 u;
    void main(){ gl_FragColor = vec4((texture2D(a, u) * 4. + texture2D(a, u + px * vec2(-1.5, -1.5)) + texture2D(a, u + px * vec2(1.5, -1.5)) + texture2D(a, u + px * vec2(-1.5, 1.5)) + texture2D(a, u + px * vec2(1.5, 1.5))).rgb / 8., 1.); }`);
  const up = pass({ a: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D a; uniform vec2 px; varying vec2 u;
    void main(){ vec3 c = vec3(0.); for (int i = 0; i < 8; i++) { float k = float(i) * .7854; c += texture2D(a, u + px * 1.6 * vec2(cos(k), sin(k))).rgb; } gl_FragColor = vec4(c / 8., 1.); }`, { blending: THREE.AdditiveBlending, transparent: true });
  const last = pass({ a: { value: main.texture }, z: { value: main.depthTexture }, g: { value: small[0].texture }, px: { value: new THREE.Vector2() }, dof: { value: 0 }, focus: { value: 1 }, seed: { value: 0 }, edge: { value: 0 }, split: { value: 0 }, high: { value: 1 } },
    `uniform sampler2D a, z, g; uniform vec2 px; uniform float dof, focus, seed, edge, split, high; varying vec2 u;
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float far(vec2 p){ float d = texture2D(z, p).r; return ${cam.near.toFixed(4)} * ${cam.far.toFixed(1)} / (${cam.far.toFixed(1)} - ${(cam.far - cam.near).toFixed(4)} * d); }
    float soft(float d){ return clamp(abs(1. / d - 1. / focus) * dof * high, 0., high * .016); }
    void main(){
      vec2 c = u - .5; vec3 col;
      if (dof > .0001) {
        float d0 = far(u), s0 = soft(d0), top = high * .016, turn = h(gl_FragCoord.xy) * 6.283, w = 1.; col = texture2D(a, u).rgb;
        for (int i = 1; i < 30; i++) {
          float r = sqrt(float(i) / 30.) * top, k = float(i) * 2.39996 + turn; vec2 p = u + vec2(cos(k), sin(k)) * r * px;
          float d = far(p), s = soft(d); if (d > d0 + .004) s = min(s, s0);
          float m = smoothstep(r - 1.2, r + 1.2, s); col += mix(vec3(0.), texture2D(a, p).rgb, m); w += m;
        }
        col /= w;
      } else {
        vec2 o = c * dot(c, c) * split;
        col = split > .0002 ? vec3(texture2D(a, u + o).r, texture2D(a, u).g, texture2D(a, u - o).b) : texture2D(a, u).rgb;
      }
      col += texture2D(g, u).rgb * .3;
      col *= 1. - edge * smoothstep(.35, .95, length(c * vec2(1.25, 1.1)));
      gl_FragColor = vec4(col, 1.);
      #include <colorspace_fragment>
      vec3 k = clamp(gl_FragColor.rgb, 0., 1.); float on = min(1., edge * 3.);                // a richer picture once the camera leaves the photo
      k = mix(k, k * k * (3. - 2. * k), .2 * on); k = mix(vec3(dot(k, vec3(.3, .59, .11))), k, 1. + .1 * on); gl_FragColor.rgb = k;
      gl_FragColor.rgb += (h(gl_FragCoord.xy + seed) - .5) * mix(.008, .026, edge);
    }`);

  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(scene, flat); };
  return {
    main, last: last.uniforms,
    resize(w, h) {
      main.setSize(w, h); bright.uniforms.px.value.set(1 / w, 1 / h); last.uniforms.px.value.set(1 / w, 1 / h); last.uniforms.high.value = h;
      small.forEach((s, i) => s.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1)));
    },
    render(world) {
      renderer.setRenderTarget(main); renderer.render(world, cam);
      draw(bright, small[0]);
      for (let i = 1; i < small.length; i++) { down.uniforms.a.value = small[i - 1].texture; down.uniforms.px.value.set(1 / small[i - 1].width, 1 / small[i - 1].height); draw(down, small[i]); }
      renderer.autoClear = false;
      for (let i = small.length - 2; i >= 0; i--) { up.uniforms.a.value = small[i + 1].texture; up.uniforms.px.value.set(1 / small[i + 1].width, 1 / small[i + 1].height); draw(up, small[i]); }
      renderer.autoClear = true; draw(last, null);
    }
  };
}
