import re,subprocess,math,sys
src=open('beispiel_drei_zahlen_karten.py').read()
head=src.split("k=.128")[0]; exec(head)
exec(src[src.index("def tree("):src.index("for f,n in enumerate")])
wp=unary_union(D.to_crs('+proj=eqearth +units=km').geometry.buffer(0))
FPS=30;T=32.6
A,P,B,C=2.43,11.6,20.58,29.83
def e(t,a,d=.6):
    u=max(0,min(1,(t-a)/d));return 1-(1-u)**3
def io(t,a,d):
    u=max(0,min(1,(t-a)/d));return u*u*(3-2*u)
def title(x,s,col,size,t,a):
    q=e(t,a,.35); text(x,s,540,250-(1-q)*60,size,tuple(BG[i]+(col[i]-BG[i])*q for i in range(3)))
# pre-segment land for globe
LAND=[q.segmentize(2).exterior.coords[:] for g_ in D.geometry for q in polys(g_)]
def globe(x,cx,cy,r,lon0):
    x.arc(cx,cy,r,0,7);x.set_source_rgb(*BL);x.fill();x.save();x.arc(cx,cy,r,0,7);x.clip()
    for ring in LAND:
        vis=0;pts=[]
        for lo,la_ in ring:
            l=math.radians(lo-lon0);p=math.radians(la_);X=math.cos(p)*math.sin(l);Yy=math.sin(p);Z=math.cos(p)*math.cos(l)
            if Z<0: n=math.hypot(X,Yy) or 1;X/=n;Yy/=n
            else: vis=1
            pts.append((cx+r*X,cy-r*Yy))
        if vis:
            for i,p_ in enumerate(pts):(x.move_to if i==0 else x.line_to)(*p_)
            x.close_path();x.set_source_rgb(*GN);x.fill()
    x.restore()
K=.113;ox,oy=540,810
def lerp(a,b,u): return a+(b-a)*u
def frame(t):
    s,x=new()
    if t<A:
        z=1+.10*t/A; shape(x,wp,540,820,.0305*z,GR); title(x,'Glaubst du nicht?',WH,92,t,-.4)
    elif t<P:
        q=e(t,A,.5); shape(x,af,ox,oy,K*(.8+.2*q),Y)
        title(x,'Afrika > USA+China+Indien',Y,66,t,A+.5)
        def fly(p,tx,ty,a,sx,sy,col):
            u=io(t,a,.8)
            if u>0: shape(x,p,lerp(sx,tx,u),lerp(sy,ty,u),K*lerp(1.35,1,u),col,.95,BG)
            return u
        a1,a2,a3=A+2.0,A+2.7,A+3.4
        d=K/.128
        if fly(usp,ox-150*d,oy-290*d,a1,-300,500,BL)==1:text(x,'USA',ox-150*d,oy-272*d,50)
        fly(ak,ox+90*d,oy+15*d,a1,-300,900,BL)
        if fly(cn,ox+185*d,oy-165*d,a2,1450,600,RD)==1:text(x,'China',ox+190*d,oy-122*d,50)
        if fly(ind,ox+110*d,oy+270*d,a3,1400,1300,GN)==1:text(x,'Indien',ox+95*d,oy+265*d,42)
        u=26.6;w=e(t,A+.3);text(x,'Fläche',540,1475,38,(.65,.69,.78));rect(x,136,1500,30.4*u*w,50,Y);rect(x,136,1564,30.4*u*w,50,GR)
        a=136
        for (v,col,st) in((9.8,BL,a1+.5),(9.6,RD,a2+.5),(3.3,GN,a3+.5)):
            r=io(t,st,.5)
            if r>0: rect(x,a,1564,v*u*r,50,col)
            a+=v*u
        z=e(t,A+5.6,.5)
        if z>0:
            x.set_source_rgba(*WH,z);x.set_line_width(6);x.rectangle(a+3,1567,136+30.4*u-a-6,44);x.stroke()
    elif t<B:
        globe(x,540,790,400*(.85+.15*e(t,P,.5)),lerp(20,-160,io(t,P,2.2)))
        v=round(165*io(t,P+4.4,1.6))
        if t>P+4.4: title(x,f'{v} Mio. km²',Y,112,t,P+4.4)
        else: title(x,'Pazifik gegen alles Land',WH,70,t,P+.4)
        u=4.9;r=io(t,P+1.6,1.2)
        if r>0:
            x.select_font_face('Poppins',c.FONT_SLANT_NORMAL,c.FONT_WEIGHT_BOLD);x.set_font_size(42);x.set_source_rgb(*WH)
            x.move_to(136,1478);x.show_text('Pazifik');x.move_to(136,1608);x.show_text('Alles Land der Erde')
            rect(x,136,1495,165*u*r,52,BL);rect(x,136,1625,149*u*r,52,GN)
    elif t<C:
        if t>B+4.3: title(x,'3 Billionen Bäume',Y,96,t,B+4.3)
        else: title(x,'Bäume oder Sterne?',WH,82,t,B)
        text(x,'Sterne: 100–400 Mrd.',540,400,50)
        for i in range(4):
            q=e(t,B+.4+i*.15,.4)
            if q>0: star(x,540+(i-1.5)*120,480,42*q)
        m=int(30*io(t,B+1.6,3.6)); text(x,f'Bäume: {m*100:,} Mrd.'.replace(',','.'),540,640,50)
        for i in range(m): tree(x,540+(i%6-2.5)*140,725+(i//6)*117)
        text(x,'1 Symbol = 100 Milliarden',540,1500,38,(.65,.69,.78))
    else:
        title(x,'Was überrascht dich?',WH,82,t,C-.1)
        for i,(a,b,col) in enumerate((('Afrika','größer als USA+China+Indien',Y),('Pazifik','größer als alles Land',BL),('Bäume','mehr als Sterne',GN))):
            q=e(t,C+.1+i*.15,.35)
            if q<=0: continue
            cc=lambda k_:tuple(BG[j]+(k_[j]-BG[j])*q for j in range(3))
            y=520+i*270; text(x,a,540,y,104,cc(col)); text(x,b,540,y+70,44,cc(WH))
    s.flush();return s
if len(sys.argv)>1:
    for t in map(float,sys.argv[1:]): frame(t).write_to_png(f'f_{t:05.2f}.png')
else:
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr0','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-crf','15','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','Video_3_Animation.mp4'],stdin=subprocess.PIPE)
    for i in range(int(T*FPS)): p.stdin.write(bytes(frame(i/FPS).get_data()))
    p.stdin.close();p.wait()
