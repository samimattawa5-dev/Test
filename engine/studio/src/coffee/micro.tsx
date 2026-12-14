// Micro worlds: small-intestine villi with capillaries (S3), blood vessel interior (S4),
// macroscopic brain with adenosine build-up (S5a). Simplified educational models.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clamp01, EASE, mix, noise1, ramp, rng} from '../engine/anim';
import {tissue} from '../engine/materials';
import {ADENOSINE, CAFFEINE, type MolData, type MolInstance, Molecules} from '../engine/molecules';

// ---------------- shared: red blood cell (biconcave disc, lathe profile) ----------------
export const rbcGeometry = () => {
	const pts: THREE.Vector2[] = [];
	const N = 28;
	for (let i = 0; i <= N; i++) {
		const r = (i / N) * 1.0;
		// Evans-Fung shape (normalised): thickness profile of a human erythrocyte
		const x = Math.min(0.999, r);
		const h = 0.5 * Math.sqrt(1 - x * x) * (0.207 + 2.003 * x * x - 1.123 * x ** 4);
		pts.push(new THREE.Vector2(r, h));
	}
	for (let i = N; i >= 0; i--) {
		const v = pts[i];
		pts.push(new THREE.Vector2(v.x, -v.y));
	}
	const g = new THREE.LatheGeometry(pts, 40);
	g.computeVertexNormals();
	return g;
};

// ---------------- S3: villi ----------------
const villusGeometry = () => {
	const prof: THREE.Vector2[] = [];
	for (let i = 0; i <= 20; i++) {
		const y = (i / 20) * 3.2;
		prof.push(new THREE.Vector2(0.48 - 0.06 * (i / 20) + 0.03 * Math.sin(i), y));
	}
	for (let i = 1; i <= 10; i++) {
		const a = (i / 10) * (Math.PI / 2);
		prof.push(new THREE.Vector2(0.42 * Math.cos(a), 3.2 + 0.42 * Math.sin(a)));
	}
	const g = new THREE.LatheGeometry(prof, 28);
	// cell-surface bumps (enterocytes)
	const p = g.getAttribute('position');
	for (let i = 0; i < p.count; i++) {
		const v = new THREE.Vector3().fromBufferAttribute(p, i);
		const n = 1 + 0.045 * Math.sin(v.y * 14) * Math.sin(Math.atan2(v.z, v.x) * 9);
		p.setXYZ(i, v.x * n, v.y, v.z * n);
	}
	g.computeVertexNormals();
	return g;
};

const VILLI = (() => {
	const r = rng(3);
	const out: {x: number; z: number; s: number; ph: number}[] = [];
	for (let x = -26; x <= 26; x += 1.25)
		for (let z = -40; z <= 10; z += 1.25) {
			const px = x + (r() - 0.5) * 0.6, pz = z + (r() - 0.5) * 0.6;
			if (px * px + pz * pz < 2.2 * 2.2) continue; // hero villus at origin
			out.push({x: px, z: pz, s: 0.85 + r() * 0.35, ph: r() * 6.28});
		}
	return out;
})();
// circular folds (plicae) modulate the floor height -> macro look from far away
const floorY = (x: number, z: number) => 1.6 * Math.sin(z * 0.16 + Math.sin(x * 0.05) * 0.8) - 0.6;

// capillary loop inside the hero villus (ascending arteriole -> tip -> descending venule)
const CAP = new THREE.CatmullRomCurve3([
	new THREE.Vector3(-0.22, -0.4, 0.05), new THREE.Vector3(-0.28, 1.0, 0.12), new THREE.Vector3(-0.26, 2.2, 0.1), new THREE.Vector3(-0.12, 3.15, 0.05),
	new THREE.Vector3(0.12, 3.15, -0.02), new THREE.Vector3(0.26, 2.2, -0.08), new THREE.Vector3(0.28, 1.0, -0.1), new THREE.Vector3(0.22, -0.4, -0.05),
]);

