// "Pink night" (?cut=gib): 98 beats per minute, built for a one minute sound (60.46 s). A self-confident star, her poodle and the doorman who gets everything.
import { tune } from './tox-kit.js'; import { VOICE } from './gib-voice.js';
import { part1 } from './gib-1.js';
import { part2 } from './gib-2.js';
import { part3 } from './gib-3.js';
import { part4 } from './gib-4.js';
export const BEAT = 60 / 98, T0 = -.4751, CINE = true, CARRY = .42;
tune(T0, VOICE, BEAT);
export const list = [...part1, ...part2, ...part3, ...part4];
