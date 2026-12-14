import React from 'react';
import {EASE, type Key, type V3} from '../engine/anim';
import type {Shot} from '../engine/camera';
import {SceneCanvas} from '../engine/SceneCanvas';
import {BrainWorld, GutWorld, VesselWorld, vesselCam} from './micro';
import {BRAIN_SHOT, GUT_SHOT} from './shots';
import type {CoffeeAssets} from './useAssets';

export const GutScene: React.FC<{t: number; a: CoffeeAssets}> = ({t, a}) => (
	<SceneCanvas t={t} shot={GUT_SHOT} background="#2a0a0e" fog={['#3a0e12', 0.03]} post={{range: 3, bokeh: 3.4, bloom: 0.9, bloomThreshold: 0.62, vignette: 0.6, grain: 0.18}}>
		<GutWorld t={t} mols={a.mols} />
	</SceneCanvas>
);

// camera rides the vessel centreline: keys sampled from the curve (C1 spline through them)
const vk: Key<V3>[] = [], vt: Key<V3>[] = [];
for (let t = 13.6; t <= 18.21; t += 0.3) {
	const c = vesselCam(t);
	vk.push([t, [c.pos.x, c.pos.y, c.pos.z]]);
	vt.push([t, [c.ahead.x, c.ahead.y, c.ahead.z]]);
}
const VESSEL_SHOT: Shot = {pos: vk, target: vt, fov: [[13.6, 52], [18.2, 60]], roll: [[13.6, 0], [15.5, 0.25], [18.2, 0.5]], ease: EASE.linear, shake: 0.04, near: 0.05};

export const VesselScene: React.FC<{t: number; a: CoffeeAssets}> = ({t, a}) => (
	<SceneCanvas t={t} shot={VESSEL_SHOT} background="#1a0204" fog={['#3a0608', 0.035]} post={{focus: 3.4, range: 1.6, bokeh: 4.0, bloom: 1.0, bloomThreshold: 0.6, vignette: 0.7, grain: 0.2}}>
		<VesselWorld t={t} mols={a.mols} />
	</SceneCanvas>
);

export const BrainScene: React.FC<{t: number; a: CoffeeAssets}> = ({t, a}) => (
	<SceneCanvas t={t} shot={BRAIN_SHOT} background="#05060e" fog={['#070a16', 0.01]} post={{range: 8, bokeh: 3.0, bloom: 0.9, bloomThreshold: 0.6, vignette: 0.62, grain: 0.18}}>
		<BrainWorld t={t} geo={a.body} />
	</SceneCanvas>
);
