
(()=>{
"use strict";
const W=360,H=640,R=11,BY=H-110,MIND=6,MAXD=W/2-R-6,FS=330,TAU=Math.PI*2;
const FONT="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
const CY="#3be8ff",PK="#ff4fd8",GD="#ffd84a",RD="#ff3b5c",VI="#a58bff";
const CL=[CY,GD,"#c9c4f0"],NM=["Perfect","Good","Okay"];
const $=id=>document.getElementById(id);
const cv=$("c"),ctx=cv.getContext("2d"),wrap=$("wrap"),ov=$("ov"),stage=$("stage");
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,k)=>a+(b-a)*k;
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ================= chart model ================= */
const KEY="twinbeam-chart-v1";
let chart=null,beats=M.b.slice();
function setBeats(){const g=(chart&&chart.go||0)/1000;beats=M.b.map(v=>v+g);}

function sane(c){
  if(!c||typeof c!=="object")return null;
  const num=v=>typeof v==="number"&&isFinite(v);
  const notes=(Array.isArray(c.notes)?c.notes:[]).filter(o=>o&&num(o.t)&&num(o.d)&&num(o.x))
    .map(o=>({t:Math.max(0,o.t),d:clamp(o.d,MIND,MAXD),x:o.x}));
  const hz=(Array.isArray(c.hz)?c.hz:[]).filter(o=>o&&num(o.t)&&num(o.x)&&num(o.s))
    .map(o=>({t:Math.max(0,o.t),x:o.x,s:clamp(o.s,5,45)}));
  notes.sort((a,b)=>a.t-b.t);hz.sort((a,b)=>a.t-b.t);
  for(const n of notes)n.x=clamp(n.x,W/2-n.d,W/2+n.d);
  return{v:1,d0:clamp(num(c.d0)?c.d0:90,MIND,MAXD),go:num(c.go)?c.go:0,notes,hz};
}
/* twin spread that perfect play would have at time t */
function dAt(ch,t){
  const n=ch.notes;let lo=0,hi=n.length-1,r=-1;
  while(lo<=hi){const m=(lo+hi)>>1;if(n[m].t<=t){r=m;lo=m+1}else hi=m-1}
  return r<0?ch.d0:n[r].d;
}
function hitTest(h,y,d){
  for(const ox of [W/2-d,W/2+d]){
    const cx=Math.max(h.x-h.s+1.5,Math.min(ox,h.x+h.s-1.5));
    const cy=Math.max(y-h.s+1.5,Math.min(BY,y+h.s-1.5));
    if((ox-cx)*(ox-cx)+(BY-cy)*(BY-cy)<(R-2)*(R-2))return true;
  }
  return false;
}
/* 2 = hits the twins even with perfect timing, 1 = only if a click is ~90 ms early or late, 0 = safe */
function hzLevel(ch,h){
  const half=(h.s+R+3)/FS;let lvl=0;
  for(let tt=h.t-half;tt<=h.t+half;tt+=.004){
    const y=BY-(h.t-tt)*FS;
    if(hitTest(h,y,dAt(ch,tt)))return 2;
    if(!lvl&&(hitTest(h,y,dAt(ch,tt-.09))||hitTest(h,y,dAt(ch,tt+.09))))lvl=1;
  }
  return lvl;
}
/* find a free x for a block; keeps current spot if it is already safe */
function relocate(ch,h,rnd,maxLvl){
  if(hzLevel(ch,h)<=maxLvl)return true;
  const x0=h.x;let bestX=h.x,bestL=9;
  for(let k=0;k<160;k++){
    h.x=Math.round(h.s+rnd()*(W-2*h.s));
    const l=hzLevel(ch,h);
    if(l<bestL){bestL=l;bestX=h.x;}
    if(l<=maxLvl)return true;
  }
  h.x=bestL<9?bestX:x0;return bestL<=maxLvl;
}
function buildDefault(){
  let s=20261220;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const notes=M.g.map((t,i)=>{
    const d=clamp(Math.round(78+Math.sin(i*.42)*38+((i&1)?22:-22)+(r()-.5)*30),24,MAXD);
    return{t,d,x:Math.round(W/2+(r()*2-1)*d*.7)};
  });
  const hz=M.h.map(t=>({t,s:Math.round(11+r()*9),x:W/2}));
  const ch={d0:90,go:0,notes,hz};
  for(const h of hz)relocate(ch,h,r,0)||relocate(ch,h,r,1);
  return sane(ch);
}
{
  let c=null;try{c=sane(JSON.parse(store.get(KEY)||"null"))}catch(e){}
  chart=c&&(c.notes.length||c.hz.length)?c:buildDefault();
  setBeats();
}
function saveChart(){store.set(KEY,JSON.stringify(chart));}

/* beat snapping */
let snapDiv=1;
function snapT(t){
  if(!snapDiv)return Math.max(0,Math.round(t*1000)/1000);
  const b=beats,n=b.length,avg=(b[n-1]-b[0])/(n-1);let r;
  if(t<b[0]){const iv=avg/snapDiv;r=b[0]+Math.round((t-b[0])/iv)*iv;}
  else if(t>=b[n-1]){const iv=avg/snapDiv;r=b[n-1]+Math.round((t-b[n-1])/iv)*iv;}
  else{let lo=0,hi=n-2;while(lo<hi){const m=(lo+hi+1)>>1;if(b[m]<=t)lo=m;else hi=m-1}
    const iv=(b[lo+1]-b[lo])/snapDiv;r=b[lo]+Math.round((t-b[lo])/iv)*iv;}
  return Math.max(0,Math.round(r*1000)/1000);
}

/* ================= audio ================= */
let ac,buf=null,peaks=null,dur=M.d,baseOff=0,trim=+store.get("twinbeam-trim")||0,off=trim;
const T={on:false,pos:0,t0:0,src:null};
let remoteVideoId="",ytPlayer=null,ytReady=false;
function ytId(url){try{const u=new URL(url);if(u.hostname.endsWith("youtu.be"))return u.pathname.slice(1).split("/")[0];if(u.searchParams.get("v"))return u.searchParams.get("v");const m=u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/);return m?m[1]:"";}catch(_){return "";}}
function ensureYT(){if(ytPlayer||!remoteVideoId)return;const tag=document.createElement("script");tag.src="https://www.youtube.com/iframe_api";document.head.append(tag);window.onYouTubeIframeAPIReady=()=>{ytPlayer=new YT.Player("youtubeHost",{width:"320",height:"180",videoId:remoteVideoId,playerVars:{playsinline:1,controls:1,origin:location.origin},events:{onReady:()=>{ytReady=true;try{dur=ytPlayer.getDuration()||dur;}catch(_){}}}});};}
const tpNow=()=>T.on?(remoteVideoId&&ytReady?ytPlayer.getCurrentTime():ac.currentTime-T.t0):T.pos;
function latency(){baseOff=-((ac.outputLatency||0)+(ac.baseLatency||0));off=baseOff+trim;}
function tpStop(){
  if(T.on)T.pos=remoteVideoId&&ytReady?ytPlayer.getCurrentTime():ac.currentTime-T.t0;
  if(remoteVideoId&&ytReady)try{ytPlayer.pauseVideo()}catch(_){}
  if(T.src){const s=T.src;T.src=null;try{s.stop()}catch(e){}}
  T.on=false;
}
function tpStart(from){
  tpStop();from=Math.max(0,from||0);try{ac.resume()}catch(e){}latency();
  if(remoteVideoId){ensureYT();T.on=true;T.pos=from;T.t0=ac.currentTime-from;const go=()=>{if(!ytReady){setTimeout(go,250);return;}try{if(ytPlayer.getVideoData().video_id!==remoteVideoId)ytPlayer.loadVideoById(remoteVideoId,from);else{ytPlayer.seekTo(from,true);ytPlayer.playVideo();}dur=ytPlayer.getDuration()||dur;}catch(_){}};go();return;}
  from=clamp(from,0,buf.duration-.02);const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start(0,from);T.src=s;T.t0=ac.currentTime-from;T.on=true;T.pos=from;
}
function beep(f,len,type,vol,slide){
  try{
    const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;
    o.type=type||"sine";o.frequency.setValueAtTime(f,n);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),n+len);
    g.gain.setValueAtTime(vol||.06,n);g.gain.exponentialRampToValueAtTime(.0001,n+len);
    o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+len);
  }catch(e){}
}
function mkPeaks(b){
  const N=3000,d=b.getChannelData(0),p=new Float32Array(N),step=Math.ceil(d.length/N);
  for(let i=0;i<N;i++){let m=0;const e=Math.min(d.length,(i+1)*step);for(let j=i*step;j<e;j+=3){const v=d[j]<0?-d[j]:d[j];if(v>m)m=v;}p[i]=m;}
  let mx=0;for(const v of p)if(v>mx)mx=v;if(mx>0)for(let i=0;i<N;i++)p[i]/=mx;
  return p;
}

/* ================= game state ================= */
let mode="game",state="load",testing=false,testStart=0,noFail=store.get("twinbeam-nofail")==="1";
let notes=[],hzs=[];
let d=90,dv=90,st=0,clock=0,combo=0,maxC=0,score=0,best=+store.get("twinbeam-best2")||0,wsum=0,judged=0,cnt=[0,0,0,0];
let flash=0,flashC="#fff",shake=0,punch=0,over=0,fw=0,newBest=false,msg="",msgT=0,bi=0,lastBi=-1,hue=255,en=.5,pl=0,nextI=0;
const mult=()=>1+Math.min(7,Math.floor(combo/10));
const stars=Array.from({length:70},()=>({x:Math.random()*W,y:Math.random()*H,s:.5+Math.random()*1.6}));

