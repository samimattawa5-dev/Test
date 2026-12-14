// Body world (S1, S2, S7, S9): BodyParts3D head + trunk organs, procedural coffee cup, coffee bolus
// with peristalsis along the real esophagus centreline, x-ray reveal of skin/skull, brain activity.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {clamp01, EASE, kf, mix, noise1, ramp, rng, win} from '../engine/anim';
import {tissue, xray} from '../engine/materials';

export type BodyGeo = Record<string, THREE.BufferGeometry>;

export type BodyState = {
	skin: number; // 1 = solid skin, 0 = x-ray only
	skull: number; // skull visibility 0..1
	brainGlow: number; // activity sparks 0..1
	brainTint: number; // 0 = tired blue signal, 1 = warm alert
	organs: number; // trunk organs visibility
	bolus: number; // -1 hidden, 0..1 progress mouth -> stomach
	stomachFill: number;
	cup: number; // cup visibility
	cupTilt: number; // 0 upright .. 1 drinking
	warm: number; // light mood 0 cool .. 1 warm
	headLift: number;
	pulse: number; // 0..1 fatigue-signal waves on brain
	xr?: number; // x-ray intensity multiplier (default 1)
	skullXr?: number; // skull x-ray multiplier (default 1)
	cut?: number; // cutaway: skin/hair/skull removed above this height (cm)
};

