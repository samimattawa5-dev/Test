// character sheet of the Christmas cut (?cut=xmas&lineup)
import { village, play } from './xmas-kit.js';
import { mk, view } from './xmas-1.js';
import { nimo, COSTUME } from './xmas-nimo.js';
export const lineup = [mk(500, 520, [], (scene, c, s) => {
  const v = village(scene), F = ['mint', 'camo', 'rolli', 'latz'].map(k => nimo(k)), G = Object.values(COSTUME).map(k => k()); F.forEach((f, i) => { f.root.position.set((i - 1.5) * .86, 0, 0); scene.add(f.root); }); G.forEach((f, i) => { f.root.position.set((i - 1) * .9, 0, 0); scene.add(f.root); });
  const q = new URLSearchParams(location.search), z = +(q.get('zoom') ?? -1), back = q.has('back');
  return b => { v(b); F.forEach((f, i) => { f.root.visible = !q.has('costume'); f.root.rotation.y = back ? 3.6 : i % 2 ? -.25 : .25; play(f, b, [[500, ['hips', 'open', 'idle', 'hips'][i], { mouth: q.get('m') || 'smile' }]]); }); G.forEach((f, i) => { f.root.visible = q.has('costume'); play(f, b, [[500, ['cheer', 'hips', 'open'][i], { mouth: 'laugh' }]]); }); const x = z >= 0 ? (z - 1.5) * .86 : 0; view(c, b, s, z >= 0 ? [[500, [x, 1.65, 1.9], [x, 1.52, 0]]] : [[500, [0, 1.4, 4.6], [0, 1.08, 0]]]); }; }, { first: true })];
