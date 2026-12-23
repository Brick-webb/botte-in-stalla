/* ---------- COMBATTIMENTO ---------- */
const G={scr:'title',F:[],pr:[],pa:[],pop:[],t:0,hs:0,slow:0,shake:0,flash:0,cam:{x:900,y:0,z:1},stage:0,chat:[],auto:false};
const spark=(x,y,n,col,v=8,sz=5)=>{for(let i=0;i<n&&G.pa.length<340;i++){const a=rnd(TAU),s=rnd(.3,1)*v;G.pa.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,l:rnd(14,30),m:30,s:rnd(.5,1)*sz,c:Array.isArray(col)?pick(col):col,g:.35,k:0})}};
const ring=(x,y,r,c,l=14,w=8)=>G.pa.push({x,y,vx:0,vy:0,l,m:l,s:r,c,k:1,w,g:0});
const burst=(x,y,s,c)=>G.pa.push({x,y,vx:0,vy:0,l:8,m:8,s,c,k:2,g:0,a:rnd(TAU)});
const dust=(x,n=5,v=3)=>{for(let i=0;i<n;i++)G.pa.push({x:x+rnd(-14,14),y:-4,vx:rnd(-v,v),vy:rnd(-1.6,-.2),l:rnd(16,30),m:30,s:rnd(6,13),c:'#e8d6b4',g:0,k:3})};
const pop=(x,y,s,c,z=26,l=44)=>G.pop.push({x,y,s,c,z,l,m:l});
const CHAT=['MA CHE COMBO','CLIPPATELAAA','NOOOO','GG','AHAHAH','È FORTISSIMO','F in chat','ALLENATI','PARA OGNI TANTO','MA DAIII','CHE BOTTA','ANCORA!','RIVINCITA SUBITO','LAG','+1','GIOCATA PAZZESCA','EZ','CHE FINALE','HYPE','SCHIVA!'],NICK=['zioperossa','fieno_fresco','pizza4stagioni','nonna_gamer','lag_eterno','mr_cavallo','gigi_il_mod','trattorino','tastieraunta','sub_da_ieri'];
const chat=(s)=>{G.chat.push({n:pick(NICK),s:s||pick(CHAT),c:pick(['#ff7a6b','#7ac4ff','#ffd35c','#7be79b','#d79bff']),l:300});if(G.chat.length>6)G.chat.shift()};
class Fighter{
 constructor(ci,slot,o={}){this.c=CH[ci];this.ci=ci;this.slot=slot;this.dev=o.dev;this.cpu=o.cpu||0;this.team=o.team??slot;this.pcol=PC[slot];this.maxhp=this.c.hp;this.en=0;this.wins=0;this.ai={t:0,h:{},b:0};this.reset(o.x||900,o.f||1)}
 reset(x,f){this.x=x;this.y=0;this.vx=0;this.vy=0;this.f=f;this.hp=this.gh=this.maxhp;this.st='idle';this.t=0;this.pose=this.c.st.slice();this.pv=null;this.sw=0;this.sv=0;this.inv=0;this.spcd=0;this.guard=100;this.dead=false;this.hc=0;this.hcT=0;this.cmb=0;this.cmbT=0;this.cmbD=0;this.buf=0;this.step=0;this.slowT=0;this.spin=0;this.tw=0;this.jug=0;this.wp=0;this.trail=[];this.inp={};this.pin={};this.hitset=new Set();this.dcd=0;this.white=0;this.hs=0;this.proj=0}
 set(s){this.st=s;this.t=0;this.spin=0;this.tw=0}
 get free(){return this.st==='idle'||this.st==='jump'&&!this.airUsed}
 foes(){return G.F.filter(o=>o.team!==this.team&&!o.dead)}
 near(){let b=null,d=1e9;for(const o of this.foes()){const q=Math.abs(o.x-this.x);if(q<d){d=q;b=o}}return b}
}
function comboStart(f,i){const b=f.c.cb[i],m=b.m;f.step=i;f.set('atk');f.hitset.clear();f.conn=false;const n=f.near(),lr=(f.inp.r?1:0)-(f.inp.l?1:0);if(G.F.length>2&&lr)f.f=lr;else if(n&&(Math.abs(n.x-f.x)<260||i===0&&!lr))f.f=n.x>=f.x?1:-1;const dx=n?Math.abs(n.x-f.x):999;f.vx=f.f*(dx>62?m.ad*(dx>m.rg*.8?1.25:.7):0);AU.play('sw',1.3-m.pw*.3);f.buf=0}
function hurt(a,d,h){
 if(d.dead||d.inv>0||d.st==='win'||d.st==='lose'||d.jug>16||d.st==='down'||d.st==='getup'||(d.st==='dodge'&&d.t<17))return 0;
 const dir=h.dir||(a&&a.x>d.x?-1:1),hx=h.x??d.x,hy=h.y??d.y-110;
 if(d.st==='block'&&d.y>=-2&&!h.unb){d.nblk=(d.nblk||0)+1;
  if(d.t<9&&h.melee){a.set('stun');a.stunT=46;a.vx=-a.f*5;d.en=Math.min(100,d.en+14);d.guard=100;G.hs=10;AU.play('par');ring(d.x+d.f*40,d.y-120,90,'#fff',16,8);spark(d.x+d.f*40,d.y-120,14,['#fff','#ffe27a'],9);pop(d.x,d.y-230,'PARATA PERFETTA','#ffe27a',30);d.set('idle');return 3}
  d.guard-=h.gd||(8+h.dmg*.12);d.hp=Math.max(1,d.hp-h.dmg*.12);d.vx=dir*(h.kb||4)*.8;d.bs=10;AU.play('blk');spark(d.x+d.f*36,hy,6,['#bfe3ff','#fff'],6);G.hs=Math.max(G.hs,3);
  if(d.guard<=0){d.guard=100;d.set('stun');d.stunT=80;pop(d.x,d.y-230,'GUARDIA ROTTA','#ff6b4b',30);AU.play('big');G.shake=8}return 2}
 const sc=Math.max(.45,1-d.hc*.05),dm=h.dmg*sc;d.hp-=dm;d.hc++;d.hcT=60;d.white=5;d.slowT=h.slow?150:d.slowT;
 if(a){a.cmb=a.cmbT>0?a.cmb+1:1;a.cmbT=62;a.cmbD=(a.cmb===1?0:a.cmbD)+dm;if(!h.isUlt)a.en=Math.min(100,a.en+dm*.17)}d.en=Math.min(100,d.en+dm*.12);
 const big=h.launch||h.big;G.hs=Math.max(G.hs,h.hs??(big?9:3+(h.dmg>40?2:0)));G.shake=Math.max(G.shake,big?11:3);
 const ap=a?a.c.col:'#fff';burst(hx,hy,big?58:34,'#fff');spark(hx,hy,big?16:8,['#fff',ap,'#ffd35c'],big?13:8,big?7:5);if(big)ring(hx,hy,90,ap,16,10);AU.play(big?'big':'hit',big?1:rnd(.9,1.2));
 if(d.hc>=20&&!h.isUlt&&!h.launch){h={...h,launch:1,kb:9};d.jug=17}
 if(d.hp<=0){d.hp=0;d.dead=true;d.set('air');d.vx=dir*9;d.vy=-13;d.f=-dir;AU.play('ko');G.slow=70;G.flash=10;G.shake=18;if(alive().size>1)pop(d.x,d.y-240,'K.O.','#ff4b3e',54,70);G.koT=G.t;chat();chat('F in chat');return 1}
 if(h.launch||d.y<-4||d.st==='air'){d.jug++;d.set('air');d.f=-dir;d.vx=dir*(h.kb||6);d.vy=h.launch?-(h.ky||11):-(h.ky||5)}
 else{d.set(h.stunT?'stun':'hit');d.stunT=h.stunT||h.stun||22;d.hv=d.hc%2;d.vx=dir*(h.kb||3);d.f=-dir}
 if(a&&a.cmb>5&&Math.random()<.35)chat();
 return 1}
