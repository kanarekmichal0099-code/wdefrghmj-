const $=i=>document.getElementById(i);
let selectedMap='bydgoszcz', currentMapMeta=null;
const QUALITY_PRESETS=[
 {name:'Potato',ratio:.42,desktopDistance:4,mobileDistance:3,particles:.35,debris:.35},
 {name:'Low',ratio:.58,desktopDistance:6,mobileDistance:4,particles:.55,debris:.55},
 {name:'Mid',ratio:.78,desktopDistance:8,mobileDistance:5,particles:.75,debris:.75},
 {name:'High',ratio:1.0,desktopDistance:10,mobileDistance:6,particles:1,debris:1},
 {name:'Ultra',ratio:1.22,desktopDistance:12,mobileDistance:7,particles:1.12,debris:1.1},
 {name:'Super Realistic',ratio:1.45,desktopDistance:14,mobileDistance:8,particles:1.25,debris:1.2},
 {name:'Mega Super Duper Realistic',ratio:1.7,desktopDistance:16,mobileDistance:9,particles:1.4,debris:1.3}
];
let qi=2, impactFrames=0, impactFade=0;
const fail=m=>{$('err').style.display='flex';$('load').style.display='none';if(m)$('errm').textContent=m};
if(!window.THREE){fail('three.js failed to load');throw 0}
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance',stencil:false,depth:true,preserveDrawingBuffer:false})}catch(e){fail(String(e));throw e}
const VS=2,NX=790,NY=40,NZ=650,OX=-790,OZ=-560,CS=16,GY=4,DEPTH=32,LAYERS=NY+DEPTH;
// One voxel is 2 world units. Match Minecraft's player proportions and eye level.
const PLAYER_HEIGHT=1.78*VS,PLAYER_EYE=1.62*VS,PLAYER_RADIUS=.30*VS;
const HT=new Uint8Array(NX*NZ),G=new Uint8Array(NX*LAYERS*NZ),CORR=new Map(),gi=(x,y,z)=>((y+DEPTH)*NZ+z)*NX+x,inb=(x,y,z)=>x>=0&&x<NX&&y>=-DEPTH&&y<NY&&z>=0&&z<NZ;
const get=(x,y,z)=>inb(x,y,z)?G[gi(x,y,z)]:(y< -DEPTH?42:0);
const solW=(x,y,z)=>{const i=get(Math.floor((x-OX)/VS),Math.floor(y/VS),Math.floor((z-OZ)/VS));return i!==0&&i!==6};
const PC=[0,0x5f9e3f,0x7a5a3a,0x858585,0x34373b,0xb9b3a8,0x2f6b8f,0x9fd0e8,0xe8c9a0,0xd9a5a0,0xb9d3c2,0xe9e2b8,0xc9b7d9,0xb8b8b0,0xc9a79b,0xa9b7c4,0xb9a98a,0x9aa1a6,0xe6d9c0,0xd7b8a0,0xc7d0c0,0x8a4b3a,0x6b6f73,0x8a3b2d,0x5a3d25,0x2f7a35,0xd23a2e,0xa0522d,0xe6e6e6,0x555555,0xd8d8d0,0x1c1818,0xffe2a0,0xf2f6fb,0x3f66cc,0x8c4d33,0x1a1a1f,0x9aaa40,0x454953,0x62646a,0xb97948,0x39bfc4,0x27262c].map(h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]);
const RS=[0,1,1.15,1.2,1.1,1.1,99,.55,1,1,1,1,1,1.1,1.1,1.1,1.1,1.1,1,1,1,1.05,1.1,1,.9,.5,.3,1.2,1.1,1.1,1.1,1.1,.6,.9,.8,.8,.8,.9,.9,.8,.9,.65,99];
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
function makeBlockAtlas(){
 const cv=document.createElement('canvas');cv.width=cv.height=512;
 const cx=cv.getContext('2d',{alpha:false});cx.imageSmoothingEnabled=false;
 const tile=64;
 const noise=(x,y,id)=>{let h=(Math.imul(x+17,374761393)+Math.imul(y+31,668265263)+Math.imul(id+5,2147483647))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
 for(let id=0;id<45;id++){
  const ox=(id%8)*tile,oy=Math.floor(id/8)*tile,im=cx.createImageData(tile,tile),base=(PC[id]||[.5,.5,.5]).map(v=>v*255);
  for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
   const n=noise(x,y,id),grain=.76+n*.42;let r=base[0]*grain,g=base[1]*grain,b=base[2]*grain;
   const tint=(rr,gg,bb,k)=>{r=r*(1-k)+rr*k;g=g*(1-k)+gg*k;b=b*(1-k)+bb*k};
   if(id===1){if(y<10+(noise(x,2,id)>.7?2:0))tint(71+noise(x,y,id)*24,132+noise(x,y,id)*35,39+noise(x,y,id)*18,.92);else tint(126+noise(x,y,id)*18,83+noise(x,y,id)*16,48+noise(x,y,id)*12,.88);if(y===10||y===11)tint(56,103,38,.42)}
   else if(id===2){if(n>.91)tint(42,30,23,.28);if(n<.12)tint(216,174,125,.28)}
   else if(id===3||id===38||id===42){if((x%16<2&&y%16<2)||n>.94)tint(22,24,28,.55);else if(n<.15)tint(220,220,220,.17);if(id===42&&n>.55)tint(0,0,0,.38)}
   else if(id===4){if(n>.87)tint(5,6,8,.55);if((x*13+y*5)%29===0)tint(180,180,180,.18)}
   else if(id===5){if(x%16<2||y%16<2)tint(60,61,59,.5);if(n>.94)tint(255,255,255,.18)}
   else if(id===6){const wave=Math.sin(x*.19+y*.12+id)*.5+.5;tint(120,190,222,.15+wave*.2);if((x+y*2)%23<2)tint(225,245,255,.38)}
   else if(id===7){if(x<4||x>59||y<4||y>59)tint(70,133,164,.72);if(Math.abs((x+y)%22)<2)tint(245,255,255,.42)}
   else if(id>=8&&id<=20){if(id%3===0){if(y%16<2||((x+(Math.floor(y/16)%2)*8)%32<2))tint(45,38,34,.38);else if(n>.94)tint(255,255,255,.14)}else if(id%3===1){if(x%21<2||y%21<2)tint(45,48,50,.2);if(n>.96)tint(255,255,255,.25)}else{if(y%12<2)tint(40,40,40,.2);if((x+y)%27<2)tint(255,255,255,.18)}}
   else if(id>=21&&id<=23){if(y%12<2||((x+(Math.floor(y/12)%2)*8)%24<2))tint(35,28,27,.5);if(n>.93)tint(255,225,200,.2)}
   else if(id===24){const rib=x%13<2||x%13===3;tint(55,34,21,rib?.45:.08);if((x%19===8&&y%23>8&&y%23<15))tint(42,25,15,.3)}
   else if(id===25){const leaf=(Math.floor(x/4)*7+Math.floor(y/4)*11+id)%5;tint(28+leaf*5,80+leaf*13,20+leaf*5,.45);if(n>.88)tint(173,212,82,.48);if(n<.09)tint(15,55,18,.55)}
   else if(id===26){tint(190,32,24,.65);if(y>=22&&y<42)tint(238,236,222,.94);if(y===21||y===42)tint(80,25,22,.55)}
   else if(id===27){if(x%12<2||y%12<2)tint(36,34,32,.32);if(n>.9)tint(255,180,60,.22)}
   else if(id===28){if(x%16<3||y%16<3)tint(55,55,55,.28)}
   else if(id===29){if(x%8<2||y%16<2)tint(10,10,10,.36)}
   else if(id===30){if(x%16<2||y%16<2)tint(60,60,60,.28);if(n>.97)tint(255,255,255,.3)}
   else if(id===31){if(n>.78)tint(238,76,10,.7);if((x+y*3)%17<2)tint(0,0,0,.3)}
   else if(id===32){tint(255,209,87,.55);if(x<5||x>58||y<5||y>58)tint(124,79,20,.5)}
   else if(id===33||id===34||id===35||id===36||id===37){if(x%16<2||y%16<2)tint(30,32,36,.28);if(id===35&&y%12<2)tint(20,25,30,.36);if(id===36&&n>.8)tint(90,150,220,.3)}
   else if(id===39){if(n>.84)tint(15,15,18,.8);if(n>.98)tint(210,210,210,.25)}
   else if(id===40){if(n>.84)tint(183,102,52,.85);if(n<.09)tint(84,122,89,.72)}
   else if(id===41){if(n>.72)tint(37,235,239,.9);if(n<.12)tint(22,79,111,.8)}
   else if(id===43){tint(64+noise(x,y,id)*36,130+noise(x,y,id)*48,35+noise(x,y,id)*25,.9);if(n>.93)tint(190,222,106,.65)}
   else if(id===44){const d=Math.hypot(x-31.5,y-31.5),ring=Math.floor(d/5)%2;tint(ring?71:173,ring?43:113,ring?22:63,.6);if(d<4)tint(226,177,105,.42)}
   const o=(y*tile+x)*4;im.data[o]=Math.max(0,Math.min(255,r));im.data[o+1]=Math.max(0,Math.min(255,g));im.data[o+2]=Math.max(0,Math.min(255,b));im.data[o+3]=255;
  }
  cx.putImageData(im,ox,oy);
  if(id===26){cx.fillStyle='#eee';cx.fillRect(ox,oy+22,64,20);cx.fillStyle='#242424';cx.font='bold 20px monospace';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('TNT',ox+32,oy+32)}
  if(id===43){/* grass top tile already has its own 64x64 pixel pattern */}
 }
 const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;if('colorSpace' in t&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;else if('encoding' in t&&THREE.sRGBEncoding)t.encoding=THREE.sRGBEncoding;return t;
}
const BLOCK_ATLAS=makeBlockAtlas();
let s_=7;const rnd=()=>(s_=(s_*16807)%2147483647)/2147483647;
// ---------- world helpers (1 block = 2 m) ----------
const STRUCT_HOLD=new Map();
const sv=(x,y,z,id)=>{if(inb(x,y,z)){const i=gi(x,y,z);G[i]=id;STRUCT_HOLD.delete(i);if(CORR.size)CORR.delete(i);if(id&&y>HT[x+z*NX])HT[x+z*NX]=y}},vx=m=>Math.floor((m-OX)/VS),vz=m=>Math.floor((m-OZ)/VS);
function fill(x0,x1,z0,z1,y0,y1,id){for(let y=y0;y<=y1;y++)for(let z=vz(z0);z<vz(z1);z++)for(let x=vx(x0);x<vx(x1);x++)sv(x,y,z,id)}
// ---------- scene + shaders ----------
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.3,900);cam.rotation.order='YXZ';
const U={uT:{value:0},uDay:{value:1},uQ:{value:2},uSun:{value:new THREE.Vector3(0,1,0)},uFog:{value:new THREE.Color(.7,.8,.9)},uFd:{value:.0035},uE:{value:new THREE.Vector4(0,0,0,0)},uK:{value:800},uAtlas:{value:BLOCK_ATLAS}};
const blockMat=new THREE.ShaderMaterial({vertexColors:true,uniforms:U,
vertexShader:'attribute float aF;varying vec2 vUv;varying vec3 vC,vN,vW;varying float vF,vD;void main(){vUv=uv;vC=color;vN=normal;vF=aF;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 v=viewMatrix*w;vD=length(v.xyz);gl_Position=projectionMatrix*v;}',
fragmentShader:`uniform float uT,uDay,uFd,uQ;uniform vec3 uSun,uFog;uniform vec4 uE;uniform sampler2D uAtlas;varying vec2 vUv;varying vec3 vC,vN,vW;varying float vF,vD;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,1.)),h3(vec3(i+vec2(1,0),1.)),f.x),mix(h3(vec3(i+vec2(0,1),1.)),h3(vec3(i+1.,1.)),f.x),f.y);}
void main(){vec3 n=normalize(vN),c=vC;vec2 uv=(abs(n.y)>.5?vW.xz:(abs(n.x)>.5?vW.zy:vW.xy))/2.;vec3 q=floor((vW-n*.02)/2.);vec2 tx=floor(fract(uv)*8.);float fy=fract(uv.y),t=h3(vec3(tx+q.xz*8.,q.y*11.)),I=vF;vec3 emi=vec3(0.);bool sd=abs(n.y)<.5;
float tid=floor(I+.5);if(abs(n.y)>.5&&tid<1.5)tid=43.;if(abs(n.y)>.5&&tid>23.5&&tid<24.5)tid=44.;
float colx=mod(tid,8.),row=floor(tid/8.);vec2 auv=vec2((colx+.025+vUv.x*.95)/8.,(7.-row+.025+vUv.y*.95)/8.);vec3 texel=texture2D(uAtlas,auv).rgb;c=mix(c,texel,.94);
if(I>30.5&&I<31.5){c*=.48;emi=vec3(1.,.23,.025)*step(.84,h3(vec3(tx+q.xz*8.,q.y)))*(.35+.65*sin(uT*3.+t*30.));}
else if(I>31.5&&I<32.5){c=mix(c,vec3(1.,.83,.42),.28);emi=vec3(1.,.72,.28)*(1.-uDay)*1.25;}
else if(I>35.5&&I<36.5){emi=vec3(.2,.5,1.)*(.6+.4*sin(uT*2.+tx.x+tx.y))*1.1;}
else if(I>40.5&&I<41.5){emi=vec3(.04,.72,.92)*(.48+.52*sin(uT*2.7+t*24.));}
else if(I>42.5&&I<43.5){emi=vec3(.08,.82,.035)*(.36+.64*sin(uT*2.1+t*19.));}
vec3 V=normalize(cameraPosition-vW);float sp=0.;
if(vF>5.5&&vF<6.5){float w=sin(vW.x*.9+uT*1.6)*sin(vW.z*.8+uT*1.3)+sin((vW.x+vW.z)*.4-uT);c=mix(c,vec3(.55,.78,.95),.15+.1*w);c*=.85+.1*w;sp=pow(max(dot(vec3(0,1,0),normalize(V+uSun)),0.),80.)*uDay*1.2;float fr=pow(1.-max(V.y,0.),3.);c=mix(c*.75,uFog*1.05+vec3(.08,.1,.12),fr*.65);c+=vec3(.9,.97,1.)*pow(max(0.,sin(vW.x*2.3+uT*2.)*sin(vW.z*2.1-uT*1.7)),14.)*.35;sp*=2.;}
else if(vF>6.5&&vF<7.5){float fm=min(1.,step(tx.x,.5)+step(6.5,tx.x)+step(tx.y,.5)+step(6.5,tx.y)+step(abs(tx.x-3.5),.5));c=mix(mix(c,vec3(.6,.8,.95),.4)+uFog*.12,vec3(.18,.2,.24),fm*.85);c+=vec3(1.,.8,.45)*step(.55,h3(floor(vW/2.)))*(1.-uDay)*.9;float rf=smoothstep(0.,.12,.5-abs(fract((vW.x+vW.z+vW.y)*.18)-.5));c=mix(c,mix(vec3(.12,.22,.34),vec3(.7,.85,1.),clamp(fy+.2,0.,1.)),.55*(1.-fm*.9));c+=vec3(.9,.95,1.)*rf*.35*(1.-fm);}
else if(vF>25.5&&vF<26.5){c*=.97+.06*t;}
float be=min(min(fract(uv.x),1.-fract(uv.x)),min(fract(uv.y),1.-fract(uv.y)));float fn=h3(vec3(floor(fract(uv)*24.)+q.xz*24.+q.y*5.,q.y*3.+floor(n.x*2.+n.z*3.))),mac=vn(vW.xz*.045)*.6+vn(vW.xz*.2)*.4;bool tp=n.y>.5,isB=(I>7.5&&I<23.5)||(I>26.5&&I<27.5);
c*=.88+.24*fn;
if(I<1.5&&tp){float bl=vn(vW.xz*3.7)*.5+vn(vW.xz*9.)*.5;c=mix(c*.72,c*vec3(1.12,1.18,.8),bl);c*=.85+.3*mac;if(h3(vec3(floor(vW.xz*3.),9.))>.987)c=mix(c,vec3(1.,.85,.25),.9);}
else if(I>3.5&&I<4.5){if(abs(vn(vW.xz*.9)-.5)<.018)c*=.45;c*=.86+.26*mac;}
else if(I>4.5&&I<5.5){vec2 g=fract(uv*2.);c*=.78+.22*smoothstep(0.,.07,min(min(g.x,1.-g.x),min(g.y,1.-g.y)));c*=.88+.24*mac;}
else if(I>2.5&&I<3.5&&tp)c*=.85+.3*vn(vW.xz*2.5);
if(isB&&sd){c*=1.-.35*exp(-max(vW.y-8.,0.)*.12);c*=.88+.24*vn(vec2(vW.x+vW.z,vW.y*.35)*.6);}
c*=.8+.2*smoothstep(0.,.07,be);if(be<.03&&tp)c*=1.12;if(vF<2.5)c*=.9+.2*h3(vec3(floor(vW.xz/8.),3.));
vec3 nn=normalize(n+(vec3(h3(vec3(tx,q.x)),h3(vec3(tx.yx,q.z)),h3(vec3(tx,q.y+3.)))-.5)*.25*step(1.5,vF)*step(vF,31.5));
float dif=max(dot(nn,uSun),0.)*uDay,amb=mix(.1,.55,uDay)*(.65+.35*(.5+.5*n.y));
vec3 L=amb*mix(vec3(.6,.64,.78),vec3(1.,.96,.88),.5+.5*n.y)*1.15+vec3(1.,.93,.78)*dif*1.0+vec3(0.,0.,.04)*(1.-uDay);
float ed=length(uE.xyz-vW);L+=vec3(1.,.5,.18)*2.*uE.w*pow(max(0.,1.-ed/(70.+uE.w*14.)),2.)*(.4+.6*max(dot(n,normalize(uE.xyz-vW)),0.));
float qReal=clamp((uQ-2.)/4.,0.,1.);
 float matId=floor(I+.5);float reflective=(step(2.5,matId)*step(matId,5.5))+(step(5.5,matId)*step(matId,7.5)*.55);
 float spec=pow(max(dot(reflect(-normalize(uSun),nn),V),0.),mix(12.,64.,qReal))*reflective*qReal*.34;
 c*=mix(.9+.1*smoothstep(0.,.07,be),.76+.24*smoothstep(0.,.07,be),qReal);
 vec3 col=c*L+sp+emi+spec*vec3(1.,.93,.8);col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);col=mix(vec3(dot(col,vec3(.299,.587,.114))),col,1.28);col=pow(col,vec3(.93));
gl_FragColor=vec4(mix(col,uFog,1.-exp(-pow(vD*uFd,2.))),1.);}`});
const glassMat=blockMat.clone();
glassMat.transparent=true;glassMat.depthWrite=false;glassMat.side=THREE.DoubleSide;glassMat.blending=THREE.NormalBlending;
glassMat.fragmentShader=blockMat.fragmentShader.replace('gl_FragColor=vec4(mix(col,uFog,1.-exp(-pow(vD*uFd,2.))),1.);}', 'gl_FragColor=vec4(mix(col,uFog,1.-exp(-pow(vD*uFd,2.))),.34);}');
glassMat.needsUpdate=true;
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,16,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uSun:U.uSun,uDay:U.uDay,uT:U.uT},
vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform vec3 uSun;uniform float uDay,uT;varying vec3 vP;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vP);float sd=max(dot(d,uSun),0.),dusk=smoothstep(0.,.5,uDay)*(1.-smoothstep(.5,1.,uDay));
vec3 zen=mix(vec3(.01,.02,.06),vec3(.25,.5,.9),uDay),hor=mix(vec3(.03,.04,.08),vec3(.7,.8,.9),uDay)+vec3(.9,.35,.1)*dusk*pow(sd,3.)*.8;
vec3 c=mix(hor,zen,pow(max(d.y,0.),.5));c+=vec3(1.,.9,.7)*(smoothstep(.9985,.9995,sd)*3.+pow(sd,40.)*.4)*uDay;
vec2 uv=d.xz/(d.y+.15)*1.2+uT*.01;float cl=0.,a=.5;for(int i=0;i<4;i++){cl+=a*nz(uv);uv*=2.;a*=.5;}
cl=smoothstep(.45,.8,cl)*smoothstep(0.,.15,d.y);c=mix(c,vec3(.95)*mix(.12,1.,uDay),cl*.8);
c+=step(.997,h2(floor(d.xz/(d.y+.3)*200.)))*(1.-uDay)*step(0.,d.y)*(1.-cl);gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=-1;scene.add(sky);
const amb=new THREE.AmbientLight(0xffffff,.5),sunL=new THREE.DirectionalLight(0xffffff,1);scene.add(amb,sunL);
// ---------- chunk mesher ----------
const D6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],UV=[[[0,1,0],[0,0,1]],[[0,0,1],[0,1,0]],[[0,0,1],[1,0,0]],[[1,0,0],[0,0,1]],[[1,0,0],[0,1,0]],[[0,1,0],[1,0,0]]],Q=[[0,0],[1,0],[1,1],[0,1]];
const CH=[],CG=[],NCX=Math.ceil(NX/CS),NCZ=Math.ceil(NZ/CS),BU=new Uint8Array(NCX*NCZ);
const op=(x,y,z)=>{const i=get(x,y,z);return i&&i!==6&&i!==7?1:0};
function disposeChunkMesh(m){if(!m)return;scene.remove(m);if(m.geometry)m.geometry.dispose()}
function removeChunkMeshes(cx,cz){if(CH[cx]){disposeChunkMesh(CH[cx][cz]);CH[cx][cz]=null}if(CG[cx]){disposeChunkMesh(CG[cx][cz]);CG[cx][cz]=null}}
function buildVoxelMesh(P,N,Cl,Fl,Tex,I,material,order){if(!I.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));g.setAttribute('aF',new THREE.Float32BufferAttribute(Fl,1));g.setAttribute('uv',new THREE.Float32BufferAttribute(Tex,2));g.setIndex(I);g.computeBoundingSphere();const m=new THREE.Mesh(g,material);m.renderOrder=order||0;scene.add(m);return m}
function meshChunk(cx,cz){
 const P=[],N=[],Cl=[],Fl=[],Tex=[],I=[],GP=[],GN=[],GCl=[],GFl=[],GTex=[],GI=[];let n=0,gn=0;
 const x1=Math.min(NX,cx*CS+CS),z1=Math.min(NZ,cz*CS+CS);BU[cx*NCZ+cz]=1;let mt=0;
 for(let z=cz*CS;z<z1;z++)for(let x=cx*CS;x<x1;x++)mt=Math.max(mt,HT[x+z*NX]);mt=Math.min(NY-1,mt+1);
 for(let y=-DEPTH;y<=mt;y++)for(let z=cz*CS;z<z1;z++)for(let x=cx*CS;x<x1;x++){
  const id=G[gi(x,y,z)];if(!id)continue;const c=PC[id],k=.9+.2*hash(x,y,z),fl=id,glass=id===7;
  const pA=glass?GP:P,nA=glass?GN:N,cA=glass?GCl:Cl,fA=glass?GFl:Fl,tA=glass?GTex:Tex,iA=glass?GI:I;
  for(let f=0;f<6;f++){
   const d=D6[f],nb=get(x+d[0],y+d[1],z+d[2]);
   if(id===6){if(nb!==0)continue}else if(nb!==0&&nb!==6&&!(nb===7&&id!==7))continue;
   const u=UV[f][0],v=UV[f][1],ox=x+(d[0]>0),oy=y+(d[1]>0),oz=z+(d[2]>0);
   for(const q of Q){const a=q[0]?1:-1,b=q[1]?1:-1,bx=x+d[0],by=y+d[1],bz=z+d[2],o1=op(bx+a*u[0],by+a*u[1],bz+a*u[2]),o2=op(bx+b*v[0],by+b*v[1],bz+b*v[2]),o3=op(bx+a*u[0]+b*v[0],by+a*u[1]+b*v[1],bz+a*u[2]+b*v[2]),ao=o1&&o2?0:3-o1-o2-o3,shade=k*[.5,.68,.84,1][ao];
    pA.push((ox+q[0]*u[0]+q[1]*v[0])*VS+OX,(oy+q[0]*u[1]+q[1]*v[1])*VS-(id===6?.3:0),(oz+q[0]*u[2]+q[1]*v[2])*VS+OZ);nA.push(d[0],d[1],d[2]);cA.push(c[0]*shade,c[1]*shade,c[2]*shade);fA.push(fl);tA.push(q[0],q[1]);
   }
   const base=glass?gn:n;iA.push(base,base+1,base+2,base,base+2,base+3);
   if(glass)gn+=4;else n+=4;
  }
 }
 CH[cx]=CH[cx]||[];CG[cx]=CG[cx]||[];removeChunkMeshes(cx,cz);
 CH[cx][cz]=buildVoxelMesh(P,N,Cl,Fl,Tex,I,blockMat,0);
 CG[cx][cz]=buildVoxelMesh(GP,GN,GCl,GFl,GTex,GI,glassMat,2);
}
const DQ=[],dqs=new Set();function dirty(cx,cz,f){if(cx<0||cz<0||cx>=NCX||cz>=NCZ)return;if(!f&&!BU[cx*NCZ+cz])return;const k=cx*100+cz;if(!dqs.has(k)){dqs.add(k);if(f)DQ.push([cx,cz]);else DQ.unshift([cx,cz])}}
// ---------- particles (fire / smoke / sparks) ----------
const NP=matchMedia('(pointer:coarse)').matches?650:1200,pP=new Float32Array(NP*3),pC=new Float32Array(NP*4),pS=new Float32Array(NP),pV=new Float32Array(NP*3),pL=new Float32Array(NP*2),pK=new Float32Array(NP),pS0=new Float32Array(NP);let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pP,3));pg.setAttribute('aC',new THREE.BufferAttribute(pC,4));pg.setAttribute('aS',new THREE.BufferAttribute(pS,1));pg.setAttribute('aK',new THREE.BufferAttribute(pK,1));
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:U,vertexShader:'attribute vec4 aC;attribute float aS,aK;uniform float uK;varying vec4 vC;varying float vK;void main(){vC=aC;vK=aK;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uK/-mv.z;gl_Position=projectionMatrix*mv;}',
fragmentShader:'varying vec4 vC;varying float vK;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=vC.a*(1.-r);if(vK<.5)gl_FragColor=vec4(vC.rgb*a*1.7,a*.3);else if(vK<1.5)gl_FragColor=vec4(vC.rgb*a,a);else gl_FragColor=vec4(vC.rgb*a*2.,0.);}'}));pts.frustumCulled=false;scene.add(pts);
function emit(x,y,z,vx,vy,vz,life,size,k){const i=pi++%NP;pP[i*3]=x;pP[i*3+1]=y;pP[i*3+2]=z;pV[i*3]=vx;pV[i*3+1]=vy;pV[i*3+2]=vz;pL[i*2]=life;pL[i*2+1]=life;pS0[i]=size;pK[i]=k}
function updP(dt){for(let i=0;i<NP;i++){const L=pL[i*2];if(L<=0){pS[i]=0;continue}pL[i*2]=L-dt;const a=1-L/pL[i*2+1],k=pK[i],j=i*3,q=i*4;
if(k===0){const d=Math.max(0,1-1.5*dt);pV[j]*=d;pV[j+1]=pV[j+1]*d+2*dt;pV[j+2]*=d;const r=a<.3?1:1-(a-.3)*1.2;pC[q]=r;pC[q+1]=a<.3?.9-a*1.5:Math.max(.1,.45-(a-.3)*.6);pC[q+2]=a<.3?.5-a:.05;pC[q+3]=.9*(1-a*a);pS[i]=pS0[i]*(1+a*.8)}
else if(k===1){const d=Math.max(0,1-1.1*dt);pV[j]*=d;pV[j+1]=pV[j+1]*d+1.6*dt;pV[j+2]*=d;const g=.18+.2*a;pC[q]=g;pC[q+1]=g;pC[q+2]=g*1.03;pC[q+3]=.6*(1-a)*Math.min(1,a*10+.3);pS[i]=pS0[i]*(1+a*2.4)}
else if(k===2){pV[j+1]-=22*dt;pC[q]=1;pC[q+1]=.75-a*.4;pC[q+2]=.25;pC[q+3]=1-a;pS[i]=pS0[i]}else{pV[j+1]+=.4*dt;pC[q]=.3;pC[q+1]=1;pC[q+2]=.3;pC[q+3]=.9*Math.sin(a*3.1416);pS[i]=pS0[i]}
pP[j]+=pV[j]*dt;pP[j+1]+=pV[j+1]*dt;pP[j+2]+=pV[j+2]*dt}
pg.attributes.position.needsUpdate=pg.attributes.aC.needsUpdate=pg.attributes.aS.needsUpdate=true}
// ---------- debris ----------
const ND=matchMedia('(pointer:coarse)').matches?120:260,dmesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial(),ND),dd=[],dmm=new THREE.Object3D(),tc=new THREE.Color();
dmesh.frustumCulled=false;for(let i=0;i<ND;i++){dmesh.setColorAt(i,tc.setRGB(1,1,1));dd.push({l:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1,rx:0,ry:0});dmm.scale.setScalar(0);dmm.updateMatrix();dmesh.setMatrixAt(i,dmm.matrix)}scene.add(dmesh);let di=0;
// Detached voxels use a pooled instanced mesh so collapses look physical without thousands of draw calls.
const FALL_MAX=matchMedia('(pointer:coarse)').matches?220:420,FALL_HALF=VS*.47,fallGeo=new THREE.BoxGeometry(VS*.96,VS*.96,VS*.96),fallMat=new THREE.MeshLambertMaterial({color:0xffffff}),fallMesh=new THREE.InstancedMesh(fallGeo,fallMat,FALL_MAX),falling=Array.from({length:FALL_MAX},()=>({active:false})),fallFree=[];
fallMesh.frustumCulled=false;fallMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
for(let i=0;i<FALL_MAX;i++){fallFree.push(FALL_MAX-1-i);dmm.scale.setScalar(0);dmm.updateMatrix();fallMesh.setMatrixAt(i,dmm.matrix);fallMesh.setColorAt(i,tc.setRGB(1,1,1))}fallMesh.instanceMatrix.needsUpdate=true;scene.add(fallMesh);
function updD(dt){let changed=false;for(let i=0;i<ND;i++){const b=dd[i];if(b.l<=0)continue;b.l-=dt;b.vy-=26*dt;
const nx=b.x+b.vx*dt;if(!solW(nx,b.y,b.z))b.x=nx;else b.vx*=-.3;const ny=b.y+b.vy*dt;if(!solW(b.x,ny,b.z))b.y=ny;else{b.vy*=-.25;b.vx*=.7;b.vz*=.7}const nz=b.z+b.vz*dt;if(!solW(b.x,b.y,nz))b.z=nz;else b.vz*=-.3;
b.rx+=b.vx*dt*.3;b.ry+=b.vz*dt*.3;dmm.position.set(b.x,b.y,b.z);dmm.rotation.set(b.rx,b.ry,0);dmm.scale.setScalar(b.l>1?b.s:Math.max(0,b.s*b.l));dmm.updateMatrix();dmesh.setMatrixAt(i,dmm.matrix);changed=true}
if(changed)dmesh.instanceMatrix.needsUpdate=true}
// ---------- entities & explosions ----------
const E=[],XP=[],V3=THREE.Vector3,fbG=new THREE.IcosahedronGeometry(1,2);
const tntTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#8e1714';g.fillRect(0,0,64,64);g.fillStyle='#c5281f';g.fillRect(5,0,54,64);for(let x=8;x<64;x+=16){g.fillStyle='#d94335';g.fillRect(x,0,4,64)}g.fillStyle='#eee9da';g.fillRect(0,22,64,20);g.fillStyle='#282323';g.fillRect(0,22,64,3);g.fillRect(0,39,64,3);g.fillStyle='#242424';g.font='bold 20px monospace';g.textAlign='center';g.textBaseline='middle';g.fillText('TNT',32,32);const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t})();
const fbMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uA:{value:0},uT:U.uT},
vertexShader:`uniform float uA,uT;varying vec3 vP,vN,vV;
void main(){vP=position;float w=sin(position.x*7.0+uT*1.8)*sin(position.y*8.0-uT*2.1)*sin(position.z*6.0+uT*1.2);vec3 p=position*(.88+w*.12);vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(p,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform float uA,uT;varying vec3 vP,vN,vV;
void main(){float wave=.5+.5*sin(vP.y*7.0+vP.x*4.0-vP.z*5.0+uT*2.4-uA*9.0);float heat=clamp((1.0-uA)*(.72+.28*wave),0.0,1.0);vec3 c=mix(vec3(1.0,.12,.015),vec3(1.0,.78,.22),smoothstep(.12,.86,wave));c=mix(c,vec3(1.0,.97,.72),smoothstep(.84,1.0,wave)*.6);float edge=pow(1.0-abs(dot(normalize(vN),normalize(vV))),1.4);float a=(1.0-uA)*smoothstep(.025,.3,heat)*(.55+.45*edge);gl_FragColor=vec4(c*(1.35-uA*.45),a);}`});
const ringM=new THREE.MeshBasicMaterial({color:0xffe0b0,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),ringG=new THREE.RingGeometry(.92,1,48).rotateX(-Math.PI/2),shockRingG=new THREE.RingGeometry(.92,1,40);
let shake=0,flashA=0;const pl={x:0,y:GY*VS+.01,z:10,vx:0,vy:0,vz:0,fly:false,hp:100,cy:0,og:false};
const BLAST_JOBS=[];let BLAST_HEAD=0;
function makeBlastJob(x,y,z,r,big){
 const cx=(x-OX)/VS,cy=y/VS,cz=(z-OZ)/VS,Rr=Math.ceil(r*1.4);
 const x0=Math.max(0,Math.floor(cx-Rr)),x1=Math.min(NX-1,Math.ceil(cx+Rr));
 const y0=Math.max(-DEPTH+1,Math.floor(cy-Rr)),y1=Math.min(NY-1,Math.ceil(cy+Rr));
 const z0=Math.max(0,Math.floor(cz-Rr)),z1=Math.min(NZ-1,Math.ceil(cz+Rr));
 const est=4.19*r*r*r*.8,rows=[];
 // Iterate only rows intersecting the blast sphere instead of scanning the entire cube.
 for(let Y=y0;Y<=y1;Y++){const dy=Y+.5-cy,dy2=dy*dy;for(let Z=z0;Z<=z1;Z++){const dz=Z+.5-cz,rem=Rr*Rr-dy2-dz*dz;if(rem<0)continue;const half=Math.sqrt(rem),xa=Math.max(x0,Math.ceil(cx-half-.5)),xb=Math.min(x1,Math.floor(cx+half-.5));if(xa<=xb){const center=Math.max(xa,Math.min(xb,Math.round(cx-.5)));rows.push({Y,Z,x0:xa,x1:xb,center,offset:0,steps:2*Math.max(center-xa,xb-center)+1})}}}
 rows.sort((a,b)=>(a.Y+.5-cy)**2+(a.Z+.5-cz)**2-((b.Y+.5-cy)**2+(b.Z+.5-cz)**2));
 return {x,y,z,r,big,cx,cy,cz,Rr,x0,x1,y0,y1,z0,z1,rows,ri:0,step:Math.max(1,Math.floor(est/(big?300:70))),cnt:0,debrisCount:0,chainCount:0,launchedCount:0,fireSeedCount:0,fireBands:new Set(),sonic:false,columns:new Set(),done:false};
}
function launchBlastBlock(j,X,Y,Z,id,dx,dy,dz,d){
 const cap=Math.max(4,Math.round((j.big?(coarse?24:72):(coarse?8:22))*QUALITY_PRESETS[qi].debris));
 if(!fallFree.length||j.launchedCount>=cap)return false;
 const i=fallFree.pop(),b=falling[i],wx=(X+.5)*VS+OX,wy=(Y+.5)*VS,wz=(Z+.5)*VS+OZ;
 const h=Math.hypot(dx,dz)||1,fade=Math.max(.28,1-d/Math.max(1,j.r*1.2));
 const side=Math.min(38,(8+j.r*.24)*fade),up=Math.min(40,12+j.r*.26+rnd()*8),key=gi(X,Y,Z);
 Object.assign(b,{active:true,id,x:wx,y:wy,z:wz,vx:dx/h*side+(rnd()-.5)*2.2,vy:up,vz:dz/h*side+(rnd()-.5)*2.2,rx:0,rz:0,spin:(rnd()-.5)*3,age:0,settling:null,gravityScope:{cx:j.cx,cz:j.cz,radius:j.r*1.15+1.5}});
 G[key]=0;CORR.delete(key);STRUCT_HOLD.delete(key);j.columns.add(X*NZ+Z);j.launchedCount++;
 const c=PC[id];fallMesh.setColorAt(i,tc.setRGB(c[0],c[1],c[2]));fallMesh.instanceColor.needsUpdate=true;
 return true;
}
function seedSonicFire(j,X,Y,Z,id,d){
 if(!j.sonic||!burnFuel(id)||j.fireSeedCount>=(coarse?26:64))return;
 const band=Math.floor(d/Math.max(2,j.r*.035));if(j.fireBands.has(band))return;
 j.fireBands.add(band);
 FIRE.push({x:(X+.5)*VS+OX,y:(Y+.5)*VS,z:(Z+.5)*VS+OZ,r:VS*3.0,t:2.8+rnd()*2.2,seed:0,intensity:.98});j.fireSeedCount++;
}
function blastVoxel(j,X,Y,Z){
 const id=G[gi(X,Y,Z)];if(!id||id===6||id===42)return;
 const dx=X+.5-j.cx,dy=Y+.5-j.cy,dz=Z+.5-j.cz,d=Math.sqrt(dx*dx+dy*dy+dz*dz);
 seedSonicFire(j,X,Y,Z,id,d);
 if(d>j.r*1.15||d*RS[id]>j.r*(.72+.28*hash(X*7,Y*3,Z*5))){
  if(d<j.r*1.45&&id!==7&&id!==32&&burnFuel(id)){const heat=Math.min(.94,.18+j.r*.045)*(1-d/(j.r*1.6));if(rnd()<heat)igniteCell(X,Y,Z)}
  return;
 }
 if(rnd()<.25&&launchBlastBlock(j,X,Y,Z,id,dx,dy,dz,d))return;
 const key=gi(X,Y,Z);G[key]=0;CORR.delete(key);STRUCT_HOLD.delete(key);j.columns.add(X*NZ+Z);
 const wx=X*VS+OX+1,wy=Y*VS+1,wz=Z*VS+OZ+1;
 if(id===26){if(j.chainCount<(j.big?14:40)){mkE('tnt',wx,wy,wz,new V3(),.2+rnd()*.4,4.2);j.chainCount++}return}
 const sample=j.cnt++%j.step===0,maxDebris=Math.max(8,Math.round((j.big?(coarse?36:110):(coarse?45:180))*QUALITY_PRESETS[qi].debris));
 if(sample&&j.debrisCount<maxDebris){const idx=di++%ND,b=dd[idx],sp=(10+rnd()*16)*Math.max(.2,1.2-d/j.r)*(j.big?1.3:1),l=Math.hypot(dx,dy,dz)||1,c=PC[id];b.l=2.2+rnd()*2.1;b.x=wx;b.y=wy;b.z=wz;b.vx=dx/l*sp+(rnd()-.5)*4;b.vy=dy/l*sp+4+rnd()*8;b.vz=dz/l*sp+(rnd()-.5)*4;b.s=.45+rnd()*.6;dmesh.setColorAt(idx,tc.setRGB(c[0],c[1],c[2]));j.debrisCount++}
}
function finishBlastJob(j){
 if(j.done)return;j.done=true;dmesh.instanceColor.needsUpdate=true;
 if(!j.columns.size)return;
 // Recalculate only columns actually changed by this blast. Updating every column in a huge empty bounding box caused spikes.
 for(const key of j.columns){const X=Math.floor(key/NZ),Z=key%NZ,at=X+Z*NX;let y=HT[at];while(y>0&&!G[gi(X,y,Z)])y--;HT[at]=y;}
 mapUpd(j.x0,j.x1,j.z0,j.z1);wscan(j.x0-1,j.x1+1,j.z0-1,j.z1+1);
 const scope={cx:j.cx,cz:j.cz,radius:j.r*1.15+1.5};j.gravityScope=scope;
 for(const key of j.columns)queueGravity(Math.floor(key/NZ),key%NZ,scope);
 const a0=Math.max(0,Math.floor(j.x0/CS)),a1=Math.min(NCX-1,Math.floor(j.x1/CS)),b0=Math.max(0,Math.floor(j.z0/CS)),b1=Math.min(NCZ-1,Math.floor(j.z1/CS));
 for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++)dirty(a,b);
}
function processBlastJobs(){
 if(BLAST_HEAD>=BLAST_JOBS.length)return;
 const t0=performance.now(),maxCells=coarse?2500:14000,timeBudget=coarse?1.4:3.8;let cells=0;
 while(BLAST_HEAD<BLAST_JOBS.length&&cells<maxCells){
  if((cells&255)===0&&cells>0&&performance.now()-t0>=timeBudget)break;
  const j=BLAST_JOBS[BLAST_HEAD],row=j.rows[j.ri];
  if(!row){finishBlastJob(j);BLAST_HEAD++;continue}
  let X;
  // Visit the middle of each row first, then alternate left/right to approximate an expanding shock front.
  if(row.offset===0)X=row.center;
  else if(row.offset%2)X=row.center-Math.ceil(row.offset/2);
  else X=row.center+row.offset/2;
  row.offset++;
  if(X>=row.x0&&X<=row.x1)blastVoxel(j,X,row.Y,row.Z);
  cells++;
  if(row.offset>=row.steps){j.ri++;if(j.ri>=j.rows.length){finishBlastJob(j);BLAST_HEAD++}}
 }
 if(BLAST_HEAD>8){BLAST_JOBS.splice(0,BLAST_HEAD);BLAST_HEAD=0}
}
function explode(x,y,z,r,big){
 big=r>=12;const terrainR=r>=15?Math.min(70,r*1.75):r;const j=makeBlastJob(x,y,z,terrainR,big);j.sonic=r>=15;const volume=(j.x1-j.x0+1)*(j.y1-j.y0+1)*(j.z1-j.z0+1);
 // Large yields are incremental: no million-cell synchronous loop in a single animation frame.
 if(volume>18000)BLAST_JOBS.push(j);else{for(const row of j.rows)for(let X=row.x0;X<=row.x1;X++)blastVoxel(j,X,row.Y,row.Z);finishBlastJob(j)}
 const RM=r*VS,fxScale=QUALITY_PRESETS[qi].particles;const nf=Math.max(3,Math.round(Math.min(big?(coarse?22:42):80,Math.round(r*(big?1.05:5.5)))*fxScale));const ns=Math.max(4,Math.round(Math.min(big?(coarse?30:56):100,Math.round(r*(big?1.4:7)))*fxScale));const nsp=Math.max(2,Math.round(Math.min(big?(coarse?18:34):65,Math.round(r*(big?0.85:4)))*fxScale));const rv=()=>{const a=Math.random()*6.283,b=Math.random()*2-1,s=Math.sqrt(1-b*b);return[Math.cos(a)*s,b,Math.sin(a)*s]};
for(let i=0;i<nf;i++){const d=rv(),sp=(3+rnd()*9)*r*.35;emit(x+d[0]*RM*.3,y+d[1]*RM*.3,z+d[2]*RM*.3,d[0]*sp,d[1]*sp+2,d[2]*sp,.7+rnd()*.9,r*.9*(.7+rnd()*.7),0)}
for(let i=0;i<ns;i++){const d=rv(),sp=(1+rnd()*5)*r*.3;emit(x+d[0]*RM*.5,y+d[1]*RM*.4,z+d[2]*RM*.5,d[0]*sp,Math.abs(d[1])*sp+2+rnd()*r*.5,d[2]*sp,3+rnd()*4,r*1.1*(.8+rnd()*.6),1)}
for(let i=0;i<nsp;i++){const d=rv(),sp=15+rnd()*22;emit(x,y,z,d[0]*sp,Math.abs(d[1])*sp+5,d[2]*sp,1+rnd(),.3,2)}
if(big)for(let i=0;i<Math.max(4,Math.round((coarse?12:28)*fxScale));i++){const h=rnd()*RM*2.6;emit(x+(rnd()-.5)*RM*.3,y+h,z+(rnd()-.5)*RM*.3,(rnd()-.5)*8,6+rnd()*8,(rnd()-.5)*8,6+rnd()*4,r*(.8+rnd()*.6),1)}
const fb=new THREE.Mesh(fbG,fbMat());fb.position.set(x,y,z);scene.add(fb);
const rings=[];for(let ri=0;ri<(big?1:3);ri++){for(let axis=0;axis<3;axis++){const mat=ringM.clone();mat.color.set(ri===0?0xffe0b0:(ri===1?0xff6b22:0xfff1b8));mat.opacity=ri===0?.5:(ri===1?.34:.22);const q=new THREE.Mesh(shockRingG,mat);q.position.set(x,y,z);if(axis===1)q.rotation.y=Math.PI/2;else if(axis===2)q.rotation.x=Math.PI/2;scene.add(q);rings.push({m:q,delay:ri*.13,spread:3+ri*.62,alpha:mat.opacity,axis})}}
const rg=rings[0].m;let cap=null;if(big){cap=new THREE.Mesh(fbG,fbMat());scene.add(cap)}let sonic=null,sonicMat=null,sonicMax=0;if(r>=15){sonicMat=new THREE.MeshBasicMaterial({color:0xcaf8ff,transparent:true,opacity:.34,wireframe:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});sonic=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),sonicMat);sonic.position.set(x,y,z);sonic.scale.setScalar(.05);scene.add(sonic);sonicMax=terrainR*VS*1.15}XP.push({fb,rg,rings,cap,sonic,sonicMat,sonicMax,x,y,z,t:0,dur:.9+r*.07,R:RM*.95,r,terrainR,shockR:0});
for(const e of E)if(e.k!=='rkt'&&e.p.distanceTo(new V3(x,y,z))<RM*1.3)e.fuse=Math.min(e.fuse,.1+rnd()*.4);
const D=Math.hypot(pl.x-x,pl.y+PLAYER_EYE-y,pl.z-z),fr=RM*3.2;if(D<fr){const f=Math.pow(1-D/fr,2),l=D||1,k=f*(big?70:34);pl.vx+=(pl.x-x)/l*k;pl.vy+=((pl.y+PLAYER_EYE-y)/l+.35)*k;pl.vz+=(pl.z-z)/l*k}
shake=Math.max(shake,Math.min(big?5.0:2.8,RM*(big?2.55:1.75)/(D*.30+5)));flashA=Math.max(flashA,Math.min(1,RM*(big?2.0:.8)/(D+5)));if(big){impactFrames=Math.max(impactFrames,coarse?2:3);impactFade=Math.max(impactFade,.16);$('impact').style.backgroundColor=r>=25?'#fff':'#fff0d8';$('impact').style.opacity='.9'}npcBlast(x,y,z,RM);
 // Every blast leaves a heat plume; larger yields create broader, longer-lived fire fronts.
 const intensity=Math.min(1,.22+r*.055),fireRadius=Math.max(2.2,RM*(big?.78:.52));FIRE.push({x,y,z,r:fireRadius,t:Math.min(36,2.8+r*.72),seed:0,intensity});
 const seeds=Math.min(big?(coarse?45:90):150,Math.max(10,Math.round(r*r*(big?.035:.12))));
 // Ignite only blocks physically close to the fireball. A blast high above a roof must not light the ground merely because its X/Z matches.
 for(let q=0;q<seeds;q++){const yy=rnd()*2-1,phi=rnd()*6.283,rad=Math.cbrt(rnd())*fireRadius,side=Math.sqrt(1-yy*yy),sx=x+Math.cos(phi)*side*rad,sy=y+yy*rad,sz=z+Math.sin(phi)*side*rad,X=vx(sx),Y=Math.floor(sy/VS),Z=vz(sz);if(!inb(X,Y,Z))continue;const id=get(X,Y,Z),bx=(X+.5)*VS+OX,by=(Y+.5)*VS,bz=(Z+.5)*VS+OZ;if(burnFuel(id)&&Math.hypot(bx-x,by-y,bz-z)<=fireRadius+VS*.25&&rnd()<intensity)igniteCell(X,Y,Z)}
 if(r>=10){addRad(x,z,r>=25?150:60,r>=25?1:.5,r>=25?130:70);dust=Math.max(dust,r>=25?1:.35);slow=Math.min(slow,r>=25?.15:.3)}boom(r/5,D);ringEars(r,D)}
