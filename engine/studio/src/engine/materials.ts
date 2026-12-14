// Material library shared across topics. All materials are cached per key so geometry/material
// objects are reused across scenes (less GPU memory, faster shader compile).
import * as THREE from 'three';

const cache = new Map<string, THREE.Material>();
const memo = <T extends THREE.Material>(key: string, make: () => T): T => {
	if (!cache.has(key)) cache.set(key, make());
	return cache.get(key) as T;
};

/** Wet living tissue: physical material + approximate subsurface scattering.
 * SSS approximation (stated honestly): wrapped diffuse + view-dependent back-scatter tint injected
 * into the lighting stage. It is not ray-traced SSS (not available in WebGL). */
export const tissue = (key: string, o: {color: string; sss?: string; sssStrength?: number; roughness?: number; clearcoat?: number; sheen?: number; opacity?: number; emissive?: string; emissiveIntensity?: number; side?: THREE.Side}) =>
	memo('tissue:' + key, () => {
		const m = new THREE.MeshPhysicalMaterial({
			color: o.color,
			roughness: o.roughness ?? 0.45,
			clearcoat: o.clearcoat ?? 0.6,
			clearcoatRoughness: 0.25,
			sheen: o.sheen ?? 0.6,
			sheenColor: new THREE.Color(o.sss ?? '#ff9a8a'),
			sheenRoughness: 0.5,
			transparent: (o.opacity ?? 1) < 1,
			opacity: o.opacity ?? 1,
			emissive: new THREE.Color(o.emissive ?? '#000000'),
			emissiveIntensity: o.emissiveIntensity ?? 1,
			side: o.side ?? THREE.FrontSide,
			depthWrite: (o.opacity ?? 1) >= 1,
		});
		const sss = new THREE.Color(o.sss ?? '#ff6a5a');
		const k = o.sssStrength ?? 0.35;
		m.onBeforeCompile = (s) => {
			s.uniforms.uSss = {value: sss};
			s.uniforms.uSssK = {value: k};
			s.fragmentShader = s.fragmentShader
				.replace('#include <common>', '#include <common>\nuniform vec3 uSss; uniform float uSssK;')
				.replace(
					'#include <lights_fragment_end>',
					`#include <lights_fragment_end>
					{ float ndv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
					  float back = pow(1.0 - ndv, 2.2);
					  reflectedLight.indirectDiffuse += uSss * uSssK * (0.35 + back) * diffuseColor.rgb; }`,
				);
		};
		m.customProgramCacheKey = () => 'tissue-sss';
		return m;
	});

/** X-ray / glass shell: additive fresnel, used for skin and skull reveals. Opacity is a uniform so
 * one material can fade over time without re-compiling. */
export const xray = (key: string, color: string, power = 2.4) =>
	memo('xray:' + key, () =>
		new THREE.ShaderMaterial({
			uniforms: {uColor: {value: new THREE.Color(color)}, uStrength: {value: 0.3}, uPower: {value: power}},
			vertexShader: `varying vec3 vN; varying vec3 vV;
				void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
			fragmentShader: `uniform vec3 uColor; uniform float uStrength; uniform float uPower; varying vec3 vN; varying vec3 vV;
				void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower); gl_FragColor = vec4(uColor*(0.08+f)*uStrength, 1.0); }`,
			transparent: true,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			side: THREE.DoubleSide,
		}),
	) as THREE.ShaderMaterial;

export const glow = (key: string, color: string, intensity = 2) =>
	memo('glow:' + key, () => new THREE.MeshBasicMaterial({color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false}));

/** CPK-like atom palette tuned for cinematic rendering; `tint` recolours carbon for identity
 * (caffeine = gold, adenosine = blue) while N/O/H keep their chemical colours. */
export const atomMat = (key: string, color: string, emissive: string, ei = 0.35) =>
	memo('atom:' + key, () => new THREE.MeshPhysicalMaterial({color, roughness: 0.25, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, emissive, emissiveIntensity: ei}));

export const disposeAll = () => {
	cache.forEach((m) => m.dispose());
	cache.clear();
};