// mouth -> pharynx -> esophagus centreline (measured from FMA7131) -> cardia -> stomach
const ESO: [number, number, number][] = [
	[0, -14.6, 8.6], [0, -14.8, 4.5], [0, -15.8, 1.2], [-0.05, -16.6, 0.32], [0.47, -20.6, -0.49], [0.07, -24.4, -1.33],
	[0, -28.5, -2.5], [-0.1, -32.5, -2.6], [0, -36.5, -1.54], [0.64, -40.4, 0.71], [2.2, -42.6, 2.6], [4.6, -45.2, 4.0],
];
export const ESO_CURVE = new THREE.CatmullRomCurve3(ESO.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
export const bolusPos = (u: number) => ESO_CURVE.getPointAt(clamp01(u));

/** esophagus with a travelling peristaltic wave: dilates at the bolus, contracts just behind it */
const esophagusMaterial = () => {
	const m = tissue('eso', {color: '#c86f6a', sss: '#ff8f7a', sssStrength: 0.6, roughness: 0.35, clearcoat: 0.8, opacity: 0.62});
	const mat = m.clone();
	mat.userData.uBolus = {value: 0};
	mat.onBeforeCompile = (s, r) => {
		m.onBeforeCompile(s, r);
		s.uniforms.uBolus = mat.userData.uBolus;
		s.vertexShader = s.vertexShader
			.replace('#include <common>', '#include <common>\nuniform float uBolus; attribute vec3 aAxis;')
			.replace(
				'#include <begin_vertex>',
				`#include <begin_vertex>
				vec3 rd = position - aAxis; float rl = length(rd.xz) + 1e-4;
				float dy = position.y - uBolus;
				float bulge = 0.85 * exp(-dy*dy/1.6) - 0.35 * exp(-(dy-2.6)*(dy-2.6)/1.2);
				transformed.xz += rd.xz / rl * bulge;`,
			);
	};
	mat.customProgramCacheKey = () => 'eso-peristalsis';
	return mat;
};

const withAxis = (g: THREE.BufferGeometry) => {
	const geo = g.clone();
	const p = geo.getAttribute('position');
	const ax = new Float32Array(p.count * 3);
	// centreline x/z at each vertex height (binned centroid)
	const bins = new Map<number, [number, number, number]>();
	for (let i = 0; i < p.count; i++) {
		const k = Math.round(p.getY(i) * 2);
		const b = bins.get(k) ?? [0, 0, 0];
		b[0] += p.getX(i);
		b[1] += p.getZ(i);
		b[2]++;
		bins.set(k, b);
	}
	for (let i = 0; i < p.count; i++) {
		const b = bins.get(Math.round(p.getY(i) * 2))!;
		ax.set([b[0] / b[2], p.getY(i), b[1] / b[2]], i * 3);
	}
	geo.setAttribute('aAxis', new THREE.BufferAttribute(ax, 3));
	return geo;
};

// ---------------- coffee cup ----------------
const cupGeometry = () => {
	const prof: THREE.Vector2[] = [];
	const H = 9.5, R0 = 3.6, R1 = 4.2, T = 0.32;
	for (let i = 0; i <= 12; i++) prof.push(new THREE.Vector2(mix(R0 - 0.6, R0, i / 12) * (i === 0 ? 0 : 1), (i / 12) * 0.5));
	for (let i = 0; i <= 24; i++) prof.push(new THREE.Vector2(mix(R0, R1, Math.pow(i / 24, 1.4)), 0.5 + (i / 24) * (H - 0.5)));
	prof.push(new THREE.Vector2(R1 + 0.08, H + 0.12), new THREE.Vector2(R1 - T * 0.5, H + 0.2), new THREE.Vector2(R1 - T, H));
	for (let i = 24; i >= 0; i--) prof.push(new THREE.Vector2(mix(R0, R1, Math.pow(i / 24, 1.4)) - T, 0.5 + T + (i / 24) * (H - 0.5 - T)));
	prof.push(new THREE.Vector2(0, 0.5 + T));
	const body = new THREE.LatheGeometry(prof, 96);
	const handle = new THREE.TorusGeometry(2.3, 0.5, 20, 48, Math.PI * 1.15);
	handle.rotateZ(-Math.PI * 0.575);
	handle.translate(R1 + 0.6, H * 0.52, 0);
	return {body, handle, H, R1, T};
};

export const Cup: React.FC<{t: number; tilt: number; vis: number}> = ({t, tilt, vis}) => {
	const g = useMemo(cupGeometry, []);
	if (vis <= 0.001) return null;
	const level = 7.8;
	const drop = 1 - tilt;
	return (
		<group position={[0, -14.9 - drop * 3.2, 10.0 + drop * 3.4]} rotation={[-(0.2 + 0.75 * tilt), 0, 0.04]} scale={vis}>
			<group position={[0, -g.H - 0.1, g.R1]} rotation={[0, 0.9, 0]}>
				<mesh geometry={g.body} castShadow receiveShadow>
					<meshPhysicalMaterial color="#f4f1ec" roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} sheen={0.2} side={THREE.DoubleSide} />
				</mesh>
				<mesh geometry={g.handle} castShadow>
					<meshPhysicalMaterial color="#f4f1ec" roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} />
				</mesh>
				<mesh position={[0, level + tilt * 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					<circleGeometry args={[g.R1 - g.T - 0.15, 64]} />
					<meshPhysicalMaterial color="#3b1d0c" roughness={0.12} clearcoat={1} clearcoatRoughness={0.03} sheen={0.6} sheenColor="#b5793e" emissive="#1a0a02" />
				</mesh>
			</group>
		</group>
	);
};

// ---------------- iris / cornea ----------------
const EYES: [number, number, number][] = [[-2.86, -5.28, 6.42], [2.72, -5.28, 6.4]];
const Eyes: React.FC<{geo: BodyGeo; opacity: number; look: THREE.Vector3}> = ({geo, opacity, look}) => (
	<group>
		<mesh geometry={geo.eyes}>
			<meshPhysicalMaterial color="#f1ece6" roughness={0.15} clearcoat={1} transparent opacity={opacity} />
		</mesh>
		{EYES.map((c, i) => {
			const cen = new THREE.Vector3(...c);
			const dir = look.clone().sub(cen).normalize();
			const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
			return (
				<group key={i} position={cen} quaternion={q}>
					<mesh position={[0, 0, 1.6]}>
						<circleGeometry args={[0.64, 48]} />
						<meshPhysicalMaterial color="#20130a" roughness={0.3} transparent opacity={opacity} />
					</mesh>
					<mesh position={[0, 0, 1.615]}>
						<circleGeometry args={[0.56, 48]} />
						<meshPhysicalMaterial color="#6b4422" roughness={0.25} clearcoat={1} clearcoatRoughness={0.02} emissive="#24140a" transparent opacity={opacity} />
					</mesh>
					<mesh position={[0, 0, 1.625]}>
						<ringGeometry args={[0.27, 0.42, 48]} />
						<meshBasicMaterial color="#a8742e" transparent opacity={0.45 * opacity} />
					</mesh>
					<mesh position={[0, 0, 1.635]}>
						<circleGeometry args={[0.27, 32]} />
						<meshBasicMaterial color="#020101" transparent opacity={opacity} />
					</mesh>
				</group>
			);
		})}
	</group>
);

// ---------------- brain activity (fatigue signal waves / alert sparks) ----------------
const BrainSparks: React.FC<{geo: THREE.BufferGeometry; t: number; amount: number; tint: number}> = ({geo, t, amount, tint}) => {
	const pts = useMemo(() => {
		const p = geo.getAttribute('position');
		const r = rng(9);
		const idx = Array.from({length: 420}, () => Math.floor(r() * p.count));
		const base = new Float32Array(idx.length * 3);
		idx.forEach((k, i) => base.set([p.getX(k) * 1.01, p.getY(k) * 1.01, p.getZ(k) * 1.01], i * 3));
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(base, 3));
		const ph = new Float32Array(idx.length).map(() => r());
		return {g, ph};
	}, [geo]);
	const col = new THREE.Color('#5aa8ff').lerp(new THREE.Color('#ffc46a'), tint).multiplyScalar(2.2);
	const size = 0.32 + 0.12 * Math.sin(t * 5);
	return (
		<points geometry={pts.g}>
			<pointsMaterial size={size} color={col} transparent opacity={amount} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} sizeAttenuation />
		</points>
	);
};