export const GutWorld: React.FC<{t: number; mols: Record<string, MolData>}> = ({t, mols}) => {
	const g = useMemo(() => {
		const vg = villusGeometry();
		const inst = new THREE.InstancedMesh(vg, tissue('villus', {color: '#e59a90', sss: '#ffb8a0', sssStrength: 0.7, roughness: 0.38, clearcoat: 0.6}), VILLI.length);
		const floor = new THREE.PlaneGeometry(80, 80, 160, 160);
		floor.rotateX(-Math.PI / 2);
		const fp = floor.getAttribute('position');
		for (let i = 0; i < fp.count; i++) fp.setY(i, floorY(fp.getX(i), fp.getZ(i)));
		floor.computeVertexNormals();
		const capTube = new THREE.TubeGeometry(CAP, 120, 0.085, 10, false);
		const lacteal = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(0, 2.9, 0)]), 20, 0.07, 8, false);
		const rbc = rbcGeometry();
		return {vg, inst, floor, capTube, lacteal, rbc};
	}, []);
	// gentle sway of every villus (instance matrices, pure function of t)
	const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
	VILLI.forEach((v, i) => {
		e.set(0.08 * Math.sin(t * 1.3 + v.ph), 0, 0.08 * Math.cos(t * 1.1 + v.ph * 1.3));
		q.setFromEuler(e);
		m.compose(new THREE.Vector3(v.x, floorY(v.x, v.z), v.z), q, new THREE.Vector3(v.s, v.s * (0.9 + 0.2 * Math.sin(v.ph)), v.s));
		g.inst.setMatrixAt(i, m);
	});
	g.inst.instanceMatrix.needsUpdate = true;
	const heroOpacity = 1 - 0.62 * ramp(t, 11.4, 12.2);
	// caffeine: lumen -> across epithelium -> into the capillary -> carried down
	const N = 16;
	const caf: MolInstance[] = [];
	for (let i = 0; i < N; i++) {
		const r = rng(400 + i);
		const a = r() * Math.PI * 2;
		const start = new THREE.Vector3(Math.cos(a) * (1.2 + r() * 2.5), 4.6 + r() * 3, Math.sin(a) * (1.2 + r() * 2.5));
		const t0 = 10.5 + i * 0.12;
		const surf = new THREE.Vector3(Math.cos(a) * 0.5, 1.2 + r() * 1.8, Math.sin(a) * 0.5);
		const capU = r() * 0.5;
		const inCap = CAP.getPointAt(capU);
		const k1 = ramp(t, t0, t0 + 1.5, EASE.inOut); // approach surface
		const k2 = ramp(t, t0 + 1.5, t0 + 2.1, EASE.inOut); // cross epithelium
		let p = start.clone().lerp(surf, k1).lerp(inCap, k2);
		if (t > t0 + 2.1) p = CAP.getPointAt(clamp01(capU + (t - t0 - 2.1) * 0.35));
		p.add(new THREE.Vector3(noise1(t + i, 1) * 0.06, noise1(t + i, 2) * 0.06, 0));
		caf.push({pos: p, quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(t * 0.8 + i, t * 0.6 + i * 2, 0)), scale: 0.075});
	}
	// red cells in the capillary
	const rbcs = Array.from({length: 9}, (_, i) => {
		const u = (t * 0.22 + i / 9) % 1;
		const p = CAP.getPointAt(u), tan = CAP.getTangentAt(u);
		return {p, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan)};
	});
	return (
		<group>
			<ambientLight intensity={0.25} color="#ffd8d0" />
			<hemisphereLight args={['#ffe2d8', '#5a1418', 0.7]} />
			<directionalLight position={[10, 30, 12]} intensity={2.2} color="#fff0e0" />
			<pointLight position={[-6, 4, 6]} intensity={40} distance={30} color="#ff9a6a" />
			<pointLight position={[5, 6, -4]} intensity={30} distance={30} color="#8fc8ff" />
			<mesh geometry={g.floor} material={tissue('gutFloor', {color: '#b8605a', sss: '#ff9080', sssStrength: 0.6, roughness: 0.4, clearcoat: 0.5})} />
			<primitive object={g.inst} />
			{/* hero villus: becomes translucent to reveal capillary and lacteal */}
			<group>
				<mesh geometry={g.vg} scale={1.05}>
					<meshPhysicalMaterial color="#f0a59a" roughness={0.3} clearcoat={0.8} sheen={0.6} sheenColor="#ffc0a8" transparent opacity={heroOpacity} depthWrite={heroOpacity > 0.95} side={THREE.DoubleSide} />
				</mesh>
				<mesh geometry={g.capTube}>
					<meshPhysicalMaterial color="#c0182a" emissive="#6a0610" emissiveIntensity={0.8} roughness={0.3} clearcoat={1} transparent opacity={0.75} />
				</mesh>
				<mesh geometry={g.lacteal}>
					<meshPhysicalMaterial color="#f2e8c8" emissive="#3a3420" roughness={0.4} transparent opacity={0.55} />
				</mesh>
				{rbcs.map((r, i) => (
					<mesh key={i} geometry={g.rbc} position={r.p} quaternion={r.q} scale={0.075}>
						<meshPhysicalMaterial color="#d0202c" roughness={0.35} clearcoat={0.7} emissive="#400408" />
					</mesh>
				))}
			</group>
			<Molecules id="gutCaf" mol={mols.caffeine} instances={caf} palette={CAFFEINE} />
		</group>
	);
};