function melee(f,b){const m=b.m,last=f.step===f.c.cb.length-1;for(const o of f.foes()){if(f.hitset.has(o))continue;const dx=(o.x-f.x)*f.f,bw=(o.c.L.w||25)*.7;if((m.tw>=2||m.quake?Math.abs(dx):dx)<m.rg+bw&&dx>(m.tw>=2||m.quake?-m.rg:-26)&&Math.abs(o.y-f.y)<(m.up?190:140)){f.hitset.add(o);const hy=o.y-(m.k&&m.k_!=='high'&&m.k_!=='flip'?m.k_==='low'||m.k_==='sweep'?46:96:m.k_==='body'?96:136);
  const r=hurt(f,o,{dmg:b.dmg,melee:1,dir:m.tw>=2?(o.x>f.x?1:-1):f.f,kb:last?9:2.6,ky:12,launch:last,stun:25,x:o.x-f.f*14,y:hy});if(r===3)return;if(r){f.conn=true}}}}
function pushP(f,o){G.pr.push(Object.assign({o:f,t:0,x:f.x,y:f.y-110,vx:0,vy:0,g:0,r:24,dmg:40,life:200,hit:new Map(),every:0,kb:6},o))}
function special(f){f.set('spc');f.spcd=260;const n=f.near();if(n)f.f=n.x>=f.x?1:-1;f.vx=0;AU.play('spc');pop(f.x,f.y-250,f.c.spc[0],f.c.col,24)}
const SPC={
 blur:f=>pushP(f,{k:'shoe',vx:f.f*17,r:26,dmg:95,life:80,launch:1,ky:8,x:f.x+f.f*50}),
 marza:f=>pushP(f,{k:'dog',vx:f.f*11,y:0,r:40,cy:-34,dmg:34,life:130,every:9,max:3,stick:1,x:f.x+f.f*40}),
 pesh:f=>{for(let i=0;i<3;i++)pushP(f,{k:'fish',vx:f.f*(7+i*3.6),vy:-9+i*1.6,g:.42,r:24,dmg:38,life:110,x:f.x+f.f*30,y:f.y-130})},
 manu:f=>pushP(f,{k:'parrot',vx:f.f*8,vy:-3,r:26,dmg:34,life:170,every:16,max:3,home:.55,y:f.y-170}),
 kuro:f=>pushP(f,{k:'orb',vx:f.f*4.4,r:44,dmg:24,life:150,every:11,max:5,x:f.x+f.f*60}),
 moon:f=>pushP(f,{k:'moon',vx:f.f*17,r:34,dmg:48,life:150,every:24,max:3,boom:1,x:f.x+f.f*40}),
 zano:f=>pushP(f,{k:'ball',vx:f.f*18,vy:-1,r:24,dmg:85,life:170,bounce:2,launch:1,ky:8,y:f.y-70,x:f.x+f.f*50}),
 cicc:f=>pushP(f,{k:'burger',vx:f.f*10,vy:-8,g:.42,r:28,dmg:80,life:120,slow:1,splash:110,x:f.x+f.f*30,y:f.y-140}),
 jok:f=>{for(let i=0;i<3;i++)pushP(f,{k:'card',suit:i,vx:f.f*15,delay:i*8,r:20,dmg:36,life:90,y:f.y-150+i*34,x:f.x+f.f*50})},
 cact:f=>{const n=f.near(),d=n?clamp(Math.abs(n.x-f.x),120,900):400,T=38;pushP(f,{k:'slip',vx:f.f*d/T,g:.7,vy:-.35*T+.6,r:30,dmg:70,life:90,stunT:62,y:f.y-120})}};
