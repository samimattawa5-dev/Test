import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo} from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {makeCamera} from './camera';
import {cycle, flowDistance, type FlowKind} from './cycle';
import type {Assets, HeartFrame} from './assets';
import type {Plan} from './plan';

// ---------- heart wall deformation (GPU) ----------
const DEFORM_GLSL = /* glsl */ `
uniform float uVen; uniform float uAtr; uniform vec3 uApex; uniform vec3 uAxis; uniform float uLen;
varying float vS;
vec3 heartDeform(vec3 p){
  vec3 rel = p - uApex; float along = dot(rel, uAxis); vec3 rad = rel - along * uAxis;
  float s = along / uLen; vS = s;
  float wv = 1.0 - smoothstep(0.55, 0.75, s);
  float wa = smoothstep(0.6, 0.8, s) * (1.0 - smoothstep(1.05, 1.3, s));
  float rs = 1.0 - 0.10 * uVen * wv - 0.08 * uAtr * wa;
  float sh = 0.07 * uLen * uVen * smoothstep(0.0, 0.7, s);
  return uApex + uAxis * (along - sh) + rad * rs;
}
`;
const GLOW_GLSL = /* glsl */ `
uniform float uAtrE; uniform float uVenE; varying float vS;
`;

// Same deformation on the CPU, so blood cells move with the vessels.
export const deformPoint = (v: THREE.Vector3, h: HeartFrame, ven: number, atr: number, out: THREE.Vector3) => {
	const rel = out.copy(v).sub(h.apex);
	const along = rel.dot(h.axis);
	const rad = rel.clone().addScaledVector(h.axis, -along);
	const s = along / h.len;
	const sm = (a: number, b: number, x: number) => {
		const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
		return k * k * (3 - 2 * k);
	};
	const wv = 1 - sm(0.55, 0.75, s);
	const wa = sm(0.6, 0.8, s) * (1 - sm(1.05, 1.3, s));
	const rs = 1 - 0.1 * ven * wv - 0.08 * atr * wa;
	const sh = 0.07 * h.len * ven * sm(0, 0.7, s);
	return out.copy(h.apex).addScaledVector(h.axis, along - sh).addScaledVector(rad, rs);
};

type Uniforms = Record<string, {value: unknown}>;

const heartMaterial = (base: THREE.Material, U: Uniforms, glow: boolean) => {
	base.onBeforeCompile = (sh) => {
		Object.assign(sh.uniforms, U);
		sh.vertexShader = DEFORM_GLSL + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = heartDeform(transformed);');
		if (glow) {
			sh.fragmentShader =
				GLOW_GLSL +
				sh.fragmentShader.replace(
					'#include <dithering_fragment>',
					`gl_FragColor.rgb += vec3(1.0,0.55,0.25) * 0.12 * (uAtrE * smoothstep(0.6,0.8,vS) * (1.0 - smoothstep(1.0,1.15,vS)) + uVenE * (1.0 - smoothstep(0.55,0.75,vS)));
#include <dithering_fragment>`,
				);
		}
	};
	base.customProgramCacheKey = () => (glow ? 'heart-glow' : 'heart');
	return base;
};