/* ---- effects ---- */
let ps=[],rings=[],pops=[],shards=[],ghosts=[];
const MAXP=650;
function spark(x,y,c,n,v0,v1,life,up){
  for(let i=0;i<n;i++){const a=Math.random()*TAU,v=v0+Math.random()*(v1-v0);
    ps.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(up||0),l:life*(.6+Math.random()*.6),m:life,c,s:2+Math.random()*2.4});}
  if(ps.length>MAXP)ps.splice(0,ps.length-MAXP);
}
function ring(x,y,r,vr,c,l,w,a){rings.push({x,y,r,vr,c,l,m:l,w:w||2,a:a==null?.7:a});if(rings.length>50)rings.shift();}
function shard(x,y,c,n){for(let i=0;i<n;i++)shards.push({x,y,vx:(Math.random()-.5)*280,vy:-70-Math.random()*220,rot:Math.random()*6,vr:(Math.random()-.5)*16,l:.7+Math.random()*.5,m:1.2,s:3+Math.random()*4.5,c});if(shards.length>120)shards.splice(0,shards.length-120);}
function pop(x,s,c,big){pops.push({x:clamp(x,50,W-50),y:BY-36,s,c,l:.75,m:.75,big:big||0});}
function fxJump(a,b){
  if(Math.abs(a-b)<2)return;
  ghosts.push({a,b,l:.3,m:.3});
  spark(W/2-a,BY,CY,5,40,150,.35,0);spark(W/2+a,BY,PK,5,40,150,.35,0);
  spark(W/2-b,BY,CY,9,60,200,.45,30);spark(W/2+b,BY,PK,9,60,200,.45,30);
}
function fxGem(g,k){
  const c=CL[k],L=W/2-g.d,Rr=W/2+g.d;
  shard(g.x,BY,GD,k===0?11:6);
  spark(g.x,BY,c,k===0?20:11,60,260,.65,70);
  ring(g.x,BY,6,k===0?230:150,c,.5,3,.8);
  ring(L,BY,R,95,CY,.38,2,.6);ring(Rr,BY,R,95,PK,.38,2,.6);
  for(let i=0;i<9;i++){const x=L+Math.random()*(Rr-L);ps.push({x,y:BY,vx:(Math.random()-.5)*30,vy:-70-Math.random()*130,l:.55,m:.55,c:i&1?CY:PK,s:2+Math.random()*2.2});}
  punch=Math.max(punch,k===0?.018:.009);flashC=c;flash=1;
}
function beatFx(){
  if(bi===lastBi)return;
  if(bi>lastBi&&lastBi>=0&&st>=beats[bi]&&st-beats[bi]<.15){
    const bar=bi%4===0,a=.1+en*.3;
    ring(W/2,BY,10,240+en*170,"hsl("+((hue+(bar?0:50))%360)+" 100% 70%)",.6,bar?3:2,bar?a+.12:a);
    if(bar&&en>.3){for(let i=0;i<16;i++){const x=Math.random()*W;ps.push({x,y:BY+10,vx:(Math.random()-.5)*40,vy:-100-Math.random()*220,l:.9,m:.9,c:i&1?CY:PK,s:2+Math.random()*2});}}
    if(en>.55&&bi%2===0)ring(W/2,BY,6,150,"hsla("+hue+",100%,80%,1)",.35,1.5,.35);
  }
  lastBi=bi;
}
function updFx(dt){
  for(const p of ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.vx*=1-1.5*dt;p.l-=dt;}
  ps=ps.filter(p=>p.l>0);
  for(const r of rings){r.r+=r.vr*dt;r.l-=dt;}
  rings=rings.filter(r=>r.l>0);
  for(const p of pops){p.y-=40*dt;p.l-=dt;}
  pops=pops.filter(p=>p.l>0);
  for(const s of shards){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=520*dt;s.rot+=s.vr*dt;s.l-=dt;}
  shards=shards.filter(s=>s.l>0);
  for(const g of ghosts)g.l-=dt;
  ghosts=ghosts.filter(g=>g.l>0);
}

/* ---- gameplay ---- */
function prep(from){
  notes=chart.notes.map(o=>({t:o.t,d:o.d,x:o.x,hit:o.t<from?3:0}));
  hzs=chart.hz.map(o=>({t:o.t,x:o.x,s:o.s,done:o.t<from-.3,near:0}));
  nextI=0;
}
function startGame(from,test){
  if(!buf)return;
  from=from||0;testing=!!test;testStart=from;
  prep(from);
  state="play";score=0;combo=0;maxC=0;wsum=0;judged=0;cnt=[0,0,0,0];
  ps=[];rings=[];pops=[];shards=[];ghosts=[];fw=0;punch=0;shake=0;flash=0;
  d=dAt(chart,from-.001);dv=d;st=from;
  bi=0;lastBi=-1;
  tpStart(from);
  setOv("none");
}
function end(s){
  state=s;over=.7;tpStop();
  if(s==="over"){
    shake=18;const L=W/2-d,Rr=W/2+d;
    shard(L,BY,CY,16);shard(Rr,BY,PK,16);spark(L,BY,CY,26,60,260,.8,40);spark(Rr,BY,PK,26,60,260,.8,40);
    ring(L,BY,R,240,CY,.6,3,.8);ring(Rr,BY,R,240,PK,.6,3,.8);
    beep(190,.45,"sawtooth",.09,-130);
  }else{fw=3;}
  newBest=!testing&&score>best;
  if(newBest){best=score;store.set("twinbeam-best2",String(best));}
  setOv(s);
}
function judge(g,dt,sg){
  const k=dt<=.07?0:dt<=.12?1:2;
  g.hit=1;combo++;maxC=Math.max(maxC,combo);
  score+=[300,100,50][k]*mult();wsum+=[1,.66,.33][k];judged++;cnt[k]++;
  pop(g.x,NM[k]+(k?(sg>0?" early":" late"):""),CL[k]);
  fxGem(g,k);
  beep(700+Math.min(combo,20)*25,.06,"triangle",.06);
  if(combo%10===0){
    pop(W/2,"COMBO "+combo,"#fff",1);
    ring(W/2,BY,10,420,"#fff",.7,4,.7);ring(W/2,BY,10,300,GD,.8,3,.7);
    spark(W/2,BY,GD,30,100,340,.8,120);shake=Math.max(shake,7);punch=.034;
    beep(980,.14,"square",.04,300);
  }
}
function missNote(g){g.hit=2;combo=0;judged++;cnt[3]++;pop(g.x,"Miss","#ff6f88");}
function click(ct){
  flash=1;flashC="#fff";
  let bg=null,bd=9;
  for(const g of notes){
    if(g.hit)continue;
    if(g.t-ct>.2)break;
    const dt=Math.abs(g.t-ct);
    if(dt<=.17&&dt<bd){bg=g;bd=dt;}
  }
  if(bg){fxJump(d,bg.d);d=bg.d;judge(bg,bd,bg.t-ct);}
  else{beep(320,.04,"triangle",.03);ring(W/2,BY,8,110,"#8f8ac8",.25,1.5,.3);}
}
function hurt(h){
  h.done=true;combo=0;shake=Math.max(shake,12);flash=1;flashC=RD;
  pop(W/2,"Hit! (no-fail)",RD,0);beep(190,.2,"sawtooth",.07,-100);
  spark(W/2-d,BY,RD,14,60,240,.6,40);spark(W/2+d,BY,RD,14,60,240,.6,40);
}
function updGame(dt){
  for(const s of stars){s.y+=s.s*(50+en*60+pl*80)*dt;if(s.y>H){s.y=-2;s.x=Math.random()*W;}}
  flash=Math.max(0,flash-dt*8);shake=Math.max(0,shake-60*dt);msgT=Math.max(0,msgT-dt);punch*=Math.exp(-dt*9);
  if(state==="menu"||state==="load"||state==="err"){
    st=20+(clock%40);d=MIND+(MAXD-MIND)*(.5+.5*Math.sin(clock*1.6));dv=d;return;
  }
  if(state==="over"||state==="won"){
    over-=dt;dv=lerp(dv,d,1-Math.exp(-dt*45));
    if(fw>0){fw-=dt;if(Math.random()<dt*7){const x=40+Math.random()*(W-80),y=90+Math.random()*260,c="hsl("+Math.floor(Math.random()*360)+" 100% 65%)";spark(x,y,c,26,40,220,1,0);ring(x,y,4,150,c,.6,2,.6);beep(500+Math.random()*500,.1,"triangle",.03);}}
    return;
  }
  if(state!=="play")return;
  st=tpNow()+off;
  dv=lerp(dv,d,1-Math.exp(-dt*45));
  for(const g of notes)if(!g.hit&&st-g.t>.17)missNote(g);
  for(const h of hzs){
    if(h.done)continue;
    const y=BY-(h.t-st)*FS;
    if(Math.abs(y-BY)>h.s+60)continue;
    if(hitTest(h,y,d)){if(noFail){hurt(h);continue;}end("over");return;}
    if(!h.near&&Math.abs(y-BY)<h.s+R+4){
      for(const ox of [W/2-d,W/2+d]){
        const cx=Math.max(h.x-h.s,Math.min(ox,h.x+h.s));
        if(Math.abs(ox-cx)<R+9){h.near=1;spark(ox,BY,"#ffa94d",9,50,200,.45,30);ring(ox,BY,R,80,"#ffa94d",.3,2,.5);break;}
      }
    }
  }
  if(st>=dur-.05)end("won");
}

