"""Music + SFX bed, synthesized (no paid credits, no samples). Reusable for any project.
usage: python3 tools/bed.py <project_dir> <out.wav>
<project>/sound.json: {"seconds": 49.6, "music": {"chords": [[t, [midi...]], ...], "intensity": [[t, 0..1], ...], "bpm": 70},
                       "events": [{"type": "whoosh|sip|gulp|flow|heart|bind|tick|shimmer", "at": s, "dur": s, "gain": g, "freq": hz}]}"""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
proj, out = sys.argv[1], sys.argv[2]
S = json.load(open(f'{proj}/sound.json')); SR = 48000; T = S['seconds']; N = int(T * SR)
L = np.zeros(N); R = np.zeros(N); rnd = np.random.default_rng(7)
t = np.arange(N) / SR
def env_curve(keys):
    ks = np.array(keys, float); return np.interp(t, ks[:, 0], ks[:, 1])
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def bp(x, f0, f1, o=2): return sosfilt(butter(o, [f0, f1], 'band', fs=SR, output='sos'), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, at, pan=0.0, g=1.0):
    i = int(at * SR); j = min(N, i + len(sig)); sig = sig[:j - i] * g
    L[i:j] += sig * np.sqrt(0.5 * (1 - pan)); R[i:j] += sig * np.sqrt(0.5 * (1 + pan))
# ---------------- music ----------------
M = S['music']; inten = env_curve(M['intensity'])
chords = M['chords']; pad = np.zeros(N); padR = np.zeros(N)
for k, (c0, notes) in enumerate(chords):
    c1 = chords[k + 1][0] if k + 1 < len(chords) else T
    i0, i1 = int(c0 * SR), min(N, int((c1 + 1.2) * SR)); tt = t[i0:i1] - c0
    e = np.minimum(1, tt / 1.4) * np.clip((c1 + 1.2 - c0 - tt) / 1.2, 0, 1)
    for n in notes:
        f = hz(n)
        for det, ch in ((-0.11, 0), (0.09, 1)):
            ph = 2 * np.pi * f * (1 + det / 100) * tt
            v = (np.sin(ph) + 0.32 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * e / len(notes)
            (pad if ch == 0 else padR)[i0:i1] += v
pad = lp(pad, 1800) * (0.20 + 0.20 * inten); padR = lp(padR, 1800) * (0.20 + 0.20 * inten)
L += pad; R += padR
# sub pulse + soft plucks (arpeggio) following the chords, density follows intensity
beat = 60 / M.get('bpm', 70)
for k, (c0, notes) in enumerate(chords):
    c1 = chords[k + 1][0] if k + 1 < len(chords) else T
    b = c0
    while b < c1 - 0.05:
        ii = np.interp(b, t, inten); n = len(t)
        sub = np.sin(2 * np.pi * hz(notes[0] - 12) * t[:int(0.9 * SR)]) * np.exp(-t[:int(0.9 * SR)] * 4) * 0.16 * ii
        add(sub, b)
        for q in range(2 if ii > 0.55 else 1):
            nt = notes[(int(b / beat) + q) % len(notes)] + 12
            d = t[:int(1.6 * SR)]
            pl = (np.sin(2 * np.pi * hz(nt) * d) + 0.25 * np.sin(4 * np.pi * hz(nt) * d)) * np.exp(-d * 3.2) * 0.07 * (0.4 + ii)
            add(pl, b + q * beat / 2, pan=0.35 * (-1) ** q)
        b += beat
# ---------------- sfx ----------------
for ev in S['events']:
    ty, at, d, g = ev['type'], ev['at'], ev.get('dur', 0.6), ev.get('gain', 1.0)
    n = int(d * SR); x = t[:n]; w = rnd.standard_normal(n)
    if ty == 'whoosh':   # rising/falling band-swept noise
        sig = lp(w, 6000) * np.sin(np.pi * x / d) ** 2 * 0.5
        sig = bp(sig, 250, 5000) * np.sin(np.pi * x / d) ** 3 * 0.9
        add(sig, at, pan=ev.get('pan', 0), g=g)
    elif ty == 'shimmer':
        sig = sum(np.sin(2 * np.pi * f * x) * np.exp(-x * 2.2) for f in (1320, 1760, 2640)) * 0.05
        add(sig * np.minimum(1, x / 0.08), at, g=g)
    elif ty == 'sip':    # short slurp: modulated band noise
        am = (0.5 + 0.5 * np.sin(2 * np.pi * 11 * x)) * np.sin(np.pi * x / d)
        add(bp(w, 700, 3500) * am * 0.25, at, g=g)
    elif ty == 'gulp':
        f = 140 * np.exp(-x * 3); sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7) * 0.5 + bp(w, 200, 900) * np.exp(-x * 12) * 0.2
        add(sig, at, g=g)
    elif ty == 'flow':   # liquid rumble with bubbles
        sig = lp(w, 500) * 0.35 * np.sin(np.pi * x / d)
        for b in rnd.uniform(0, d - 0.1, int(d * 9)):
            k = int(b * SR); m = int(0.06 * SR); fb = rnd.uniform(300, 900)
            sig[k:k + m] += np.sin(2 * np.pi * fb * (1 + 2 * x[:m]) * x[:m]) * np.exp(-x[:m] * 60) * 0.12
        add(sig, at, g=g)
    elif ty == 'heart':  # soft lub-dub at given bpm
        bpm = ev.get('bpm', 72); k = 0.0
        while k < d:
            for o, a in ((0, 1), (0.28, 0.7)):
                m = int(0.18 * SR); y = t[:m]
                add(np.sin(2 * np.pi * 52 * y) * np.exp(-y * 22) * 0.55 * a, at + k + o, g=g)
            k += 60 / bpm
    elif ty == 'bind':   # glassy click (molecule docking)
        f = ev.get('freq', 880); m = int(0.5 * SR); y = t[:m]
        sig = (np.sin(2 * np.pi * f * y) + 0.4 * np.sin(2 * np.pi * f * 2.01 * y)) * np.exp(-y * 9) * 0.09 + bp(rnd.standard_normal(m), 2000, 8000) * np.exp(-y * 120) * 0.05
        add(sig, at, pan=ev.get('pan', 0), g=g)
    elif ty == 'tick':   # clock ticks for a time-lapse
        k = 0.0
        while k < d:
            m = int(0.03 * SR); add(bp(rnd.standard_normal(m), 2500, 7000) * np.exp(-t[:m] * 200) * 0.25, at + k, pan=0.2, g=g); k += ev.get('every', 0.25)
mix = np.stack([L, R], 1)
fade = np.minimum(1, t / 0.03) * np.minimum(1, (T - t) / 0.03)
mix *= fade[:, None]
mix /= max(1e-6, np.abs(mix).max()) / 0.7
sf.write(out, mix.astype(np.float32), SR)
print('bed', out, round(T, 2), 's, events', len(S['events']))
