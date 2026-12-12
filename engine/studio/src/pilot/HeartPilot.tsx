import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {loadAssets, type Assets} from './assets';
import {Captions, fontFamily} from './Captions';
import {Heart3D} from './Heart3D';
import {Hud} from './Hud';
import {Labels} from './Labels';
import type {Plan} from './plan';
import {QcOverlay} from './Qc';

export type HeartPilotProps = {plan: Plan | null; qc: boolean};

const Credit: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const o = interpolate(frame, [durationInFrames - 1.3 * fps, durationInFrames - 0.9 * fps], [0, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div data-qc="credit" style={{position: 'absolute', left: 450, width: 480, top: 250, fontFamily, fontSize: 17, fontWeight: 600, color: '#fff', opacity: o, textAlign: 'right'}}>
			3D anatomy: BodyParts3D © DBCLS, CC BY-SA 2.1 JP
		</div>
	);
};

export const HeartPilot: React.FC<HeartPilotProps> = ({plan, qc}) => {
	const {width, height} = useVideoConfig();
	const [assets, setAssets] = useState<Assets | null>(null);
	const [handle] = useState(() => delayRender('Loading anatomy models'));
	useEffect(() => {
		loadAssets()
			.then((a) => {
				setAssets(a);
				continueRender(handle);
			})
			.catch((e) => cancelRender(e));
	}, [handle]);
	if (!plan) throw new Error('plan.json missing: run tools/voice.py first');
	return (
		<AbsoluteFill data-qc-root style={{background: 'radial-gradient(120% 70% at 50% 38%, #2a070d 0%, #10040a 45%, #030208 100%)'}}>
			{assets ? (
				<ThreeCanvas
					width={width}
					height={height}
					shadows
					camera={{fov: 30, near: 0.5, far: 600, position: [0, 0, 40]}}
					gl={{antialias: true, alpha: true, preserveDrawingBuffer: true}}
					onCreated={({gl}) => {
						gl.toneMapping = THREE.ACESFilmicToneMapping;
						gl.toneMappingExposure = 1.05;
					}}
				>
					<Heart3D assets={assets} plan={plan} />
				</ThreeCanvas>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)'}} />
			<Hud />
			{assets ? <Labels paths={assets.paths} plan={plan} /> : null}
			<Captions plan={plan} />
			<Credit />
			<Audio src={staticFile('pilot/vo.wav')} />
			<Audio src={staticFile('pilot/heart.wav')} volume={0.55} />
			{qc ? <QcOverlay plan={plan} heart={assets?.heart ?? null} /> : null}
		</AbsoluteFill>
	);
};