/** expanding wave shells over the cortex: the "Müdigkeit" signal (S1) */
const SignalWaves: React.FC<{t: number; amount: number}> = ({t, amount}) => (
	<group>
		{[0, 1, 2].map((k) => {
			const ph = (t * 0.55 + k / 3) % 1;
			return (
				<mesh key={k} position={[0, -0.6, -0.4]} scale={[7.2 * (0.55 + ph * 0.75), 6.2 * (0.55 + ph * 0.75), 9 * (0.55 + ph * 0.75)]}>
					<sphereGeometry args={[1, 48, 32]} />
					<meshBasicMaterial color={new THREE.Color('#4f8dff').multiplyScalar(1.4)} transparent opacity={amount * 0.12 * (1 - ph)} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
				</mesh>
			);
		})}
	</group>
);

// soft out-of-focus background lights (cinematic bokeh) - far behind the subject
const Bokeh: React.FC<{t: number; warm: number}> = ({t, warm}) => {
	const items = useMemo(() => {
		const r = rng(44);
		return Array.from({length: 22}, () => [(r() - 0.5) * 140, (r() - 0.5) * 160 - 10, -70 - r() * 60, 1.2 + r() * 2.6, r()]);
	}, []);
	return (
		<group>
			{items.map(([x, y, z, s, c], i) => (
				<mesh key={i} position={[x + noise1(t * 0.1 + i, 7) * 3, y + noise1(t * 0.08 + i, 8) * 3, z]} scale={s}>
					<sphereGeometry args={[1, 16, 12]} />
					<meshBasicMaterial color={new THREE.Color(c > 0.5 ? '#ffb46a' : '#5fa8ff').lerp(new THREE.Color('#ffcf8a'), warm * 0.5).multiplyScalar(1.3)} transparent opacity={0.5} toneMapped={false} />
				</mesh>
			))}
		</group>
	);
};