function mkE(k,x,y,z,v,fuse,r){let m;if(k==='rkt'){m=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,1.3,8),new THREE.MeshLambertMaterial({color:0x777b80})),t=new THREE.Mesh(new THREE.ConeGeometry(.12,.4,8),new THREE.MeshLambertMaterial({color:0xcc2222}));t.position.y=.85;m.add(b,t);m.quaternion.setFromUnitVectors(new V3(0,1,0),v.clone().normalize())}
else if(k==='orb'){m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,300,12,1,true),new THREE.MeshBasicMaterial({color:0x7fd0ff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}))}else{const s={tnt:2,dyn:1,gren:.5,nuke:1.5,c4:.9,clu:1,nap:.8,mega:2.4,thm:.7,bus:1.2,vac:1.3,neu:1}[k];m=new THREE.Mesh(new THREE.BoxGeometry(s,k==='c4'?.3:s,k==='c4'?.6:s),new THREE.MeshLambertMaterial({map:k==='tnt'||k==='dyn'?tntTex:null,color:{gren:0x3f7a3a,nuke:0x2a2a2e,c4:0xb8b8b0,clu:0xa07a20,nap:0xc86a1a,mega:0x1a1a1e,thm:0xe86a10,bus:0x55595e,vac:0x7a8a99,neu:0x40e060}[k]||0xffffff}))}
m.position.set(x,y,z);scene.add(m);const e={k,p:new V3(x,y,z),v,fuse,r,m,st:k==='tnt'||k==='c4'||k==='orb'};E.push(e);return e}
function detE(e){const i=E.indexOf(e);if(i>=0)E.splice(i,1);scene.remove(e.m);explode(e.p.x,e.p.y,e.p.z,e.r);if(e.k==='clu')for(let i=0;i<9;i++)mkE('gren',e.p.x,e.p.y+1,e.p.z,new V3((rnd()-.5)*22,8+rnd()*10,(rnd()-.5)*22),.5+rnd(),2.6);else if(e.k==='nap')FIRE.push({x:e.p.x,y:e.p.y,z:e.p.z,r:11,t:9});else if(e.k==='thm')FIRE.push({x:e.p.x,y:e.p.y,z:e.p.z,r:14,t:16});else if(e.k==='vac')FIRE.push({x:e.p.x,y:e.p.y,z:e.p.z,r:18,t:10});else if(e.k==='bus'){explode(e.p.x,e.p.y-7,e.p.z,6);explode(e.p.x,e.p.y-14,e.p.z,6)}else if(e.k==='neu'){addRad(e.p.x,e.p.z,170,1,130);npcBlast(e.p.x,e.p.y,e.p.z,160)}}
function updE(dt){for(let i=E.length-1;i>=0;i--){const e=E[i];if(!e)continue;
if(e.k==='rkt'){const sp=70*dt,n=Math.ceil(sp/.8);let hit=false;for(let j=0;j<n&&!hit;j++){e.p.addScaledVector(e.v,sp/n/70);if(solW(e.p.x,e.p.y,e.p.z))hit=true}
e.m.position.copy(e.p);emit(e.p.x,e.p.y,e.p.z,(rnd()-.5)*2,(rnd()-.5)*2,(rnd()-.5)*2,.3,.9,0);emit(e.p.x,e.p.y,e.p.z,(rnd()-.5),(rnd()-.5)+1,(rnd()-.5),1.8,.9,1);e.fuse-=dt;if(hit||e.fuse<=0)detE(e);continue}
if(!e.st){const p=e.p,v=e.v;v.y-=26*dt;const nx=p.x+v.x*dt;if(!solW(nx,p.y,p.z))p.x=nx;else v.x*=-.35;const ny=p.y+v.y*dt;if(!solW(p.x,ny,p.z))p.y=ny;else{if(v.y<0){v.x*=.8;v.z*=.8}v.y*=-.3;if(Math.abs(v.y)<1)v.y=0}const nz=p.z+v.z*dt;if(!solW(p.x,p.y,nz))p.z=nz;else v.z*=-.35;e.m.position.copy(p)}
if(e.fuse<90){e.fuse-=dt;const on=Math.floor(e.fuse*(e.k==='mega'?14:6))%2===0;if(e.m.material&&e.m.material.emissive)e.m.material.emissive.setScalar(on?.9:0);if(e.k==='orb'){e.m.scale.x=e.m.scale.z=1+(1.6-e.fuse)*5;e.m.material.opacity=.4+.5*on}if(e.k==='tnt')e.m.scale.setScalar(1+.06*Math.sin(e.fuse*30)+(e.fuse<.5?.12:0));emit(e.p.x,e.p.y+(e.k==='tnt'?1.1:.5),e.p.z,(rnd()-.5)*.8,2+rnd()*2,(rnd()-.5)*.8,.4,.35,2);if(e.fuse<=0)detE(e)}}}
function updX(dt){let le=0;for(let i=XP.length-1;i>=0;i--){const x=XP[i];x.t+=dt;const waveMax=Math.min(22,Math.max(3,x.r*2.25)),waveNow=waveMax*Math.min(1,x.t/Math.min(.72,x.dur*.42));if(waveNow>x.shockR+(coarse?1.0:.78)){shatterGlassWave(x,x.shockR,waveNow);x.shockR=waveNow}const a=x.t/x.dur;if(a>=1){scene.remove(x.fb);x.fb.material.dispose();for(const q of (x.rings||[{m:x.rg}])){scene.remove(q.m);q.m.material.dispose()}if(x.cap){scene.remove(x.cap);x.cap.material.dispose()}if(x.sonic){scene.remove(x.sonic);x.sonic.geometry.dispose();x.sonic.material.dispose()}XP.splice(i,1);continue}
const s=x.R*(.3+.9*(1-Math.pow(1-a,2)));x.fb.scale.setScalar(s);x.fb.material.uniforms.uA.value=a;for(const q of (x.rings||[{m:x.rg,delay:0,spread:3,alpha:.5}])){const u=Math.max(0,Math.min(1,(a-q.delay)/(1-q.delay)));q.m.scale.setScalar(1+x.R*q.spread*u);q.m.material.opacity=q.alpha*(1-u)}
if(x.cap){x.cap.position.set(x.x,x.y+x.R*(.5+1.7*a),x.z);x.cap.scale.setScalar(x.R*.7*(.5+a*.8));x.cap.material.uniforms.uA.value=Math.min(1,a*1.1)}if(x.sonic){const u=a*a*(3-2*a);x.sonic.scale.setScalar(Math.max(.05,x.sonicMax*u));x.sonic.material.opacity=.34*(1-a)}
const w=Math.pow(1-a,1.5)*(3+x.r*.5);if(w>le){le=w;U.uE.value.set(x.x,x.y+2,x.z,w)}}if(!XP.length)U.uE.value.w=0}
// ---------- audio ----------
let AC,nbuf,tinnitusOsc=null,tinnitusGain=null,tinnitusUntil=0;function aud(){if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return}try{AC=new(window.AudioContext||window.webkitAudioContext)();nbuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;tinnitusOsc=AC.createOscillator();tinnitusOsc.type='sine';tinnitusOsc.frequency.value=4800;tinnitusGain=AC.createGain();tinnitusGain.gain.value=.0001;tinnitusOsc.connect(tinnitusGain);tinnitusGain.connect(AC.destination);tinnitusOsc.start()}catch(e){AC=null;tinnitusOsc=tinnitusGain=null}}
function ringEars(r,D){if(!AC||!tinnitusOsc||!tinnitusGain||r<9||D>r*VS*4)return;try{const t=AC.currentTime,proximity=Math.max(0,1-D/(r*VS*4)),power=Math.min(1,(r-8)/22)*proximity,peak=.012+power*.055,dur=2.2+power*4.5;tinnitusGain.gain.cancelScheduledValues(t);tinnitusGain.gain.setValueAtTime(Math.max(.0001,Math.min(peak,tinnitusGain.gain.value||.0001)),t);tinnitusGain.gain.linearRampToValueAtTime(peak,t+.08);tinnitusGain.gain.setValueAtTime(peak,t+.16);tinnitusGain.gain.exponentialRampToValueAtTime(.0001,t+dur);tinnitusOsc.frequency.cancelScheduledValues(t);tinnitusOsc.frequency.setValueAtTime(5100-power*650,t);tinnitusOsc.frequency.exponentialRampToValueAtTime(4300-power*250,t+dur);tinnitusUntil=t+dur}catch(e){}}
function boom(sz,D){if(!AC)return;try{const t=AC.currentTime+Math.min(2.5,D/343),v=Math.min(1,.45+sz*.6)/(1+D/60),s=AC.createBufferSource();s.buffer=nbuf;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(2500,t);f.frequency.exponentialRampToValueAtTime(70,t+.5+sz);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.8+sz);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t);
const o=AC.createOscillator(),g2=AC.createGain();o.frequency.setValueAtTime(75,t);o.frequency.exponentialRampToValueAtTime(25,t+.6);g2.gain.setValueAtTime(v,t);g2.gain.exponentialRampToValueAtTime(.001,t+.7+sz);o.connect(g2);g2.connect(AC.destination);o.start(t);o.stop(t+1.6+sz)}catch(e){}}
// ---------- player, ray, items ----------
let yaw=Math.PI,pitch=-.12,sel=2,cd=0,fireH=0,fireQ=0,sens=1;
const dirS=()=>new V3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)),dirv=()=>{const d=dirS();if(!tp||camDist<1.2)return d;const r=ray(camPos,d,120),T=r?r.t:120,e=eye(),v=new V3(camPos.x+d.x*T-e.x,camPos.y+d.y*T-e.y,camPos.z+d.z*T-e.z);return v.length()<.5?d:v.normalize()},eye=()=>new V3(pl.x,pl.y+PLAYER_EYE,pl.z);
function ray(o,d,max){let x=Math.floor((o.x-OX)/VS),y=Math.floor(o.y/VS),z=Math.floor((o.z-OZ)/VS),px=x,py=y,pz=z;const sx=d.x>=0?1:-1,sy=d.y>=0?1:-1,sz=d.z>=0?1:-1,
tx=d.x?((x+(sx>0))*VS+OX-o.x)/d.x:1e9,ty=d.y?((y+(sy>0))*VS-o.y)/d.y:1e9,tz=d.z?((z+(sz>0))*VS+OZ-o.z)/d.z:1e9;let a=tx,b=ty,c=tz,t=0;const dx=d.x?VS/Math.abs(d.x):1e9,dy=d.y?VS/Math.abs(d.y):1e9,dz=d.z?VS/Math.abs(d.z):1e9;
for(let i=0;i<200;i++){px=x;py=y;pz=z;if(a<b&&a<c){t=a;x+=sx;a+=dx}else if(b<c){t=b;y+=sy;b+=dy}else{t=c;z+=sz;c+=dz}if(t>max)return null;const id=get(x,y,z);if(id&&id!==6)return{h:[x,y,z],p:[px,py,pz],t,id}}return null}
function col(x,y,z){
 const x0=Math.floor((x-PLAYER_RADIUS-OX+1e-4)/VS),x1=Math.floor((x+PLAYER_RADIUS-OX-1e-4)/VS),z0=Math.floor((z-PLAYER_RADIUS-OZ+1e-4)/VS),z1=Math.floor((z+PLAYER_RADIUS-OZ-1e-4)/VS),y0=Math.floor((y+1e-4)/VS),y1=Math.floor((y+PLAYER_HEIGHT-1e-4)/VS);
 for(let Y=y0;Y<=y1;Y++)for(let Z=z0;Z<=z1;Z++)for(let X=x0;X<=x1;X++){const id=get(X,Y,Z);if(id&&id!==6)return true}return false
}
function grounded(x,y,z){const X0=Math.floor((x-PLAYER_RADIUS-OX+1e-4)/VS),X1=Math.floor((x+PLAYER_RADIUS-OX-1e-4)/VS),Z0=Math.floor((z-PLAYER_RADIUS-OZ+1e-4)/VS),Z1=Math.floor((z+PLAYER_RADIUS-OZ-1e-4)/VS),Y=Math.floor((y-.075)/VS);for(let Z=Z0;Z<=Z1;Z++)for(let X=X0;X<=X1;X++){const id=get(X,Y,Z);if(id&&id!==6)return true}return false}
const IT=[['Pickaxe',0,.14],['Block',1,.14],['TNT block (aim at a TNT block to light it)',2,.3],['Dynamite',3,.45],['Grenade',4,.45],['RPG',5,.7],['C4 (use the explosion button to detonate)',6,.4],['Cluster bomb',7,.6],['Napalm',8,.6],['Orbital strike',9,1.2],['Mini-nuke',10,1.5]];
IT.push(['MEGA NUKE · radiation zone',11,3],['Thermite · burning pool',12,.6],['Bunker buster · digs down',13,1],['Thermobaric · fireball',14,1.2],['Neutron bomb · radiation, no blast',15,2],['Carpet bombing · aim at target',16,3],['Meteor shower · aim at target',17,3]);
function makeItemIcon(kind){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},line=(x1,y1,x2,y2,col,w=3)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()},poly=(pts,fill,stroke='#171b22')=>{g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let j=1;j<pts.length;j++)g.lineTo(pts[j][0],pts[j][1]);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=2;g.stroke()};
 rect(5,55,54,4,'rgba(0,0,0,.28)');
 if(kind===0){g.save();g.translate(32,34);g.rotate(-.62);rect(-4,-1,8,31,'#5a321b');rect(-2,0,3,27,'#ad733b');rect(-17,-15,34,8,'#737f8a');rect(-17,-15,34,5,'#cdd7dc');rect(-17,-15,8,15,'#899aa5');rect(9,-15,8,15,'#899aa5');g.restore()}
 else if(kind===1){poly([[9,23],[32,10],[55,23],[32,36]],'#64b84a');poly([[9,23],[32,36],[32,57],[9,44]],'#795033');poly([[32,36],[55,23],[55,44],[32,57]],'#4d3428');for(let x=14;x<28;x+=7)rect(x,28,3,3,'#3d8d35');rect(17,40,5,5,'#a9794f');rect(39,40,5,5,'#68432f')}
 else if(kind===2){poly([[12,17],[50,17],[56,23],[56,49],[50,55],[12,55],[7,49],[7,23]],'#ba2a22');rect(8,28,48,15,'#e9e5d8');rect(8,28,48,3,'#f7f4e9');g.fillStyle='#212124';g.font='bold 13px monospace';g.textAlign='center';g.fillText('TNT',32,40);rect(14,10,8,8,'#30343a');rect(24,7,8,11,'#59616a');line(30,8,41,3,'#f3c650',3)}
 else if(kind===3){rect(14,21,35,31,'#3c2523');rect(10,24,36,27,'#b92d27');rect(14,28,30,5,'#e35b45');rect(14,40,30,5,'#e35b45');line(18,21,17,16,'#353333',3);line(17,16,24,10,'#ffb63e',3);rect(22,7,5,5,'#fff18a')}
 else if(kind===4){g.fillStyle='#202d1b';g.beginPath();g.ellipse(31,34,15,19,-.3,0,Math.PI*2);g.fill();g.strokeStyle='#090e0a';g.lineWidth=3;g.stroke();rect(24,15,15,6,'#63714d');rect(34,12,10,4,'#bfc4ac');line(38,13,46,7,'#bfc4ac',3);rect(25,27,12,11,'#485f31');rect(29,30,4,6,'#71884b')}
 else if(kind===5){poly([[8,27],[39,27],[49,32],[49,39],[39,44],[8,44]],'#9ca9b4');poly([[39,27],[53,20],[55,51],[39,44]],'#b92e28');poly([[17,27],[22,17],[31,17],[36,27]],'#d23b32');poly([[17,44],[22,54],[31,54],[36,44]],'#d23b32');rect(13,31,24,3,'#e0e5e8');rect(13,38,24,3,'#667681');line(6,33,2,30,'#ffc24b',3);line(6,38,2,41,'#ff7c24',3)}
 else if(kind===6){rect(10,20,44,29,'#424a51');rect(14,24,36,21,'#939da4');rect(17,27,30,15,'#272e35');rect(19,29,8,4,'#e44b43');rect(31,29,12,4,'#d7d8d5');rect(19,36,24,3,'#252a30');line(15,20,8,13,'#bf342d',3);line(50,22,56,14,'#e5bd46',3);rect(43,35,4,4,'#78ee8e')}
 else if(kind===7){ g.fillStyle='#d79b27';g.beginPath();g.arc(32,34,17,0,Math.PI*2);g.fill();g.strokeStyle='#5f3a18';g.lineWidth=3;g.stroke();for(const [x,y] of [[22,25],[40,26],[23,40],[40,41]]){rect(x,y,7,7,'#efc45b');rect(x+2,y+2,3,3,'#ad5521')}line(30,17,37,9,'#4f4c42',3);rect(37,7,9,4,'#f3c55c')}
 else if(kind===8){poly([[18,18],[45,18],[49,49],[14,49]],'#cf6822');rect(17,23,30,5,'#ef9c37');rect(19,35,26,5,'#b43a1d');poly([[26,17],[20,8],[30,11],[34,3],[39,13],[48,7],[44,18]],'#ffb52e');poly([[28,16],[30,8],[35,15],[42,10],[39,19]],'#fff078')}
 else if(kind===9){rect(8,25,48,18,'#303b4a');rect(12,17,15,34,'#285477');rect(37,17,15,34,'#285477');for(let y=20;y<50;y+=7){line(13,y,25,y,'#4ab5d9',2);line(39,y,51,y,'#4ab5d9',2)}rect(26,22,12,25,'#b5c1c6');rect(29,16,6,8,'#f5c94c');line(32,9,32,16,'#d9dfe1',2);rect(24,49,16,4,'#87939c')}
 else if(kind===10||kind===11||kind===15){poly([[22,10],[42,10],[49,23],[45,48],[32,56],[19,48],[15,23]],kind===10?'#6c7164':kind===11?'#303638':'#2e9d63');rect(22,20,20,22,kind===10?'#3d463b':kind===11?'#151b1d':'#176c48');rect(26,25,12,12,kind===10?'#bec69c':kind===11?'#71c95b':'#83ffb7');if(kind===15){g.strokeStyle='#a6ffd2';g.lineWidth=3;g.beginPath();g.arc(32,31,23,0,Math.PI*2);g.stroke();for(let a=0;a<3;a++){g.save();g.translate(32,31);g.rotate(a*2.094);poly([[0,-5],[14,-25],[4,-25]],'#b5ffd7','#b5ffd7');g.restore()}}else{line(27,31,37,31,'#1e2722',2);line(32,26,32,36,'#1e2722',2);rect(28,44,8,3,'#dfd7ac')}}
 else if(kind===12){rect(17,25,30,27,'#48494b');rect(20,29,24,19,'#d16b20');rect(23,31,18,14,'#ffb63e');poly([[26,27],[21,18],[31,21],[34,11],[40,23],[45,19],[41,30]],'#ffd85a');for(let j=0;j<6;j++)rect(11+j*7,12+(j%2)*5,2,3,'#fff1a5')}
 else if(kind===13){poly([[10,27],[47,20],[54,28],[46,42],[15,46]],'#717b83');poly([[15,28],[46,23],[49,29],[19,35]],'#c5cdd2');poly([[14,38],[46,32],[48,40],[16,45]],'#3e484f');poly([[43,20],[56,18],[54,39],[46,42]],'#b7c0c8');rect(7,31,12,9,'#424a4f')}
 else if(kind===14){g.fillStyle='#383b42';g.beginPath();g.arc(31,34,17,0,Math.PI*2);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=3;g.stroke();poly([[28,26],[38,19],[36,30],[46,29],[36,38],[37,48],[28,40],[21,44],[25,34],[17,29]],'#ff7b25','#ffb342');poly([[29,28],[35,25],[32,34],[39,32],[32,41],[29,35],[24,37]],'#ffe989','#ffe989')}
 else if(kind===16){poly([[5,35],[27,35],[33,22],[39,22],[44,35],[59,35],[59,41],[41,41],[34,48],[27,41],[5,41]],'#aeb8c0');poly([[24,35],[32,11],[38,35]],'#dce3e7');rect(30,33,7,5,'#3d5264');line(35,12,41,6,'#ed5b37',3);rect(12,44,40,3,'#ff8a29')}
 else if(kind===17){poly([[19,12],[42,19],[50,41],[34,53],[13,39]],'#51575c');poly([[20,17],[35,22],[42,36],[29,32]],'#92999c');poly([[17,40],[26,46],[39,42],[34,51],[20,49]],'#282b31');poly([[22,43],[14,53],[24,50],[30,58],[31,48]],'#ff8428','#ffb43b');poly([[29,48],[26,58],[35,54],[42,58],[39,47]],'#ffdb64','#ffdb64')}
 return c;
}
const LB=['1','2','3','4','5','6','7','8','9','0','-','=','Z','X','B','N','M','J'];
const hb=$('hb');IT.forEach((it,i)=>{const b=document.createElement('button');b.className='slot';b.title=it[0];b.appendChild(makeItemIcon(it[1]));const n=document.createElement('i');n.textContent=LB[i]||i+1;b.appendChild(n);b.onclick=()=>pick(i);hb.appendChild(b)});
function pick(i){sel=(i+IT.length)%IT.length;[...hb.children].forEach((b,j)=>b.classList.toggle('on',j===sel));$('info').textContent=IT[sel][0]+(pl.fly?' · flying':'')}
function use(){const o=eye(),d=dirv(),r=ray(o,d,60);cd=IT[sel][2];
const thr=(k,sp,fz,rad)=>{const e=mkE(k,o.x+d.x,o.y+d.y-.2,o.z+d.z,d.clone().multiplyScalar(sp).add(new V3(pl.vx*.5,3,pl.vz*.5)),fz,rad)};
const playerIn=(X,Y,Z)=>Math.abs((X+.5)*VS+OX-pl.x)<PLAYER_RADIUS+VS*.5&&Math.abs((Z+.5)*VS+OZ-pl.z)<PLAYER_RADIUS+VS*.5&&Y>=Math.floor(pl.y/VS)&&Y<=Math.floor((pl.y+PLAYER_HEIGHT)/VS);
if(sel===0&&r&&r.h[1]>-DEPTH&&r.id!==42){sv(...r.h,0);const c=PC[r.id];for(let i=0;i<8;i++)emit((r.h[0]+.5)*VS+OX,(r.h[1]+.5)*VS,(r.h[2]+.5)*VS+OZ,(rnd()-.5)*6,rnd()*5,(rnd()-.5)*6,.8,.5,1);dirtyAt(r.h)}
else if(sel===1&&r&&!playerIn(...r.p)){sv(...r.p,30);dirtyAt(r.p)}
else if(sel===2&&r){if(r.id===26){sv(...r.h,0);dirtyAt(r.h);mkE('tnt',(r.h[0]+.5)*VS+OX,(r.h[1]+.5)*VS,(r.h[2]+.5)*VS+OZ,new V3(),2.5,4.2)}else if(!playerIn(...r.p)){sv(...r.p,26);dirtyAt(r.p)}}
else if(sel===3)thr('dyn',20,3,3.2);else if(sel===4)thr('gren',24,2.2,2.4);else if(sel===7)thr('clu',22,2.4,3);else if(sel===8)thr('nap',22,1.3,2.4);else if(sel===12)thr('thm',22,1.8,2.2);else if(sel===13)thr('bus',34,2.5,6);else if(sel===14)thr('vac',20,3,11);else if(sel===15)thr('neu',18,3,3);else if(sel===16)air(r,o,d,0);else if(sel===17)air(r,o,d,1);else if(sel===10)thr('nuke',16,4.5,17);else if(sel===11)thr('mega',11,6,40);else if(sel===9&&r){const e=mkE('orb',(r.h[0]+.5)*VS+OX,(r.h[1]+1)*VS,(r.h[2]+.5)*VS+OZ,new V3(),1.6,9);e.m.position.y+=150}
else if(sel===5){const rt=new V3().crossVectors(d,new V3(0,1,0)).normalize();mkE('rkt',o.x+d.x*1.5+rt.x*.4,o.y+d.y*1.5-.3,o.z+d.z*1.5+rt.z*.4,d.clone().multiplyScalar(70),4,4.8);for(let i=0;i<14;i++)emit(o.x-d.x*.5,o.y-.4,o.z-d.z*.5,(rnd()-.5)*3-d.x*6,(rnd()-.5)*2,(rnd()-.5)*3-d.z*6,.6,.8,1);pl.vx-=d.x*2;pl.vz-=d.z*2}
else if(sel===6&&r&&r.t<14){const n=new V3((r.p[0]-r.h[0]),(r.p[1]-r.h[1]),(r.p[2]-r.h[2])),ph=o.clone().addScaledVector(d,r.t-.05);const e=mkE('c4',ph.x+n.x*.15,ph.y+n.y*.15,ph.z+n.z*.15,new V3(),999,5.5);if(n.y===0)e.m.rotation.y=Math.atan2(n.x,n.z)}}
function dirtyAt(h,gravityScope=null){const x=h[0],z=h[2];fixH(x,x,z,z);queueGravity(x,z,gravityScope);queueGravity(x+1,z,gravityScope);queueGravity(x-1,z,gravityScope);queueGravity(x,z+1,gravityScope);queueGravity(x,z-1,gravityScope);if(h[1]<=2)wscan(x-1,x+1,z-1,z+1);dirty(Math.floor(x/CS),Math.floor(z/CS));if(x%CS===0)dirty(Math.floor(x/CS)-1,Math.floor(z/CS));if(x%CS===CS-1)dirty(Math.floor(x/CS)+1,Math.floor(z/CS));if(z%CS===0)dirty(Math.floor(x/CS),Math.floor(z/CS)-1);if(z%CS===CS-1)dirty(Math.floor(x/CS),Math.floor(z/CS)+1)}
function shatterGlassWave(blast,fromR,toR){
 if(toR<=0)return;const cx=(blast.x-OX)/VS,cy=blast.y/VS,cz=(blast.z-OZ)/VS,outer=toR+.8;
 const x0=Math.max(0,Math.floor(cx-outer-1)),x1=Math.min(NX-1,Math.ceil(cx+outer+1)),z0=Math.max(0,Math.floor(cz-outer-1)),z1=Math.min(NZ-1,Math.ceil(cz+outer+1));
 const cols=new Set();let minX=NX,minZ=NZ,maxX=-1,maxZ=-1,broken=0,fx=0;const fxMax=coarse?12:34;
 for(let Z=z0;Z<=z1;Z++)for(let X=x0;X<=x1;X++){
  const dx=X+.5-cx,dz=Z+.5-cz,h2=dx*dx+dz*dz;if(h2>toR*toR+.8)continue;
  const oy=Math.sqrt(Math.max(0,toR*toR-h2));let iy=h2<fromR*fromR?Math.sqrt(Math.max(0,fromR*fromR-h2)):0;
  const ranges=iy>0?[[cy-oy-1,cy-iy+.7],[cy+iy-.7,cy+oy+1]]:[[cy-oy-1,cy+oy+1]];
  for(const rr of ranges){const ya=Math.max(-DEPTH,Math.floor(rr[0]-.5)),yb=Math.min(NY-1,Math.ceil(rr[1]-.5));for(let Y=ya;Y<=yb;Y++){
   const dd=Math.sqrt(h2+(Y+.5-cy)*(Y+.5-cy));if(dd>toR+.85||dd<Math.max(0,fromR-.85))continue;const idx=gi(X,Y,Z);if(G[idx]!==7)continue;
   G[idx]=0;CORR.delete(idx);STRUCT_HOLD.delete(idx);cols.add(X*NZ+Z);broken++;minX=Math.min(minX,X);maxX=Math.max(maxX,X);minZ=Math.min(minZ,Z);maxZ=Math.max(maxZ,Z);
   if(fx<fxMax&&broken%Math.max(1,Math.floor(1/(fxMax||1)))===0){const wx=(X+.5)*VS+OX,wy=(Y+.5)*VS,wz=(Z+.5)*VS+OZ;for(let k=0;k<2&&fx<fxMax;k++){emit(wx+(rnd()-.5)*.8,wy+(rnd()-.5)*.8,wz+(rnd()-.5)*.8,(rnd()-.5)*4,(rnd()-.5)*2,(rnd()-.5)*4,.28+rnd()*.2,.3+rnd()*.3,2);fx++}}
  }}
 }
 if(!broken)return;fixH(minX,maxX,minZ,maxZ);wscan(minX-1,maxX+1,minZ-1,maxZ+1);for(const key of cols)queueGravity(Math.floor(key/NZ),key%NZ);
 const dirtyChunks=new Set();for(const key of cols){const X=Math.floor(key/NZ),Z=key%NZ;dirtyChunks.add(Math.floor(X/CS)*100+Math.floor(Z/CS))}for(const key of dirtyChunks)dirty(Math.floor(key/100),key%100);
}

