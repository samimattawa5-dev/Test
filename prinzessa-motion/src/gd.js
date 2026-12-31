// "Ich glaub dir nicht" (?cut=glaub): the summer is a film set; every "nicht" makes a piece of scenery fall over.
import { part6 } from './gd-6.js'; import { part5 } from './gd-5.js'; import { part4 } from './gd-4.js'; import { part1 } from './gd-1.js'; import { part2 } from './gd-2.js'; import { part3 } from './gd-3.js'; import { Sun, studio, makeFrame } from './gd-fx.js'; import { BEAT, T0 } from './gd-kit.js';
export { BEAT, T0, makeFrame };
export const LINEAR = true, FX = { studio }, PASS = Sun, BLOOM = { threshold: .98, strength: .5, radius: .65 };
export const list = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6];
