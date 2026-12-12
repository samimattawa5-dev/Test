import React, {useLayoutEffect, useState} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {makeCamera, project, SAFE} from './camera';
import type {HeartFrame} from './assets';
import type {Plan} from './plan';

// Machine-readable QC: one 24px block per check in the top-left corner.
// green = pass, red = fail, blue = not applicable. tools/qc.py reads these pixels.
export const QC_CHECKS = ['assets', 'captionSafe', 'captionClearOfHeart', 'labelsSafe', 'hudSafe'] as const;

type R = {x0: number; y0: number; x1: number; y1: number};
const inSafe = (r: R) => r.x0 >= SAFE.x0 - 1 && r.x1 <= SAFE.x1 + 1 && r.y0 >= SAFE.y0 - 1 && r.y1 <= SAFE.y1 + 1;
const inter = (a: R, b: R) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const rect = (e: Element): R => {
	const b = e.getBoundingClientRect();
	return {x0: b.left, y0: b.top, x1: b.right, y1: b.bottom};
};

export const heartScreenRect = (h: HeartFrame, cam: THREE.Camera, w: number, hgt: number): R => {
	const r = {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9};
	for (const v of h.outline) {
		const p = project(v, cam, w, hgt);
		r.x0 = Math.min(r.x0, p.x);
		r.x1 = Math.max(r.x1, p.x);
		r.y0 = Math.min(r.y0, p.y);
		r.y1 = Math.max(r.y1, p.y);
	}
	return r;
};

export const QcOverlay: React.FC<{plan: Plan; heart: HeartFrame | null}> = ({plan, heart}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const [flags, setFlags] = useState<number[]>([]);
	useLayoutEffect(() => {
		const scale = width / (document.querySelector('[data-qc-root]')?.getBoundingClientRect().width || width);
		const sc = (r: R): R => ({x0: r.x0 * scale, y0: r.y0 * scale, x1: r.x1 * scale, y1: r.y1 * scale});
		const out: number[] = [];
		out.push(heart ? 1 : 0);
		const cap = document.querySelector('[data-qc="caption"]');
		if (!cap) {
			out.push(2, 2);
		} else {
			const r = sc(rect(cap));
			const words = [...cap.children].map((c) => {
				const e = c as HTMLElement;
				return {x0: r.x0 + e.offsetLeft, y0: r.y0 + e.offsetTop, x1: r.x0 + e.offsetLeft + e.offsetWidth, y1: r.y0 + e.offsetTop + e.offsetHeight};
			});
			const lines = new Set(words.map((w) => Math.round(w.y0 / 20))).size;
			const wordsInside = words.every((w) => w.x0 >= r.x0 - 1 && w.x1 <= r.x1 + 1 && w.y1 <= r.y1 + 1);
			out.push(inSafe(r) && wordsInside && lines <= 2 ? 1 : 0);
			if (heart) {
				const hr = heartScreenRect(heart, makeCamera(frame / fps, plan, width, height), width, height);
				const tight = words.reduce((a, w) => ({x0: Math.min(a.x0, w.x0), y0: Math.min(a.y0, w.y0), x1: Math.max(a.x1, w.x1), y1: Math.max(a.y1, w.y1)}), {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9});
				const area = (tight.x1 - tight.x0) * (tight.y1 - tight.y0);
				out.push(area > 0 && inter(tight, hr) / area < 0.12 ? 1 : 0);
			} else out.push(0);
		}
		// layout boxes (not animated transforms), in composition pixels
		const box = (e: Element): R => {
			const h = e as HTMLElement;
			return {x0: h.offsetLeft, y0: h.offsetTop, x1: h.offsetLeft + h.offsetWidth, y1: h.offsetTop + h.offsetHeight};
		};
		const labels = [...document.querySelectorAll('[data-qc="label"]')].filter((e) => Number(getComputedStyle(e).opacity) > 0.05);
		const capR = cap ? box(cap) : null;
		const hudEl = document.querySelector('[data-qc="hud"]');
		const hudR = hudEl ? box(hudEl) : null;
		const credEl = document.querySelector('[data-qc="credit"]');
		const credR = credEl && Number(getComputedStyle(credEl).opacity) > 0.05 ? box(credEl) : null;
		const others = [capR, hudR, credR].filter((x): x is R => x !== null);
		const lr = labels.map(box);
		out.push(labels.length === 0 ? 2 : labels.every((e, i) => inSafe(lr[i]) && e.scrollWidth <= e.clientWidth + 1 && others.every((o) => inter(lr[i], o) === 0) && lr.every((q, j) => j === i || inter(lr[i], q) === 0)) ? 1 : 0);
		const hud = document.querySelector('[data-qc="hud"]');
		out.push(hud ? (inSafe(sc(rect(hud))) ? 1 : 0) : 2);
		setFlags(out);
	}, [frame, fps, width, height, plan, heart]);
	return (
		<div style={{position: 'absolute', left: 0, top: 0, display: 'flex'}}>
			{flags.map((f, i) => (
				<div key={i} style={{width: 24, height: 24, background: f === 1 ? '#00ff00' : f === 0 ? '#ff0000' : '#0000ff'}} />
			))}
		</div>
	);
};