// ---------------- S4: vessel interior ----------------
const VESSEL = new THREE.CatmullRomCurve3(
	Array.from({length: 14}, (_, i) => new THREE.Vector3(Math.sin(i * 0.7) * 6, Math.cos(i * 0.5) * 4, -i * 16)),
	false,
	'centripetal',
);
const VLEN = VESSEL.getLength();
export const vesselCam = (t: number) => {
	const u = clamp01(0.02 + ((t - 13.6) / 4.6) * 0.5);
	return {u, pos: VESSEL.getPointAt(u), ahead: VESSEL.getPointAt(Math.min(1, u + 0.05))};
};

export const VesselWorld: React.FC<{t: number; mols: Record<string, MolData>}> = ({t, mols}) => {
	const g = useMemo(() => {
		const tube = new THREE.TubeGeometry(VESSEL, 600, 3.2, 48, false);
		const p = tube.getAttribute('position');
		const r = rng(8);
		// endothelial cell relief: elongated bumps along the flow direction
		for (let i = 0; i < p.count; i++) {
			const v = new THREE.Vector3().fromBufferAttribute(p, i);
			const n = 0.08 * Math.sin(v.z * 1.3 + Math.atan2(v.y, v.x) * 7) + 0.05 * Math.sin(v.z * 3.1 + v.x * 2) + 0.02 * (r() - 0.5);
			const c = VESSEL.getPointAt(clamp01(-v.z / (13 * 16)));
			const d = v.clone().sub(c).normalize();
			p.setXYZ(i, v.x + d.x * n, v.y + d.y * n, v.z + d.z * n);
		}
		tube.computeVertexNormals();
		const rbc = rbcGeometry();
		const cells = Array.from({length: 220}, () => ({u: r(), ang: r() * 6.28, rad: 0.4 + r() * 2.1, spin: r() * 6.28, sp: 0.9 + r() * 0.3, tumble: r()}));
		const inst = new THREE.InstancedMesh(rbc, new THREE.MeshPhysicalMaterial({color: '#c81e28', roughness: 0.33, clearcoat: 0.8, clearcoatRoughness: 0.2, sheen: 0.6, sheenColor: new THREE.Color('#ff6a5a'), emissive: '#3a0306'}), cells.length);
		return {tube, cells, inst};
	}, []);
	const cam = vesselCam(t);
	const m = new THREE.Matrix4();
	g.cells.forEach((c, i) => {
		const u = (c.u + t * 0.03 * c.sp) % 1;
		const pos = VESSEL.getPointAt(u);
		const tan = VESSEL.getTangentAt(u);
		const nrm = new THREE.Vector3(0, 1, 0).cross(tan).normalize();
		const bin = tan.clone().cross(nrm);
		// keep-out tube around the camera path: cells near the camera drift to the wall instead of crossing the lens
		let du = u - cam.u;
		if (du > 0.5) du -= 1;
		if (du < -0.5) du += 1;
		const along = du * VLEN;
		const prox = Math.max(0, 1 - Math.max(0, Math.abs(along) - 1.2) / 3.5);
		const rad = c.rad + (Math.max(c.rad, 2.25) - c.rad) * prox * prox * (3 - 2 * prox);
		pos.add(nrm.multiplyScalar(Math.cos(c.ang + t * 0.2) * rad)).add(bin.multiplyScalar(Math.sin(c.ang + t * 0.2) * rad));
		const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.spin + t * (0.6 + c.tumble), c.spin * 0.7 + t * 0.4, 0));
		m.compose(pos, q, new THREE.Vector3(0.62, 0.62, 0.62));
		g.inst.setMatrixAt(i, m);
	});
	g.inst.instanceMatrix.needsUpdate = true;
	// caffeine carried in the plasma, slightly faster than the camera; one hero molecule in focus
	const caf: MolInstance[] = Array.from({length: 14}, (_, i) => {
		const r = rng(600 + i);
		const u = clamp01(cam.u + 0.012 + i * 0.011 + (t - 13.6) * 0.004 * (1 + r()));
		const pos = VESSEL.getPointAt(u);
		pos.add(new THREE.Vector3((r() - 0.5) * 2.6 + noise1(t * 0.7 + i, 1) * 0.3, (r() - 0.5) * 2.2 + noise1(t * 0.6 + i, 2) * 0.3, 0));
		if (i === 0) pos.copy(VESSEL.getPointAt(clamp01(cam.u + 0.012))).add(new THREE.Vector3(0.5, -0.35, 0));
		return {pos, quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(t * 0.7 + i, t * 0.5 + i * 2, 0)), scale: i === 0 ? 0.17 : 0.13};
	});
	const exit = ramp(t, 16.9, 17.9, EASE.in);
	return (
		<group>
			<ambientLight intensity={0.35} color="#ff9a8a" />
			<pointLight position={cam.pos.clone().add(new THREE.Vector3(0.8, 1.2, -1))} intensity={70} distance={26} color="#ffd8b8" />
			<pointLight position={cam.ahead} intensity={120 + exit * 900} distance={40} color="#ff8a6a" />
			<pointLight position={VESSEL.getPointAt(Math.min(1, cam.u + 0.12))} intensity={260} distance={60} color="#ffcf9a" />
			<mesh geometry={g.tube}>
				<meshPhysicalMaterial color="#a0242c" roughness={0.32} clearcoat={0.9} clearcoatRoughness={0.15} sheen={0.7} sheenColor="#ff8070" emissive="#2a0406" side={THREE.BackSide} />
			</mesh>
			<primitive object={g.inst} />
			<Molecules id="vesCaf" mol={mols.caffeine} instances={caf} palette={CAFFEINE} />
		</group>
	);
};
export {VLEN};

