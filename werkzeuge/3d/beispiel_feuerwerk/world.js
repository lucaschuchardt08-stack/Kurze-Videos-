import * as THREE from 'three';
const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=4711;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const NO=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
const U={uT:{value:0},uDusk:{value:0},uGlow:{value:new THREE.Color(0,0,0)},uGP:{value:V(0,50,-40)}};
const SKY=`uniform float uT,uDusk;uniform vec3 uGlow,uGP;
vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 n=mix(vec3(.030,.040,.085),vec3(.004,.006,.020),pow(min(y*1.6,1.),.6));
 vec3 k=mix(vec3(.50,.40,.42),vec3(.085,.20,.50),smoothstep(0.,.42,y));k=mix(k,vec3(.035,.10,.33),smoothstep(.35,1.,y));return mix(n,k,uDusk);}
`;
const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;document.body.append(r.domElement);
const S=new THREE.Scene();S.fog=new THREE.FogExp2(0x05070f,.0045);
const cam=new THREE.PerspectiveCamera(55,W/H,.1,1500);
const hemi=new THREE.HemisphereLight(0x8fa8e0,0x20242e,.35);S.add(hemi);
const moon=new THREE.DirectionalLight(0xbfd0ff,.5);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:300});moon.shadow.bias=-.0008;moon.shadow.normalBias=.08;S.add(moon,moon.target);
const boom=new THREE.PointLight(0xffffff,0,0,1.2);S.add(boom);
const std=o=>new THREE.MeshStandardMaterial({roughness:.8,metalness:0,...o});
const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const grime=(g,w,h,n,col,a)=>{for(let i=0;i<n;i++){const x=R()*w,y=R()*h,q=8+R()*w*.09;const e=g.createRadialGradient(x,y,0,x,y,q);e.addColorStop(0,`rgba(${col},${R()*a})`);e.addColorStop(1,`rgba(${col},0)`);g.fillStyle=e;g.fillRect(x-q,y-q,2*q,2*q)}};
const me=(g,m,x,y,z,p)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;p.add(e);return e};
const bx=(w,h,d,m,x,y,z,p)=>me(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
const cy=(a,b,h,m,x,y,z,p,n=18)=>me(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const sp=(q,m,x,y,z,p,n=24)=>me(new THREE.SphereGeometry(q,n,Math.ceil(n*.7)),m,x,y,z,p);
// ---- Himmel
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,24),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:NO+SKY+`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=skyc(vec3(n.x,abs(n.y),n.z));
 vec2 p=n.xy/(abs(n.z)+.3)*70.;vec2 i=floor(p),f=fract(p)-.5;float h=h21(i);float s=smoothstep(.16,.0,length(f-(vec2(h21(i+3.),h21(i+7.))-.5)*.6))*step(.93,h);c+=vec3(.75,.85,1.)*s*(.25+.75*h21(i+1.))*(.8+.2*sin(uT*3.+h*90.))*(1.-uDusk*.9)*smoothstep(.02,.3,abs(n.y))*.8;
 float cl=fbm(vec2(n.x*3.+uT*.01,abs(n.y)*9.));c+=mix(vec3(.012,.014,.022),vec3(.26,.15,.14),uDusk)*smoothstep(.45,.85,cl)*smoothstep(.7,.05,abs(n.y));
 vec3 g=normalize(uGP-cameraPosition);g.y=abs(g.y);float a=max(dot(vec3(n.x,abs(n.y),n.z),g),0.);c+=uGlow*(pow(a,14.)*.035+pow(a,60.)*.06)*(.6+.8*cl);
 gl_FragColor=vec4(c,1.);}`}));S.add(sky);
