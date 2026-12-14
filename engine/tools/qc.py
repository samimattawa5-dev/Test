"""QC for a rendered video.
1) Layout checks: reads the QC marker blocks drawn by <QcOverlay> (qc render).
2) Picture checks on the final MP4: empty/black frames, frozen stretches, glitch jumps.
3) Format checks: 1080x1920, 30 fps, H.264, audio present, duration.
Writes a JSON report and lists the failing frames/scenes so only those are re-rendered."""
import sys, json, glob, subprocess, numpy as np
from PIL import Image
CHECKS = ['assets', 'captionSafe', 'captionClearOfHeart', 'labelsSafe', 'hudSafe']

def markers(path, scale=1.0):
    im = np.asarray(Image.open(path).convert('RGB')).astype(int); out = {}
    b = max(1, int(24*scale))
    for i, name in enumerate(CHECKS):
        px = im[b//2, int((i*24+12)*scale)]
        out[name] = 'pass' if px[1] > 160 and px[0] < 100 else 'fail' if px[0] > 160 and px[1] < 100 else 'n/a' if px[2] > 160 else 'missing'
    return out

def layout(frames_glob):
    rep = {}
    for f in sorted(glob.glob(frames_glob)):
        m = markers(f); bad = [k for k, v in m.items() if v in ('fail', 'missing')]
        rep[f.split('/')[-1]] = {'checks': m, 'ok': not bad}
    return rep

def probe(mp4, want_fps=30):
    j = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4]))
    v = next(s for s in j['streams'] if s['codec_type'] == 'video'); a = [s for s in j['streams'] if s['codec_type'] == 'audio']
    num, den = map(int, v['r_frame_rate'].split('/'))
    res = {'codec': v['codec_name'], 'profile': v.get('profile'), 'pix_fmt': v['pix_fmt'], 'size': f"{v['width']}x{v['height']}",
           'fps': num/den, 'frames': int(v.get('nb_frames', 0)), 'duration': float(j['format']['duration']), 'audio': bool(a),
           'audio_codec': a[0]['codec_name'] if a else None}
    res['ok'] = res['codec'] == 'h264' and res['size'] == '1080x1920' and abs(res['fps']-want_fps) < 0.01 and (res['audio'] or not REQUIRE_AUDIO) and res['pix_fmt'] == 'yuv420p'
    return res

REQUIRE_AUDIO = True
def picture(mp4, fps=30, allow=()):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', 'scale=90:160,format=gray', '-f', 'rawvideo', '-'])
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(float)
    mean = fr.mean((1, 2)); std = fr.std((1, 2)); diff = np.abs(np.diff(fr, axis=0)).mean((1, 2))
    issues = []
    for i in np.where((mean < 6) | (std < 4))[0]: issues.append({'frame': int(i), 'type': 'empty_or_black'})
    run = 0
    for i, d in enumerate(diff):
        run = run + 1 if d < 0.05 else 0
        if run == fps: issues.append({'frame': int(i), 'type': 'frozen_1s'})
    med = np.median(diff) + 1e-6
    for i in np.where(diff > max(25, med*12))[0]: issues.append({'frame': int(i+1), 'type': 'jump_glitch'})
    ok_t = lambda f: any(a <= f / fps <= b for a, b in allow)
    issues = [x for x in issues if not ok_t(x['frame'])]
    return {'frames': len(fr), 'mean_luma': round(float(mean.mean()), 1), 'issues': issues, 'ok': not issues}

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'layout': r = layout(sys.argv[2])
    elif mode == 'video':
        fps = float(sys.argv[3]) if len(sys.argv) > 3 else 30
        allow = json.loads(sys.argv[4]) if len(sys.argv) > 4 else []   # intentional dark/cut windows [[t0,t1],...]
        REQUIRE_AUDIO = not (len(sys.argv) > 5 and sys.argv[5] == 'noaudio')
        r = {'format': probe(sys.argv[2], fps), 'picture': picture(sys.argv[2], int(round(fps)), allow)}
    print(json.dumps(r, indent=1))
