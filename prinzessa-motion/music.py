"""Original 100 BPM beat and sound effects for the clip (numpy only, no samples)."""
import numpy as np, wave, sys
SR=48000; BEAT=.6; N=int(SR*(44*BEAT)); mix=np.zeros((N+SR*2,2)); rng=np.random.default_rng(5); duck=np.ones(N+SR*2)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d)
def T(d): return np.arange(int(SR*d))/SR
def bp(x,lo,hi):
    f=np.fft.rfft(x); w=np.fft.rfftfreq(len(x),1/SR); f*=1/(1+(lo/np.maximum(w,1))**4)*1/(1+(w/hi)**4); return np.fft.irfft(f,len(x))
def put(x,b,g=1,pan=0,s=False):
    i=int(round(b*BEAT*SR))
    if i<0: x=x[-i:]; i=0
    x=x[:len(mix)-i]; mix[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.2; mix[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.2
def kick():
    t=T(.38); return np.tanh(2.2*np.sin(2*np.pi*(46*t+ (150/28)*(1-np.exp(-28*t))))*np.exp(-t/.13))+.25*bp(rng.normal(size=len(t)),2000,9000)*np.exp(-t/.004)
def clap():
    t=T(.25); x=bp(rng.normal(size=len(t)),900,7000); e=sum(np.where(t>=d,np.exp(-(t-d)/(.008 if d<.02 else .075)),0) for d in(0,.010,.021)); return x*e*1.4
def hat(o=False): t=T(.22 if o else .06); return bp(rng.normal(size=len(t)),7000,17000)*np.exp(-t/(.07 if o else .016))
def bass(f,d,sl=None):
    t=T(d); fr=np.full(len(t),float(f)) if sl is None else f*(sl/f)**np.clip((t-d*.55)/(d*.35),0,1); ph=2*np.pi*np.cumsum(fr)/SR; return np.tanh(1.7*np.sin(ph)+.25*np.sin(2*ph))*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.04)*np.exp(-t/1.6)
def pluck(f,d=.55):
    t=T(d); return sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*np.exp(-t*(3.5+2.2*k))/k**1.25 for k in range(1,8))*np.minimum(1,t/.003)
def bell(f,d=1.0): t=T(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*7)+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14))*np.exp(-t*4.5)*np.minimum(1,t/.002)
def pad(fs,d):
    t=T(d); x=sum(np.sin(2*np.pi*f*(1+dt)*t+p)+.35*np.sin(4*np.pi*f*(1+dt)*t) for f in fs for dt,p in((-.003,0),(.003,1.3))); return x*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.3)/len(fs)
def whoosh(d=.42):
    t=T(d); x=rng.normal(size=len(t)); a=bp(x,300,1800); b=bp(x,1500,8000); u=t/d; return (a*(1-u)+b*u)*np.sin(np.pi*u**1.6)**2
def pop(f=600): t=T(.09); return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t/.025)
hz=lambda m:440*2**((m-69)/12)
# A minor: Am F C G, own melody
ch=[(57,[57,60,64]),(53,[53,57,60]),(60,[55,60,64]),(55,[55,59,62])]
mel=[[(0,76),(.75,72),(1.5,69),(2.5,72),(3,74),(3.5,76)],[(0,77),(.75,76),(1.5,72),(2.5,69),(3.5,72)],[(0,79),(.75,76),(1.5,74),(2.5,72),(3,74)],[(0,74),(.75,71),(1.5,74),(2.5,79),(3,76),(3.5,74)]]
def drums(b): return not(b<1 or 1.5<=b<2 or 22.5<=b<24 or 40<=b<41)
for bar in range(11):
    b0=bar*4; r,c=ch[bar%4]; put(pad([hz(n) for n in c],4*BEAT),b0,.055)
    for o,n in mel[bar%4]:
        b=b0+o
        if b<43.6 and not 40<=b<41: put(pluck(hz(n)),b,.15,-.25); put(pluck(hz(n)),b+.75,.045,.6)
    for o,l in((0,1.4),(1.5,.45),(2.5,1.4)):
        if drums(b0+o): put(bass(hz(r-24),l*BEAT, hz(r-12) if o==2.5 and bar%2 else None),b0+o,.42)
    for o in(0,1.5,2.5)+((3.75,) if bar%2 else ()):
        if drums(b0+o): put(kick(),b0+o,.62); i=int((b0+o)*BEAT*SR); m=int(.16*SR); duck[i:i+m]=np.minimum(duck[i:i+m],np.linspace(.55,1,m))
    for o in(1,3):
        if drums(b0+o): put(clap(),b0+o,.42)
    for k in range(8):
        b=b0+k/2
        if drums(b): put(hat(),b,.13 if k%2 else .20,.3)
        if drums(b) and k==7: put(hat(True),b,.12,.3)
    if bar>=2:
        for q in(3.25,3.375): 
            if drums(b0+q): put(hat(),b0+q,.10,-.3)
