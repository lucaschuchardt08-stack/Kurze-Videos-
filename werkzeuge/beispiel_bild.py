import cairocffi as C, math, sys, subprocess, os, random
W,H,FPS,DUR=1080,1920,30,29.0
T=[0,4,8,12,16,20,24,DUR]
def rgb(h): return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
INK='#1B1512';CREAM='#FFF1D6';RED='#E8252B';DEEP='#8E0A1C';PINK='#FFB3B0';TEAL='#0E9AA0';SKY='#BFE6F5';BLUE='#1748C9';NIGHT='#1A1446';MOON='#FFD84A';SPACE='#0B0B14';ORANGE='#FF7A1A';GREEN='#128A4A'
cl=lambda x,a=0.,b=1.:max(a,min(b,x))
eo=lambda x:1-(1-cl(x))**4
def back(x):
    x=cl(x);s=1.9;return 1+(s+1)*(x-1)**3+s*(x-1)**2
def col(c,h,a=1): c.set_source_rgba(*rgb(h),a)
def bg(c,h): col(c,h);c.paint()
def text(c,s,x,y,size,h,font='Anton',al='c',maxw=920,scale=1,a=1,rot=0):
    c.select_font_face(font,C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD if font=='Poppins' else C.FONT_WEIGHT_NORMAL)
    c.set_font_size(size);w=c.text_extents(s)[4]
    if w>maxw: size*=maxw/w;c.set_font_size(size);w=maxw
    if a<=0 or scale<=0:return w
    c.save();c.translate(x,y);c.rotate(rot)
    # Skalierung um die Textmitte
    ox={'c':0,'l':w/2}[al];c.translate(ox,-size*.36);c.scale(scale,scale);c.translate(-w/2,size*.36)
    c.move_to(0,0);col(c,h,a);c.show_text(s);c.restore();return w
def circ(c,x,y,r): c.new_sub_path();c.arc(x,y,max(r,0),0,2*math.pi)
def fmt(n): return f'{int(n):,}'.replace(',','.')
def count(t,n,d=1.7,step=1):
    v=n*eo(t/d); return n if t>=d else int(v/step)*step
def heart(c,x,y,s):
    c.save();c.translate(x,y);c.scale(s,s);c.new_path();c.move_to(0,.95)
    c.curve_to(-.35,.6,-1.08,.18,-1.08,-.38);c.curve_to(-1.08,-1.0,-.28,-1.12,0,-.5)
    c.curve_to(.28,-1.12,1.08,-1.0,1.08,-.38);c.curve_to(1.08,.18,.35,.6,0,.95);c.close_path();c.restore()
def head(c,t,kick,num,unit,l1,ink,acc,numsize=300):
    text(c,kick,540,330,62,ink,'Poppins',a=eo(t/.25))
    text(c,num,540,640,numsize,acc,scale=.85+.15*back(t/.35),a=cl(t/.12))
    if unit:text(c,unit,540,775,104,ink,a=cl((t-.1)/.15))
    if l1:text(c,l1,540,880,58,ink,'Poppins',a=cl((t-1.4)/.2))
def mark(c,x,y,s,p,ok):
    if p<=0:return
    c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_join(C.LINE_JOIN_ROUND);c.set_line_width(s*.24);col(c,GREEN if ok else RED);c.new_path()
    if ok:
        c.move_to(x-s*.42,y);q=cl(p*2.5);c.line_to(x-s*.42+s*.32*q,y+s*.34*q)
        q=cl((p-.4)/.6)
        if q>0:c.line_to(x-s*.1+s*.62*q,y+s*.34-s*.86*q)
        c.stroke()
    else:
        q=cl(p*2);c.move_to(x-s*.38,y-s*.38);c.line_to(x-s*.38+s*.76*q,y-s*.38+s*.76*q);c.stroke()
        q=cl(p*2-1)
        if q>0:c.move_to(x+s*.38,y-s*.38);c.line_to(x+s*.38-s*.76*q,y-s*.38+s*.76*q);c.stroke()
def box(c,x,y,s):
    col(c,INK);c.set_line_width(8);c.rectangle(x-s/2,y-s/2,s,s);c.stroke()

