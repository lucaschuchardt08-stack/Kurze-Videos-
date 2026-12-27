"""python3 ton.py TEMPO TON FOLGE  z.B. 96 0 1  -> mix.wav + cap.ass (TON = Halbtöne verschieben, FOLGE 0-3)
Pro Video andere Werte nehmen und die Melodie gern umschreiben. Regeln vom Nutzer: Stimme sehr gut hörbar,
KEIN Rauschen: kein Meeres-, Wind- oder Rauschteppich, Übergänge nur dumpf (150-900 Hz)."""
import numpy as np,soundfile as sf,json,sys
from scipy.signal import butter,sosfilt
bpm,tr,fo=[int(x) for x in(sys.argv[1:]+['96','0','0'][len(sys.argv)-1:])]
v,sr=sf.read('voice.wav');L=json.load(open('lines.json'));N=round(round(L[-1]['end']*30)/30*sr);v=np.pad(v,(0,max(0,N-len(v))))[:N];rng=np.random.default_rng(bpm+tr)
f=lambda x,k,c,o=2:sosfilt(butter(o,c,k,fs=sr,output='sos'),x);sm=lambda x:f(x,'lowpass',12,1)
v=f(v,'highpass',75);v+=.18*f(v,'bandpass',[2200,5000]);e=np.sqrt(np.maximum(f(v*v,'lowpass',8,1),1e-9));v*=np.minimum(1.5,(.12/np.maximum(e,.06))**.3);v*=.85/abs(v).max()
mus=np.zeros((N,2));b=60/bpm;h=lambda m:440*2**((m+tr-69)/12)
ch=[[(50,57,62,65),(46,53,58,65),(53,57,60,65),(48,55,60,64)],[(48,55,60,64),(45,52,57,60),(53,57,60,65),(43,50,55,59)],[(45,52,57,60),(53,57,60,65),(48,55,60,64),(43,50,55,59)],[(52,55,59,64),(48,55,60,64),(50,57,62,66),(47,54,59,62)]][fo%4]
pat=[[0,2,1,3,2,3,1,2],[0,1,2,3,3,2,1,0],[3,1,2,0,3,2,1,2],[0,3,2,3,1,3,2,3]][(fo+bpm)%4]
def add(a,at,g,pan=0):
    i=max(0,int(at*sr));a=a[:max(0,N-i)];mus[i:i+len(a),0]+=a*g*(1-pan);mus[i:i+len(a),1]+=a*g*(1+pan)
k=0;T=0
while T<N/sr:
    c=ch[(k//8)%4];u=np.arange(int(1.1*sr))/sr;m=c[pat[k%8]]+12
    add(sum(np.sin(2*np.pi*h(m+(12 if k%8 in(3,6) else 0))*q*u)*np.exp(-u*(3+q*1.6))*g for q,g in((1,1),(2.76,.28),(5.4,.09))),T,.05,.4*(-1)**k)
    if k%8 in(0,3,6):x=np.arange(int(.45*sr))/sr;add(np.sin(2*np.pi*(48*x+4*(1-np.exp(-x*28))))*np.exp(-x*9),T,.20)
    if k%8==0:
        x=np.arange(int(4*b*1.08*sr))/sr;w=np.minimum(1,x/.5)*np.minimum(1,(x[-1]-x)/.4)
        for n,p in zip(c,(-.4,.4,-.2,.2)):add(sum(np.sin(2*np.pi*h(n)*d*x+n) for d in(1,1.004,.5))*w,T,.013,p)
    T+=b/2;k+=1
for l in L[1:]:
    if l is L[5] or l is L[6]:continue
    x=np.arange(int(.5*sr))/sr;add(f(rng.standard_normal(len(x)),'bandpass',[150,900])*np.exp(-((x-.25)/.09)**2),l['t0']-.25,.12)
# dumpfe, weiche Bumms-Töne zu den Explosionen (reiner Tiefton, kein Rauschen)
S0=[l['t0'] for l in L]
D2=L[3]['t0']-S0[2]
for at,g in((0.02,.13),(S0[2]+.08,.12),(S0[2]+D2*.4,.12),(S0[2]+D2*.68,.12),(S0[5]-.22,.09),(S0[7]-.22,.10),(S0[7]+1.5,.16)):
    x=np.arange(int(.8*sr))/sr;add(np.sin(2*np.pi*(38*x+3.2*(1-np.exp(-x*16))))*np.exp(-x*5.5)*np.minimum(1,x/.012),at,g)
x=np.arange(int(1.6*sr))/sr
for i,n in enumerate((62,69,74,81)):add(np.sin(2*np.pi*h(n)*x)*np.exp(-x*3),S0[3]+1.28+i*.05,.035)
sp=np.clip(sm((np.convolve((abs(v)>.03)*1.,np.ones(int(.18*sr))/int(.18*sr),'same')>.02)*1.),0,1);bed=mus*.55
bed-=.65*np.stack([f(bed[:,c],'bandpass',[500,4500]) for c in(0,1)],1)*sp[:,None];bed*=(1-.55*sp)[:,None]
m=abs(v)>.03;print('Stimme über Hintergrund: %.1f dB (mindestens 18)'%(10*np.log10((v[m]**2).mean()/(bed[m,0]**2).mean())))
o=bed+v[:,None];n=int(.02*sr);o[:n]*=np.linspace(0,1,n)[:,None];o[-n:]*=np.linspace(1,0,n)[:,None];sf.write('mix.wav',np.tanh(o*1.05),sr)
ts=lambda x:f"0:{int(x//60):02d}:{x%60:05.2f}";ev=[]
for l in L:
    gr=[];cur=[]
    for q in l['text'].split():
        if cur and(len(' '.join(cur+[q]))>17 or cur[-1][-1] in',.:?!' or len(cur)>=4):gr.append(cur);cur=[]
        cur.append(q)
    gr.append(cur);wt=[len(' '.join(g))+(2.5 if g[-1][-1] in',.?!' else 0)+(6 if any(c.isdigit() for c in ''.join(g)) else 0) for g in gr];tt=l['t0'];S=sum(wt)
    for i,(g,q) in enumerate(zip(gr,wt)):
        d=(l['t1']-l['t0'])*q/S;en=l['end'] if i==len(gr)-1 else tt+d;fs='' if len(' '.join(g))<=18 else '\\fs%d'%(136*18/len(' '.join(g)));ev.append(f"Dialogue: 0,{ts(tt)},{ts(en)},C,,0,0,0,,{{\\pos(540,1370){fs}\\fscx88\\fscy88\\t(0,90,\\fscx100\\fscy100)}}{' '.join(g)}");tt+=d
open('cap.ass','w').write("[Script Info]\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: C,Open Sans,136,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,12,0,5,60,60,0,1\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"+'\n'.join(ev)+'\n')
