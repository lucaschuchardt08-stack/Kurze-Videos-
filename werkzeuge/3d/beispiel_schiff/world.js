import * as THREE from 'three';
const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const U={uT:{value:0},uFwd:{value:V(0,0,1)},uD:{value:3},uWet:{value:1},uK:{value:.03},uCau:{value:1},uShip:{value:new THREE.Vector4(28,-29,4.5,1)}};
const GL=`
uniform float uT,uD,uWet,uK,uCau;uniform vec3 uFwd;uniform vec4 uShip;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float wave(vec2 p){return .16*sin(p.x*.35+uT*1.1+p.y*.2)+.10*sin(p.y*.8-uT*1.5+p.x*.3)+.05*sin(p.x*1.7+p.y*1.1+uT*2.3);}
vec3 uwcol(vec3 d){float y=d.y;vec3 a=vec3(.012,.055,.12),b=vec3(.05,.27,.38),c=vec3(.32,.68,.70);
 vec3 k=mix(a,b,smoothstep(-.75,.12,y));return mix(k,c,smoothstep(.1,.95,y));}
vec3 skycol(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.74,.84,.88),vec3(.25,.50,.70),pow(min(y*1.5,1.),.6));return c;}
float caus(vec2 p){float t=uT*.6;vec2 q=p*.9+vec2(ns(p*.7+t),ns(p*.7-t+9.))*1.6;float a=abs(ns(q+t*.5)-.5),b=abs(ns(q*1.7-t*.4+4.)-.5);return pow(1.-min(1.,a*3.),4.)+.6*pow(1.-min(1.,b*3.),4.);}
`;
const C=THREE.ShaderChunk;
C.fog_pars_vertex='varying vec3 vWP;varying vec3 vLP;';
C.fog_vertex=`{vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
vLP=position;vWP=(modelMatrix*q).xyz;}`;
C.fog_pars_fragment='varying vec3 vWP;varying vec3 vLP;'+GL;
C.fog_fragment=`{vec3 v=vWP-cameraPosition;float L=length(v);vec3 d=v/L;
if(uWet>.5&&vWP.y<wave(vWP.xz)){float s0=cameraPosition.y<0.?0.:uD/max(dot(d,uFwd),.05);float D=max(L-s0,0.);
 float c=caus(vec2(vWP.x+vWP.y*.4,vWP.z+vWP.y*.7))*uCau;
 vec3 k=gl_FragColor.rgb*vec3(1.,.95,.92)*(.78+.75*c*exp(vWP.y*.10));
 gl_FragColor.rgb=mix(k,uwcol(d),1.-exp(-D*uK));}
else gl_FragColor.rgb=mix(gl_FragColor.rgb,skycol(d),1.-exp(-L*.0016));}`;
const patch=(m,f)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,f?.u||{});if(f?.fs)s.fragmentShader=f.fs(s.fragmentShader);if(f?.vs)s.vertexShader=f.vs(s.vertexShader)};m.customProgramCacheKey=()=>f?.key||'std';return m};
const std=(o,f)=>patch(new THREE.MeshStandardMaterial({roughness:.65,metalness:.05,side:THREE.DoubleSide,...o}),f);
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;document.body.append(r.domElement);
const S=new THREE.Scene();S.fog=new THREE.Fog(0,1,2);
const cam=new THREE.PerspectiveCamera(50,W/H,.1,900);
S.add(new THREE.HemisphereLight(0xcfe6f5,0x50707c,1.5));
const sun=new THREE.DirectionalLight(0xfff0d8,3.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:200});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;S.add(sun,sun.target);
const sunAt=(x,y,z)=>sun.position.set(x,y,z);sunAt(35,55,60);
// Himmel
const raw=(vs,fs,o={})=>new THREE.ShaderMaterial({uniforms:{...U,...(o.u||{})},vertexShader:vs,fragmentShader:GL+fs,side:THREE.DoubleSide,transparent:!!o.t,depthWrite:!o.t,blending:o.add?THREE.AdditiveBlending:THREE.NormalBlending});
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,24),raw(`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
`varying vec3 d;void main(){vec3 n=normalize(d);if(uWet>.5&&(cameraPosition.y<0.||n.y<0.)){gl_FragColor=vec4(uwcol(n),1.);return;}
vec3 c=skycol(n);vec2 p=n.xz/(max(n.y,0.)+.18);float f=fbm(p*vec2(1.1,2.2)+uT*.015);float cl=smoothstep(.46,.78,f)*smoothstep(0.,.14,n.y);
c=mix(c,mix(vec3(.80,.86,.89),vec3(.98,.98,.97),smoothstep(.5,.9,f)),cl*.8);gl_FragColor=vec4(c,1.);}`));S.add(sky);
// Wasseroberfläche
const sg=new THREE.PlaneGeometry(500,500,260,260);sg.rotateX(-Math.PI/2);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){for(const k of['X','Z']){const a=p['get'+k](i)/250;p['set'+k](i,250*Math.sign(a)*Math.pow(Math.abs(a),2.2))}}}
const sea=new THREE.Mesh(sg,raw(`${GL}varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);q.y+=wave(q.xz);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
`varying vec3 w;
float hgt(vec2 p){return .55*fbm(p*vec2(.55,.8)+uT*vec2(.25,.35))+.28*fbm(p*1.9-uT*vec2(.5,.2))+.1*ns(p*6.+uT);}
void main(){vec3 v=w-cameraPosition;float L=length(v);vec3 d=v/L;bool under=cameraPosition.y<0.;
if(!under&&dot(v,uFwd)<uD)discard;
float e=.06+L*.004;float h0=hgt(w.xz);vec3 n=normalize(vec3(-(hgt(w.xz+vec2(e,0))-h0)/e*.75,1.,-(hgt(w.xz+vec2(0,e))-h0)/e*.75));
if(under){float c=caus(w.xz*.45);float g=smoothstep(.35,.95,d.y);vec3 k=mix(vec3(.10,.42,.52),vec3(.66,.90,.88),g*.75+h0*.3)+c*.30;
 gl_FragColor=vec4(mix(k,uwcol(d),1.-exp(-L*uK*1.1)),1.);return;}
float fr=.04+.96*pow(1.-max(dot(-d,n),0.),5.);vec3 rf=reflect(d,n);rf.y=abs(rf.y);
vec3 deep=mix(vec3(.035,.17,.24),vec3(.07,.33,.38),h0*1.1);vec3 c=mix(deep,skycol(rf)*.95,clamp(fr,0.,.85));
vec3 s=normalize(vec3(.42,.6,.5));c+=vec3(1.,.93,.8)*pow(max(dot(rf,s),0.),180.)*1.3;
// Schaum am Rumpf und Kielwasser
float X=w.x,a=uShip.x,b=uShip.y;float t=clamp((X-(a-14.))/14.,0.,1.);float hw=uShip.z*(1.-t*t);float dz=abs(w.z)-hw;float f=0.;
float nn=fbm(w.xz*1.6+vec2(uT*2.4,0.)),n2=ns(w.xz*5.+vec2(uT*5.,0.));
if(X<a+1.5&&X>b-2.){float wd=.25+1.5*smoothstep(a,a-12.,X)*.7;f=smoothstep(wd,0.,dz)*(.35+nn);
 float bw=abs(dz-(a-X)*.23);f+=smoothstep(1.3,0.,bw)*smoothstep(a-42.,a-4.,X)*nn*1.3;}
if(X<b+2.){float q=b-X;f+=smoothstep(uShip.z+q*.1,uShip.z*.4,abs(w.z))*exp(-q*.025)*(.4+nn);}
f=smoothstep(.45,1.,f*.9+n2*.18)*uShip.w;
f=max(f,smoothstep(.62,.80,h0)*.35);
c=mix(c,vec3(.93,.97,.98),f*.92);
gl_FragColor=vec4(mix(c,skycol(d),1.-exp(-L*.006)),1.);}`));S.add(sea);
// Schnittkante durchs Wasser
const cut=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,1),raw(`varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
`varying vec3 w;void main(){float y=w.y-wave(w.xz);if(y>.02)discard;float e=smoothstep(.02,.0,y)*smoothstep(-.05,-.01,y);float g=exp(y*2.2);
gl_FragColor=vec4(mix(vec3(.12,.42,.50),vec3(.82,.96,.96),e),max(.9*e,.10+.38*g));}`,{t:1}));S.add(cut);
// Lichtstrahlen
const rays=new THREE.Group();for(let i=0;i<13;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),raw(`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
`varying vec2 u;uniform float k;void main(){float a=sin(u.x*3.1416);a*=a;a*=smoothstep(0.,.75,u.y)*smoothstep(1.,.93,u.y);a*=.6+.4*sin(uT*.7+k*7.);gl_FragColor=vec4(vec3(.55,.92,.92)*a*.17,1.);}`,{t:1,add:1,u:{k:{value:i}}}));rays.add(m)}S.add(rays);
// Schwebeteilchen
const pg=new THREE.BufferGeometry(),pa=[];for(let i=0;i<1400;i++)pa.push((R()-.5)*40,(R()-.5)*30,(R()-.5)*40);pg.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));
const dust=new THREE.Points(pg,raw(`${GL}varying float a;void main(){vec3 c=cameraPosition;vec3 p=position+vec3(-uT*.9,sin(uT*.5+position.x)*.3,0.);p=mod(p-c+vec3(20.,15.,20.),vec3(40.,30.,40.))-vec3(20.,15.,20.)+c;vec4 m=viewMatrix*vec4(p,1.);a=p.y<-.3&&-m.z>uD*float(c.y>0.)+.6?smoothstep(24.,4.,-m.z):0.;gl_PointSize=clamp(46./-m.z,2.,11.);gl_Position=projectionMatrix*m;}`,
`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.8,.96,.96,a*.6*smoothstep(.5,.15,d));}`,{t:1}));dust.frustumCulled=false;S.add(dust);
// ---- Texturen
const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const grime=(g,w,h,n,col,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${col},${R()*a})`;const x=R()*w,y=R()*h;g.fillRect(x,y,1+R()*4,8+R()*h*.16)}for(let i=0;i<n/3;i++){const x=R()*w,y=R()*h,q=10+R()*70;const e=g.createRadialGradient(x,y,0,x,y,q);e.addColorStop(0,`rgba(${col},${R()*a*.8})`);e.addColorStop(1,`rgba(${col},0)`);g.fillStyle=e;g.fillRect(x-q,y-q,2*q,2*q)}};
// graue Detailtextur (Mittelwert ~.8): Farbe kommt aus dem Shader
const steelT=cv(4096,1024,(g,w,h)=>{g.fillStyle='#d6d6d6';g.fillRect(0,0,w,h);grime(g,w,h,700,'60,50,45',.16);grime(g,w,h,300,'255,255,255',.14);
 for(let y=0;y<h;y+=128){g.fillStyle='rgba(0,0,0,.33)';g.fillRect(0,y,w,2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y+2,w,2);const o=(y/128%2)*128;for(let x=o;x<w;x+=256){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,y,2,128);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+2,y,1,128)}}});
const FH=THREE.MathUtils;
// ---- Rumpf
function hull(p){const NS=110,NV=34,pos=[],uv=[],ix=[];const ys=[];
 const xb=v=>p.xb+p.rake*Math.pow(v,1.4),xs=v=>p.xs-p.over*sm(.25,.62,v);
 const hb=(s,v)=>{const a=Math.max(0,(s-p.bs)/(1-p.bs)),e=mix(p.pl,p.pu,v);const bow=1-Math.pow(a,e);const q=Math.max(0,(p.ss-s)/p.ss);const st=mix(1,mix(p.sl,p.su,sm(.15,.6,v)),Math.pow(q,1.5));const bi=v<p.bv?p.b0+(1-p.b0)*Math.sin(v/p.bv*Math.PI/2):1;return p.B*bow*st*bi};
 const pt=(i,j,sd)=>{const s=1-Math.pow(1-i/NS,1.35);const v=j==0?0:(j-1)/(NV-1);const x=mix(xs(v),xb(v),s);const z=j==0?0:hb(s,v)*sd;const y=mix(p.yb,p.yd+p.sheer*Math.pow(Math.abs(s*2-.9),2.4),v);return[x,y,z]};
 for(const sd of[1,-1]){const b=pos.length/3;for(let i=0;i<=NS;i++)for(let j=0;j<=NV;j++){const q=pt(i,j,sd);pos.push(...q);uv.push((q[0]+32)/64,(q[1]+6)/16)}
  for(let i=0;i<NS;i++)for(let j=0;j<NV;j++){const a=b+i*(NV+1)+j,c=a+NV+1;sd>0?ix.push(a,c,a+1,c,c+1,a+1):ix.push(a,a+1,c,c,a+1,c+1)}}
 const n=(NS+1)*(NV+1);const st=pos.length/3;for(let j=0;j<=NV;j++)for(const sd of[1,-1]){const q=pt(0,j,sd);pos.push(...q);uv.push((q[2]+32)/64,(q[1]+6)/16)}for(let j=0;j<NV;j++){const a=st+j*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
 const dk=pos.length/3;for(let i=0;i<=NS;i++)for(const sd of[1,-1]){const q=pt(i,NV,sd);pos.push(q[0],q[1]-p.bul,q[2]*.985);uv.push(q[0]/8,q[2]/8)}const g1=ix.length;for(let i=0;i<NS;i++){const a=dk+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.addGroup(0,g1,0);g.addGroup(g1,ix.length-g1,1);return{g,hb,pt}}
const HU={uLow:{value:new THREE.Color(.62,.055,.035)},uOld:{value:new THREE.Color(.33,.35,.36)},uWipe:{value:-99},uTop:{value:new THREE.Color(.035,.085,.16)},uFoul:{value:0}};
const hullM=std({map:steelT,roughness:.55,metalness:.1},{key:'hull',u:HU,fs:f=>f.replace('void main() {','uniform vec3 uLow,uOld,uTop;uniform float uWipe,uFoul;void main() {').replace('#include <map_fragment>',`#include <map_fragment>
 vec3 lo=mix(uLow,uOld,smoothstep(-.12,.12,uWipe-vLP.x+(fbm(vLP.yy*1.3+vLP.x*.2)-.5)*1.6+(ns(vLP.xy*9.)-.5)*.3));
 float wl=.55;vec3 cc=vLP.y<wl?lo:vLP.y<wl+.22?vec3(.85):uTop;
 float st=smoothstep(.55,.8,fbm(vec2(vLP.x*1.5,vLP.y*.18)))*.35;cc=mix(cc,vec3(.22,.11,.06),st*step(wl,vLP.y));
 float gr=fbm(vLP.xy*.9+vLP.z)*.7+fbm(vLP.xy*4.)*.4;cc=mix(cc,mix(vec3(.10,.16,.06),vec3(.48,.46,.36),ns(vLP.xy*14.)),uFoul*smoothstep(.35,.6,gr)*step(vLP.y,.15));
 diffuseColor.rgb*=cc*1.35;`)});
const deckM=std({color:0x5d2a22,roughness:.9});
const bx=(w,h,d,m,x,y,z,g)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e};
const cy=(a,b,h,m,x,y,z,g,n=20)=>{const e=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e};
const white=std({color:0xe9ebe8,roughness:.5}),dark=std({color:0x1c2227,roughness:.4}),orange=std({color:0xe2611c}),bronze=std({color:0xb98a3c,metalness:.7,roughness:.3});
const ship=new THREE.Group(),CP={xb:27,rake:3,xs:-25,over:5,bs:.70,pl:1.7,pu:2.7,ss:.24,sl:.1,su:.86,bv:.22,b0:.78,B:4.6,yb:-4.2,yd:4.6,sheer:.9,bul:.5};
const ch=hull(CP);{const m=new THREE.Mesh(ch.g,[hullM,deckM]);m.castShadow=m.receiveShadow=true;ship.add(m);
 const bl=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),hullM);bl.scale.set(4.2,1.25,1.05);bl.position.set(26.3,-2.5,0);bl.castShadow=true;
 // Bugwulst in Weltmaßen für den Farbshader
 bl.geometry.applyMatrix4(new THREE.Matrix4().compose(bl.position.clone(),new THREE.Quaternion(),bl.scale.clone()));bl.scale.set(1,1,1);bl.position.set(0,0,0);ship.add(bl);
 const corr=cv(256,256,(g,w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.30)';g.fillRect(x,0,6,h);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+8,0,3,h)}g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=9;g.strokeRect(0,0,w,h);grime(g,w,h,40,'70,40,25',.3)});
 const cols=[0xb23a2a,0x23598c,0x2f7a59,0xd9a23a,0xcfd3d4,0x7a3d2a,0x3c86a8,0xd6712c,0x5b6670];const inst=new THREE.InstancedMesh(new THREE.BoxGeometry(3.0,1.22,1.2),std({map:corr,roughness:.7}),1000);let k=0;const o=new THREE.Object3D(),c=new THREE.Color();
 for(let b=0;b<12;b++){const x=-13.6+b*3.25+(b>5?.3:0);const wz=Math.min(4.3,ch.hb((x+1.7+29)/59,1)-.25);const n=Math.floor(wz*2/1.24);const top=3+Math.floor(R()*2.6)-(b>10?1:0);for(let z=0;z<n;z++)for(let y=0;y<top-(R()<.22?1:0);y++){o.position.set(x,4.95+y*1.24+(b>9?.25:0),(z-(n-1)/2)*1.24);o.updateMatrix();inst.setMatrixAt(k,o.matrix);inst.setColorAt(k++,c.set(cols[Math.floor(R()*cols.length)]))}}
 inst.count=k;inst.castShadow=inst.receiveShadow=true;ship.add(inst);
 const win=cv(512,64,(g,w,h)=>{g.fillStyle='#eceeea';g.fillRect(0,0,w,h);for(let x=8;x<w;x+=36){g.fillStyle='#16242e';g.fillRect(x,16,25,30)}}),wm=std({map:win,roughness:.4});
 for(let i=0;i<5;i++)bx(4.6-i*.12,1.35,7.6-i*.15,wm,-20.2,5+i*1.4,0,ship);bx(3.6,1.4,10.4,wm,-19.8,12,0,ship);bx(3.9,.18,10.8,white,-19.8,12.8,0,ship);for(let i=0;i<5;i++)bx(5,.12,8.2-i*.15,white,-20.2,5.7+i*1.4,0,ship);
 bx(2.4,5.6,2.8,std({color:0x17385c}),-24.6,7.6,0,ship);bx(2.45,1,2.85,white,-24.6,9.2,0,ship);cy(.35,.35,1.6,dark,-24.8,11,.6,ship);cy(.35,.35,1.6,dark,-24.8,11,-.6,ship);
 cy(.09,.16,4,white,-19.8,14.8,0,ship);ship.radar=bx(.15,.25,2.4,white,-19.8,15.6,0,ship);cy(.12,.2,5,white,26,7.6,0,ship);bx(2.6,.7,.9,orange,-23,8.2,4.1,ship);bx(2.6,.7,.9,orange,-23,8.2,-4.1,ship);
 // Reling
 const rl=[];for(let i=0;i<108;i++)for(const sd of[1,-1]){const a=ch.pt(i,34,sd),b=ch.pt(i+1,34,sd);for(const h of[.35,.7])rl.push(a[0],a[1]+h,a[2],b[0],b[1]+h,b[2]);if(i%2==0)rl.push(a[0],a[1],a[2],a[0],a[1]+.7,a[2])}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rl,3));ship.add(new THREE.LineSegments(rg,patch(new THREE.LineBasicMaterial({color:0xe8ecec}),{key:'line'})));
 // Bullaugen, Anker
 for(let i=0;i<9;i++)for(const sd of[1,-1]){const z=ch.hb((22+i*.55+29)/59,.86);}
 for(const sd of[1,-1]){const a=ch.pt(101,24,sd);const q=bx(.9,1.1,.25,dark,a[0],a[1],a[2]*1.05,ship);q.rotation.y=-sd*.9}
 // Schraube und Ruder
 const pr=new THREE.Group();cy(.35,.5,1.1,bronze,0,0,0,pr).rotation.z=Math.PI/2;for(let i=0;i<5;i++){const h=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),bronze);b.scale.set(.09,.85,.48);b.position.y=.95;b.rotation.y=.65;b.castShadow=true;h.add(b);h.rotation.x=i*Math.PI*2/5;pr.add(h)}pr.position.set(-26.2,-2.4,0);ship.add(pr);ship.prop=pr;
 bx(1.7,3.6,.28,hullM,-28.2,-2.0,0,ship)}
S.add(ship);
// ---- Rauch
const smokeM=raw(`attribute float k;varying vec2 u;varying float a,q;uniform float uS;uniform vec3 uO;void main(){float l=fract(k+uT*.13);q=k;u=uv;vec3 p=uO+vec3(-l*30.,l*7.+sin(k*90.)*l*3.,cos(k*70.)*l*4.);float s=(1.5+l*11.);a=smoothstep(0.,.03,l)*(1.-l)*uS;vec4 m=viewMatrix*vec4(p,1.);m.xy+=position.xy*s;gl_Position=projectionMatrix*m;}`.replace(/^/,'uniform float uT;'),
`varying vec2 u;varying float a,q;void main(){vec2 p=u-.5;float r=length(p)*2.;float f=fbm(u*4.+q*50.+vec2(uT*.25,0.));float al=smoothstep(1.,.25,r+f*.7-.25)*a;gl_FragColor=vec4(mix(vec3(.09,.09,.10),vec3(.38,.37,.37),f*.9+p.y*.35),al*.85);}`,{t:1,u:{uS:{value:.25},uO:{value:V(-24.8,12,0)}}});
{const n=80,g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));g.setAttribute('k',new THREE.InstancedBufferAttribute(new Float32Array(Array.from({length:n},(_,i)=>1-i/n)),1));g.instanceCount=n;const m=new THREE.Mesh(g,smokeM);m.frustumCulled=false;m.renderOrder=3;S.add(m);S.smoke=m}
// ---- Holzschiff
const wood=new THREE.Group(),CO={uC:{value:0}};{
 const wt=cv(2048,1024,(g,w,h)=>{g.fillStyle='#7d5230';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=20){g.fillStyle=`rgba(${R()<.5?'40,22,10':'190,140,90'},${R()*.28})`;g.fillRect(0,y,w,20);g.fillStyle='rgba(20,10,5,.65)';g.fillRect(0,y,w,2);for(let x=R()*200;x<w;x+=160+R()*160)g.fillRect(x,y,2,20)}grime(g,w,h,300,'25,14,8',.25)});
 const M=std({map:wt,roughness:.8},{key:'wood',u:CO,fs:f=>f.replace('void main() {','uniform float uC;void main() {').replace('#include <map_fragment>',`#include <map_fragment>
 if(vLP.y<.35){vec2 g=vec2(vLP.x/1.15,vLP.y/.52);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);float o=(id.x+14.)/28.*.8+h21(id)*.2;float on=step(o,uC);float fl=smoothstep(.07,0.,uC-o)*on;
 vec3 cu=mix(vec3(.62,.24,.10),vec3(.86,.42,.20),h21(id+3.))*(.8+.4*ns(vLP.xy*3.));vec2 e=min(f,1.-f)*vec2(1.15,.52);float ed=smoothstep(0.,.035,min(e.x,e.y));vec2 nl=abs(fract(vec2(f.x*7.,f.y*3.5))-.5);float nail=step(length(nl),.13)*step(min(e.x,e.y),.12);
 cu*=mix(.35,1.,ed);cu*=1.-.45*nail;cu+=fl*vec3(.9,.6,.3);diffuseColor.rgb=mix(diffuseColor.rgb*.75,cu*vec3(2.1,1.35,1.)*(vLP.y<0.?1.7:1.),on);}
 else if(vLP.y>1.7&&vLP.y<2.5)diffuseColor.rgb=mix(vec3(.62,.42,.14),vec3(.70,.5,.2),ns(vLP.xy*4.));
 else if(vLP.y>.35&&vLP.y<.8)diffuseColor.rgb*=.3;`)});
 const h=hull({xb:13,rake:3,xs:-13,over:2.5,bs:.62,pl:1.5,pu:2.3,ss:.3,sl:.12,su:.72,bv:.6,b0:.12,B:3.7,yb:-3.4,yd:3.4,sheer:1.3,bul:.5});const m=new THREE.Mesh(h.g,[M,std({color:0x9a7148})]);m.castShadow=m.receiveShadow=true;wood.add(m);
 const sp=std({color:0x5a3a20}),sail=std({color:0xefe4cb,roughness:.95});
 const port=std({color:0x20140c});for(let i=0;i<9;i++)for(const sd of[1,-1]){const x=-9.5+i*2.3;const s=(x+15.5)/31.5;bx(.62,.55,.12,port,x,2.1,sd*(h.hb(s,.8)+.02),wood)}
 const sailG=(w,hh)=>{const g=new THREE.PlaneGeometry(w,hh,14,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/w,y=p.getY(i)/hh;p.setZ(i,(1-4*x*x)*(1-3*y*y)*w*.17);p.setX(i,p.getX(i)*(1-.14*(y+.5)))}g.computeVertexNormals();return g};
 const rig=[];for(const[x,H0,w]of[[7.6,15,7.4],[-.6,17.5,8.6],[-8.6,12.5,6]]){cy(.12,.3,H0,sp,x,3+H0/2,0,wood);let y=5.2;for(const f of[.40,.31,.19]){const hh=H0*f*.95,ww=w*(1-(y-5)/H0*.62);const s=new THREE.Mesh(sailG(ww,hh),sail);s.rotation.y=Math.PI/2;s.position.set(x+.25,y+hh/2,0);s.castShadow=s.receiveShadow=true;wood.add(s);const ya=cy(.09,.09,ww*1.02,sp,x+.2,y+hh,0,wood);ya.rotation.x=Math.PI/2;y+=hh+.25}
  for(let i=-2;i<=2;i++)for(const sd of[1,-1])rig.push(x-.6+i*.35,3.6,sd*3.3,x,3+H0*.72,0);rig.push(x,3+H0,0,x+7,3.5+H0*.35,0)}
 const bs=cy(.1,.24,8,sp,18.6,6.2,0,wood);bs.rotation.z=-1.15;rig.push(22,7.8,0,7.6,17,0,20,7,0,7.6,13,0);
 const jt=new THREE.BufferGeometry();jt.setAttribute('position',new THREE.Float32BufferAttribute([21.5,7.6,0,8.4,15.5,0,9.6,6.2,1.0],3));jt.computeVertexNormals();const jb=new THREE.Mesh(jt,sail);jb.castShadow=true;wood.add(jb);
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rig,3));wood.add(new THREE.LineSegments(rg,patch(new THREE.LineBasicMaterial({color:0x2a1c12}),{key:'line'})));
 bx(4.2,1.7,5,std({map:wt}),-13,5,0,wood);bx(.6,3.4,.25,sp,-14.2,-1.4,0,wood)}
S.add(wood);
// ---- Nahaufnahme: Rumpfwand mit Seepocken
const wall=new THREE.Group(),WU={uCu:{value:0}};{
 const g=new THREE.PlaneGeometry(40,24,60,40),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-Math.pow(Math.max(0,-p.getY(i)-1)/11,2)*7);g.computeVertexNormals();
 const wt=steelT.clone();wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.repeat.set(1.25,2.4);wt.needsUpdate=true;
 const m=new THREE.Mesh(g,std({map:wt,roughness:.45,metalness:.25},{key:'wall',u:WU,fs:f=>f.replace('void main() {','uniform float uCu;void main() {').replace('#include <map_fragment>',`#include <map_fragment>
 if(uCu<.5){diffuseColor.rgb*=mix(vec3(.30,.34,.36),vec3(.20,.25,.18),fbm(vLP.xy*.8));vec2 g=vec2(vLP.x/3.2,vLP.y/1.6);vec2 e=fract(g);float k=min(e.x,1.-e.x)*3.2;vec2 q=vec2(k-.14,fract(vLP.y*4.)/4.-.125);float rv=smoothstep(.055,.03,length(q));diffuseColor.rgb*=1.+rv*.5;}
 else{vec2 g=vec2(vLP.x/3.4,vLP.y/1.5);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);vec3 cu=mix(vec3(.60,.22,.09),vec3(.85,.40,.19),h21(id+3.))*(.7+.55*fbm(vLP.xy*2.));cu=mix(cu,vec3(.25,.45,.36),smoothstep(.62,.8,fbm(vLP.xy*1.1+7.))*.45);vec2 e=min(f,1.-f)*vec2(3.4,1.5);float me=min(e.x,e.y);cu*=mix(.25,1.,smoothstep(0.,.05,me));
 vec2 ng=vec2(e.x<.2?.0:fract(vLP.x*3.)-.5,e.x<.2?fract(vLP.y*3.)-.5:0.);float nl=me<.24&&me>.06?smoothstep(.16,.10,length(vec2(ng.x+ng.y,(me-.15)*3.))):0.;cu*=1.+nl*.55;diffuseColor.rgb=cu*vec3(1.75,1.12,.85);}`)}));m.receiveShadow=true;wall.add(m);
 const prof=[[1,0],[.93,.28],[.74,.62],[.52,.86],[.42,.9],[.33,.8],[.30,.5],[0,.42]].map(a=>new THREE.Vector2(...a));const bg=new THREE.LatheGeometry(prof,26),bp=bg.attributes.position,bc=[];for(let i=0;i<bp.count;i++){const x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i),a=Math.atan2(z,x),rr=Math.hypot(x,z);const k=1+(rr>.4?.13:0)*Math.cos(a*8)*(1-y*.5);bp.setX(i,x*k);bp.setZ(i,z*k);bp.setY(i,y+(rr>.35&&rr<.6?.08*Math.cos(a*6):0));const c=rr<.36?.16:.62+.38*Math.min(1,y)*(.8+.2*Math.cos(a*8));bc.push(c,c*.97,c*.88)}bg.rotateX(Math.PI/2);bg.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));bg.computeVertexNormals();
 const N=620,bi=new THREE.InstancedMesh(bg,std({color:0xf4ecd8,vertexColors:true,roughness:.85}),N);bi.castShadow=bi.receiveShadow=true;wall.add(bi);wall.bi=bi;wall.B=[];const cl=Array.from({length:22},()=>[(R()-.5)*15,(R()-.5)*11]);
 for(let i=0;i<N;i++){const q=cl[Math.floor(R()*cl.length)];const a=R()*6.3,d=Math.pow(R(),.7)*2.3;const x=q[0]+Math.cos(a)*d,y=q[1]+Math.sin(a)*d;const z=-Math.pow(Math.max(0,-y-1)/11,2)*7;wall.B.push({x,y,z,s:.10+.27*Math.pow(R(),2.2)*(1.4-d/3),t:R(),r:R()*6})}
 const ag=new THREE.PlaneGeometry(.13,1,1,12);ag.translate(0,-.5,0);const al=new THREE.InstancedMesh(ag,std({color:0x5f9a35,roughness:.7},{key:'alg',vs:s=>'uniform float uT;\n'+s.replace('#include <begin_vertex>',`#include <begin_vertex>
 {float q=-position.y;float ph=instanceMatrix[3][0]*2.+instanceMatrix[3][1]*3.;transformed.x*=1.-q*.8;transformed.x+=sin(uT*2.2-q*4.+ph)*.16*q-q*q*.55;transformed.z+=(.28+.16*sin(uT*1.7-q*3.+ph))*q;}`)}),420);al.castShadow=true;wall.add(al);wall.al=al;wall.A=[];for(let i=0;i<420;i++){const q=cl[Math.floor(R()*cl.length)];wall.A.push({x:q[0]+(R()-.5)*3.4,y:q[1]+(R()-.5)*3,s:.5+R()*1.3,t:R(),r:(R()-.5)*.8})}
}S.add(wall);
const O=new THREE.Object3D();
function grow(g,t,copper){ // g 0..1 Wachstum, copper: Abfallen 0..1
 wall.B.forEach((b,i)=>{let s=b.s*sm(b.t*.7,b.t*.7+.3,g),x=b.x,y=b.y,z=b.z,ry=0;if(copper>0){const k=Math.max(0,copper-b.t*.55)/.45;x-=k*k*2.4;y-=k*k*3.2;z+=k*2.2*(.5+b.t);ry=k*5*(b.t+.3);s*=1-.45*Math.min(1,k)}O.position.set(x,y,z);O.rotation.set(ry,ry*.7,b.r);O.scale.set(s,s,s*.95);O.updateMatrix();wall.bi.setMatrixAt(i,O.matrix)});wall.bi.instanceMatrix.needsUpdate=true;
 wall.A.forEach((b,i)=>{const s=b.s*sm(b.t*.6,b.t*.6+.4,g)*(copper>=0?0:1);O.position.set(b.x,b.y,.02-Math.pow(Math.max(0,-b.y-1)/11,2)*7);O.rotation.set(0,0,b.r);O.scale.set(1,s+.0001,Math.max(s,.001));O.updateMatrix();wall.al.setMatrixAt(i,O.matrix)});wall.al.instanceMatrix.needsUpdate=true}
// ---- Trockendock
const dock=new THREE.Group();{const ct=cv(1024,1024,(g,w,h)=>{g.fillStyle='#9a9a94';g.fillRect(0,0,w,h);grime(g,w,h,300,'40,40,38',.22);grime(g,w,h,120,'225,220,205',.2);g.strokeStyle='rgba(30,30,30,.45)';g.lineWidth=3;for(let i=0;i<=1024;i+=256){g.strokeRect(i,-5,0,1040);g.strokeRect(-5,i,1040,0)}},[10,5]);const cm=std({map:ct,roughness:.95});
 bx(130,1,34,cm,10,-6.5,0,dock);for(const sd of[1,-1])for(let i=0;i<4;i++)bx(130,3.6,5,cm,10,-4.4+i*3.5,sd*(17.5+i*1.7),dock);
 for(let x=-22;x<27;x+=3.2)bx(1.5,1.8,2.6,std({color:0x6d5a43}),x,-5.1,0,dock);
 const ym=std({color:0xe8b21e}),leg=(x,z)=>{for(const a of[-1,1])for(const b of[-.7,.7])cy(.06,.06,9,ym,x+a*2,-1.5,z+b,dock,8);for(let y=-4;y<3;y+=2.1){bx(4.2,.1,1.5,std({color:0x8a6b45}),x,y,z,dock);for(const h of[.5,1])bx(4.2,.05,.05,ym,x,y+h,z+.7,dock)}};leg(11,7.2);
 dock.men=[];for(const[x,y,z]of[[10.2,-3.95,7.1],[12.3,-1.85,7.1],[17,-6,8.5],[24,-6,7.4]]){const g=new THREE.Group();cy(.17,.2,.62,std({color:0x24384f}),0,.32,0,g,10);cy(.24,.2,.6,orange,0,.9,0,g,12);const hd=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),std({color:0xd9a583}));hd.position.y=1.38;g.add(hd);const hl=new THREE.Mesh(new THREE.SphereGeometry(.2,14,8,0,6.3,0,1.6),std({color:0xf4f1e6}));hl.position.y=1.42;g.add(hl);for(const sd of[1,-1]){const a=cy(.07,.07,.62,orange,0,.85,sd*.3,g,8);a.rotation.x=-sd*.25;cy(.09,.1,.4,std({color:0x24384f}),0,.15,sd*.1,g,8)}g.position.set(x,y,z);dock.add(g);dock.men.push(g)}
}S.add(dock);
// ---- Szenen
const L=await(await fetch('lines.json')).json();const T=L.map(l=>l.t0),END=L[8].end;const RED=[.50,.028,.018];
const P=(a,b,u)=>a.map((q,i)=>mix(q,b[i],u));const ez=u=>u*u*(3-2*u);
const look=(p,q,f)=>{cam.position.set(...p);cam.fov=f||50;cam.lookAt(...q);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
const A0=[[41,1.3,20],[17,.4,0]],A1=[[33,1.1,27],[10,.6,0]];const cutD=(x0,x1,hw)=>{const f=V(0,0,0);cam.getWorldDirection(f);f.y=0;f.normalize();let m=1e9;for(let i=0;i<=60;i++){const x=mix(x0,x1,i/60),t=Math.max(0,(x-(x1-14))/14);const z=hw*(1-t*t);for(const q of[z,-z])m=Math.min(m,(x-cam.position.x)*f.x+(q-cam.position.z)*f.z)}return m-.5};
window.scenes=T.map((t,i)=>[t,i<8?T[i+1]:END]);window.scenes[7][1]=END;window.scenes.length=8;
window.draw=(t)=>{let n=window.scenes.findIndex(s=>t<s[1]-1e-6);if(n<0)n=7;const[a,b]=window.scenes[n],q=t-a,u=q/(b-a);U.uT.value=t+4;
 ship.visible=n!=1||1;wood.visible=wall.visible=dock.visible=false;sea.visible=true;U.uWet.value=1;U.uD.value=4;U.uK.value=.022;U.uCau.value=1;U.uShip.value.set(28,-29,4.6,1);HU.uLow.value.setRGB(...RED);HU.uWipe.value=-99;HU.uFoul.value=0;smokeM.uniforms.uS.value=.22;ship.position.y=0;sunAt(35,55,60);sun.shadow.camera.left=-40;sun.shadow.camera.right=40;sun.target.position.set(0,0,0);r.toneMappingExposure=1.05;
 let showRays=true;
 if(n==0)look(P(A0[0],A1[0],u),P(A0[1],A1[1],u),64);
 if(n==1){const e=ez(u);look(P([30,-9.5,15],[20,-3.6,8.6],e),P([6,-1.5,0],[13,-2.6,2],e),56);HU.uLow.value.setRGB(.33,.35,.36);HU.uFoul.value=.35;U.uK.value=.026}
 if(n==2||n==5){ship.visible=false;wall.visible=true;sea.visible=false;wall.position.set(0,-8,0);sunAt(14,14,20);sun.target.position.set(0,-8,0);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;U.uK.value=n==5?.018:.034;U.uCau.value=.8;showRays=false;WU.uCu.value=n==5?1:0;
  if(n==2){grow(Math.min(1,.12+u*1.05),t,-1);look(P([4.2,-9.6,5.6],[-.8,-7.3,6.6],u),P([1.2,-7.4,0],[-1.6,-8,0],u),52)}
  else{grow(1,t,sm(0,1,u)*1.05+.001);look(P([-3.4,-7,6.0],[.6,-8.3,7.4],u),P([-.8,-8.4,0],[-.2,-8,0],u),52)}}
 if(n==3){HU.uLow.value.setRGB(.33,.35,.36);HU.uFoul.value=1;smokeM.uniforms.uS.value=1;const e=u;look(P([-47,2.2,25],[-44,1.8,33],e),P([-19,3.6,0],[-15,4.2,0],e),66)}
 if(n==4){ship.visible=false;smokeM.uniforms.uS.value=0;wood.visible=true;wood.rotation.x=Math.sin(t*1.1)*.03;U.uShip.value.set(15,-14.5,3.6,1);U.uK.value=.009;U.uCau.value=.6;CO.uC.value=sm(.28,.95,u)*1.08;U.uD.value=3;look(P([27,1.4,24],[10,.45,14],ez(u)),P([2,5.6,0],[1.5,-.5,0],ez(u)),62)}
 if(n==6){dock.visible=true;sea.visible=false;U.uWet.value=0;showRays=false;smokeM.uniforms.uS.value=0;HU.uOld.value.setRGB(.33,.35,.36);HU.uWipe.value=mix(33,-20,sm(.12,1,u));sunAt(42,50,46);look(P([37,-4.6,12.5],[33,-3.4,14.6],u),P([17,.6,0],[12,.2,0],u),58);dock.men.forEach((m,i)=>{m.rotation.y=Math.sin(t*2+i)*.4+3})}
 if(n==7){const s1=T[7],c=[[.02,.30,.16],[.03,.16,.48],[.80,.45,.03]],k=q/.62;let col=RED,f=0;if(q<1.95){const i=Math.min(2,Math.floor(q/.65));col=c[i]}HU.uLow.value.setRGB(...col);const e=ez(u);look(P([6,1.2,27],A0[0],e),P([3,.6,0],A0[1],e),64)}
 if(n==0||n==3||n==7)U.uD.value=cutD(-30,31,4.6);if(n==4)U.uD.value=cutD(-15.5,16.5,3.7);
 smokeM.uniforms.uS.value*=ship.visible?1:0;if(ship.visible&&n!=6){ship.position.y=Math.sin(t*1.2)*.12;ship.rotation.z=Math.sin(t*.9)*.006}else{ship.position.y=0;ship.rotation.z=0}
 ship.prop.rotation.x=t*7;ship.radar.rotation.y=t*2;
 const f=V(0,0,0);cam.getWorldDirection(f);const full=f.clone();f.y=0;f.normalize();U.uFwd.value.copy(f);sky.position.copy(cam.position);sea.position.set(cam.position.x,0,cam.position.z);
 const uw=cam.position.y<0;cut.visible=!uw&&U.uWet.value>.5;cut.position.copy(cam.position).addScaledVector(f,U.uD.value);cut.lookAt(cam.position.x,cut.position.y,cam.position.z);cut.scale.set(U.uD.value*3,U.uD.value*4,1);
 dust.visible=U.uWet.value>.5;rays.visible=showRays&&U.uWet.value>.5;const rt=V(-f.z,0,f.x);rays.children.forEach((m,i)=>{const d=9+i*2.3,o=((i*37%13)/13-.5)*d*1.3;m.position.copy(cam.position).addScaledVector(f,d).addScaledVector(rt,o);m.position.y=-8.2;m.scale.set(1.1+(i%4)*.7,17,1);m.lookAt(cam.position.x,m.position.y,cam.position.z);m.rotateZ(.30)});
 r.render(S,cam);return true};
window.shot=(t)=>{window.draw(t);return r.domElement.toDataURL('image/jpeg',.93)};window.END=END;window.ready=true;
