// Asset registry: GLB models + JSON data loaded once and shared by every scene/canvas.
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

const glbCache = new Map<string, Promise<THREE.Group>>();
const jsonCache = new Map<string, Promise<unknown>>();
export const loadGLB = (path: string) => {
	if (!glbCache.has(path)) glbCache.set(path, new GLTFLoader().loadAsync(staticFile(path)).then((g) => g.scene));
	return glbCache.get(path)!;
};
export const loadJSON = <T,>(path: string) => {
	if (!jsonCache.has(path)) jsonCache.set(path, fetch(staticFile(path)).then((r) => r.json()));
	return jsonCache.get(path)! as Promise<T>;
};
/** named meshes of a GLB as a dictionary (geometry shared, materials assigned by scenes) */
export const meshesOf = (g: THREE.Group) => {
	const out: Record<string, THREE.BufferGeometry> = {};
	g.traverse((o) => {
		const m = o as THREE.Mesh;
		if (m.isMesh) {
			m.updateMatrixWorld(true);
			const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
			geo.computeVertexNormals();
			out[m.name || o.parent?.name || 'mesh'] = geo;
		}
	});
	return out;
};