mix*=duck[:,None]
# --- effects on the picture ---
for c in(5,9,14,20,24.5,31.5,36): put(whoosh(),c-.36,.50,rng.uniform(-.3,.3)); 
# hobby horse lands, then clip-clop
t=T(.35); put(np.sin(2*np.pi*(900*t-1050*t*t))*np.sin(np.pi*t/.35)**2,1.5,.12)
def wood(f): t=T(.07); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.52*t))*np.exp(-t/.012)
put(wood(420),2,.5); put(wood(620),2.12,.35)
for i,b in enumerate(np.arange(3,5,.5)): put(wood(760 if i%2 else 560),b,.38,-.2); put(wood(640),b+.12,.22,.2)
# engine rev on PS
t=T(1.5); f=58+75*np.clip(t/.35,0,1)-60*np.clip((t-.5)/.9,0,1); ph=2*np.pi*np.cumsum(f)/SR; put(bp(np.tanh(3*(np.sin(ph)+.6*np.sin(.5*ph+.4)+.4*np.sin(1.5*ph))),70,1400)*np.minimum(1,t/.08)*np.minimum(1,(1.5-t)/.6),6.4,.30)
for k in(0,.16): t=T(.12); put((np.sign(np.sin(2*np.pi*392*t))+np.sign(np.sin(2*np.pi*494*t)))*.5*np.minimum(1,t/.005)*np.minimum(1,(.12-t)/.02),5.75+k/BEAT*.6,.07)
# camera flies up the facade
t=T(1.1*BEAT); ph=2*np.pi*np.cumsum(220*2**(2*(t/t[-1])**1.2))/SR; put(np.sin(ph)*np.sin(np.pi*t/t[-1])**1.5,10.95,.10); put(whoosh(.66),10.95,.35); put(bell(hz(88)),12.05,.10)
# messages
for i in range(6): put(pop(1500+90*(i%3)),17.1+i*.17,.10,.2)
for i in range(6): put(pop(1500+90*(i%3)),18.3+i*.07,.08,.2)
for b,a,c in((15.5,81,88),(18.25,84,91)): put(bell(hz(a),.5),b,.16); put(bell(hz(c),.6),b+.12,.16)
for i in range(5): put(pop(520+70*i),18.75+i*.1,.20,-.5+i*.25)
# lift: button presses, power down, buzzer
for b in(20.5,21,21.5,21.75): put(wood(1100),b,.30,.3); put(bell(hz(79),.25),b,.07,.3)
t=T(.8); put(np.sin(2*np.pi*np.cumsum(330*np.exp(-t*2.6))/SR)*np.exp(-t/.5),22.45,.20); t=T(.32); put(bp(np.sign(np.sin(2*np.pi*116*t)),80,1500)*np.minimum(1,(.32-t)/.03),22.5,.17); put(bp(rng.normal(size=int(.3*SR)),1200,6000)*env(int(.3*SR),.02,.08),23.0,.14)
# steps on the stairs slow down
U=lambda b:np.interp(b,[24.5,26,28,29.5,31.5],[.22,1.7,3.75,4.85,5.9])
g=np.arange(24.5,31.45,.004); ph=np.floor(U(g)*6.8); st=g[1:][np.diff(ph)>0]
for i,b in enumerate(st): put(wood(230+40*(i%2))+.4*bp(rng.normal(size=int(.07*SR)),500,3000)*env(int(.07*SR),.001,.012),b,.24,-.3 if i%2 else .3)
for b in np.arange(27,31.3,.5): x=bp(rng.normal(size=int(.22*SR)),700,3200); put(x*np.sin(np.pi*np.linspace(0,1,len(x)))**2,b,.05+.05*(b-27)/4)
# door
put(wood(300),32.4,.4); t=T(.4); put(np.sin(2*np.pi*(260*t+230*t*t)+3*np.sin(2*np.pi*31*t))*np.sin(np.pi*t/.4)**2,32.45,.035); 
for i,n in enumerate((76,81,85,88)): put(bell(hz(n)),33.5+i*.09,.10,-.3+i*.2)
for i in range(6): put(pop(560+60*i),34.05+i*.22,.13,-.3+i*.12)
# crown flight and landing
t=T(BEAT); put(np.sin(2*np.pi*np.cumsum(500+700*np.sin(np.pi*t/BEAT))/SR)*np.sin(np.pi*t/BEAT)*.8,40,.10)
for i,n in enumerate((69,76,81,85,88,93)): put(bell(hz(n),1.6),41+i*.06,.11,-.5+i*.2)
put(kick(),41,.7)
for i in range(6): put(pop(500+80*(i%4)),41+i*.22,.12,(-1)**i*.5)
# room, limiter, end tail
ir=rng.normal(size=(int(.9*SR),2))*np.exp(-np.arange(int(.9*SR))/SR/.22)[:,None]; L=len(mix)+len(ir)
for c in(0,1): mix[:,c]+=.012*np.fft.irfft(np.fft.rfft(mix[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:len(mix)]
y=mix[:N]; y=np.tanh(y*1.25)/np.tanh(1.25); f=int(.5*SR); y[-f:]*=np.linspace(1,0,f)[:,None]**1.3; y=y/np.abs(y).max()*.72
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
