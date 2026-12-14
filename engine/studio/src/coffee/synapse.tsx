// Synapse world (S5b, S6, S8): post-synaptic membrane (lipid bilayer cross-section), adenosine
// receptors (7-transmembrane GPCR cartoon), adenosine (blue) and caffeine (gold) molecules with
// real RDKit geometry. Simplified educational model: scale of molecules exaggerated ~1.5x.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EASE, mix, noise1, ramp, rng} from '../engine/anim';
import {tissue} from '../engine/materials';
import {ADENOSINE, CAFFEINE, type MolData, type MolInstance, Molecules} from '../engine/molecules';

// ---------- layout ----------
export const RECEPTORS: [number, number][] = [
	[-2.25, 2.0], [2.25, 2.0], [-7.4, -0.4], [7.2, -1.2], [-3.2, -4.4], [3.6, -5.6], [0.1, -1.6], [-10.6, -4.8], [10.8, -6.0], [-6.2, -9.2], [7.0, -10.2],
];
export const pocket = (r: number) => new THREE.Vector3(RECEPTORS[r][0], 1.05, RECEPTORS[r][1]);
const MEM_X = 15, MEM_Z0 = -14, MEM_Z1 = 4, THICK = 4;

// ---------- schedule (pure functions of time) ----------
type Bind = {r: number; t0: number; t1: number};
type Lig = {kind: 'A' | 'C'; seed: number; appear: number; binds: Bind[]};
const R = rng(11);
const ligands: Lig[] = [];
// adenosine accumulates over the "day" (S5) and binds receptors
const aBindT = [20.9, 21.5, 21.9, 22.4, 22.8, 23.1, 23.4, 23.7, 24.0, 24.2, 24.4];
const cBindT = [25.9, 999, 26.4, 26.9, 27.3, 27.7, 26.15, 28.1, 28.4, 28.7, 29.0]; // receptor 1 = comparison "caffeine", receptor 0 keeps adenosine
cBindT[1] = 25.6;
const cLeaveT = [999, 38.3, 39.1, 38.8, 40.0, 39.5, 40.6, 41.3, 41.9, 999, 42.4]; // S8: caffeine unbinds gradually (not all)
for (let r = 0; r < RECEPTORS.length; r++) {
	const aLeave = r === 0 ? 999 : cBindT[r] - 0.55; // natural dissociation frees the pocket
	ligands.push({kind: 'A', seed: 100 + r, appear: aBindT[r] - 1.6, binds: [{r, t0: aBindT[r] - 1.0, t1: aLeave}]});
	if (cBindT[r] < 900) ligands.push({kind: 'C', seed: 300 + r, appear: 24.5 + R() * 0.9, binds: [{r, t0: cBindT[r] - 0.9, t1: cLeaveT[r]}]});
	// a second adenosine re-binds once caffeine has left (S8)
	if (cLeaveT[r] < 900) ligands.push({kind: 'A', seed: 500 + r, appear: 36.5, binds: [{r, t0: cLeaveT[r] + 0.5, t1: 999}]});
}
// free-floating extras for density
for (let i = 0; i < 26; i++) ligands.push({kind: 'A', seed: 700 + i, appear: 19.2 + i * 0.17, binds: []});
for (let i = 0; i < 18; i++) ligands.push({kind: 'C', seed: 900 + i, appear: 24.6 + i * 0.08, binds: []});

const drift = (seed: number, t: number) => {
	const s = seed * 1.37;
	const x = noise1(t * 0.11 + s, 1) * 10.5;
	const z = noise1(t * 0.09 + s, 2) * 8 - 3;
	const y = 4.6 + noise1(t * 0.13 + s, 3) * 3.4;
	return new THREE.Vector3(x, y, z);
};
/** caffeine level 0..1 for time-lapse fades (S8): decreases gradually */
export const caffeineLevel = (t: number) => ramp(t, 24.4, 26, EASE.out) * (1 - 0.72 * ramp(t, 37.8, 43, EASE.soft));

