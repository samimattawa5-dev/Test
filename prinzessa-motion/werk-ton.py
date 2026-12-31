"""Sound of "Werk" (?cut=werk). While the arrows work: own beat, 121 beats per minute, numpy only, no samples. The click on "play" stops it, then the film's own song plays.
python3 -I werk-ton.py out/werk-klicks.json out/werk.wav [song or finished film with sound]      (the json comes from tools/werk-klicks.mjs)
Without a song the film stays silent."""
import numpy as np, wave, sys, json, subprocess
D=json.load(open(sys.argv[1])); SR=48000; BEAT=D['beat']; T0=D['t0']; PRESS=D['press']; F0,FL=D['film']; N=round((D['stop']*BEAT+T0)*30-.9)*SR//30; mix=np.zeros((N+SR*3,2)); drm=np.zeros_like(mix); fx=np.zeros_like(mix); rng=np.random.default_rng(7); duck=np.ones(len(mix))
def T(d): return np.arange(int(SR*d))/SR
def bp(x,lo,hi):
    f=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); f*=1/(1+(lo/np.maximum(w,1))**4)*1/(1+(w/hi)**4); return np.fft.irfft(f,len(x))
def put(x,b,g=1,pan=0,to=None):
    m=mix if to is None else to; i=int(round((b*BEAT+T0)*SR))
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,len(m)-i)]; m[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.2; m[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.2
hz=lambda m:440*2**((m-69)/12); nz=lambda n:rng.normal(size=n)
def kick(): t=T(.40); return np.tanh(2.4*np.sin(2*np.pi*(47*t+(165/30)*(1-np.exp(-30*t))))*np.exp(-t/.15))+.22*bp(nz(len(t)),2000,9000)*np.exp(-t/.004)
def clap(): t=T(.28); x=bp(nz(len(t)),900,7500); return 1.4*x*sum(np.where(t>=d,np.exp(-(t-d)/(.008 if d<.02 else .085)),0) for d in(0,.011,.022))
def hat(): t=T(.06); return bp(nz(len(t)),7500,17000)*np.exp(-t/.015)
def bass(f,d): t=T(d); p=2*np.pi*f*t; return np.tanh(1.9*np.sin(p)+.35*np.sin(2*p)+.12*np.sin(3*p))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.04)*np.exp(-t/1.8)
def bell(f,d=1.0): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*7)+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14))*np.exp(-t*4.5)*np.minimum(1,t/.002)
def pad(fs,d): t=T(d); x=sum(np.sin(2*np.pi*f*(1+dt)*t+p)+.35*np.sin(4*np.pi*f*(1+dt)*t) for f in fs for dt,p in((-.003,0),(.003,1.3))); return x*np.minimum(1,t/.30)*np.minimum(1,(d-t)/.35)/len(fs)
def whoosh(d=.42,up=True): t=T(d); x=nz(len(t)); a=bp(x,300,1800); b=bp(x,1500,8000); u=t/d if up else 1-t/d; return (a*(1-u)+b*u)*np.sin(np.pi*(t/d)**1.6)**2
def tick(f): t=T(.05); return (np.sin(2*np.pi*f*t)*np.exp(-t/.007)+.5*bp(nz(len(t)),2500,9000)*np.exp(-t/.003))
def blip(m,d=.16): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t/.045)*np.minimum(1,t/.002)
# ---- the arrows at work: every click on the picture is heard, tuned to the chord --------------------------------------------------------------
PEN=[57,60,62,64,67,69,72,74,76,79]; loud={'import':.5,'clip':.34,'cut':.26,'text':.20,'hit':.13,'bar':.20,'bass':.16,'voice':.35,'grade':.10,'puck':.16,'curve':.14,'slide':.16,'fader':.14,'play':0,'reset':.5}; k0=0
for i,(b,role,kind,e) in enumerate(D['clicks']):
    g=loud.get(kind,.12); p=((i*37)%17)/8-1; dens=1/(1+.055*max(0,sum(1 for c in D['clicks'] if abs(c[0]-b)<.25)-2)); g*=dens; to=fx if b>PRESS else mix
    put(tick(1500+260*(i%5)),b,g*.9,p*.6,to)
    if kind=='clip': put(blip(PEN[k0%10]+12,.22),e,g*1.1,p*.4); put(kick()[:int(.12*SR)],e,g*.55); put(whoosh(.30),e-.62,g*.55,p); k0+=1
    elif kind=='cut': t=T(.07); put(bp(nz(len(t)),3000,12000)*np.exp(-t/.012),b,g*1.2,p); put(tick(3200),b+.06,g*.7,p)
    elif kind=='text':
        for q in range(5): put(tick(2100+150*(q%3)),b+q*.11,g*.55,p)
    elif kind in('hit','grade'): put(bell(hz(PEN[i%10]+24),.35),b,g*.42,p)
    elif kind=='bar': put(kick()[:int(.10*SR)],b,g*.6,p*.3); put(hat(),b+.06,g*.6,p)
    elif kind in('puck','curve','slide','fader'): t=T(max(.1,(e-b)*BEAT)); f=300*2**(1.2*t/t[-1]); put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/t[-1])**2,b,g*.30,p)
    elif kind in('import','reset'):
        for q in range(16): put(blip(PEN[(q*3)%10]+(12 if kind=='import' else 0),.12),b+.1+q*.07,.10,-.8+q*.1,to)
