import {createTikTokStyleCaptions} from '@remotion/captions';
import {loadFont} from '@remotion/fonts';
import React from 'react';
import {Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SAFE} from './safe';
export type CapPlan = {durationMs: number; phrases: {startMs: number; endMs: number}[]; captions: {text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null; highlight?: boolean}[]};

// Local font files: the render browser cannot reach Google Fonts through this network.
export const fontFamily = 'Montserrat';
for (const w of ['600', '800']) loadFont({family: fontFamily, url: staticFile(`fonts/Montserrat-${w}.ttf`), weight: w});
export const CAPTION_TOP = 1215;

// One page per spoken phrase; words appear as they are spoken; keywords get the accent.
export const Captions: React.FC<{plan: CapPlan; top?: number; accent?: string; fontSize?: number; box?: boolean}> = ({plan, top = CAPTION_TOP, accent = '#ff5468', fontSize = 66, box = true}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const ms = (frame / fps) * 1000;
	// TikTok-style pages (a few words each), never crossing a phrase boundary.
	const hl = new Set(plan.captions.filter((c) => c.highlight).map((c) => c.startMs));
	const pages: {startMs: number; endMs: number; words: {text: string; startMs: number; endMs: number; highlight: boolean}[]}[] = createTikTokStyleCaptions({captions: plan.captions, combineTokensWithinMilliseconds: 1500}).pages.map((p) => ({
		startMs: p.startMs,
		endMs: p.startMs + p.durationMs,
		words: p.tokens.map((tk) => ({text: tk.text, startMs: tk.fromMs, endMs: tk.toMs, highlight: hl.has(tk.fromMs)})),
	}));
	// Never leave a single word alone on a page: join it to the previous page of the same phrase.
	const phraseOf = (t: number) => plan.phrases.findIndex((p) => t >= p.startMs - 50 && t <= p.endMs + 50);
	for (let i = pages.length - 1; i > 0; i--) {
		if (pages[i].words.length === 1 && phraseOf(pages[i].startMs) === phraseOf(pages[i - 1].startMs)) {
			pages[i - 1].words.push(...pages[i].words);
			pages[i - 1].endMs = pages[i].endMs;
			pages.splice(i, 1);
		}
	}
	const idx = pages.findIndex((p, i) => ms >= p.startMs - 120 && ms < (pages[i + 1]?.startMs ?? plan.durationMs + 1e6) - 120);
	if (idx < 0) return null;
	const page = pages[idx];
	const out = interpolate(ms, [page.endMs + 250, page.endMs + 450], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const isLast = idx === pages.length - 1;
	return (
		<div
			data-qc="caption"
			style={{
				position: 'absolute',
				left: SAFE.x0,
				width: SAFE.x1 - SAFE.x0,
				top,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				columnGap: 12,
				fontFamily,
				fontWeight: 800,
				fontSize,
				lineHeight: 1.16,
				color: 'white',
				textAlign: 'center',
				opacity: isLast ? 1 : out,
				textShadow: '0 4px 24px rgba(0,0,0,0.85), 0 2px 4px rgba(0,0,0,0.9)',
			}}
		>
			{page.words.map((w, i) => {
				const p = interpolate(ms, [w.startMs - 60, w.startMs + 160], [0, 1], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
					easing: Easing.bezier(0.2, 0.9, 0.2, 1),
				});
				const active = ms >= w.startMs && ms < w.endMs + 80;
				return (
					<span
						key={i}
						style={{
							position: 'relative',
							opacity: p,
							translate: `0px ${(1 - p) * 26}px`,
							color: w.highlight ? accent : active ? '#ffffff' : 'rgba(255,255,255,0.92)',
							padding: '0 6px',
							whiteSpace: 'nowrap',
						}}
					>
						{w.highlight && box ? (
							<span
								style={{
									position: 'absolute',
									inset: '10px -4px 6px',
									borderRadius: 14,
									background: 'rgba(255,40,70,0.16)',
									border: '3px solid rgba(255,84,104,0.85)',
									scale: `${interpolate(ms, [w.startMs, w.startMs + 220], [0.85, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}`,
									opacity: interpolate(ms, [w.startMs, w.startMs + 120], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
								}}
							/>
						) : null}
						<span style={{position: 'relative'}}>{w.text.trim()}</span>
					</span>
				);
			})}
		</div>
	);
};