/** bound state of receptor r at time t: {a: adenosine occupancy, c: caffeine occupancy} */
export const occupancy = (r: number, t: number) => {
	let a = 0, c = 0;
	for (const l of ligands)
		for (const b of l.binds)
			if (b.r === r) {
				const w = ramp(t, b.t0 + 0.6, b.t0 + 1.0, EASE.soft) * (1 - ramp(t, b.t1, b.t1 + 0.4));
				if (l.kind === 'A') a = Math.max(a, w);
				else c = Math.max(c, w);
			}
	return {a, c};
};

const ligandPose = (l: Lig, t: number): MolInstance => {
	let pos = drift(l.seed, t);
	const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(t * 0.5 + l.seed, t * 0.37 + l.seed * 2, t * 0.21));
	for (const b of l.binds) {
		const inn = ramp(t, b.t0, b.t0 + 1.0, EASE.inOut);
		const out = ramp(t, b.t1, b.t1 + 1.6, EASE.inOut);
		const w = inn * (1 - out);
		if (w > 0) {
			const p = pocket(b.r).add(new THREE.Vector3(noise1(t * 2, l.seed) * 0.05, noise1(t * 2.3, l.seed + 1) * 0.05, 0));
			pos = pos.lerp(p, w);
			q.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, l.seed, 0)), w);
		}
	}
	// appear: drift in from above the cleft (no popping)
	const ap = ramp(t, l.appear, l.appear + 1.4, EASE.out);
	pos.y += (1 - ap) * 9;
	// time-lapse (S8): part of the free caffeine diffuses away
	let vis = ap;
	if (l.kind === 'C' && l.binds.length === 0) vis *= 1 - ramp(t, 38 + (l.seed % 7) * 0.6, 39 + (l.seed % 7) * 0.6);
	return {pos, quat: q, scale: 0.15, visible: vis};
};

// receptor colour = state: blue glow when adenosine signals, warm/dim when caffeine blocks
const tintReceptor = (m: THREE.MeshPhysicalMaterial, base: THREE.MeshPhysicalMaterial, o: {a: number; c: number}) => {
	m.onBeforeCompile = base.onBeforeCompile;
	m.emissive.set('#000000').lerp(new THREE.Color('#2f6dff'), o.a * 0.9).add(new THREE.Color('#5a3a10').multiplyScalar(o.c * 0.8));
	m.emissiveIntensity = 1;
	m.color.set('#8f7bd6').lerp(new THREE.Color('#8a7f8f'), o.c * 0.6);
	return m;
};

// ---------- geometry ----------
class Helix extends THREE.Curve<THREE.Vector3> {
	constructor(private L: number, private turns: number, private r: number) {
		super();
	}
	getPoint(u: number, target = new THREE.Vector3()) {
		const a = u * this.turns * Math.PI * 2;
		return target.set(Math.cos(a) * this.r, u * this.L - this.L / 2, Math.sin(a) * this.r);
	}
}
const receptorGeometry = () => {
	const parts: THREE.BufferGeometry[] = [];
	const tops: THREE.Vector3[] = [], bots: THREE.Vector3[] = [];
	for (let k = 0; k < 7; k++) {
		const ang = (k / 7) * Math.PI * 2;
		const L = 4.9 + (k % 3) * 0.2;
		const g = new THREE.TubeGeometry(new Helix(L, 7.2, 0.27), 220, 0.115, 7, false);
		const tilt = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(Math.cos(ang + 1.2), 0, Math.sin(ang + 1.2)), 0.2);
		const yoff = -1.75 + (k % 2) * 0.15;
		const m = new THREE.Matrix4().makeTranslation(Math.cos(ang) * 1.3, yoff, Math.sin(ang) * 1.3).multiply(tilt);
		g.applyMatrix4(m);
		parts.push(g);
		tops.push(new THREE.Vector3(0, L / 2, 0).applyMatrix4(m));
		bots.push(new THREE.Vector3(0, -L / 2, 0).applyMatrix4(m));
	}
	// loops alternate extracellular (top) / intracellular (bottom)
	for (let k = 0; k < 6; k++) {
		const top = k % 2 === 1;
		const a = top ? tops[k] : bots[k], b = top ? tops[k + 1] : bots[k + 1];
		const mid = a.clone().add(b).multiplyScalar(0.5);
		mid.add(new THREE.Vector3(mid.x, 0, mid.z).normalize().multiplyScalar(0.6)).add(new THREE.Vector3(0, top ? 0.7 : -0.7, 0));
		parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, mid, b]), 30, 0.1, 6, false));
	}
	// N-terminus (extracellular) and C-terminus (intracellular)
	parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([tops[0], tops[0].clone().add(new THREE.Vector3(0.6, 0.9, 0.4)), tops[0].clone().add(new THREE.Vector3(1.4, 0.6, 1.1))]), 30, 0.1, 6, false));
	parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([bots[6], bots[6].clone().add(new THREE.Vector3(-0.4, -0.9, 0.5)), bots[6].clone().add(new THREE.Vector3(-1.3, -1.3, 0.2))]), 30, 0.1, 6, false));
	return mergeGeometries(parts.map((p) => p.toNonIndexed()));
};