// ---------------- S5a: brain, adenosine builds up over the day ----------------
export const BrainWorld: React.FC<{t: number; geo: Record<string, THREE.BufferGeometry>}> = ({t, geo}) => {
	const dots = useMemo(() => {
		const p = geo.cerebrum.getAttribute('position');
		const n = geo.cerebrum.getAttribute('normal');
		const r = rng(12);
		const N = 1400;
		const pos = new Float32Array(N * 3);
		const ord = new Float32Array(N);
		for (let i = 0; i < N; i++) {
			const k = Math.floor(r() * p.count);
			pos.set([p.getX(k) + n.getX(k) * 0.12, p.getY(k) + n.getY(k) * 0.12, p.getZ(k) + n.getZ(k) * 0.12], i * 3);
			ord[i] = r();
		}
		return {pos, ord, N};
	}, [geo]);
	// fraction of adenosine dots visible grows with "time of day"
	const day = ramp(t, 18.0, 21.0, EASE.soft);
	const vis: number[] = [];
	for (let i = 0; i < dots.N; i++) if (dots.ord[i] < day) vis.push(dots.pos[i * 3], dots.pos[i * 3 + 1], dots.pos[i * 3 + 2]);
	const pg = useMemo(() => new THREE.BufferGeometry(), []);
	pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vis), 3));
	return (
		<group rotation={[0, t * 0.05, 0]}>
			<ambientLight intensity={0.2} />
			<hemisphereLight args={['#c8d8ff', '#2a0c14', 0.6]} />
			<directionalLight position={[-20, 25, 20]} intensity={2.4} color={new THREE.Color('#ffe8d0').lerp(new THREE.Color('#a8c0ff'), day)} />
			<directionalLight position={[25, 5, -20]} intensity={2.0} color="#4f9cff" />
			<directionalLight position={[0, -20, 10]} intensity={0.8} color="#ff6a6a" />
			<mesh geometry={geo.cerebrum} material={tissue('brainM', {color: '#d9a2a3', sss: '#ff8f9a', sssStrength: 0.6, roughness: 0.38, clearcoat: 0.7})} />
			<mesh geometry={geo.cerebellum} material={tissue('cerebM', {color: '#c98f97', sss: '#ff8f9a', sssStrength: 0.5, roughness: 0.42})} />
			<mesh geometry={geo.brainstem} material={tissue('stemM', {color: '#d9b2a8', sss: '#ffb09a', sssStrength: 0.4})} />
			<points geometry={pg}>
				<pointsMaterial size={0.3} color={new THREE.Color('#5a9cff').multiplyScalar(3)} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
			</points>
		</group>
	);
};
export const _unused = {ADENOSINE, mix};
