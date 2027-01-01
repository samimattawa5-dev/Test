// "Was hast du mit mir gemacht" (?cut=marmor): a walk through a marble museum. He was a cold statue, she knocked the stone off him.
import { part1 } from './mm-1.js'; import { part2 } from './mm-2.js'; import { part3 } from './mm-3.js'; import { part4 } from './mm-4.js'; import { Sun, gallery, makeFrame } from './mm-fx.js'; import { BEAT, T0 } from './mm-kit.js';
export { BEAT, T0, makeFrame };
export const LINEAR = true, FX = { studio: gallery }, PASS = Sun, BLOOM = { threshold: .98, strength: .42, radius: .6 };
export const list = [...part1, ...part2, ...part3, ...part4];