def hook(c,t):
    bg(c,CREAM)
    text(c,'Du denkst, du hast 2026',540,400,64,INK,'Poppins')
    text(c,'NICHTS GESCHAFFT?',540,560,190,RED,scale=.94+.06*back((t+.1)/.3))
    for i,s in enumerate(['Fitnessstudio','Geld gespart','Früher ins Bett']):
        y=800+i*170;box(c,165,y,92);mark(c,165,y,112,(t-(.5+.5*i))/.22,False)
        text(c,s,260,y+34,94,INK,al='l',a=1)
    if t>2:
        u=t-2;y=1420
        s=1.25-.25*eo(u/.22)
        c.save();c.translate(540,y);c.rotate(-.05);c.scale(s,s);col(c,INK,cl(u/.06));c.rectangle(-480,-135,960,270);c.fill()
        text(c,'Dein Körper sieht',0,-18,100,CREAM);text(c,'das anders.',0,95,100,MOON);c.restore()
def sheart(c,t):
    bg(c,RED);b=(t%.5)/.5;x,y=540,1230
    for k in range(6):
        q=(k+b)/6
        if t*2>k: 
            heart(c,x,y,250+620*q);col(c,'#FF6A62',.75*(1-q));c.set_line_width(16*(1-q)+3);c.stroke()
    p=math.exp(-b*7)+.55*math.exp(-abs(b-.36)*14)
    s=235*(1+.13*p)*max(back(t/.4),.01);heart(c,x,y,s);col(c,CREAM);c.fill()
    head(c,t,'So oft hat dein Herz geschlagen',fmt(count(t,37e6,1.7,13)),'MAL','',CREAM,CREAM,270)
def pool(c,t):
    bg(c,TEAL)
    # Kacheln
    col(c,'#1BA3A8');c.set_line_width(4)
    for i in range(1,9):c.move_to(i*120,0);c.line_to(i*120,H)
    for i in range(1,16):c.move_to(0,i*120);c.line_to(W,i*120)
    c.stroke()
    lv=1960-1000*eo((t-.1)/2.0)
    def wave(x,k,ph):return math.sin(x/150+t*3.2+ph)*k+math.sin(x/83-t*2.3+ph)*k*.4
    for off,h,ph in((-34,'#C2182B',1.7),(0,DEEP,0)):
        c.move_to(0,H)
        for x in range(0,W+20,20):c.line_to(x,lv+off+wave(x,20,ph))
        c.line_to(W,H);c.close_path();col(c,h);c.fill()
    # Bahnleinen
    for r,(yy,sc) in enumerate(((150,1),(350,1.25),(590,1.55))):
        y0=lv+yy
        for i in range(-1,20):
            x=i*62*sc+(t*22)%(124*sc)-62*sc
            col(c,CREAM if i%2 else MOON);c.save();c.translate(x,y0+wave(x,12,r));c.scale(sc,sc);circ(c,0,0,21);c.restore();c.fill()
    head(c,t,'So viel Blut hat es gepumpt',fmt(count(t,2.6e6,1.7,7)),'LITER','Ein ganzes Olympiabecken voll.',CREAM,CREAM,290)
def breath(c,t):
    bg(c,SKY);p=.5-.5*math.cos(t/4*2*math.pi*1.0);x,y=540,1290
    R=135+75*p
    for k in range(8):
        a=k*math.pi/4+t*.18;circ(c,x+math.cos(a)*R*.95,y+math.sin(a)*R*.95,R*.92);col(c,BLUE,.20);c.fill()
    circ(c,x,y,R*.72);col(c,BLUE);c.fill()
    text(c,'EIN' if t<2 else 'AUS',x,y+34,92,CREAM)
    text(c,'So oft hast du geatmet',540,330,62,INK,'Poppins',a=eo(t/.25))
    text(c,fmt(count(t,8e6,1.4,11)),540,640,300,BLUE,scale=.85+.15*back(t/.35))
    text(c,'MAL',540,775,104,INK)
    if t>1.8:
        text(c,'Jetzt atmest du bewusst. Sorry.',540,885,58,INK,'Poppins',a=cl((t-1.8)/.2))