/* ================= overlay buttons ================= */
function setOv(kind){
  ov.innerHTML="";ov.className=kind==="menu"?"menu":"end";
  if(kind==="none"||mode==="editor"||kind==="load"||kind==="err")return;
  const add=(label,cls,fn)=>{
    const b=document.createElement("button");b.className="ob "+(cls||"");b.textContent=label;
    b.addEventListener("click",e=>{e.stopPropagation();b.blur();fn();});
    b.addEventListener("pointerdown",e=>e.stopPropagation());
    ov.appendChild(b);return b;
  };
  if(kind==="menu"){
    add("Play","pri",()=>startGame(0,false));
    add("Chart editor","",()=>enterEditor());
    const nf=add(noFail?"Practice mode: on":"Practice mode: off","sm"+(noFail?" on":""),()=>{noFail=!noFail;store.set("twinbeam-nofail",noFail?"1":"0");setOv("menu");});
    nf.title="Practice mode: hitting a red block no longer ends the run";
  }else if(kind==="over"||kind==="won"){
    if(testing){add("Retry from here","pri",()=>startGame(testStart,true));add("Back to editor","",()=>exitTest());}
    else{add("Play again","pri",()=>startGame(0,false));add("Menu","",()=>toMenu());add("Chart editor","sm",()=>enterEditor());}
  }else if(kind==="pause"){
    add("Resume","pri",()=>resume());
    add(testing?"Back to editor":"Quit to menu","",()=>testing?exitTest():toMenu());
  }
}
function toMenu(){tpStop();state="menu";testing=false;setOv("menu");}
function pauseGame(){if(state==="play"){try{ac.suspend()}catch(e){}state="pause";setOv("pause");}}
function resume(){if(state==="pause"){try{ac.resume()}catch(e){}state="play";setOv("none");}}

