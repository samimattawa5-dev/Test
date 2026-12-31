"""Beat and sounds of "Werk" (?cut=werk): 121 beats per minute, 70.9 s, numpy only, no samples.
python3 -I werk-ton.py out/werk-klicks.json out/werk.wav      (the json comes from window.WERK, see README)"""
import numpy as np, wave, sys, json
D=json.load(open(sys.argv[1])); SR=48000; BEAT=D['beat']; T0=D['t0']; L=70.9; N=int(SR*L); mix=np.zeros((N+SR*3,2)); drm=np.zeros_like(mix); rng=np.random.default_rng(7); duck=np.ones(len(mix))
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
def hat(o=False): t=T(.24 if o else .06); return bp(nz(len(t)),7500,17000)*np.exp(-t/(.08 if o else .015))
def bass(f,d,sl=None):
    t=T(d); fr=np.full(len(t),float(f)) if sl is None else f*(sl/f)**np.clip((t-d*.5)/(d*.35),0,1); ph=2*np.pi*np.cumsum(fr)/SR; return np.tanh(1.9*np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.04)*np.exp(-t/1.8)
def pluck(f,d=.6): t=T(d); return sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*np.exp(-t*(3.2+2.1*k))/k**1.2 for k in range(1,8))*np.minimum(1,t/.003)
def bell(f,d=1.0): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*7)+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14))*np.exp(-t*4.5)*np.minimum(1,t/.002)
def pad(fs,d): t=T(d); x=sum(np.sin(2*np.pi*f*(1+dt)*t+p)+.35*np.sin(4*np.pi*f*(1+dt)*t) for f in fs for dt,p in((-.003,0),(.003,1.3))); return x*np.minimum(1,t/.30)*np.minimum(1,(d-t)/.35)/len(fs)
def whoosh(d=.42,up=True): t=T(d); x=nz(len(t)); a=bp(x,300,1800); b=bp(x,1500,8000); u=t/d if up else 1-t/d; return (a*(1-u)+b*u)*np.sin(np.pi*(t/d)**1.6)**2
def tick(f): t=T(.05); return (np.sin(2*np.pi*f*t)*np.exp(-t/.007)+.5*bp(nz(len(t)),2500,9000)*np.exp(-t/.003))
def blip(m,d=.16): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t/.045)*np.minimum(1,t/.002)
# ---- the arrows at work: every click on the picture is heard, tuned to the chord --------------------------------------------------------------
PEN=[57,60,62,64,67,69,72,74,76,79]; loud={'import':.5,'clip':.34,'cut':.26,'text':.20,'hit':.13,'bar':.20,'bass':.16,'voice':.35,'grade':.10,'puck':.16,'curve':.14,'slide':.16,'fader':.14,'play':0,'reset':.5}; k0=0
for i,(b,role,kind,e) in enumerate(D['clicks']):
    g=loud.get(kind,.12); p=((i*37)%17)/8-1; dens=1/(1+.055*max(0,sum(1 for c in D['clicks'] if abs(c[0]-b)<.25)-2)); g*=dens
    put(tick(1500+260*(i%5)),b,g*.9,p*.6)
    if kind=='clip': put(blip(PEN[k0%10]+12,.22),e,g*1.1,p*.4); put(kick()[:int(.12*SR)],e,g*.55); put(whoosh(.30),e-.62,g*.55,p); k0+=1
    elif kind=='cut': t=T(.07); put(bp(nz(len(t)),3000,12000)*np.exp(-t/.012),b,g*1.2,p); put(tick(3200),b+.06,g*.7,p)
    elif kind=='text':
        for q in range(5): put(tick(2100+150*(q%3)),b+q*.11,g*.55,p)
    elif kind in('hit','grade'): put(bell(hz(PEN[i%10]+24),.35),b,g*.42,p)
    elif kind=='bar': put(kick()[:int(.10*SR)],b,g*.6,p*.3); put(hat(),b+.06,g*.6,p)
    elif kind in('puck','curve','slide','fader'): t=T(max(.1,(e-b)*BEAT)); f=300*2**(1.2*t/t[-1]); put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/t[-1])**2,b,g*.30,p)
    elif kind in('import','reset'): 
        for q in range(16): put(blip(PEN[(q*3)%10]+(12 if kind=='import' else 0),.12),b+.1+q*.07,.10,-.8+q*.1)