def sleep(c,t):
    bg(c,NIGHT);n=int(114*eo((t-.15)/1.8)) if t<2 else 114
    random.seed(4)
    cols,gap=23,40;x0=540-(cols-1)*gap/2;y0=985
    for i in range(365):
        x=x0+(i%cols)*gap;y=y0+(i//cols)*gap
        on=i<n;circ(c,x,y,15 if on else 10);col(c,MOON if on else '#4A3F92');c.fill()
    head(c,t,'So lange hast du geschlafen',str(int(count(t,114,1.8))),'TAGE','Fast ein Drittel des Jahres.',CREAM,MOON,290)
STARS=[(random.Random(i).random()*W,random.Random(i+999).random()*H,random.Random(i+77).random()*3+1) for i in range(130)]
def sun(c,t):
    bg(c,SPACE)
    for x,y,r in STARS:circ(c,x,y,r);col(c,CREAM,.6);c.fill()
    x,y,rx,ry=540,1240,400,250
    p=eo(t/3.0) if t<3 else 1
    p=.5-.5*math.cos(math.pi*cl(t/3.1))
    c.save();c.translate(x,y);c.scale(rx,ry);circ(c,0,0,1);c.restore();c.set_line_width(4);col(c,CREAM,.25);c.stroke()
    a0=-math.pi/2;a1=a0+2*math.pi*p
    front=math.sin(a1)>0
    def trail():
        c.save();c.translate(x,y);c.scale(rx,ry);c.new_sub_path();c.arc(0,0,1,a0,a1);c.restore();c.set_line_width(14);c.set_line_cap(C.LINE_CAP_ROUND);col(c,MOON);c.stroke()
    trail()
    for k in range(16):
        a=k*math.pi/8+t*.35;l=30 if k%2 else 52
        c.move_to(x+math.cos(a)*150,y+math.sin(a)*150);c.line_to(x+math.cos(a)*(150+l),y+math.sin(a)*(150+l))
    c.set_line_width(16);col(c,ORANGE);c.stroke();circ(c,x,y,125);col(c,ORANGE);c.fill()
    ex,ey=x+math.cos(a1)*rx,y+math.sin(a1)*ry;r=58
    circ(c,ex,ey,r);col(c,'#2C7BE5');c.fill_preserve();c.save();c.clip()
    for dx,dy,q in((-20,-18,26),(24,14,24),(-14,34,16),(30,-34,14)):circ(c,ex+dx,ey+dy,q);col(c,'#3FBF6A');c.fill()
    c.restore();c.new_path()
    head(c,t,'So weit bist du geflogen',fmt(count(t,940,1.8)),'MILLIONEN KM','Einmal komplett um die Sonne.',CREAM,ORANGE,290)
def end(c,t):
    bg(c,CREAM)
    text(c,'NICHTS GESCHAFFT?',540,430,150,INK,maxw=800)
    if t>.35:
        q=eo((t-.35)/.2);col(c,RED);c.set_line_width(15);c.set_line_cap(C.LINE_CAP_ROUND);c.move_to(120,384);c.line_to(120+840*q,370);c.stroke()
    for i,s in enumerate(['37 Mio. Herzschläge','2,6 Mio. Liter Blut','8 Mio. Atemzüge','114 Tage Schlaf','1 Runde um die Sonne']):
        y=590+i*132;box(c,165,y,78);mark(c,165,y,96,(t-(.5+.25*i))/.2,True);text(c,s,250,y+30,80,INK,al='l',maxw=740)
    if t>2:
        u=t-2;s=1.25-.25*eo(u/.22);c.save();c.translate(540,1375);c.rotate(-.05);c.scale(s,s);col(c,RED,cl(u/.06));c.rectangle(-480,-115,960,230);c.fill()
        text(c,'LÄUFT BEI DIR.',0,48,140,CREAM,maxw=860);c.restore()
    text(c,'Schick das jemandem, der es braucht.',540,1580,46,INK,'Poppins',a=cl((t-2.8)/.2))
    text(c,'Gerundete Durchschnittswerte für Erwachsene',540,300,30,INK,'Poppins',a=.65)
S=[hook,sheart,pool,breath,sleep,sun,end]
def frame(c,t):
    i=max(k for k in range(7) if t>=T[k]);u=t-T[i];d=.3
    if i and u<d:
        S[i-1](c,t-T[i-1]);c.new_path();q=eo(u/d);y=H*(1-q);b=160*(1-q)
        c.save();c.move_to(0,y+b);c.curve_to(W*.3,y-b,W*.7,y-b,W,y+b);c.line_to(W,H+9);c.line_to(0,H+9);c.close_path();c.clip();S[i](c,u);c.restore()
    else:S[i](c,u)
    c.new_path()
def surf():
    s=C.ImageSurface(C.FORMAT_RGB24,W,H);c=C.Context(s)
    return s,c
if __name__=='__main__':
    s,c=surf()
    if sys.argv[1]=='still':
        for t in map(float,sys.argv[2:]):
            frame(c,t);s.flush();s.write_to_png(f's_{t}.png')
    else:
        a,b,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr0 -s {W}x{H} -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -crf 17 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 tmp_{o}'.split(),stdin=subprocess.PIPE)
        for f in range(a,b):
            c.save();frame(c,f/FPS);c.restore();s.flush();p.stdin.write(s.get_data())
        p.stdin.close()
        if p.wait()==0:os.rename('tmp_'+o,o)
        else:sys.exit(1)