function startUlt(f){f.en=0;f.set('ult');f.inv=80;f.vx=0;f.vy=0;const n=f.near();if(n)f.f=n.x>=f.x?1:-1;G.cut={f,t:0};AU.play('ult');chat('HYPE');chat()}
const ULT={
 blur:f=>{for(let i=0;i<8;i++)pushP(f,{k:'horse',vx:f.f*18,delay:i*9,x:f.f>0?G.cam.x-760:G.cam.x+760,y:-i%3*4,cy:-80,r:66,dmg:47,life:130,isUlt:1,kb:7,ky:6,hc:i,launch:i===7,late:1})},
 marza:f=>{pushP(f,{k:'car',vx:f.f*25,x:f.f>0?G.cam.x-900:G.cam.x+900,y:0,cy:-60,r:110,dmg:165,life:85,isUlt:1,launch:1,kb:11,ky:13});pushP(f,{k:'car',vx:-f.f*27,delay:75,x:f.f>0?G.cam.x+900:G.cam.x-900,y:0,cy:-60,r:110,dmg:165,life:85,isUlt:1,launch:1,kb:11,ky:13})},
 pesh:f=>f.foes().forEach(o=>pushP(f,{k:'shark',tgt:o,x:o.x,y:0,cy:-110,r:105,dmg:330,life:95,isUlt:1,launch:1,arm:46,off:66,ky:17,kb:4})),
 manu:f=>{for(let i=0;i<14;i++){const o=pick(f.foes());pushP(f,{k:'cannon',delay:i*8+1,tgt:o,aim:rnd(-90,90),y:-900,vy:24,r:30,dmg:35,splash:115,life:90,isUlt:1,kb:i===13?6:.6,ky:i===13?14:3,launch:i===13})}},
 kuro:f=>{const fs=f.foes();for(let i=0;i<9;i++)pushP(f,{k:'meteor',delay:i*12+1,tgt:fs[i%fs.length],aim:i===8?0:rnd(-45,45),y:-900,vy:22,r:i===8?70:36,dmg:i===8?130:42,splash:i===8?190:110,life:110,isUlt:1,kb:.6,ky:i===8?14:3,launch:i===8})},
 moon:f=>f.foes().forEach(o=>pushP(f,{k:'beam',tgt:o,x:o.x,y:0,cy:-120,r:60,ry:900,dmg:44,every:6,max:9,life:128,isUlt:1,arm:66,track:56,kb:1,ky:3,stun:18})),
 zano:f=>{f.busy=110;for(let i=0;i<17;i++)pushP(f,{k:'ball',delay:i*6,from:1,vx:f.f*rnd(17,22),vy:rnd(-5,1),g:.12,r:22,dmg:12,life:120,bounce:1,isUlt:1,kb:3,ky:4,kick:1})},
 cicc:f=>{const o=f.near();pushP(f,{k:'bigb',tgt:o,x:o?o.x:f.x+f.f*300,y:-1000,vy:0,cy:-60,r:170,ry:70,dmg:330,life:150,isUlt:1,launch:1,ky:15,kb:7,track:34})},
 jok:f=>{f.inv=250;f.song=1;pushP(f,{k:'concert',y:0,r:0,dmg:0,life:236,isUlt:1});AU.song()},
 cact:f=>{for(let i=0;i<6;i++){const fs=f.foes();pushP(f,{k:'dig',n:i%2?'7':'6',delay:i*17,tgt:fs[i%fs.length]||null,side:i%2?1:-1,y:-1000,arm:15,off:26,cy:-80,r:92,dmg:62,life:44,isUlt:1,launch:1,ky:i===5?15:8,kb:2,unb:0})}}};
function explode(p,R,dmg,o={}){const f=p.o;AU.play('boom');G.shake=Math.max(G.shake,o.big?24:9);spark(p.x,Math.min(p.y,-20),o.big?44:14,o.col||['#fff2a8','#ffb52b','#ff5a2b'],o.big?20:11,o.big?14:8);ring(p.x,Math.min(p.y,-20),R,o.rc||'#ffd35c',18,o.big?22:12);burst(p.x,Math.min(p.y,-30),R*.8,o.rc||'#fff');if(o.big)G.flash=8;dust(p.x,8,6);
 for(const q of f.foes())if(Math.abs(q.x-p.x)<R+20&&Math.abs(q.y-60-p.y)<R+110)hurt(f,q,{dmg,isUlt:p.isUlt,launch:p.launch||o.big,kb:o.big?12:p.kb,ky:o.big?17:p.ky||8,dir:q.x>=p.x?1:-1,slow:p.slow,gd:o.big?70:20})}
