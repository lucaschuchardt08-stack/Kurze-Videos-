import * as THREE from 'three';
export {THREE};
export const W=1080,H=1920,V=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=9127;export const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,ez=u=>u*u*(3-2*u);
export const P=(a,b,u)=>a.map((q,i)=>mix(q,b[i],u));
export const NO=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
export const U={uT:{value:0},uTop:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uSun:{value:V(0,.3,-1)},uCl:{value:.5},uSt:{value:0},uFD:{value:.004}};
export const SKY=`uniform float uT,uCl,uSt,uFD;uniform vec3 uTop,uHor,uSunC,uSun;
vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(min(y*1.5,1.),.62));float s=max(dot(d,normalize(uSun)),0.);return c+uSunC*(pow(s,6.)*.22+pow(s,60.)*.5);}
`;
export const r=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;document.body.append(r.domElement);
export const S=new THREE.Scene();S.fog=new THREE.FogExp2(0xffffff,.004);
export const cam=new THREE.PerspectiveCamera(50,W/H,.1,1600);
export const hemi=new THREE.HemisphereLight(0xffffff,0x606060,1);S.add(hemi);
export const sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun,sun.target);
export const std=o=>new THREE.MeshStandardMaterial({roughness:.75,metalness:0,...o});
export const cv=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
export const grime=(g,w,h,n,col,a)=>{for(let i=0;i<n;i++){const x=R()*w,y=R()*h,q=8+R()*w*.09;const e=g.createRadialGradient(x,y,0,x,y,q);e.addColorStop(0,`rgba(${col},${R()*a})`);e.addColorStop(1,`rgba(${col},0)`);g.fillStyle=e;g.fillRect(x-q,y-q,2*q,2*q)}};
export const me=(g,m,x,y,z,p)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;p.add(e);return e};
export const bx=(w,h,d,m,x,y,z,p)=>me(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
export const cy=(a,b,h,m,x,y,z,p,n=18)=>me(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,p);
export const sp=(q,m,x,y,z,p,n=24)=>me(new THREE.SphereGeometry(q,n,Math.ceil(n*.7)),m,x,y,z,p);
export const sky=new THREE.Mesh(new THREE.SphereGeometry(1100,32,24),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:NO+SKY+`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=skyc(vec3(n.x,abs(n.y),n.z));
 vec2 p=n.xz/(max(n.y,0.)+.2);float f=fbm(p*vec2(1.,1.9)+uT*.012+3.);float cl=smoothstep(.42,.8,f)*smoothstep(.0,.16,n.y)*uCl;c=mix(c,(uHor*1.25+uSunC*.12)*(.75+.5*f),cl*.8);
 vec2 q=n.xy/(abs(n.z)+.3)*70.;vec2 i=floor(q),g=fract(q)-.5;float h=h21(i);c+=vec3(.7,.8,1.)*smoothstep(.15,.0,length(g))*step(.95,h)*uSt*(.4+.6*h21(i+1.))*smoothstep(.02,.3,n.y);
 gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;S.add(sky);
export const water=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400,1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{...U,uDeep:{value:new THREE.Color(.01,.06,.08)},uSc:{value:1}},vertexShader:`varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:NO+SKY+`varying vec3 w;uniform vec3 uDeep;uniform float uSc;
float hg(vec2 p){p*=uSc;return .9*fbm(p*vec2(.10,.17)+uT*vec2(.10,.16))+.42*fbm(p*vec2(.42,.6)-uT*vec2(.32,.2))+.10*fbm(p*2.2+uT*.8);}
void main(){vec3 v=w-cameraPosition;float L=length(v);vec3 d=v/L;float e=.06+L*.004;float h=hg(w.xz);float k=1.5/(1.+L*.006);vec3 n=normalize(vec3(-(hg(w.xz+vec2(e,0))-h)/e*k,1.,-(hg(w.xz+vec2(0,e))-h)/e*k));
 float fr=.03+.97*pow(1.-max(dot(-d,n),0.),5.);vec3 f=reflect(d,n);f.y=abs(f.y);vec3 c=mix(uDeep*(.6+1.1*h),skyc(f),clamp(fr,0.,.9));
 c+=uSunC*pow(max(dot(f,normalize(uSun)),0.),220.)*2.2;c=mix(c,uHor*1.1+.12,smoothstep(.93,1.12,h)*.55/(1.+L*.01));
 gl_FragColor=vec4(mix(c,skyc(normalize(vec3(d.x,.01,d.z))),1.-exp(-L*L*uFD*uFD)),1.);}`}));water.frustumCulled=false;S.add(water);