/* ================= drawing ================= */
function energyAt(t){const a=M.e,f=t/.5,i=Math.floor(f);return lerp(a[clamp(i,0,a.length-1)]||0,a[clamp(i+1,0,a.length-1)]||0,clamp(f-i,0,1));}
function calc(){
  en=energyAt(st);
  while(bi<beats.length-1&&beats[bi+1]<=st)bi++;
  while(bi>0&&beats[bi]>st)bi--;
  pl=st>=beats[0]?Math.exp(-(st-beats[bi])*7):0;
  hue=Math.round((252+Math.sin(st*.11)*50+en*20+360)%360);
}
function txt(s,x,y,size,color,weight,align){
  ctx.font=(weight||700)+" "+size+"px "+FONT;
  ctx.fillStyle=color;ctx.textAlign=align||"center";ctx.fillText(s,x,y);
}
function glowDot(x,y,r,color,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,"rgba(0,0,0,0)");
  ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
}
function drawHazard(h,y,lvl){
  const s=h.s,p=.5+.5*Math.sin(clock*8+h.x);
  ctx.globalCompositeOperation="lighter";
  glowDot(h.x,y,s*2.7,"rgba(255,59,92,.9)",.4+.18*p+pl*.25);
  ctx.globalCompositeOperation="source-over";
  ctx.fillStyle=RD;ctx.fillRect(h.x-s,y-s,s*2,s*2);
  ctx.fillStyle="#4a0a1e";ctx.fillRect(h.x-s+4,y-s+4,s*2-8,s*2-8);
  ctx.strokeStyle="rgba(255,130,150,"+(.45+.4*p)+")";ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(h.x-s+7,y-s+7);ctx.lineTo(h.x+s-7,y+s-7);ctx.moveTo(h.x+s-7,y-s+7);ctx.lineTo(h.x-s+7,y+s-7);ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.55)";ctx.lineWidth=1.5;
  const c=5;
  ctx.beginPath();
  for(const sx of[-1,1])for(const sy of[-1,1]){const cx=h.x+sx*s,cy=y+sy*s;ctx.moveTo(cx-sx*c,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy-sy*c);}
  ctx.stroke();
  if(lvl){
    const col=lvl===2?"#ff2b4d":"#ffa94d";
    ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.globalAlpha=.55+.45*p;
    ctx.beginPath();ctx.arc(h.x,y,s*1.5+4+p*3,0,TAU);ctx.stroke();ctx.globalAlpha=1;
    txt(lvl===2?"!":"?",h.x,y+6,18,col,800);
  }
}
function drawNote(n,y,a,ed){
  const L=W/2-n.d,Rr=W/2+n.d,missed=n.hit===2;
  if(missed)a=.18;
  ctx.globalAlpha=a;
  const bg=ctx.createLinearGradient(L,0,Rr,0);bg.addColorStop(0,CY);bg.addColorStop(1,PK);
  ctx.globalCompositeOperation="lighter";
  ctx.strokeStyle=bg;ctx.lineWidth=7;ctx.globalAlpha=a*.22;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(Rr,y);ctx.stroke();
  ctx.globalCompositeOperation="source-over";
  ctx.globalAlpha=a*.85;ctx.lineWidth=2.5;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(Rr,y);ctx.stroke();
  for(const[ox,c]of[[L,CY],[Rr,PK]]){
    ctx.globalAlpha=a*.16;ctx.fillStyle=c;ctx.beginPath();ctx.arc(ox,y,R,0,TAU);ctx.fill();
    ctx.globalAlpha=a*.9;ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ox,y,R,0,TAU);ctx.stroke();
  }
  ctx.globalAlpha=1;
  /* gem */
  ctx.save();ctx.translate(n.x,y);
  const dtn=n.t-st;
  if(!ed&&dtn>0&&dtn<.55){ctx.globalAlpha=a*.7;ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,9+dtn*55,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
  ctx.globalCompositeOperation="lighter";glowDot(0,0,24+pl*6,"rgba(255,216,74,.9)",a*.7);ctx.globalCompositeOperation="source-over";
  ctx.rotate(Math.PI/4+Math.sin(clock*2+n.x)*.25);
  const gs=6.5+pl*1.6;
  ctx.globalAlpha=a;ctx.fillStyle=GD;ctx.fillRect(-gs,-gs,gs*2,gs*2);
  ctx.fillStyle="#fff7c9";ctx.fillRect(-gs*.45,-gs*.45,gs*.9,gs*.9);
  ctx.restore();ctx.globalAlpha=1;
}
function drawTwins(){
  const L=W/2-dv,Rr=W/2+dv;
  ctx.globalCompositeOperation="lighter";ctx.lineCap="round";
  for(const g of ghosts){
    const a=g.l/g.m;
    for(const sd of[-1,1]){
      const x0=W/2+sd*g.a,x1=W/2+sd*g.b,c=sd<0?CY:PK;
      ctx.strokeStyle=c;ctx.globalAlpha=a*.5;ctx.lineWidth=R*1.5*a+2;ctx.beginPath();ctx.moveTo(x0,BY);ctx.lineTo(x1,BY);ctx.stroke();
      ctx.globalAlpha=a*.4;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x0,BY,R*a+2,0,TAU);ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  const bm=ctx.createLinearGradient(L,0,Rr,0);bm.addColorStop(0,CY);bm.addColorStop(1,PK);
  ctx.strokeStyle=bm;ctx.globalAlpha=.2+pl*.22+flash*.3;ctx.lineWidth=18+pl*9+flash*10;
  ctx.beginPath();ctx.moveTo(L,BY);ctx.lineTo(Rr,BY);ctx.stroke();
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation="source-over";
  ctx.strokeStyle=bm;ctx.lineWidth=5+flash*5;ctx.beginPath();ctx.moveTo(L,BY);ctx.lineTo(Rr,BY);ctx.stroke();
  ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=1.5;ctx.beginPath();
  const amp=1.5+pl*3.5+flash*3;
  for(let x=L;x<=Rr;x+=4){const e=Math.min(1,(x-L)/10,(Rr-x)/10);const y=BY+Math.sin(x*.1-clock*20)*amp*e;if(x===L)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
  ctx.stroke();
  for(const[ox,c,c2]of[[L,CY,"#bdf6ff"],[Rr,PK,"#ffc4f2"]]){
    ctx.globalCompositeOperation="lighter";glowDot(ox,BY,40+pl*14,c,.5+pl*.3+flash*.2);
    ctx.globalCompositeOperation="source-over";
    const g=ctx.createRadialGradient(ox-3.5,BY-3.5,1,ox,BY,R);g.addColorStop(0,"#fff");g.addColorStop(.35,c2);g.addColorStop(1,c);
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(ox,BY,R,0,TAU);ctx.fill();
    ctx.strokeStyle=c;ctx.globalAlpha=.5*(1-pl*.5);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(ox,BY,R+4+pl*9,0,TAU);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(ox,BY,R*.38,0,TAU);ctx.fill();
  }
}
function drawFx(){
  ctx.globalCompositeOperation="lighter";
  for(const r of rings){const a=Math.pow(r.l/r.m,.8)*r.a;ctx.globalAlpha=a;ctx.strokeStyle=r.c;ctx.lineWidth=r.w;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke();}
  for(const p of ps){ctx.globalAlpha=Math.min(1,p.l/p.m*1.4);ctx.fillStyle=p.c;ctx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);}
  for(const s of shards){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.rot);ctx.globalAlpha=Math.min(1,s.l/s.m*1.5);ctx.fillStyle=s.c;ctx.fillRect(-s.s,-s.s*.5,s.s*2,s.s);ctx.restore();}
  ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
  for(const p of pops){
    const k=p.l/p.m,sc=1+p.big*.35+.5*Math.max(0,(k-.84)/.16);
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(sc,sc);ctx.globalAlpha=Math.min(1,k*2.5);
    ctx.shadowColor=p.c;ctx.shadowBlur=10;txt(p.s,0,0,p.big?22:16,p.c,800);ctx.restore();
  }
  ctx.globalAlpha=1;
}
function drawScene(ed){
  ctx.save();
  if(!ed&&shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const z=ed?0:punch+pl*.006*(.3+en);
  if(z){ctx.translate(W/2,BY);ctx.scale(1+z,1+z);ctx.translate(-W/2,-BY);}
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,"hsl("+hue+" 60% "+(4+en*4+pl*3)+"%)");
  g.addColorStop(1,"hsl("+((hue+26)%360)+" 62% "+(8+en*7+pl*7)+"%)");
  ctx.fillStyle=g;ctx.fillRect(-40,-40,W+80,H+80);
  ctx.globalCompositeOperation="lighter";
  const rg=ctx.createRadialGradient(W/2,BY,10,W/2,BY,320);
  rg.addColorStop(0,"hsla("+hue+",100%,60%,"+(.1+pl*.2*(.4+en))+")");rg.addColorStop(1,"hsla("+hue+",100%,60%,0)");
  ctx.fillStyle=rg;ctx.fillRect(-40,-40,W+80,H+80);
  ctx.globalCompositeOperation="source-over";
  ctx.fillStyle="#fff";
  for(const s of stars){ctx.globalAlpha=.12+s.s*.18+pl*.15;ctx.fillRect(s.x,s.y,s.s,s.s*(1+en*2));}
  ctx.globalAlpha=1;
  /* beat lines */
  for(let k=0;k<beats.length;k++){
    const y=BY-(beats[k]-st)*FS;if(y<-4||y>H+4)continue;
    const bar=k%4===0,near=Math.exp(-Math.abs(y-BY)/70);
    ctx.strokeStyle="hsla("+hue+",90%,72%,"+((bar?.17:.07)+near*.1)+")";ctx.lineWidth=bar?2:1;
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();
  }
  /* rails and mirror axis */
  ctx.globalCompositeOperation="lighter";
  for(const x of[0,W]){const rl=ctx.createLinearGradient(x?W-26:0,0,x?W:26,0);rl.addColorStop(x?1:0,"hsla("+hue+",100%,65%,"+(.12+pl*.3)+")");rl.addColorStop(x?0:1,"hsla("+hue+",100%,65%,0)");ctx.fillStyle=rl;ctx.fillRect(x?W-26:0,0,26,H);}
  ctx.globalCompositeOperation="source-over";
  ctx.strokeStyle="rgba(200,190,255,.07)";ctx.lineWidth=1;ctx.setLineDash([3,9]);ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([]);
  /* hit line */
  ctx.globalCompositeOperation="lighter";
  const lg=ctx.createLinearGradient(0,BY-44,0,BY+44);
  lg.addColorStop(0,"hsla("+hue+",100%,65%,0)");lg.addColorStop(.5,"hsla("+hue+",100%,65%,"+(.12+pl*.26)+")");lg.addColorStop(1,"hsla("+hue+",100%,65%,0)");
  ctx.fillStyle=lg;ctx.fillRect(0,BY-44,W,88);
  ctx.globalCompositeOperation="source-over";
  ctx.strokeStyle="rgba(215,205,255,"+(.35+pl*.4)+")";ctx.lineWidth=1.5;ctx.setLineDash([6,8]);
  ctx.beginPath();ctx.moveTo(0,BY);ctx.lineTo(W,BY);ctx.stroke();ctx.setLineDash([]);

  const live=ed||state==="play"||state==="pause"||state==="over"||state==="won";
  if(live){
    const hl=ed?chart.hz:hzs,nl=ed?chart.notes:notes;
    let firstUnhit=true;
    for(const h of hl){
      const y=BY-(h.t-st)*FS;if(y<-60||y>H+60)continue;
      drawHazard(h,y,ed?edConf.get(h)||0:0);
    }
    for(const n of nl){
      if(!ed&&(n.hit===1||n.hit===3))continue;
      const y=BY-(n.t-st)*FS;if(y<-40||y>H+40)continue;
      const a=ed?(y>BY+4?.45:.95):clamp(.3+(1-clamp((BY-y)/BY,0,1))*.7,0,1);
      drawNote(n,y,a,ed);
      if(!ed&&n.hit===0&&firstUnhit&&y<BY){
        firstUnhit=false;
        ctx.strokeStyle="rgba(255,255,255,.2)";ctx.lineWidth=1;ctx.setLineDash([3,6]);
        ctx.beginPath();ctx.moveTo(W/2-n.d,y);ctx.lineTo(W/2-n.d,BY);ctx.moveTo(W/2+n.d,y);ctx.lineTo(W/2+n.d,BY);ctx.stroke();ctx.setLineDash([]);
        const tk=.5+.5*Math.sin(clock*10);
        ctx.strokeStyle="rgba(255,255,255,"+(.25+.3*tk)+")";ctx.lineWidth=1.5;ctx.setLineDash([3,4]);
        ctx.beginPath();ctx.arc(W/2-n.d,BY,R+5,0,TAU);ctx.moveTo(W/2+n.d+R+5,BY);ctx.arc(W/2+n.d,BY,R+5,0,TAU);ctx.stroke();ctx.setLineDash([]);
      }
    }
  }
  if(!(state==="over"&&!ed))drawTwins();
  drawFx();
  if(flash>0&&!ed){ctx.globalCompositeOperation="lighter";ctx.globalAlpha=flash*.07;ctx.fillStyle=flashC;ctx.fillRect(-40,-40,W+80,H+80);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";}
  const vg=ctx.createRadialGradient(W/2,H*.55,H*.3,W/2,H*.55,H*.78);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,12,.5)");
  ctx.fillStyle=vg;ctx.fillRect(-40,-40,W+80,H+80);
  ctx.restore();
}
function drawGameUI(){
  if(state==="play"||state==="pause"){
    const f=clamp(st/dur,0,1);
    ctx.fillStyle="rgba(255,255,255,.12)";ctx.fillRect(0,0,W,4);
    const pg=ctx.createLinearGradient(0,0,W,0);pg.addColorStop(0,CY);pg.addColorStop(1,PK);ctx.fillStyle=pg;ctx.fillRect(0,0,W*f,4);
    ctx.save();ctx.translate(W/2,64);const k=1+Math.min(.08,punch*2);ctx.scale(k,k);txt(String(score),0,0,44,"#fff",800);ctx.restore();
    const m=mult();
    txt("x"+m+"   combo "+combo,W/2,92,15,m>1?GD:"#b3aee0",600);
    if(m>1){const c=(combo%10)/10;ctx.fillStyle="rgba(255,216,74,.18)";ctx.fillRect(W/2-60,100,120,3);ctx.fillStyle=GD;ctx.fillRect(W/2-60,100,120*c,3);}
    txt("Best "+best,14,28,13,"#b3aee0",600,"left");
    txt("Acc "+(judged?wsum/judged*100:100).toFixed(1)+"%",W-14,28,13,"#b3aee0",600,"right");
    if(noFail)txt("PRACTICE",14,46,11,"#7dffb0",700,"left");
    if(testing)txt("TEST",W-14,46,11,GD,700,"right");
  }
  if(msgT>0)txt(msg,W/2,128,15,GD,700);
  if(state==="menu"){
    ctx.shadowColor="hsl("+hue+" 100% 65%)";ctx.shadowBlur=24;txt("Twin Beam",W/2,150,50,"#fff",800);ctx.shadowBlur=0;
    txt("Synch mode",W/2,182,18,"#d9d4ff",600);
    if(best>0)txt("Best "+best,W/2,208,14,"#b3aee0",600);
    txt("Ghost twins fall down the lane.",W/2,244,15,"#d9d4ff",500);
    txt("Click or press Space on the beat",W/2,276,15,GD,600);
    txt("when a gem reaches the line.",W/2,298,15,GD,600);
    txt("The twins jump to the shown spot.",W/2,324,15,"#d9d4ff",500);
    txt("Miss and they stay put, so dodge the red.",W/2,348,15,"#ff6f88",600);
    txt("Mouse position is ignored. Space, Enter, Z and X click too.",W/2,H-34,11,"#9a96c8",500);
    txt("Often late? Press [   Often early? Press ]",W/2,H-16,12,"#9a96c8",500);
  }else if(state==="over"||state==="won"){
    ctx.fillStyle="rgba(6,5,15,.66)";ctx.fillRect(-20,-20,W+40,H+40);
    const acc=judged?wsum/judged*100:0;
    if(state==="over"){
      txt("Game over",W/2,200,42,"#fff",800);
      txt("Score "+score,W/2,250,26,GD,700);
      txt("Song "+Math.floor(clamp(st/dur,0,1)*100)+"%   Max combo "+maxC,W/2,282,16,"#d9d4ff",600);
    }else{
      const gr=acc>=95?"S":acc>=85?"A":acc>=70?"B":acc>=55?"C":"D";
      txt("Song complete!",W/2,170,40,GD,800);
      txt("Score "+score,W/2,218,26,"#fff",700);
      txt("Accuracy "+acc.toFixed(1)+"%   Grade "+gr,W/2,252,18,CY,700);
      txt("Perfect "+cnt[0]+"   Good "+cnt[1],W/2,288,16,"#d9d4ff",600);
      txt("Okay "+cnt[2]+"   Miss "+cnt[3],W/2,312,16,"#d9d4ff",600);
      txt("Max combo "+maxC,W/2,336,16,"#d9d4ff",600);
    }
    if(!testing)txt(newBest?"New best!":"Best "+best,W/2,372,18,newBest?CY:"#b3aee0",700);
    if(over<=0){ctx.globalAlpha=.55+.45*Math.sin(clock*4);txt("Click anywhere or press Space to retry",W/2,H-30,14,"#fff",700);ctx.globalAlpha=1;}
  }else if(state==="pause"){
    ctx.fillStyle="rgba(6,5,15,.66)";ctx.fillRect(-20,-20,W+40,H+40);
    txt("Paused",W/2,300,40,"#fff",800);
  }else if(state==="load")txt("Loading song…",W/2,300,22,"#fff",700);
  else if(state==="err")txt("The audio could not be loaded.",W/2,300,20,"#ff6f88",700);
}