t=T(6.7*BEAT); u=t/t[-1]; f=hz(45)*2**(2.6*u**2); ph=2*np.pi*np.cumsum(f)/SR; put(np.tanh(1.5*np.sin(ph)+np.sin(1.006*ph))*u**2.2,9.3,.075); put(bp(nz(len(t)),900,9000)*u**2.6*(.6+.4*np.sin(2*np.pi*np.cumsum(4+22*u)/SR)),9.3,.13)
# ---- own beat under the work: A minor, grows until the click ------------------------------------------------------------------------------------
CH=[(45,[57,60,64,71]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,69])]
for bar,(r,c) in enumerate(CH):
    b0=bar*4; put(pad([hz(n) for n in c],4*BEAT*1.04),b0,.030+.0022*b0)
    if b0>=4: put(bass(hz(r),1.8*BEAT),b0,.10+.012*b0)
    for q in range(16):
        b=b0+q/4
        if not 2.6<=b<15.4: continue
        if q in(0,8): put(kick(),b,.16+.016*b,to=drm); i=int((b*BEAT+T0)*SR); m=int(.17*SR); duck[i:i+m]=np.minimum(duck[i:i+m],np.linspace(.8,1,m))
        if q in(4,12) and b>7: put(clap(),b,.10,to=drm)
        if q%2==0: put(hat(),b,.05,.3,to=drm)
x=mix*duck[:,None]+drm; d=int(.31*SR); wet=np.zeros_like(x); wet[d:,0]=mix[:-d,1]; wet[d:,1]=mix[:-d,0]; x=(x+.10*wet)[:N]
# phones hardly play low notes: lift everything above 300 Hz
f=np.fft.rfft(x,axis=0); w_=np.fft.rfftfreq(N,1/SR); f*=(1+1.15/(1+(320/np.maximum(w_,1))**3)-.55/(1+(5200/np.maximum(w_,1))**3))[:,None]; x=np.fft.irfft(f,N,axis=0)
pr=int(F0*SR); x-=x[:pr].mean(0); x=np.tanh(x*.78/np.percentile(np.abs(x[:pr]),99.7))
# ---- the click on "play": everything stops at once, the song of the film starts with its first picture ----------------------------------------------
g=np.zeros(N); g[:pr]=1; m=int(.012*SR); g[pr-m:pr]=np.linspace(1,0,m); g[:200]*=np.linspace(0,1,200); x*=g[:,None]
put(tick(900),PRESS,.9,to=fx); put(tick(2600),PRESS+.02,.4,to=fx)
E0=(F0+FL-T0)/BEAT; put(whoosh(.8,False),E0+.2,.30,to=fx); put(pad([hz(n) for n in(45,57,64,69,76)],3.6*BEAT),E0+.3,.10,to=fx); put(bell(hz(81),1.6),E0+1.75,.12,to=fx)
rms=lambda y:np.sqrt((y**2).mean()); song=np.zeros((N,2))
if len(sys.argv)>3:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[3],'-vn','-ac','2','-ar',str(SR),'-f','s16le','-'],check=True,capture_output=True).stdout,'<i2').reshape(-1,2)/32768; a=a[:round(FL*SR)]
    print('song %.2f s of %.2f s'%(len(a)/SR,FL)); a=a*min(1,.97/np.abs(a).max()); song[pr:pr+len(a)]=a; m=int(.03*SR); song[pr+len(a)-m:pr+len(a)]*=np.linspace(1,0,m)[:,None]; x*=min(.90/np.abs(x).max(),rms(a)*.80/rms(x[int(1.2*SR):pr]))
else: x*=.90/np.abs(x).max()
x=x+song+fx[:N]*.75; m=int(.35*SR); x[-m:]*=(np.linspace(1,0,m)**1.5)[:,None]; print('peak %.2f'%np.abs(x).max()); x=np.clip(x,-.985,.985)
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); print('%.2f s, press %.3f s, film from %.3f s'%(N/SR,PRESS*BEAT+T0,F0))
