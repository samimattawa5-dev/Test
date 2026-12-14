// Elegant 3D-anchored callout: dot on the anchor, thin leader line, glass pill with text.
// Pills are clamped inside the platform safe area.
import React from 'react';
import {fontFamily} from './Captions';
import {SAFE} from './safe';

export const Callout: React.FC<{
	anchor: {x: number; y: number};
	dx: number;
	dy: number;
	text: string;
	sub?: string;
	color: string;
	o: number; // 0..1 visibility (drives reveal)
	width?: number;
}> = ({anchor, dx, dy, text, sub, color, o, width = 360}) => {
	if (o <= 0.001) return null;
	const h = sub ? 108 : 66;
	let x = anchor.x + dx - (dx < 0 ? width : 0);
	let y = anchor.y + dy - h / 2;
	x = Math.min(SAFE.x1 - width, Math.max(SAFE.x0, x));
	y = Math.min(SAFE.y1 - 280 - h, Math.max(SAFE.y0 + 20, y));
	const ex = dx < 0 ? x + width : x;
	const ey = y + h / 2;
	const len = Math.hypot(ex - anchor.x, ey - anchor.y);
	const ang = (Math.atan2(ey - anchor.y, ex - anchor.x) * 180) / Math.PI;
	const reveal = Math.min(1, o * 1.4);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: Math.min(1, o * 2)}}>
			<div style={{position: 'absolute', left: anchor.x - 9, top: anchor.y - 9, width: 18, height: 18, borderRadius: 9, border: `3px solid ${color}`, boxShadow: `0 0 18px ${color}`, scale: `${0.6 + 0.4 * reveal}`}} />
			<div style={{position: 'absolute', left: anchor.x, top: anchor.y, width: len * reveal, height: 2, background: `linear-gradient(90deg, ${color}, rgba(255,255,255,0.7))`, transformOrigin: '0 50%', rotate: `${ang}deg`}} />
			<div
				data-qc="label"
				style={{
					position: 'absolute',
					left: x,
					top: y,
					width,
					height: h,
					borderRadius: 18,
					background: 'rgba(8,12,22,0.55)',
					border: `1.5px solid ${color}`,
					backdropFilter: 'blur(6px)',
					boxShadow: `0 6px 30px rgba(0,0,0,0.45), inset 0 0 22px ${color}22`,
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'center',
					padding: '0 22px',
					fontFamily,
					color: 'white',
					clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0 round 18px)`,
				}}
			>
				<div style={{fontWeight: 800, fontSize: 36, letterSpacing: 0.5, color}}>{text}</div>
				{sub ? <div style={{fontWeight: 600, fontSize: 26, opacity: 0.88, marginTop: 4}}>{sub}</div> : null}
			</div>
		</div>
	);
};