/* ================= fit & input (game) ================= */
function fit(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const sc=Math.max(.2,Math.min(stage.clientWidth/W,stage.clientHeight/H));
  const w=Math.floor(W*sc),h=Math.floor(H*sc);
  cv.style.width=w+"px";cv.style.height=h+"px";wrap.style.width=w+"px";wrap.style.height=h+"px";
  wrap.style.setProperty("--u",String(w/W));
  cv.width=Math.max(1,Math.round(W*sc*dpr));cv.height=Math.max(1,Math.round(H*sc*dpr));
  ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);
}
addEventListener("resize",fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
fit();

function lag(e){const l=(performance.now()-e.timeStamp)/1000;return l>=0&&l<.08?l:0;}
function press(e){
  if(mode!=="game")return;
  if(state==="menu")startGame(0,false);
  else if((state==="over"||state==="won")&&over<=0)startGame(testing?testStart:0,testing);
  else if(state==="pause")resume();
  else if(state==="play")click(tpNow()+off-(e&&e.timeStamp?lag(e):0));
}
function trimSync(dx){
  trim=Math.round((trim+dx)*1000)/1000;off=baseOff+trim;store.set("twinbeam-trim",String(trim));
  msg="Sync "+(trim>=0?"+":"")+Math.round(trim*1000)+" ms";msgT=1.5;
}
function exitTest(){
  if(!testing)return;
  tpStop();try{ac.resume()}catch(e){}
  testing=false;state="menu";enterEditor(true);
}
function gameKey(e){
  if(e.code==="Space"||e.code==="Enter"||e.code==="KeyZ"||e.code==="KeyX"){e.preventDefault();if(!e.repeat)press(e);}
  else if(e.code==="Escape"||e.code==="KeyP"){
    if(e.repeat)return;
    if(state==="play")pauseGame();
    else if(state==="pause"){if(testing)exitTest();else resume();}
    else if(testing&&(state==="over"||state==="won"))exitTest();
  }
  else if(e.code==="BracketRight")trimSync(.01);
  else if(e.code==="BracketLeft")trimSync(-.01);
}
cv.addEventListener("pointerdown",e=>{
  if(mode==="editor"){edDown(e);return;}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  press(e);
});
cv.addEventListener("contextmenu",e=>e.preventDefault());

/* ================= editor ================= */
const E={t:0,tool:"sel",sel:null,rec:false,tick:true,undo:[],redo:[],drag:null,mx:-99,my:-99,span:24,tl0:0,lastT:0,tlDrag:false,recI:0,saveT:0,fromTest:0,pi:0,status:"",statusT:0};
let edConf=new Map();
const yOf=t=>BY-(t-E.t)*FS,tOf=y=>E.t+(BY-y)/FS;
const tlc=$("tl"),tx=tlc.getContext("2d");
let tlW=1,tlH=1,tlDpr=1;
function resizeTL(){
  const r=tlc.getBoundingClientRect();tlDpr=Math.min(window.devicePixelRatio||1,2);
  tlW=Math.max(1,r.width);tlH=Math.max(1,r.height);
  tlc.width=Math.round(tlW*tlDpr);tlc.height=Math.round(tlH*tlDpr);
}
if(window.ResizeObserver)new ResizeObserver(resizeTL).observe($("tlw"));

function commit(){E.undo.push(JSON.stringify(chart));if(E.undo.length>150)E.undo.shift();E.redo.length=0;updBtns();}
function undo(){if(!E.undo.length)return;E.redo.push(JSON.stringify(chart));chart=JSON.parse(E.undo.pop());E.sel=null;changed();}
function redo(){if(!E.redo.length)return;E.undo.push(JSON.stringify(chart));chart=JSON.parse(E.redo.pop());E.sel=null;changed();}
function recomputeConf(){edConf=new Map();for(const h of chart.hz){const l=hzLevel(chart,h);if(l)edConf.set(h,l);}}
function changed(){
  chart.notes.sort((a,b)=>a.t-b.t);chart.hz.sort((a,b)=>a.t-b.t);
  for(const n of chart.notes)n.x=clamp(n.x,W/2-n.d,W/2+n.d);
  setBeats();recomputeConf();refreshAll();
  clearTimeout(E.saveT);E.saveT=setTimeout(saveChart,300);
}
function setStatus(s){E.status=s;E.statusT=performance.now()+3500;updStats();setTimeout(updStats,3600);}
function fmt(t){const m=Math.floor(t/60),s=t-m*60;return m+":"+(s<10?"0":"")+s.toFixed(1);}
function updStats(){
  let two=0,one=0;for(const v of edConf.values()){if(v===2)two++;else one++;}
  const last=chart.notes.length?chart.notes[chart.notes.length-1].t:0;
  let h="Notes <b>"+chart.notes.length+"</b> &middot; Blocks <b>"+chart.hz.length+"</b><br>";
  h+=two?'<span class="warn2">&#9888; '+two+" block"+(two>1?"s":"")+" hit the twins</span><br>":'<span class="okc">No block hits the twins</span><br>';
  if(one)h+='<span class="warn1">'+one+" tight spot"+(one>1?"s":"")+"</span><br>";
  h+='<span class="dim">Last note at '+fmt(last)+" of "+fmt(dur)+"</span>";
  if(E.status&&performance.now()<E.statusT)h+='<br><span class="dim">'+E.status+"</span>";
  $("stats").innerHTML=h;
  $("bNext").disabled=!edConf.size;$("bFix").disabled=!edConf.size;
}
function updBtns(){
  $("bUndo").disabled=!E.undo.length;$("bRedo").disabled=!E.redo.length;
  $("bPlay").innerHTML=T.on?"&#10074;&#10074; Pause":"&#9654; Play";
  $("bRec").classList.toggle("on",E.rec);
  for(const b of document.querySelectorAll("#tools .btn"))b.classList.toggle("on",b.dataset.tool===E.tool);
}
function refreshInsp(){
  const s=E.sel;
  $("iNone").hidden=!!s;$("iNote").hidden=!(s&&s.k==="n");$("iHz").hidden=!(s&&s.k==="h");
  const set=(id,v)=>{const el=$(id);if(document.activeElement!==el)el.value=v;};
  if(s&&s.k==="n"){set("nT",+s.o.t.toFixed(3));set("nD",Math.round(s.o.d));set("nX",Math.round(s.o.x));}
  if(s&&s.k==="h"){set("hT",+s.o.t.toFixed(3));set("hX",Math.round(s.o.x));set("hS",Math.round(s.o.s));}
  set("fD0",Math.round(chart.d0));set("fGo",Math.round(chart.go));
}
function refreshAll(){refreshInsp();updStats();updBtns();}

/* ---- transport ---- */
function edSeek(t){E.t=clamp(t,0,dur);E.lastT=E.t;if(T.on)tpStart(E.t);}
function edPlay(){if(!buf)return;if(E.t>=dur-.1)E.t=0;tpStart(E.t);E.lastT=E.t;updBtns();}
function edPause(){if(T.on){E.t=clamp(tpNow()+off,0,dur);tpStop();}updBtns();}
function togglePlay(){T.on?edPause():edPlay();}
function setTool(t){E.tool=t;updBtns();}
function toggleRec(){E.rec=!E.rec;updBtns();setStatus(E.rec?"Recording on. Play the song and tap Z or X on the beat.":"Recording off.");}

/* ---- mode switching ---- */
function enterEditor(back){
  if(!buf)return;
  mode="editor";document.body.classList.add("ed");
  tpStop();try{ac.resume()}catch(e){}
  state="menu";testing=false;
  if(back===true)E.t=E.fromTest;
  ps=[];rings=[];pops=[];shards=[];ghosts=[];
  setOv("none");setBeats();recomputeConf();refreshAll();
  fit();resizeTL();
}
function leaveEditor(){
  edPause();saveChart();
  mode="game";document.body.classList.remove("ed");
  state="menu";testing=false;setOv("menu");fit();
}
function edTest(){
  edPause();E.fromTest=E.t;saveChart();
  mode="game";document.body.classList.remove("ed");fit();
  startGame(E.t<1.4?0:E.t-1.4,true);
}

/* ---- editing ---- */
function removeObj(o,k){
  const a=k==="n"?chart.notes:chart.hz,i=a.indexOf(o);if(i<0)return;
  a.splice(i,1);if(E.sel&&E.sel.o===o)E.sel=null;changed();
}
function delSel(){if(!E.sel)return;commit();removeObj(E.sel.o,E.sel.k);}
function addNote(t,x,dd){
  commit();
  const n={t,d:dd,x:Math.round(clamp(x,W/2-dd,W/2+dd))};
  chart.notes.push(n);E.sel={o:n,k:"n"};changed();return n;
}
function recTap(){
  if(!T.on)return;
  const raw=Math.max(0,tpNow()+off),t=snapDiv?snapT(raw):Math.round(raw*1000)/1000;
  if(chart.notes.some(n=>Math.abs(n.t-t)<.04))return;
  const dd=[60,120,90,140][E.recI++%4];
  beep(1500,.03,"square",.04);
  addNote(t,W/2+(Math.random()*2-1)*dd*.6,dd);
}
function lane(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};}
function pick(mx,my){
  const s=E.sel;
  if(s&&s.k==="h"){const y=yOf(s.o.t);if(Math.hypot(mx-(s.o.x+s.o.s),my-(y+s.o.s))<10)return{o:s.o,k:"h",part:"size"};}
  let best=null,bd=1e9;
  for(const n of chart.notes){const y=yOf(n.t);if(y<-30||y>H+30)continue;const dg=Math.hypot(mx-n.x,my-y);if(dg<14&&dg<bd){bd=dg;best={o:n,k:"n",part:"gem"};}}
  if(best)return best;
  for(const n of chart.notes){
    const y=yOf(n.t);if(y<-30||y>H+30)continue;
    for(const[ox,part]of[[W/2-n.d,"L"],[W/2+n.d,"R"]]){const dg=Math.hypot(mx-ox,my-y);if(dg<R+5&&dg<bd){bd=dg;best={o:n,k:"n",part};}}
  }
  if(best)return best;
  for(let i=chart.hz.length-1;i>=0;i--){const h=chart.hz[i],y=yOf(h.t);if(Math.abs(mx-h.x)<=h.s&&Math.abs(my-y)<=h.s)return{o:h,k:"h",part:"body"};}
  for(const n of chart.notes){const y=yOf(n.t);if(Math.abs(my-y)<7&&mx>W/2-n.d&&mx<W/2+n.d)return{o:n,k:"n",part:"bar"};}
  return null;
}
function edDown(e){
  if(e.button!==0)return;
  const p=lane(e);E.mx=p.x;E.my=p.y;
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const hit=pick(p.x,p.y);
  if(hit){
    E.sel={o:hit.o,k:hit.k};refreshInsp();
    E.drag={type:hit.part,o:hit.o,mx0:p.x,my0:p.y,t0:hit.o.t,x0:hit.o.x,done:false};return;
  }
  const t=e.altKey?Math.max(0,Math.round(tOf(p.y)*1000)/1000):snapT(tOf(p.y));
  if(E.tool==="note"){
    const ex=chart.notes.find(n=>Math.abs(n.t-t)<.02);
    if(ex){E.sel={o:ex,k:"n"};refreshInsp();E.drag={type:"R",o:ex,mx0:p.x,my0:p.y,t0:ex.t,x0:ex.x,done:false};return;}
    const dd=clamp(Math.round(Math.abs(p.x-W/2)),14,MAXD);
    const n=addNote(t,W/2+(Math.random()*2-1)*dd*.6,dd);
    E.drag={type:"R",o:n,mx0:p.x,my0:p.y,t0:n.t,x0:n.x,done:true};
  }else if(E.tool==="hz"){
    commit();const h={t,x:Math.round(clamp(p.x,14,W-14)),s:14};
    chart.hz.push(h);E.sel={o:h,k:"h"};changed();
    E.drag={type:"body",o:h,mx0:p.x,my0:p.y,t0:h.t,x0:h.x,done:true};
  }else{
    E.sel=null;refreshInsp();E.drag={type:"scrub",my0:p.y,t0:E.t,done:true};
  }
}
function edMove(e){
  const p=lane(e);E.mx=p.x;E.my=p.y;
  const dr=E.drag;if(!dr)return;
  if(dr.type==="scrub"){edSeek(dr.t0-(p.y-dr.my0)/FS);return;}
  if(!dr.done){if(Math.hypot(p.x-dr.mx0,p.y-dr.my0)<3)return;commit();dr.done=true;}
  const o=dr.o,raw=dr.t0+(dr.my0-p.y)/FS;
  const tm=()=>Math.max(0,e.altKey?Math.round(raw*1000)/1000:snapT(raw));
  switch(dr.type){
    case"gem":o.x=clamp(Math.round(p.x),W/2-o.d,W/2+o.d);break;
    case"L":case"R":o.d=clamp(Math.round(Math.abs(p.x-W/2)),MIND,MAXD);break;
    case"bar":o.t=tm();break;
    case"body":o.x=Math.round(clamp(dr.x0+p.x-dr.mx0,o.s,W-o.s));o.t=tm();break;
    case"size":o.s=clamp(Math.round(Math.max(Math.abs(p.x-o.x),Math.abs(p.y-yOf(o.t)))),5,45);break;
  }
  changed();
}
cv.addEventListener("pointermove",e=>{if(mode==="editor")edMove(e);});
cv.addEventListener("pointerup",()=>{if(mode==="editor"&&E.drag){E.drag=null;changed();}});
cv.addEventListener("pointercancel",()=>{E.drag=null;});
cv.addEventListener("pointerleave",()=>{E.mx=-99;E.my=-99;});
cv.addEventListener("contextmenu",e=>{
  if(mode!=="editor")return;
  const p=lane(e),h=pick(p.x,p.y);
  if(h){commit();removeObj(h.o,h.k);}
});
stage.addEventListener("wheel",e=>{
  if(mode!=="editor")return;
  e.preventDefault();edSeek(E.t-e.deltaY*(e.shiftKey?.0003:.0025));
},{passive:false});