// ---- Stadt am Fluss
const town=new THREE.Group();S.add(town);
const snowM=std({color:0xe9eefc,roughness:.95});
{const wins=(base,on)=>{const paint=(g,w,h,em)=>{g.fillStyle=em?'#000':base;g.fillRect(0,0,w,h);if(!em){grime(g,w,h,50,'20,15,15',.25);grime(g,w,h,30,'255,240,220',.12)}
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){const X=26+x*78,Y=20+y*80;const lit=on[(x+y*3)%on.length];if(!em){g.fillStyle='#f0ece2';g.fillRect(X-5,Y-5,44,56);g.fillStyle='#161a26';g.fillRect(X,Y,34,46);g.fillStyle='#e8ecf6';g.fillRect(X-7,Y+51,48,5)}
   if(em&&lit){const e=g.createLinearGradient(0,Y,0,Y+46);e.addColorStop(0,'#ffd28a');e.addColorStop(1,'#d9822f');g.fillStyle=e;g.fillRect(X,Y,34,46)}g.fillStyle=em?'#000':'#f0ece2';g.fillRect(X+15,Y,4,46);g.fillRect(X,Y+18,34,3)}};
  return std({map:cv(256,256,(g,w,h)=>paint(g,w,h,0)),emissiveMap:cv(256,256,(g,w,h)=>paint(g,w,h,1)),emissive:0xffffff,emissiveIntensity:1.5})};
 const wm=[wins('#c98f5c',[1,0,1,1,0,0,1,1,0]),wins('#b7565a',[0,1,1,0,1,0,1,0,1]),wins('#d9cba8',[1,1,0,0,0,1,1,1,0]),wins('#6f8fa8',[0,1,0,1,1,0,0,1,1]),wins('#8aa278',[1,0,0,1,0,1,1,0,1])];
 const wallP=wm.map(m=>std({color:0xffffff,map:m.map}));
 const roof=(w,h,d)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
 const house=(x,z,y,w,h,d,k,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;bx(w,h,d,wm[k],0,h/2,0,g);const rh=w*.62;me(roof(w,rh,d*.98),std({color:[0xb5835a,0xa04b50,0xc4b694,0x647f95,0x7b9169][k]}),0,h,0,g);
  const L=Math.hypot(w/2,rh)*1.13,a=Math.atan2(rh,w/2);for(const q of[1,-1]){const e=bx(L,.35,d+.9,snowM,q*w*.262,h+rh*.49,0,g);e.rotation.z=-q*a}
  bx(.8,1.9,.8,std({color:0x7a4a40}),w*.24,h+rh*.75,-d*.2,g);bx(.95,.25,.95,snowM,w*.24,h+rh*.75+1.05,-d*.2,g);town.add(g)};
 let x=-50;while(x<50){const w=6+R()*2.6;if(Math.abs(x+w/2-8)>6)house(x+w/2,-4-R()*1.5,1.5,w-.3,7+R()*4,9,Math.floor(R()*5));x+=w}
 x=-62;while(x<62){const w=6.5+R()*3;house(x+w/2,-22-R()*3,4.5,w-.6,7+R()*4,9,Math.floor(R()*5),(R()-.5)*.2);x+=w+R()*2}
 x=-75;while(x<75){const w=6.5+R()*3;house(x+w/2,-42-R()*5,9,w-.6,6+R()*3,9,Math.floor(R()*5),(R()-.5)*.4);x+=w+2+R()*6}
 // Turm mit Uhr
 const st=std({color:0xb8b2a6,map:cv(256,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=24){g.fillStyle='rgba(60,55,50,.35)';g.fillRect(0,y,w,2);for(let q=(y/24%2)*20;q<w;q+=40)g.fillRect(q,y,2,24)}grime(g,w,h,60,'60,55,50',.3)})});
 bx(6,22,6,st,8,12,-7,town);bx(6.8,.7,6.8,snowM,8,23.2,-7,town);bx(5,4,5,st,8,25.2,-7,town);me(new THREE.ConeGeometry(4.6,11,4),std({color:0x2f5a55,roughness:.5}),8,32.6,-7,town).rotation.y=Math.PI/4;me(new THREE.ConeGeometry(2.4,5.6,4),snowM,8.1,35.6,-6.8,town).rotation.y=Math.PI/4;
 const ck=cv(256,256,(g)=>{g.fillStyle='#fff0c8';g.beginPath();g.arc(128,128,126,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=10;g.beginPath();g.arc(128,128,118,0,7);g.stroke();for(let i=0;i<12;i++){g.save();g.translate(128,128);g.rotate(i*Math.PI/6);g.fillStyle='#222';g.fillRect(-5,-108,10,22);g.restore()}g.fillRect(122,40,12,92);g.fillRect(119,66,18,66)});
 const cl=new THREE.Mesh(new THREE.CircleGeometry(2,40),new THREE.MeshBasicMaterial({map:ck}));cl.position.set(8,19.5,-3.95);town.add(cl);for(const q of[-1.3,1.3])bx(1.1,2,.2,new THREE.MeshBasicMaterial({color:0xffb45a}),8+q,25.3,-4.45,town);
 // Ufermauer, Laternen, Brücke
 const qm=std({color:0x8c8880,map:cv(512,64,(g,w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let q=(y/16%2)*16;q<w;q+=32){g.fillStyle=`rgba(40,36,30,${R()*.35})`;g.fillRect(q,y,30,14)}},[12,1])});
 bx(260,3,80,qm,0,0,-38.5,town);bx(260,.3,7,snowM,0,1.6,1.3,town).receiveShadow=true;
 const im=std({color:0x15181c,roughness:.5}),lg=new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.35,.6)});for(let q=-60;q<=60;q+=9){cy(.09,.14,3.6,im,q,3.4,3.6,town,8);sp(.36,lg,q,5.4,3.6,town,12);cy(.05,.42,.3,im,q,5.8,3.6,town,8)}
 // Hügel
 const hg=new THREE.PlaneGeometry(700,260,120,40);hg.rotateX(-Math.PI/2);{const p=hg.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),z=p.getZ(i);const q=sm(120,-60,z);p.setY(i,q*(34+16*Math.sin(X*.018+1)+9*Math.sin(X*.05)+4*Math.sin(X*.13+z*.05)))}hg.computeVertexNormals()}me(hg,std({color:0x9aa6c0,roughness:1}),0,2,-180,town);
 // Tannen
 const tg=[];const tm=std({color:0x1d3b2c});const pine=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,9),tm,1400),ps=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,9),snowM,1400);const o=new THREE.Object3D();let k=0;
 for(let i=0;i<460;i++){const X=(R()-.5)*320,z=-60-R()*130,y=2+sm(120,-60,z+180)*(34+16*Math.sin(X*.018+1)+9*Math.sin(X*.05)+4*Math.sin(X*.13+(z+180)*.05));const s=2.4+R()*2.4;for(let j=0;j<3;j++){o.position.set(X,y+s*(.8+j*.8),z);o.scale.set(s*(1-j*.26)*.75,s*1.5,s*(1-j*.26)*.75);o.updateMatrix();pine.setMatrixAt(k,o.matrix);o.position.y+=s*.28;o.scale.multiplyScalar(.72);o.updateMatrix();ps.setMatrixAt(k++,o.matrix)}}pine.count=ps.count=k;town.add(pine,ps);}
