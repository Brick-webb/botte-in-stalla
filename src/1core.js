'use strict';
const W=1280,H=720,GS=610,WW=1800;
const cv=document.getElementById('c'),mctx=cv.getContext('2d');let ctx=mctx;
let DPR=1;
function fit(){const s=Math.min(innerWidth/W,innerHeight/H);DPR=Math.min(2,s*(window.devicePixelRatio||1))||1;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cv.style.width=W*s+'px';cv.style.height=H*s+'px';}
addEventListener('resize',fit);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2,D2R=Math.PI/180;
const INK='#150d14';
const _sh={};
function shade(c,f){const k=c+f;if(_sh[k])return _sh[k];let n=parseInt(c.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;if(f<0){r*=1+f;g*=1+f*.95;b*=1+f*.8}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return _sh[k]='rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
const PC=['#ff4b3e','#3aa5ff','#ffc933','#45d67a'];
/* ---------- INPUT ---------- */
const keys={};
const KB=[
 {l:['KeyA'],r:['KeyD'],u:['Space','KeyW'],d:['KeyS'],atk:['Mouse0'],grd:['Mouse2'],dod:['ShiftLeft'],spc:['KeyQ'],ult:['KeyR']},
 {l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],atk:['Numpad1','KeyJ'],grd:['Numpad2','KeyK'],dod:['Numpad3','KeyL'],spc:['Numpad4','KeyU'],ult:['Numpad5','KeyI']}];
// nei menu la barra spaziatrice conferma e il mouse clicca i pulsanti; in combattimento il mouse picchia
const KM={l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],atk:['Space'],grd:[],dod:['ShiftLeft'],spc:[],ult:[]};let wasLive=false;const latch={};
const live=()=>typeof G!=='undefined'&&G.scr==='fight'&&!G.paused&&!G.res&&!(G.tut&&G.tut.end);
const ACTS=['l','r','u','d','atk','grd','dod','spc','ult'];
const ui={ok:false,back:false,click:null,mx:-1,my:-1,anyKey:false};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(!e.repeat){keys[e.code]=true;ui.anyKey=true;if(e.code==='Enter'||e.code==='NumpadEnter')ui.ok=true;if(e.code==='Escape'||e.code==='Backspace')ui.back=true;if(e.code==='KeyM')AU.toggle();}
 if(/^(Arrow|Space|Numpad|Backspace|Tab)/.test(e.code))e.preventDefault();AU.init();});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(typeof G!=='undefined'&&G.scr==='fight'&&!G.auto)G.paused=true;});
