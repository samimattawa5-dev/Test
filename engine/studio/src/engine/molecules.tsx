// Ball-and-stick molecules from real 3D coordinates (RDKit ETKDG+MMFF, tools/molecules.py).
// Many copies render as a few InstancedMeshes (one per element + bonds) -> cheap at any count.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {atomMat} from './materials';

export type MolData = {formula: string; atoms: [string, number, number, number][]; bonds: [number, number, number][]};
export type MolInstance = {pos: THREE.Vector3; quat: THREE.Quaternion; scale: number; visible?: number};
export type Palette = Record<string, [color: string, emissive: string, ei?: number]>;

const RADIUS: Record<string, number> = {C: 0.34, N: 0.32, O: 0.32, H: 0.2};
const sphereGeo = new THREE.IcosahedronGeometry(1, 3);
const bondGeo = new THREE.CylinderGeometry(0.09, 0.09, 1, 10, 1, true);

export const Molecules: React.FC<{id: string; mol: MolData; instances: MolInstance[]; palette: Palette; castShadow?: boolean}> = ({id, mol, instances, palette}) => {
	const elements = useMemo(() => [...new Set(mol.atoms.map((a) => a[0]))], [mol]);
	const meshes = useMemo(() => {
		const out: Record<string, THREE.InstancedMesh> = {};
		for (const el of elements) {
			const n = mol.atoms.filter((a) => a[0] === el).length * instances.length;
			const p = palette[el] ?? palette.C;
			out[el] = new THREE.InstancedMesh(sphereGeo, atomMat(`${id}:${el}`, p[0], p[1], p[2]), Math.max(1, n));
		}
		const pb = palette.bond ?? ['#cfd6e0', '#111111'];
		out.bond = new THREE.InstancedMesh(bondGeo, atomMat(`${id}:bond`, pb[0], pb[1], pb[2] ?? 0.2), Math.max(1, mol.bonds.length * 2 * instances.length));
		for (const m of Object.values(out)) m.frustumCulled = false;
		return out;
	}, [id, mol, elements, instances.length, palette]);

	// per-frame matrices (pure function of the instance transforms passed for this frame)
	const counters: Record<string, number> = {};
	const M = new THREE.Matrix4(), L = new THREE.Matrix4(), S = new THREE.Matrix4(), Q = new THREE.Quaternion();
	const up = new THREE.Vector3(0, 1, 0);
	for (const inst of instances) {
		const vis = inst.visible ?? 1;
		const W = new THREE.Matrix4().compose(inst.pos, inst.quat, new THREE.Vector3(1, 1, 1).multiplyScalar(inst.scale * vis));
		mol.atoms.forEach(([el, x, y, z]) => {
			const r = RADIUS[el] ?? 0.3;
			L.compose(new THREE.Vector3(x, y, z), Q.identity(), new THREE.Vector3(r, r, r));
			M.multiplyMatrices(W, L);
			const i = (counters[el] = (counters[el] ?? -1) + 1);
			meshes[el].setMatrixAt(i, M);
		});
		for (const [a, b, order] of mol.bonds) {
			const A = new THREE.Vector3(...mol.atoms[a].slice(1) as [number, number, number]);
			const B = new THREE.Vector3(...mol.atoms[b].slice(1) as [number, number, number]);
			const d = B.clone().sub(A), len = d.length();
			Q.setFromUnitVectors(up, d.clone().normalize());
			const side = new THREE.Vector3(1, 0, 0).applyQuaternion(Q).multiplyScalar(0.11);
			const offs = order >= 1.5 ? [side, side.clone().negate()] : [new THREE.Vector3()];
			for (const o of offs) {
				L.compose(A.clone().add(B).multiplyScalar(0.5).add(o), Q, new THREE.Vector3(order >= 1.5 ? 0.75 : 1, len, order >= 1.5 ? 0.75 : 1));
				M.multiplyMatrices(W, L);
				const i = (counters.bond = (counters.bond ?? -1) + 1);
				meshes.bond.setMatrixAt(i, M);
			}
		}
	}
	S.makeScale(0, 0, 0);
	for (const [k, m] of Object.entries(meshes)) {
		const used = (counters[k] ?? -1) + 1;
		for (let i = used; i < m.count; i++) m.setMatrixAt(i, S);
		m.instanceMatrix.needsUpdate = true;
	}
	return (
		<group>
			{Object.entries(meshes).map(([k, m]) => (
				<primitive key={k} object={m} />
			))}
		</group>
	);
};

export const CAFFEINE: Palette = {C: ['#e7b04a', '#7a4a00', 0.55], N: ['#f6dc9a', '#6a4a10', 0.45], O: ['#ff9a4a', '#6a2800', 0.4], H: ['#fff4dc', '#3a3020', 0.25], bond: ['#f2d79a', '#4a3200', 0.35]};
export const ADENOSINE: Palette = {C: ['#4a8dff', '#0b2f8a', 0.6], N: ['#a8d4ff', '#0d3a7a', 0.5], O: ['#7fe0ff', '#0a4a6a', 0.45], H: ['#e8f2ff', '#1a2a4a', 0.25], bond: ['#b9d6ff', '#0a2a5a', 0.35]};
