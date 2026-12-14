// 3D -> screen projection for 2D overlays (labels) using the same camera pose as the canvas.
import * as THREE from 'three';
import {poseAt, type Shot} from './camera';

export const projectPoint = (shot: Shot, t: number, p: THREE.Vector3, w: number, h: number) => {
	const pose = poseAt(shot, t);
	const cam = new THREE.PerspectiveCamera(pose.fov, w / h, shot.near ?? 0.05, shot.far ?? 400);
	cam.position.copy(pose.pos);
	cam.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0);
	cam.lookAt(pose.target);
	cam.updateMatrixWorld(true);
	cam.updateProjectionMatrix();
	const v = p.clone().project(cam);
	return {x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, visible: v.z < 1 && v.z > -1};
};