export const BodyWorld: React.FC<{geo: BodyGeo; t: number; s: BodyState; seg: string}> = ({geo, t, s, seg}) => {
	const eso = useMemo(() => withAxis(geo.esophagus), [geo]);
	const esoMat = useMemo(esophagusMaterial, []);
	const mats = useMemo(
		() => ({
			skin: new THREE.MeshPhysicalMaterial({color: '#cf977f', roughness: 0.62, clearcoat: 0.04, sheen: 0.35, sheenColor: new THREE.Color('#ff9a7a'), transparent: true}),
			skinX: xray('skin' + seg, '#7fc6ff', 3.6).clone(),
			skinTX: xray('skinT' + seg, '#7fc6ff', 4.5).clone(),
			skullX: xray('skull' + seg, '#e9e2cf', 1.8).clone(),
			skull: new THREE.MeshPhysicalMaterial({color: '#e6dac2', roughness: 0.6, clearcoat: 0.2, transparent: true}),
			hair: new THREE.MeshPhysicalMaterial({color: '#2b1d14', roughness: 0.75, sheen: 0.7, sheenColor: new THREE.Color('#6a4a30'), transparent: true}),
			brain: tissue('brain', {color: '#d8a1a4', sss: '#ff8f9a', sssStrength: 0.55, roughness: 0.42, clearcoat: 0.55}),
			cerebellum: tissue('cerebellum', {color: '#c98f97', sss: '#ff8f9a', sssStrength: 0.5, roughness: 0.45}),
			stem: tissue('stem', {color: '#d9b2a8', sss: '#ffb09a', sssStrength: 0.4}),
			stomach: tissue('stomach', {color: '#d47c72', sss: '#ff9a8a', sssStrength: 0.6, roughness: 0.33, clearcoat: 0.9, opacity: 0.82}),
			gut: tissue('gut', {color: '#d58f80', sss: '#ffab90', sssStrength: 0.55, roughness: 0.35, clearcoat: 0.8}),
			liver: tissue('liver', {color: '#7c2c25', sss: '#c8483a', sssStrength: 0.4, roughness: 0.4, opacity: 0.35}),
			heart: tissue('heartB', {color: '#8a1d22', sss: '#ff4a4a', sssStrength: 0.4, opacity: 0.5}),
			trachea: tissue('trachea', {color: '#e0c4b8', sss: '#ffd0c0', sssStrength: 0.3, opacity: 0.55}),
		}),
		[seg],
	);
	const clip = [new THREE.Plane(new THREE.Vector3(0, -1, 0), s.cut ?? 99)];
	for (const m of [mats.skin, mats.hair, mats.skull]) {
		m.clippingPlanes = clip;
		m.clipShadows = true;
		m.side = THREE.DoubleSide;
	}
	mats.skin.opacity = s.skin;
	mats.skin.depthWrite = s.skin > 0.98;
	mats.skin.visible = s.skin > 0.01;
	mats.hair.opacity = s.skin;
	mats.hair.visible = s.skin > 0.01;
	mats.skinX.uniforms.uStrength.value = (0.3 * (1 - s.skin) + 0.03) * (1 - 0.85 * s.organs) * (s.xr ?? 1);
	mats.skinTX.uniforms.uStrength.value = 0.14 * (1 - s.skin);
	mats.skull.opacity = s.skull;
	mats.skull.visible = s.skull > 0.01;
	mats.skull.depthWrite = s.skull > 0.98;
	mats.skullX.uniforms.uStrength.value = 0.22 * (1 - s.skin) * (0.4 + 0.6 * (1 - s.skull)) * (s.skullXr ?? 1);
	esoMat.userData.uBolus.value = s.bolus >= 0 ? bolusPos(s.bolus).y : 99;

	const key = new THREE.Color('#9cc4ff').lerp(new THREE.Color('#ffd2a0'), s.warm);
	const bp = s.bolus >= 0 ? bolusPos(s.bolus) : null;
	const look = new THREE.Vector3(2, -6 + s.headLift * 6, 60);
	return (
		<group>
			<ambientLight intensity={0.2} />
			<hemisphereLight args={[key, '#1a0c10', 0.6]} />
			<directionalLight position={[-30, 25, 45]} intensity={2.6} color={key} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-70} shadow-bias={-0.0004} />
			<directionalLight position={[35, 10, -30]} intensity={1.3} color="#6fc4ff" />
			<directionalLight position={[-25, -5, -35]} intensity={1.4} color="#ff7a4a" />
			<pointLight position={[0, -4, 3]} intensity={s.brainGlow * 60} distance={18} color={new THREE.Color('#5a9cff').lerp(new THREE.Color('#ffb060'), s.brainTint)} />
			{bp ? <pointLight position={bp} intensity={90} distance={12} color="#ff9a3a" /> : null}
			<Bokeh t={t} warm={s.warm} />
			<group rotation={[-s.headLift * 0.08, 0, 0]}>
				{/* head */}
				<mesh geometry={geo.skin_head} material={mats.skin} castShadow receiveShadow />
				<mesh geometry={geo.skin_head} material={mats.skinX} />
				<mesh geometry={geo.hair} material={mats.hair} />
				<Eyes geo={geo} opacity={Math.max(s.skin, 0.25)} look={look} />
				<mesh geometry={geo.skull} material={mats.skull} />
				<mesh geometry={geo.skull} material={mats.skullX} />
				<mesh geometry={geo.cerebrum} material={mats.brain} castShadow />
				<mesh geometry={geo.cerebellum} material={mats.cerebellum} />
				<mesh geometry={geo.brainstem} material={mats.stem} />
				<BrainSparks geo={geo.cerebrum} t={t} amount={s.brainGlow} tint={s.brainTint} />
				<SignalWaves t={t} amount={s.pulse} />
			</group>
			{/* trunk */}
			<mesh geometry={geo.skin_torso} material={mats.skin} receiveShadow />
			<mesh geometry={geo.skin_torso} material={mats.skinTX} />
			<group visible={s.organs > 0.01}>
				<mesh geometry={eso} material={esoMat} />
				<mesh geometry={geo.stomach} material={mats.stomach} />
				<mesh geometry={geo.duodenum} material={mats.gut} />
				<mesh geometry={geo.jejunum} material={mats.gut} />
				<mesh geometry={geo.ileum} material={mats.gut} />
				<mesh geometry={geo.liver} material={mats.liver} />
				<mesh geometry={geo.heart} material={mats.heart} />
				<mesh geometry={geo.trachea} material={mats.trachea} />
			</group>
			{/* coffee bolus (glowing amber liquid) + droplets trailing */}
			{bp
				? [0, 0.012, 0.024, 0.036].map((d, i) => (
						<mesh key={i} position={bolusPos(Math.max(0, s.bolus - d))} scale={(i === 0 ? 0.95 : 0.6 - i * 0.12) * (s.bolus < 0.97 ? 1 : 1 - ramp(s.bolus, 0.97, 1))}>
							<sphereGeometry args={[1, 24, 16]} />
							<meshPhysicalMaterial color="#6b3510" emissive="#ff8a2a" emissiveIntensity={3.2 - i * 0.6} roughness={0.15} clearcoat={1} toneMapped={false} />
						</mesh>
					))
				: null}
			{/* coffee pooling in the stomach */}
			<mesh position={[4.4, -47.6, 4.2]} scale={[3.6 * s.stomachFill + 0.001, 1.6 * s.stomachFill + 0.001, 3.0 * s.stomachFill + 0.001]}>
				<sphereGeometry args={[1, 32, 20]} />
				<meshBasicMaterial color={new THREE.Color('#ff8a2a').multiplyScalar(1.6)} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
			</mesh>
			<Cup t={t} tilt={s.cupTilt} vis={s.cup} />
		</group>
	);
};

