import numpy as np,wave
R=44100;D=29.0;N=int(R*D);L=np.zeros(N);Q=np.zeros(N);rg=np.random.default_rng(1)
def add(t,x,g=1,p=0):
    i=int(t*R);x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*(1-max(p,0));Q[i:i+len(x)]+=x*g*(1+min(p,0))
tt=lambda d:np.arange(int(d*R))/R
def hp(x):return np.diff(x,prepend=0)
def lp(x,n):return np.convolve(x,np.ones(n)/n,'same')
t=tt(.3);kick=np.sin(2*np.pi*(48*t+110*(1-np.exp(-t*32))/32))*np.exp(-t*13)
t=tt(.18);n=rg.standard_normal(len(t));clap=hp(lp(n,4))*np.exp(-t*26)*1.3
t=tt(.05);hat=hp(hp(rg.standard_normal(len(t))))*np.exp(-t*90)*.4
t=tt(.6);boom=np.sin(2*np.pi*(38*t+90*(1-np.exp(-t*20))/20))*np.exp(-t*6)
def pluck(f,d=.45):
    t=tt(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+4*k))/k for k in(1,2,3,4))*np.minimum(t*400,1)
def bass(f,d=.22):
    t=tt(d);return np.tanh(2*np.sin(2*np.pi*f*t))*np.minimum(t*300,1)*np.minimum((d-t)*60,1)
def whoosh(d=.45):
    t=tt(d);return lp(rg.standard_normal(len(t)),9)*np.sin(np.pi*t/d)**2
m=lambda k:440*2**((k-69)/12)
ch=[(57,60,64,69),(53,57,60,65),(60,64,67,72),(55,59,62,67)]
for b in range(14):
    c=ch[b%4];t0=b*2
    if t0>=28:break
    full=t0>=4
    for i in range(8):
        k=c[[0,2,1,3,2,1,3,2][i]]+12
        add(t0+i*.25,pluck(m(k)),.13 if full else .07,(-.35 if i%2 else .35))
    if full:
        for i in(0,.75,1,1.5,1.75):add(t0+i,bass(m(c[0]-24)),.2)
        for i in range(4):
            add(t0+i*.5,kick,.62);add(t0+i*.5+.25,hat,.35,.2)
            if i%2:add(t0+i*.5,clap,.4)
for i in(.5,1,1.5):
    t=tt(.16);add(i,np.sign(np.sin(2*np.pi*(150-200*t)*t))*np.exp(-t*14),.2)
add(2,boom,.9);add(2,clap,.5)
for x in(4,8,12,16,20,24):add(x-.2,whoosh(),1.1);add(x,boom,.45)
for b in range(8):add(4+b*.5+.18,kick,.35)
for i in range(5):add(24.5+i*.25,pluck(m([72,76,79,84,88][i]),.6),.3)
add(26,boom,.9);add(26,clap,.5)
for k in(57,64,69,72,76):add(28,pluck(m(k),1.0),.16)
x=np.stack([L,Q],1);x=np.tanh(x*1.1);x/=abs(x).max()/.9;x[-int(.25*R):]*=np.linspace(1,0,int(.25*R))[:,None]
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