// Detached blocks fall physically. Horizontal structures can survive probabilistically, with support weakening as the load moves away from a grounded column.
const GQ=[],GQS=new Set(),GQScope=new Map();let GHead=0;
function queueGravity(X,Z,scope=null){if(X<0||Z<0||X>=NX||Z>=NZ||GQ.length-GHead>60000)return;const k=X*NZ+Z;if(GQS.has(k)){const old=GQScope.get(k);if(!scope||old===null)GQScope.set(k,null);else if(old&&scope.radius>old.radius)GQScope.set(k,scope);return}GQS.add(k);GQ.push(k);GQScope.set(k,scope)}
function scheduleGravity(x0,x1,z0,z1){x0=Math.max(0,Math.floor(x0));x1=Math.min(NX-1,Math.ceil(x1));z0=Math.max(0,Math.floor(z0));z1=Math.min(NZ-1,Math.ceil(z1));for(let Z=z0;Z<=z1;Z++)for(let X=x0;X<=x1;X++)queueGravity(X,Z)}
function supportReliabilityKey(key,depth=0){
 if(depth>48)return 0;const X=key%NX,q=Math.floor(key/NX),Z=q%NZ,Y=Math.floor(q/NZ)-DEPTH,id=get(X,Y,Z);
 if(!id||id===6||id===42)return 0;
 const below=get(X,Y-1,Z);if(below!==0&&below!==6)return 1;
 const hold=STRUCT_HOLD.get(key);if(!hold||hold.parent===key)return 0;
 return supportReliabilityKey(hold.parent,depth+1)>0?hold.p:0;
}
function structureSupport(X,Y,Z){
 let best=0,parent=-1;const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
 for(const [dx,dz] of dirs){const nx=X+dx,nz=Z+dz,nid=get(nx,Y,nz);if(!nid||nid===6||nid===42)continue;const strength=supportReliabilityKey(gi(nx,Y,nz));if(strength>best){best=strength;parent=gi(nx,Y,nz)}}
 return parent<0?null:{parent,p:best*.5};
}
function startFalling(X,Y,Z,scope=null){if(!inb(X,Y,Z)||Y<=-DEPTH+1||!fallFree.length)return false;const id=get(X,Y,Z);if(!id||id===6||id===42)return false;const below=get(X,Y-1,Z);if(below!==0&&below!==6)return false;const i=fallFree.pop(),b=falling[i];Object.assign(b,{active:true,id,x:(X+.5)*VS+OX,y:(Y+.5)*VS,z:(Z+.5)*VS+OZ,vx:(rnd()-.5)*1.2,vy:-.15-rnd()*.6,vz:(rnd()-.5)*1.2,rx:0,rz:0,spin:(rnd()-.5)*2,age:0,settling:null,gravityScope:scope});sv(X,Y,Z,0);dirtyAt([X,Y,Z],scope);fallMesh.setColorAt(i,tc.setRGB(PC[id][0],PC[id][1],PC[id][2]));fallMesh.instanceColor.needsUpdate=true;return true}
function updBlockGravity(){const t0=performance.now(),limit=coarse?18:90,budget=coarse?1.0:2.2;let n=0;while(GHead<GQ.length&&n<limit){if((n&7)===0&&performance.now()-t0>budget)break;n++;const k=GQ[GHead++],scope=GQScope.get(k);GQS.delete(k);GQScope.delete(k);const X=Math.floor(k/NZ),Z=k%NZ;if(scope&&Math.hypot(X+.5-scope.cx,Z+.5-scope.cz)>scope.radius)continue;for(let Y=NY-1;Y>-DEPTH+1;Y--){const id=get(X,Y,Z);if(!id||id===6||id===42)continue;const below=get(X,Y-1,Z);if(below!==0&&below!==6)continue;const key=gi(X,Y,Z),old=STRUCT_HOLD.get(key);if(old&&supportReliabilityKey(key)>0)continue;if(old)STRUCT_HOLD.delete(key);const support=structureSupport(X,Y,Z);if(support&&support.p>0&&rnd()<support.p){STRUCT_HOLD.set(key,support);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=X+dx,nz=Z+dz;if(!scope||Math.hypot(nx+.5-scope.cx,nz+.5-scope.cz)<=scope.radius)queueGravity(nx,nz,scope)}}else startFalling(X,Y,Z,scope)}}if(GHead>=GQ.length){GQ.length=0;GHead=0;GQScope.clear()}else if(GHead>12000){GQ.splice(0,GHead);GHead=0}}
function fallHit(x,y,z){const x0=vx(x-FALL_HALF+.025),x1=vx(x+FALL_HALF-.025),z0=vz(z-FALL_HALF+.025),z1=vz(z+FALL_HALF-.025),y0=Math.floor((y-FALL_HALF+.025)/VS),y1=Math.floor((y+FALL_HALF-.025)/VS);for(let Y=y0;Y<=y1;Y++)for(let Z=z0;Z<=z1;Z++)for(let X=x0;X<=x1;X++){const id=get(X,Y,Z);if(id&&id!==6)return true}return x0<0||z0<0||x1>=NX||z1>=NZ}
function releaseFalling(i){const b=falling[i];if(!b.active)return;b.active=false;dmm.scale.setScalar(0);dmm.updateMatrix();fallMesh.setMatrixAt(i,dmm.matrix);fallMesh.instanceMatrix.needsUpdate=true;fallFree.push(i)}
function settleFalling(i,b){if(b.settling)return;const X=vx(b.x),Z=vz(b.z);let Y=Math.floor((b.y-FALL_HALF+.08)/VS),targetY=-999;for(let tries=0;tries<5;tries++,Y++){if(!inb(X,Y,Z))break;if(get(X,Y,Z)===0){const below=get(X,Y-1,Z);if(below!==0&&below!==6){targetY=Y;break}}else if(get(X,Y,Z)===42)break}if(targetY!==-999){b.settling={x0:b.x,y0:b.y,z0:b.z,tx:(X+.5)*VS+OX,ty:(targetY+.5)*VS,tz:(Z+.5)*VS+OZ,t:0,dur:.16+Math.min(.12,Math.abs(b.vy)*.004),X,Y:targetY,Z};b.vx=b.vy=b.vz=0;b.spin*=.35}else{b.vy=Math.max(0,b.vy)*.12;b.vx*=.55;b.vz*=.55;if(b.vy<.15&&Math.abs(b.vx)+Math.abs(b.vz)<.25)releaseFalling(i)}}
function updFallingBlocks(dt){let changed=false;for(let i=0;i<FALL_MAX;i++){const b=falling[i];if(!b.active)continue;b.age+=dt;if(b.age>24||b.y<(-DEPTH+1)*VS){releaseFalling(i);continue}if(b.settling){const s=b.settling;s.t=Math.min(s.dur,s.t+dt);const u=s.t/s.dur,e=u*u*(3-2*u);b.x=s.x0+(s.tx-s.x0)*e;b.y=s.y0+(s.ty-s.y0)*e;b.z=s.z0+(s.tz-s.z0)*e;b.rx*=Math.max(0,1-dt*12);b.rz*=Math.max(0,1-dt*12);if(u>=1){if(get(s.X,s.Y,s.Z)===0&&get(s.X,s.Y-1,s.Z)!==0&&get(s.X,s.Y-1,s.Z)!==6){sv(s.X,s.Y,s.Z,b.id);dirtyAt([s.X,s.Y,s.Z],b.gravityScope);queueGravity(s.X,s.Z,b.gravityScope);for(let j=0;j<4;j++)emit(b.x+(rnd()-.5),b.y-FALL_HALF,b.z+(rnd()-.5),(rnd()-.5)*1.5,.8+rnd()*1.6,(rnd()-.5)*1.5,.35,.45,1);releaseFalling(i);continue}else{b.settling=null;b.vy=-1;b.vx*=.35;b.vz*=.35}}dmm.position.set(b.x,b.y,b.z);dmm.rotation.set(b.rx,0,b.rz);dmm.scale.setScalar(.96);dmm.updateMatrix();fallMesh.setMatrixAt(i,dmm.matrix);changed=true;continue}let steps=Math.max(1,Math.min(8,Math.ceil((Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.vz))*dt/(VS*.32)))),h=dt/steps;for(let j=0;j<steps&&b.active&&!b.settling;j++){let nx=b.x+b.vx*h;if(!fallHit(nx,b.y,b.z))b.x=nx;else{b.vx*=-.22;b.spin+=(rnd()-.5)*.4}let nz=b.z+b.vz*h;if(!fallHit(b.x,b.y,nz))b.z=nz;else{b.vz*=-.22;b.spin+=(rnd()-.5)*.4}b.vy-=25*h;const ny=b.y+b.vy*h;if(!fallHit(b.x,ny,b.z)){b.y=ny;const X=vx(b.x),Y=Math.floor(b.y/VS),Z=vz(b.z);if(get(X,Y,Z)===6){sv(X,Y,Z,0);dirtyAt([X,Y,Z],b.gravityScope)}}else if(b.vy<0)settleFalling(i,b);else{b.vy=0;b.y-=.03;b.vx*=.78;b.vz*=.78}}if(b.active){b.rx+=b.spin*dt;b.rz+=b.spin*.7*dt;dmm.position.set(b.x,b.y,b.z);dmm.rotation.set(b.rx,0,b.rz);dmm.scale.setScalar(.96);dmm.updateMatrix();fallMesh.setMatrixAt(i,dmm.matrix);changed=true}}if(changed)fallMesh.instanceMatrix.needsUpdate=true;else if(fallFree.length===FALL_MAX)fallMesh.instanceMatrix.needsUpdate=true}
function clearFallingBlocks(){fallFree.length=0;for(let i=0;i<FALL_MAX;i++){falling[i].active=false;fallFree.push(FALL_MAX-1-i);dmm.scale.setScalar(0);dmm.updateMatrix();fallMesh.setMatrixAt(i,dmm.matrix)}fallMesh.instanceMatrix.needsUpdate=true}
function detonate(){let n=0;for(const e of E)if(e.k==='c4'){e.fuse=.1+n++*.12}}
// ---------- input ----------
const K={},J={x:0,y:0,id:null},jb=$('joy'),jk=$('knob'),cv=$('c'),dr={};let lastJumpTap=0,jumpQueued=false;
function jumpPress(){const now=performance.now();if(lastJumpTap&&now-lastJumpTap<340){lastJumpTap=0;jumpQueued=false;fly()}else{lastJumpTap=now;jumpQueued=true}}
function jm(e){const r=jb.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const m=r.width/2,l=Math.hypot(dx,dy);if(l>m){dx*=m/l;dy*=m/l}J.x=dx/m;J.y=-dy/m;jk.style.transform='translate('+dx+'px,'+dy+'px)'}
jb.addEventListener('pointerdown',e=>{J.id=e.pointerId;jb.setPointerCapture(e.pointerId);jm(e)});jb.addEventListener('pointermove',e=>{if(e.pointerId===J.id)jm(e)});
const jend=e=>{if(e.pointerId===J.id){J.id=null;J.x=J.y=0;jk.style.transform=''}};jb.addEventListener('pointerup',jend);jb.addEventListener('pointercancel',jend);
cv.addEventListener('pointerdown',e=>{aud();if(e.pointerType==='mouse'&&document.pointerLockElement!==cv){try{cv.requestPointerLock()}catch(x){}}
if(e.pointerType==='mouse'&&document.pointerLockElement===cv){fireH=1;return}dr[e.pointerId]=[e.clientX,e.clientY,0,performance.now(),e.pointerType];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const d=dr[e.pointerId];if(!d)return;const dx=e.clientX-d[0],dy=e.clientY-d[1];d[2]+=Math.abs(dx)+Math.abs(dy);yaw-=dx*.005*sens;pitch=Math.max(-1.5,Math.min(1.5,pitch-dy*.004*sens));d[0]=e.clientX;d[1]=e.clientY});
const dend=e=>{const d=dr[e.pointerId];if(d&&d[4]==='mouse'&&d[2]<8&&performance.now()-d[3]<300)fireQ=1;delete dr[e.pointerId];if(e.pointerType==='mouse')fireH=0};cv.addEventListener('pointerup',dend);cv.addEventListener('pointercancel',dend);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cv){yaw-=e.movementX*.0025*sens;pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.0025*sens))}});
addEventListener('wheel',e=>pick(sel+(e.deltaY>0?1:-1)));
addEventListener('keydown',e=>{aud();const k=e.key.toLowerCase();if(menuOpen){if(k==='escape')closeMenu();return}if(k==='escape'){openMenu(false);return}const wasDown=!!K[k];K[k]=1;if(k===' '){e.preventDefault();if(!e.repeat&&!wasDown)jumpPress()}if(k==='f')setView(!tp);if(k>='1'&&k<='9')pick(+k-1);if(k==='0')pick(9);if(k==='-')pick(10);if(k==='=')pick(11);if(k==='v')fly();if(k==='r')detonate();{const NK={z:12,x:13,b:14,n:15,m:16,j:17};if(NK[k]!==undefined)pick(NK[k])}if(k==='q')qual();if(k==='g')reset()});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});addEventListener('pointerdown',aud);
if(matchMedia('(pointer:coarse)').matches||'ontouchstart'in window)document.body.classList.add('touch');
const hold=(id,k)=>{const b=$(id);b.onpointerdown=()=>{K[k]=1;if(id==='bU')jumpPress()};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{K[k]=0}};hold('bU',' ');hold('bDn','c');
$('bf').onpointerdown=()=>{fireH=1};$('bf').onpointerup=$('bf').onpointercancel=$('bf').onpointerleave=()=>{fireH=0};
const fly=()=>{pl.fly=!pl.fly;pl.vy=0;pick(sel)};
function applyQuality(index,refresh=true){
 qi=(index+QUALITY_PRESETS.length)%QUALITY_PRESETS.length;const p=QUALITY_PRESETS[qi];
 const rawRatio=Math.min(window.devicePixelRatio||1, p.ratio), cap=coarse?1.25:1.8;
 R.setPixelRatio(Math.max(.4,Math.min(rawRatio,cap)));
 VR=coarse?p.mobileDistance:p.desktopDistance;U.uFd.value=1.5/(VR*CS*VS*.9);
 U.uQ.value=qi;blockMat.uniforms.uQ.value=qi;glassMat.uniforms.uQ.value=qi;
 if(qi>=3&&THREE.ACESFilmicToneMapping!==undefined){R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=qi>=5?1.13:(qi===4?1.06:1.0)}else{R.toneMapping=THREE.NoToneMapping;R.toneMappingExposure=1.0}
 $('qualitySelect').value=String(qi);$('bQ').title='Graphics: '+p.name+' (tap to cycle)';$('bQ').setAttribute('aria-label','Graphics: '+p.name);document.body.dataset.quality=p.name.toLowerCase().replace(/[^a-z]+/g,'-');
 size();if(refresh&&started){pcx=pcz=-999;stream(true)}
}
function qual(){applyQuality((qi+1)%QUALITY_PRESETS.length)}$('qualitySelect').addEventListener('change',e=>applyQuality(Number(e.target.value)));
$('mapSelect').addEventListener('change',e=>{selectedMap=e.target.value;reset();});
$('mPlay').onclick=closeMenu;$('mView').onclick=()=>setView(!tp);$('bC').onclick=()=>setView(!tp);$('bM').onclick=()=>openMenu(false);$('bV').onclick=fly;$('bQ').onclick=qual;$('bG').onclick=reset;$('bD').onclick=detonate;
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();U.uK.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360))}
addEventListener('resize',size);
function reset(){BLAST_JOBS.length=0;BLAST_HEAD=0;for(const e of E)scene.remove(e.m);E.length=0;for(const x of XP){scene.remove(x.fb);x.fb.material.dispose();for(const q of (x.rings||[{m:x.rg}])){scene.remove(q.m);q.material.dispose()}if(x.cap){scene.remove(x.cap);x.cap.material.dispose()}if(x.sonic){scene.remove(x.sonic);x.sonic.geometry.dispose();x.sonic.material.dispose()}}XP.length=0;U.uE.value.w=0;shake=flashA=0;impactFrames=impactFade=0;$('impact').style.opacity='0';clearFallingBlocks();RAD.splice(0).forEach(z=>{scene.remove(z.m);z.m.material.dispose();if(z.rings)z.rings.forEach(q=>{scene.remove(q);q.material.dispose()})});FIRE.length=0;FIRECELLS.clear();CORR.clear();GQ.length=0;GHead=0;GQS.clear();GQScope.clear();STRUCT_HOLD.clear();WQ.length=0;WHead=0;WQS.clear();pL.fill(0);pS.fill(0);dust=0;pl.hp=100;dose=0;msg=0;pl.x=0;pl.z=10;pl.y=GY*VS+.01;pl.vx=pl.vy=pl.vz=0;gen();for(let a=0;a<NCX;a++){if(CH[a])for(let b=0;b<CH[a].length;b++)disposeChunkMesh(CH[a][b]);if(CG[a])for(let b=0;b<CG[a].length;b++)disposeChunkMesh(CG[a][b])}CH.length=0;CG.length=0;BU.fill(0);DQ.length=0;dqs.clear();stream(true);for(const n of NPCS)scene.remove(n.g);NPCS.length=0}
// ---------- main loop ----------
// ---------- NPCs, fire, radiation ----------
const NPCS=[],FIRE=[],FIRECELLS=new Map(),RAD=[],NN=matchMedia('(pointer:coarse)').matches?24:36,DC=new THREE.Color(.3,.2,.12);let dust=0,dose=0,msg=0,slow=1,spawnT=0;
const bgm=new THREE.BoxGeometry(1,1,1),nm={},nmat=c=>nm[c]||(nm[c]=new THREE.MeshLambertMaterial({color:c}));
function nbox(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(bgm,nmat(c));m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m)}
function nlimb(w,h,d,c,x,y,z,p){const g=new THREE.Group();g.position.set(x,y,z);nbox(w,h,d,c,0,-h/2,0,g);p.add(g);return g}

