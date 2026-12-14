// 2D layer: title cards, 3D-anchored callouts, time-lapse indicator, captions, footnote, credit.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {EASE, ramp, win} from '../engine/anim';
import {Callout} from '../engine/Callout';
import {Captions, type CapPlan, fontFamily} from '../engine/Captions';
import {projectPoint} from '../engine/project';
import {SAFE} from '../engine/safe';
import {bolusPos} from './body';
import {caffeineLevel, pocket, RECEPTORS} from './synapse';
import {BODY_A2_SHOT, GUT_SHOT, SYNAPSE_SHOT} from './shots';

const GOLD = '#ffc15a';
const BLUE = '#6fb0ff';

const Title: React.FC<{text: string; t: number; t0: number; t1: number; size?: number; top?: number}> = ({text, t, t0, t1, size = 74, top = 300}) => {
	const words = text.split(' ');
	const out = 1 - ramp(t, t1 - 0.45, t1, EASE.in);
	if (t < t0 - 0.1 || t > t1) return null;
	return (
		<div data-qc="title" style={{position: 'absolute', left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: 'white', opacity: out, textShadow: '0 6px 30px rgba(0,0,0,0.8)'}}>
			{words.map((w, i) => {
				const k = ramp(t, t0 + i * 0.09, t0 + i * 0.09 + 0.45, EASE.out);
				return (
					<span key={i} style={{display: 'inline-block', margin: '0 10px', opacity: k, translate: `0 ${(1 - k) * 30}px`, filter: `blur(${(1 - k) * 8}px)`}}>
						{w}
					</span>
				);
			})}
			<div style={{margin: '18px auto 0', width: 140 * ramp(t, t0 + 0.3, t0 + 1.0, EASE.out), height: 4, borderRadius: 2, background: GOLD, boxShadow: `0 0 16px ${GOLD}`}} />
		</div>
	);
};

export const Overlay: React.FC<{plan: CapPlan}> = ({plan}) => {
	const frame = useCurrentFrame();
	const {fps, width: W, height: H} = useVideoConfig();
	const t = frame / fps;
	const P = (shot: Parameters<typeof projectPoint>[0], p: THREE.Vector3) => projectPoint(shot, t, p, W, H);
	const o = (a: number, b: number) => win(t, a, a + 0.45, b - 0.35, b);
	return (
		<>
			<Title text="Kaffee blockiert Müdigkeit?" t={t} t0={0.35} t1={3.5} />
			{/* S2 */}
			{t > 7.9 && t < 10.9 ? <Callout anchor={P(BODY_A2_SHOT, new THREE.Vector3(0.05, -24.4, -1.33))} dx={70} dy={-60} text="Speiseröhre" color={GOLD} o={o(8.1, 9.7)} width={330} /> : null}
			{t > 9.6 && t < 10.95 ? <Callout anchor={P(BODY_A2_SHOT, new THREE.Vector3(4.4, -46.5, 5))} dx={80} dy={-120} text="Magen" color={GOLD} o={o(9.7, 10.9)} width={220} /> : null}
			{/* S3 */}
			{t > 10.9 && t < 13.9 ? <Callout anchor={P(GUT_SHOT, new THREE.Vector3(1.8, 1.4, -2.5))} dx={90} dy={-160} text="Dünndarm" sub="Zotten nehmen Koffein auf" color={GOLD} o={o(11.0, 12.3)} width={420} /> : null}
			{t > 12.3 && t < 13.9 ? <Callout anchor={P(GUT_SHOT, new THREE.Vector3(-0.27, 2.0, 0.1))} dx={-80} dy={-140} text="Kapillare" sub="→ Blutbahn" color="#ff6a6a" o={o(12.4, 13.8)} width={300} /> : null}
			{/* S4 */}
			{t > 14.2 && t < 16.4 ? <Callout anchor={{x: W * 0.62, y: H * 0.47}} dx={30} dy={-260} text="Koffein" sub="im Blutplasma" color={GOLD} o={o(14.4, 16.3)} width={300} /> : null}
			{/* S5: adenosine */}
			{t > 21.2 && t < 24.5 ? <Callout anchor={P(SYNAPSE_SHOT, pocket(3).add(new THREE.Vector3(0, 0.3, 0)))} dx={60} dy={-190} text="Adenosin" sub="bindet → Signal „müde“" color={BLUE} o={o(21.3, 24.4)} width={380} /> : null}
			{t > 22.2 && t < 24.5 ? <Callout anchor={P(SYNAPSE_SHOT, new THREE.Vector3(RECEPTORS[2][0], -1.6, RECEPTORS[2][1] + 1.4))} dx={-60} dy={170} text="Adenosin-Rezeptor" color="#b9a4ff" o={o(22.3, 24.4)} width={480} /> : null}
			{/* S6: caffeine, then normal vs caffeine-bound comparison */}
			{t > 25.0 && t < 27.9 ? <Callout anchor={P(SYNAPSE_SHOT, pocket(1).add(new THREE.Vector3(0, 0.4, 0)))} dx={70} dy={-230} text="Koffein" sub="besetzt den Rezeptor" color={GOLD} o={o(25.1, 27.8)} width={360} /> : null}
			{t > 28.0 && t < 32.4 ? (
				<>
					<Callout anchor={P(SYNAPSE_SHOT, pocket(0).add(new THREE.Vector3(0, 0.3, 0)))} dx={-40} dy={-300} text="Normal" sub="Adenosin → Signal" color={BLUE} o={o(28.1, 32.3)} width={300} />
					<Callout anchor={P(SYNAPSE_SHOT, pocket(1).add(new THREE.Vector3(0, 0.3, 0)))} dx={40} dy={-300} text="Mit Koffein" sub="Signal blockiert" color={GOLD} o={o(28.5, 32.3)} width={320} />
				</>
			) : null}
			{/* S8: time-lapse indicator (no hour figures: caffeine half-life varies strongly between people) */}
			{t > 37.5 && t < 43.4 ? <TimeLapse t={t} o={o(37.6, 43.3)} /> : null}
			{/* footnote for the molecular model */}
			<Foot t={t} o={Math.max(o(24.6, 32.3), o(37.6, 43.3))} />
			{/* S9 final message */}
			<Title text="Kaffee ersetzt keinen Schlaf." t={t} t0={43.7} t1={48.9} size={70} top={300} />
			<Captions plan={plan} top={1262} accent={GOLD} fontSize={58} box={false} />
			<Credit o={win(t, 44.4, 45, 48.4, 48.9)} />
		</>
	);
};