// ---------------- per-segment state curves ----------------
export const s1s2State = (t: number): BodyState => ({
	skin: t < 4.0 ? 1 : 0,
	skull: t < 4.0 ? 1 : 0.55 * (1 - ramp(t, 4.15, 5.0)),
	brainGlow: win(t, 4.0, 4.9, 7.0, 7.6),
	brainTint: 0,
	pulse: win(t, 4.4, 5.2, 7.0, 7.6),
	organs: ramp(t, 6.8, 7.6),
	bolus: t < 7.75 ? -1 : t > 10.9 ? -1 : kf(t, [[7.75, 0], [8.4, 0.12, EASE.in], [9.6, 0.82, EASE.linear], [10.4, 1, EASE.out]]),
	stomachFill: ramp(t, 10.0, 10.8, EASE.out),
	cup: 1 - ramp(t, 3.0, 3.6),
	cupTilt: kf(t, [[0, 0.15], [0.7, 0.15], [1.9, 1, EASE.inOut], [3.0, 1], [3.6, 0.6]]),
	warm: 0.25,
	headLift: kf(t, [[0, 0], [1.9, -0.25], [3.6, 0]]),
});

export const s7State = (t: number): BodyState => ({
	// no opaque skull on the way out (it read as a bare skull with bulging eyes); x-ray skull fades, skin fades in
	skin: ramp(t, 33.4, 35.0, EASE.soft),
	skullXr: 0.5 * (1 - ramp(t, 33.2, 34.8)),
	skull: 0,
	brainGlow: 1 - ramp(t, 34.4, 36),
	brainTint: 1,
	pulse: 0,
	organs: 0,
	bolus: -1,
	stomachFill: 0,
	cup: 0,
	cupTilt: 0,
	warm: ramp(t, 32.4, 35.6),
	headLift: ramp(t, 34.2, 36.4),
});

export const s9State = (t: number): BodyState => ({
	skin: 1,
	skull: 1,
	xr: 0,
	skullXr: 0,
	cut: 7.5 - 6.6 * win(t, 43.7, 44.9, 47.7, 48.9),
	brainGlow: 0.55 * win(t, 44.2, 45.0, 47.6, 48.8),
	brainTint: kf(t, [[43.2, 1], [46.4, 0.0]]),
	pulse: 0.6 * win(t, 45.6, 46.6, 47.6, 48.8),
	organs: 0,
	bolus: -1,
	stomachFill: 0,
	cup: ramp(t, 43.2, 44.2, EASE.out),
	cupTilt: 0.15,
	warm: kf(t, [[43.2, 0.85], [49.6, 0.25]]),
	headLift: kf(t, [[43.2, 0.4], [49.6, 0]]),
});
