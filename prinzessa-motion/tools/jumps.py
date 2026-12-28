# jumps.py <frames-dir> <bpm> <t0> <cut-beat,...>  sudden changes away from the cuts, plus frames that are nearly black or nearly white
import sys, re, glob
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
F = sorted(glob.glob(sys.argv[1] + '/f*.jpg')); N = [int(re.findall(r'(\d+)\.jpg$', f)[0]) for f in F]; bpm, t0 = map(float, sys.argv[2:4]); cuts = [float(x) for x in sys.argv[4].split(',')]
beat = lambda n: (n / 30 - t0) * bpm / 60
def load(f):
    im = Image.open(f); im.draft('L', (160, 120)); return np.asarray(im.convert('L').resize((160, 120)), dtype=np.float32)
with ThreadPoolExecutor(4) as ex: A = np.stack(list(ex.map(load, F)))
d = np.abs(A[1:] - A[:-1]).mean((1, 2)); near = lambda n: any(abs(beat(n) - c) < .34 for c in cuts)
for i in range(4, len(d) - 4):
    m = np.median(np.r_[d[i - 4:i], d[i + 1:i + 5]])
    if d[i] > 6 and d[i] > 3.2 * m and not near(N[i + 1]): print('jump', N[i + 1], 'beat %.2f' % beat(N[i + 1]), 'change %.1f, around it %.1f' % (d[i], m))
q = A.mean((1, 2)); print('dark ', [n for n, v in zip(N, q) if v < 18]); print('white', [n for n, v in zip(N, q) if v > 225])
