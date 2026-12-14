// Camera rig: position path + target path + fov/roll keys, plus optional subtle handheld drift.
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {type Ease, EASE, kf, type Key, noise1, splineAt, type V3} from './anim';

export type Shot = {
	pos: Key<V3>[];
	target: Key<V3>[];
	fov?: Key<number>[];
	roll?: Key<number>[];
	ease?: Ease;
	shake?: number; // amplitude in scene units
	near?: number;
	far?: number;
};

export const poseAt = (shot: Shot, t: number) => {
	const ease = shot.ease ?? EASE.inOut;
	const pos = splineAt(t, shot.pos, ease);
	const target = splineAt(t, shot.target, ease);
	if (shot.shake) {
		const a = shot.shake;
		pos.add(new THREE.Vector3(noise1(t * 0.7, 1) * a, noise1(t * 0.6, 2) * a, noise1(t * 0.5, 3) * a * 0.5));
		target.add(new THREE.Vector3(noise1(t * 0.5, 4) * a * 0.6, noise1(t * 0.45, 5) * a * 0.6, 0));
	}
	return {pos, target, fov: shot.fov ? kf(t, shot.fov) : 35, roll: shot.roll ? kf(t, shot.roll) : 0};
};

/** Mutates the default camera synchronously during render (ThreeCanvas renders after commit). */
export const CameraRig: React.FC<{shot: Shot; t: number}> = ({shot, t}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const p = poseAt(shot, t);
	camera.position.copy(p.pos);
	camera.up.set(Math.sin(p.roll), Math.cos(p.roll), 0);
	camera.lookAt(p.target);
	camera.fov = p.fov;
	camera.near = shot.near ?? 0.05;
	camera.far = shot.far ?? 400;
	camera.updateProjectionMatrix();
	return null;
};