const lipidLayout = () => {
	const heads: THREE.Vector3[] = [];
	const r = rng(5);
	const sp = 0.5;
	for (let x = -MEM_X; x <= MEM_X; x += sp)
		for (let z = MEM_Z0; z <= MEM_Z1; z += sp * 0.88) {
			const px = x + (r() - 0.5) * 0.18 + ((Math.round(z / (sp * 0.88)) % 2) * sp) / 2, pz = z + (r() - 0.5) * 0.16;
			if (RECEPTORS.some(([rx, rz]) => (px - rx) ** 2 + (pz - rz) ** 2 < 1.95 ** 2)) continue;
			heads.push(new THREE.Vector3(px, 0, pz));
		}
	return heads;
};
export const membraneY = (x: number, z: number) => 0.18 * Math.sin(x * 0.31 + z * 0.17) + 0.12 * Math.sin(z * 0.45 - x * 0.12);

// ---------- background neurons ----------
const neuronGeometry = (seed: number) => {
	const r = rng(seed);
	const parts: THREE.BufferGeometry[] = [];
	const soma = new THREE.IcosahedronGeometry(2.2, 4);
	const p = soma.getAttribute('position');
	for (let i = 0; i < p.count; i++) {
		const v = new THREE.Vector3().fromBufferAttribute(p, i);
		v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 2.1 + seed) * Math.cos(v.y * 1.7) + 0.1 * Math.sin(v.z * 3.1));
		p.setXYZ(i, v.x, v.y, v.z);
	}
	parts.push(soma.toNonIndexed());
	const branch = (o: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
		const pts = [o.clone()];
		const d = dir.clone();
		let q = o.clone();
		for (let i = 0; i < 6; i++) {
			d.add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.6)).normalize();
			q = q.clone().add(d.clone().multiplyScalar(len / 6));
			pts.push(q);
		}
		parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, rad, 6, false).toNonIndexed());
		if (depth > 0) for (let k = 0; k < 2; k++) branch(q, d.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5)), len * 0.65, rad * 0.62, depth - 1);
	};
	for (let k = 0; k < 6; k++) {
		const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
		branch(dir.clone().multiplyScalar(1.8), dir, 9 + r() * 5, 0.42, 2);
	}
	return mergeGeometries(parts);
};

const NEURONS: {pos: THREE.Vector3; rot: number; s: number; seed: number}[] = [
	{pos: new THREE.Vector3(-30, 6, -62), rot: 0.4, s: 1.6, seed: 3},
	{pos: new THREE.Vector3(26, 9, -70), rot: 1.4, s: 1.8, seed: 4},
	{pos: new THREE.Vector3(-4, 3, -90), rot: 2.1, s: 2.2, seed: 6},
	{pos: new THREE.Vector3(44, -4, -60), rot: 0.9, s: 1.5, seed: 8},
	{pos: new THREE.Vector3(-48, -6, -78), rot: 2.7, s: 1.7, seed: 9},
];

export type SynapseData = {mols: Record<string, MolData>};

