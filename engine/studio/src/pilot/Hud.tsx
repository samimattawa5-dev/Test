import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontFamily} from './Captions';
import {SAFE} from './camera';
import {BPM, ecg, PERIOD, phaseAt} from './cycle';

// Monitor-style ECG strip, driven by the same cycle as the heart.
export const Hud: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const W = 330;
	const H = 70;
	const span = 2.2 * PERIOD;
	let d = '';
	for (let i = 0; i <= 160; i++) {
		const x = (i / 160) * W;
		const tt = t - span + (i / 160) * span;
		const y = H * 0.68 - ecg(phaseAt(tt)) * H * 0.55;
		d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
	}
	const fade = interpolate(t, [0.2, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div data-qc="hud" style={{position: 'absolute', left: SAFE.x0, top: SAFE.y0 + 10, opacity: fade, fontFamily, color: '#fff', background: 'rgba(4,6,14,0.45)', borderRadius: 18, padding: '10px 16px 8px'}}>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 10, fontSize: 30, fontWeight: 800}}>
				<span style={{color: '#ff5468'}}>{BPM}</span>
				<span style={{fontSize: 22, fontWeight: 600, opacity: 0.75}}>BPM</span>
			</div>
			<svg width={W} height={H} style={{display: 'block', marginTop: 4}}>
				<path d={d} fill="none" stroke="#ff5468" strokeWidth={3} strokeLinejoin="round" />
				<circle cx={W} cy={H * 0.68 - ecg(phaseAt(t)) * H * 0.55} r={5} fill="#fff" />
			</svg>
		</div>
	);
};
