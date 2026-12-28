"""Zeichenkasten für den flachen 2D-Stil (dunkler Hintergrund, warme Farben, weiches Licht, keine Umrisse).
Alles in Pixeln auf 1080x1920. Eigene Motive bitte neu dazu zeichnen, nicht nur diese umfärben."""
import cairocffi as c,math
W,H=1080,1920
NACHT=(.050,.058,.095);GELB=(1,.80,.16);WEISS=(.97,.97,.95);ORANGE=(.96,.50,.18);BLAU=(.18,.50,.90);ROT=(.88,.30,.24)
GRUEN=(.24,.68,.50);HAUT=(.97,.70,.52);HAAR=(.20,.13,.12);HOSE=(.27,.30,.27);GRAU=(.22,.25,.34)
def mix(a,b,u): u=max(0,min(1,u));return tuple(a[i]+(b[i]-a[i])*u for i in range(3))
def rein(t,a,d=.5): u=max(0,min(1,(t-a)/d));return 1-(1-u)**3          # schnell rein, weich stehen
def weich(t,a,d=1): u=max(0,min(1,(t-a)/d));return u*u*(3-2*u)
def feder(t,a,d=.6):                                                    # Plopp mit Überschwingen
    u=max(0,min(1,(t-a)/d));return 0 if u<=0 else 1-math.exp(-6*u)*math.cos(9*u)*(1-u)
def farbe(x,k,a=1): x.set_source_rgba(*k,a)
def neu():
    s=c.ImageSurface(c.FORMAT_RGB24,W,H);return s,c.Context(s)
def grund(x,oben=NACHT,mitte=None,cy=820,r=1150):
    """Hintergrund mit weichem Lichtschein in der Mitte"""
    farbe(x,oben);x.paint()
    if mitte:
        g=c.RadialGradient(540,cy,0,540,cy,r);g.add_color_stop_rgba(0,*mitte,1);g.add_color_stop_rgba(1,*oben,0);x.set_source(g);x.paint()
def schein(x,cx,cy,r,k,a=.6):
    g=c.RadialGradient(cx,cy,0,cx,cy,r)
    for q in(0,.25,.5,.75,1):g.add_color_stop_rgba(q,*k,a*(1-q)**2)
    x.set_source(g);x.arc(cx,cy,r,0,7);x.fill()
def kreis(x,cx,cy,r,k,a=1): farbe(x,k,a);x.arc(cx,cy,r,0,7);x.fill()
def oval(x,cx,cy,a_,b_,k,a=1,rot=0):
    x.save();x.translate(cx,cy);x.rotate(rot);x.scale(a_,b_);x.arc(0,0,1,0,7);x.restore();farbe(x,k,a);x.fill()
def kasten(x,a,b,w,h,r,k,al=1):
    r=min(r,w/2,h/2);x.new_sub_path()
    for cx,cy,s in((a+w-r,b+r,-90),(a+w-r,b+h-r,0),(a+r,b+h-r,90),(a+r,b+r,180)):x.arc(cx,cy,r,math.radians(s),math.radians(s+90))
    x.close_path();farbe(x,k,al);x.fill()
def strich(x,pts,w,k,a=1,kurve=False):
    """dicke runde Linie: Arme, Beine, Wärmewellen, Blitze"""
    x.set_line_cap(c.LINE_CAP_ROUND);x.set_line_join(c.LINE_JOIN_ROUND);x.set_line_width(w);farbe(x,k,a);x.move_to(*pts[0])
    if kurve and len(pts)==4:x.curve_to(*pts[1],*pts[2],*pts[3])
    else:
        for p in pts[1:]:x.line_to(*p)
    x.stroke()
def flaeche(x,pts,k,a=1):
    for i,p in enumerate(pts):(x.move_to if i==0 else x.line_to)(*p)
    x.close_path();farbe(x,k,a);x.fill()
def schatten(x,cx,cy,w,a=.35): oval(x,cx,cy,w,w*.13,(0,0,0),a)
def text(x,s,cx,y,size,k=WEISS,rand=0,max_b=960):
    x.select_font_face('Poppins',c.FONT_SLANT_NORMAL,c.FONT_WEIGHT_BOLD);x.set_font_size(size);e=x.text_extents(s)
    if e[2]>max_b:size*=max_b/e[2];x.set_font_size(size);e=x.text_extents(s)
    x.move_to(cx-e[2]/2-e[0],y)
    if rand:x.text_path(s);x.set_line_join(c.LINE_JOIN_ROUND);x.set_line_width(rand*2);x.set_source_rgb(0,0,0);x.stroke_preserve();farbe(x,k);x.fill()
    else:farbe(x,k);x.show_text(s)
