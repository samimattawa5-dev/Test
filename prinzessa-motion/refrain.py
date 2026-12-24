"""Second arrangement of the song cut: starts with the refrain and stays under 60 s, so a sound from the app's library fits without searching.
usage: python3 -I refrain.py <frames of the song cut> <out dir> [<wav of the song cut> <out wav>]
The refrain is sung twice with the same phrasing, 96 beats apart, so beat 97 can be followed by beat 1. 18 frames per beat."""
import os, sys, wave
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; A, B, C, D = 1406, 1746, 18, 1463
order = list(range(A, B)) + list(range(C, D)); os.makedirs(dst, exist_ok=True)
for n, f in enumerate(order):
    p = f'{dst}/f{n:04d}.jpg'
    if os.path.lexists(p): os.remove(p)
    k = n - (B - A)
    if 0 <= k < 9:                                   # whip into the street scene, like every other scene change
        x = np.asarray(Image.open(f'{src}/f{f:04d}.jpg').convert('RGB'), float); w = x.shape[1]; s = w * .24 * (1 - k / 9) ** 2; acc = np.zeros_like(x)
        for q in np.linspace(0, 1, 28): acc += np.roll(np.pad(x, ((0, 0), (w // 3, w // 3), (0, 0)), 'reflect'), int(q * s), 1)[:, w // 3:w // 3 + w]
        Image.fromarray((acc / 28).round().clip(0, 255).astype('u1')).save(p, quality=95)
    else: os.symlink(os.path.abspath(f'{src}/f{f:04d}.jpg'), p)
print(len(order), 'frames', len(order) / 30, 's')
if len(sys.argv) > 4:
    w = wave.open(sys.argv[3]); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768; i = lambda f: round(f / 30 * sr); h = sr // 100
    a, b = x[i(A):i(B) + h], x[i(C) - h:i(D)]; r = np.linspace(0, 1, 2 * h)[:, None]
    o = np.concatenate([a[:-2 * h], a[-2 * h:] * np.cos(r * np.pi / 2) ** 2 + b[:2 * h] * np.sin(r * np.pi / 2) ** 2, b[2 * h:]]); f = int(.35 * sr); o[-f:] *= np.linspace(1, 0, f)[:, None]; g = int(.01 * sr); o[:g] *= np.linspace(0, 1, g)[:, None]
    v = wave.open(sys.argv[4], 'wb'); v.setnchannels(2); v.setsampwidth(2); v.setframerate(sr); v.writeframes((o.clip(-1, 1) * 32767).astype('<i2').tobytes()); print('audio', len(o) / sr, 's')