// ---------- third-person view, player model, menu ----------
let tp=false,menuOpen=false,started=false,camDist=0,walkPh=0;const camPos=new V3();
const PM=new THREE.Group();
nbox(.5,.7,.28,0xe8702a,0,1.15,0,PM);nbox(.42,.42,.42,0xf1c27d,0,1.72,0,PM);nbox(.44,.13,.44,0x3a2a1a,0,1.97,0,PM);
nbox(.08,.06,.02,0x111111,-.1,1.74,.215,PM);nbox(.08,.06,.02,0x111111,.1,1.74,.215,PM);
const PLL=nlimb(.22,.8,.24,0x2b4a8a,-.12,.8,0,PM),PLR=nlimb(.22,.8,.24,0x2b4a8a,.12,.8,0,PM),PAL=nlimb(.16,.7,.18,0xe8702a,-.34,1.5,0,PM),PAR=nlimb(.16,.7,.18,0xe8702a,.34,1.5,0,PM);
PM.scale.setScalar(1.75);PM.visible=false;scene.add(PM);
function setView(v){tp=!!v;$('mView').textContent='Camera: '+(tp?'Third person':'First person')}
function updCam(dt){
 const hx=pl.x,hy=pl.y+PLAYER_EYE,hz=pl.z;let px=hx,py=hy,pz=hz;camDist=0;
 if(tp){const cp=Math.cos(pitch),bd=new V3(Math.sin(yaw)*cp,-Math.sin(pitch),Math.cos(yaw)*cp);let D=5;const r=ray(new V3(hx,hy+.2,hz),bd,D+.5);if(r)D=Math.max(0,r.t-.5);camDist=D;px=hx+bd.x*D;py=hy+.2+bd.y*D;pz=hz+bd.z*D}
 camPos.set(px,py,pz);
 cam.position.set(px+(rnd()-.5)*shake*.5,py+(rnd()-.5)*shake*.5,pz+(rnd()-.5)*shake*.5);cam.rotation.set(pitch+(rnd()-.5)*shake*.02,yaw+(rnd()-.5)*shake*.02,0);sky.position.copy(cam.position);
 PM.visible=tp&&camDist>1.2;
 if(PM.visible){const spd=Math.hypot(pl.vx,pl.vz);walkPh+=dt*spd*1.8;const am=Math.min(1,spd/5)*.9*((pl.og||pl.fly)?1:.3),s=Math.sin(walkPh)*am;
  PM.position.set(pl.x,pl.y,pl.z);PM.rotation.y=yaw+Math.PI;PLL.rotation.x=s;PLR.rotation.x=-s;PAL.rotation.x=-s;PAR.rotation.x=s}
}
function openMenu(first){menuOpen=true;for(const k in K)K[k]=0;fireH=0;fireQ=0;J.x=J.y=0;$('mPlay').textContent=first?'▶ PLAY':'▶ RESUME';$('menu').style.display='flex';$('menu').scrollTop=0;if(document.pointerLockElement)document.exitPointerLock()}
function closeMenu(){menuOpen=false;$('menu').style.display='none';aud();if(!document.body.classList.contains('touch')){try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!menuOpen&&started)openMenu(false)});
function gh(x,y,z){const X=Math.floor((x-OX)/VS),Z=Math.floor((z-OZ)/VS);for(let Y=Math.min(NY-1,Math.floor((y+3.5)/VS));Y>=0;Y--){const i=get(X,Y,Z);if(i===6)return-1;if(i)return(Y+1)*VS}return-1}
function spawnP(x,z,h){
const g=new THREE.Group(),sk=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524][Math.floor(rnd()*4)],sh=[0xdd3333,0x33aa77,0x3377dd,0xddbb33,0x9933cc,0xeeeeee,0x333333][Math.floor(rnd()*7)],pn=[0x2b3a55,0x333333,0x4a3b2a][Math.floor(rnd()*3)];
nbox(.5,.7,.28,sh,0,1.15,0,g);nbox(.42,.42,.42,sk,0,1.72,0,g);nbox(.44,.13,.44,[0x3a2a1a,0x222222,0xb0722a][Math.floor(rnd()*3)],0,1.97,0,g);
const L=nlimb(.22,.8,.24,pn,-.12,.8,0,g),R_=nlimb(.22,.8,.24,pn,.12,.8,0,g),AL=nlimb(.16,.7,.18,sh,-.34,1.5,0,g),AR=nlimb(.16,.7,.18,sh,.34,1.5,0,g);
scene.add(g);NPCS.push({g,x,y:h,z,a:rnd()*6.283,sp:1.6+rnd()*1.2,ph:0,flee:0,hp:1,turn:2+rnd()*3,L,R:R_,AL,AR,vx:0,vy:0,vz:0,fl:0,sh,sk})}
function killN(i){const n=NPCS[i];for(let k=0;k<8;k++){const b=dd[di++%ND];b.l=3+rnd()*2;b.x=n.x;b.y=n.y+.4+rnd()*1.3;b.z=n.z;b.vx=(rnd()-.5)*14+n.vx;b.vy=4+rnd()*9;b.vz=(rnd()-.5)*14+n.vz;b.s=.2+rnd()*.25;dmesh.setColorAt((di-1)%ND,tc.set(k<4?n.sh:n.sk))}dmesh.instanceColor.needsUpdate=true;scene.remove(n.g);NPCS.splice(i,1)}
function npcBlast(x,y,z,RM){for(const n of NPCS){const dx=n.x-x,dy=n.y+1-y,dz=n.z-z,d=Math.hypot(dx,dy,dz)||1;if(d<RM*1.05)n.hp=0;else if(d<RM*2.6){const k=(1-d/(RM*2.6))*30;n.fl=1;n.vx=dx/d*k;n.vz=dz/d*k;n.vy=6+k*.4;n.flee=5}else if(d<110){n.flee=Math.max(n.flee,3+rnd()*2);n.a=Math.atan2(dx,dz)}}}
function updN(dt){spawnT+=dt;if(spawnT>.12){spawnT=0;spawnN()}
for(let i=NPCS.length-1;i>=0;i--){const n=NPCS[i];
if(Math.hypot(n.x-pl.x,n.z-pl.z)>330){scene.remove(n.g);NPCS.splice(i,1);continue}
for(const f of FIRE)if(Math.hypot(n.x-f.x,n.z-f.z)<f.r)n.hp-=dt*.8;
for(const r of RAD){if(Math.hypot(n.x-r.x,n.z-r.z)<r.R)n.hp-=dt*.25*r.st*(r.t/r.max)}
if(n.hp<=0){killN(i);continue}
if(n.bird){n.ph+=dt*9;n.a+=dt*.35;n.x=n.cx+Math.cos(n.a)*n.rad;n.z=n.cz+Math.sin(n.a)*n.rad;n.y=n.by+Math.sin(n.ph*.2)*3;n.g.position.set(n.x,n.y,n.z);n.g.rotation.y=-n.a;n.AL.rotation.z=Math.sin(n.ph)*.7;n.AR.rotation.z=-Math.sin(n.ph)*.7;continue}
if(n.fl){n.vy-=26*dt;n.x+=n.vx*dt;n.z+=n.vz*dt;n.y+=n.vy*dt;n.g.rotation.x+=dt*9;const h=gh(n.x,n.y,n.z);if(h>=0&&n.y<=h){n.y=h;n.vy=0;n.vx*=.5;n.vz*=.5;if(Math.hypot(n.vx,n.vz)<1.5){n.fl=0;n.g.rotation.x=0}}else if(n.y<-8)n.hp=0}
else{let sp=n.sp;n.turn-=dt;if(n.flee>0){n.flee-=dt;sp=6.5}else if(n.turn<=0){n.a+=(rnd()-.5)*2.5;n.turn=2+rnd()*4}
const nx=n.x+Math.sin(n.a)*sp*dt,nz=n.z+Math.cos(n.a)*sp*dt,h=gh(nx,n.y,nz);if(h<0||h-n.y>2.2){n.a+=2+rnd()*2;n.turn=1}else{n.x=nx;n.z=nz;n.y=Math.max(h,n.y-18*dt)}
n.ph+=dt*sp*3;const s=Math.sin(n.ph)*.8;n.L.rotation.x=s;n.R.rotation.x=-s;n.AL.rotation.x=n.an?-s:(n.flee>0?-2.6:-s*.7);n.AR.rotation.x=n.an?s:(n.flee>0?-2.6:s*.7);n.g.rotation.y=n.a}
n.g.position.set(n.x,n.y,n.z)}}
function burnFuel(id){if(id===25)return .85;if(id===24)return 2.1;if(id>=8&&id<=20)return 2.0;if(id>=21&&id<=23)return 2.8;if(id===30||id===37)return 2.2;if(id>=33&&id<=36)return 2.4;return 0}
function igniteCell(x,y,z){if(!inb(x,y,z)||FIRECELLS.size>1100)return false;const id=get(x,y,z),fuel=burnFuel(id);if(!fuel||id===42)return false;const key=gi(x,y,z);if(FIRECELLS.has(key))return false;FIRECELLS.set(key,{x,y,z,id,t:fuel*(.78+rnd()*.58),spread:.1+rnd()*.35,particle:rnd()*.2});return true}
function tryAreaIgnition(f){const attempts=Math.max(7,Math.min(22,Math.round(7+15*(f.intensity||.25))));for(let k=0;k<attempts;k++){const yy=rnd()*2-1,phi=rnd()*6.283,rad=Math.cbrt(rnd())*f.r,side=Math.sqrt(1-yy*yy),wx=f.x+Math.cos(phi)*side*rad,wy=f.y+yy*rad,wz=f.z+Math.sin(phi)*side*rad,X=vx(wx),Y=Math.floor(wy/VS),Z=vz(wz);if(!inb(X,Y,Z))continue;const bx=(X+.5)*VS+OX,by=(Y+.5)*VS,bz=(Z+.5)*VS+OZ;if(Math.hypot(bx-f.x,by-f.y,bz-f.z)<=f.r+VS*.25&&burnFuel(get(X,Y,Z)))igniteCell(X,Y,Z)}}
function updF(dt){
 for(let i=FIRE.length-1;i>=0;i--){const f=FIRE[i];f.t-=dt;if(f.t<=0){FIRE.splice(i,1);continue}f.seed=(f.seed===undefined?0:f.seed)-dt;if(f.seed<=0){f.seed=.16;tryAreaIgnition(f)}
  for(let k=0;k<3;k++){const a=rnd()*6.283,d=Math.sqrt(rnd())*f.r;emit(f.x+Math.cos(a)*d,f.y+.4,f.z+Math.sin(a)*d,(rnd()-.5)*1.5,3+rnd()*5,(rnd()-.5)*1.5,.65+rnd()*.65,1.7+rnd()*1.8,0)}
  if(rnd()<.45){const a=rnd()*6.283,d=rnd()*f.r;emit(f.x+Math.cos(a)*d,f.y+2,f.z+Math.sin(a)*d,(rnd()-.5)*.7,2+rnd()*2,(rnd()-.5)*.7,2.6,2.4,1)}
 }
 const active=Array.from(FIRECELLS.entries());const windX=Math.sin(T*.13),windZ=Math.cos(T*.097);
 for(const [key,b] of active){if(!FIRECELLS.has(key))continue;b.t-=dt;b.spread-=dt;b.particle-=dt;
  const wx=(b.x+.5)*VS+OX,wz=(b.z+.5)*VS+OZ,wy=(b.y+.5)*VS;
  if(b.particle<=0){b.particle=.16+rnd()*.22;emit(wx,wy,wz,(rnd()-.5)*1.1,2.2+rnd()*3,(rnd()-.5)*1.1,.35+rnd()*.35,.8+rnd()*.8,0);if(rnd()<.42)emit(wx,wy+.6,wz,(rnd()-.5)*.5,1.2+rnd()*1.5,(rnd()-.5)*.5,1.4,1.7,1)}
  if(b.spread<=0){b.spread=(b.id===25?.28:b.id===24?.48:.62)*(.7+rnd()*.75);const dirs=[[0,1,0,.95],[1,0,0,.56],[-1,0,0,.56],[0,0,1,.56],[0,0,-1,.56],[0,-1,0,.16]];
   for(const [dx,dy,dz,prob] of dirs){const X=b.x+dx,Y=b.y+dy,Z=b.z+dz,nid=get(X,Y,Z);if(!burnFuel(nid)||FIRECELLS.size>=1100)continue;let p=prob;if(dx||dz){const downwind=dx*windX+dz*windZ;p*=1+Math.max(0,downwind)*.85;}if(nid===25)p*=1.45;if(rnd()<Math.min(.96,p))igniteCell(X,Y,Z)}
  }
  if(b.t<=0){if(get(b.x,b.y,b.z)===b.id){sv(b.x,b.y,b.z,0);dirtyAt([b.x,b.y,b.z]);}FIRECELLS.delete(key);emit(wx,wy,wz,(rnd()-.5)*1,.4+rnd()*1.2,(rnd()-.5)*1,1.4,1.2,1)}
 }
 if(FIRECELLS.size&&!XP.length){const first=FIRECELLS.values().next().value;if(first)U.uE.value.set((first.x+.5)*VS+OX,(first.y+1)*VS,(first.z+.5)*VS+OZ,1.1)}
 else if(!FIRE.length&&!XP.length)U.uE.value.w=0;
}
const radMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uA:{value:1},uT:U.uT},vertexShader:'varying vec3 vN,vV,vP;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float uA,uT;varying vec3 vN,vV,vP;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);float w=.5+.5*sin(vP.y*30.-uT*2.+vP.x*8.);gl_FragColor=vec4(vec3(.2,1.,.25)*(f*.8+.06)*(.7+.3*w)*uA,1.);}'});
function addRad(x,z,Rm,st,life){const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,16,0,6.283,0,1.5708),radMat());m.scale.set(Rm,Rm*.42,Rm);m.position.set(x,GY*VS,z);scene.add(m);const rings=[];for(let i=0;i<3;i++){const mat=new THREE.MeshBasicMaterial({color:i===0?0x76ff66:(i===1?0x22ee9b:0x9bff42),transparent:true,opacity:.42-i*.08,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),q=new THREE.Mesh(ringG,mat);q.position.set(x,GY*VS+.16+i*.025,z);scene.add(q);rings.push(q)}RAD.push({x,z,R:Rm,st,t:life,max:life,m,rings,corrodeT:.05,pulse:rnd()*6.28})}
function mutateRadioactiveBlock(id){
 const pools=id===7?[41,39,43]:id===1||id===25?[43,41,40]:id===2||id===8||id===27?[40,39,41]:id===3||id===4||id===22||id===38?[39,41,40]:[39,40,41,43,44];
 let next=pools[Math.floor(rnd()*pools.length)];if(next===id)next=41;return next;
}
function corrodeRadZone(z){const cx=vx(z.x),cz=vz(z.z),rb=z.R/VS;let done=0,tries=0;while(done<8&&tries++<56){const a=rnd()*6.283,d=Math.sqrt(rnd())*rb,X=cx+Math.round(Math.cos(a)*d),Z=cz+Math.round(Math.sin(a)*d);if(X<1||Z<1||X>=NX-1||Z>=NZ-1)continue;const top=HT[X+Z*NX];for(let Y=Math.min(NY-1,top);Y>=Math.max(-DEPTH+1,top-9);Y--){const id=get(X,Y,Z);if(!id||id===6||id===42)continue;if(get(X,Y+1,Z)!==0&&rnd()<.85)continue;const resist=RS[id]||1,prob=Math.min(.96,Math.max(.12,z.st*.72/Math.max(.35,resist)));if(rnd()>prob)continue;const idx=gi(X,Y,Z),wx=(X+.5)*VS+OX,wy=(Y+.5)*VS,wz=(Z+.5)*VS+OZ;
 if(CORR.has(idx)){G[idx]=0;CORR.delete(idx);STRUCT_HOLD.delete(idx);emit(wx,wy,wz,(rnd()-.5)*2,1+rnd()*3,(rnd()-.5)*2,1.1,1.1,3)}
 else if(rnd()<Math.min(.78,.2+z.st*.32)){
  const mutated=mutateRadioactiveBlock(id);G[idx]=mutated;CORR.delete(idx);STRUCT_HOLD.delete(idx);
  for(let k=0;k<4;k++)emit(wx+(rnd()-.5)*.7,wy+(rnd()-.5)*.7,wz+(rnd()-.5)*.7,(rnd()-.5)*1.8,.5+rnd()*2,(rnd()-.5)*1.8,.65,.7,3);
 }else{G[idx]=39;STRUCT_HOLD.delete(idx);CORR.set(idx,{original:id});emit(wx,wy,wz,(rnd()-.5)*1.4,.7+rnd()*2,(rnd()-.5)*1.4,.9,.8,3)}
 dirtyAt([X,Y,Z]);done++;break}}}
