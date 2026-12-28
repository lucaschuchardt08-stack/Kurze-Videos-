from flach import *
M=ROT
def szene(i,x,t,d):
    if i in(0,4):
        grund(x,(.03,.06,.13),(.09,.20,.36));thermometer(x,840,1290,.95,.42)
        person(x,390,1290,.79,t,muetze=M,arme='verschraenkt',laune='traurig',zittern=1)
        for k in range(22):kreis(x,(k*197+t*30*(1+k%3))%W,(k*331+t*130*(1+k%2))%1500,4+k%4,WEISS,.5)
        titel(x,'Warum zitterst du?' if i==0 else 'Zitterst DU gerade?',t,-.3 if i==0 else .4)
    elif i==1:
        u=weich(t,.2,.9);grund(x,mix((.03,.06,.13),(.30,.11,.04),u),mix((.09,.20,.36),(.93,.52,.20),u))
        person(x,540,1290+40*(1-u),.79,t,muetze=M,arme='hoch',laune='froh',licht=(ORANGE,.9*u))
        z=feder(t,.5)
        if z>0:
            x.save();x.translate(540,1290-.79*600);x.scale(z*.8,z*.8)
            for k in range(5):kasten(x,-92+k*39,-62,30,124,15,mix(ORANGE,GELB,.4+.4*math.sin(t*5+k)))
            kasten(x,-100,-44,200,14,7,ROT);kasten(x,-100,32,200,14,7,ROT);x.restore()
        titel(x,'Deine Heizung',t,.3,True)
    elif i==2:
        p=.5+.5*math.sin(t*2*math.pi*5);grund(x,NACHT,(.26,.08,.08));schein(x,540,800,560,ROT,.35+.3*p)
        strich(x,[(-60,1130),(650,1100)],190,HAUT);strich(x,[(650,1100),(690,640)],150,HAUT);oval(x,690,545,112,100,HAUT);strich(x,[(-60,1090),(130,1100)],290,(.95,.72,.22))
        for k in range(4):strich(x,[(618+k*46,520),(618+k*46,585)],40,mix(HAUT,(.55,.22,.16),.12+.05*k))
        oval(x,455,1060-22*p,190,82+46*p,ROT,1,-.05);oval(x,440,1035-42*p,112,24+10*p,mix(ROT,WEISS,.35),.7,-.05)
        for k in range(6):a=k*1.05+t;r=330+60*p;strich(x,[(480+r*math.cos(a),900+r*.8*math.sin(a)),(480+(r+46)*math.cos(a),900+(r+46)*.8*math.sin(a))],12,GELB,p)
        titel(x,'10x pro Sekunde',t,.3,True)
    else:
        grund(x,(.30,.11,.04),(.90,.46,.16));waermewellen(x,540,1300,t,900,1000,GELB,7)
        person(x,540,1290,.79,t,muetze=M,arme='haengen',laune='froh',licht=(GELB,.6+.2*math.sin(t*5)));titel(x,'Energie = Wärme',t,.3,True)