// ---- Vorderes Ufer mit Zuschauern
const shore=new THREE.Group();S.add(shore);const folk=[];{
 const g=new THREE.PlaneGeometry(90,60,90,50);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*.5)*.05+Math.sin(p.getX(i)*1.3+p.getZ(i))*.04-sm(-28.6,-30,p.getZ(i))*1.6+.25*Math.max(0,Math.sin(p.getX(i)*.35+p.getZ(i)*.22))*sm(-20,-14,p.getZ(i)));g.computeVertexNormals();me(g,snowM,0,1.2,92.5,shore);
 const wd=std({color:0x5a3c26});for(let q=-40;q<=40;q+=3.2){bx(.16,1.1,.16,wd,q,1.7,63.9,shore);bx(.24,.1,.24,snowM,q,2.29,63.9,shore)}for(const y of[1.7,2.1]){bx(84,.12,.09,wd,0,y,63.9,shore)}bx(84,.05,.12,snowM,0,2.18,63.9,shore);
 for(let i=0;i<70;i++){const t=(i%14)/14,k=Math.floor(i/14);const e=me(new THREE.SphereGeometry(.13,10,6),std({color:0x8494bd,roughness:1}),[-1.55,-.45,.62,2.9,-4][k]+Math.sin(t*3+k)*.5*t+(i%2-.5)*.24,1.2,66.1+t*9,shore);e.scale.set(.85,.10,1.5);e.castShadow=false}
 for(const[x,z]of[[-2.7,67.4],[1.9,67.9],[-.5,69.6]]){cy(.13,.15,.05,std({color:0x222222}),x,1.27,z,shore);cy(.11,.11,.3,new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,1,.4)}),x,1.44,z,shore);cy(.03,.17,.12,std({color:0x222222}),x,1.65,z,shore);const l=new THREE.PointLight(0xffa850,2.2,6,1.6);l.position.set(x,1.7,z);shore.add(l)}
 const man=(x,z,s,coat,hat,arm)=>{const g=new THREE.Group();const c=std({color:coat}),d=std({color:0x22252e}),h=std({color:hat}),sk=std({color:0xe0a988});
  for(const q of[-1,1]){me(new THREE.CapsuleGeometry(.12,.62,6,12),d,q*.15,.45,0,g);bx(.2,.14,.36,d,q*.15,.07,-.04,g)}
  me(new THREE.CapsuleGeometry(.31,.52,8,20),c,0,1.15,0,g).scale.set(1,1,.78);cy(.30,.38,.42,c,0,.86,0,g,20).scale.z=.8;
  const sc=me(new THREE.TorusGeometry(.19,.085,10,24),h,0,1.6,0,g);sc.rotation.x=Math.PI/2;bx(.16,.5,.07,h,.13,1.33,.27,g);
  const hd=new THREE.Group();hd.position.set(0,1.63,0);sp(.215,sk,0,.2,0,hd);const mz=me(new THREE.SphereGeometry(.245,24,14,0,6.3,0,1.75),h,0,.24,.01,hd);const rm=me(new THREE.TorusGeometry(.225,.055,10,28),std({color:0xf2efe6}),0,.22,.01,hd);rm.rotation.x=Math.PI/2;sp(.085,std({color:0xf2efe6}),0,.52,0,hd,14);hd.rotation.x=.42;g.add(hd);
  const ar=[];for(const q of[-1,1]){const a=new THREE.Group();a.position.set(q*.36,1.45,0);me(new THREE.CapsuleGeometry(.095,.55,6,12),c,0,-.32,0,a);sp(.105,h,0,-.7,0,a,14);a.rotation.z=q*.16;g.add(a);ar.push(a)}
  if(arm){ar[1].rotation.set(2.35,0,.25)}g.position.set(x,1.2,z);g.scale.setScalar(s);shore.add(g);folk.push({g,hd,ar,arm,x})};
 man(-1.55,65.6,1.02,0x3a4c7a,0xc8453a,0);man(-.45,65.4,.66,0xd8a02c,0x2f7f86,1);man(.62,65.6,.97,0x8c2f4a,0xe9d7a8,0);man(2.9,65.3,1.0,0x3f5e46,0xd07a30,0);man(-4.0,65.2,1.0,0x5b5566,0x7a99c9,0);}