export const SynapseWorld: React.FC<{t: number; mols: Record<string, MolData>; mood: number}> = ({t, mols, mood}) => {
	const geo = useMemo(() => {
		const heads = lipidLayout();
		const headGeo = new THREE.IcosahedronGeometry(0.2, 1);
		const tailGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.55, 5, 1, true);
		const top = new THREE.InstancedMesh(headGeo, tissue('lipidTop', {color: '#e6a8b8', sss: '#ff8fb0', sssStrength: 0.5, roughness: 0.32, clearcoat: 0.8}), heads.length);
		const bot = new THREE.InstancedMesh(headGeo, tissue('lipidBot', {color: '#b98fb4', sss: '#c08fff', sssStrength: 0.4, roughness: 0.38}), heads.length);
		const tails = new THREE.InstancedMesh(tailGeo, tissue('lipidTail', {color: '#f1d9a8', sss: '#ffd28a', sssStrength: 0.4, roughness: 0.55, clearcoat: 0.2}), heads.length * 4);
		const m = new THREE.Matrix4();
		heads.forEach((h, i) => {
			const y = membraneY(h.x, h.z);
			top.setMatrixAt(i, m.makeTranslation(h.x, y, h.z));
			bot.setMatrixAt(i, m.makeTranslation(h.x, y - THICK, h.z));
			for (let k = 0; k < 2; k++) {
				const dx = (k - 0.5) * 0.12;
				tails.setMatrixAt(i * 4 + k, m.makeTranslation(h.x + dx, y - 1.0, h.z));
				tails.setMatrixAt(i * 4 + 2 + k, m.makeTranslation(h.x + dx, y - THICK + 1.0, h.z));
			}
		});
		const receptor = receptorGeometry();
		const neurons = NEURONS.map((n) => neuronGeometry(n.seed));
		// presynaptic terminal: large curved membrane above the cleft, with vesicles
		const pre = new THREE.SphereGeometry(40, 96, 48, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38);
		const vesicles = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), tissue('vesicle', {color: '#9fb6ff', sss: '#9fd0ff', sssStrength: 0.6, opacity: 0.55, roughness: 0.1}), 40);
		const vr = rng(21);
		for (let i = 0; i < 40; i++) {
			const s = 0.8 + vr() * 0.7;
			vesicles.setMatrixAt(i, m.compose(new THREE.Vector3((vr() - 0.5) * 34, 15.5 + vr() * 6, -4 - vr() * 22), new THREE.Quaternion(), new THREE.Vector3(s, s, s)));
		}
		return {top, bot, tails, receptor, neurons, pre, vesicles};
	}, []);

	const ligs = ligands.map((l) => ({l, pose: ligandPose(l, t)}));
	const A = ligs.filter((x) => x.l.kind === 'A' && t > x.l.appear - 0.1).map((x) => x.pose);
	const C = ligs.filter((x) => x.l.kind === 'C' && t > x.l.appear - 0.1).map((x) => x.pose);
	const recMats = useMemo(() => RECEPTORS.map(() => tissue('receptor', {color: '#8f7bd6', sss: '#b8a0ff', sssStrength: 0.55, roughness: 0.3, clearcoat: 0.9}).clone() as THREE.MeshPhysicalMaterial), []);
	const base = tissue('receptor', {color: '#8f7bd6', sss: '#b8a0ff', sssStrength: 0.55, roughness: 0.3, clearcoat: 0.9});

	return (
		<group>
			{/* lights */}
			<ambientLight intensity={0.25} color="#8fa6ff" />
			<hemisphereLight args={['#bcd2ff', '#3a1830', 0.55]} />
			<directionalLight position={[8, 22, 14]} intensity={mix(2.4, 1.5, mood)} color={new THREE.Color('#fff1e0').lerp(new THREE.Color('#bcd0ff'), mood)} />
			<pointLight position={[-14, 6, 10]} intensity={60} distance={60} color="#4a7dff" />
			<pointLight position={[14, 4, 8]} intensity={48} distance={60} color="#ff9a4a" />
			<pointLight position={[0, -7, 8]} intensity={30} distance={30} color="#7a3cff" />
			{/* membrane bilayer cross-section */}
			<primitive object={geo.top} />
			<primitive object={geo.bot} />
			<primitive object={geo.tails} />
			{/* cytoplasm below: dark volume face */}
			<mesh position={[0, -THICK - 6, -5]}>
				<boxGeometry args={[MEM_X * 2 + 2, 11, 19]} />
				<meshStandardMaterial color="#1a0d24" roughness={0.9} />
			</mesh>
			{/* receptors with activation glow and downward signal pulses */}
			{RECEPTORS.map(([x, z], r) => {
				const o = occupancy(r, t);
				const pulsePhase = (t * 1.15 + r * 0.37) % 1;
				return (
					<group key={r} position={[x, membraneY(x, z) - 0.3, z]} rotation={[0, r * 1.7, 0]}>
						<mesh geometry={geo.receptor} material={tintReceptor(recMats[r], base, o)} />
						{/* activation core */}
						<mesh position={[0, -0.6, 0]}>
							<cylinderGeometry args={[0.85, 0.85, 4.4, 24, 1, true]} />
							<meshBasicMaterial color={new THREE.Color('#3f8cff').multiplyScalar(2.2)} transparent opacity={0.22 * o.a} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
						</mesh>
						{/* caffeine-blocked: warm rim, no signal */}
						<mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
							<torusGeometry args={[1.75, 0.05, 8, 64]} />
							<meshBasicMaterial color={new THREE.Color('#ffb54a').multiplyScalar(1.8)} transparent opacity={0.45 * o.c} depthWrite={false} toneMapped={false} />
						</mesh>
						{/* signal pulse travelling into the cell (only when adenosine is bound) */}
						<mesh position={[0, -1.2 - pulsePhase * 5.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={1 + pulsePhase * 1.6}>
							<torusGeometry args={[1.3, 0.07, 8, 56]} />
							<meshBasicMaterial color={new THREE.Color('#5aa2ff').multiplyScalar(2.5)} transparent opacity={o.a * (1 - pulsePhase) * 0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
						</mesh>
					</group>
				);
			})}
			<Molecules id="aden" mol={mols.adenosine} instances={A} palette={ADENOSINE} />
			<Molecules id="caff" mol={mols.caffeine} instances={C} palette={CAFFEINE} />
			{/* presynaptic terminal */}
			<mesh geometry={geo.pre} position={[0, 52, -8]} material={tissue('pre', {color: '#2c1d44', sss: '#7a5ab8', sssStrength: 0.35, roughness: 0.3, clearcoat: 0.8, opacity: 0.7, side: THREE.DoubleSide})} />
			<primitive object={geo.vesicles} />
			{/* background neurons with travelling sparks */}
			{NEURONS.map((n, i) => (
				<group key={i} position={n.pos} rotation={[n.rot * 0.3, n.rot, 0]} scale={n.s}>
					<mesh geometry={geo.neurons[i]} material={tissue('neuron', {color: '#5a6fd6', sss: '#8fb0ff', sssStrength: 0.7, roughness: 0.35, emissive: '#1a2a7a', emissiveIntensity: 0.6})} />
					<mesh position={[0, 0, 0]} scale={2.6 + 0.3 * Math.sin(t * 3 + i)}>
						<sphereGeometry args={[1, 24, 16]} />
						<meshBasicMaterial color={new THREE.Color('#6f9bff').multiplyScalar(1.6)} transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
					</mesh>
				</group>
			))}
			<Plasma t={t} />
		</group>
	);
};

// fine particles in the cleft (depth cue for DOF and motion parallax)
const Plasma: React.FC<{t: number}> = ({t}) => {
	const pts = useMemo(() => {
		const r = rng(77);
		const n = 900;
		const base = new Float32Array(n * 3);
		for (let i = 0; i < n; i++) base.set([(r() - 0.5) * 60, -2 + r() * 40, -40 + r() * 46], i * 3);
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3));
		return {g, base};
	}, []);
	const p = pts.g.getAttribute('position') as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		p.setXYZ(i, pts.base[i * 3] + noise1(t * 0.2 + i, 1) * 0.8, pts.base[i * 3 + 1] + noise1(t * 0.15 + i, 3) * 1.2, pts.base[i * 3 + 2] + noise1(t * 0.2 + i, 2) * 0.8);
	}
	p.needsUpdate = true;
	return (
		<points geometry={pts.g}>
			<pointsMaterial size={0.09} color="#bcd4ff" transparent opacity={0.55} depthWrite={false} sizeAttenuation />
		</points>
	);
};