function updProj(p){
 if(p.delay>0){p.delay--;if(!p.delay){if(p.from){p.x=p.o.x+p.o.f*40;p.y=p.o.y-60;if(p.o.dead)p.dead=1;p.o.t=0;AU.play('hit',1.3)}if(p.tgt)p.x=p.tgt.x+(p.aim||0);if(p.tgt&&p.tgt.dead){const n=p.o.near();if(n){p.tgt=n;p.x=n.x+(p.aim||0)}else p.dead=1}if(p.k==='cannon')AU.play('sw',.6)}return}
 p.t++;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.t>p.life){if(p.k==='bomb')explode(p,350,345,{big:1});p.dead=1;return}
 const f=p.o;
 if(p.k==='concert'){const B=28.125,b=Math.floor(p.t/B),nw=Math.floor((p.t-1)/B)<b;if(nw&&b>0&&b<=8){const last=b===8;G.shake=Math.max(G.shake,last?26:7);ring(f.x,-120,last?760:520,['#ffd51f','#ff5aa8','#5ad1ff','#6be36b'][b%4],last?24:18,last?30:16);if(last){G.flash=8;AU.play('boom');ring(f.x,-120,520,'#fff',18,18);spark(f.x,-150,44,['#ffd51f','#ff5aa8','#5ad1ff','#fff'],20,12)}
   for(const q of f.foes())if(Math.abs(q.x-f.x)<(last?900:760))hurt(f,q,{dmg:last?180:32,isUlt:1,x:q.x,y:q.y-120,kb:last?11:1.2,ky:last?15:3,launch:last,big:0,stun:36,hs:0,gd:last?40:9,dir:q.x>=f.x?1:-1})}return}
 if(p.home){const n=f.near();if(n){const a=Math.atan2(n.y-120-p.y,n.x-p.x);p.vx=clamp(p.vx+Math.cos(a)*p.home,-10,10);p.vy=clamp(p.vy+Math.sin(a)*p.home,-7,7)}}
 if(p.home1){const n=f.near();if(n&&p.t<70)p.vx=clamp((n.x-p.x)*.08,-9,9);else p.vx*=.8;if(p.t%4===0)spark(p.x+40,-130,1,'#ffb52b',4,4)}
 if(p.boom){p.vx-=Math.sign(p.vx0=p.vx0||p.vx)*.42;if(p.t>45&&Math.abs(p.x-f.x)<50)p.dead=1}
 if(p.track&&p.t<p.track&&p.tgt&&!p.tgt.dead)p.x=lerp(p.x,p.tgt.x,.3);
 if(p.bounce!==undefined){if((p.x<30&&p.vx<0||p.x>WW-30&&p.vx>0)&&p.bounce-->0){p.vx*=-1;p.hit.clear();AU.play('blk');spark(p.x,p.y,8,'#fff')}if(p.y>-p.r&&p.vy>0){p.y=-p.r;p.vy*=-.7}if(p.k==='ball'&&!p.g&&p.y>-60)p.vy=-.3;}
 if(p.k==='cannon'||p.k==='meteor'){if(p.y>=-24){p.y=-20;explode(p,p.splash,p.dmg,p.k==='meteor'?{col:['#ffb7f0','#c07aff','#fff'],rc:'#ff9ae0'}:{});p.dead=1}return}
 if(p.k==='bigb'){if(p.t<34){p.y=-1000;return}if(p.y<0&&!p.land){p.vy+=2.2;if(p.y+p.vy>=0){p.y=0;p.vy=0;p.land=1;AU.play('boom');G.shake=26;G.flash=6;dust(p.x-120,12,8);dust(p.x+120,12,8);ring(p.x,-20,320,'#ffc933',22,24);spark(p.x,-60,40,['#ffc933','#5ec04a','#e23a3a'],17,11);p.live=8;p.life=p.t+44}}else p.vy=0;if(!p.land&&p.y<-260)return;if(p.live!==undefined&&p.live--<=0)return}
 if(p.k==='shark'&&p.t===p.arm){AU.play('boom');G.shake=16;spark(p.x,-20,34,['#8fd3ff','#fff','#3a8fd8'],17,10);ring(p.x,-10,170,'#8fd3ff',18,14)}
 if(p.k==='beam'&&p.t===p.arm){AU.play('boom');AU.play('par');G.shake=14;G.flash=5}
 if(p.k==='dig'){if(p.t<p.arm)p.y=lerp(-900,0,Math.pow(p.t/p.arm,2.2));else{if(p.t===p.arm){AU.play('big');G.shake=14;dust(p.x,10,7);ring(p.x,-10,150,'#6be36b',14,12)}p.y=0}}
 if(p.r<=0||p.arm&&p.t<p.arm||p.off&&p.t>p.off)return;
 if(p.g&&p.y>-6&&p.k!=='ball'){if(p.splash){explode(p,p.splash,p.dmg,{col:['#e23a3a','#ffc933','#5ec04a'],rc:'#ffc933'})}else{dust(p.x,3);spark(p.x,-10,4,'#fff')}p.dead=1;return}
 const cy=p.y+(p.cy||0);for(const q of f.foes()){const n=p.hit.get(q)||0;if(n&&(!p.every||p.t-n<p.every))continue;if((p.max&&(p.cnt||0)>=p.max*G.F.length))continue;const c=p['c'+q.slot]||0;if(p.max&&c>=p.max)continue;
  if(Math.abs(q.x-p.x)<p.r+24&&cy+(p.ry||p.r)>q.y-225&&cy-(p.ry||p.r)<q.y){
   if(p.splash){explode(p,p.splash,p.dmg,{col:['#e23a3a','#ffc933','#5ec04a'],rc:'#ffc933'});p.dead=1;return}
   const r=hurt(f,q,{dmg:p.dmg,dir:p.vx?Math.sign(p.vx):(q.x>=p.x?1:-1),kb:p.stick?1.5:p.kb,ky:p.ky,launch:p.launch,isUlt:p.isUlt,stunT:p.stunT,stun:p.stun||26,slow:p.slow,x:q.x,y:clamp(cy,q.y-170,q.y-40),hs:p.isUlt?3:undefined,gd:p.isUlt?16:undefined});
   if(r){p.hit.set(q,p.t);p['c'+q.slot]=c+1;if(!p.every&&!p.isUlt)p.dead=1}}}
 if(p.stick){const q=f.foes().find(o=>Math.abs(o.x-p.x)<34);p.vx=q&&(p['c'+q.slot]||0)<p.max&&p['c'+q.slot]?Math.sign(p.vx||1)*.01:Math.sign(p.vx||f.f)*11}
 if(p.x<-1200||p.x>WW+1200)p.dead=1}
