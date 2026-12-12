// One cardiac cycle model shared by the heart deformation, blood flow, ECG and heart sounds.
// 70 bpm => 0.857 s. Phase p in [0,1): atrial systole ~0.02-0.14, ventricular systole ~0.16-0.50,
// relaxation/filling (diastole) for the rest. Electrical events precede mechanical ones.
export const BPM = 70;
export const PERIOD = 60 / BPM;

const smooth = (a: number, b: number, x: number) => {
	const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return k * k * (3 - 2 * k);
};
export const bump = (p: number, a: number, peak: number, b: number) =>
	p <= a || p >= b ? 0 : p < peak ? smooth(a, peak, p) : 1 - smooth(peak, b, p);

export const phaseAt = (t: number) => (((t % PERIOD) + PERIOD) % PERIOD) / PERIOD;

export const cycle = (t: number) => {
	const p = phaseAt(t);
	return {
		p,
		atr: bump(p, 0.02, 0.08, 0.16), // atrial contraction
		ven: bump(p, 0.15, 0.3, 0.52), // ventricular contraction
		atrE: bump(p, -0.01, 0.02, 0.07), // P wave (atrial depolarisation)
		venE: bump(p, 0.1, 0.13, 0.18), // QRS (ventricular depolarisation)
	};
};

export type FlowKind = 'artery' | 'vein';
// Relative blood speed. Arteries: ejection during ventricular systole.
// Great veins: steady return, faster while the atria fill, briefly halted by atrial contraction.
export const flowSpeed = (kind: FlowKind, p: number) =>
	kind === 'artery'
		? 0.06 + 1.0 * bump(p, 0.16, 0.27, 0.5)
		: Math.max(
				-0.05,
				0.32 + 0.35 * bump(p, 0.2, 0.4, 0.58) + 0.3 * bump(p, 0.5, 0.62, 0.85) - 0.4 * bump(p, 0.0, 0.07, 0.15),
			);

// Integrated travel (in "speed seconds") from t=0, deterministic for any frame.
export const flowDistance = (kind: FlowKind, t: number) => {
	const dt = 1 / 240;
	let d = 0;
	for (let x = 0; x < t; x += dt) d += flowSpeed(kind, phaseAt(x)) * dt;
	return d;
};

// ECG-like trace value for phase p (P, QRS, T).
export const ecg = (p: number) => {
	const g = (c: number, w: number, a: number) => a * Math.exp(-(((p - c) / w) ** 2));
	return g(0.03, 0.018, 0.15) + g(0.115, 0.006, -0.12) + g(0.13, 0.007, 1) + g(0.147, 0.007, -0.28) + g(0.38, 0.04, 0.28);
};