/* ---- inspector wiring ---- */
function bindNum(id,fn){
  $(id).addEventListener("change",e=>{
    const v=parseFloat(e.target.value);if(!isFinite(v)){refreshInsp();return;}
    commit();fn(v);changed();
  });
}
const so=k=>E.sel&&E.sel.k===k?E.sel.o:null;
bindNum("nT",v=>{const o=so("n");if(o)o.t=Math.max(0,v);});
bindNum("nD",v=>{const o=so("n");if(o)o.d=clamp(v,MIND,MAXD);});
bindNum("nX",v=>{const o=so("n");if(o)o.x=v;});
bindNum("hT",v=>{const o=so("h");if(o)o.t=Math.max(0,v);});
bindNum("hX",v=>{const o=so("h");if(o)o.x=clamp(v,5,W-5);});
bindNum("hS",v=>{const o=so("h");if(o)o.s=clamp(v,5,45);});
bindNum("fD0",v=>{chart.d0=clamp(v,MIND,MAXD);});
bindNum("fGo",v=>{chart.go=v;});
$("nGo").addEventListener("click",()=>{const o=so("n");if(o)edSeek(o.t);});
$("hGo").addEventListener("click",()=>{const o=so("h");if(o)edSeek(o.t);});
$("nDel").addEventListener("click",delSel);
$("hDel").addEventListener("click",delSel);
$("bNext").addEventListener("click",()=>{
  const list=chart.hz.filter(h=>edConf.has(h)).sort((a,b)=>(edConf.get(b)-edConf.get(a))||(a.t-b.t));
  if(!list.length)return;
  const h=list[E.pi++%list.length];E.sel={o:h,k:"h"};edSeek(h.t-.5);refreshInsp();
});
$("bFix").addEventListener("click",()=>{
  const list=chart.hz.filter(h=>edConf.has(h));if(!list.length)return;
  commit();let ok=0;
  for(const h of list)if(relocate(chart,h,Math.random,0)||relocate(chart,h,Math.random,1))ok++;
  changed();
  setStatus("Moved "+ok+" of "+list.length+" blocks.");
});
function armBtn(id,fn){
  const b=$(id),label=b.textContent;let t=0;
  b.addEventListener("click",()=>{
    if(b.classList.contains("arm")){clearTimeout(t);b.classList.remove("arm");b.textContent=label;fn();}
    else{b.classList.add("arm");b.textContent="Click again to confirm";t=setTimeout(()=>{b.classList.remove("arm");b.textContent=label;},2500);}
  });
}
armBtn("bGen",()=>{commit();chart=buildDefault();E.sel=null;changed();});
armBtn("bClr",()=>{commit();chart.notes=[];chart.hz=[];E.sel=null;changed();});