/* ---------- CPU ---------- */
function think(f){const a=f.ai,o=f.near(),n={};if(o&&f.cpu===-2){const d=Math.abs(o.x-f.x);if(d>118)n[o.x>f.x?'r':'l']=true;else if(G.t%85===0)n.atk=true;return n}if(!o||f.cpu<0)return n;const lv=f.cpu,d=Math.abs(o.x-f.x),to=o.x>f.x?1:-1;
 if(a.hold>0){a.hold--;n.grd=true;return n}
 const thr=o.st==='atk'&&d<175&&o.t<7;if(thr&&a.seen!==o.step+o.t*0+G.t-o.t){a.seen=G.t-o.t;if(Math.random()<[0,.13,.3,.52][lv]){if(Math.random()<.68)a.hold=rnd(12,30)|0;else if(f.dcd<=0)n.dod=true;return n}}
 const pj=G.pr.find(p=>p.o.team!==f.team&&!p.delay&&p.r&&Math.abs(p.x-f.x)<190&&(p.vx?Math.sign(p.vx)===Math.sign(f.x-p.x):true)&&p.t<200);
 if(pj&&a.pj!==pj){a.pj=pj;if(Math.random()<[0,.25,.5,.75][lv]){if(Math.random()<.5)n.dod=true;else a.hold=16;return n}}
 if(f.st==='hit'&&f.hc>3&&f.en>=30&&Math.random()<[0,.004,.012,.03][lv])n.dod=true;
 if(f.st==='atk'){if(f.t>4&&Math.random()<[0,.22,.4,.62][lv]&&a.stop!==f.step)n.atk=true;if(f.t===1)a.stop=Math.random()<[0,.24,.1,.035][lv]?f.step:-1;return n}
 if(a.t-->0){Object.assign(n,a.h);if(d<92&&(a.h.l||a.h.r)&&a.go){n.l=n.r=false}else if(!(d<118))return n}
 if(f.en>=100&&d<560&&o.st!=='down'&&Math.random()<[0,.02,.045,.09][lv]){n.ult=true;return n}
 if(f.spcd<=0&&d>150&&d<620&&Math.random()<[0,.012,.03,.05][lv]){n.spc=true;return n}
 if(d<120&&o.st!=='down'&&o.inv<=0){if(Math.random()<[0,.06,.14,.28][lv])n.atk=true;return n}
 if(a.t<=0){a.t=rnd(8,26)|0;const r=Math.random();a.h={};a.go=false;if(r<[0,.62,.78,.88][lv]){a.h[to>0?'r':'l']=true;a.go=true}else if(r<.92)a.h[to>0?'l':'r']=true;if(Math.random()<.05)a.h.u=true}
 return n}
