import numpy as np, subprocess, wave
SR=48000; D=36.4; N=int(D*SR); rng=np.random.default_rng(7)
raw=subprocess.run(['ffmpeg','-v','error','-i','vo.mp3','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32).astype(float); vo=np.zeros(N); vo[:min(N,len(v))]=v[:N]; vo/=np.abs(vo).max()
fx=np.zeros((N,2)); mus=np.zeros((N,2))
def add(buf,t,x,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; buf[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.2; buf[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.2
T=lambda d:np.arange(int(d*SR))/SR
def tone(f,d,dec,h=(1,.3,.1)): t=T(d); return sum(a*np.sin(2*np.pi*f*(k+1)*t) for k,a in enumerate(h))*np.exp(-t/dec)*np.minimum(1,t/.004)
def beep(f=1480): t=T(.085); return np.sin(2*np.pi*f*t)*np.minimum(1,t/.004)*np.minimum(1,(.085-t)/.02)
def bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); return np.fft.irfft(X,len(x))
def whoosh(d=.7,lo=250,hi=2600): t=T(d); return bp(rng.standard_normal(len(t)),lo,hi)*np.sin(np.pi*t/d)**2.2
def pop(f=520): t=T(.12); return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t/.02))*.02))*np.exp(-t/.03)
def thud(): t=T(.5); return np.sin(2*np.pi*(52*t+4*(1-np.exp(-t/.03))))*np.exp(-t/.13)
def buzz(): t=T(.3); return np.tanh(3*np.sin(2*np.pi*150*t))*np.exp(-t/.12)*np.minimum(1,t/.005)
def bell(fs,d=1.4,dec=.4,gap=.07): 
    o=np.zeros(int((d+gap*len(fs))*SR))
    for i,f in enumerate(fs): x=tone(f,d,dec,(1,.18,.25)); k=int(i*gap*SR); o[k:k+len(x)]+=x
    return o
# hook: cart rolls in
t=T(2.4); roll=bp(rng.standard_normal(len(t)),180,1500)*(.55+.45*np.abs(np.sin(2*np.pi*8.5*t)))*np.minimum(1,t/.05)*np.clip((2.3-t)/1.1,0,1); add(fx,0,roll,.12)
add(fx,0,thud(),.5); add(fx,2.12,buzz(),.09); add(fx,2.12,thud(),.35)
for s,p in [(3.62,-.7),(4.35,-.7),(4.98,.4),(5.15,.7),(5.6,.4),(6.0,.7)]: add(fx,s,beep(),.055,p)
add(fx,6.16,buzz(),.12); add(fx,6.16,thud(),.6)
add(fx,7.2,whoosh(.9),.35); add(fx,9.04,bell([659,988]),.07); add(fx,9.04,thud(),.4)
add(fx,10.1,whoosh(.45),.25)
for l in range(4): add(fx,10.46+l*.17,pop(420+90*l),.22,-.6+.4*l)
add(fx,11.5,whoosh(.7,900,5000),.13)
for s in (13.42,13.92,14.42): add(fx,s,beep(),.06,.35)
add(fx,14.12,bell([784,1175]),.075,.3)
add(fx,14.95,whoosh(.45),.22)
for s in (15.42,15.8,16.2): add(fx,s,pop(360),.2); add(fx,s+.3,buzz(),.075)
add(fx,17.1,pop(520),.2); add(fx,17.4,bell([784,1175]),.075)
add(fx,18.9,whoosh(.5),.25)
for i,s in enumerate((19.3,19.85,20.4)): add(fx,s,whoosh(.5,400,3000),.16); add(fx,s+.2,pop(500+120*i),.16)
add(fx,19.95,bell([784,988,1175]),.06)
for i in range(4): add(fx,20.8+i*.09,pop(340),.16,-.6+.4*i)
add(fx,21.4,bell([1175,988,784,587],.9,.25,.1),.05)
add(fx,22.5,thud(),.55); add(fx,22.75,whoosh(1.3,250,3400),.38); add(fx,24.05,bell([523,659,784]),.06)
for j,(s,p) in enumerate(zip((25.75,26.25,26.75,27.2,27.6),(.4,-.7,.7,-.3,.4))): add(fx,s-.12,beep(1760),.045,p); add(fx,s,whoosh(.55,400,2600),.13,p)
add(fx,28.35,whoosh(.7,350,3000),.22,-.2); add(fx,28.95,beep(1480),.07,-.2); add(fx,29.0,bell([523,659,784,1047],1.8,.55,.06),.085); add(fx,29.0,thud(),.4)
add(fx,30.6,whoosh(.5),.28); add(fx,30.8,thud(),.4); add(fx,31.05,pop(480),.2); add(fx,32.64,bell([784,1175]),.06)
add(fx,34.02,pop(560),.28); add(fx,34.05,bell([659,784,1175],1.6,.5),.07)
# bed: soft pad + quiet pulse
tt=np.arange(N)/SR
ch=[(0,[110,164.8,220,261.6]),(5.2,[87.3,130.8,174.6,261.6]),(10.3,[110,164.8,220,261.6]),(15.15,[87.3,130.8,220,261.6]),(19.1,[98,146.8,196,246.9]),(22.45,[130.8,196,261.6,329.6]),(26.6,[98,146.8,246.9,293.7]),(28.9,[87.3,174.6,220,261.6]),(30.8,[130.8,196,261.6,392]),(D,[])]
for (a,fs),(b,_) in zip(ch,ch[1:]):
    e=np.clip((tt-a+.25)/.5,0,1)*np.clip((b+.25-tt)/.5,0,1)
    for i,f in enumerate(fs):
        for d,c in ((-.35,0),(.35,1)):
            mus[:,c]+=e*(np.sin(2*np.pi*(f+d)*tt+i)+.28*np.sin(4*np.pi*(f+d)*tt)+.1*np.sin(6*np.pi*(f+d)*tt))*(.05 if f>100 else .075)*(1+.15*np.sin(2*np.pi*.23*tt+i))
beat=.3; k=0
while k*beat<D-1.2:
    s=k*beat; fs=[c for c in ch if c[0]<=s+.01][-1][1]; f=fs[[1,2,3,2][k%4]]*2
    add(mus,s,tone(f,.35,.09,(1,.2,.05)),.035,[-.4,.4][k%2]); 
    if k%4==0: add(mus,s,thud(),.09)
    k+=1
# duck under voice
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); env=np.clip(env/.12,0,1); env=np.convolve(env,np.ones(7200)/7200,'same')
mus*=(1-.42*env)[:,None]; fx*=(1-.25*env)[:,None]
mix=vo[:,None]*.8+fx*.85+mus*.62
mix*=np.clip((D-tt)/.5,0,1)[:,None]; mix/=np.abs(mix).max()/.95
w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close()
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print('voice',r(vo*.8),'fx',r(fx*.85),'music',r(mus*.62))