// ---- Wasser mit echter Spiegelung
const RT=(w,h,s)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s||0});
const rfl=RT(540,960),rcam=cam.clone();
const water=new THREE.Mesh(new THREE.PlaneGeometry(700,90).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{...U,tR:{value:rfl.texture}},vertexShader:`varying vec3 w;varying vec4 c;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;c=gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:NO+SKY+`varying vec3 w;varying vec4 c;uniform sampler2D tR;void main(){vec2 s=c.xy/c.w*.5+.5;vec3 v=w-cameraPosition;float L=length(v);
 vec2 q=w.xz;float a=fbm(q*vec2(.35,.9)+vec2(uT*.25,uT*.5))-.5,b=fbm(q*vec2(1.1,2.6)-vec2(uT*.4,-uT*.6))-.5;vec2 o=vec2(a*.030+b*.018,a*.10+b*.06)*min(1.,26./L+.25);
 vec3 k=texture2D(tR,vec2(s.x+o.x,1.-s.y+o.y)).rgb+.5*texture2D(tR,vec2(s.x-o.x*.6,1.-s.y+o.y*2.1)).rgb;float fr=.12+.88*pow(1.-clamp(-v.y/L,0.,1.),3.);
 vec3 base=mix(vec3(.004,.010,.022),vec3(.03,.07,.15),uDusk);gl_FragColor=vec4(base+k*.62*fr*(.8+.5*b),1.);}`}));water.position.set(0,.05,40);S.add(water);
// ---- Feuerwerk: Leuchtspuren als Bänder
const NS=260,SEG=9;
const burst=()=>{const g=new THREE.InstancedBufferGeometry();const pl=new THREE.PlaneGeometry(1,1,1,SEG);g.setIndex(pl.index);g.setAttribute('position',pl.attributes.position);
 const d=[],k=[];for(let i=0;i<NS;i++){const y=1-2*(i+.5)/NS,a=i*2.39996,q=Math.sqrt(1-y*y);const j=.94+R()*.12;d.push(Math.cos(a)*q*j,y*j,Math.sin(a)*q*j);k.push(R())}
 g.setAttribute('dir',new THREE.InstancedBufferAttribute(new Float32Array(d),3));g.setAttribute('kk',new THREE.InstancedBufferAttribute(new Float32Array(k),1));g.instanceCount=NS;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uA:{value:1},uV:{value:26},uC:{value:new THREE.Color()},uC2:{value:new THREE.Color()},uW:{value:.34},uLife:{value:3},uTr:{value:.55},uI:{value:1}},
 vertexShader:`attribute vec3 dir;attribute float kk;uniform float uA,uV,uW,uLife,uTr;varying float sx,f,x;varying float vk;
 vec3 P(float t){float k=1.25;return dir*uV*(1.-exp(-k*t))+vec3(0.,-1.,0.)*(1.1*t*t);}
 void main(){float s=position.y+.5;sx=s;x=position.x*2.;vk=kk;float t0=max(0.,uA-uTr*(1.-s));vec3 a=P(t0),b=P(t0+.02);vec4 A=modelViewMatrix*vec4(a,1.),B=modelViewMatrix*vec4(b,1.);vec2 d=B.xy/-B.z-A.xy/-A.z;d=length(d)>1e-6?normalize(d):vec2(0.,1.);
 A.xy+=vec2(-d.y,d.x)*position.x*uW*(.35+.65*s);A.xy+=d*uW*.35*step(.99,s);
 float L=uLife*(.82+.3*kk);f=smoothstep(L,L*.62,uA)*(.75+.25*sin(uA*38.+kk*60.));f*=smoothstep(0.,.04,uA);gl_Position=projectionMatrix*A;}`,
 fragmentShader:`uniform vec3 uC,uC2;uniform float uI,uA;varying float sx,f,x,vk;void main(){float s=clamp(sx,0.,1.),e=clamp(1.-x*x,0.,1.);float h=pow(s,2.2);vec3 c=mix(uC2,uC,smoothstep(.1,.8,s));c+=uC*pow(s,16.)*pow(e,3.)*1.6+vec3(.25)*pow(s,26.)*e*e;gl_FragColor=vec4(c*h*e*f*uI,1.);}`});
 const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.visible=false;S.add(q);return q};
const BU=Array.from({length:5},burst);
const COL={blau:[[.10,.42,3.4],[.04,.12,1.5]],rot:[[3.4,.16,.10],[1.6,.10,.03]],gruen:[[.20,2.9,.42],[.10,1.2,.12]],gelb:[[3.2,1.75,.16],[1.7,.70,.05]],weiss:[[2.4,2.6,3.1],[1.1,1.15,1.4]]};
// Rauchwolke je Explosion
const PF=Array.from({length:5},()=>{const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));const n=16,a=[];for(let i=0;i<n;i++)a.push((R()-.5)*2,(R()-.5)*2,(R()-.5)*2,R());g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(a),4));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,uA:{value:0},uC:{value:new THREE.Color()},uR:{value:14}},vertexShader:`attribute vec4 o;uniform float uA,uR;varying vec2 u;varying float k;void main(){u=uv;k=o.w;vec4 m=modelViewMatrix*vec4(o.xyz*uR*(.35+.25*uA)+vec3(uA*1.6,0.,0.),1.);m.xy+=position.xy*uR*(.8+.5*uA);gl_Position=projectionMatrix*m;}`,
 fragmentShader:NO+`varying vec2 u;varying float k;uniform float uA,uT;uniform vec3 uC;void main(){vec2 p=u-.5;float f=fbm(u*3.+k*40.+uT*.08);float a=smoothstep(1.,.2,length(p)*2.+f*.8-.3)*.13*smoothstep(.1,.6,uA)*exp(-uA*.3);gl_FragColor=vec4(uC*.10*exp(-uA*.8)+vec3(.02,.022,.03),a);}`}));m.frustumCulled=false;m.visible=false;S.add(m);return m});
// aufsteigende Rakete
const rk=burst();rk.geometry.instanceCount=1;const rocket=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,30),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{...U},vertexShader:`varying vec2 u;uniform float uT;void main(){u=uv;vec3 p=position;p.x*=.5+.9*(1.-uv.y);p.x+=sin(uv.y*9.+uT*7.)*.12*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:NO+`varying vec2 u;uniform float uT;void main(){float e=max(0.,1.-abs(u.x*2.-1.)),uy=clamp(u.y,0.,1.);float sp=step(.72,ns(vec2(u.x*9.,u.y*70.+uT*55.)));float a=pow(uy,2.4)*e*(.35+1.5*sp)+pow(uy,30.)*e*5.;gl_FragColor=vec4(vec3(2.6,1.35,.42)*a,1.);}`}));S.add(rocket);
S.remove(rk);
// ---- Schnittmodell der Kugel
const shell=new THREE.Group();S.add(shell);const stars=[];{
 const wt=cv(1024,1024,(g,w,h)=>{g.fillStyle='#6d4427';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=['#75492a','#633c22','#7d5030','#6a4226'][i%4];g.fillRect(i*128,0,126,h);g.fillStyle='#24130a';g.fillRect(i*128+125,0,4,h)}for(let i=0;i<700;i++){g.strokeStyle=`rgba(${R()<.6?'30,15,6':'190,130,80'},${R()*.25})`;g.lineWidth=1+R()*2;const x=R()*w,y=R()*h,l=60+R()*300;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+R()*7,y+l*.3,x-R()*7,y+l*.6,x,y+l);g.stroke()}},[3,2]);
 const tb=me(new THREE.BoxGeometry(24,.6,14),std({map:wt,roughness:.55}),0,-3.35,-1,shell);
 const wl=me(new THREE.PlaneGeometry(60,40),std({color:0x3b4f5c,map:cv(1024,1024,(g,w,h)=>{g.fillStyle='#ddd';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let q=(y/64%2)*64;q<w;q+=128){g.fillStyle=`rgba(50,40,40,${.08+R()*.25})`;g.fillRect(q+3,y+3,122,58);g.fillStyle='rgba(20,20,20,.5)';g.fillRect(q,y,128,3);g.fillRect(q,y,3,64)}},[3,2])}),0,6,-9,shell);
 const pp=std({color:0xffffff,side:THREE.DoubleSide,roughness:.9,map:cv(1024,512,(g,w,h)=>{g.fillStyle='#b98a57';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.save();g.translate(R()*w,R()*h);g.rotate(R()*3);g.fillStyle=`rgba(${R()<.5?'90,58,28':'225,185,130'},${.1+R()*.2})`;g.fillRect(-130,-26,260,52);g.restore()}grime(g,w,h,60,'50,30,15',.2)})});
 const ball=new THREE.Group();shell.add(ball);shell.ball=ball;const A0=0,A1=Math.PI*1.5; // ein Viertel offen
 me(new THREE.SphereGeometry(3,72,48,A0,A1),pp,0,0,0,ball);me(new THREE.SphereGeometry(2.78,72,48,A0,A1),pp,0,0,0,ball);
 const rim=new THREE.Shape();rim.absarc(0,0,3,-Math.PI/2,Math.PI/2,false);rim.absarc(0,0,2.78,Math.PI/2,-Math.PI/2,true);const rg=new THREE.ShapeGeometry(rim,40);const edge=std({color:0xd8b07a,side:THREE.DoubleSide});
 // SphereGeometry: x=-cos(phi), z=sin(phi)
 const e1=me(rg,edge,0,0,0,ball);e1.rotation.y=Math.PI;const e2=me(rg,edge,0,0,0,ball);e2.rotation.y=Math.PI/2;
 cy(.42,.5,.7,std({color:0x9c6f42}),0,3.15,0,ball,24);const fu=me(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,3.4,0),V(.1,4,0),V(.6,4.4,.2),V(1.2,4.2,.5)]),30,.07,8),std({color:0xd9d2bd}),0,0,0,ball);
 // Leuchtsterne in Kugelschale, Körner im Kern
 const inOpen=p=>{let ph=Math.atan2(p.z,-p.x);if(ph<0)ph+=Math.PI*2;return ph>A1};
 const cs=[0xd23b30,0x2f9e54,0xe0b02c,0x2f5fd0];const nrm=cv(128,128,(g,w,h)=>{g.fillStyle='#ccc';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${R()*.4})`;g.fillRect(R()*w,R()*h,3,3)}});
 const sm2=cs.map(c=>std({color:c,map:nrm,roughness:.75,emissive:c,emissiveIntensity:0}));shell.sm=sm2;
 for(const[rad,n]of[[2.42,150],[1.78,80]])for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,q=Math.sqrt(1-y*y);const p=V(Math.cos(a)*q*rad,y*rad,Math.sin(a)*q*rad);if(inOpen(p)&&!(p.x>-.35&&p.z>-.35&&p.length()<0))continue;const e=sp(.30,sm2[i%4],p.x,p.y,p.z,ball,16);stars.push({e,p,k:i%4})}
 const gi=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.105),std({color:0x34343a,roughness:.6}),900),o=new THREE.Object3D();for(let i=0;i<900;i++){let p;do{p=V(R()*2-1,R()*2-1,R()*2-1)}while(p.length()>1);p.multiplyScalar(1.42);o.position.copy(p);o.rotation.set(R()*6,R()*6,0);o.scale.setScalar(.7+R()*.7);o.updateMatrix();gi.setMatrixAt(i,o.matrix)}gi.castShadow=gi.receiveShadow=true;ball.add(gi);
 // Farbproben auf dem Tisch
 me(new THREE.TorusGeometry(1.6,.28,14,48),std({color:0x3a2a1e}),0,-2.85,0,shell).rotation.x=Math.PI/2;
 for(let i=0;i<4;i++){for(let j=0;j<4;j++)sp(.30,sm2[i],(-2.75+i*1.6)+[0,.6,.3,.3][j],-2.75+(j==3?.5:0),3.1+[0,0,.52,.2][j],shell,16)}
 shell.position.set(0,300,0);}
const key=new THREE.SpotLight(0xffd6a0,0,0,.8,.6,1);key.position.set(6,309,10);key.target.position.set(0,300,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key,key.target);
const rimL=new THREE.PointLight(0x5a8cff,0,0,1);rimL.position.set(-8,303,-4);S.add(rimL);
// ---- In der Flamme: Kupfer + Chlor
const mol=new THREE.Group();S.add(mol);mol.position.set(0,-300,0);const FU={...U,uHot:{value:0}},pairs=[];{
 const f=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShaderMaterial({uniforms:FU,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NO+`varying vec2 u;uniform float uT,uHot;void main(){vec2 p=(u-.5)*vec2(7.,5.);p.y-=uT*(.9+.9*uHot);vec2 w=vec2(fbm(p+uT*.2),fbm(p+5.-uT*.15));float f=fbm(p*vec2(1.5,.8)+w*2.2);float g=fbm(p*vec2(3.,1.4)+w*3.+9.);float v=smoothstep(.25,.85,f*.8+g*.35);
 vec3 a=mix(vec3(.004,.010,.05),vec3(.012,.06,.30),v);a+=vec3(.05,.20,.75)*pow(v,5.)*.45;vec3 b=mix(vec3(.28,.05,.01),vec3(1.1,.48,.10),v);b+=vec3(1.,.8,.45)*pow(v,4.)*.9;gl_FragColor=vec4(mix(a,b,uHot),1.);}`}));f.position.z=-14;mol.add(f);
 const cu=()=>new THREE.MeshStandardMaterial({color:0xe0763a,metalness:.35,roughness:.3,emissive:0x1a4cff,emissiveIntensity:0}),cm=()=>new THREE.MeshStandardMaterial({color:0x7ddc4a,metalness:.0,roughness:.3,emissive:0x1a4cff,emissiveIntensity:0});
 const halo=()=>{const h=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k;void main(){float d=length(u)*2.;gl_FragColor=vec4(vec3(.05,.24,1.5)*pow(max(0.,1.-d),2.2)*k,1.);}`}));return h};
 const lab=(t)=>cv(256,256,(g)=>{g.clearRect(0,0,256,256);g.font='bold 150px Open Sans, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=16;g.strokeStyle='rgba(0,0,0,.55)';g.strokeText(t,128,136);g.fillStyle='#fff';g.fillText(t,128,136)});const LT=[lab('Cu'),lab('Cl')];
 const mk=(x,y,z,s,big)=>{const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);const a=sp(1.35,cu(),0,0,0,g,48),b=sp(1.12,cm(),0,0,0,g,48),h=halo();h.position.z=-1.6;h.scale.setScalar(11);g.add(h);let la,lb;if(big){[la,lb]=LT.map(t=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false}));q.renderOrder=5;g.add(q);return q})}mol.add(g);pairs.push({g,a,b,h,la,lb,big,ph:R()*6,r:(R()-.5)*2.4,d:big?0:(R()-.3)*.25})};
 mk(0,1.2,0,1,1);for(const q of[[-4.6,7,-6,.75],[4.4,6.2,-5,.7],[-3.6,-4.2,-4,.6],[4.2,-3.4,-6,.75],[.4,9.5,-8,.8],[-6,1.5,-9,.8],[6.2,1.6,-9,.8],[.6,-7,-7,.8]])mk(...q,0);}
