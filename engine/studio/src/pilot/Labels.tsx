import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {fontFamily} from './Captions';
import {makeCamera, project, SAFE} from './camera';
import type {Paths, Plan} from './plan';

type Label = {text: string; anchor: THREE.Vector3; side: 1 | -1; from: number; to: number};

export const labelDefs = (paths: Paths, plan: Plan): Label[] => {
	const ph = Object.fromEntries(plan.phrases.map((p) => [p.id, p]));
	const v = (p: number[]) => new THREE.Vector3(p[0], p[1], p[2]);
	const archTop = paths.aorta.reduce((a, b) => (b[1] > a[1] ? b : a));
	const pump = [ph.pump.startMs / 1000 + 0.3, ph.fill.startMs / 1000 - 0.1];
	const fill = [ph.fill.startMs / 1000 + 0.5, plan.durationMs / 1000 + 1];
	return [
		{text: 'Aorta', anchor: v(archTop), side: -1, from: pump[0], to: pump[1]},
		{text: 'Pulmonary artery', anchor: v(paths.pulm_left[Math.floor(paths.pulm_left.length * 0.6)]), side: 1, from: pump[0] + 0.25, to: pump[1]},
		{text: 'Superior vena cava', anchor: v(paths.svc[1]), side: -1, from: fill[0], to: fill[1]},
		{text: 'Inferior vena cava', anchor: v(paths.ivc[Math.floor(paths.ivc.length * 0.45)]), side: -1, from: fill[0] + 0.25, to: fill[1]},
	];
};

// Labels stay below the ECG panel and inside the safe area.
export const LABEL_MIN_Y = 400;
export const layoutLabel = (l: Label, cam: THREE.Camera, width: number, height: number) => {
	const a = project(l.anchor, cam, width, height);
	const boxW = l.text.length * 21 + 52;
	const x = l.side > 0 ? a.x + 90 : a.x - 90 - boxW;
	const cx = Math.min(Math.max(x, SAFE.x0), SAFE.x1 - boxW);
	const y = Math.max(a.y - 30, LABEL_MIN_Y);
	return {a, box: {x: cx, y, w: boxW, h: 60}, clamped: Math.abs(cx - x) > 1 || y !== a.y - 30};
};

export const Labels: React.FC<{paths: Paths; plan: Plan}> = ({paths, plan}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const t = frame / fps;
	const cam = makeCamera(t, plan, width, height);
	return (
		<>
			{labelDefs(paths, plan).map((l) => {
				const o = interpolate(t, [l.from, l.from + 0.35, l.to - 0.3, l.to], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
				if (o <= 0) return null;
				const {a, box} = layoutLabel(l, cam, width, height);
				const lineEnd = l.side > 0 ? box.x : box.x + box.w;
				return (
					<React.Fragment key={l.text}>
						<svg style={{position: 'absolute', left: 0, top: 0, opacity: o}} width={width} height={height}>
							<line x1={a.x} y1={a.y} x2={lineEnd} y2={box.y + 30} stroke="rgba(255,255,255,0.85)" strokeWidth={3} />
							<circle cx={a.x} cy={a.y} r={10} fill="#fff" />
							<circle cx={a.x} cy={a.y} r={20} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
						</svg>
						<div
							data-qc="label"
							style={{
								position: 'absolute',
								left: box.x,
								top: box.y,
								width: box.w,
								height: box.h,
								opacity: o,
								translate: `${(1 - o) * 20 * l.side}px 0px`,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								borderRadius: 30,
								background: 'rgba(8,12,24,0.72)',
								border: '2px solid rgba(255,255,255,0.35)',
								color: '#fff',
								fontFamily,
								fontWeight: 600,
								fontSize: 32,
								whiteSpace: 'nowrap',
								overflow: 'hidden',
							}}
						>
							{l.text}
						</div>
					</React.Fragment>
				);
			})}
		</>
	);
};
