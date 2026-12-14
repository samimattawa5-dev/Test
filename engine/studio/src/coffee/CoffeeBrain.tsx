import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, getInputProps, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CapPlan} from '../engine/Captions';
import {Overlay} from './Overlay';
import {s1s2State, s7State, s9State} from './body';
import {BodyScene} from './BodyScene';
import {BODY_A1_SHOT, BODY_A2_SHOT, BODY_B_SHOT, BODY_C_SHOT} from './shots';
import {BrainScene, GutScene, VesselScene} from './MicroScenes';
import {SynapseScene} from './SynapseScene';
import {useCoffeeAssets} from './useAssets';

export type CoffeeProps = {plan: CapPlan | null; qc: boolean; audio?: 'full' | 'novo' | 'none'};

const Seg: React.FC<{from: number; to: number; fade?: number; flash?: boolean; children: (t: number) => React.ReactNode}> = ({from, to, fade = 0, flash = false, children}) => {
	const {fps} = useVideoConfig();
	const f0 = Math.round(from * fps);
	return (
		<Sequence from={f0} durationInFrames={Math.round(to * fps) - f0} premountFor={Math.round(0.25 * fps)}>
			<SegInner f0={f0} fade={fade} flash={flash}>{children}</SegInner>
		</Sequence>
	);
};
// transition in: cross-dissolve with a slight push (scale 1.06 -> 1) and optional light flash
const SegInner: React.FC<{f0: number; fade: number; flash: boolean; children: (t: number) => React.ReactNode}> = ({f0, fade, flash, children}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const k = fade > 0 ? Math.min(1, frame / (fade * fps)) : 1;
	const e = k * k * (3 - 2 * k);
	const fl = flash ? Math.sin(Math.PI * Math.min(1, frame / (fade * fps * 1.4))) : 0;
	return (
		<AbsoluteFill style={{opacity: e, transform: `scale(${1.06 - 0.06 * e})`}}>
			{children((frame + f0) / fps)}
			{fl > 0.01 ? <AbsoluteFill style={{background: '#ffe6c8', opacity: fl * 0.55, mixBlendMode: 'screen'}} /> : null}
		</AbsoluteFill>
	);
};

// match transition through the pupil: the dark pupil grows to fill the frame, then opens again
const IrisWipe: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const t = frame / fps;
	if (t < at - 0.35 || t > at + 0.4) return null;
	const close = Math.min(1, Math.max(0, (t - (at - 0.35)) / 0.35));
	const open = Math.min(1, Math.max(0, (t - at) / 0.4));
	const k = t < at ? 1 - close * close : open * open * (3 - 2 * open);
	const r = k * Math.hypot(width, height) * 0.55;
	return <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent ${r}px, #000 ${r + 60}px)`}} />;
};

export const CoffeeBrain: React.FC<CoffeeProps> = ({plan, audio = 'full'}) => {
	const a = useCoffeeAssets();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{a ? (
				<>
					<Seg from={0} to={4.05}>{(t) => <BodyScene t={t} a={a} shot={BODY_A1_SHOT} state={s1s2State} seg="a1" range={4} />}</Seg>
					<Seg from={4.0} to={10.95}>{(t) => <BodyScene t={t} a={a} shot={BODY_A2_SHOT} state={s1s2State} seg="a2" />}</Seg>
					<IrisWipe at={4.0} />
					<Seg from={10.4} to={14.1} fade={0.5}>{(t) => <GutScene t={t} a={a} />}</Seg>
					<Seg from={13.6} to={18.0} fade={0.5}>{(t) => <VesselScene t={t} a={a} />}</Seg>
					<Seg from={17.4} to={21.0} fade={0.6} flash>{(t) => <BrainScene t={t} a={a} />}</Seg>
					<Seg from={20.4} to={32.5} fade={0.6}>{(t) => <SynapseScene t={t} a={a} />}</Seg>
					<Seg from={32.0} to={37.6} fade={0.5}>{(t) => <BodyScene t={t} a={a} shot={BODY_B_SHOT} state={s7State} seg="b" />}</Seg>
					<Seg from={37.2} to={43.5} fade={0.5}>{(t) => <SynapseScene t={t} a={a} timelapse />}</Seg>
					<Seg from={43.0} to={49.6} fade={0.6}>{(t) => <BodyScene t={t} a={a} shot={BODY_C_SHOT} state={s9State} seg="c" />}</Seg>
				</>
			) : null}
			{plan && !getInputProps().nooverlay ? <Overlay plan={plan} /> : null}
			{audio === 'full' ? <Audio src={staticFile('coffee/vo.wav')} /> : null}
			{audio !== 'none' ? <Audio src={staticFile('coffee/bed.wav')} /> : null}
		</AbsoluteFill>
	);
};
