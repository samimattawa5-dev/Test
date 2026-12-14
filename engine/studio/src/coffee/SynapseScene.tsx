import React from 'react';
import {SceneCanvas} from '../engine/SceneCanvas';
import {ramp} from '../engine/anim';
import {SynapseWorld} from './synapse';
import {SYNAPSE_SHOT, TIMELAPSE_SHOT} from './shots';
import type {CoffeeAssets} from './useAssets';

export const SynapseScene: React.FC<{t: number; a: CoffeeAssets; timelapse?: boolean}> = ({t, a, timelapse}) => {
	const mood = timelapse ? ramp(t, 37.6, 43, (x) => x) : 0;
	return (
		<SceneCanvas t={t} shot={timelapse ? TIMELAPSE_SHOT : SYNAPSE_SHOT} background={timelapse ? '#06070f' : '#070612'} fog={['#0a0a1c', 0.012]}
			post={{range: timelapse ? 7 : 4.5, bokeh: 3.2, bloom: 1.0, bloomThreshold: 0.55, vignette: 0.6, grain: 0.18}} exposure={timelapse ? 1.0 - 0.15 * mood : 1.05}>
			<SynapseWorld t={t} mols={a.mols} mood={mood} />
		</SceneCanvas>
	);
};