/* ---------- AGGIORNAMENTO LOTTATORE ---------- */
function updF(f){
 f.pin=f.inp;f.inp=G.phase!=='fight'?{}:f.dev!=null?dev[f.dev].now:think(f);const I=f.inp,E=a=>I[a]&&!f.pin[a];
 f.t++;if(f.inv>0)f.inv--;if(f.spcd>0)f.spcd--;if(f.dcd>0)f.dcd--;if(f.white>0)f.white--;if(f.buf>0)f.buf--;if(f.slowT>0)f.slowT--;if(f.cmbT>0)f.cmbT--;if(f.busy>0)f.busy--;
 if(f.hcT>0&&f.st!=='hit'&&f.st!=='air'&&f.st!=='stun')f.hcT-=3;if(f.hcT<=0)f.hc=0;if(f.st!=='block')f.guard=Math.min(100,f.guard+.35);f.gh=f.gh>f.hp?Math.max(f.hp,f.gh-(f.hcT>0?0:7)):f.hp;
 if(G.train){f.en=G.tut&&!G.tut.en?0:f.st==='ult'?f.en:100;if(G.tut&&!f.slot&&f.st==='idle')f.hp=Math.min(f.maxhp,f.hp+12);if(f.slot){if(f.st==='idle')f.hp=Math.min(f.maxhp,f.hp+12)}}
 if(E('atk'))f.buf=16;
 const gr=f.y>=0,spd=f.c.sp*(f.slowT>0?.5:1);
 const n=f.near();
 // liberazione dalla combo
 if((f.st==='hit'||f.st==='air')&&!f.dead&&E('dod')&&f.en>=30&&f.hc>2){f.en-=30;f.inv=30;f.set('jump');f.airUsed=false;f.vy=-7;f.vx=0;ring(f.x,f.y-100,180,f.c.col,18,16);AU.play('spc');G.shake=8;for(const o of f.foes())if(Math.abs(o.x-f.x)<190&&o.st!=='ult'){o.set('hit');o.stunT=26;o.vx=(o.x>f.x?1:-1)*13}pop(f.x,f.y-230,'LIBERO!',f.c.col,30)}
 switch(f.st){
 case'idle':{
  f.jug=0;f.airUsed=false;if(n&&(G.F.length===2||!(I.l||I.r)))f.f=n.x>=f.x?1:-1;
  if(f.busy>0){f.vx*=.8;break}
  if(E('ult')&&f.en>=100&&n){startUlt(f);break}
  if(E('spc')&&f.spcd<=0){special(f);break}
  if(f.buf>0){comboStart(f,0);break}
  if(E('dod')&&f.dcd<=0){f.set('dodge');f.dcd=44;f.dd=I.l?-1:I.r?1:-f.f;f.vx=f.dd*13;AU.play('dod');dust(f.x,4);break}
  if(I.grd){f.set('block');f.vx=0;break}
  const lr=(I.r?1:0)-(I.l?1:0);if(lr&&G.F.length>2)f.f=lr;
  if(E('u')){f.set('jump');f.vy=-15.5;f.vx=lr*spd*1.15;AU.play('jmp');dust(f.x,4);break}
  f.vx=lerp(f.vx,lr*spd*(lr===f.f?1:.82),.35);if(lr)f.wp+=Math.abs(f.vx)*.036*lr*f.f;break}
 case'jump':{const lr=(I.r?1:0)-(I.l?1:0);f.vx=lerp(f.vx,lr*spd*1.1,.08);if(f.buf>0&&!f.airUsed){f.airUsed=true;f.set('airatk');f.hitset.clear();f.buf=0;if(n)f.f=n.x>=f.x?1:-1;f.vx=f.f*8;AU.play('sw')}else if(E('spc')&&f.spcd<=0&&!f.airUsed){f.airUsed=true;special(f)}else if(E('ult')&&f.en>=100&&n){f.y=0;startUlt(f)}break}
 case'airatk':if(f.t>4&&f.t<20)for(const o of f.foes())if(!f.hitset.has(o)&&Math.abs(o.x-f.x-f.f*50)<74&&o.y-f.y<230&&o.y-f.y>-120){f.hitset.add(o);hurt(f,o,{dmg:46,melee:1,dir:f.f,kb:5,stun:28,x:o.x,y:clamp(f.y-50,o.y-170,o.y-60)})}break;
 case'atk':{const b=f.c.cb[f.step],m=b.m,last=f.step===f.c.cb.length-1;f.vx*=.84;if(m.sp)f.spin=clamp((f.t-m.st*.4)/(m.st*.6+m.ac+3),0,1)*360*m.sp;if(m.tw)f.tw=clamp((f.t-1)/(m.st+(m.tw>=2?m.ac:0)),0,1)*m.tw;
  if(f.t>=m.st&&f.t<m.st+m.ac)melee(f,b);if(f.st!=='atk')break;
  if(f.t===m.st&&m.quake){G.shake=15;AU.play('boom');dust(f.x+f.f*50,14,8);ring(f.x+f.f*50,-6,170,f.c.col,16,14)}
  const ok=f.t>=m.st+m.ac+1;if(ok){if(f.conn&&E('spc')&&f.spcd<=0){special(f);break}if(f.conn&&E('ult')&&f.en>=100&&n){startUlt(f);break}
   if(f.buf>0&&!last&&(f.conn||f.step<2)){comboStart(f,f.step+1);break}}
  if(f.t>m.st+m.ac+m.rc+(f.conn?0:4)){f.set('idle')}break}
 case'spc':{f.vx*=.8;if(f.c.k==='blur')f.tw=clamp(f.t/14,0,1);if(f.t===15)SPC[f.c.k](f);if(f.t>32){f.set(f.y<0?'jump':'idle');if(f.y<0)f.airUsed=true}break}
 case'ult':f.vx=0;if(f.t===10)ULT[f.c.k](f);if(f.t>(f.c.k==='zano'?18:f.c.k==='jok'?250:52)&&!(f.busy>8))f.set('idle');break;
 case'block':f.vx*=.8;if(f.bs>0)f.bs--;else if(!I.grd&&f.t>8||G.phase!=='fight')f.set('idle');break;
 case'dodge':f.vx*=.93;if(f.t%3===0)f.trail.push({p:f.pose.slice(),x:f.x,y:f.y,f:f.f,l:12});if(f.t>20)f.set('idle');break;
 case'hit':f.vx*=.88;if(f.t>f.stunT)f.set('idle');break;
 case'stun':f.vx*=.86;if(f.t>f.stunT)f.set('idle');break;
 case'air':break;
 case'down':f.vx*=.8;if(!f.dead&&f.t>26){f.set('getup');f.inv=36}break;
 case'getup':f.vx=0;if(f.t>14)f.set('idle');break;
 case'win':case'lose':f.vx*=.8;break}
 // fisica
 if(f.st!=='ult'&&(f.y<0||f.vy<0)){f.vy+=.78*(f.st==='air'?.82:1);f.y+=f.vy;if(f.y>=0){f.y=0;const vy=f.vy;f.vy=0;if(f.st==='air'){if(vy>9&&!f.bnc){f.vy=-5;f.bnc=1;AU.play('hit',.6);dust(f.x,8,5);G.shake=Math.max(G.shake,6)}else{f.bnc=0;f.set('down');dust(f.x,5)}}else if(f.st==='jump'||f.st==='airatk'){f.set('idle');dust(f.x,3)}}}
 f.x=clamp(f.x+f.vx,60,WW-60);if(G.F.length===2&&G.phase==='fight'){const o=G.F[1-f.slot]||G.F.find(q=>q!==f);if(Math.abs(f.x-o.x)>1080)f.x=o.x+Math.sign(f.x-o.x)*1080}
 for(const tr of f.trail)tr.l--;f.trail=f.trail.filter(q=>q.l>0);
 animF(f)}
// ossa con inerzia: il tronco guida, gomiti e ginocchia seguono in ritardo
const LAG=[1,1,1,.95,.6,1,.7,1,.7,1,.82,1,.82];
function stepPose(o,T,k=.3,d=.6){o.pv=o.pv||new Array(13).fill(0);for(let i=0;i<13;i++){const K=k*LAG[i],D=LAG[i]<.9?Math.min(.8,d+.1):d;o.pv[i]=(o.pv[i]+(T[i]-o.pose[i])*K)*D;o.pose[i]+=o.pv[i]}}
function ik(x,y,l){const D=Math.min(Math.hypot(x,y),l*1.995),a=Math.atan2(x,y),b=Math.acos(D/(2*l));return[(a+b)/D2R,(a-b)/D2R]}
function idlePose(c,t,ph=0){const T=c.st.slice(),[b,sw,sp,ar]=c.id,L=c.L,l=(L.leg.l||LEG)*(L.S||1),q=t*sp+ph,s=Math.sin(q),s2=Math.sin(q*2-.6),v=(a,e)=>[Math.sin(T[a]*D2R)*l+Math.sin(T[e]*D2R)*l,Math.cos(T[a]*D2R)*l+Math.cos(T[e]*D2R)*l];
 const f=v(9,10),r=v(11,12),dx=s*sw,dy=(s2*.5+.5)*b;const A=ik(f[0]-dx,f[1]-dy,l),B=ik(r[0]-dx,r[1]-dy,l);T[0]+=dx;T[9]=A[0];T[10]=A[1];T[11]=B[0];T[12]=B[1];
 T[3]+=Math.sin(q-.5)*2.6+s2*1.2;T[4]-=Math.sin(q-.9)*2.4;T[5]+=Math.sin(q-.8)*ar*.6+s2*2;T[6]+=Math.sin(q-1.4)*ar;T[7]-=Math.sin(q-1)*ar*.6;T[8]+=Math.sin(q-1.7)*ar*.9;
 if(c.k==='pesh')T[4]+=Math.max(0,s2)*9;if(c.k==='cact'){T[6]+=Math.sin(q*2)*12;T[8]-=Math.sin(q*2+1)*12}return T}