function updR(dt){let rate=0;for(let i=RAD.length-1;i>=0;i--){const z=RAD[i];z.t-=dt;if(z.t<=0){scene.remove(z.m);z.m.material.dispose();if(z.rings)z.rings.forEach(q=>{scene.remove(q);q.material.dispose()});RAD.splice(i,1);continue}const f=z.t/z.max;z.m.material.uniforms.uA.value=Math.min(1,f*3);const d=Math.hypot(pl.x-z.x,pl.z-z.z);if(d<z.R)rate=Math.max(rate,(1-d/z.R*.7)*z.st*Math.min(1,f*2));
 z.pulse+=dt*(1.3+z.st*2);if(z.rings)z.rings.forEach((q,j)=>{const phase=(z.pulse*.18+j/3)%1;q.scale.setScalar(1+z.R*(.15+phase*1.9));q.material.opacity=(.32-j*.07)*(1-phase)*Math.min(1,f*3)});z.corrodeT-=dt;if(z.corrodeT<=0){z.corrodeT=Math.max(.08,.34/(.45+z.st));corrodeRadZone(z)}
const a=rnd()*6.283,e=Math.sqrt(rnd())*z.R;emit(z.x+Math.cos(a)*e,GY*VS+1+rnd()*8,z.z+Math.sin(a)*e,rnd()-.5,.8,rnd()-.5,3.5,2.1,3);if(rnd()<.35){const a2=rnd()*6.283,e2=rnd()*z.R;emit(z.x+Math.cos(a2)*e2,GY*VS+1+rnd()*6,z.z+Math.sin(a2)*e2,(rnd()-.5)*1.4,1.8+rnd()*2,(rnd()-.5)*1.4,2.4,1.5,3)}if(d<z.R){const a2=rnd()*6.283,e2=rnd()*30;emit(pl.x+Math.cos(a2)*e2,pl.y+rnd()*PLAYER_HEIGHT,pl.z+Math.sin(a2)*e2,rnd()-.5,.6,rnd()-.5,3,.9,3)}}
dose+=(rate-dose)*Math.min(1,dt*2);
if(AC&&dose>.02&&rnd()<(dose*50+3)*dt){const s=AC.createBufferSource();s.buffer=nbuf;const g=AC.createGain();g.gain.value=.12;s.connect(g);g.connect(AC.destination);s.start(0,rnd(),.015)}
// Radiation affects the world and visuals only; it never removes HP or respawns the player.
const rd=$('rad');rd.style.display=dose>.01?'block':'none';rd.textContent='☢ Radiation field · '+(dose*14).toFixed(1)+' Sv/h · terrain mutation active';$('vig').style.opacity=Math.min(.9,dose*1.3)}
// ---------- big world: streaming, mountains, flats, animals, minimap ----------
const coarse=matchMedia('(pointer:coarse)').matches;let VR=coarse?5:8;U.uFd.value=1.5/(VR*CS*VS*.9);let pcx=-99,pcz=-99;
function stream(f){const cx=Math.floor((pl.x-OX)/VS/CS),cz=Math.floor((pl.z-OZ)/VS/CS);if(!f&&cx===pcx&&cz===pcz)return;pcx=cx;pcz=cz;const L2=[];
for(let a=cx-VR;a<=cx+VR;a++)for(let b=cz-VR;b<=cz+VR;b++){if(a<0||b<0||a>=NCX||b>=NCZ)continue;const d=(a-cx)*(a-cx)+(b-cz)*(b-cz);if(d<=VR*VR&&!BU[a*NCZ+b])L2.push([d,a,b])}
L2.sort((p,q)=>p[0]-q[0]);for(const c of L2)dirty(c[1],c[2],1);
for(let a=0;a<NCX;a++)if(CH[a]||CG[a]){const count=Math.max(CH[a]?.length||0,CG[a]?.length||0);for(let b=0;b<count;b++){const outside=(a-cx)*(a-cx)+(b-cz)*(b-cz)>(VR+2)*(VR+2);if(outside&&(CH[a]?.[b]||CG[a]?.[b])){removeChunkMeshes(a,b);BU[a*NCZ+b]=0}}}}
function n2(x,z){const X=Math.floor(x),Z=Math.floor(z),fx=x-X,fz=z-Z,sx=fx*fx*(3-2*fx),sz=fz*fz*(3-2*fz),a=hash(X,0,Z),b=hash(X+1,0,Z),c=hash(X,0,Z+1),d=hash(X+1,0,Z+1);return a+(b-a)*sx+(c-a)*sz+(a-b-c+d)*sx*sz}
const fbm=(x,z)=>n2(x,z)*.55+n2(x*2.1,z*2.1)*.3+n2(x*4.3,z*4.3)*.15,sa=(x,y,z,id)=>{if(!get(x,y,z))sv(x,y,z,id)};
function pine(x,y,z){for(let i=0;i<4;i++)sv(x,y+i,z,24);for(let dy=0;dy<4;dy++){const r=[2,2,1,0][dy];for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(Math.abs(dx)+Math.abs(dz)<=r)sa(x+dx,y+2+dy,z+dz,25)}sa(x,y+6,z,25)}
function bld(x,z,w,d,h,c,rf,ni){const x0=vx(x-w/2),x1=vx(x+w/2)-1,z0=vz(z-d/2),z1=vz(z+d/2)-1,F=ni?1:Math.max(1,Math.round(h/6)),hh=ni?Math.max(3,Math.round(h/VS)):3*F-1,zm=(z0+z1)>>1,cor=!ni&&z1-z0>=10;
for(let X=x0;X<=x1;X++)for(let Z=z0;Z<=z1;Z++){const e=X===x0||X===x1||Z===z0||Z===z1,cr=(X===x0||X===x1)&&(Z===z0||Z===z1);sv(X,3,Z,e?c:5);
for(let y=0;y<hh;y++)sv(X,GY+y,Z,e?(y%3===1&&(X+Z)%2===0&&!cr?7:c):0);sv(X,GY+hh,Z,rf);if(h>20&&!cr&&Z===z1&&X%4<2)for(let k=1;k<F;k++)sv(X,3+3*k,Z+1,22)}
const m=(x0+x1)>>1;sv(m,GY,z1,0);sv(m,GY+1,z1,0);if(cor){sv(x0,GY,zm,0);sv(x0,GY+1,zm,0)}if(ni)return;
for(let k=1;k<F;k++)for(let X=x0+1;X<x1;X++)for(let Z=z0+1;Z<z1;Z++)sv(X,3+3*k,Z,5);
for(let k=0;k<F;k++){const fy=3+3*k,y1=fy+1,y2=fy+2;
if(cor){for(let X=x0+1;X<x1;X++)for(const zw of[zm-1,zm+1]){sv(X,y1,zw,18);sv(X,y2,zw,18)}
for(let P=x0+1;P+5<=x1;P+=5){for(let Z=z0+1;Z<z1;Z++)if(Math.abs(Z-zm)>1){sv(P,y1,Z,18);sv(P,y2,Z,18)}
for(const zw of[zm-1,zm+1]){sv(P+2,y1,zw,0);sv(P+2,y2,zw,0)}
sv(P+1,y1,z0+1,34);sv(P+3,y1,zm-2,35);sv(P+4,y1,z0+1,36);sv(P+1,y1,z1-1,34);sv(P+3,y1,zm+2,35);sv(P+4,y1,z1-1,36)}}
else{for(let X=x0+1;X<x1;X++){sv(X,y1,zm,18);sv(X,y2,zm,18)}sv(x1-2,y1,zm,0);sv(x1-2,y2,zm,0);sv(x0+1,y1,z1-1,34);sv(x0+3,y1,zm+1,35);sv(x1-1,y1,z1-1,36)}
if(k<F-1){const zs=cor?zm:z0+1,xs=x0+1+4*k;for(let i=0;i<3;i++)for(let y=fy+1;y<=fy+1+i;y++)sv(xs+i,y,zs,5);sv(xs,fy+3,zs,0);sv(xs+1,fy+3,zs,0)}}}
// ---------- world generation: NEW procedural Bydgoszcz-inspired city (1 block = 2 m, deterministic) ----------
// Original approximation (not a survey): Brda with Mill-Island canal, Opera Nova, riverside granaries, old-town core,
// panel-block east, villas, industry, forest park. Roads are an irregular grid + diagonals + roundabouts, not copied from real streets.
const zc=x=>-85+22*Math.sin(x/150+.2)+8*Math.sin(x/55+1.3),rw=x=>15+3*Math.sin(x/90),bnk=x=>zc(x)+rw(x)+3,iz=x=>zc(x)+38,
cb=x=>{const t=Math.max(0,Math.min(1,(1-Math.abs(x+20)/130)*2.2));return t*t*(3-2*t)},
sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},pkA=a=>a[Math.floor(rnd()*a.length)],
OT=[8,9,10,11,12,14,19],FO=[13,14,15],IN=[16,17],RE=[18,19,20,8],RF=[21,22,23],CARS=[34,21,22,33,36,23,35],RD=[];
const carve=(X,Z)=>{if(inb(X,3,Z)){G[gi(X,3,Z)]=0;G[gi(X,2,Z)]=6;HT[X+Z*NX]=2}},
lamp=(X,Z,f)=>{if((f||get(X,3,Z)===5)&&get(X,3,Z)&&!get(X,GY,Z)){for(let y=0;y<3;y++)sv(X,GY+y,Z,29);sv(X,GY+3,Z,32)}},
carat=(X,Z,ax,c)=>{const X2=X+(ax?1:0),Z2=Z+(ax?0:1);if(get(X,3,Z)!==4||get(X2,3,Z2)!==4||get(X,GY,Z)||get(X2,GY,Z2))return;sv(X,GY,Z,c);sv(X2,GY,Z2,c);sv(X,GY+1,Z,7)};
function free(x,z,w,d){for(let X=vx(x-w/2);X<=vx(x+w/2);X+=2)for(let Z=vz(z-d/2);Z<=vz(z+d/2);Z+=2)if(get(X,3,Z)!==1||get(X,GY,Z)||HT[X+Z*NX]>3)return false;return true}
function tree(X,Z){if(get(X,3,Z)!==1)return;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let y=GY;y<=GY+5;y++)if(get(X+a,y,Z+b))return;
for(let y=0;y<3;y++)sv(X,GY+y,Z,24);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let y=3;y<=4;y++)if(!(y===4&&a&&b))sv(X+a,GY+y,Z+b,25);sv(X,GY+5,Z,25)}
function road(ax,az,bx,bz,w,cl,pv,sw){pv=pv||4;sw=sw===undefined?3:sw;RD.push([ax,az,bx,bz,w,cl,sw]);const m=w/2+sw,dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;
for(let Z=vz(Math.min(az,bz)-m);Z<=vz(Math.max(az,bz)+m);Z++)for(let X=vx(Math.min(ax,bx)-m);X<=vx(Math.max(ax,bx)+m);X++){if(!inb(X,3,Z)||HT[X+Z*NX]>3)continue;
const px=X*VS+OX+1,pz=Z*VS+OZ+1,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/L2)),d=Math.hypot(px-ax-t*dx,pz-az-t*dz),c=get(X,3,Z);
if(d<w/2)sv(X,3,Z,pv);else if(d<m&&c!==pv&&c!==4)sv(X,3,Z,5)}}
function rbt(x,z){const rr=14;for(let Z=vz(z-rr-3);Z<=vz(z+rr+3);Z++)for(let X=vx(x-rr-3);X<=vx(x+rr+3);X++){if(!inb(X,3,Z))continue;const d=Math.hypot(X*VS+OX+1-x,Z*VS+OZ+1-z);
if(d<5)sv(X,3,Z,1);else if(d<rr)sv(X,3,Z,4);else if(d<rr+3&&get(X,3,Z)!==4)sv(X,3,Z,5)}tree(vx(x),vz(z))}
function zebra(x,z,alongZ,w){for(let a=-w/2;a<w/2;a+=2){if(Math.round(a/2)%2)continue;for(let b=0;b<4;b+=2){const X=vx(alongZ?x+a:x+b),Z=vz(alongZ?z+b:z+a);if(get(X,3,Z)===4)sv(X,3,Z,28)}}}
function gab(x,z,w,d,h,c,rf,ni){bld(x,z,w,d,h,c,rf,ni);const x0=vx(x-w/2),x1=vx(x+w/2)-1,z0=vz(z-d/2),z1=vz(z+d/2)-1,hh=ni?Math.max(3,Math.round(h/VS)):3*Math.max(1,Math.round(h/6))-1,ax=(x1-x0)>=(z1-z0),s=ni?1:2;
for(let X=x0;X<=x1;X++)for(let Z=z0;Z<=z1;Z++){const k=ax?Math.min(Z-z0,z1-Z):Math.min(X-x0,x1-X),t=Math.floor((k+1)/s);for(let y=1;y<=t;y++)sv(X,GY+hh+y,Z,rf)}}
function fence(x,z,w,d){const x0=vx(x-w/2),x1=vx(x+w/2),z0=vz(z-d/2),z1=vz(z+d/2),xm=(x0+x1)>>1,put=(X,Z)=>{if(get(X,3,Z)===1&&!get(X,GY,Z))sv(X,GY,Z,24)};
for(let X=x0;X<=x1;X++){put(X,z0);if(Math.abs(X-xm)>=2)put(X,z1)}for(let Z=z0;Z<=z1;Z++){put(x0,Z);put(x1,Z)}}
function forest(x0,x1,z0,z1,pond){if(pond){const cX=vx((x0+x1)/2),cZ=vz((z0+z1)/2),r=Math.min(10,(x1-x0)/5);for(let Z=cZ-12;Z<=cZ+12;Z++)for(let X=cX-12;X<=cX+12;X++)if(Math.hypot(X-cX,Z-cZ)<r&&get(X,3,Z)===1)carve(X,Z)}
for(let i=0,n=Math.round((x1-x0)*(z1-z0)/(pond?60:240));i<n;i++)tree(vx(x0+rnd()*(x1-x0)),vz(z0+rnd()*(z1-z0)))}
function parking(x,z,w,d){if(!free(x,z,w,d))return;fill(x-w/2,x+w/2,z-d/2,z+d/2,3,3,4);const x0=vx(x-w/2),z0=vz(z-d/2),z1=vz(z+d/2)-1;
for(let X=x0;X<vx(x+w/2);X+=3){for(let Z=z0;Z<=z1;Z++)if(Z<=z0+1||Z>=z1-1)sv(X,3,Z,28);if(rnd()<.6)carat(X+1,z0,0,pkA(CARS))}}
const dist=(cx,cz)=>cz<-150?(cx>230?'ind':'res'):Math.abs(cx)<250&&cz<300?'old':cx>=270?'panel':cx<=-260&&cz<250?'ind':cx>150&&cx<430&&cz>380?'park':(cz>300||cx<-250)?'vil':'res';
function lot(x0,x1,z0,z1){const w=x1-x0,d=z1-z0;if(w<18||d<18)return;const cx=(x0+x1)/2,cz=(z0+z1)/2,k=dist(cx,cz);
if(k==='park'){forest(x0,x1,z0,z1,1);return}
if(k==='old'){if(rnd()<.12){forest(x0,x1,z0,z1,0);return}const nx=w>50?2:1,nz=d>50?2:1;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const bw=w/nx-3,bd=d/nz-3,bx=x0+w/nx*(i+.5),by=z0+d/nz*(j+.5);if(free(bx,by,bw,bd))(rnd()<.5?gab:bld)(bx,by,bw,bd,12+rnd()*12,pkA(OT),pkA(RF),0)}}
else if(k==='panel'){for(const o of[-.25,.25]){const bw=Math.min(44,w-6);if(free(cx,cz+d*o,bw,13))bld(cx,cz+d*o,bw,13,28+rnd()*8,pkA(FO),22,0)}parking(cx,cz+(rnd()<.5?-1:1)*(d/2-6),20,8)}
else if(k==='ind'){const bw=w*.75,bd=d*.55;if(free(cx,cz,bw,bd)){bld(cx,cz,bw,bd,8+rnd()*5,pkA(IN),22,1);if(rnd()<.3)for(let y=0;y<14;y++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)sv(vx(cx+bw/2+3)+a,GY+y,vz(cz)+b,27)}parking(cx,z1-6,w*.6,8)}
else if(k==='res'){for(const[a,b]of[[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]]){const bw=Math.min(w*.42,18),bd=Math.min(d*.42,16);if(rnd()<.85&&free(cx+w*a,cz+d*b,bw,bd))(rnd()<.5?gab:bld)(cx+w*a,cz+d*b,bw,bd,8+rnd()*7,pkA(RE),pkA(RF),0)}}
else for(let px=x0+12;px<=x1-12;px+=24)for(let pz=z0+11;pz<=z1-11;pz+=22)if(free(px,pz,22,20)){gab(px,pz,10+rnd()*3,9,5.5,pkA(RE),pkA(RF),1);fence(px,pz,20,18);tree(vx(px+7),vz(pz-5))}}
function opera(x){const z=bnk(x)+26,w=54,d=32,x0=vx(x-w/2),x1=vx(x+w/2)-1,z0=vz(z-d/2),z1=vz(z+d/2)-1,hh=9;fill(x-w/2-8,x+w/2+8,z-d/2-6,z+d/2+14,3,3,5);
bld(x,z,w,d,hh*VS,33,33,1);bld(x+14,z+d/2+9,22,18,34,33,22,1);for(let X=x0+1;X<x1;X++){for(let y=1;y<=5;y++)sv(X,GY+y,z0,7);const k=Math.round(3*Math.sin(Math.PI*(X-x0)/(x1-x0)));for(let Z=z0;Z<=z1;Z++)for(let j=1;j<=k;j++)sv(X,GY+hh+j,Z,33)}
const m=(x0+x1)>>1;for(let y=0;y<3;y++)sv(m,GY+y,z0,0);for(const a of[-9,9])lamp(vx(x+a),z0-3,1)}
// Water uses a deduplicated flow frontier: surface water spreads sideways and pours down opened shafts.
const WQ=[];let WHead=0;const WQS=new Set(),WMAX=24000;
function queueWater(X,Y,Z){if(!inb(X,Y,Z)||WQ.length-WHead>=WMAX)return;const id=get(X,Y,Z);if(id!==0&&id!==6)return;const k=gi(X,Y,Z);if(WQS.has(k))return;WQS.add(k);WQ.push([X,Y,Z])}
function wscan(x0,x1,z0,z1){for(let Z=Math.max(1,z0);Z<=Math.min(NZ-2,z1);Z++)for(let X=Math.max(1,x0);X<=Math.min(NX-2,x1);X++){if(G[gi(X,2,Z)]===6){queueWater(X,2,Z);if(get(X,1,Z)===0)queueWater(X,1,Z)}else if(G[gi(X,2,Z)]===0&&(G[gi(X+1,2,Z)]===6||G[gi(X-1,2,Z)]===6||G[gi(X,2,Z+1)]===6||G[gi(X,2,Z-1)]===6))queueWater(X,2,Z)}}
function updW(){let n=0;while(WHead<WQ.length&&n++<(coarse?90:180)){const [X,Y,Z]=WQ[WHead++],key=gi(X,Y,Z);WQS.delete(key);let id=get(X,Y,Z);if(id===0){const fed=Y<2?get(X,Y+1,Z)===6:(Y===2&&(get(X+1,Y,Z)===6||get(X-1,Y,Z)===6||get(X,Y,Z+1)===6||get(X,Y,Z-1)===6));if(!fed)continue;sv(X,Y,Z,6);fixH(X,X,Z,Z);const cx=Math.floor(X/CS),cz=Math.floor(Z/CS);dirty(cx,cz);if(X%CS===0)dirty(cx-1,cz);if(X%CS===CS-1)dirty(cx+1,cz);if(Z%CS===0)dirty(cx,cz-1);if(Z%CS===CS-1)dirty(cx,cz+1);id=6;queueWater(X,Y,Z)}if(id!==6)continue;if(Y>-DEPTH+1&&get(X,Y-1,Z)===0)queueWater(X,Y-1,Z);if(Y===2)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(X+a>0&&Z+b>0&&X+a<NX-1&&Z+b<NZ-1&&get(X+a,Y,Z+b)===0)queueWater(X+a,Y,Z+b)}if(WHead>=WQ.length){WQ.length=0;WHead=0}else if(WHead>12000){WQ.splice(0,WHead);WHead=0}}
// air strikes built from rockets: carpet bombing line (m=0) or meteor shower (m=1)
function air(r,o,d,m){const t=r?new V3((r.h[0]+.5)*VS+OX,(r.h[1]+1)*VS,(r.h[2]+.5)*VS+OZ):o.clone().addScaledVector(d,60);
if(!m){const fx=new V3(d.x,0,d.z).normalize();for(let i=0;i<8;i++)mkE('rkt',t.x+fx.x*(i-3)*9,t.y+50+i*22,t.z+fx.z*(i-3)*9,new V3(0,-70,0),8,5)}
else for(let i=0;i<7;i++){const v=new V3((rnd()-.5)*.7,-1,(rnd()-.5)*.7).normalize().multiplyScalar(70),g=new V3(t.x+(rnd()-.5)*40,t.y,t.z+(rnd()-.5)*40),k=1.6+i*.35;mkE('rkt',g.x-v.x*k,g.y-v.y*k,g.z-v.z*k,v,9,7)}}
function genBydgoszcz(){G.fill(0);HT.fill(0);CORR.clear();RD.length=0;WQ.length=0;WHead=0;WQS.clear();GQ.length=0;GHead=0;GQS.clear();s_=7;
for(let y=-DEPTH;y<0;y++){const rock=y===-DEPTH?42:(y<-21?38:(y<-5?3:2));for(let z=0;z<NZ;z++){const start=gi(0,y,z);G.fill(rock,start,start+NX);}}
for(let z=0;z<NZ;z++)for(let x=0;x<NX;x++){const wx=OX+x*VS+1,wz=OZ+z*VS+1,mk=Math.max(sm(-340,-540,wz),sm(580,740,Math.abs(wx)),sm(630,725,wz));let top=3;
if(mk>0)top=Math.min(NY-3,3+Math.floor(mk*(6+fbm(wx*.005,wz*.005)*(26+mk*14))));
const dr=Math.abs(wz-zc(wx)),w=rw(wx),cwd=6*cb(wx),dc=Math.abs(wz-zc(wx)-60);let sur=top<16?1:top<26?3:33,wet=0;
if(top===3){if(dr<w||(cwd>1.5&&dc<cwd))wet=1;else if(dr<w+7||(cwd>1.5&&dc<cwd+2.5))sur=5}
for(let y=0;y<=top;y++)G[gi(x,y,z)]=y===top?sur:(top<16&&y>=top-2&&y>1?2:3);
const ox2=Math.floor(x/2),oz2=Math.floor(z/2),oreA=hash(ox2,37,oz2),oreB=hash(ox2,71,oz2),oreC=hash(ox2,113,oz2);const stampOre=(ore,topY)=>{const id=ore<.003?41:ore<.02?40:ore<.07?39:0;if(id)for(let yy=topY;yy>topY-3;yy--)G[gi(x,yy,z)]=id;};stampOre(oreA,-8);stampOre(oreB,-17);stampOre(oreC,-25);HT[x+z*NX]=Math.max(HT[x+z*NX],top);
if(wet){G[gi(x,3,z)]=0;G[gi(x,2,z)]=6;G[gi(x,1,z)]=2;HT[x+z*NX]=2}
else if(top>3&&top<24&&hash(x,7,z)<.03&&fbm(wx*.01,wz*.01)>.42)pine(x,top+1,z)}
// street network: irregular spacing, every 4th N-S street is a major bridging avenue
const xs=[],zS=[],zN=[];for(let a=-520;a<530;a+=58+rnd()*40)xs.push(a);for(let a=18;a<590;a+=58+rnd()*38)zS.push(a);for(let a=-165;a>-320;a-=56+rnd()*30)zN.push(a);
xs.forEach((x,i)=>{if(i%4===1)road(x,-325,x,600,14,1);else{road(x,zS[0],x,600,8,1);if(i%2===0)road(x,-325,x,zN[0],8,1)}});
zS.forEach((z,j)=>road(-545,z,545,z,j%3===1?13:8,1));zN.forEach(z=>road(-545,z,545,z,8,1));
road(-34,72,-330,430,12,1);road(34,72,330,350,12,1);
for(let x=-545;x<545;x+=24){const a=x+24>545?545:x+24;if(x<-290||x>=150)road(x,bnk(x)+14,a,bnk(a)+14,8,1);if(x<-100||x>=80)road(x,zc(x)-rw(x)-17,a,zc(a)-rw(a)-17,8,1)}
const RB=[[1,1],[5,4],[9,1],[13,4]].filter(p=>xs[p[0]]!==undefined&&zS[p[1]]!==undefined);for(const p of RB)rbt(xs[p[0]],zS[p[1]]);
xs.forEach((x,i)=>zS.forEach((z,j)=>{if(Math.abs(x)>330||z>340||RB.some(p=>p[0]===i&&p[1]===j))return;const wv=i%4===1?14:8,wh=j%3===1?13:8;zebra(x,z-wh/2-6,1,wv);zebra(x+wv/2+3,z,0,wh)}));
// Stary Rynek plaza with fountain (player spawn) 
fill(-34,34,2,72,3,3,5);{const cx=vx(0),cz=vz(37);for(let b=-4;b<=4;b++)for(let a=-4;a<=4;a++){const d=Math.hypot(a,b);if(d<=3)carve(cx+a,cz+b);else if(d<=4)sv(cx+a,GY,cz+b,3)}for(let y=0;y<4;y++)sv(cx,3+y,cz,3);
for(const[a,b]of[[-30,8],[30,8],[-30,66],[30,66]]){const X=vx(a),Z=vz(b);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)sv(X+i,3,Z+j,1);tree(X,Z)}}
// Wyspa Mlynska: park paths, mill complex, footbridges over the canal
for(let x=-130;x<90;x+=20)road(x,iz(x),x+20,iz(x+20),3,0,5,0);
for(let x=-120;x<90;x+=16){const X=vx(x),Z=vz(iz(x)+3);if(get(X,3,Z)===1&&!get(X,GY,Z))sv(X,GY,Z,24);if(x%48===0)lamp(vx(x),vz(iz(x)-3),1)}
for(const x of[-95,55])road(x,zc(x)+50,x,zc(x)+70,4,0,5,1.5);
gab(-72,iz(-72),30,13,13,27,23,0);gab(-30,iz(-30),22,12,16,27,23,0);gab(14,iz(14),26,13,13,27,22,0);for(let y=0;y<13;y++)sv(vx(-48),GY+y,vz(iz(-48)-8),27);
// Opera Nova on the south bank, granaries (Spichrze) on the north bank facing the island
opera(-225);for(const x of[-62,-30,2,34]){const z=zc(x)-rw(x)-8-12;gab(x,z,12,22,22,27,23,0)}
for(let cx=0;cx<xs.length-1;cx++){for(let j=0;j<zS.length-1;j++)lot(xs[cx]+10,xs[cx+1]-10,zS[j]+10,zS[j+1]-10);for(let j=0;j<zN.length-1;j++)lot(xs[cx]+10,xs[cx+1]-10,zN[j+1]+10,zN[j]-10)}
for(let i=0;i<5000;i++)tree(Math.floor(rnd()*NX),Math.floor(rnd()*NZ));
roadProps();
for(let x=-540,i=0;x<540;x+=14,i++)for(const sd of[-1,1]){const X=vx(x),Z=vz(zc(x)+sd*(rw(x)+5));if(get(X,3,Z)===5&&!get(X,GY,Z)){if(i%3===0)lamp(X,Z);else sv(X,GY,Z,24)}}
makeDeepWorld();
buildMap()}
function gen(){
 const defs=window.BLOCK_MAPS||{},spec=defs[selectedMap]||defs.bydgoszcz;
 currentMapMeta=spec||{id:'bydgoszcz',name:'Bydgoszcz',layout:'bydgoszcz'};
 if(!spec||spec.layout==='bydgoszcz')genBydgoszcz();else genCustomMap(spec);
 $('mapSubtitle').textContent='Current map: '+currentMapMeta.name;
 $('mapSelect').value=currentMapMeta.id;
 $('gameTitle').textContent=(currentMapMeta.name+' BLOCKS').toUpperCase();
}
function nearestStreetDistance(v,spacing){return Math.abs(v-Math.round(v/spacing)*spacing)}
function mapWater(spec,wx,wz){
 const rule=spec.waterRule;
 if(rule==='losAngelesCoast')return wz>625+Math.sin(wx/82)*24||wx<-766;
 if(rule==='otwockRiver')return Math.abs(wx-(590+Math.sin(wz/115)*24))<18;
 if(rule==='moscowRiver')return Math.abs(wz-(-105+Math.sin(wx/128)*34))<19&&Math.abs(wx)<680;
 if(rule==='tokyoRiver')return Math.abs(wx-(515+Math.sin(wz/90)*28))<23||wz>710+Math.sin(wx/100)*15;
 if(rule==='newYorkRivers')return (Math.abs(wx)>288&&Math.abs(wx)<365)||wx<-765||wx>770;
 return false;
}
function mapParkAt(spec,wx,wz){return (spec.parks||[]).some(p=>Math.abs(wx-p.x)<p.w/2&&Math.abs(wz-p.z)<p.d/2)}
function mapReservedSite(spec,wx,wz){
 const r=spec.landmark;
 if(r==='otwock')return (Math.abs(wz-105)<33&&wx>-215&&wx<340)||(Math.abs(wx+245)<100&&Math.abs(wz-105)<100);
 if(r==='los_santos')return (Math.abs(wx-335)<78&&Math.abs(wz+360)<60)||(Math.abs(wx)<80&&Math.abs(wz-90)<75);
 if(r==='moscow')return Math.abs(wx)<100&&Math.abs(wz-205)<95;
 if(r==='tokyo')return (Math.abs(wx-45)<45&&Math.abs(wz-105)<48)||(Math.abs(wz-205)<24&&Math.abs(wx)<470);
 if(r==='new_york')return (Math.abs(wx)<100&&Math.abs(wz-300)<105)||(Math.abs(wx-100)<50&&Math.abs(wz-10)<55)||(Math.abs(wx+435)<50&&Math.abs(wz-210)<60);
 return false;
}
function mapRoad(spec,wx,wz){
 if(spec.layout==='radial'){
  const dx=wx-spec.centerX,dz=wz-spec.centerZ,rr=Math.hypot(dx,dz),ang=Math.atan2(dz,dx),ring=Math.abs(rr-Math.round(rr/spec.ringSpacing)*spec.ringSpacing);
  const n=spec.spokes||8,step=Math.PI*2/n,delta=Math.abs(Math.atan2(Math.sin(ang/1),Math.cos(ang/1)));
  let spokeDist=Infinity;for(let i=0;i<n;i++){const a=i*step;spokeDist=Math.min(spokeDist,Math.abs(Math.sin(ang-a))*rr)}
  return {road:ring<spec.roadWidth/2||spokeDist<spec.roadWidth/2,side:ring<spec.roadWidth/2+4||spokeDist<spec.roadWidth/2+4,dx:nearestStreetDistance(wx,spec.gridX),dz:nearestStreetDistance(wz,spec.gridZ)};
 }
 const dx=nearestStreetDistance(wx,spec.gridX),dz=nearestStreetDistance(wz,spec.gridZ),half=spec.roadWidth/2;
 return {road:dx<half||dz<half,side:dx<half+4||dz<half+4,dx,dz};
}
function mapLotFree(wx,wz,w,d){
 const x0=vx(wx-w/2)+1,x1=vx(wx+w/2)-1,z0=vz(wz-d/2)+1,z1=vz(wz+d/2)-1;
 for(let X=x0;X<=x1;X+=2)for(let Z=z0;Z<=z1;Z+=2){if(!inb(X,GY,Z)||HT[X+Z*NX]>3)return false;const id=get(X,3,Z);if(id===4||id===5||id===6||id===28||id===29)return false;if(get(X,GY,Z))return false;}
 return true;
}
function mapBuilding(wx,wz,w,d,levels,facade,roof,force=false){
 const x0=Math.max(1,vx(wx-w/2)),x1=Math.min(NX-2,vx(wx+w/2)-1),z0=Math.max(1,vz(wz-d/2)),z1=Math.min(NZ-2,vz(wz+d/2)-1);
 if(!force&&!mapLotFree(wx,wz,w,d))return false;
 if(x1-x0<3||z1-z0<3)return false;
 for(let X=x0;X<=x1;X++)for(let Z=z0;Z<=z1;Z++){
  const edge=X===x0||X===x1||Z===z0||Z===z1;
  sv(X,3,Z,edge?facade:5);
  for(let y=0;y<levels;y++){
   const windowSlot=edge&&y%3===1&&((X*3+Z*5)%6<3);
   sv(X,GY+y,Z,edge?(windowSlot?7:facade):0);
  }
  sv(X,GY+levels,Z,roof);
 }
 // Roof hardware gives tall blocks a more readable silhouette without separate draw calls.
 if(levels>=13){const mx=(x0+x1)>>1,mz=(z0+z1)>>1;for(let y=GY+levels+1;y<GY+levels+Math.min(4,Math.ceil(levels/8));y++)sv(mx,y,mz,facade)}
 return true;
}
function mapFill(wx0,wx1,wz0,wz1,y0,y1,id){if(wx1-wx0<VS)wx1=wx0+VS;if(wz1-wz0<VS)wz1=wz0+VS;fill(wx0,wx1,wz0,wz1,y0,y1,id)}
function mapDomes(cx,cz,baseY,bodyId,domeId){
 for(let X=-7;X<=7;X++)for(let Z=-7;Z<=7;Z++)if(X*X+Z*Z<=49){sv(vx(cx)+X,baseY,vz(cz)+Z,bodyId);sv(vx(cx)+X,baseY+1,vz(cz)+Z,bodyId)}
 for(let y=0;y<5;y++){const r=4-y;for(let X=-r;X<=r;X++)for(let Z=-r;Z<=r;Z++)if(X*X+Z*Z<=r*r)sv(vx(cx)+X,baseY+2+y,vz(cz)+Z,domeId)}
 sv(vx(cx),baseY+7,vz(cz),32);
}
function buildMapLandmarks(spec){
 const id=spec.landmark;
 if(id==='otwock'){
  // Railway, sleepers, platforms and a low station building.
  for(let wx=-220;wx<345;wx+=2){const X=vx(wx),Z=vz(105);sv(X,3,Z,29);sv(X,3,Z+3,29);if(Math.floor((wx+220)/8)%2===0){sv(X,3,Z-1,28);sv(X,3,Z+4,28)}}
  mapFill(-150,255,75,83,3,3,5);mapBuilding(150,80,78,24,5,18,22,true);
  mapFill(-18,18,165,169,3,3,4);for(let i=0;i<9;i++){const x=-16+i*4;mapBuilding(x,181,6,5,2,24,25,true)}
 }
 else if(id==='los_santos'){
  // Hollywood-style hillside sign and a film-lot / downtown cluster.
  const hx=vx(335),hz=vz(-360);for(let i=0;i<9;i++){mapFill(300+i*8,305+i*8,-364,-360,Math.max(3,HT[hx+hz*NX]+5),Math.max(3,HT[hx+hz*NX]+13),33)}
  mapBuilding(-35,85,90,54,35,18,22,true);mapBuilding(45,95,28,28,42,13,18,true);mapBuilding(88,70,30,24,29,4,33,true);
  mapFill(-65,95,150,154,3,3,5);for(let x=-58;x<92;x+=18)mapBuilding(x,170,8,8,3,18,33,true);
 }
 else if(id==='moscow'){
  // Kremlin-like red walls around a square, towers and colourful onion domes.
  mapFill(-73,-68,155,245,4,10,26);mapFill(68,73,155,245,4,10,26);mapFill(-68,68,155,160,4,10,26);mapFill(-68,68,240,245,4,10,26);
  for(const [x,z] of [[-55,172],[52,172],[-55,225],[52,225]]){mapBuilding(x,z,12,12,13,26,32,true);mapDomes(x,z,18,18,26)}
  mapBuilding(0,202,42,34,12,18,26,true);mapDomes(0,202,17,18,32);
 }
 else if(id==='tokyo'){
  // Layered pagoda, torii gate and overhead rail line on pylons.
  mapBuilding(45,105,35,35,7,35,22,true);
  for(let floor=0;floor<4;floor++){const half=11-floor*2,y=GY+7+floor*4;mapFill(45-half*2,45+half*2,105-half*2,105+half*2,y,y,35);mapFill(45-half*2-3,45+half*2+3,105-half*2-2,105-half*2,y+1,y+1,22);}
  for(const x of [-6,6])mapFill(x-2,x+2,55,57,3,13,23);mapFill(-22,22,54,58,13,15,23);
  for(let wx=-450;wx<455;wx+=2){const X=vx(wx);for(const dx of[-2,2])mapFill(wx+dx,wx+dx+1,200,202,3,18,22);mapFill(wx,wx+2,200,202,19,20,29)}
 }
 else if(id==='new_york'){
  // Central park lawns, a tall landmark tower and a waterfront statue.
  mapFill(-38,38,0,160,3,3,1);mapFill(-18,18,20,135,3,3,5);
  mapBuilding(100,10,24,24,41,18,33,true);mapBuilding(-435,210,24,24,8,18,22,true);
  mapFill(-442,-428,204,218,12,25,33);mapFill(-456,-414,211,213,10,12,33);mapFill(-438,-432,194,198,3,10,18);
  mapFill(-435,-435,210,210,26,31,32);
  // Bridge decks over both rivers.
  for(const zz of [-320,-120,80,280,480]){mapFill(-390,390,zz-5,zz+5,5,5,29);for(let x=-390;x<=390;x+=18)mapFill(x,x+2,zz-7,zz+7,4,7,22)}
 }
}
function genCustomMap(spec){
 G.fill(0);HT.fill(0);CORR.clear();RD.length=0;WQ.length=0;WHead=0;WQS.clear();GQ.length=0;GHead=0;GQS.clear();STRUCT_HOLD.clear();s_=spec.seed||7;
 for(let y=-DEPTH;y<0;y++){const rock=y===-DEPTH?42:(y<-21?38:(y<-5?3:2));for(let z=0;z<NZ;z++){const start=gi(0,y,z);G.fill(rock,start,start+NX)}}
 const cx=spec.centerX||0,cz=spec.centerZ||0,hx=spec.halfX||500,hz=spec.halfZ||420;
 for(let z=0;z<NZ;z++)for(let x=0;x<NX;x++){
  const wx=OX+x*VS+1,wz=OZ+z*VS+1,urban=Math.abs(wx-cx)<hx&&Math.abs(wz-cz)<hz,park=mapParkAt(spec,wx,wz);
  const noise=fbm(wx*.004,wz*.004);let top=3;
  if(spec.hillMode==='losangeles'&&(wz<-235||Math.abs(wx)>585)){const north=Math.max(0,Math.min(1,(-wz-210)/330)),east=Math.max(0,Math.min(1,(Math.abs(wx)-550)/220));top=3+Math.floor(Math.max(north,east)*(6+noise*(spec.hillMax||30)))}
  else if(!urban&&spec.hillMode==='woodland')top=3+Math.floor(noise*(spec.hillMax||8)*(0.3+Math.min(1,Math.max(0,Math.abs(wx)-350)/360)));
  else if(!urban&&spec.hillMode==='rolling')top=3+Math.floor(noise*(spec.hillMax||5));
  else if(!urban&&spec.hillMode==='flat')top=3+Math.floor(noise*(spec.hillMax||1));
  top=Math.max(3,Math.min(NY-5,top));
  const rd=(urban&&!park&&top===3)?mapRoad(spec,wx,wz):{road:false,side:false,dx:99,dz:99};
  let wet=mapWater(spec,wx,wz);
  const bridge=wet&&urban&&rd.road&&((spec.waterRule==='newYorkRivers'&&[-320,-120,80,280,480].some(zz=>Math.abs(wz-zz)<11))||(spec.waterRule==='tokyoRiver'&&rd.road)||(spec.waterRule==='moscowRiver'&&rd.road)||(spec.waterRule==='otwockRiver'&&rd.road));
  if(bridge)wet=false;
  if(wet){G[gi(x,1,z)]=2;G[gi(x,2,z)]=6;G[gi(x,3,z)]=0;HT[x+z*NX]=2;continue}
  const surface=1;
  for(let y=0;y<=top;y++)G[gi(x,y,z)]=y===top?surface:(y>=top-2?2:3);
  HT[x+z*NX]=top;
  if(urban&&!park&&top===3){
   if(rd.road){const laneMark=spec.layout==='radial'?false:(rd.dz<1.4&&rd.dx>spec.roadWidth/2+2&&Math.floor((wz+620)/16)%3===0);G[gi(x,3,z)]=laneMark?28:4}
   else if(rd.side)G[gi(x,3,z)]=5;
  }
  if(!urban&&top>3&&noise>.86&&rnd()<.0025)G[gi(x,top,z)]=1;
 }
 // Vegetation is seeded outside the dense street grid and inside named green spaces.
 const treeAttempts=spec.treeCount||1000;
 for(let i=0;i<treeAttempts;i++){const X=Math.floor(rnd()*NX),Z=Math.floor(rnd()*NZ),wx=OX+X*VS+1,wz=OZ+Z*VS+1,urban=Math.abs(wx-cx)<hx&&Math.abs(wz-cz)<hz,park=mapParkAt(spec,wx,wz);if(urban&&!park&&rnd()>.035)continue;tree(X,Z)}
 // Procedural neighbourhood blocks; reserves keep each map's landmark area readable.
 const sx=spec.lotX||spec.gridX||80,sz=spec.lotZ||spec.gridZ||80;
 for(let wx=Math.ceil((cx-hx+sx/2)/sx)*sx;wx<cx+hx-sx/2;wx+=sx){
  for(let wz=Math.ceil((cz-hz+sz/2)/sz)*sz;wz<cz+hz-sz/2;wz+=sz){
   if(mapParkAt(spec,wx,wz)||mapReservedSite(spec,wx,wz))continue;
   const radial=Math.hypot(wx-cx,wz-cz),dense=radial<(spec.downtownRadius||150),density=spec.density||.7;
   if(rnd()>density)continue;
   const minH=spec.minHeight||4,maxH=spec.maxHeight||16;
   let levels=dense?(spec.downtownMin||minH)+rnd()*Math.max(1,maxH-(spec.downtownMin||minH)):minH+rnd()*Math.max(1,(maxH-minH)*.45);
   levels=Math.max(3,Math.round(levels));
   const w=Math.min(sx-(spec.roadWidth||8)-10,(spec.minW||18)+rnd()*((spec.maxW||36)-(spec.minW||18)));
   const d=Math.min(sz-(spec.roadWidth||8)-10,(spec.minD||16)+rnd()*((spec.maxD||30)-(spec.minD||16)));
   const facades=spec.facades||[3,13,18,22],roofs=spec.roofs||[18,22,33];
   mapBuilding(wx+(rnd()-.5)*5,wz+(rnd()-.5)*5,w,d,levels,pkA(facades),pkA(roofs),false);
  }
 }
 buildMapLandmarks(spec);
 buildMap();
}
function carveCavePath(sx,sz,steps,heading,seed){let cx=sx,cz=sz,ang=heading,cy=-8;for(let i=0;i<steps;i++){
 if(i%11===0){ang+=(rnd()-.5)*.72;cy=Math.max(-24,Math.min(-6,cy+(rnd()-.5)*3.4))}
 cx+=Math.cos(ang)*.92;cz+=Math.sin(ang)*.92;
 const room=(i%37<5)?1.45:1,rad=(2.1+rnd()*.6)*room;
 for(let y=Math.max(-DEPTH+1,Math.floor(cy-3.6*room));y<=Math.min(-1,Math.ceil(cy+3.6*room));y++)
  for(let z=Math.max(1,Math.floor(cz-rad-1));z<=Math.min(NZ-2,Math.ceil(cz+rad+1));z++)
   for(let x=Math.max(1,Math.floor(cx-rad-1));x<=Math.min(NX-2,Math.ceil(cx+rad+1));x++){
    const dx=x-cx,dz=z-cz,dy=(y-cy)*.88;if(dx*dx+dz*dz+dy*dy<rad*rad&&G[gi(x,y,z)]!==42)G[gi(x,y,z)]=0;
   }
}}
function makeDeepWorld(){
 const entrances=[[-625,470,.42,155], [625,665,2.55,165], [665,-430,-.7,145]];
 for(const [wx,wz,ang,len] of entrances){const sx=vx(wx),sz=vz(wz);if(sx<4||sz<4||sx>=NX-4||sz>=NZ-4)continue;const top=Math.min(NY-3,HT[sx+sz*NX]||3);
  // A walk-in vertical mine shaft joins the natural cave network beneath the city outskirts.
  for(let y=-12;y<=top+1;y++)for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(inb(sx+dx,y,sz+dz))G[gi(sx+dx,y,sz+dz)]=0;
  // Rough wooden support posts around the shaft are deliberately blocky, Minecraft-style.
  for(let y=-10;y<=top;y++){if(y%4===0){sv(sx-2,y,sz,24);sv(sx+2,y,sz,24);sv(sx,y,sz-2,24);sv(sx,y,sz+2,24);}if(y%8===0){sv(sx-2,y,sz-1,24);sv(sx+2,y,sz+1,24);}}
  if(top>=0){sv(sx+2,Math.max(0,top-1),sz,32);sv(sx-2,Math.max(0,top-1),sz,32)}
  carveCavePath(sx,sz,len,ang,wx+wz);
 }
}
function roadProps(){for(const[ax,az,bx,bz,w,cl,sw]of RD){const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux,alx=Math.abs(ux)>Math.abs(uz);
for(let s=0;s<L;s+=2){const px=ax+ux*s,pz=az+uz*s,X=vx(px),Z=vz(pz),at=(o,sd)=>[vx(px+nx*o*sd),vz(pz+nz*o*sd)];
if(sw)for(const sd of[-1,1]){const[rx,rz]=at(w/2+sw-1,sd);if(get(rx,2,rz)===6&&get(rx,3,rz)===5&&!get(rx,GY,rz))sv(rx,GY,rz,29)}
if(!cl)continue;
if(Math.floor(s/5)%2===0&&get(X,3,Z)===4){const a=at(w/2+1.5,1),b=at(w/2+1.5,-1),ga=get(a[0],3,a[1]),gb=get(b[0],3,b[1]);if(ga!==4&&gb!==4&&ga!==28&&gb!==28)sv(X,3,Z,28)}
const sd=Math.floor(s/24)%2?1:-1;
if(s%24===0){const p=at(w/2+1.5,sd);lamp(p[0],p[1])}
if(s%96===48){const p=at(w/2+1.5,-sd);if(get(p[0],3,p[1])===5&&!get(p[0],GY,p[1])){sv(p[0],GY,p[1],29);sv(p[0],GY+1,p[1],29);sv(p[0],GY+2,p[1],34)}}
if(s%150===74&&w>=13){const p=at(w/2+1.5,sd);let ok=1;for(let i=-1;i<=1;i++)if(get(p[0]+(alx?i:0),3,p[1]+(alx?0:i))!==5||get(p[0]+(alx?i:0),GY,p[1]+(alx?0:i)))ok=0;
if(ok)for(let i=-1;i<=1;i++){const X2=p[0]+(alx?i:0),Z2=p[1]+(alx?0:i);if(i)sv(X2,GY,Z2,29);else sv(X2,GY,Z2,24);sv(X2,GY+1,Z2,i?29:0);sv(X2,GY+2,Z2,7)}}
if(s%30===14&&w<=14&&rnd()<.45){const q=at(w/2-1.5,rnd()<.5?-1:1);carat(q[0],q[1],alx,pkA(CARS))}}}}
// keep height map + minimap in sync with destruction/placement
function mapUpd(x0,x1,z0,z1){const g=MP.getContext('2d'),im=g.createImageData(1,1);for(let v=Math.ceil(z0/4);v<=Math.floor(z1/4);v++)for(let u=Math.ceil(x0/4);u<=Math.floor(x1/4);u++){if(u>=MP.width||v>=MP.height)continue;const X=u*4,Z=v*4,t=HT[X+Z*NX],c=PC[G[gi(X,t,Z)]||1],s=.65+.35*Math.min(1,t/30);im.data[0]=c[0]*255*s;im.data[1]=c[1]*255*s;im.data[2]=c[2]*255*s;im.data[3]=255;g.putImageData(im,u,v)}}
function fixH(x0,x1,z0,z1){x0=Math.max(0,x0);z0=Math.max(0,z0);x1=Math.min(NX-1,x1);z1=Math.min(NZ-1,z1);for(let Z=z0;Z<=z1;Z++)for(let X=x0;X<=x1;X++){let y=HT[X+Z*NX];while(y>0&&!G[gi(X,y,Z)])y--;HT[X+Z*NX]=y}mapUpd(x0,x1,z0,z1)}
const MP=document.createElement('canvas');MP.width=Math.ceil(NX/4);MP.height=Math.ceil(NZ/4);
function buildMap(){const g=MP.getContext('2d'),im=g.createImageData(MP.width,MP.height);for(let v=0;v<MP.height;v++)for(let u=0;u<MP.width;u++){const X=u*4,Z=v*4,t=HT[X+Z*NX],id=G[gi(X,t,Z)]||1,c=PC[id],s=.65+.35*Math.min(1,t/30),o=(v*MP.width+u)*4;im.data[o]=c[0]*255*s;im.data[o+1]=c[1]*255*s;im.data[o+2]=c[2]*255*s;im.data[o+3]=255}g.putImageData(im,0,0)}
const mmx=$('mm').getContext('2d');
function drawMM(){const g=mmx,cY=Math.cos(yaw),sY=Math.sin(yaw),u0=(pl.x-OX)/8,v0=(pl.z-OZ)/8,a=-cY*4,b=-sY*4,c=sY*4,d=-cY*4;g.setTransform(1,0,0,1,0,0);g.fillStyle='#1b2430';g.fillRect(0,0,110,110);g.setTransform(a,b,c,d,55-(a*u0+c*v0),55-(b*u0+d*v0));g.imageSmoothingEnabled=false;g.drawImage(MP,0,0);g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.moveTo(55,46);g.lineTo(60,62);g.lineTo(50,62);g.closePath();g.fill();g.stroke()}
function mkAnimal(x,z,h){const t=Math.floor(rnd()*4),P_=[[0xeeeeee,0x222222,1,.55],[0xf4f4ee,0x333333,.8,.4],[0xf0a0a8,0xe08088,.75,.35],[0xa0703a,0x7a5228,1.1,.9]][t],g=new THREE.Group(),s=P_[2],lh=P_[3];
nbox(.7*s,.6*s,1.3*s,P_[0],0,lh+.3*s,0,g);if(t===0)nbox(.72*s,.3*s,.5*s,0x222222,0,lh+.4*s,.2*s,g);nbox(.4*s,.4*s,.45*s,P_[1],0,lh+.55*s,.85*s,g);
const mk=(lx,lz)=>nlimb(.2*s,lh,.2*s,P_[1],lx*s,lh,lz*s,g),L=mk(-.25,.45),R_=mk(.25,.45),AL=mk(-.25,-.45),AR=mk(.25,-.45);
scene.add(g);NPCS.push({g,x,y:h,z,a:rnd()*6.283,sp:.9+rnd()*.9,ph:0,flee:0,hp:1,turn:2+rnd()*4,L,R:R_,AL,AR,vx:0,vy:0,vz:0,fl:0,sh:P_[0],sk:P_[1],an:1})}
function mkBird(x,z,y){const g=new THREE.Group();nbox(.3,.25,.7,0x222222,0,0,0,g);nbox(.2,.2,.25,0x222222,0,.05,.45,g);
const w=sx=>{const p=new THREE.Group();p.position.set(sx*.12,.05,0);nbox(.9,.05,.4,0x333333,sx*.45,0,0,p);g.add(p);return p},AL=w(-1),AR=w(1),a=rnd()*6.283,rad=20+rnd()*40;
scene.add(g);NPCS.push({g,x,y,z,bird:1,cx:x,cz:z,rad,a,by:y,ph:rnd()*6,AL,AR,L:AL,R:AR,hp:1,vx:0,vy:0,vz:0,sh:0x222222,sk:0x333333,flee:0,fl:0})}
function spawnN(){let np=0,na=0,nb=0;for(const n of NPCS){if(n.bird)nb++;else if(n.an)na++;else np++}
const TP=coarse?40:70,TA=coarse?18:34,TB=coarse?7:14,k=np<TP&&(rnd()<.6||(na>=TA&&nb>=TB))?0:na<TA&&(rnd()<.7||nb>=TB)?1:nb<TB?2:-1;if(k<0)return;
const a=rnd()*6.283,d=(k===0?40:60)+rnd()*200;let px=pl.x+Math.cos(a)*d,pz=pl.z+Math.sin(a)*d;
if(k===0){const SX=Math.floor((px-OX)/VS),SZ=Math.floor((pz-OZ)/VS);if(get(SX,3,SZ)!==5||get(SX,GY,SZ))return;const h=gh(px,GY*VS,pz);if(h<GY*VS-.1||h>GY*VS+.5)return;spawnP(px,pz,h);return}
const X=Math.floor((px-OX)/VS),Z=Math.floor((pz-OZ)/VS);if(X<0||Z<0||X>=NX||Z>=NZ)return;const top=HT[X+Z*NX];
if(k===2){mkBird(px,pz,(top+1)*VS+20+rnd()*25);return}
const id=get(X,top,Z);if(id!==1&&id!==37)return;if(!(pz<-300||Math.abs(px)>560||pz>610||(px>150&&px<430&&pz>380&&pz<610)))return;mkAnimal(px,pz,(top+1)*VS)}
let tod=15,T=0,last=0;
function tick(dt){T+=dt;cd-=dt;
const ix=Math.max(-1,Math.min(1,J.x+(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0))),iy=Math.max(-1,Math.min(1,J.y+(K.w||K.arrowup?1:0)-(K.s||K.arrowdown?1:0))),doJump=jumpQueued;jumpQueued=false;
const f=[-Math.sin(yaw),-Math.cos(yaw)],r=[Math.cos(yaw),-Math.sin(yaw)],waterAt=(yy)=>get(Math.floor((pl.x-OX)/VS),Math.floor(yy/VS),Math.floor((pl.z-OZ)/VS))===6,inW=waterAt(pl.y+.2)||waterAt(pl.y+PLAYER_HEIGHT*.48)||waterAt(pl.y+PLAYER_EYE);
const sp=(pl.fly?(K.shift?36:15):(K.shift?10:6))*(inW?.5:1),tx=(f[0]*iy+r[0]*ix)*sp,tz=(f[1]*iy+r[1]*ix)*sp,k=Math.min(1,dt*(pl.fly||pl.og?12:3));
pl.vx+=(tx-pl.vx)*k;pl.vz+=(tz-pl.vz)*k;
if(pl.fly){pl.og=false;const ty=((K[' ']?1:0)-(K.c||(K.shift&&!K.w&&!K.s&&!K.a&&!K.d)?1:0))*sp*.8;pl.vy+=(ty-pl.vy)*Math.min(1,dt*8)}else{pl.vy-= (inW?3.2:30)*dt;if(inW){pl.vx*=Math.max(0,1-dt*.9);pl.vz*=Math.max(0,1-dt*.9);if(!K[' ']&&pl.vy< -2)pl.vy=-2}const gr=grounded(pl.x,pl.y,pl.z);pl.og=gr;pl.cy=gr?.12:pl.cy-dt;if(doJump&&(pl.cy>0||inW)){pl.vy=inW?6.4:13.5;pl.cy=0}}
let nx=pl.x+pl.vx*dt;if(!col(nx,pl.y,pl.z))pl.x=nx;else{if(pl.og&&(ix||iy)&&!col(nx,pl.y+VS+.05,pl.z)&&!col(pl.x,pl.y+VS+.05,pl.z))pl.vy=13.5;pl.vx=0}let nz=pl.z+pl.vz*dt;if(!col(pl.x,pl.y,nz))pl.z=nz;else{if(pl.og&&(ix||iy)&&!col(pl.x,pl.y+VS+.05,nz)&&!col(pl.x,pl.y+VS+.05,pl.z))pl.vy=13.5;pl.vz=0}
let ny=pl.y+pl.vy*dt;if(!col(pl.x,ny,pl.z))pl.y=ny;else{if(pl.vy<0){const fy=Math.floor((ny-1e-4)/VS);pl.y=(fy+1)*VS+.001}else pl.y=Math.max(pl.y,ny);pl.vy=0}
if(pl.y<(-DEPTH*VS-8)||pl.x<-780||pl.x>780||pl.z<-550||pl.z>730){pl.x=0;pl.z=10;pl.y=GY*VS+.01;pl.vx=pl.vy=pl.vz=0}
if((fireH&&cd<=0)||fireQ){fireQ=0;if(cd<=0)use()}
updE(dt);processBlastJobs();updX(dt);updN(dt);updF(dt);updR(dt);updP(dt);updD(dt);updBlockGravity();updFallingBlocks(dt);updW();stream();const t0=performance.now();while(DQ.length&&performance.now()-t0<(coarse?5:9)){const c=DQ.shift();dqs.delete(c[0]*100+c[1]);if(!BU[c[0]*NCZ+c[1]]&&(c[0]-pcx)*(c[0]-pcx)+(c[1]-pcz)*(c[1]-pcz)>(VR+2)*(VR+2))continue;meshChunk(c[0],c[1])}
// environment
const a=(tod-6)/24*6.2832,s=Math.sin(a),day=Math.max(0,Math.min(1,(s+.1)/.45));U.uSun.value.set(Math.cos(a)*.9,s,.3).normalize();dust=Math.max(0,dust-dt/90);const dy=day*(1-.5*dust);U.uDay.value=dy;U.uT.value=T%1000;
U.uFog.value.setRGB(.03+.67*dy,.04+.76*dy,.08+.82*dy).lerp(DC,dust*.6);R.setClearColor(U.uFog.value);amb.intensity=.15+.45*day;sunL.intensity=Math.max(0,s)*.9;sunL.position.copy(U.uSun.value);
// camera
shake=Math.max(0,shake-dt*1.6);flashA=Math.max(0,flashA-dt*1.3);$('fl').style.opacity=flashA;
updCam(dt);drawMM()}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;
 if(impactFrames>0&&!menuOpen){impactFrames--;R.render(scene,cam);return}
 if(impactFade>0){impactFade=Math.max(0,impactFade-dt*7.5);$('impact').style.opacity=String(Math.min(.9,impactFade*5.8))}else $('impact').style.opacity='0';
 slow=Math.min(1,slow+dt*.5);if(menuOpen)updCam(0);else tick(dt*slow);R.render(scene,cam)}
setTimeout(()=>{try{gen();stream(true);for(let i=0;i<70&&DQ.length;i++){const c=DQ.shift();dqs.delete(c[0]*100+c[1]);meshChunk(c[0],c[1])}applyQuality(qi,false);size();pick(2);$('load').style.display='none';started=true;openMenu(true);last=performance.now();requestAnimationFrame(frame)}catch(e){fail(String(e))}},60);