/* ---- toolbar wiring ---- */
$("bBack").addEventListener("click",leaveEditor);
$("bPlay").addEventListener("click",togglePlay);
$("bTest").addEventListener("click",edTest);
$("bUndo").addEventListener("click",undo);
$("bRedo").addEventListener("click",redo);
$("bRec").addEventListener("click",toggleRec);
$("cTick").addEventListener("change",e=>{E.tick=e.target.checked;});
$("snap").addEventListener("change",e=>{snapDiv=+e.target.value;});
for(const b of document.querySelectorAll("#tools .btn"))b.addEventListener("click",()=>setTool(b.dataset.tool));
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button");if(b)b.blur();});

/* ---- export / import ---- */
function exportJSON(){
  const r=v=>Math.round(v*1000)/1000;
  return JSON.stringify({v:1,d0:Math.round(chart.d0),go:Math.round(chart.go),
    notes:chart.notes.map(n=>({t:r(n.t),d:Math.round(n.d),x:Math.round(n.x)})),
    hz:chart.hz.map(h=>({t:r(h.t),x:Math.round(h.x),s:Math.round(h.s)}))});
}
const shMsg=m=>{$("shMsg").textContent=m;};
/* Public community charts use Firestore. Configure a Firebase Web app in fbConfig. */
let onlineDb=null, onlineFns=null;
const onlineMsg=m=>{$("onlineMsg").textContent=m;};
const fbKey="twinbeam-firebase-config-v1";
try{$("fbConfig").value=localStorage.getItem(fbKey)||"{\"apiKey\":\"AIzaSyDJ6xKwPDTGGke8t8meDA9NhjBNnhri02k\",\"authDomain\":\"twinbeam-community-levels.firebaseapp.com\",\"projectId\":\"twinbeam-community-levels\",\"storageBucket\":\"twinbeam-community-levels.firebasestorage.app\",\"messagingSenderId\":\"960600072640\",\"appId\":\"1:960600072640:web:2e197fc6b9a7b1bf026825\"}";}catch(_){}
async function connectFirebase(){
 let cfg;try{cfg=JSON.parse($("fbConfig").value);if(!cfg.apiKey||!cfg.projectId||!cfg.appId)throw 0;}catch(_){onlineMsg("Wklej poprawny config aplikacji Web Firebase.");return false;}
 try{const [appMod,fsMod]=await Promise.all([import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")]);const app=appMod.initializeApp(cfg,"twinbeam-community");onlineDb=fsMod.getFirestore(app);onlineFns=fsMod;localStorage.setItem(fbKey,JSON.stringify(cfg));await loadOnlineLevels();onlineMsg("Firebase connected.");return true;}catch(e){onlineMsg("Firebase connection failed: "+(e.message||e));return false;}
}
async function loadOnlineLevels(){if(!onlineDb)return;const {collection,getDocs,query,orderBy,limit}=onlineFns;const snap=await getDocs(query(collection(onlineDb,"levels"),orderBy("createdAt","desc"),limit(50)));const box=$("levelList");box.replaceChildren();if(snap.empty){box.textContent="No public levels yet.";return;}for(const doc of snap.docs){const v=doc.data(),card=document.createElement("div");card.className="levelCard";const title=document.createElement("b");title.textContent=v.name+" — by "+v.creator;card.append(title,document.createElement("br"));const play=document.createElement("button");play.className="btn pri";play.textContent="Play";play.onclick=()=>{const c=sane(v.chart);if(!c){onlineMsg("This chart is invalid.");return;}remoteVideoId=ytId(v.youtube||"");if(remoteVideoId)ensureYT();commit();chart=c;E.sel=null;changed();$("online").hidden=true;leaveEditor();startGame(0,false);};card.append(play);if(v.youtube){const a=document.createElement("a");a.href=v.youtube;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Open YouTube music";card.append(a);}box.append(card);}}
$("bOnline").addEventListener("click",()=>{$("online").hidden=false;if($("fbConfig").value)connectFirebase();});
connectFirebase();
$("onlineClose").addEventListener("click",()=>$("online").hidden=true);
$("fbSave").addEventListener("click",connectFirebase);
$("levelPublish").addEventListener("click",async()=>{if(!onlineDb&&!await connectFirebase())return;const name=$("levelName").value.trim(),creator=$("levelCreator").value.trim(),youtube=$("levelYoutube").value.trim();if(!name||!creator){onlineMsg("Enter a level name and creator.");return;}if(youtube&&!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(youtube)){onlineMsg("Enter a valid YouTube URL.");return;}try{const {collection,addDoc,serverTimestamp}=onlineFns;await addDoc(collection(onlineDb,"levels"),{name,creator,youtube,chart:JSON.parse(exportJSON()),createdAt:serverTimestamp()});onlineMsg("Published. The level is now in the public list.");await loadOnlineLevels();}catch(e){onlineMsg("Upload failed: "+(e.message||e));}});

function openShare(){$("shTxt").value=exportJSON();shMsg("");$("modal").hidden=false;const t=$("shTxt");t.focus();t.select();}
function closeShare(){$("modal").hidden=true;}
$("bShare").addEventListener("click",openShare);
$("shClose").addEventListener("click",closeShare);
$("modal").addEventListener("pointerdown",e=>{if(e.target.id==="modal")closeShare();});
$("shCopy").addEventListener("click",async()=>{
  const ta=$("shTxt");ta.focus();ta.select();let ok=false;
  try{await navigator.clipboard.writeText(ta.value);ok=true;}catch(e){try{ok=document.execCommand("copy");}catch(_){}}
  shMsg(ok?"Copied to the clipboard.":"Could not copy automatically. The text is selected, press Ctrl+C.");
});
$("shLoad").addEventListener("click",()=>{
  let c=null;
  try{c=sane(JSON.parse($("shTxt").value));}catch(e){}
  if(!c){shMsg("That text is not a valid chart.");return;}
  commit();chart=c;E.sel=null;changed();
  shMsg("Loaded "+c.notes.length+" notes and "+c.hz.length+" blocks.");
});

/* ---- timeline ---- */
function drawTL(){
  const w=tlW,h=tlH;tx.setTransform(tlDpr,0,0,tlDpr,0,0);
  tx.fillStyle="#0b0919";tx.fillRect(0,0,w,h);
  if(!buf)return;
  const span=E.span;
  if(!E.tlDrag&&(E.t<E.tl0+span*.02||E.t>E.tl0+span*.8))E.tl0=E.t-span*.25;
  E.tl0=clamp(E.tl0,0,Math.max(0,dur-span));
  const t0=E.tl0,X=t=>(t-t0)/span*w,top=18,bot=h-22,mid=(top+bot)/2,hh=(bot-top)/2;
  /* ruler */
  const stepS=[1,2,5,10,15,30,60].find(s=>span/s<=Math.max(5,w/90))||60;
  tx.font="600 10px "+FONT;tx.textAlign="left";tx.fillStyle="#7e7aa8";
  tx.fillStyle="#12102b";tx.fillRect(0,0,w,top-2);
  tx.fillStyle="#7e7aa8";
  for(let s=Math.ceil(t0/stepS)*stepS;s<=t0+span;s+=stepS){const x=X(s);tx.fillRect(x,top-8,1,6);tx.fillText(Math.floor(s/60)+":"+("0"+Math.floor(s%60)).slice(-2),x+3,top-7);}
  /* waveform */
  if(peaks){
    const N=peaks.length;tx.fillStyle="rgba(165,139,255,.38)";
    for(let px=0;px<w;px++){
      const ta=t0+px/w*span,tb=t0+(px+1)/w*span;if(tb<0||ta>dur)continue;
      const ia=clamp(Math.floor(ta/dur*N),0,N-1),ib=clamp(Math.floor(tb/dur*N),ia,N-1);
      let m=0;for(let i=ia;i<=ib;i++)if(peaks[i]>m)m=peaks[i];
      tx.fillRect(px,mid-m*hh,1,Math.max(1,m*hh*2));
    }
  }
  /* beats */
  for(let k=0;k<beats.length;k++){
    const x=X(beats[k]);if(x<-1||x>w+1)continue;
    tx.fillStyle=k%4===0?"rgba(255,255,255,.22)":"rgba(255,255,255,.08)";tx.fillRect(Math.round(x),top,1,bot-top);
  }
  /* spread curve + gems */
  const yd=v=>bot-6-(v-MIND)/(MAXD-MIND)*(bot-top-12);
  tx.strokeStyle="rgba(59,232,255,.75)";tx.lineWidth=1.5;tx.beginPath();
  let py=yd(chart.d0);tx.moveTo(0,py);
  for(const n of chart.notes){const x=X(n.t),ny=yd(n.d);tx.lineTo(x,py);tx.lineTo(x,ny);py=ny;}
  tx.lineTo(w,py);tx.stroke();
  const sel=E.sel&&E.sel.k==="n"?E.sel.o:null;
  for(const n of chart.notes){
    const x=X(n.t);if(x<-6||x>w+6)continue;const y=yd(n.d),r=n===sel?5.5:3.5;
    tx.fillStyle=n===sel?"#fff":GD;tx.beginPath();tx.moveTo(x,y-r);tx.lineTo(x+r,y);tx.lineTo(x,y+r);tx.lineTo(x-r,y);tx.closePath();tx.fill();
  }
  /* blocks */
  const selH=E.sel&&E.sel.k==="h"?E.sel.o:null;
  for(const hz of chart.hz){
    const x=X(hz.t),bw=Math.max(3,2*hz.s/FS/span*w);if(x<-bw||x>w+bw)continue;
    const l=edConf.get(hz)||0;
    tx.fillStyle=hz===selH?"#fff":l===2?"#ff2b4d":l===1?"#ffa94d":"#b02a48";
    tx.fillRect(x-bw/2,bot+5,bw,12);
  }
  tx.font="600 10px "+FONT;tx.fillStyle="#6f6b9c";tx.textAlign="left";
  tx.fillText("twin spread",6,top+10);tx.fillText("blocks",6,h-3);
  /* playhead */
  const px=X(E.t);
  tx.fillStyle="#fff";tx.fillRect(Math.round(px)-.5,0,1.5,h);
  tx.beginPath();tx.moveTo(px-5,0);tx.lineTo(px+5,0);tx.lineTo(px,7);tx.closePath();tx.fill();
  tx.textAlign="right";tx.fillStyle="#cfcaf5";tx.fillText(fmt(E.t)+" / "+fmt(dur),w-8,top+10);
}
function tlSeek(e){const r=tlc.getBoundingClientRect();edSeek(clamp(E.tl0+(e.clientX-r.left)/r.width*E.span,0,dur));}
tlc.addEventListener("pointerdown",e=>{
  if(mode!=="editor"||e.button!==0)return;
  try{tlc.setPointerCapture(e.pointerId)}catch(_){}
  E.tlDrag=true;
  const r=tlc.getBoundingClientRect(),x=e.clientX-r.left;
  const near=chart.notes.find(n=>Math.abs((n.t-E.tl0)/E.span*r.width-x)<6);
  if(near){E.sel={o:near,k:"n"};refreshInsp();edSeek(near.t);}else tlSeek(e);
});
tlc.addEventListener("pointermove",e=>{if(E.tlDrag)tlSeek(e);});
tlc.addEventListener("pointerup",()=>{E.tlDrag=false;});
tlc.addEventListener("pointercancel",()=>{E.tlDrag=false;});
$("tlw").addEventListener("wheel",e=>{
  if(mode!=="editor")return;e.preventDefault();
  if(e.ctrlKey||e.metaKey){const c=E.tl0+E.span/2;E.span=clamp(E.span*Math.exp(e.deltaY*.004),4,Math.max(8,dur));E.tl0=c-E.span/2;}
  else E.tl0+=(e.deltaY+e.deltaX)*E.span/1400;
},{passive:false});

/* ---- editor drawing overlay ---- */
function drawEditorLayer(){
  const s=E.sel;
  if((E.tool==="note"||E.tool==="hz")&&E.my>-50&&!E.drag){
    const t=snapT(tOf(E.my)),y=yOf(t);
    ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=1;ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.setLineDash([]);
    txt(t.toFixed(3)+"s",W-6,y-4,10,"rgba(255,255,255,.8)",700,"right");
    ctx.strokeStyle="rgba(255,255,255,.7)";ctx.lineWidth=1.5;ctx.setLineDash([3,3]);
    if(E.tool==="note"){
      const dd=clamp(Math.abs(E.mx-W/2),14,MAXD);
      ctx.beginPath();ctx.arc(W/2-dd,y,R,0,TAU);ctx.moveTo(W/2+dd+R,y);ctx.arc(W/2+dd,y,R,0,TAU);ctx.stroke();
    }else ctx.strokeRect(E.mx-14,y-14,28,28);
    ctx.setLineDash([]);
  }
  if(s){
    const o=s.o,y=yOf(o.t);
    ctx.strokeStyle="#fff";ctx.lineWidth=1.5;
    if(s.k==="n"){
      const L=W/2-o.d,Rr=W/2+o.d;
      ctx.setLineDash([4,3]);ctx.strokeRect(L-R-5,y-R-5,Rr-L+2*R+10,2*R+10);ctx.setLineDash([]);
      for(const ox of[L,Rr]){ctx.beginPath();ctx.arc(ox,y,R+3,0,TAU);ctx.stroke();}
      ctx.beginPath();ctx.arc(o.x,y,12,0,TAU);ctx.stroke();
      txt("spread "+Math.round(o.d),W/2,y-R-10,10,"#fff",700);
    }else{
      ctx.setLineDash([4,3]);ctx.strokeRect(o.x-o.s-4,y-o.s-4,o.s*2+8,o.s*2+8);ctx.setLineDash([]);
      ctx.fillStyle="#fff";ctx.fillRect(o.x+o.s-4,y+o.s-4,9,9);
    }
  }
  ctx.fillStyle="rgba(255,255,255,.9)";
  txt("\u25B6 "+E.t.toFixed(3)+"s",6,BY-7,11,"#fff",700,"left");
  if(E.rec)txt(T.on?"REC: tap Z or X on the beat":"REC armed: press Play",W/2,24,13,"#ff7a96",800);
  if(!chart.notes.length&&!chart.hz.length)txt("Empty chart. Pick + Note and click the lane.",W/2,H/2,14,"#cfcaf5",600);
}

/* ================= main loop ================= */
function updEditor(dt){
  for(const s of stars){s.y+=s.s*(30+en*50)*dt;if(s.y>H){s.y=-2;s.x=Math.random()*W;}}
  flash=Math.max(0,flash-dt*8);punch*=Math.exp(-dt*9);shake=0;
  if(T.on){
    const prev=E.t;E.t=Math.max(0,tpNow()+off);
    if(E.t>=dur){edPause();E.t=dur;}
    for(const n of chart.notes){
      if(n.t<=prev)continue;if(n.t>E.t)break;
      if(E.tick)beep(1200,.04,"square",.03);
      fxJump(dv,n.d);fxGem(n,0);
    }
  }
  st=E.t;d=dAt(chart,E.t);
  if(T.on)dv=lerp(dv,d,1-Math.exp(-dt*45));else dv=d;
}
let last=performance.now();
function frame(now){
  const dt=clamp((now-last)/1000,0,1/30);last=now;
  clock+=dt;
  if(mode==="editor")updEditor(dt);else updGame(dt);
  updFx(dt);calc();
  if(mode!=="editor"||T.on)beatFx();else lastBi=bi;
  drawScene(mode==="editor");
  if(mode==="editor"){drawEditorLayer();drawTL();}else drawGameUI();
  requestAnimationFrame(frame);
}

/* ================= keyboard ================= */
function edKey(e){
  const tag=e.target&&e.target.tagName,typing=tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT";
  if(!$("modal").hidden){if(e.code==="Escape")closeShare();return;}
  if(e.code==="Escape"){
    if(typing){e.target.blur();return;}
    if(E.sel){E.sel=null;refreshInsp();}else leaveEditor();
    return;
  }
  if(typing)return;
  const ctrl=e.ctrlKey||e.metaKey;
  if(ctrl&&e.code==="KeyZ"){e.preventDefault();e.shiftKey?redo():undo();return;}
  if(ctrl&&e.code==="KeyY"){e.preventDefault();redo();return;}
  if(ctrl||e.altKey)return;
  switch(e.code){
    case"Space":e.preventDefault();if(!e.repeat)togglePlay();break;
    case"KeyV":setTool("sel");break;
    case"KeyN":setTool("note");break;
    case"KeyH":setTool("hz");break;
    case"KeyT":edTest();break;
    case"KeyR":if(!e.repeat)toggleRec();break;
    case"KeyZ":case"KeyX":if(E.rec&&!e.repeat)recTap();break;
    case"Delete":case"Backspace":e.preventDefault();delSel();break;
    case"ArrowLeft":case"ArrowRight":{
      e.preventDefault();const dir=e.code==="ArrowRight"?1:-1;
      if(e.shiftKey){edSeek(E.t+dir);break;}
      const avg=(beats[beats.length-1]-beats[0])/(beats.length-1),unit=snapDiv?avg/snapDiv:.01;
      let n=snapT(E.t+dir*unit*.6);if(Math.abs(n-E.t)<1e-4)n=snapT(E.t+dir*unit*1.2);
      edSeek(n);break;
    }
    case"Home":edSeek(0);break;
    case"End":edSeek(dur);break;
    case"Digit1":case"Digit2":case"Digit3":case"Digit4":{
      const v=[1,2,4,0][+e.code.slice(5)-1];snapDiv=v;$("snap").value=String(v);break;
    }
  }
}
addEventListener("keydown",e=>{if(mode==="editor")edKey(e);else gameKey(e);});
addEventListener("keyup",e=>{
  if(e.code==="Space"&&e.target&&e.target.tagName==="BUTTON")e.preventDefault();
});
addEventListener("blur",()=>{E.drag=null;});
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)return;
  if(mode==="game")pauseGame();else edPause();
});

/* ================= boot ================= */
try{
  ac=new(window.AudioContext||window.webkitAudioContext)();latency();
  const bin=atob($("a").textContent.trim()),u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  ac.decodeAudioData(u.buffer,b=>{buf=b;dur=b.duration;peaks=mkPeaks(b);state="menu";setOv("menu");},()=>{state="err";});
}catch(e){state="err";}
recomputeConf();refreshAll();

requestAnimationFrame(frame);
})();

