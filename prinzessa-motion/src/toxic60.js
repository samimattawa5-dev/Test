// "Red night, one minute" (?cut=toxic60): 96 beats per minute; built for a 60 s sound (96 beats).
import { tune } from './tox-kit.js'; import { VOICE } from './t60-voice.js';
import { part1 } from './t60-1.js';
import { part2 } from './t60-2.js';
import { part3 } from './t60-3.js';
import { part4 } from './t60-4.js';
export const BEAT = .625, T0 = -.064, CINE = true, CARRY = .42;
tune(T0, VOICE);
export const list = [...part1, ...part2, ...part3, ...part4];