def titel(x,s,t,ab=0,zahl=False):
    """Einblendung oben im sicheren Bereich, höchstens 4 Wörter; zahl=True macht sie gelb und größer"""
    q=feder(t,ab,.5)
    if q<=0:return
    x.save();x.translate(540,270);z=.6+.4*q;x.scale(z,z);text(x,s,0,30,128 if zahl else 92,GELB if zahl else WEISS,8,940);x.restore()
def person(x,cx,fuss,g=1.,t=0,shirt=(.95,.72,.22),hose=HOSE,haut=HAUT,haar=HAAR,muetze=None,arme='haengen',laune='froh',zittern=0,blick=0,licht=None):
    """Ganzkörperfigur, Fußpunkt (cx,fuss), Höhe etwa 1000*g.
    arme: haengen, verschraenkt, hoch, zeigen, staunen. laune: froh, traurig, staunen. zittern 0..1. blick -1..1"""
    x.save();x.translate(cx+zittern*7*math.sin(t*63),fuss);x.scale(g,g);at=math.sin(t*2.2)*4
    dh=mix(haut,(.55,.22,.16),.28);ds=mix(shirt,(.35,.14,.05),.28);dho=mix(hose,(0,0,0),.25)
    schatten(x,0,6,210)
    for s in(-1,1):
        strich(x,[(s*52,-440),(s*62,-60)],100,hose if s<0 else dho);kasten(x,s*66-62+s*10,-44,124,48,24,(.95,.94,.90))
    def arm(s,ell,hand,vorn=True):
        k=shirt if s<0 else ds;sch=(s*118,-745);strich(x,[sch,ell,hand],58,haut if s<0 else dh)
        m=(sch[0]+(ell[0]-sch[0])*.55,sch[1]+(ell[1]-sch[1])*.55);strich(x,[sch,m],82,k);kreis(x,*hand,36,haut if s<0 else dh)
    P={'haengen':[((-168,-590),(-160,-440+at)),((168,-590),(160,-440+at))],'hoch':[((-215,-820),(-190,-985+at)),((215,-820),(190,-985+at))],
       'zeigen':[((-168,-590),(-160,-440)),((250,-770),(360,-850+at))],'staunen':[((-205,-600),(-95,-800+at)),((205,-600),(95,-800+at))]}
    if arme in P and arme!='staunen':
        for s,(e,h) in zip((-1,1),P[arme]):arm(s,e,h)
    # Rumpf
    x.move_to(-128,-770);x.curve_to(-90,-815,90,-815,128,-770);x.curve_to(150,-700,128,-560,122,-410);x.line_to(-122,-410);x.curve_to(-128,-560,-150,-700,-128,-770);x.close_path();farbe(x,shirt);x.fill()
    x.move_to(40,-800);x.curve_to(100,-795,128,-780,128,-770);x.curve_to(150,-700,128,-560,122,-410);x.line_to(60,-410);x.curve_to(100,-560,100,-700,40,-800);x.close_path();farbe(x,ds,.55);x.fill()
    strich(x,[(0,-820),(0,-780)],78,dh)
    if licht:schein(x,0,-620,230,licht[0],licht[1])
    if arme=='verschraenkt':
        for s,z in((1,dh),(-1,haut)):
            strich(x,[(s*122,-740),(s*158,-600)],80,ds if s>0 else shirt);strich(x,[(s*158,-600),(-s*70,-640+(10 if s>0 else -14))],58,z);kreis(x,-s*78,-642+(10 if s>0 else -14),35,z)
    if arme=='staunen':
        for s,(e,h) in zip((-1,1),P['staunen']):arm(s,e,h)
    # Kopf
    x.save();x.translate(0,-930);x.rotate(math.sin(t*1.7)*.025)
    for s in(-1,1):oval(x,s*112,14,24,32,dh)
    x.move_to(-112,-30);x.curve_to(-112,-150,112,-150,112,-30);x.curve_to(114,60,62,126,0,126);x.curve_to(-62,126,-114,60,-112,-30);x.close_path();farbe(x,haut);x.fill()
    x.move_to(-120,0);x.curve_to(-140,-170,140,-170,120,0);x.curve_to(104,-60,64,-78,20,-66);x.curve_to(-20,-56,-70,-80,-100,-40);x.close_path();farbe(x,haar);x.fill()
    if muetze:
        x.move_to(-124,-46);x.curve_to(-126,-215,126,-215,124,-46);x.close_path();farbe(x,muetze);x.fill();kasten(x,-134,-78,268,58,28,mix(muetze,(.2,0,0),.2));kreis(x,0,-178,26,mix(muetze,(1,1,1),.25))
    b=blick*12;zu=(t%3.4)<.12
    for s in(-1,1):
        if zu:strich(x,[(s*44+b-14,14),(s*44+b+14,14)],8,HAAR)
        else:oval(x,s*44+b,14,13,18,HAAR);kreis(x,s*44+b+4,7,4.5,WEISS)
        oval(x,s*66,54,24,15,ROT,.28);d={'froh':0,'traurig':13*1,'staunen':-10}[laune]
        strich(x,[(s*66+b,-26+(d if laune=='traurig' else d)),(s*30+b,-30-(d if laune=='traurig' else -d*0))],9,HAAR)
    strich(x,[(b-2,26),(b+7,46),(b-4,50)],6,dh)
    if laune=='froh':strich(x,[(b-28,72),(b-12,90),(b+12,90),(b+28,72)],8,(.50,.17,.14),kurve=True)
    elif laune=='traurig':strich(x,[(b-24,90),(b-10,74),(b+10,74),(b+24,90)],8,(.50,.17,.14),kurve=True)
    else:oval(x,b,84,16,21,(.50,.17,.14))
    x.restore();x.restore()
    if zittern:
        for s in(-1,1):
            for j in(0,1):
                X=cx+s*g*(225+j*46);strich(x,[(X,fuss-g*690),(X+14*g,fuss-g*660),(X-14*g,fuss-g*625),(X,fuss-g*595)],8*g,WEISS,.55+.35*math.sin(t*20+j))