const mk1=new THREE.PointLight(0xffffff,0,0,1);mk1.position.set(4,-294,9);const mk2=new THREE.PointLight(0x4f7dff,0,0,1);mk2.position.set(-7,-302,4);S.add(mk1,mk2);
// ---- Nachbearbeitung: Leuchten + Farbkurve
const main=RT(W,H,4),b1=RT(270,480),b2=RT(270,480),c1=RT(135,240),c2=RT(135,240);for(const q of[b1,b2,c1,c2])q.texture.minFilter=q.texture.magFilter=THREE.LinearFilter;
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qs.add(qm);const vs=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const ps=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false});
const dn=ps(`varying vec2 u;uniform sampler2D t;uniform vec2 e;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=min(texture2D(t,u+(vec2(i,j)-1.5)*e).rgb,vec3(6.));c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.45,1.1,l),1.);}`,{t:{value:null},e:{value:new THREE.Vector2(1/W,1/H)}});
const bl=ps(`varying vec2 u;uniform sampler2D t;uniform vec2 e;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-7;i<=7;i++){float w=exp(-float(i*i)/18.);c+=texture2D(t,u+e*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`,{t:{value:null},e:{value:new THREE.Vector2()}});
const fin=ps(NO+`varying vec2 u;uniform sampler2D t,a,b;uniform float uT;void main(){vec3 c=texture2D(t,u).rgb+texture2D(a,u).rgb*.55+texture2D(b,u).rgb*.75;c=1.-exp(-c*1.35);c*=1.-.35*pow(length((u-.5)*vec2(.8,1.)),2.2)*1.6;c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h21(u*913.)-.5)*.006,1.);}`,{t:{value:main.texture},a:{value:b2.texture},b:{value:c2.texture},uT:U.uT});
const pass=(m,t)=>{qm.material=m;r.setRenderTarget(t);r.render(qs,qc)};
// ---- Szenen
const L=await(await fetch('lines.json')).json();const T=L.map(l=>l.t0),END=L[L.length-1].end;window.scenes=L.map((l,i)=>[T[i],i<L.length-1?T[i+1]:END]);
const P=(a,b,u)=>a.map((q,i)=>mix(q,b[i],u)),ez=u=>u*u*(3-2*u);
const look=(p,q,f)=>{cam.position.set(...p);cam.fov=f||55;cam.lookAt(...q);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
let nb=0;const glow=new THREE.Color();
const fire=(age,pos,col,o={})=>{if(nb>4)return;const i=nb++;const b=BU[i],p=PF[i];b.visible=p.visible=age>0;if(age<=0)return;const u=b.material.uniforms;b.position.set(...pos);p.position.set(...pos);u.uA.value=age;u.uV.value=o.v||27;u.uLife.value=o.life||3;u.uW.value=o.w||.5;u.uTr.value=o.tr||.6;u.uI.value=(o.i||1);const c=Array.isArray(col)?col:COL[col];u.uC.value.setRGB(...c[0]);u.uC2.value.setRGB(...c[1]);
 const e=(o.i||1)*(Math.exp(-age*.9)+.9*Math.exp(-age*18))*Math.min(1,age*30);p.material.uniforms.uA.value=age;p.material.uniforms.uC.value.setRGB(...c[0]).multiplyScalar(o.i||1);p.material.uniforms.uR.value=(o.v||27)*.5;
 glow.r+=c[0][0]*e;glow.g+=c[0][1]*e;glow.b+=c[0][2]*e;if(e>(fire.m||0)){fire.m=e;U.uGP.value.set(...pos);boom.position.set(pos[0],pos[1],pos[2]+22)}};
const rise=(p,q,k)=>{rocket.visible=k>0&&k<1;if(!rocket.visible)return;const e=1-Math.pow(1-k,1.8);const y=mix(p[1],q[1],e),x=mix(p[0],q[0],e);const l=16*(1-k*.7);rocket.scale.set(1.3,l,1);rocket.position.set(x,y-l/2,q[2]);glow.r+=.5;glow.g+=.3;glow.b+=.1};
const CA=[[-1.4,3.1,76.5],[-1,28,-20]],BP=[-3,49,-26]; // Anfang der Schleife
window.draw=t=>{let n=window.scenes.findIndex(s=>t<s[1]-1e-6);if(n<0)n=window.scenes.length-1;const[a,b]=window.scenes[n],q=t-a,D=b-a,u=q/D;U.uT.value=t+3;nb=0;fire.m=0;glow.setRGB(0,0,0);BU.forEach(m=>m.visible=false);PF.forEach(m=>m.visible=false);rocket.visible=false;
 const city=n!=1&&n!=3&&n!=4;town.visible=water.visible=sky.visible=city;shore.visible=n==0||n==7||n==6;shell.visible=n==1;mol.visible=n==3||n==4;U.uDusk.value=n==6?1:0;hemi.intensity=.35;hemi.color.set(0x8fa8e0);moon.intensity=.5;key.intensity=rimL.intensity=mk1.intensity=mk2.intensity=0;S.fog.color.setRGB(.018,.024,.05);S.fog.density=.0035;
 moon.position.set(-60,90,60);
 if(n==0){look(P(CA[0],[.4,3.3,73.5],u),P(CA[1],[0,29.5,-20],u),63);fire(q+.42,BP,'blau',{v:30,life:4.2,w:.55,i:1.15});fire(q-1.15,[-17,36,-46],'blau',{v:17,life:3,w:.42,i:.95});fire(q-1.75,[17,40,-50],'blau',{v:18,life:3,w:.42,i:.95})}
 if(n==1){key.intensity=62;rimL.intensity=16;hemi.intensity=.5;hemi.color.set(0xffe2c0);moon.intensity=0;const e=ez(u);look(P([4.6,303.6,17],[1.3,301.5,13],e),P([0,300.0,0],[.2,299.7,0],e),44);shell.ball.rotation.y=mix(1.75,2.45,ez(Math.min(1,u*1.2)));const g=sm(D*.60,D*.74,q);shell.sm.forEach((m,i)=>m.emissiveIntensity=g*(1.2+.5*Math.sin(t*7+i*1.7)))}
 if(n==2){look(P([-15,3.5,60],[-9,3.5,56],u),P([1,31,-20],[1,31,-20],u),64);fire(q-.05,[-15,40,-30],'rot',{v:21,life:3.2,w:.5});fire(q-D*.40,[15,54,-36],'gruen',{v:22,life:3,w:.5});fire(q-D*.68,[0,36,-26],'gelb',{v:21,life:3,w:.5})}
 if(n==3||n==4){moon.intensity=0;hemi.intensity=.55;hemi.color.set(0xffffff);mk1.intensity=30;mk2.intensity=9;S.fog.density=0;const hot=n==4?sm(D*.05,D*.42,q):0;FU.uHot.value=hot;mk1.color.setRGB(1,mix(.95,.7,hot),mix(.9,.4,hot));
  look(n==3?P([0,-298.6,17],[0,-298.8,14.5],ez(u)):P([0,-298.8,14.5],[.6,-298.6,16.5],u),[0,-299.4,0],50);
  const brk=n==4?sm(D*.46,D*.66,q):0;
  pairs.forEach((m,i)=>{const jo=n==3?sm(D*.42+m.d,D*.62+m.d,q):1;const bk=n==4?(m.big?brk:sm(D*(.46+m.d),D*(.66+m.d),q)):0;const sh=hot*(1-bk*.6)*.13;const far=mix(mix(5.6,1.05,jo),5.4,bk)*(m.big?1:.9);const an=(m.big?.12+Math.sin(t*.8)*.12:m.ph+t*m.r*.5)+bk*.25;const cx=m.big?mix(.55,1,1-jo)*0:0;
   const j=k=>Math.sin(t*61+k*9+m.ph)*sh,dx=Math.cos(an)*far,dy=Math.sin(an)*far;m.a.position.set(-dx*(m.big&&jo<1?.42:.5)+j(1),-dy*.5+j(2),0);m.b.position.set(dx*.5+j(3),dy*.5+j(4),0);if(m.big)m.g.position.y=.9;
   const gl=jo*(1-bk)*(n==4?1-hot*.25:1),fl=m.big&&n==3?1.6*Math.exp(-Math.pow((q-D*.62)/.12,2)):0;m.h.material.uniforms.k.value=gl*(1.1+.12*Math.sin(t*9+i))+fl;m.a.material.emissiveIntensity=gl*.22;m.b.material.emissiveIntensity=gl*.22;
   if(m.big){m.la.position.copy(m.a.position).setZ(1.5);m.la.position.x-=.3*jo*(1-bk);m.lb.position.copy(m.b.position).setZ(1.5);m.lb.position.x+=.22*jo*(1-bk)}})}
 if(n==5){look(P([14,3,40],[11,3,37],u),P([3,37,-20],[2,38,-20],u),66);const w=sm(.35,1.35,q);const c=[0,1].map(k=>COL.blau[k].map((x,i)=>mix(x,COL.weiss[k][i],w)));fire(q+.28,[0,49,-28],c,{v:27,life:4,w:.55,i:mix(1.1,1,w)});}
 if(n==6){hemi.intensity=1.5;hemi.color.set(0x9fbaf5);moon.intensity=1.1;moon.color.set(0xffc9a0);S.fog.color.setRGB(.30,.29,.38);S.fog.density=.0028;look(P([3.6,3.1,75.5],[1.8,3.2,73.5],u),P([1,28,-20],[1,29,-20],u),63);fire(q-.0+.35,[-1,48,-30],[[.03,.13,.55],[.01,.04,.22]],{v:26,life:3.6,w:.5});PF.forEach(m=>m.visible=false)}else moon.color.set(0xbfd0ff);
 if(n==7){look(P([.6,2.6,70],CA[0],ez(u)),P([-.2,19,-20],CA[1],ez(u)),mix(58,63,ez(u)));fire(q+.55,[-9,45,-32],'blau',{v:26,life:3.4,w:.5,i:1.1});fire(q-1.5,[13,52,-38],'blau',{v:21,life:3,w:.45});rise([3,6,-30],BP,(q-(D-1.25))/1.25)}
 folk.forEach((f,i)=>{f.g.rotation.z=Math.sin(t*1.3+i*2)*.02;f.hd.rotation.y=Math.sin(t*.7+i*1.9)*.22;if(f.arm){f.g.position.y=1.2+Math.abs(Math.sin(t*5))*.07;f.ar[1].rotation.z=.25+Math.sin(t*4)*.1}});
 U.uGlow.value.copy(glow).multiplyScalar(n==6?.5:1);const mx=Math.max(glow.r,glow.g,glow.b,1e-4);boom.color.setRGB(glow.r/mx,glow.g/mx,glow.b/mx);boom.intensity=city?Math.min(mx,6)*(n==6?14:52):0;
 sky.position.copy(cam.position);
 if(city){const d=V(0,0,0);cam.getWorldDirection(d);rcam.fov=cam.fov;rcam.aspect=cam.aspect;rcam.position.set(cam.position.x,-cam.position.y,cam.position.z);rcam.up.set(0,1,0);rcam.lookAt(rcam.position.x+d.x,rcam.position.y-d.y,rcam.position.z+d.z);rcam.updateProjectionMatrix();rcam.updateMatrixWorld();
  water.visible=false;const s=shore.visible;shore.visible=false;r.clippingPlanes=[new THREE.Plane(V(0,1,0),0)];r.setRenderTarget(rfl);
  // Himmel darf nicht abgeschnitten werden: Shadermaterial ohne clipping bleibt ganz
  r.render(S,rcam);r.clippingPlanes=[];water.visible=true;shore.visible=s}
 r.setRenderTarget(main);r.render(S,cam);
 dn.uniforms.t.value=main.texture;pass(dn,b1);const B=(s,d,x,y)=>{bl.uniforms.t.value=s.texture;bl.uniforms.e.value.set(x,y);pass(bl,d)};B(b1,b2,1/270,0);B(b2,b1,0,1/480);B(b1,c1,2/270,0);B(c1,c2,0,2/480);B(c2,c1,3/270,0);B(c1,c2,0,3/480);B(b1,b2,.4/270,0);pass(fin,null);r.setRenderTarget(null);return true};
window.shot=t=>{window.draw(t);return r.domElement.toDataURL('image/jpeg',.93)};window.END=END;window.ready=true;
