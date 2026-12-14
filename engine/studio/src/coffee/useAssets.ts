import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import type * as THREE from 'three';
import {loadGLB, loadJSON, meshesOf} from '../engine/assets';
import type {MolData} from '../engine/molecules';

export type CoffeeAssets = {body: Record<string, THREE.BufferGeometry>; mols: Record<string, MolData>};
let shared: Promise<CoffeeAssets> | null = null;
const load = () =>
	(shared ??= Promise.all([loadGLB('models/body.glb'), loadJSON<Record<string, MolData>>('models/molecules.json')]).then(([g, mols]) => ({body: meshesOf(g), mols})));

export const useCoffeeAssets = () => {
	const [a, setA] = useState<CoffeeAssets | null>(null);
	const [handle] = useState(() => delayRender('coffee assets'));
	useEffect(() => {
		load().then((x) => {
			setA(x);
			continueRender(handle);
		}).catch((e) => cancelRender(e));
	}, [handle]);
	return a;
};
