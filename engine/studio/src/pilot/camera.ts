import {Easing, interpolate} from 'remotion';
import * as THREE from 'three';
import type {Plan} from './plan';

// Canvas is 1080x1920; the view is shifted so the heart sits above the caption area.
export const VIEW_SHIFT = 230;
export const SAFE = {x0: 80, x1: 930, y0: 230, y1: 1480};

type Pose = {az: number; el: number; dist: number; tx: number; ty: number; tz: number; fov: number};

// Camera keyframes are tied to the narration: one camera move per spoken phrase.
export const cameraPose = (t: number, plan: Plan): Pose => {
	const ph = Object.fromEntries(plan.phrases.map((p) => [p.id, p]));
	const k = [0, ph.pump.startMs / 1000 - 0.15, ph.fill.startMs / 1000 - 0.15, plan.durationMs / 1000 + 0.3];
	const ease = Easing.bezier(0.45, 0, 0.25, 1);
	const o = {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
	const key = (v: number[]) => interpolate(t, [k[0], k[1], k[2], k[3]], v, o);
	return {
		az: key([-26, -10, 30, 14]),
		el: key([0, 4, 12, 6]),
		dist: key([100, 74, 70, 150]),
		tx: key([0, 0, -0.6, 0]),
		ty: key([1.5, 1.5, 3.5, -2]),
		tz: key([0, 0, -1, -2]),
		fov: 30,
	};
};

export const makeCamera = (t: number, plan: Plan, width: number, height: number, cam?: THREE.PerspectiveCamera) => {
	const c = cam ?? new THREE.PerspectiveCamera(30, width / height, 0.5, 600);
	const p = cameraPose(t, plan);
	const az = (p.az * Math.PI) / 180;
	const el = (p.el * Math.PI) / 180;
	c.fov = p.fov;
	c.aspect = width / height;
	c.near = 0.5;
	c.far = 600;
	c.position.set(p.tx + p.dist * Math.sin(az) * Math.cos(el), p.ty + p.dist * Math.sin(el), p.tz + p.dist * Math.cos(az) * Math.cos(el));
	c.up.set(0, 1, 0);
	c.lookAt(p.tx, p.ty, p.tz);
	c.setViewOffset(width, height, 0, (VIEW_SHIFT * height) / 1920, width, height);
	c.updateProjectionMatrix();
	c.updateMatrixWorld(true);
	return c;
};

export const project = (v: THREE.Vector3, c: THREE.Camera, width: number, height: number) => {
	const q = v.clone().project(c);
	return {x: ((q.x + 1) / 2) * width, y: ((1 - q.y) / 2) * height, behind: q.z > 1};
};
