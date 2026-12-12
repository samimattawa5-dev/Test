"""Heart sounds (S1 at AV-valve closure, S2 at semilunar closure) + low ambient pad,
timed with the same 70 bpm cycle the renderer uses (src/pilot/cycle.ts)."""
import sys, numpy as np, soundfile as sf
out, dur = sys.argv[1], float(sys.argv[2]); SR = 48000; BPM = 70; T = 60/BPM
t = np.arange(int(dur*SR))/SR; y = np.zeros_like(t)
def thump(t0, f, amp, decay):
    m = t >= t0; x = t[m]-t0
    y[m] += amp*np.sin(2*np.pi*f*x*(1-0.25*x))*np.exp(-decay*x)*(1-np.exp(-400*x))
k = 0
while k*T < dur:
    thump(k*T + 0.15*T, 48, 0.55, 22)   # S1
    thump(k*T + 0.47*T, 62, 0.32, 30)   # S2
    k += 1
pad = 0.05*np.sin(2*np.pi*55*t)+0.035*np.sin(2*np.pi*82.4*t+0.5)+0.02*np.sin(2*np.pi*110*t*(1+0.002*np.sin(0.7*t)))
fade = np.minimum(1, t/1.2)*np.minimum(1, (dur-t)/0.8)
sf.write(out, (y*0.8+pad)*fade, SR)
print('ok', out)