function walkPose(c,wp,v,dir){const T=c.st.slice(),L=c.L,l=(L.leg.l||LEG)*(L.S||1),run=clamp(Math.abs(v)/5,.5,1.1),st=l*.72*run,H=l*1.9,u=((wp/TAU)%1+1)%1,F=p=>{p=((p%1)+1)%1;if(p<.5)return[lerp(st,-st,p*2)+4,H];const q=(p-.5)*2,e=q*q*(3-2*q);return[lerp(-st,st,e)+4,H-Math.sin(q*Math.PI)*l*.46]};const bob=Math.abs(Math.sin(wp))*5,a=F(u),b=F(u+.5),A=ik(a[0],a[1]-bob,l),B=ik(b[0],b[1]-bob,l);T[9]=A[0];T[10]=A[1];T[11]=B[0];T[12]=B[1];const w=Math.cos(wp);T[3]=T[3]*.5+(v*dir>0?14:-4)*run;T[5]=T[5]*.45+8-w*38;T[6]=T[5]+62+w*12;T[7]=T[7]*.3+4+w*38;T[8]=T[7]+62-w*12;T[4]-=6*run;return T}
function animF(f){let T,k=.3,d=.62;const c=f.c,s=Math.sin(G.t*.09+f.slot*1.7);
 const ax=(f.vx*f.f)*.075+(f.y<0?-.1:0);f.sv=((f.sv||0)+(ax-(f.sw||0))*.13)*.84;f.sw=clamp((f.sw||0)+f.sv,-.7,.95);
 switch(f.st){
 case'idle':if(f.busy>0){T=f.t%6<4?M.mid.Sx:M.mid.W;k=.6;break}if(Math.abs(f.vx)>.8){T=walkPose(c,f.wp,f.vx,f.f);k=.5;d=.5}else{T=idlePose(c,G.t,f.slot*1.7);k=.2;d=.66}break;
 case'jump':T=f.vy<0?PO.jumpU:PO.jumpD;k=.22;break;
 case'airatk':T=PO.airk;k=.5;break;
 case'atk':{const m=c.cb[f.step].m;if(f.t<m.st*.62){T=m.W;k=.55;d=.5}else if(f.t<=m.st+m.ac){T=m.Sx;k=.85;d=.48}else if(f.t<m.st+m.ac+7){T=m.Fo;k=.24;d=.66}else{T=c.st;k=.14;d=.68}break}
 case'spc':T=f.t<12?PO.castW:f.t<22?(c.k==='zano'?M.mid.Sx:PO.cast):c.st;k=f.t<12?.35:f.t<22?.7:.16;d=.56;break;
 case'ult':T=c.k==='zano'?M.mid.Sx:PO.ult;k=.22;break;
 case'block':T=PO.block;k=.5;d=.5;break;
 case'dodge':T=f.t<14?PO.dodge:c.st;k=f.t<14?.45:.2;break;
 case'hit':T=f.t<9?(f.hv?PO.hitA:PO.hitB):c.st;k=f.t<9?.7:.12;d=.6;break;
 case'stun':T=PO.stun.slice();T[0]+=s*9;T[3]+=s*10;T[4]+=Math.sin(G.t*.16)*16;T[6]+=s*14;k=.16;d=.7;break;
 case'air':T=PO.air.slice();T[2]=f.vy<0?-50:-84;T[5]+=Math.sin(f.t*.3)*26;T[9]+=Math.sin(f.t*.34)*20;k=.2;d=.7;break;
 case'down':T=PO.down;k=.4;break;
 case'getup':T=PO.getup;k=.24;break;
 case'win':case'lose':{const w=f.st==='win'?c.win:c.lose,A=f.st==='win'?c.W:c.Lz;T=A[(f.t/w.t|0)%A.length].slice();const q=Math.sin(f.t*.07);T[3]+=q*1.6;T[4]-=q*2;T[5]+=q*2;k=.1;d=.74;break}}
 stepPose(f,T,k,d)}
