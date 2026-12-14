// Cinematic post stack built directly on `postprocessing` (explicit sizes, explicit render order):
// depth of field (bokeh), bloom (mipmap), vignette, film grain, SMAA.
// Parameters are updated in place every frame; effects are created once (no shader recompiles).
import {useFrame, useThree} from '@react-three/fiber';
import {BlendFunction, BloomEffect, DepthOfFieldEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect} from 'postprocessing';
import React, {useEffect, useMemo} from 'react';
import {getInputProps, useVideoConfig} from 'remotion';
import * as THREE from 'three';

export type PostParams = {focus: number; range: number; bokeh: number; bloom?: number; bloomThreshold?: number; vignette?: number; grain?: number; dof?: boolean};

export const CinePost: React.FC<PostParams> = (p) => {
	const {gl, scene, camera} = useThree();
	const {width, height} = useVideoConfig();
	const fx: string = (getInputProps().fx as string) ?? 'dof,bloom,vig,noise,smaa';
	const c = useMemo(() => {
		const composer = new EffectComposer(gl, {frameBufferType: THREE.HalfFloatType, multisampling: 0});
		composer.addPass(new RenderPass(scene, camera));
		const dof = new DepthOfFieldEffect(camera, {worldFocusDistance: p.focus, worldFocusRange: p.range, bokehScale: p.bokeh, resolutionScale: 0.5});
		const bloom = new BloomEffect({intensity: p.bloom ?? 0.9, luminanceThreshold: p.bloomThreshold ?? 0.62, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.72});
		const vig = new VignetteEffect({offset: 0.22, darkness: p.vignette ?? 0.62});
		const noise = new NoiseEffect({blendFunction: BlendFunction.SOFT_LIGHT, premultiply: true});
		noise.blendMode.opacity.value = p.grain ?? 0.2;
		const smaa = new SMAAEffect();
		const tone = new ToneMappingEffect({mode: ToneMappingMode.ACES_FILMIC});
		const list = [fx.includes('dof') && p.dof !== false ? dof : null, fx.includes('bloom') ? bloom : null, tone, fx.includes('vig') ? vig : null, fx.includes('noise') ? noise : null].filter(Boolean) as never[];
		if (list.length) composer.addPass(new EffectPass(camera, ...list));
		if (fx.includes('smaa')) composer.addPass(new EffectPass(camera, smaa));
		composer.setSize(width, height, false);
		return {composer, dof, bloom};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [gl, scene, camera, width, height]);
	useEffect(() => () => c.composer.dispose(), [c]);
	c.dof.cocMaterial.worldFocusDistance = p.focus;
	c.dof.cocMaterial.worldFocusRange = p.range;
	c.dof.bokehScale = p.bokeh;
	c.bloom.intensity = p.bloom ?? 0.9;
	useFrame(() => {
		gl.autoClear = true;
		c.composer.render(1 / 60);
	}, 1);
	return null;
};
