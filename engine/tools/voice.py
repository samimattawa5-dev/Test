"""Free draft voice with Kokoro. Each phrase is synthesized separately (cached by hash),
so phrase boundaries are exact; word times inside a phrase follow syllable weights."""
import sys, json, hashlib, os, re, numpy as np, soundfile as sf
proj, out_dir = sys.argv[1], sys.argv[2]
S = json.load(open(f'{proj}/script.json')); V = S['voice']
if V['provider'] != 'kokoro': sys.exit('paid provider: generate only after script approval (paidApproved=true)')
cache = f'{proj}/cache/voice'; os.makedirs(cache, exist_ok=True)
tts = None; SR = 24000; GAP = 0.18; LEAD = 0.25
def syl(w): return max(1, len(re.findall(r'[aeiouy]+', w.lower())))
audio = [np.zeros(int(LEAD*SR), np.float32)]; t = LEAD; caps = []; phrases = []
for ph in S['phrases']:
    key = hashlib.sha1(json.dumps([ph['text'], V['voice'], V['speed']]).encode()).hexdigest()[:16]
    f = f'{cache}/{key}.wav'
    if not os.path.exists(f):
        if tts is None:
            from kokoro_onnx import Kokoro
            tts = Kokoro('assets/tts/kokoro-v1.0.onnx', 'assets/tts/voices-v1.0.bin')
        a, sr = tts.create(ph['text'], voice=V['voice'], speed=V['speed'], lang='en-us'); sf.write(f, a, sr)
        print('synth', ph['id'])
    else: print('cached', ph['id'])
    a, sr = sf.read(f, dtype='float32'); assert sr == SR
    env = np.abs(a) > 0.02; i0 = int(np.argmax(env)); i1 = len(a) - int(np.argmax(env[::-1]))
    a = a[max(0, i0-240): min(len(a), i1+1200)]          # trim silence, keep a short tail
    dur = len(a)/SR; speech = (i1-i0)/SR
    words = ph['text'].split(); w8 = np.array([syl(w)+0.35 for w in words]); w8 /= w8.sum()
    t0 = t + 0.01; kws = {k.lower() for k in ph['keywords']}
    for w, fr in zip(words, w8):
        d = fr*speech*1000
        caps.append({'text': (' ' if caps and caps[-1].get('_ph') == ph['id'] else '') + w, 'startMs': round(t0*1000), 'endMs': round(t0*1000+d),
                     'timestampMs': round(t0*1000+d/2), 'confidence': None, '_ph': ph['id'],
                     'highlight': re.sub(r'\W', '', w.lower()) in kws})
        t0 += d/1000
    caps[-1]['pageBreakAfter'] = True
    phrases.append({'id': ph['id'], 'text': ph['text'], 'startMs': round(t*1000), 'endMs': round((t+dur)*1000)})
    audio += [a, np.zeros(int(GAP*SR), np.float32)]; t += dur + GAP
total = np.concatenate(audio + [np.zeros(int(0.35*SR), np.float32)])
sf.write(f'{out_dir}/vo.wav', total, SR)
for c in caps: c.pop('_ph')
plan = {'durationMs': round(len(total)/SR*1000), 'phrases': phrases, 'captions': caps, 'voice': V}
json.dump(plan, open(f'{out_dir}/plan.json', 'w'), indent=1)
print('duration', plan['durationMs']/1000, 's', [(p['id'], p['startMs'], p['endMs']) for p in phrases])
