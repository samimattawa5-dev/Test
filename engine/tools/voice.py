"""Free voice stage (no credits). Providers: kokoro (EN), piper (DE/other, Thorsten etc.).
Each phrase is synthesized separately and cached by hash -> phrase boundaries are exact.
Phrase placement: optional "at" (seconds) anchors a phrase to its scene; otherwise it follows the previous one.
Word times inside a phrase follow syllable weights (no forced aligner available offline)."""
import sys, json, hashlib, os, re, numpy as np, soundfile as sf
proj, out_dir = sys.argv[1], sys.argv[2]
S = json.load(open(f'{proj}/script.json')); V = S['voice']
if V['provider'] not in ('kokoro', 'piper'): sys.exit('paid provider: generate only after script approval (paidApproved=true)')
cache = f'{proj}/cache/voice'; os.makedirs(cache, exist_ok=True)
SR = 48000; GAP = V.get('gap', 0.18); LEAD = V.get('lead', 0.25); eng = {}
def syl(w): return max(1, len(re.findall(r'[aeiouyäöü]+', w.lower())))
def synth(text):
    if V['provider'] == 'kokoro':
        if 'k' not in eng:
            from kokoro_onnx import Kokoro
            eng['k'] = Kokoro('assets/tts/kokoro-v1.0.onnx', 'assets/tts/voices-v1.0.bin')
        return eng['k'].create(text, voice=V['voice'], speed=V['speed'], lang=V.get('lang', 'en-us'))
    from piper_tts import PiperVoice, SynthesisConfig
    if 'p' not in eng: eng['p'] = PiperVoice.load(V['model'])
    cfg = SynthesisConfig(length_scale=V.get('lengthScale', 1.0), noise_scale=V.get('noiseScale', 0.667), noise_w_scale=V.get('noiseW', 0.8))
    a = np.concatenate([c.audio_int16_array for c in eng['p'].synthesize(text, syn_config=cfg)]).astype(np.float32) / 32768
    return a, eng['p'].config.sample_rate
def resample(a, sr):
    if sr == SR: return a
    from scipy.signal import resample_poly
    from math import gcd
    g = gcd(SR, sr); return resample_poly(a, SR//g, sr//g).astype(np.float32)
t = LEAD; caps = []; phrases = []; chunks = []; cached = 0
for ph in S['phrases']:
    key = hashlib.sha1(json.dumps([ph['text'], V]).encode()).hexdigest()[:16]
    f = f'{cache}/{key}.wav'
    if not os.path.exists(f):
        a, sr = synth(ph['text']); sf.write(f, resample(np.asarray(a, np.float32), sr), SR); print('synth', ph['id'], flush=True)
    else: cached += 1
    a, sr = sf.read(f, dtype='float32'); assert sr == SR
    env = np.abs(a) > 0.02; i0 = int(np.argmax(env)); i1 = len(a) - int(np.argmax(env[::-1]))
    a = a[max(0, i0-480): min(len(a), i1+2400)]
    dur = len(a)/SR; speech = (i1-i0)/SR
    if 'at' in ph:
        if ph['at'] < t - 0.02: print(f"WARN {ph['id']}: anchor {ph['at']}s overlaps previous phrase (ends {t:.2f}s) -> shifted")
        t = max(t, ph['at'])
    words = ph['text'].split(); w8 = np.array([syl(w)+0.35 for w in words]); w8 /= w8.sum()
    t0 = t + 0.01; kws = [k.lower() for k in ph.get('keywords', [])]
    for i, (w, fr) in enumerate(zip(words, w8)):
        d = fr*speech*1000; bare = re.sub(r'\W', '', w.lower())
        caps.append({'text': (' ' if i else '') + w, 'startMs': round(t0*1000), 'endMs': round(t0*1000+d),
                     'timestampMs': round(t0*1000+d/2), 'confidence': None,
                     'highlight': any(k in bare for k in kws)})
        t0 += d/1000
    caps[-1]['pageBreakAfter'] = True
    phrases.append({'id': ph['id'], 'text': ph['text'], 'startMs': round(t*1000), 'endMs': round((t+dur)*1000), 'scene': ph.get('scene')})
    chunks.append((t, a)); t += dur + GAP
total_s = max(S.get('targetSeconds', 0), t + 0.35)
total = np.zeros(int(total_s*SR), np.float32)
for st, a in chunks: i = int(st*SR); total[i:i+len(a)] += a[:len(total)-i]
sf.write(f'{out_dir}/vo.wav', total, SR)
plan = {'durationMs': round(total_s*1000), 'fps': S.get('fps', 30), 'phrases': phrases, 'captions': caps, 'voice': V, 'scenes': S.get('scenes', [])}
json.dump(plan, open(f'{out_dir}/plan.json', 'w'), indent=1)
print('cachedPhrases', cached, 'duration', total_s, 's')
for p in phrases: print(f"  {p['id']:6} {p['startMs']/1000:6.2f}-{p['endMs']/1000:6.2f}  {p['text'][:60]}")
