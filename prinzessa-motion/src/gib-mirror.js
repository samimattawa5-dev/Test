// Polished floors: the scene is drawn once more from below at a third of the size, blurred a little and laid over the floor.
import { THREE, mesh, std } from './util.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
const RES = +(new URLSearchParams(location.search).get('w') || 1440);
/** turns a flat floor mesh (plane, lying) into a polished one. k: strength, blur: 0 sharp .. 3 soft */
export function polish(floor, { k = .75, blur = 1.6, base = .24 } = {}) {
  const w = Math.max(96, Math.round(RES / 2.6)), r = new Reflector(floor.geometry, { textureWidth: w, textureHeight: Math.round(w * .75), multisample: 0, clipBias: .002 }), rt = r.getRenderTarget(), T = r.material.uniforms.textureMatrix.value, m = floor.material; rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
  const U = { tRf: { value: rt.texture }, uTm: { value: T }, uK: { value: k }, uBl: { value: blur }, uPx: { value: 1 / w }, uBs: { value: base } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTm; varying vec4 vRf;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vRf = uTm * vec4(position, 1.0);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRf; uniform float uK, uBl, uPx, uBs; varying vec4 vRf;').replace('#include <opaque_fragment>', `{ vec2 ru = vRf.xy / vRf.w; float fr = uBs + (1. - uBs) * pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.4), px = uPx * exp2(uBl); vec3 rf = vec3(0.); for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .4; rf += min(textureLod(tRf, ru + vec2(cos(a), sin(a)) * px, uBl).rgb, vec3(3.)); } rf /= 6.; outgoingLight = mix(outgoingLight, outgoingLight * .50 + rf * 1.05, clamp(uK * fr, 0., 1.)); }
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'gibpolish' + (m.map ? 1 : 0);
  r.material.dispose(); r.material = m; r.position.copy(floor.position); r.rotation.copy(floor.rotation); r.scale.copy(floor.scale); r.receiveShadow = true; r.castShadow = false; r.frustumCulled = false; return r;
}
export const shiny = (scene, col = '#14060a', r = .14, w = 40, o = {}) => { const m = polish(mesh(new THREE.PlaneGeometry(w, w), std(col, Math.max(r, .2), .1, { envMapIntensity: .8 }), [0, 0, 0], [-Math.PI / 2, 0, 0]), { k: .95, ...o }); scene.add(m); return m; };
