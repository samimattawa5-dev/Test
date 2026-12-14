// Keyframe toolkit shared by every project. Everything is a pure function of time (seconds),
// so any fps (30/60) renders the same motion and any single frame can be re-rendered alone.
import {Easing} from 'remotion';
import * as THREE from 'three';

export type Ease = (x: number) => number;
export const EASE = {
	inOut: Easing.bezier(0.45, 0, 0.25, 1), // cinematic default
	out: Easing.bezier(0.16, 1, 0.3, 1),
	in: Easing.bezier(0.5, 0, 0.75, 0),
	soft: Easing.bezier(0.37, 0, 0.63, 1),
	linear: (x: number) => x,
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 ramp between t0 and t1 with easing */
export const ramp = (t: number, t0: number, t1: number, ease: Ease = EASE.inOut) => ease(clamp01((t - t0) / (t1 - t0)));
/** smooth window: rises over [a,b], falls over [c,d] */
export const win = (t: number, a: number, b: number, c: number, d: number, ease: Ease = EASE.inOut) => ramp(t, a, b, ease) * (1 - ramp(t, c, d, ease));

export type Key<T> = [time: number, value: T, ease?: Ease];
/** scalar keyframes with per-segment easing (ease of the segment = ease of its end key) */
export const kf = (t: number, keys: Key<number>[]): number => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [t1, v1, e] = keys[i];
		if (t <= t1) {
			const [t0, v0] = keys[i - 1];
			return mix(v0, v1, (e ?? EASE.inOut)(clamp01((t - t0) / (t1 - t0))));
		}
	}
	return keys[keys.length - 1][1];
};

export type V3 = [number, number, number];
/** Non-uniform Catmull-Rom through keyframes (C1-continuous: the camera never stops at a key
 * unless asked). Global time is warped by `ease` so the shot eases in and out. */
export const splineAt = (t: number, keys: Key<V3>[], ease: Ease = EASE.inOut): THREE.Vector3 => {
	const n = keys.length;
	if (n === 1) return new THREE.Vector3(...keys[0][1]);
	const T0 = keys[0][0], T1 = keys[n - 1][0];
	const tt = T0 + ease(clamp01((t - T0) / (T1 - T0))) * (T1 - T0);
	let i = 0;
	while (i < n - 2 && tt > keys[i + 1][0]) i++;
	const p = (k: number) => new THREE.Vector3(...keys[Math.min(n - 1, Math.max(0, k))][1]);
	const tk = (k: number) => keys[Math.min(n - 1, Math.max(0, k))][0];
	const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
	const t0 = tk(i - 1), t1 = tk(i), t2 = tk(i + 1), t3 = tk(i + 2);
	const u = clamp01((tt - t1) / (t2 - t1 || 1));
	// tangents (time-weighted, Kochanek-Bartels with zero tension)
	const m1 = p2.clone().sub(p0).multiplyScalar((t2 - t1) / Math.max(1e-6, t2 - t0));
	const m2 = p3.clone().sub(p1).multiplyScalar((t2 - t1) / Math.max(1e-6, t3 - t1));
	if (i === 0) m1.copy(p2.clone().sub(p1)).multiplyScalar(0.5);
	if (i + 1 === n - 1) m2.copy(p2.clone().sub(p1)).multiplyScalar(0.5);
	const u2 = u * u, u3 = u2 * u;
	return p1.multiplyScalar(2 * u3 - 3 * u2 + 1)
		.add(m1.multiplyScalar(u3 - 2 * u2 + u))
		.add(p2.multiplyScalar(-2 * u3 + 3 * u2))
		.add(m2.multiplyScalar(u3 - u2));
};

/** deterministic hash noise */
export const hash = (n: number) => {
	const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};
export const rng = (seed: number) => {
	let s = seed >>> 0 || 1;
	return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};
/** smooth 1D value noise, used for handheld micro-shake and organic drift */
export const noise1 = (x: number, seed = 0) => {
	const i = Math.floor(x), f = x - i;
	const u = f * f * (3 - 2 * f);
	return mix(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
};
