// "Y & Y" (?cut=yy): 121 beats per minute, built for a one minute sound (59.98 s). One long way up: a roof on Earth, the clouds, the Moon, its dark side, the stars, and back down to the first picture.
import { tune } from './tox-kit.js'; import { VOICE } from './yy-voice.js';
import { part1 } from './yy-1.js';
import { part2 } from './yy-2.js';
import { part3 } from './yy-3.js';
import { part4 } from './yy-4.js';
export { FX } from './yy-fx.js';
export const BEAT = 60 / 121, T0 = .009, CINE = true, CARRY = 0;
tune(T0, VOICE, BEAT);
export const list = [...part1, ...part2, ...part3, ...part4];
list[0].first = true; list.at(-1).last = true;
