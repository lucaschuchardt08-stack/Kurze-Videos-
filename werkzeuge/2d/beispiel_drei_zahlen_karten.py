import cairocffi as c, geopandas as g, math
from shapely.ops import unary_union
from shapely.geometry import box
W,H=1080,1920
D=g.read_file('karten/naturalearth_lowres.shp')
nm=D['name']
BG=(.063,.078,.125);Y=(1,.80,.16);WH=(.96,.96,.94);GR=(.20,.235,.33)
BL=(.18,.50,.90);RD=(.91,.36,.31);GN=(.24,.70,.50)
def proj(df,crs): return unary_union(df.to_crs(crs).geometry.buffer(0))
def polys(p): return [x for x in getattr(p,'geoms',[p]) if x.geom_type=='Polygon']
def new():
    s=c.ImageSurface(c.FORMAT_RGB24,W,H);x=c.Context(s);x.set_source_rgb(*BG);x.paint();return s,x
def shape(x,p,cx,cy,k,col,a=1,line=None):
    b=p.bounds;mx,my=(b[0]+b[2])/2,(b[1]+b[3])/2
    for q in polys(p):
        for r in [q.exterior,*q.interiors]:
            for i,(u,v) in enumerate(r.coords):
                (x.move_to if i==0 else x.line_to)(cx+(u-mx)*k,cy-(v-my)*k)
            x.close_path()
    x.set_source_rgba(*col,a)
    if line: x.fill_preserve();x.set_source_rgb(*line);x.set_line_width(3);x.stroke()
    else: x.fill()
def text(x,s,cx,y,size,col=WH):
    x.select_font_face('Poppins',c.FONT_SLANT_NORMAL,c.FONT_WEIGHT_BOLD);x.set_font_size(size)
    e=x.text_extents(s);x.move_to(cx-e[2]/2-e[0],y);x.set_source_rgb(*col);x.show_text(s)
def rect(x,a,b,w,h,col): x.rectangle(a,b,w,h);x.set_source_rgb(*col);x.fill()
def save(s,n): s.write_to_png(n)
la=lambda a,o:f'+proj=laea +lat_0={a} +lon_0={o} +units=km'
af=proj(D[D.continent=='Africa'],la(2,18))
us=D[nm=='United States of America']
usp=proj(us.clip(box(-130,20,-60,50)),la(38,-96)); ak=proj(us.clip(box(-180,50,-125,75)),la(64,-152))
cn=proj(D[nm.isin(['China','Taiwan'])&(nm=='China')],la(35,103)); ind=proj(D[nm=='India'],la(22,80))
print({k:round(v.area/1e6,2) for k,v in dict(af=af,us=usp,ak=ak,cn=cn,ind=ind).items()})
k=.128
ox,oy=540,900
items=[('USA',9.8,BL),('China',9.6,RD),('Indien',3.3,GN)]
for n in range(4):
    s,x=new(); shape(x,af,ox,oy,k,Y)
    if n>=1:
        shape(x,usp,ox-150,oy-290,k,BL,.95,BG); shape(x,ak,ox+90,oy+15,k,BL,.95,BG); text(x,'USA',ox-150,oy-270,54)
    if n>=2: shape(x,cn,ox+185,oy-165,k,RD,.95,BG); text(x,'China',ox+190,oy-120,54)
    if n>=3: shape(x,ind,ox+110,oy+270,k,GN,.95,BG); text(x,'Indien',ox+95,oy+265,46)
    u=26.6;rect(x,136,1500,30.4*u,46,Y);rect(x,136,1562,30.4*u,46,GR)
    a=136
    for t,v,col in items[:n]: rect(x,a,1562,v*u,46,col);a+=v*u
    save(s,f'af{n}.png')
# world map
wp=unary_union(D.to_crs('+proj=eqearth +units=km').geometry.buffer(0))
s,x=new();shape(x,wp,540,960,.0305,GR);save(s,'world.png')
# pacific globe
import numpy as np
s,x=new();x.arc(540,800,430,0,7);x.set_source_rgb(*BL);x.fill()
la0,lo0=0,math.radians(-160)
for geom in D.geometry:
  for q in polys(geom):
    q=q.segmentize(2);pts=[]
    vis=False
    for lon,lat in q.exterior.coords[:]:
        l=math.radians(lon)-lo0;p=math.radians(lat)
        X=math.cos(p)*math.sin(l);Yy=math.sin(p);Z=math.cos(p)*math.cos(l)
        if Z<0:
            n=math.hypot(X,Yy) or 1;X/=n;Yy/=n
        else: vis=True
        pts.append((540+430*X,800-430*Yy))
    if vis:
        for i,p_ in enumerate(pts):(x.move_to if i==0 else x.line_to)(*p_)
        x.close_path();x.set_source_rgb(*GN);x.fill()
save(s,'pac0.png')
u=4.9
text(x,'Pazifik',265,1390,48);rect(x,136,1415,165*u,60,BL)
text(x,'Alles Land der Erde',385,1560,48);rect(x,136,1585,149*u,60,GN)
save(s,'pac1.png')
def tree(x,cx,cy):
    rect(x,cx-7,cy+20,14,34,(.55,.36,.22))
    for dy,w in((-48,30),(-22,40),(4,50)):
        x.move_to(cx,cy+dy-14);x.line_to(cx+w,cy+dy+32);x.line_to(cx-w,cy+dy+32);x.close_path();x.set_source_rgb(*GN);x.fill()
def star(x,cx,cy,r=44):
    for i in range(10):
        a=-math.pi/2+i*math.pi/5;q=r if i%2==0 else r*.45
        (x.move_to if i==0 else x.line_to)(cx+q*math.cos(a),cy+q*math.sin(a))
    x.close_path();x.set_source_rgb(*Y);x.fill()
for f,n in enumerate((0,10,20,30)):
    s,x=new()
    text(x,'Sterne: 100–400 Mrd.',540,520,58)
    for i in range(4): star(x,540+(i-1.5)*130,620)
    text(x,'Bäume: rund 3.000 Mrd.',540,800,58)
    for i in range(n): tree(x,540+(i%6-2.5)*140,910+(i//6)*140)
    text(x,'1 Symbol = 100 Milliarden',540,1600,36,(.65,.69,.78))
    save(s,f'tr{f}.png')