const xray = (color: string, power: number, strength: number) =>
	new THREE.ShaderMaterial({
		uniforms: {uColor: {value: new THREE.Color(color)}, uPow: {value: power}, uOpacity: {value: 0}, uStrength: {value: strength}},
		vertexShader: `varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
		fragmentShader: `uniform vec3 uColor; uniform float uPow; uniform float uOpacity; uniform float uStrength; varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPow); gl_FragColor = vec4(uColor * f * uStrength * uOpacity, 1.0); }`,
		transparent: true,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
		side: THREE.DoubleSide,
	});

const vesselMat = (color: string, opacity: number) =>
	new THREE.MeshPhysicalMaterial({color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide});

// ---------- blood flow ----------
type FlowDef = {path: string; kind: FlowKind; color: string; lumen: number; scale: number; perCm: number};
const FLOWS: FlowDef[] = [
	{path: 'aorta', kind: 'artery', color: '#ff2b3c', lumen: 0.85, scale: 24, perCm: 7},
	{path: 'pulm_trunk', kind: 'artery', color: '#5b6dff', lumen: 0.85, scale: 20, perCm: 8},
	{path: 'pulm_left', kind: 'artery', color: '#5b6dff', lumen: 0.45, scale: 20, perCm: 6},
	{path: 'pulm_right', kind: 'artery', color: '#5b6dff', lumen: 0.45, scale: 20, perCm: 6},
	{path: 'svc', kind: 'vein', color: '#5b6dff', lumen: 0.6, scale: 10, perCm: 7},
	{path: 'ivc', kind: 'vein', color: '#5b6dff', lumen: 0.7, scale: 10, perCm: 6},
];
const rand = (i: number, k: number) => {
	const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return x - Math.floor(x);
};

const BloodFlow: React.FC<{assets: Assets; t: number; ven: number; atr: number}> = ({assets, t, ven, atr}) => {
	const sets = useMemo(() => {
		const geo = new THREE.SphereGeometry(0.17, 14, 10);
		geo.scale(1, 0.38, 1); // red cells are flattened discs
		return FLOWS.map((f) => {
			const curve = new THREE.CatmullRomCurve3(assets.paths[f.path].map((p) => new THREE.Vector3(p[0], p[1], p[2])));
			const len = curve.getLength();
			const n = Math.round(len * f.perCm);
			const mat = new THREE.MeshStandardMaterial({color: f.color, emissive: f.color, emissiveIntensity: 0.4, roughness: 0.4});
			const mesh = new THREE.InstancedMesh(geo, mat, n);
			mesh.frustumCulled = false;
			mesh.renderOrder = 2;
			return {f, curve, len, n, mesh};
		});
	}, [assets]);

	const tmp = useMemo(() => ({m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), d: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3(), o: new THREE.Vector3()}), []);

	for (const {f, curve, len, n, mesh} of sets) {
		const travel = (flowDistance(f.kind, t) * f.scale) / len;
		for (let i = 0; i < n; i++) {
			const u = (((i + rand(i, 1) * 0.8) / n + travel) % 1 + 1) % 1;
			curve.getPointAt(u, tmp.p);
			curve.getTangentAt(u, tmp.d);
			tmp.n.set(0, 1, 0).cross(tmp.d);
			if (tmp.n.lengthSq() < 1e-4) tmp.n.set(1, 0, 0).cross(tmp.d);
			tmp.n.normalize();
			tmp.b.copy(tmp.d).cross(tmp.n).normalize();
			const r = Math.sqrt(rand(i, 2)) * f.lumen;
			const a = rand(i, 3) * Math.PI * 2;
			tmp.p.addScaledVector(tmp.n, Math.cos(a) * r).addScaledVector(tmp.b, Math.sin(a) * r);
			deformPoint(tmp.p, assets.heart, ven, atr, tmp.o);
			const fade = Math.min(1, u / 0.04) * Math.min(1, (1 - u) / 0.05);
			tmp.e.set(rand(i, 4) * 6 + t * (1 + rand(i, 5) * 2), rand(i, 6) * 6 + t * 1.3, rand(i, 7) * 6);
			tmp.q.setFromEuler(tmp.e);
			const sc = (0.75 + rand(i, 8) * 0.5) * fade;
			tmp.m.compose(tmp.o, tmp.q, tmp.s.set(sc, sc, sc));
			mesh.setMatrixAt(i, tmp.m);
		}
		mesh.instanceMatrix.needsUpdate = true;
	}
	return (
		<>
			{sets.map((s) => (
				<primitive key={s.f.path} object={s.mesh} />
			))}
		</>
	);
};

// ---------- floating plasma particles for depth ----------
const Dust: React.FC<{t: number}> = ({t}) => {
	const pts = useMemo(() => {
		const n = 420;
		const pos = new Float32Array(n * 3);
		for (let i = 0; i < n; i++) {
			pos[i * 3] = (rand(i, 11) - 0.5) * 140;
			pos[i * 3 + 1] = (rand(i, 12) - 0.5) * 160;
			pos[i * 3 + 2] = -25 - rand(i, 13) * 90;
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		const c = document.createElement('canvas');
		c.width = c.height = 64;
		const x = c.getContext('2d')!;
		const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
		gr.addColorStop(0, 'rgba(255,255,255,1)');
		gr.addColorStop(0.4, 'rgba(255,255,255,0.35)');
		gr.addColorStop(1, 'rgba(255,255,255,0)');
		x.fillStyle = gr;
		x.fillRect(0, 0, 64, 64);
		const m = new THREE.PointsMaterial({size: 1.1, map: new THREE.CanvasTexture(c), color: '#ff8a8a', transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending});
		return new THREE.Points(g, m);
	}, []);
	return <primitive object={pts} position={[0, t * 0.6, 0]} />;
};

const Environment: React.FC = () => {
	const {gl, scene} = useThree();
	useLayoutEffect(() => {
		const pm = new THREE.PMREMGenerator(gl);
		const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
		scene.environment = env;
		scene.environmentIntensity = 0.55;
		return () => {
			env.dispose();
			pm.dispose();
		};
	}, [gl, scene]);
	return null;
};

const CameraRig: React.FC<{t: number; plan: Plan}> = ({t, plan}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const {width, height} = useVideoConfig();
	makeCamera(t, plan, width, height, camera); // set synchronously, before ThreeCanvas advances
	return null;
};

export const Heart3D: React.FC<{assets: Assets; plan: Plan}> = ({assets, plan}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const c = cycle(t);

	const U = useMemo<Uniforms>(
		() => ({
			uVen: {value: 0},
			uAtr: {value: 0},
			uAtrE: {value: 0},
			uVenE: {value: 0},
			uApex: {value: assets.heart.apex},
			uAxis: {value: assets.heart.axis},
			uLen: {value: assets.heart.len},
		}),
		[assets],
	);
	U.uVen.value = c.ven;
	U.uAtr.value = c.atr;
	U.uAtrE.value = c.atrE;
	U.uVenE.value = c.venE;

	const {heart, thorax, xrays} = useMemo(() => {
		const xr: THREE.ShaderMaterial[] = [];
		const h = assets.heartScene;
		h.traverse((o) => {
			const m = o as THREE.Mesh;
			if (!m.isMesh) return;
			const n = m.name;
			m.geometry.computeVertexNormals();
			let mat: THREE.Material;
			if (n === 'wall') {
				mat = new THREE.MeshPhysicalMaterial({color: '#6a121a', roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color('#ff7a7a'), sheenRoughness: 0.5});
				m.castShadow = true;
				m.receiveShadow = true;
			} else if (n.startsWith('cor_')) {
				mat = new THREE.MeshPhysicalMaterial({color: n === 'cor_sinus' ? '#5a4ab0' : '#e0422e', roughness: 0.35, clearcoat: 0.8, emissive: n === 'cor_sinus' ? '#120a30' : '#3a0804'});
				m.castShadow = true;
			} else if (n.startsWith('aorta')) mat = vesselMat('#e83040', 0.42);
			else if (n === 'svc' || n === 'ivc') mat = vesselMat('#3c5de0', 0.4);
			else if (n === 'pulm_artery') mat = vesselMat('#3c5de0', 0.34);
			else if (n === 'pulm_veins') mat = vesselMat('#e85868', 0.3);
			else {
				m.visible = false; // valves and papillary muscles sit inside the opaque wall
				return;
			}
			m.material = heartMaterial(mat, U, n === 'wall');
			m.renderOrder = n === 'wall' || n.startsWith('cor_') ? 0 : 3;
		});
		const th = assets.thoraxScene;
		th.traverse((o) => {
			const m = o as THREE.Mesh;
			if (!m.isMesh) return;
			const n = m.name;
			m.geometry.computeVertexNormals();
			const mat = n.startsWith('lung')
				? xray('#ff9aa8', 2.2, 0.55)
				: n.startsWith('rib') || n === 'sternum'
					? xray('#e8f0ff', 1.6, 0.9)
					: n === 'skin'
						? xray('#7fc8ff', 2.8, 0.18)
						: xray('#ffc0c8', 2.0, 0.4);
			m.material = mat;
			m.renderOrder = 4;
			xr.push(mat);
		});
		return {heart: h, thorax: th, xrays: xr};
	}, [assets, U]);

	const fillStart = (plan.phrases.find((p) => p.id === 'fill')?.startMs ?? 6600) / 1000;
	const reveal = interpolate(t, [fillStart - 0.3, fillStart + 1.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	for (const m of xrays) m.uniforms.uOpacity.value = reveal;

	return (
		<>
			<CameraRig t={t} plan={plan} />
			<Environment />
			<ambientLight intensity={0.18} />
			<hemisphereLight args={['#9cc2ff', '#2a0508', 0.55]} />
			<directionalLight position={[10, 14, 18]} intensity={2.4} color="#fff0e6" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0004} />
			<directionalLight position={[-14, 5, -14]} intensity={3.2} color="#5aa8ff" />
			<directionalLight position={[14, -8, -10]} intensity={1.6} color="#ff5a6a" />
			<pointLight position={[0, 2, 10]} intensity={18 + 40 * c.ven} distance={30} color="#ff4050" />
			<Dust t={t} />
			<primitive object={heart} />
			<primitive object={thorax} />
			<BloodFlow assets={assets} t={t} ven={c.ven} atr={c.atr} />
		</>
	);
};
