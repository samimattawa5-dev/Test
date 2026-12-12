import {staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import type {Paths} from './plan';

export type HeartFrame = {apex: THREE.Vector3; axis: THREE.Vector3; len: number; bboxMin: THREE.Vector3; bboxMax: THREE.Vector3; outline: THREE.Vector3[]};
export type Assets = {heartScene: THREE.Group; thoraxScene: THREE.Group; paths: Paths; heart: HeartFrame};

const worldVerts = (o: THREE.Object3D) => {
	o.updateMatrixWorld(true);
	const out: THREE.Vector3[] = [];
	const m = o as THREE.Mesh;
	const pos = m.geometry.getAttribute('position');
	for (let i = 0; i < pos.count; i += 3) out.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
	return out;
};

// Long axis of the heart: apex (left, inferior, anterior) to the centre of the valve plane.
const heartFrame = (scene: THREE.Group): HeartFrame => {
	const get = (n: string) => scene.getObjectByName(n);
	const wall = get('wall');
	if (!wall) throw new Error('heart.glb has no "wall" mesh');
	const vw = worldVerts(wall);
	const dir = new THREE.Vector3(0.55, -0.7, 0.45).normalize();
	const apex = vw.reduce((a, b) => (b.dot(dir) > a.dot(dir) ? b : a));
	const base = new THREE.Vector3();
	let n = 0;
	for (const name of ['valve_mitral', 'valve_tricuspid', 'valve_pulmonary']) {
		const o = get(name);
		if (!o) throw new Error(`heart.glb has no "${name}" mesh`);
		for (const v of worldVerts(o)) {
			base.add(v);
			n++;
		}
	}
	base.divideScalar(n);
	const axis = base.clone().sub(apex);
	const len = axis.length();
	const box = new THREE.Box3().setFromPoints(vw);
	const outline = vw.filter((_, i) => i % 40 === 0);
	return {apex, axis: axis.normalize(), len, bboxMin: box.min, bboxMax: box.max, outline};
};

export const loadAssets = async (): Promise<Assets> => {
	const loader = new GLTFLoader();
	const [h, th, paths] = await Promise.all([
		loader.loadAsync(staticFile('models/heart.glb')),
		loader.loadAsync(staticFile('models/thorax.glb')),
		fetch(staticFile('models/paths.json')).then((r) => r.json() as Promise<Paths>),
	]);
	return {heartScene: h.scene, thoraxScene: th.scene, paths, heart: heartFrame(h.scene)};
};