function exF(f){switch(f.st){case'atk':case'airatk':case'ult':case'spc':return'a';case'hit':case'air':return f.dead?'k':'h';case'down':return f.dead?'k':'h';case'stun':return'k';case'win':return'w';case'lose':return's';case'block':return'a'}return'n'}
/* ---------- ROUND ---------- */
function startMatch(slots,opt){G.opt=opt;G.stage=opt.stage;G.train=opt.train;G.tut=opt.tut||null;G.F=slots.map((s,i)=>new Fighter(s.ci,i,{dev:s.dev,cpu:s.dev!=null?0:s.cpu,team:opt.teams===1?i%2:opt.teams===2?(s.dev!=null?0:1):i}));if(opt.teams===2){const h=slots.filter(s=>s.dev!=null).length,c=slots.length-h;if(c>h)G.F.forEach(f=>{if(f.team===0)f.maxhp=Math.round(f.maxhp*(1+.3*(c-h)))})}G.need=opt.train?99:opt.rounds;G.round=0;G.chat=[];G.scr='fight';G.res=null;newRound()}
function newRound(){G.round++;G.pr=[];G.pa=[];G.pop=[];G.cut=null;G.slow=0;G.hs=0;const n=G.F.length,sp=n===2?300:230;G.F.forEach((f,i)=>{const x=900+(i-(n-1)/2)*sp;f.reset(x,x<900?1:-1);if(G.opt.arc&&!i)f.hp=f.gh=f.maxhp});if(G.round===1)G.F.forEach(f=>f.en=0);G.phase='intro';G.pt=0;G.tup=0;G.time=G.opt.train?Infinity:99*60;G.cam={x:900,y:0,z:1.15};G.paused=false}
function alive(){return new Set(G.F.filter(f=>!f.dead).map(f=>f.team))}
function updFight(){
 if(G.cut){G.cut.t++;const f=G.cut.f;animF(f);if(G.cut.t>56)G.cut=null;return}
 if(G.hs>0){G.hs--;return}
 if(G.slow>0){G.slow--;if(G.slow%3)return}
 G.t++;G.pt++;
 if(G.phase==='intro'){if(G.pt===1)AU.play('bel');if(G.pt>95){G.phase='fight';G.pt=0;AU.play('ok')}}
 G.F.forEach(updF);
 for(let i=0;i<G.F.length;i++)for(let j=i+1;j<G.F.length;j++){const a=G.F[i],b=G.F[j];if(a.dead||b.dead||a.y<-90||b.y<-90||a.st==='dodge'||b.st==='dodge'||a.st==='down'||b.st==='down')continue;const m=(a.c.L.w+b.c.L.w)*.95,d=b.x-a.x;if(Math.abs(d)<m){const p=(m-Math.abs(d))*.5*(d<0?-1:1)*.6;a.x=clamp(a.x-p,60,WW-60);b.x=clamp(b.x+p,60,WW-60)}}
 for(const p of G.pr)updProj(p);G.pr=G.pr.filter(p=>!p.dead);
 for(const p of G.pa){p.l--;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.95;if(p.g&&p.y>0){p.y=0;p.vy*=-.4}}G.pa=G.pa.filter(p=>p.l>0);
 for(const p of G.pop){p.l--;p.y-=1}G.pop=G.pop.filter(p=>p.l>0);for(const c of G.chat)c.l--;if(G.t%150===0)chat();
 if(G.phase==='fight'){if(G.time!==Infinity&&G.time>0)G.time--;const al=alive();
  if(al.size<=1||G.time<=0){G.phase='over';G.pt=0;let w=null;if(al.size===1)w=[...al][0];else if(G.time<=0){const tm={};G.F.forEach(f=>tm[f.team]=(tm[f.team]||0)+Math.max(0,f.hp/f.maxhp));const e=Object.entries(tm).sort((a,b)=>b[1]-a[1]);if(e[0][1]-e[1][1]>.001)w=+e[0][0];G.tup=1}G.wt=w;if(w!=null)G.F.forEach(f=>{if(f.team===w)f.wins++});G.mwin=w!=null&&G.F.find(f=>f.team===w).wins>=G.need}}
 else if(G.phase==='over'){if(G.pt>70)G.F.forEach(f=>{if(f.y>=0&&f.team===G.wt&&!f.dead&&f.st!=='win'&&['idle','block','atk','spc'].includes(f.st)){f.set('win');if(f.st==='win')AU.play('win')}});
  if(G.mwin&&G.pt===110){G.flash=11;G.pr=[];G.pop=[];const o=[...G.F].sort((a,b)=>(a.team===G.wt?0:1)-(b.team===G.wt?0:1)),sp=o.length>2?185:270;o.forEach((f,i)=>{f.x=900+(i-(o.length-1)/2)*sp;f.vx=0;f.f=f.team===G.wt?1:-1;f.trail=[]})}if(G.mwin&&G.pt===110)G.F.forEach(f=>{if(f.team!==G.wt){f.set('lose');f.y=0;f.vy=0}else if(f.st!=='win'){f.set('win');f.y=0;f.vy=0}});
  if(G.pt>(G.mwin?420:190)&&!G.mwin)newRound();if(G.mwin&&G.pt===200)G.res={sel:0}}
 // telecamera
 const A=G.F.filter(f=>!f.dead||G.pt<60||G.mwin),fc=G.phase==='over'&&G.pt>80?(G.mwin?G.F:A.filter(f=>f.team===G.wt)):A,L=fc.length?fc:G.F;const xs=L.map(f=>f.x),lo=Math.min(...xs),hi=Math.max(...xs),z=clamp(W/(hi-lo+(G.mwin&&G.pt>110?460:520)),.74,G.phase==='over'?1.45:1.3),ul=G.pr.some(p=>p.isUlt);const tz=ul?Math.min(z,.95):z;
 G.cam.z=lerp(G.cam.z,tz,.06);G.cam.x=lerp(G.cam.x,(lo+hi)/2,.1);if(G.mwin&&G.phase==='over'&&G.pt>=110){const zz=G.F.length>2?(G.F.length>3?1.05:1.2):1.35;G.cam.z=G.pt===110?zz:lerp(G.cam.z,zz,.1);G.cam.x=900-212/G.cam.z;G.cam.y=0;return}const m=W/2/G.cam.z;G.cam.x=clamp(G.cam.x,m-40,WW-m+40);const hy=Math.min(...L.map(f=>f.y));G.cam.y=lerp(G.cam.y,Math.min(0,hy+150)*.5,.08)}
