// "Christmas bakery" cut (?cut=xmas): 134 beats per minute, the first beat of the recording sits at T0 seconds.
export { BEAT, T0 } from './xmas-kit.js';
import { part1 } from './xmas-1.js';
import { part2 } from './xmas-2.js';
import { part3 } from './xmas-3.js';
import { lineup } from './xmas-cast.js';
import { dress } from './xmas-life.js';
export const CINE = true;
export const list = new URLSearchParams(location.search).has('lineup') ? lineup : [...part1, ...part2, ...part3];
list.forEach(s => dress(s));