function mpos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
cv.addEventListener('mousemove',e=>{[ui.mx,ui.my]=mpos(e)});
addEventListener('mousedown',e=>{window.focus();AU.init();if(live()){if(e.button===0||e.button===2){keys['Mouse'+e.button]=latch['Mouse'+e.button]=true}e.preventDefault()}else if(e.button===0&&e.target===cv)ui.click=mpos(e);else if(e.button===2)ui.back=true});
addEventListener('mouseup',e=>{keys['Mouse'+e.button]=false});
addEventListener('contextmenu',e=>e.preventDefault());
const DEVN=['Tastiera 1','Tastiera 2','Pad 1','Pad 2','Pad 3','Pad 4'];
const dev=[0,1,2,3,4,5].map(()=>({now:{},prev:{},e:{}}));
function pollDevs(){const lv=live();
 const pads=navigator.getGamepads?[...navigator.getGamepads()].filter(Boolean):[];
 for(let i=0;i<6;i++){const d=dev[i];d.prev=d.now;const n={};
  if(i<2){const m=i||lv?KB[i]:KM;for(const a of ACTS)n[a]=m[a].some(k=>keys[k]||latch[k]);if(!i&&lv!==wasLive)d.prev=n}
  else{const p=pads[i-2];if(p){const b=k=>!!(p.buttons[k]&&p.buttons[k].pressed),x=p.axes[0]||0,y=p.axes[1]||0;
   n.l=b(14)||x<-.45;n.r=b(15)||x>.45;n.u=b(12)||b(0);n.d=b(13)||y>.55;n.up=y<-.55;n.atk=b(2);n.dod=b(1);n.spc=b(3);n.ult=b(5)||b(7);n.grd=b(4)||b(6);n.start=b(9);n.a=b(0);n.on=true}}
  d.now=n;const e={};for(const a in n)e[a]=n[a]&&!d.prev[a];d.e=e;}
 wasLive=lv;latch.Mouse0=latch.Mouse2=false;
}
/* ---------- AUDIO ---------- */
const AU={c:null,mute:false,step:0,next:0,int:1,
 init(){if(this.c){if(this.c.state==='suspended')this.c.resume();return}try{const A=window.AudioContext||window.webkitAudioContext;this.c=new A();const c=this.c;this.m=c.createDynamicsCompressor();this.g=c.createGain();this.g.gain.value=.7;this.m.connect(this.g);this.g.connect(c.destination);this.mus=c.createGain();this.mus.gain.value=.3;this.mus.connect(this.m);
  const b=this.nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.next=c.currentTime+.1;setInterval(()=>this.tick(),60)}catch(e){this.c=null}},
 toggle(){this.mute=!this.mute;if(this.g)this.g.gain.value=this.mute?0:.7},
 noise(t,dur,f,q,v,type='bandpass',f2,out){const c=this.c,s=c.createBufferSource();s.buffer=this.nb;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(out||this.m);s.start(t,Math.random()*.5,dur+.02)},
 tone(t,dur,f,f2,v,type='sine',out){const c=this.c,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out||this.m);o.start(t);o.stop(t+dur+.02)},
 play(n,p=1){if(!this.c||this.mute)return;const t=this.c.currentTime,r=rnd(.9,1.12)*p;switch(n){
  case'sw':this.noise(t,.11,900*r,1.2,.16,'bandpass',2600*r);break;
  case'hit':this.noise(t,.09,1700*r,.7,.6);this.tone(t,.13,190*r,60,.7,'triangle');break;
  case'big':this.noise(t,.22,900*r,.5,.9,'lowpass',200);this.tone(t,.3,150*r,38,1,'sine');this.noise(t,.06,3200,1,.4);break;
  case'blk':this.tone(t,.08,520*r,340,.25,'square');this.noise(t,.05,2600,2,.3);break;
  case'par':this.tone(t,.4,1320,1310,.35,'triangle');this.tone(t+.04,.45,1980,1970,.3,'triangle');break;
  case'jmp':this.tone(t,.14,220*r,420*r,.14,'triangle');break;
  case'dod':this.noise(t,.18,500,1,.25,'bandpass',3000);break;
  case'spc':this.tone(t,.25,300*r,900*r,.25,'sawtooth');this.noise(t,.2,1500,1,.2);break;
  case'ult':this.tone(t,.9,70,420,.4,'sawtooth');this.noise(t,.9,300,1,.35,'bandpass',5000);this.tone(t+.75,.5,880,860,.3,'square');break;
  case'boom':this.noise(t,.6,700,.4,1,'lowpass',60);this.tone(t,.5,110,28,1);break;
  case'ko':this.tone(t,1.1,220,40,.6,'sawtooth');this.noise(t,.9,1200,.4,.9,'lowpass',80);break;
  case'sel':this.tone(t,.06,660,660,.16,'square');break;
  case'ok':this.tone(t,.08,660,660,.2,'square');this.tone(t+.07,.14,990,990,.2,'square');break;
  case'bel':this.tone(t,.9,1250,1240,.35,'triangle');this.tone(t,.6,2510,2490,.2);break;
  case'win':[523,659,784,1046].forEach((f,i)=>this.tone(t+i*.11,.28,f,f,.22,'square'));break;}},
 tick(){const c=this.c;if(!c||c.state!=='running')return;if(this.next<c.currentTime)this.next=c.currentTime+.05;const s16=60/134/4;while(this.next<c.currentTime+.15){this.seq(this.step++,this.next,s16);this.next+=s16}},
 song(T){/* ritornello originale; se il giocatore ha caricato un suo file usa quello */const c=this.c;if(!c||this.mute)return;const t0=T??c.currentTime+.02,L=3.95;if(this.mus&&this.mus.gain.setTargetAtTime){this.mus.gain.setTargetAtTime(.0001,t0,.03);this.mus.gain.setTargetAtTime(.3,t0+L,.3)}
  if(this.jk){const s=c.createBufferSource(),g=c.createGain();s.buffer=this.jk.buf;g.gain.setValueAtTime(.9,t0);g.gain.setValueAtTime(.9,t0+L-.3);g.gain.linearRampToValueAtTime(.001,t0+L+.3);s.connect(g);g.connect(this.m);s.start(t0,Math.min(this.jk.from,Math.max(0,this.jk.buf.duration-1)),L+.4);return}
  const b=60/128,N=n=>440*Math.pow(2,(n-69)/12),R=[45,41,48,43];
  for(let i=0;i<8;i++){const t=t0+i*b,r=R[i>>1];this.tone(t,.22,150,44,.95);this.noise(t,.02,4000,1,.3);if(i%2)this.noise(t,.16,1700,.7,.55);this.noise(t+b/2,.06,9000,1,.28,'highpass');for(const o of[.5,.75])this.tone(t+o*b,b*.24,N(r),N(r),.42,'sawtooth');for(const k of[0,i>>1===0?3:4,7])for(const dt of[1,1.006])this.tone(t+b/2,b*.42,N(r+24+k)*dt,0,.07,'sawtooth')}
  // voce sintetica: melodia nuova, scritta per il gioco
  const V=[[0,76,.5,'o'],[.75,76,.25,'a'],[1,79,.5,'e'],[1.5,77,.5,'a'],[2,72,.75,'o'],[3,74,.25,'a'],[3.25,76,.25,'e'],[3.5,77,.5,'a'],[4,79,.5,'o'],[4.75,79,.25,'a'],[5,81,.5,'e'],[5.5,79,.5,'a'],[6,74,.5,'o'],[6.5,76,.5,'a'],[7,83,.9,'e']],FM={o:[480,900],a:[800,1250],e:[430,2050]};
  for(const[q,n,d,v]of V){const t=t0+q*b,D=d*b*.94,o=c.createOscillator(),o2=c.createOscillator(),lf=c.createOscillator(),lg=c.createGain(),g=c.createGain();o.type='sawtooth';o2.type='square';o.frequency.setValueAtTime(N(n-12)*.94,t);o.frequency.exponentialRampToValueAtTime(N(n-12),t+.05);o2.frequency.value=N(n-12)*1.004;lf.frequency.value=6;lg.gain.value=5;lf.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.9,t+.03);g.gain.setValueAtTime(.8,t+D*.7);g.gain.linearRampToValueAtTime(.0001,t+D);for(const[i,F]of FM[v].entries()){const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=F;f.Q.value=5;const k=c.createGain();k.gain.value=i?.7:1.1;o.connect(f);o2.connect(f);f.connect(k);k.connect(g)}g.connect(this.m);for(const x of[o,o2,lf]){x.start(t);x.stop(t+D+.05)}}},
 seq(s,t,d){const o=this.mus,b=s%16,bar=(s>>4)%8,hot=G&&G.scr==='fight',R=[41.2,41.2,49,36.7,41.2,41.2,55,49][bar];
  if(b%4===0)this.tone(t,.16,130,42,hot?.9:.5,'sine',o);
  if(b%8===4&&hot)this.noise(t,.15,1800,.6,.6,'bandpass',900,o);
  if(b%2===0)this.noise(t,.03,8000,1,b%4===2?.3:.13,'highpass',0,o);
  const bl=[1,0,0,1,0,0,2,0,1,0,1,0,0,1.5,0,2][b];if(bl)this.tone(t,d*1.7,R*bl*2,R*bl*2,.34,'sawtooth',o);
  const mel=[0,0,3,0,7,0,0,10,0,7,0,3,0,5,0,0][b];if(mel&&bar%4>1&&hot)this.tone(t,d*1.4,R*8*Math.pow(2,mel/12),0,.12,'square',o);
  if(!hot&&b%4===2){for(const k of[0,3,7])this.tone(t,.16,R*4*Math.pow(2,k/12),0,.07,'triangle',o)}}
};
/* ---------- POSE ----------  0:x 1:y 2:r 3:t 4:h 5,6 fa 7,8 ba 9,10 fl 11,12 bl ; 0=giù 90=avanti 180=su */
const DEF={x:0,y:0,r:0,t:8,h:0,fa:[35,110],ba:[15,120],fl:[25,-5],bl:[-22,-34]};
function P(o,b=DEF){o={...b,...o};return[o.x,o.y,o.r,o.t,o.h,...o.fa,...o.ba,...o.fl,...o.bl]}
const LEG=65,ARM=[41,37],TOR=65,HS=.7;
function solve(p,L,z){ // punti locali, y verso l'alto negativa, piede più basso a y=0
 const s=L.S||1,l=(L.leg.l||LEG)*s,k=L.arm.k||1,a0=ARM[0]*s*k,a1=ARM[1]*s*k,tl=(L.T||TOR)*s,zf=z&&z.f||1,zb=z&&z.b||1,zl=z&&z.l||1;
 const v=(q,a,n)=>[q[0]+Math.sin(a*D2R)*n,q[1]+Math.cos(a*D2R)*n];
 const td=[Math.sin(p[3]*D2R),-Math.cos(p[3]*D2R)],hip=[0,0],ch=[td[0]*tl,td[1]*tl];
 const ta=p[3]*D2R,sx=(n)=>[ch[0]+Math.cos(ta)*n-td[0]*10,ch[1]+Math.sin(ta)*n-td[1]*10];
 const w=L.w||22,hw=L.hw||14,tq=clamp((p[5]-p[7])/75,-1,1)*w*.3,fs=sx(-w*.66+tq),bs=sx(w*.62-tq),fh=[-hw*.45,2],bh=[hw*.55,2];
 const fe=v(fs,p[5],a0*zf),fw=v(fe,p[6],a1*zf),be=v(bs,p[7],a0*zb),bw=v(be,p[8],a1*zb),fk=v(fh,p[9],l*zl),ff=v(fk,p[10],l*zl),bk=v(bh,p[11],l),bf=v(bk,p[12],l);
 const ha=(p[3]*.55+p[4]*.8)*D2R,nd=(L.nk||29)*s,hd=[ch[0]+3+Math.sin(ha)*nd,ch[1]-Math.cos(ha)*nd];
 const o={hip,ch,fs,bs,fe,fw,be,bw,fh,bh,fk,ff,bk,bf,hd};
 const c=Math.cos(p[2]*D2R),n=Math.sin(p[2]*D2R);if(p[2])for(const k in o){const q=o[k];o[k]=[q[0]*c-q[1]*n,q[0]*n+q[1]*c]}
 let m=Math.max(o.ff[1]+11,o.bf[1]+11,o.hip[1]+16,o.fk[1]+10,o.bk[1]+10);
 if(Math.abs(p[2])>20)m=Math.max(m,o.hd[1]+24,o.ch[1]+w*.8,o.fw[1]+8);
 for(const k in o){o[k][0]+=p[0];o[k][1]-=m+p[1]}
 return o}
