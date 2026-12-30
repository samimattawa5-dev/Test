// "Benzin" in red light (?cut=benzinlicht): the scenes of ?cut=benzinmix in a dark red room. Red beams make things red, people keep their own colours and get a red edge.
import { list as MIX } from './bm.js'; import { makeFrame } from './bt-fx.js'; import { BEAT, T0, THREE, clamp, lerp, prog, smooth, R, W } from './bt-kit.js'; import { glow, Rays, studio, whiten } from './bl-light.js';
export { BEAT, T0, makeFrame };
export const LINEAR = true, CAP = 1.9, FX = { studio }, PASS = Rays, BLOOM = { threshold: 1.02, strength: .5, radius: .6 };
const shot = { ink: W, dot: W }, dark = { k: 0 }, red = { k: 0, lines: .8 };
/** white pool of light on the red wall: place, size, stretch */
const pool = (x, y, r, el = 1.25, o = {}) => ({ k: 1, core: [x, y, r, r + .08], el, shot, ...o });
/** the pool opens until the whole wall is white (or everything belongs to the next picture) */
const open = (a, z, C, big = 4) => b => { const u = smooth(prog(b, a, z)); return { core: [C[0], C[1], lerp(C[2], big, u), lerp(C[2], big, u) + .08] }; };
/** the map lies in red light, the way glows white */
const map = sc => { sc.fog = new THREE.Fog('#160104', 13, 30); sc.traverse(o => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.isMeshLambertMaterial) o.material.color.set('#760612'); if (o.isMesh && !o.isInstancedMesh && o.material.isMeshBasicMaterial && ['BoxGeometry', 'CylinderGeometry'].includes(o.geometry.type)) o.material.color.set('#ffffff').multiplyScalar(1.05); }); whiten()(sc); };
/** one line per scene, in the order of the film */
const LIGHT = [
  { ...dark, from: [0, .25], lines: .5 },                                                                   // NACHT
  { k: 1, rig: 'fan', shot, fix: whiten(), rays: .9, from: [.3, .3] },                                      // SCHRITTE
  { ...dark, rig: 'cross', rays: .6, from: [0, .35] },                                                      // WACH!
  { ...dark, air: .62, wall: 8.6, key: .85, rays: .45, spots: [[[-5, 6, 7], [-1.6, -.4, 0], .26, 9], [[5, 6, 7], [2.0, -.6, 0], .26, 9]] }, // LEBEN
  pool(0, .02, .74, 1.12, { rig: 'cross', run: b => { const u = smooth(prog(b, 15.35, 15.8)); return { core: [0, .02, lerp(.74, .80, u), lerp(.82, .88, u)], el: lerp(1.12, 1.95, u) }; } }),                                                                // CUP
  { ...red, rays: .5, from: [0, .1] },                                                                      // MOM
  pool(.05, .02, .80, 1.22),                                                                                // TOCHTER
  { ...dark, rig: 'top', rays: .9, from: [0, .1] },                                                         // NICHT VERLIEREN
  pool(.18, .10, .72, 1.45, { rig: 'left' }),                                                               // BÄLLE
  { ...red, rig: 'left' },                                                                                  // GEFLANKT
  { ...dark, rig: 'fan', from: [0, .4] },                                                                   // KOPFBALL
  pool(0, .34, .62, 1.75, { rig: 'stage' }),                                                                // SPURLOS
  { ...dark, shot: { ink: R, dot: R }, bw: 1.0, dark: .55, rig: [[-1.30, .36, .13, 1.2, .06, .5], [-.72, .16, .10, 1.0, -.08, .6], [1.25, -.5, .15, 1, -.10, .5], [.62, -.2, .10, .8, .08, .6]], rays: .5 },                                                  // STREITEN
  { ...red, rig: 'top' },                                                                                   // 8 bis 2
  { ...dark, air: .50, wall: 9.5, key: .9, spots: [[[-5, 7, 8], [-1.8, 0, 0], .26, 4], [[5, 7, 8], [1.8, .6, 0], .26, 4]] }, // NACHBARN
  { k: .92, dark: .4, core: [0, .38, .34, .95], el: 2.7, rig: 'cross', rays: .6, from: [0, .35] },             // POLIZEI
  pool(0, .36, .60, 1.70, { rig: 'cross' }),                                                                // WEH? VIELLEICHT
  { ...dark, dark: .2, bw: 0, rig: 'cross', rays: .5 },                                                     // FEST
  { ...dark, rig: 'cross', from: [0, .1] },                                                                 // BENZ
  { k: 1, rig: 'fan', shot, fix: whiten(4), rays: .8, from: [0, .5], lines: .5 },                           // GANG
  { ...red, rig: 'cross', rays: .7, from: [0, .3] },                                                        // FAN
  { ...dark, dark: .7, rig: 'right', rays: .5 },                                                    // GEWISSEN GEKÄMPFT
  pool(0, .42, .55, 1.80, { rig: 'stage', run: b => ({ k: b < 63.5 ? 1 : 0, ...(b < 63.5 ? {} : { core: [0, 0, 0, 0] }) }) }), // NORMAL FREMD
  { ...dark, rig: 'cross', from: [0, .25] },                                                                // Regen
  { ...dark, rig: 'stage', from: [0, .2] },                                                                 // LEID
  pool(0, .0, .86, 1.30, { rig: 'cross', run: b => b > 74.9 ? open(74.9, 75.45, [0, 0, .86])(b) : {} }),     // SORRY VERZIEHEN
  { ...red, rig: 'fan', lines: 0 },                                                                         // VERDIENT
  { ...dark, rays: .8, dark: .7 },                                                                          // WEG
  pool(0, .06, .80, 1.45, { rig: 'stage' }),                                                                // DABEI
  { k: 1, air: .40, rig: 'cross', shot, fix: map, key: .9, amb: .9, spots: [[[-7, 12, 6], [-3, 0, 1], .34, 3.5], [[8, 12, 4], [3, 0, -1], .34, 3.5]] }, // GEGEND
  { ...red, lines: 0, dark: .2, rig: 'cross', rays: .5, from: [0, -.4] },                                   // RIECHT
  { ...dark, rig: 'stage', from: [0, .1] },                                                                 // BENZIN
  { ...dark, dark: .35, bw: 0, rig: 'cross', rays: .4 },                                                    // WIE?
  pool(0, .16, .66, 1.60, { rig: 'cross', run: b => b > 98.9 ? open(98.9, 99.45, [0, .16, .66], 3)(b) : {} }), // WIESO? AUF
  { ...dark, from: [0, .25], lines: .5 },                                                                   // letztes Bild
];
export const list = MIX.map((s, i) => glow(s, LIGHT[i]));
