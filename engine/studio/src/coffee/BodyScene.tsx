import React from 'react';
import {SceneCanvas} from '../engine/SceneCanvas';
import type {Shot} from '../engine/camera';
import {BodyWorld, type BodyState} from './body';
import type {CoffeeAssets} from './useAssets';

export const BodyScene: React.FC<{t: number; a: CoffeeAssets; shot: Shot; state: (t: number) => BodyState; seg: string; range?: number}> = ({t, a, shot, state, seg, range = 9}) => (
	<SceneCanvas t={t} shot={shot} background="#04070d" fog={['#05080f', 0.006]} post={{range, bokeh: 3.6, bloom: 0.85, bloomThreshold: 0.6, vignette: 0.62, grain: 0.18}} exposure={1.0}>
		<BodyWorld geo={a.body} t={t} s={state(t)} seg={seg} />
	</SceneCanvas>
);
