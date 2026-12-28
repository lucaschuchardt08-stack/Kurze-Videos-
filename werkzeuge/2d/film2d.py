"""python3 film2d.py still            -> bild_*.png: Anfang, Mitte und Ende jeder Szene plus uebersicht.png
python3 film2d.py render           -> s0.mp4 (ganzer Film, 30 Bilder/s)
Braucht lines.json (von stimme.py) und szenen.py mit: def szene(i,x,t,d)  i=Szene, t=Sekunden seit Szenenbeginn, d=Dauer."""
import json,subprocess,sys,flach as f,szenen
L=json.load(open('lines.json'));A=[0]+[l['t0'] for l in L[1:]];E=A[1:]+[L[-1]['end']];N=round(E[-1]*30)
def bild(T):
    i=max(k for k in range(len(A)) if A[k]<=T+1e-6);s,x=f.neu();szenen.szene(i,x,T-A[i],E[i]-A[i]);s.flush();return s
if sys.argv[1]=='still':
    n=[]
    for i in range(len(L)):
        for j,q in enumerate((.1,.5,.95)):o=f'bild_{i}{j}.png';bild(A[i]+q*(E[i]-A[i])).write_to_png(o);n+=['-i',o]
    k=len(n)//2;subprocess.run(['ffmpeg','-v','error','-y',*n,'-filter_complex',''.join(f'[{q}]scale=270:-1[a{q}];' for q in range(k))+''.join(f'[a{q}]' for q in range(k))+f'concat=n={k}:v=1:a=0,tile=6x{-(-k//6)}','-frames:v','1','uebersicht.png'],check=True)
else:
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr0','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p','s0.mp4'],stdin=subprocess.PIPE)
    for q in range(N):p.stdin.write(bytes(bild(q/30).get_data()))
    p.stdin.close();sys.exit(p.wait())