def hand(x,cx,cy,g=1.,offen=1.,seite=1,haut=HAUT):
    """Greifhand von der Seite: Daumen unten, Zeigefinger oben. offen 1=offen, 0=zu. seite -1 spiegelt"""
    x.save();x.translate(cx,cy);x.scale(seite*g,g);dh=mix(haut,(.55,.22,.16),.25);o=70*offen
    strich(x,[(-420,70),(-190,40)],150,haut);oval(x,-120,30,120,105,haut)
    for i in range(3):strich(x,[(-60,40+i*16),(20-i*10,70+i*30),(-36,96+i*26)],50,mix(dh,haut,.25*i))
    strich(x,[(-70,-30),(40,-70-o*.7),(140,-16-o*.75)],54,haut);strich(x,[(-90,40),(20,60+o*.35),(130,14+o*.62)],56,dh);x.restore()
def schein_geld(x,cx,cy,g=1.,rot=0):
    """erfundener Geldschein ohne echtes Vorbild"""
    x.save();x.translate(cx,cy);x.rotate(rot);x.scale(g,g);kasten(x,-105,-230,210,460,18,(.42,.60,.40));kasten(x,-84,-208,168,416,12,(.52,.70,.48));kreis(x,0,0,58,(.42,.60,.40));kreis(x,0,0,34,(.62,.78,.56));x.restore()
def thermometer(x,cx,unten,g=1.,stand=.4,k=BLAU):
    x.save();x.translate(cx,unten);x.scale(g,g);schein(x,0,-80,260,k,.45)
    kasten(x,-52,-720,104,700,52,(.86,.92,.97),.9);kreis(x,0,-80,98,(.86,.92,.97),.9);kreis(x,0,-80,72,k);h=520*stand+40;kasten(x,-26,-100-h,52,h+20,26,k)
    for i in range(6):strich(x,[(60,-250-i*76),(88,-250-i*76)],7,WEISS,.7)
    x.restore()
def stoppuhr(x,cx,cy,r,u,k=GELB):
    """u = Anteil 0..1 der Runde"""
    kasten(x,cx-r*.13,cy-r*1.32,r*.26,r*.3,r*.06,GRAU);kreis(x,cx,cy,r,(.16,.22,.27));kreis(x,cx,cy,r*.86,(.10,.14,.18))
    for i in range(12):
        a=i*math.pi/6;strich(x,[(cx+r*.70*math.sin(a),cy-r*.70*math.cos(a)),(cx+r*.78*math.sin(a),cy-r*.78*math.cos(a))],r*.03,WEISS,.6)
    farbe(x,k,.35);x.move_to(cx,cy);x.arc(cx,cy,r*.68,-math.pi/2,-math.pi/2+2*math.pi*u);x.close_path();x.fill()
    a=2*math.pi*u;strich(x,[(cx,cy),(cx+r*.62*math.sin(a),cy-r*.62*math.cos(a))],r*.06,k);kreis(x,cx,cy,r*.09,k)
def waermewellen(x,cx,unten,t,b=420,h=700,k=ORANGE,n=5):
    for i in range(n):
        X=cx+(i-(n-1)/2)*b/(n-1);v=(t*.35+i*.37)%1;y=unten-v*h
        pts=[(X+18*math.sin(j*.9+t*4+i),y-j*22) for j in range(9)];strich(x,pts,16,k,.75*math.sin(v*math.pi))