/* ---------- MOSSE ---------- st windup, ac attivi, rc recupero, pw peso danno, rg portata, ad avanzamento */
const M={
 jab:{n:'Diretto',st:4,ac:3,rc:11,pw:.7,rg:98,ad:4,w:{t:2,fa:[20,130],ba:[10,120]},s:{t:12,fa:[88,90],ba:[20,130],fl:[32,0],bl:[-28,-36]}},
 cross:{n:'Gancio destro',st:5,ac:3,rc:12,pw:.9,rg:104,ad:5,w:{t:-6,ba:[-40,70],fa:[40,130]},s:{t:24,ba:[94,91],fa:[10,130],fl:[42,2],bl:[-42,-52]}},
 hook:{n:'Gancio',st:6,ac:3,rc:13,pw:1,rg:92,ad:5,w:{t:-10,fa:[-60,20]},s:{t:20,h:6,fa:[98,40],ba:[20,130],fl:[36,0],bl:[-36,-44]}},
 upper:{n:'Montante',st:6,ac:4,rc:15,pw:1.2,rg:88,ad:4,up:1,w:{t:26,fa:[-20,50],fl:[60,-20],bl:[-10,-60]},s:{t:-10,h:-10,fa:[150,172],ba:[0,80],fl:[14,4],bl:[-16,-24],y:14}},
 body:{n:'Colpo al fianco',st:5,ac:3,rc:12,pw:.9,rg:92,ad:5,w:{t:20,ba:[-50,40],fl:[50,-10]},s:{t:36,ba:[70,80],fa:[30,140],fl:[62,-8],bl:[-34,-60]}},
 elbow:{n:'Gomitata',st:5,ac:3,rc:12,pw:1,rg:80,ad:7,w:{t:-6,fa:[-30,80]},s:{t:22,fa:[96,218],ba:[10,110],fl:[40,0],bl:[-38,-46]}},
 backf:{n:'Pugno girato',st:7,ac:3,rc:13,pw:1.1,rg:100,ad:4,tw:1,w:{t:0,fa:[60,150],ba:[40,140]},s:{t:8,fa:[100,92],ba:[-60,-40],fl:[30,0],bl:[-30,-36]}},
 palm:{n:'Doppio palmo',st:7,ac:4,rc:15,pw:1.2,rg:96,ad:7,w:{t:-8,fa:[-30,80],ba:[-20,90],fl:[40,-10]},s:{t:26,fa:[84,94],ba:[88,96],fl:[50,0],bl:[-46,-56]}},
 over:{n:'Martello',st:9,ac:4,rc:16,pw:1.4,rg:100,ad:4,w:{t:-16,h:-8,fa:[195,215],ba:[190,210],y:10},s:{t:40,h:8,fa:[62,48],ba:[66,50],fl:[52,-4],bl:[-32,-58]}},
 low:{n:'Calcio basso',st:5,ac:3,rc:12,pw:.8,rg:102,ad:3,k:1,w:{t:0,fl:[-20,-70]},s:{t:-8,fl:[56,52],bl:[-10,-24],fa:[-10,60],ba:[50,120]}},
 mid:{n:'Calcio frontale',st:6,ac:3,rc:14,pw:1,rg:112,ad:4,k:1,w:{t:-6,fl:[90,-20],bl:[-6,-20]},s:{t:-24,fl:[94,92],bl:[-8,-14],fa:[-20,50],ba:[40,110]}},
 high:{n:'Calcio alto',st:7,ac:3,rc:15,pw:1.1,rg:104,ad:3,k:1,w:{t:-10,fl:[100,10],bl:[-6,-14]},s:{t:-40,fl:[128,124],bl:[-4,-10],fa:[-30,30],ba:[20,80]}},
 knee:{n:'Ginocchiata',st:5,ac:3,rc:12,pw:1,rg:82,ad:8,k:1,w:{t:10,fl:[-20,-60],fa:[90,110],ba:[90,110]},s:{t:-6,fl:[108,-8],bl:[-16,-22],fa:[40,20],ba:[50,30],y:8}},
 round:{n:'Calcio girato',st:9,ac:4,rc:16,pw:1.3,rg:112,ad:4,tw:1,k:1,w:{t:6,fl:[50,-30],bl:[-6,-10],fa:[60,140]},s:{t:-34,fl:[104,102],bl:[-10,-14],fa:[-60,-30],ba:[60,100]}},
 sweep:{n:'Spazzata',st:7,ac:4,rc:15,pw:1,rg:108,ad:3,k:1,tw:1,w:{t:30,fl:[70,-60],bl:[60,-70]},s:{t:24,fl:[86,89],bl:[84,-66],fa:[-50,-20],ba:[40,20]}},
 axe:{n:'Calcio ad ascia',st:10,ac:4,rc:15,pw:1.35,rg:98,ad:5,k:1,w:{t:-22,fl:[164,168],bl:[-4,-8],fa:[-20,20]},s:{t:14,fl:[62,56],bl:[-22,-34],fa:[-50,-10],ba:[10,70]}},
 fly:{n:'Calcio volante',st:7,ac:6,rc:15,pw:1.4,rg:118,ad:12,k:1,w:{t:16,fl:[80,-30],bl:[50,-60],y:24},s:{t:-32,fl:[92,92],bl:[60,-70],fa:[-40,0],ba:[30,90],y:62}},
 head:{n:'Testata',st:8,ac:3,rc:14,pw:1.3,rg:84,ad:7,w:{t:-24,h:-24,fa:[60,100],ba:[60,100]},s:{t:44,h:26,fa:[-46,-20],ba:[-40,-14],fl:[48,-2],bl:[-40,-56]}},
 shou:{n:'Spallata',st:7,ac:5,rc:15,pw:1.3,rg:84,ad:12,w:{t:-10,fa:[20,130],fl:[40,-20]},s:{t:34,h:-8,fa:[52,150],ba:[-30,40],fl:[56,4],bl:[-46,-56]}},
 stomp:{n:'Pestone',st:9,ac:4,rc:15,pw:1.2,rg:92,ad:4,k:1,w:{t:-12,fl:[116,20],bl:[-6,-12],fa:[60,120]},s:{t:18,fl:[44,18],bl:[-24,-40],fa:[-30,30],ba:[-20,40]}},
 flip:{n:'Rovesciata',st:9,ac:6,rc:16,pw:1.5,rg:108,ad:5,k:1,sp:-1,w:{t:-10,fl:[60,-20],bl:[30,-50],y:26,fa:[150,170]},s:{t:-20,fl:[118,116],bl:[60,10],fa:[120,150],ba:[100,140],y:64}},
 brk:{n:'Elicottero',st:8,ac:7,rc:15,pw:1.3,rg:112,ad:4,k:1,tw:2,w:{r:150,t:0,fa:[176,176],ba:[170,175],fl:[30,-10],bl:[-30,-50]},s:{r:180,t:0,fa:[178,178],ba:[172,176],fl:[84,82],bl:[-84,-82]}},
 slap:{n:'Manata',st:5,ac:3,rc:11,pw:.8,rg:100,ad:4,w:{t:-8,fa:[-70,-40]},s:{t:16,fa:[92,104],ba:[-10,60],fl:[32,0],bl:[-30,-38]}},
 slapb:{n:'Manrovescio',st:5,ac:3,rc:11,pw:.8,rg:100,ad:4,w:{t:8,ba:[60,200],fa:[10,90]},s:{t:14,ba:[96,84],fa:[-30,40],fl:[34,0],bl:[-32,-40]}},
 lariat:{n:'Trottola',st:8,ac:7,rc:16,pw:1.4,rg:104,ad:6,tw:2,w:{t:0,fa:[40,60],ba:[-40,-60],fl:[40,-10]},s:{t:6,fa:[92,92],ba:[-92,-92],fl:[28,0],bl:[-28,-34]}},
 cart:{n:'Ruota',st:8,ac:6,rc:14,pw:1.2,rg:104,ad:9,k:1,sp:1,w:{t:20,fa:[150,170],ba:[140,170]},s:{t:0,fa:[172,176],ba:[165,172],fl:[50,48],bl:[-50,-48],y:22}},
 swing:{n:'Fendente',st:6,ac:4,rc:13,pw:1.1,rg:128,ad:4,wp:1,w:{t:-14,fa:[190,230],ba:[20,110]},s:{t:24,fa:[86,64],ba:[-20,60],fl:[42,0],bl:[-38,-46]}},
 upsw:{n:'Fendente in su',st:6,ac:4,rc:13,pw:1.1,rg:122,ad:4,up:1,wp:1,w:{t:26,fa:[-30,-10],fl:[54,-16]},s:{t:-12,fa:[128,140],ba:[-20,50],fl:[26,0],bl:[-28,-34]}},
 stab:{n:'Affondo',st:5,ac:3,rc:12,pw:.9,rg:138,ad:7,wp:1,w:{t:-6,fa:[-30,90],ba:[30,120]},s:{t:20,fa:[88,90],ba:[-60,-30],fl:[56,2],bl:[-48,-56]}},
 bash:{n:'Mazzata',st:10,ac:4,rc:17,pw:1.6,rg:122,ad:5,wp:1,w:{t:-22,h:-10,fa:[200,220],ba:[190,215],y:18},s:{t:44,h:6,fa:[64,52],ba:[60,50],fl:[54,-4],bl:[-36,-60]}},
 slam:{n:'Schianto',st:12,ac:5,rc:20,pw:1.9,rg:140,ad:4,quake:1,w:{t:-18,fa:[190,200],ba:[186,196],y:40,fl:[50,-40],bl:[20,-60]},s:{t:62,h:-10,fa:[30,10],ba:[36,14],fl:[86,-20],bl:[10,-82]}},
 rise:{n:'Doppio montante',st:7,ac:5,rc:16,pw:1.4,rg:92,ad:5,up:1,w:{t:30,fa:[-20,30],ba:[-10,40],fl:[64,-24]},s:{t:-16,h:-12,fa:[152,170],ba:[146,166],fl:[20,-30],bl:[-14,-50],y:40}},
};
for(const k in M){const m=M[k];m.k_=k;m.rg+=16;m.W=P({x:-11,...m.w});m.Sx=P({x:15,...m.s});m.Fo=m.Sx.slice();m.Fo[3]+=7;m.Fo[4]+=5;m.Fo[6]-=16;m.Fo[8]-=10;if(m.k)m.Fo[10]-=20;m.Fo[0]+=4}
const PO={
 jumpU:P({t:4,fa:[140,160],ba:[20,100],fl:[70,-20],bl:[-6,-60]}),jumpD:P({t:12,fa:[110,130],ba:[80,110],fl:[40,-14],bl:[-20,-60]}),
 block:P({t:-2,h:8,fa:[62,168],ba:[70,160],fl:[44,-14],bl:[-24,-50]}),dodge:P({t:38,h:-20,fa:[-40,0],ba:[-30,10],fl:[74,-16],bl:[-40,-76]}),
 hitA:P({t:-26,h:-22,fa:[60,40],ba:[-30,-10],fl:[24,2],bl:[-26,-44]}),hitB:P({t:38,h:20,fa:[30,60],ba:[40,80],fl:[30,-14],bl:[-16,-42]}),
 air:P({r:-62,t:10,h:-10,fa:[120,140],ba:[60,90],fl:[50,20],bl:[10,-30]}),down:P({r:-90,t:-2,h:-6,fa:[-20,-8],ba:[30,50],fl:[8,-6],bl:[22,-10]}),
 getup:P({t:48,h:-20,fa:[20,10],ba:[30,20],fl:[84,-20],bl:[10,-80]}),stun:P({t:16,h:18,fa:[8,14],ba:[4,20],fl:[26,-10],bl:[-16,-36]}),
 ult:P({t:-10,h:-12,fa:[150,190],ba:[-40,30],fl:[36,-6],bl:[-30,-40]}),cast:P({t:14,fa:[92,92],ba:[-30,40],fl:[40,0],bl:[-36,-44]}),castW:P({t:-14,fa:[-60,-10],ba:[60,120]}),airk:P({t:-26,fl:[76,74],bl:[50,-70],fa:[-40,10],ba:[40,110]})
};