// Nachbearbeitung
const RT=(w,h,s)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s||0});
const main=RT(W,H,4),b1=RT(270,480),b2=RT(270,480),c1=RT(135,240),c2=RT(135,240);for(const q of[b1,b2,c1,c2])q.texture.minFilter=q.texture.magFilter=THREE.LinearFilter;
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qs.add(qm);const vs=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const ps=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false});
const dn=ps(`varying vec2 u;uniform sampler2D t;uniform vec2 e;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=min(texture2D(t,u+(vec2(i,j)-1.5)*e).rgb,vec3(6.));c/=16.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.0,1.9,l),1.);}`,{t:{value:null},e:{value:new THREE.Vector2(1/W,1/H)}});
const bl=ps(`varying vec2 u;uniform sampler2D t;uniform vec2 e;void main(){vec3 c=vec3(0.);float s=0.;for(int i=-7;i<=7;i++){float w=exp(-float(i*i)/18.);c+=texture2D(t,u+e*float(i)).rgb*w;s+=w;}gl_FragColor=vec4(c/s,1.);}`,{t:{value:null},e:{value:new THREE.Vector2()}});
export const fin=ps(NO+`varying vec2 u;uniform sampler2D t,a,b;uniform float uE;void main(){vec3 c=texture2D(t,u).rgb+texture2D(a,u).rgb*.40+texture2D(b,u).rgb*.45;c=1.-exp(-c*uE);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.14);c*=1.-.30*pow(length((u-.5)*vec2(.8,1.)),2.2)*1.6;c=max(c,0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(h21(u*913.)-.5)*.006,1.);}`,{t:{value:main.texture},a:{value:b2.texture},b:{value:c2.texture},uE:{value:1.35}});
const pass=(m,t)=>{qm.material=m;r.setRenderTarget(t);r.render(qs,qc)};
export const look=(p,q,f)=>{cam.position.set(...p);cam.fov=f||50;cam.lookAt(...q);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
// Lichtstimmung: Himmel oben, Horizont, Sonnenfarbe, Sonnenrichtung, Stärken
export const mood=o=>{U.uTop.value.setRGB(...o.top);U.uHor.value.setRGB(...o.hor);U.uSunC.value.setRGB(...o.sc);U.uSun.value.set(...o.sd);U.uCl.value=o.cl??.6;U.uSt.value=o.st??0;U.uFD.value=S.fog.density=o.fog??.003;S.fog.color.setRGB(...(o.fc||o.hor));
 hemi.color.setRGB(...(o.hc||[1,1,1]));hemi.groundColor.setRGB(...(o.gc||[.4,.4,.4]));hemi.intensity=o.hi??1;sun.color.setRGB(...o.lc);sun.intensity=o.li;const c=o.at||[0,0,0],q=V(...(o.ld||o.sd)).normalize().multiplyScalar(o.far||120);sun.target.position.set(...c);sun.position.set(c[0]+q.x,c[1]+q.y,c[2]+q.z);const b=o.box||40;Object.assign(sun.shadow.camera,{left:-b,right:b,top:b,bottom:-b,near:1,far:(o.far||120)*2.4});sun.shadow.camera.updateProjectionMatrix();fin.uniforms.uE.value=o.ex??1.35};
export const start=async draw=>{const L=await(await fetch('lines.json')).json();const T=L.map(l=>l.t0),END=L[L.length-1].end;window.END=END;window.scenes=L.map((l,i)=>[T[i],i<L.length-1?T[i+1]:END]);
 const blur=()=>{bl.uniforms.t.value=b1.texture;bl.uniforms.e.value.set(1/270,0);const tmp=blur.t||(blur.t=RT(270,480));pass(bl,tmp);bl.uniforms.t.value=tmp.texture;bl.uniforms.e.value.set(0,1/480);pass(bl,b2);bl.uniforms.t.value=b2.texture;bl.uniforms.e.value.set(1.6/135,0);pass(bl,c1);bl.uniforms.t.value=c1.texture;bl.uniforms.e.value.set(0,1.6/240);pass(bl,c2)};
 window.shot=t=>{let n=window.scenes.findIndex(s=>t<s[1]-1e-6);if(n<0)n=window.scenes.length-1;const[a,b]=window.scenes[n];U.uT.value=t+3;draw(n,t-a,(t-a)/(b-a),t,b-a);sky.position.copy(cam.position);
  r.setRenderTarget(main);r.render(S,cam);dn.uniforms.t.value=main.texture;pass(dn,b1);blur();pass(fin,null);return r.domElement.toDataURL('image/jpeg',.95)};
 window.ready=true};
