# sheet.py <frames-dir> <out.jpg> [first last step]  contact sheet; without a range 30 pictures over the whole video
import sys, re, glob, os
from PIL import Image, ImageDraw
d, o = sys.argv[1:3]; F = {int(re.findall(r'(\d+)\.jpg$', f)[0]): f for f in glob.glob(d + '/f*.jpg')}; n = max(F) + 1
L = list(range(*map(int, (sys.argv[3], int(sys.argv[4]) + 1, sys.argv[5])))) if len(sys.argv) > 5 else [round((i + .5) * n / 30) for i in range(30)]
L = [f for f in L if f in F]; C, w, h = 6, 330, 248; a = Image.open(F[L[0]]); w, h = (w, h) if a.width > a.height else (240, round(240 * a.height / a.width)); s = Image.new('RGB', (C * w, -(-len(L) // C) * h))
for i, f in enumerate(L):
    m = Image.open(F[f]).convert('RGB').resize((w, h), Image.LANCZOS); ImageDraw.Draw(m).text((4, h - 14), f'{f}  {f / 30:.1f}s', fill='white'); s.paste(m, (i % C * w, i // C * h))
s.save(o, quality=88); print(len(L), 'pictures', o)