const TimeLapse: React.FC<{t: number; o: number}> = ({t, o}) => {
	const lvl = caffeineLevel(t);
	const spin = (t - 37.5) * 300;
	return (
		<div data-qc="hud" style={{position: 'absolute', left: SAFE.x0, top: SAFE.y0 + 10, width: 420, opacity: o, fontFamily, color: 'white'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16}}>
				<div style={{width: 54, height: 54, borderRadius: 27, border: '3px solid rgba(255,255,255,0.85)', position: 'relative'}}>
					<div style={{position: 'absolute', left: 25.5, top: 8, width: 3, height: 19, background: 'white', transformOrigin: '50% 100%', rotate: `${spin}deg`}} />
					<div style={{position: 'absolute', left: 25.5, top: 13, width: 3, height: 14, background: GOLD, transformOrigin: '50% 100%', rotate: `${spin / 12}deg`}} />
				</div>
				<div>
					<div style={{fontWeight: 800, fontSize: 34}}>Zeitraffer</div>
					<div style={{fontWeight: 600, fontSize: 24, opacity: 0.85}}>einige Stunden später</div>
				</div>
			</div>
			<div style={{marginTop: 18, fontWeight: 600, fontSize: 24, opacity: 0.9}}>Koffein im Gehirn</div>
			<div style={{marginTop: 8, width: 360, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.15)', overflow: 'hidden'}}>
				<div style={{width: `${lvl * 100}%`, height: '100%', borderRadius: 6, background: `linear-gradient(90deg, #ffb340, ${GOLD})`, boxShadow: `0 0 14px ${GOLD}`}} />
			</div>
		</div>
	);
};

const Foot: React.FC<{t: number; o: number}> = ({o}) =>
	o > 0.001 ? (
		<div data-qc="foot" style={{position: 'absolute', left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 1212, textAlign: 'center', fontFamily, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: 'rgba(255,255,255,0.7)', opacity: o, textTransform: 'uppercase'}}>
			Vereinfachtes Lehrmodell · nicht maßstabsgetreu
		</div>
	) : null;

const Credit: React.FC<{o: number}> = ({o}) =>
	o > 0.001 ? (
		<div data-qc="credit" style={{position: 'absolute', left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 1212, textAlign: 'center', fontFamily, fontWeight: 600, fontSize: 18, color: 'rgba(255,255,255,0.6)', opacity: o}}>
			3D-Anatomie: BodyParts3D © DBCLS (CC BY-SA 2.1 JP) · Moleküle: RDKit
		</div>
	) : null;

export const _keep = {bolusPos};
