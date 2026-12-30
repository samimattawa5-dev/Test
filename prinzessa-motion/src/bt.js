// "Benzin" in words only (?cut=benzinwort): no figures, only letters, shapes and effects in black, white and red. Same sound and beats as ?cut=benzin.
import { part1 } from './bt-1.js'; import { part2 } from './bt-2.js'; import { part3 } from './bt-3.js'; import { part4 } from './bt-4.js'; import { studio, makeFrame } from './bt-fx.js'; import { BEAT, T0 } from './bt-kit.js';
export { BEAT, T0, makeFrame };
export const LINEAR = true, FX = { studio }, BLOOM = { threshold: 1.02, strength: .5, radius: .6 };
export const list = [...part1, ...part2, ...part3, ...part4];