t=T(6.5*BEAT); u=t/t[-1]; f=hz(45)*2**(2.6*u**2); ph=2*np.pi*np.cumsum(f)/SR; put(np.tanh(1.5*np.sin(ph)+np.sin(1.006*ph))*u**2.2,9.1,.075); put(bp(nz(len(t)),900,9000)*u**2.6*(.6+.4*np.sin(2*np.pi*np.cumsum(4+22*u)/SR)),9.1,.13)
put(tick(900),16,1.0); t=T(.5); put(np.sin(2*np.pi*(55*t+4*(1-np.exp(-26*t))))*np.exp(-t/.16),16,.75); put(bell(hz(81),1.4),16.02,.25); put(bell(hz(88),1.4),16.1,.16,.3); put(whoosh(1.0),16.15,.55); t=T(.9); put(np.sin(2*np.pi*np.cumsum(160*2**(2*(t/t[-1])**2))/SR)*np.sin(np.pi*t/t[-1])**2,16.2,.12)
# ---- music: A minor, own melody ------------------------------------------------------------------------------------------------------------------
CH=[(45,[57,60,64,71]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,69])]
ML=[[(0,76),(.75,74),(1.5,72),(2.5,69),(3,72),(3.5,74)],[(0,77),(1,76),(1.75,72),(2.5,74),(3.25,72)],[(0,79),(.75,76),(1.5,72),(2.25,74),(3,76)],[(0,74),(.75,71),(1.5,67),(2.5,71),(3,74),(3.5,79)]]
M2=[[(0,81),(1.5,79),(2,76),(3,72)],[(0,77),(1.5,76),(2,72),(3,69)],[(0,79),(1.5,76),(2,74),(3,72)],[(0,74),(1,76),(2,79),(3,83)]]
def lvl(b): # drums: 0 none, 1 light, 2 full
    if b<2.6: return 0
    if b<15.4: return 1
    if b<18: return 0
    f=b-18; return 0 if 48<=f<50 or 78<=f<79.5 or f>=118.4 else 1 if 50<=f<54 or 66<=f<71 else 2
for bar in range(0,36):
    b0=bar*4+2 if bar>=4 else bar*4; 
    if b0>=136.5 or 14<=b0<18: continue
    r,c=CH[bar%4]; build=b0<16; full=not build; f=b0-18
    put(pad([hz(n) for n in c],4*BEAT*1.04),b0,(.030+.0022*b0) if build else .085)
    if full:
        for o,n in (M2 if 32<=f<64 or f>=96 else ML)[bar%4]: put(pluck(hz(n)),b0+o,.20,-.25); put(pluck(hz(n)),b0+o+.75,.055,.6); 
        if f>=32:
            for q in range(8): put(pluck(hz(c[(q*3)%4]+12),.35),b0+q/2,.055,.45 if q%2 else -.45)
        for o,l,s in((0,1.35,None),(1.5,.45,None),(2.5,1.35,12 if bar%2 else None)): put(bass(hz(r-(0 if r<44 else 12)),l*BEAT,None if s is None else hz(r+(12 if r<44 else 0))),b0+o,.40)
    elif b0>=4: put(bass(hz(r),1.8*BEAT),b0,.10+.012*b0)
    for q in range(16):
        b=b0+q/4; v=lvl(b)
        if not v: continue
        if q in((0,6,10) if v==2 else (0,8)): 
            put(kick(),b,.62 if v==2 else .16+.016*min(b,15),to=drm); i=int((b*BEAT+T0)*SR); m=int(.17*SR); duck[i:i+m]=np.minimum(duck[i:i+m],np.linspace(.50 if v==2 else .8,1,m))
        if q in(4,12) and (v==2 or b>7): put(clap(),b,.40 if v==2 else .10,to=drm)
        if q%2==0: put(hat(),b,(.17 if q%4==2 else .11) if v==2 else .05,.3,to=drm)
        if v==2 and q in(13,15) and bar%2: put(hat(),b,.09,-.3,to=drm)
        if v==2 and q==14: put(hat(True),b,.10,.25,to=drm)
for b,k in D['cuts']: put(whoosh(.36),b-.55,.30,rng.uniform(-.4,.4)); put(bell(hz(PEN[int(b)%10]+12),.7),b,.06)
for b in D['hits']: put(bell(hz(84),.8),b,.07); t=T(.35); put(np.sin(2*np.pi*(60*t+3*(1-np.exp(-20*t))))*np.exp(-t/.12),b,.22)
put(bp(nz(int(1.6*SR)),2500,12000)*np.exp(-T(1.6)/.45),18,.30); put(bp(nz(int(1.6*SR)),2500,12000)*np.exp(-T(1.6)/.45),50+18-14,.10)
put(pad([hz(n) for n in(45,57,64,69,76)],4.6*BEAT),136.6+1.8,.13); put(bell(hz(81),2),138.4,.14); put(whoosh(.8,False),138.7,.35)
x=mix*duck[:,None]+drm
d=int(.31*SR); wet=np.zeros_like(x); wet[d:,0]=mix[:-d,1]; wet[d:,1]=mix[:-d,0]; x=x+.10*wet; x=x[:N]; e=np.ones(N); m=int(.35*SR); e[-m:]=np.linspace(1,0,m)**1.5; e[:200]=np.linspace(0,1,200); x*=e[:,None]
# phones hardly play low notes: lift everything above 300 Hz
f=np.fft.rfft(x,axis=0); w_=np.fft.rfftfreq(N,1/SR); f*=(1+1.15/(1+(320/np.maximum(w_,1))**3)-.55/(1+(5200/np.maximum(w_,1))**3))[:,None]; x=np.fft.irfft(f,N,axis=0)
x-=x.mean(0); x=np.tanh(x*.78/np.percentile(np.abs(x),99.7)); x*=.90/np.abs(x).max()
w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); print('%.2f s'%(len(x)/SR))
