/* ================= MENU IN STILE SALA GIOCHI ================= */
txt=function(s,x,y,z,col,al='left',o=0,font='PixTitle'){const T=font==='PixTitle';z=Math.round(z*(T?1.32:1.22));ctx.font=(T?'':'700 ')+z+'px '+(T?'PixTitle':'"PixText"');ctx.textAlign=al;ctx.textBaseline='alphabetic';if(o){ctx.lineJoin='miter';ctx.miterLimit=2;ctx.strokeStyle=INK;ctx.lineWidth=o;ctx.strokeText(s,x,y)}ctx.fillStyle=col;ctx.fillText(s,x,y)};
// scritta a strati: ombra, bordo, corpo a due toni con taglio netto
function big(s,x,y,z,c1,c2,edge='#fff',al='center',sk=-.12){ctx.save();ctx.translate(x,y);ctx.transform(1,0,sk,1,0,0);ctx.font=z+'px PixTitle';ctx.textAlign=al;ctx.textBaseline='alphabetic';ctx.lineJoin='miter';ctx.miterLimit=2;const e=Math.max(3,z*.045);ctx.fillStyle=ctx.strokeStyle='#12060f';ctx.lineWidth=e*4.4;ctx.strokeText(s,e*1.6,e*1.8);ctx.strokeText(s,0,0);ctx.strokeStyle=edge;ctx.lineWidth=e*1.7;ctx.strokeText(s,0,0);ctx.fillStyle=c2;ctx.fillText(s,0,0);ctx.save();ctx.beginPath();ctx.rect(-2000,-z,4000,z*.66);ctx.clip();ctx.fillStyle=c1;ctx.fillText(s,0,0);ctx.restore();ctx.restore()}
// sprite nei menu: x,y = piedi, k = ingrandimento intero
function mspr(i,an,t,x,y,f=1,k=2){const c=CH[i];ctx.save();ctx.setTransform(DPR,0,0,DPR,0,0);const r=SPR[c.k].r[frameId(c,an,t)];ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));ctx.globalAlpha=.5;ell(ctx,0,2,(i===8?36:27)*k,4.5*k,'#0a0408');ctx.globalAlpha=1;ctx.scale(f*k,k);ctx.drawImage(SPR[c.k].img,r[0],r[1],r[2],r[3],r[4],r[5],r[2],r[3]);ctx.restore()}
const PXC={};function pxPor(i,a,k){return SPR[CH[i].k].por[a?1:0]}
// raggi a gradini dietro ai personaggi
function rays(x,y,c1,c2,n,sp){ctx.save();ctx.fillStyle=c1;ctx.fillRect(0,0,W,H);ctx.translate(x,y);ctx.rotate(Math.floor(G.t*sp*24)/24*.12);ctx.fillStyle=c2;for(let i=0;i<n;i++){const a=i/n*TAU;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*1700,Math.sin(a)*1700);ctx.lineTo(Math.cos(a+Math.PI/n)*1700,Math.sin(a+Math.PI/n)*1700);ctx.fill()}ctx.restore()}
let DOTS;function dots(col,y0,y1,rev){if(!DOTS){DOTS={}}const k=col+y0+y1+rev;if(!DOTS[k]){const c=document.createElement('canvas');c.width=W/4;c.height=Math.ceil((y1-y0)/4);const x=c.getContext('2d');x.fillStyle=col;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){let v=j/c.height;if(rev)v=1-v;if(v>BAY[(j&3)*4+(i&3)]+.5)x.fillRect(i,j,1,1)}DOTS[k]=c}ctx.imageSmoothingEnabled=false;ctx.drawImage(DOTS[k],0,y0,W,y1-y0)}
MENU.length=0;MENU.push(['COMBATTI','Da 1 a 4 giocatori, con o senza CPU',()=>{S.mode='vs';toSel()}],['ARCADE','Da solo contro tutti gli altri otto',()=>{S.mode='arc';toSel()}],['ALLENAMENTO','Prova combo e finali senza limiti',()=>{S.mode='train';toSel()}],['TUTORIAL','Impara i tasti giocando',()=>{G.scr='tutdev'}],['MOSSE','La scheda di ogni lottatore',()=>{G.scr='book';S.bt=0;S.anim=null}],['COMANDI','Tastiera e controller',()=>{G.scr='ctrl'}]);
function toSel(){S.slots=[];G.scr='select';S.lock=0}
go=function(i){AU.play('ok');S.t0=G.t;MENU[i][2]()};
title=function(){const n=nav(),L=MENU.length;if(n.u){S.sel=(S.sel+L-1)%L;AU.play('sel')}if(n.d){S.sel=(S.sel+1)%L;AU.play('sel')}
 const T=260,p=Math.floor(G.t/T),q=G.t%T,A=(p*2)%NC,B=(p*2+1)%NC,ca=CH[A].col,cb=CH[B].col;
 // sfondo diviso in due, colori dei due sfidanti
 rays(900,330,shade(ca,-.52),shade(ca,-.4),14,.02);ctx.save();ctx.beginPath();ctx.moveTo(960,0);ctx.lineTo(W,0);ctx.lineTo(W,H);ctx.lineTo(830,H);ctx.closePath();ctx.clip();rays(900,330,shade(cb,-.52),shade(cb,-.4),14,-.02);ctx.restore();
 dots('#14070f',300,H,0);dots('#14070f',0,170,1);
 // ritratti giganti
 const k=clamp(q/16,0,1),o=clamp((T-q)/12,0,1),e=1-Math.pow(1-k,3),sl=(1-e)*520+(1-o)*520;ctx.imageSmoothingEnabled=false;const P=438;const half=(x0,x1,x2,x3,f)=>{ctx.save();ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x1,0);ctx.lineTo(x2,H);ctx.lineTo(x3,H);ctx.clip();ctx.imageSmoothingEnabled=false;f();ctx.restore()};
 half(400,960,830,400,()=>ctx.drawImage(pxPor(A,1),Math.round(432-sl),H-P-28,P,P));half(960,W,W,830,()=>{ctx.translate(Math.round(1306+sl),0);ctx.scale(-1,1);ctx.drawImage(pxPor(B,1),0,H-P-28,P,P)});
 // taglio centrale
 ctx.save();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(954,0);ctx.lineTo(966,0);ctx.lineTo(836,H);ctx.lineTo(824,H);ctx.fill();ctx.restore();
 ctx.fillStyle='#14070f';ctx.fillRect(430,H-58,W-430,58);ctx.fillStyle='#ffc933';ctx.fillRect(430,H-60,W-430,4);
 if(k>=1){txt(CH[A].name,640,H-18,24,'#fff','center');txt(CH[B].name,1100,H-18,24,'#fff','center')}big('VS',888,H-104+Math.sin(G.t*.1)*2,96,'#fff6b0','#ffb01f','#c8202a');
 // colonna del menu
 ctx.fillStyle='rgba(20,7,15,.93)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(520,0);ctx.lineTo(430,H);ctx.lineTo(0,H);ctx.fill();ctx.fillStyle='#c8202a';ctx.beginPath();ctx.moveTo(520,0);ctx.lineTo(534,0);ctx.lineTo(444,H);ctx.lineTo(430,H);ctx.fill();ctx.fillStyle='#ffc933';ctx.beginPath();ctx.moveTo(534,0);ctx.lineTo(540,0);ctx.lineTo(450,H);ctx.lineTo(444,H);ctx.fill();
 big('BOTTE',262,142,158,'#ff7a4a','#d81f2c','#fff');big('IN STALLA',250,226,94,'#fff2a0','#ffa51f','#fff');
 MENU.forEach((m,i)=>{const y=262+i*58,on=S.sel===i,x=30-(i*7.2)*0,w=on?404-i*7:372-i*7;ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-7,y+48);ctx.lineTo(x,y+48);ctx.closePath();ctx.fillStyle=on?'#ffc933':'#2c1420';ctx.fill();if(on){ctx.fillStyle='#fff3b0';ctx.fillRect(x,y,w-2,5);ctx.fillStyle='#d8881a';ctx.fillRect(x,y+42,w-7,6)}else{ctx.fillStyle='#45222f';ctx.fillRect(x,y,w-1,3)}ctx.restore();
  txt(m[0],x+(on?46:22),y+36,28,on?'#1c0a12':'#f3dccb');if(on){const b=Math.floor(G.t/14)%2*4;ctx.fillStyle='#c8202a';ctx.beginPath();ctx.moveTo(x+14+b,y+12);ctx.lineTo(x+32+b,y+24);ctx.lineTo(x+14+b,y+36);ctx.fill()}
  btn(x,y,410,56,()=>go(i),()=>{if(S.sel!==i){S.sel=i;AU.play('sel')}})});
 txt(MENU[S.sel][1],32,650,22,'#ffd98a','left',0,'b');txt('W/S: scegli   Spazio o click: conferma   M: audio',32,690,16,'#b9988f','left',0,'b');
 if(n.ok)go(S.sel)};

/* ---------- SELEZIONE PERSONAGGI ---------- */
// riproduce la combo con gli sprite: attesa, combo, attesa...
function demoS(i,t){const c=CH[i];if(t<56)return['idle',t,-1];t-=56;const tot=c.cb.reduce((a,b)=>a+b.m.st+b.m.ac+5,0)+64;t%=tot;for(let k=0;k<c.cb.length;k++){const m=c.cb[k].m,d=m.st+m.ac+5;if(t<d)return['atk'+k,t,k];t-=d}return['idle',t,-1]}
function winS(i,t){const I=SPR[CH[i].k].a.winIn,T=I.f.length*6;return t<T?['winIn',t]:['win',t-T]}
function stat(x,y,w,n,v,col){txt(n,x,y+11,17,'#f3dccb','left',0,'b');const N=8,bw=(w-74)/N;for(let q=0;q<N;q++){ctx.fillStyle=q<Math.round(v*N)?col:'rgba(0,0,0,.5)';ctx.fillRect(x+74+q*bw,y,bw-3,12)}}
const stats=c=>[['Velocità',clamp((c.sp-3)/2.1,.15,1)],['Forza',clamp((c.pow*10/c.cb.length-.75)/1.15,.2,1)],['Colpi',c.cb.length/10]];
function selInput(){const max=S.mode==='vs'?4:1;dev.forEach((d,i)=>{const s=S.slots.find(q=>q.dev===i),ok=d.e.atk||d.e.a||d.e.start;if(!s){if(ok&&G.t>S.t0+3)join(i);else if((i<2?d.e.grd:d.e.dod||d.e.grd)&&!S.slots.length&&G.t>S.t0+3)G.scr='title';return}
  if(s.ok){if(d.e.grd||d.e.dod&&i>1){s.ok=false;s.t=G.t;AU.play('sel')}else if(ok&&G.t>s.t+8)adv();return}
  const c=s.cur;if(d.e.l)s.cur=(c+NC-1)%NC;if(d.e.r)s.cur=(c+1)%NC;if(s.cur!==c){AU.play('sel');s.t=G.t}
  if(ok&&G.t>s.t+3){s.ok=true;s.t=G.t;AU.play('ok')}else if(d.e.grd||d.e.dod){S.slots=S.slots.filter(q=>q!==s);AU.play('sel')}});
 if(ui.back){if(S.slots.length)S.slots.pop();else G.scr='title'}
 if(ui.ok&&G.t>S.t0+3){if(!S.slots.length)join(0);else{const s=S.slots.find(q=>!q.ok);if(s){s.ok=true;s.t=G.t;AU.play('ok')}else adv()}}return max}
function bigCard(i,t,ok,T0,CH_,pop,col){const c=CH[i];
   ctx.imageSmoothingEnabled=false;ctx.drawImage(pxPor(i,ok),Math.round(-6-(1-pop)*240),T0+CH_-438,438,438);const d=ok?winS(i,t):demoS(i,t);mspr(i,d[0],d[1],620,T0+CH_-20,1,3);
   ctx.fillStyle='rgba(20,7,15,.86)';ctx.fillRect(838,T0,W-838,CH_);ctx.fillStyle=col;ctx.fillRect(834,T0,5,CH_);const X=866;big(c.name,X,T0+58,Math.min(52,52*11/c.name.length),'#fff','#ffd98a','#5a1420','left',0);txt(c.tag,X,T0+90,22,'#ffd98a','left',0,'b');stats(c).forEach((q,k)=>stat(X,T0+110+k*24,380,q[0],q[1],col));
   txt('COMBO DA '+c.cb.length,X,T0+214,20,'#ffc933');c.cb.forEach((b,k)=>{const on=d[2]===k,gx=X+(k%2)*196,gy=T0+224+(k>>1)*25;if(on){ctx.fillStyle=col;ctx.fillRect(gx-4,gy,192,23)}txt((k+1)+'  '+b.m.n,gx+2,gy+17,17,on?'#14070f':'#f3dccb','left',0,'b')});
   txt('SPECIALE',X,T0+374,18,'#8fd3ff');txt(c.spc[0],X+118,T0+374,19,'#fff','left',0,'b');txt('FINALE',X,T0+402,18,'#ff7a5a');txt(c.ult[0],X+118,T0+402,19,'#fff','left',0,'b');}
select=function(){const max=selInput();if(G.scr!=='select')return;const T0=66,CH_=452,cols=max;ctx.fillStyle='#14070f';ctx.fillRect(0,0,W,H);
 for(let q=0;q<cols;q++){const w=W/cols,x=q*w,s=S.slots[q],sk=max>1?26:0;ctx.save();ctx.beginPath();const lx=q?x+sk/2:x,lx2=q?x-sk/2:x,rx=q<cols-1?x+w+sk/2:x+w,rx2=q<cols-1?x+w-sk/2:x+w;ctx.moveTo(lx,T0);ctx.lineTo(rx,T0);ctx.lineTo(rx2,T0+CH_);ctx.lineTo(lx2,T0+CH_);ctx.closePath();ctx.clip();
  if(!s){ctx.fillStyle=q%2?'#25121c':'#1e0e17';ctx.fillRect(x-20,T0,w+40,CH_);const nx=q===S.slots.length,b=nx&&G.t%60<40;big('P'+(q+1),x+w/2,T0+186,96,nx?'#6a4654':'#382029',nx?'#573644':'#2f1a23',nx?'#8d6474':'#4a2b37');if(nx){if(b)txt('PREMI ATTACCO',x+w/2,T0+262,27,'#ffc933','center');txt('Spazio  ·  J o Num 1  ·  X / Quadrato',x+w/2,T0+298,17,'#d9b9a8','center',0,'b')}ctx.restore();btn(x,T0,w,CH_,()=>{for(const d of[0,1])if(join(d))break});continue}
  const i=s.cur,c=CH[i],t=G.t-s.t,col=c.col;rays(x+w*.5,T0+250,shade(col,-.55),shade(col,-.43),14,.02);ctx.save();ctx.beginPath();ctx.rect(x-20,T0,w+40,CH_);ctx.clip();dots('#14070f',T0+230,T0+CH_,0);ctx.restore();
  const pop=1-Math.pow(1-clamp(t/9,0,1),3);
  if(max===1){ // scheda grande: ritratto, sprite e mosse
   bigCard(i,t,s.ok,T0,CH_,pop,col);txt(DEVN[s.dev],866,T0+436,16,'#b9988f','left',0,'b')}
  else{ctx.imageSmoothingEnabled=false;if(s.ok){const z=Math.round(292+(1-pop)*70);ctx.drawImage(pxPor(i,1),Math.round(x+w/2-z/2+6),T0+CH_-z-62,z,z)}else{const d=demoS(i,t);mspr(i,d[0],d[1],x+w*.42,T0+CH_-84,1,2)}
   ctx.fillStyle='rgba(20,7,15,.9)';ctx.fillRect(x-20,T0+CH_-66,w+40,66);ctx.fillStyle=col;ctx.fillRect(x-20,T0+CH_-68,w+40,4);const nm=c.name;txt(nm,x+w/2-4,T0+CH_-34,Math.min(27,27*11/nm.length),'#fff','center');txt(s.ok?'':c.tag,x+w/2-4,T0+CH_-12,17,'#ffd98a','center',0,'b');
   if(s.ok){if(t<8){ctx.globalAlpha=1-t/8;ctx.fillStyle='#fff';ctx.fillRect(x-20,T0,w+40,CH_);ctx.globalAlpha=1}txt('PRONTO!',x+w/2-4,T0+CH_-11,20,'#7df08a','center')}else stats(c).forEach((q,k)=>stat(x+24,T0+52+k*20,w-60,q[0],q[1],col))}
  ctx.restore();ctx.save();ctx.fillStyle=PC[q];ctx.fillRect(x+(q?20:0),T0,64,32);txt('P'+(q+1),x+(q?52:32),T0+25,24,'#14070f','center');if(max>1)txt(DEVN[s.dev],x+(q?94:74),T0+22,17,'#fff','left',4,'b');ctx.restore();if(max===1&&s.ok)big('PRONTO!',620,T0+CH_-22,64,'#d8ffd0','#58d870','#14502a')}
 if(max>1)for(let q=1;q<cols;q++){const x=q*W/cols;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+10,T0);ctx.lineTo(x+16,T0);ctx.lineTo(x-10,T0+CH_);ctx.lineTo(x-16,T0+CH_);ctx.fill()}
 // testata
 ctx.fillStyle='#c8202a';ctx.fillRect(0,0,W,58);ctx.fillStyle='#e8404a';ctx.fillRect(0,0,W,6);ctx.fillStyle='#ffc933';ctx.fillRect(0,58,W,8);ctx.fillStyle='#d8881a';ctx.fillRect(0,63,W,3);txt('SCEGLI IL TUO LOTTATORE',28,42,32,'#fff','left',7);txt({vs:'COMBATTI',arc:'ARCADE',train:'ALLENAMENTO'}[S.mode],W-28,42,28,'#ffe27a','right',7);
 // griglia dei nove
 const y0=T0+CH_;ctx.fillStyle='#14070f';ctx.fillRect(0,y0,W,H-y0);ctx.fillStyle='#ffc933';ctx.fillRect(0,y0,W,5);const cw=130,g=10,X0=(W-(cw*NC+g*(NC-1)))/2,cy=y0+24,ch=122;
 CH.forEach((c,i)=>{const x=X0+i*(cw+g),who=S.slots.filter(s=>s.cur===i),on=who.length,lift=on?8:0,y=cy-lift;ctx.save();ctx.beginPath();ctx.rect(x,y,cw,ch);ctx.clip();ctx.fillStyle=shade(c.col,on?-.1:-.6);ctx.fillRect(x,y,cw,ch);ctx.fillStyle=shade(c.col,on?-.3:-.7);for(let k=-1;k<8;k++){ctx.beginPath();ctx.moveTo(x+k*26,y);ctx.lineTo(x+k*26+13,y);ctx.lineTo(x+k*26-27,y+ch);ctx.lineTo(x+k*26-40,y+ch);ctx.fill()}ctx.imageSmoothingEnabled=false;if(!on)ctx.filter='brightness(.72)';ctx.drawImage(pxPor(i,0),x+4,y+ch-120,122,122);ctx.filter='none';ctx.fillStyle='rgba(20,7,15,.88)';ctx.fillRect(x,y+ch-24,cw,24);ctx.restore();const nm=c.short||c.name;txt(nm,x+cw/2,y+ch-7,nm.length>9?14:17,on?'#fff':'#c9a99c','center');
  ctx.lineWidth=on?6:3;ctx.strokeStyle=on?PC[S.slots.indexOf(who[Math.floor(G.t/10)%on])]:'#4a2b37';ctx.strokeRect(x,y,cw,ch);who.forEach((s,k)=>{const q=S.slots.indexOf(s),bx=x+6+k*32,by=y+6;ctx.fillStyle='#14070f';ctx.fillRect(bx-2,by-2,32,24);ctx.fillStyle=PC[q];ctx.fillRect(bx,by,28,20);txt('P'+(q+1),bx+14,by+16,16,'#14070f','center')});
  btn(x,y,cw,ch,()=>{let s=S.slots.find(q=>q.dev<2&&!q.ok);if(!s&&!S.slots.length){join(0);s=S.slots[0]}if(s){s.cur=i;s.ok=true;s.t=G.t;AU.play('ok')}},()=>{const s=S.slots.find(q=>q.dev===0&&!q.ok);if(s&&s.cur!==i&&S.pmx!==ui.mx){s.cur=i;s.t=G.t;AU.play('sel')}})});S.pmx=ui.mx;
 const rdy=S.slots.length&&S.slots.every(s=>s.ok);if(rdy){if(G.t%50<36)txt('PREMI ANCORA PER CONTINUARE  (SPAZIO, INVIO O ATTACCO)',W/2,H-18,24,'#ffc933','center');btn(0,H-46,W,46,adv)}else txt('A/D o frecce: scegli     Spazio, click o attacco: conferma     Esc: indietro',W/2,H-18,18,'#d9b9a8','center',0,'b')};

/* ---------- REGOLE DELLO SCONTRO ---------- */
const THM={};function thumb(i){if(!THM[i]){const c=document.createElement('canvas');c.width=640;c.height=300;const x=c.getContext('2d'),o=ctx,g=G.t;ctx=x;x.imageSmoothingEnabled=false;x.setTransform(U,0,0,U,320-900*U,250);drawStage(i,900);ctx=o;THM[i]=c}return THM[i]}
function header(l,r){ctx.fillStyle='#c8202a';ctx.fillRect(0,0,W,58);ctx.fillStyle='#e8404a';ctx.fillRect(0,0,W,6);ctx.fillStyle='#ffc933';ctx.fillRect(0,58,W,8);ctx.fillStyle='#d8881a';ctx.fillRect(0,63,W,3);txt(l,28,42,32,'#fff','left',7);if(r)txt(r,W-28,42,28,'#ffe27a','right',7)}
function arrow(x,y,d,on){ctx.fillStyle=on?'#c8202a':'#8a5a48';ctx.beginPath();ctx.moveTo(x-9*d,y-12);ctx.lineTo(x+9*d,y);ctx.lineTo(x-9*d,y+12);ctx.fill()}
const MODN=['TUTTI CONTRO TUTTI','2 CONTRO 2','GIOCATORI CONTRO CPU'];const modes=()=>{const h=S.slots.length,c=S.opt.cpu,t=h+c;return[0].concat(t===4?[1]:[],c>0&&t>=3?[2]:[])};const teamOf=(m,i,cpu)=>m===1?i%2:m===2?(cpu?1:0):i;
optScr=function(){const o=S.opt,n=nav(),h=S.slots.length;if(!modes().includes(o.teams))o.teams=0;const min=h===1?1:0,mx=4-h,tot=()=>h+o.cpu;const rows=[
  ['Avversari CPU',()=>o.cpu===0?'NESSUNO':String(o.cpu),d=>o.cpu=min+((o.cpu-min+d+(mx-min+1))%(mx-min+1)),mx===min],
  ['Difficoltà CPU',()=>o.cpu?['','FACILE','NORMALE','CATTIVA'][o.lv]:'NON SERVE',d=>o.lv=1+(o.lv-1+d+3)%3,!o.cpu],
  ['Modalità',()=>MODN[o.teams],d=>{const L=modes(),k=L.indexOf(o.teams);o.teams=L[(k+d+L.length)%L.length]},modes().length<2],
  ['Round da vincere',()=>String(o.rounds),d=>o.rounds=1+(o.rounds-1+d+3)%3],
  ['Arena',()=>STG[o.stage].toUpperCase(),d=>{o.stage=(o.stage+d+4)%4;S.ot=G.t}]];const NR=rows.length+1;
 if(n.u){S.o=(S.o+NR-1)%NR;AU.play('sel')}if(n.d){S.o=(S.o+1)%NR;AU.play('sel')}const R=rows[S.o];if((n.l||n.r)&&R&&!R[3]){R[2](n.r?1:-1);AU.play('sel')}if(!modes().includes(o.teams))o.teams=0;
 // arena a tutto schermo dietro, scurita
 ctx.fillStyle='#14070f';ctx.fillRect(0,0,W,H);ctx.imageSmoothingEnabled=false;const im=thumb(o.stage);ctx.drawImage(im,560,66,720,337);const f=clamp((G.t-(S.ot||0))/10,0,1);if(f<1){ctx.globalAlpha=1-f;ctx.fillStyle='#fff';ctx.fillRect(560,66,720,337);ctx.globalAlpha=1}
 ctx.save();ctx.beginPath();ctx.rect(560,66,720,337);ctx.clip();dots('#14070f',300,H,0);ctx.restore();big(STG[o.stage].toUpperCase(),1256,384,46,'#fff','#ffd98a','#5a1420','right');
 // colonna opzioni
 ctx.fillStyle='#1c0c15';ctx.beginPath();ctx.moveTo(0,66);ctx.lineTo(596,66);ctx.lineTo(556,H);ctx.lineTo(0,H);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(596,66);ctx.lineTo(604,66);ctx.lineTo(564,H);ctx.lineTo(556,H);ctx.fill();
 rows.forEach((r,i)=>{const y=92+i*84,on=S.o===i,x=28,w=524-i*9,dis=r[3];ctx.fillStyle=on?'#ffc933':'#2f1622';ctx.fillRect(x,y,w,70);ctx.fillStyle=on?'#fff3b0':'#48232f';ctx.fillRect(x,y,w,4);if(on){ctx.fillStyle='#d8881a';ctx.fillRect(x,y+64,w,6)}
  txt(r[0],x+20,y+25,19,on?'#6a2a14':'#c9a08e','left',0,'b');if(i===2&&dis)txt('Le squadre si sbloccano in 3 o 4',x+w-20,y+25,16,on?'#6a2a14':'#8a5a60','right',0,'b');const v=r[1]();txt(v,x+w/2,y+57,28,dis?(on?'#a8763a':'#6e4a50'):on?'#1c0a12':'#fff','center');if(!dis){arrow(x+34,y+47,-1,on);arrow(x+w-34,y+47,1,on)}
  btn(x,y,w,70,()=>{if(!dis){r[2](ui.lx<x+w/2?-1:1);AU.play('sel')}},()=>{if(S.o!==i){S.o=i;AU.play('sel')}})});
 {const on=S.o===5,y=522,x=28,w=478;ctx.fillStyle=on?(G.t%30<15?'#ff4a3a':'#e02a2a'):'#5e1820';ctx.fillRect(x,y,w,96);ctx.fillStyle=on?'#ff9a7a':'#86303a';ctx.fillRect(x,y,w,6);ctx.fillStyle=on?'#8a1018':'#3c0e14';ctx.fillRect(x,y+88,w,8);big('COMBATTI!',x+w/2,y+72,66,on?'#fff':'#e0b0a0',on?'#ffe27a':'#b8766a',on?'#5a0c12':'#3c0e14');btn(x,y,w,96,start,()=>{if(S.o!==5){S.o=5;AU.play('sel')}})}
 txt('A/D: cambia   W/S: scorri   Spazio: conferma   Esc: indietro',28,H-26,16,'#b9988f','left',0,'b');
 // chi combatte
 const N=tot(),tm=o.teams>0,y0=424;txt('IN CAMPO',612,y0+18,22,'#ffc933');const cw=150,gp=12;
 for(let q=0;q<4;q++){const x=606+q*(cw+gp),s=S.slots[q],cpu=!s&&q<N,y=y0+32,hh=214;ctx.save();ctx.beginPath();ctx.rect(x,y,cw,hh);ctx.clip();if(s){const c=CH[s.cur];rays(x+cw/2,y+90,shade(c.col,-.5),shade(c.col,-.36),12,.02);ctx.restore();ctx.save();ctx.beginPath();ctx.rect(x,y,cw,hh);ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(pxPor(s.cur,0),x-18,y+hh-36-186,186,186)}
  else{ctx.fillStyle=cpu?'#3a2230':'#1a0b13';ctx.fillRect(x,y,cw,hh);if(cpu)big('?',x+cw/2,y+142,120,'#ffd98a','#e8942a','#5a1420')}
  ctx.fillStyle='#14070f';ctx.fillRect(x,y+hh-36,cw,36);ctx.restore();const tq=tm?teamOf(o.teams,q,!s):q,col=PC[tq];ctx.lineWidth=5;ctx.strokeStyle=s||cpu?col:'#38202a';ctx.strokeRect(x,y,cw,hh);const nm=s?(CH[s.cur].short||CH[s.cur].name):cpu?'A SORPRESA':'';txt(nm,x+cw/2,y+hh-11,nm.length>9?16:20,'#fff','center');
  if(s||cpu){ctx.fillStyle='#14070f';ctx.fillRect(x,y,58,28);ctx.fillStyle=col;ctx.fillRect(x,y,55,25);txt(s?'P'+(q+1):'CPU',x+28,y+20,19,'#14070f','center');if(tm){const t=tq?'SQUADRA BLU':'SQUADRA ROSSA';if(!(s||cpu)){}ctx.fillStyle=col;ctx.fillRect(x,y+hh+5,cw,24);txt(t,x+cw/2,y+hh+22,16,'#14070f','center')}}}
 header('REGOLE DELLO SCONTRO','COMBATTI');
 if(n.back){G.scr='select';S.t0=G.t;S.slots.forEach(s=>{s.ok=false;s.t=G.t});return}if(n.ok&&G.t>S.t0+3){if(S.o===5)start();else if(!R[3]){R[2](1);AU.play('sel')}}};

start=function(){AU.play('ok');const u=S.slots.map(s=>({ci:s.cur,dev:s.dev})),used=new Set(u.map(s=>s.ci));for(let i=0;i<S.opt.cpu;i++){let c;do c=Math.random()*NC|0;while(used.has(c));used.add(c);u.push({ci:c,cpu:S.opt.lv})}S.last=u;startMatch(u,{stage:S.opt.stage,rounds:S.opt.rounds,teams:modes().includes(S.opt.teams)?S.opt.teams:0})};

/* ---------- SCHERMO DI GIOCO ---------- */
function gauge(x,y,w,h,v,trail,C,rev,bg){ // barra a tre fasce; rev = si svuota verso destra
 ctx.fillStyle='#14070f';ctx.fillRect(x-5,y-5,w+10,h+10);ctx.fillStyle='#fff';ctx.fillRect(x-2,y-2,w+4,h+4);ctx.fillStyle=bg||'#4a1018';ctx.fillRect(x,y,w,h);const P=(q,a)=>{const l=Math.round(w*clamp(q,0,1));return rev?[x,l]:[x+w-l,l]};
 if(trail>v){const[a,l]=P(trail);ctx.fillStyle='#ff3a2e';ctx.fillRect(a,y,l,h)}const[a,l]=P(v);ctx.fillStyle=C[1];ctx.fillRect(a,y,l,h);ctx.fillStyle=C[0];ctx.fillRect(a,y,l,Math.round(h*.34));ctx.fillStyle=C[2];ctx.fillRect(a,y+Math.round(h*.74),l,Math.ceil(h*.26))}
const LIFE=[['#fff6a0','#ffd21f','#e08a14'],['#ffd0a0','#ff8a2a','#c04a14'],['#ffb0a0','#ff4030','#a8141c']];
hud=function(){const n=G.F.length,two=n===2,w=two?548:n===3?404:302,gap=two?0:n===3?16:12,tot=n*w+(n-1)*gap;
 G.F.forEach((f,i)=>{const c=f.c,mir=two&&i===1,x0=two?(i?W-16-w:16):Math.round((W-tot)/2+i*(w+gap)),y0=14,P=two?92:n===3?78:68,tc=G.opt.teams?PC[f.team]:f.pcol,px=mir?x0+w-P:x0,bx=mir?x0+4:x0+P+10,bw=w-P-16,hr=f.hp/f.maxhp,low=hr<.25&&!f.dead;
  // ritratto
  ctx.fillStyle='#14070f';ctx.fillRect(px-4,y0-4,P+8,P+8);ctx.fillStyle=f.dead?'#3a3036':low&&G.t%16<8?'#ff4030':shade(c.col,-.25);ctx.fillRect(px,y0,P,P);ctx.save();ctx.beginPath();ctx.rect(px,y0,P,P);ctx.clip();ctx.imageSmoothingEnabled=false;if(f.dead)ctx.filter='grayscale(1) brightness(.6)';else if(f.white>2)ctx.filter='brightness(2)';const z=P*1.42;if(mir){ctx.translate(px+P/2,0);ctx.scale(-1,1);ctx.translate(-px-P/2,0)}ctx.drawImage(SPR[c.k].por[f.st==='hit'||f.st==='air'||f.st==='atk'?1:0],px-z*.2,y0-z*.05,z,z);ctx.filter='none';ctx.restore();ctx.lineWidth=4;ctx.strokeStyle=tc;ctx.strokeRect(px,y0,P,P);
  const tag=f.dev!=null?'P'+(i+1):'CPU',tw=tag.length>2?40:30;ctx.fillStyle='#14070f';ctx.fillRect(mir?px+P-tw-2:px-2,y0+P-20,tw+4,24);ctx.fillStyle=tc;ctx.fillRect(mir?px+P-tw:px,y0+P-18,tw,20);txt(tag,mir?px+P-tw/2:px+tw/2,y0+P-3,16,'#14070f','center');
  // vita
  const lh=two?28:22;gauge(bx,y0+4,bw,lh,hr,f.gh/f.maxhp,low?LIFE[2]:hr<.5?LIFE[1]:LIFE[0],mir);
  // nome e round vinti
  const nm=two?c.name:(c.short||c.name),ny=y0+lh+30;txt(nm,mir?bx+bw:bx,ny,two?23:n===3?20:17,'#fff',mir?'right':'left',6);
  const need=Math.min(3,G.need);if(!G.train)for(let k=0;k<need;k++){const vx=mir?bx+8+k*24:bx+bw-20-k*24,vy=y0+lh+13;ctx.fillStyle='#14070f';ctx.fillRect(vx-3,vy-3,20,20);ctx.fillStyle=k<f.wins?'#ffc933':'#4a2b37';ctx.fillRect(vx,vy,14,14);if(k<f.wins){ctx.fillStyle='#fff6b0';ctx.fillRect(vx,vy,14,4);ctx.fillStyle='#c8202a';ctx.fillRect(vx+5,vy+4,4,6)}}
  // energia e speciale
  const ey=y0+lh+37,eh=two?13:11,sw=two?58:44,ew=bw-sw-12,ex=mir?bx+sw+12:bx,full=f.en>=100;gauge(ex,ey,ew,eh,f.en/100,0,full?(G.t%12<6?['#fff','#fff','#ffe27a']:['#ffe27a','#ff9a2a','#d8501c']):['#b0f0ff','#3ab0ff','#1c5ec0'],mir,'#1c1a3a');ctx.fillStyle='#fff';const mk=mir?ex+ew-ew*.3:ex+ew*.3;if(!full)ctx.fillRect(mk-1,ey,2,eh);
  const rdy=f.spcd<=0,sx=mir?bx:bx+bw-sw;ctx.fillStyle='#14070f';ctx.fillRect(sx-4,ey-5,sw+8,eh+10);ctx.fillStyle='#38202a';ctx.fillRect(sx,ey-1,sw,eh+2);ctx.fillStyle=rdy?'#58d870':'#7a5a40';ctx.fillRect(sx,ey-1,Math.round(sw*clamp(1-f.spcd/260,0,1)),eh+2);txt('SPEC',sx+sw/2,ey+eh-1,two?13:11,rdy?'#0c2a12':'#d9b9a8','center');
  if(full&&G.t%30<21)txt('FINALE PRONTA!',mir?ex+ew:ex,ey+eh+24,two?21:16,'#ffe27a',mir?'right':'left',6);
  // combo
  if(f.cmb>1&&f.cmbT>0){const pop=f.cmbT>55?1+(f.cmbT-55)*.07:1,al=Math.min(1,f.cmbT/12),cy=two?250:236,cx=two?(mir?W-150:150):x0+w/2,z=(two?96:70)*pop,g=f.cmb>=10?['#fff','#ff5aa8','#6a0c3a']:f.cmb>=6?['#fff2a0','#ff5a2a','#6a0c12']:['#fff','#ffc933','#5a1420'];ctx.globalAlpha=al;big(String(f.cmb),cx-14,cy,z,g[0],g[1],g[2]);big('COLPI',cx-6,cy+(two?42:32),two?38:28,'#fff',g[1],g[2]);const v=f.cmb>=10?'DEVASTANTE!':f.cmb>=8?'CHE GASO!':f.cmb>=5?'BELLA!':'';txt(Math.round(f.cmbD)+' DANNI',cx,cy+(two?66:52),two?18:15,'#fff','center',5);if(v)big(v,cx,cy+(two?106:84),two?36:24,'#d8ffd0','#58d870','#14502a');ctx.globalAlpha=1}});
 // tempo
 const T=G.time===Infinity?null:Math.ceil(G.time/60),hot=T!==null&&T<=10,ty=two?14:n===3?126:122,cw=two?84:74;ctx.fillStyle='#14070f';ctx.fillRect(W/2-cw/2-5,ty-5,cw+10,two?72:56);ctx.fillStyle=hot&&G.t%20<10?'#ff4030':'#ffc933';ctx.fillRect(W/2-cw/2,ty,cw,two?62:46);ctx.fillStyle='#24101a';ctx.fillRect(W/2-cw/2+5,ty+5,cw-10,two?52:36);if(T===null)txt('PROVA',W/2,ty+39,19,'#ffc933','center');else txt(String(T).padStart(2,'0'),W/2,ty+(two?50:37),two?44:32,hot?'#ff6a5a':'#fff','center');
 if(two&&!G.train)txt('ROUND '+G.round,W/2,ty+88,18,'#fff','center',5);
 // chat
 if(!G.train){let y=H-16;for(let i=G.chat.length-1;i>=0;i--){const m=G.chat[i];if(m.l<=0)continue;ctx.globalAlpha=Math.min(1,m.l/50);ctx.font='700 21px "PixText"';const a=Math.ceil(ctx.measureText(m.n+' ').width),b=Math.ceil(ctx.measureText(m.s).width);ctx.fillStyle='rgba(20,7,15,.72)';ctx.fillRect(12,y-18,a+b+18,24);ctx.textAlign='left';ctx.fillStyle=m.c;ctx.fillText(m.n,20,y);ctx.fillStyle='#fff';ctx.fillText(m.s,20+a+2,y);y-=27}ctx.globalAlpha=1}
 if(G.train&&!G.tut){const f=G.F[0],L=f.c.cb,bw2=Math.min(124,(W-40)/L.length);let x=W/2-L.length*bw2/2;L.forEach((b,i)=>{const on=f.st==='atk'&&f.step>=i;ctx.fillStyle='#14070f';ctx.fillRect(x+i*bw2,H-62,bw2-4,34);ctx.fillStyle=on?f.c.col:'#38202a';ctx.fillRect(x+i*bw2+3,H-59,bw2-10,28);ctx.font='700 17px "PixText"';ctx.textAlign='center';ctx.fillStyle=on?'#14070f':'#f3dccb';ctx.fillText((i+1)+' '+b.m.n,x+i*bw2+bw2/2-2,H-40,bw2-16)});txt('Energia sempre piena   Esc: pausa',W/2,H-10,16,'#fff','center',4,'b')}};
// fascia obliqua che entra di scatto
function band(y,h,c1,c2,k){ctx.save();ctx.translate(W/2,y);ctx.transform(1,-.05,0,1,0,0);ctx.fillStyle='#14070f';ctx.fillRect(-W*k,-h/2-10,W*2*k,h+20);ctx.fillStyle=c1;ctx.fillRect(-W*k,-h/2,W*2*k,h);ctx.fillStyle=c2;for(let i=0;i<26;i++){const x=((i*131-G.t*26)%1500+1500)%1500-760;ctx.fillRect(x*k,-h/2+(i*37%h),190,3)}ctx.fillStyle='#ffc933';ctx.fillRect(-W*k,-h/2-6,W*2*k,5);ctx.fillRect(-W*k,h/2+1,W*2*k,5);ctx.restore()}
drawFight=function(){G.dim=lerp(G.dim||0,G.pr.some(p=>p.isUlt)?.42:0,.12);world();if(!G.paused)G.shake=G.shake>.6?G.shake*.88:0;
 if(G.flash>0){ctx.globalAlpha=G.flash/12;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;if(!G.paused)G.flash--}if(G.demo)return G.cut&&cutin();
 const t=G.pt,over=G.phase==='over',fin=over&&G.mwin&&t>110;if(!fin)hud();if(G.cut)cutin();const slam=(q,d=7)=>1+Math.pow(1-clamp(q/d,0,1),2)*2.4;
 if(G.phase==='intro'){const nm=G.tut?'TUTORIAL':G.train?'ALLENAMENTO':G.round===G.need*2-1&&G.F.length===2&&G.need>1?'ROUND FINALE':'ROUND '+G.round;if(t<58){const k=clamp(t/7,0,1),o=clamp((58-t)/6,0,1);band(360,130,'#5a1420','#a82a3a',k*o);if(o>.4)big(nm,W/2,400,118*slam(t),'#fff','#ffd98a','#5a1420')}else{const q=t-58,o=clamp((95-t)/8,0,1);ctx.globalAlpha=o;big('BOTTE!',W/2,430,210*slam(q),'#fff2a0','#ff4a2a','#fff');ctx.globalAlpha=1}}
 if(over&&!fin){if(t<84){const q=t;if(G.tup){band(350,130,'#1c3a7a','#4a7ad0',clamp(q/6,0,1)*clamp((84-q)/8,0,1));if(q<76)big('TEMPO!',W/2,390,120*slam(q),'#fff','#8fd3ff','#10204a')}else if(q<76){ctx.globalAlpha=clamp((76-q)/8,0,1);big('K.O.',W/2,440,250*slam(q),'#ffe0a0','#e8202a','#fff');ctx.globalAlpha=1}}
  else if(!G.mwin||t<110){const w=G.F.filter(f=>f.team===G.wt),k=clamp((t-84)/8,0,1);band(350,120,w[0]?shade(w[0].c.col,-.35):'#3a2a40',w[0]?w[0].c.col:'#6a5a70',k);if(k>=1){const s=G.wt==null?'PAREGGIO':w.map(f=>f.c.short||f.c.name).join(' + ');big(s,W/2,w.length?368:385,w.length>2?40:w.length>1?54:78,'#fff','#ffd98a','#14070f');if(w.length)txt(w.length>1?'VINCONO IL ROUND':'VINCE IL ROUND',W/2,400,26,'#fff','center',6)}}}
 if(fin){const w=G.F.filter(f=>f.team===G.wt),k=1-Math.pow(1-clamp((t-110)/14,0,1),3),c=w[0].c;ctx.save();ctx.beginPath();const X=430*k;ctx.moveTo(0,0);ctx.lineTo(X+70,0);ctx.lineTo(X-20,H);ctx.lineTo(0,H);ctx.clip();rays(190,340,shade(c.col,-.5),shade(c.col,-.36),14,.02);dots('#14070f',360,H,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(pxPor(w[0].ci,1),Math.round(-40-(1-k)*400),H-438-96,438,438);ctx.fillStyle='#14070f';ctx.fillRect(0,H-96,520,96);ctx.fillStyle='#ffc933';ctx.fillRect(0,H-100,520,5);ctx.restore();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(X+70,0);ctx.lineTo(X+80,0);ctx.lineTo(X-10,H);ctx.lineTo(X-20,H);ctx.fill();if(k>.95){const s=w.map(f=>f.c.short||f.c.name).join(' + ');big(w.length>1?'VINCONO!':'VINCE!',190,112,86,'#fff2a0','#ff8a1f','#5a1420');ctx.font='40px PixTitle';txt(s,196,H-38,Math.min(34,34*14/s.length),'#fff','center')}}};
overlay=function(items,sel,ttl){ctx.fillStyle='rgba(20,7,15,.66)';ctx.fillRect(0,0,W,H);dots('#14070f',420,H,0);big(ttl,W/2,230,120,'#fff','#ffc933','#5a1420');items.forEach((s,i)=>{const y=280+i*76,on=sel===i;ctx.fillStyle='#14070f';ctx.fillRect(W/2-214,y-4,428,68);ctx.fillStyle=on?'#ffc933':'#2f1622';ctx.fillRect(W/2-210,y,420,60);ctx.fillStyle=on?'#fff3b0':'#48232f';ctx.fillRect(W/2-210,y,420,4);txt(s,W/2,y+42,29,on?'#1c0a12':'#fff','center')})};

/* ---------- TASTI ---------- */
const KN=[{move:['A','D'],jump:['SPAZIO'],atk:['CLICK SINISTRO'],grd:['CLICK DESTRO'],dod:['SHIFT'],spc:['Q'],ult:['R']},{move:['<','>'],jump:['^'],atk:['J','Num 1'],grd:['K','Num 2'],dod:['L','Num 3'],spc:['U','Num 4'],ult:['I','Num 5']},{move:['LEVETTA'],jump:['A','Croce'],atk:['X','Quadrato'],grd:['LB','L1'],dod:['B','Cerchio'],spc:['Y','Triangolo'],ult:['RB','R1']}];
const KA=[['move','Muoviti'],['jump','Salta'],['atk','Attacca'],['grd','Para'],['dod','Schiva'],['spc','Speciale'],['ult','Mossa finale']];
function capW(s,z){ctx.font=Math.round(z*1.32)+'px PixTitle';return Math.max(z*1.75,ctx.measureText(s).width+z*1.0)}
function keycap(s,x,y,z,dn,col='#fff'){const w=Math.round(capW(s,z)),h=Math.round(z*1.75),o=dn?Math.round(z*.2):0;ctx.fillStyle='#14070f';ctx.fillRect(x-3,y-3,w+6,h+Math.round(z*.3)+6);ctx.fillStyle='#8a7484';ctx.fillRect(x,y+o,w,h+Math.round(z*.3)-o);ctx.fillStyle=dn?'#ffc933':col;ctx.fillRect(x,y+o,w,h);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(x,y+o,w,3);const cx=x+w/2,cy=y+o+h/2;if(s==='<'||s==='>'||s==='^'){const q=z*.42;ctx.fillStyle='#24101a';ctx.beginPath();if(s==='^'){ctx.moveTo(cx,cy-q);ctx.lineTo(cx+q,cy+q*.8);ctx.lineTo(cx-q,cy+q*.8)}else{const d=s==='>'?1:-1;ctx.moveTo(cx+q*d,cy);ctx.lineTo(cx-q*.8*d,cy-q);ctx.lineTo(cx-q*.8*d,cy+q)}ctx.fill()}else txt(s,cx,cy+z*.46,z,'#24101a','center');return w}
function keyCard(k,x,y,w,h,on,col,ttl){ctx.fillStyle='#14070f';ctx.fillRect(x-5,y-5,w+10,h+10);ctx.fillStyle=on?col:'#4a2b37';ctx.fillRect(x-2,y-2,w+4,h+4);ctx.fillStyle='#24101a';ctx.fillRect(x,y,w,h);ctx.fillStyle=col;ctx.fillRect(x,y,w,44);txt(ttl,x+w/2,y+32,27,'#14070f','center');KA.forEach(([a,n],i)=>{const yy=y+60+i*46;if(i%2){ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(x,yy-6,w,46)}txt(n,x+16,yy+24,20,'#f3dccb','left',0,'b');const L=KN[k][a];let X=x+w-14;const two=a==='move'&&L.length===2;ctx.font='px';if(two){X-=capW(L[1],16);keycap(L[1],X,yy,16);X-=capW(L[0],16)+8;keycap(L[0],X,yy,16)}else if(L[1]){X-=0;txt('o '+L[1],X,yy+23,17,'#d9b9a8','right',0,'b');ctx.font='700 21px "PixText"';X-=ctx.measureText('o '+L[1]).width+10+capW(L[0],16);keycap(L[0],X,yy,16)}else{X-=capW(L[0],16);keycap(L[0],X,yy,16)}})}
const CARDS=[['TASTIERA 1 + MOUSE','#ff6a55'],['TASTIERA 2','#4fb0ff'],['CONTROLLER','#58d870']];
function seenTut(){try{localStorage.setItem('botte_tut','1')}catch(e){}}
function bgMenu(c1,c2){rays(W/2,380,c1,c2,18,.015);dots('#14070f',360,H,0)}
// scelta del comando: basta premere attacco
function tutdev(){bgMenu('#3a1230','#4c1a3c');header(S.first?'PRIMA VOLTA? IMPARA I TASTI':'TUTORIAL',S.first?'BENVENUTO!':'');const b=G.t%50<34;if(b)txt('CLICCA IL COMANDO CHE VUOI USARE, O PREMI IL SUO ATTACCO',W/2,120,31,'#ffc933','center',8);
 CARDS.forEach((c,k)=>{const x=40+k*406,on=ui.mx>x&&ui.mx<x+388&&ui.my>146&&ui.my<540;keyCard(k,x,146,388,384,on,c[1],c[0]);if(k<2||dev.some((d,i)=>i>1&&d.now.on))btn(x,146,388,384,()=>startTut(k<2?k:dev.findIndex((d,i)=>i>1&&d.now.on)))});
 txt('Dura un paio di minuti e lo ritrovi sempre nel menu.',W/2,586,22,'#f3dccb','center',5,'b');const sk=S.first?'ESC  SALTA IL TUTORIAL':'ESC  TORNA AL MENU';ctx.fillStyle='#14070f';ctx.fillRect(W/2-194,622,388,58);ctx.fillStyle='#2f1622';ctx.fillRect(W/2-190,626,380,50);txt(sk,W/2,660,24,'#fff','center');btn(W/2-190,626,380,50,()=>{leave()});
 const leave=()=>{seenTut();S.first=false;S.t0=G.t;G.scr='title';AU.play('sel')};if(G.t<=(S.t0||0)+3)return;dev.forEach((d,i)=>{if(G.scr==='tutdev'&&(d.e.atk||i>1&&(d.e.start)))startTut(i)});if(G.scr==='tutdev'&&(ui.back||dev.some(d=>d.e.grd)))leave()}
function startTut(d){seenTut();S.first=false;S.mode='tut';S.tdev=d;AU.play('ok');startMatch([{ci:0,dev:d},{ci:8,cpu:-1}],{stage:0,train:true,rounds:99,tut:{i:0,n:0,ok:0,k:Math.min(2,d),en:0}})}
const TUT=[
 {k:'move',t:'MUOVITI',d:'Vai a sinistra e a destra',m:2,c:(f,T)=>{if(f.vx<-2.5)T.a=1;if(f.vx>2.5)T.b=1;return(T.a||0)+(T.b||0)}},
 {k:'jump',t:'SALTA',d:'Salta due volte',m:2,ev:f=>f.st==='jump'},
 {k:'atk',t:'ATTACCA',d:'Avvicinati e colpisci Jok3r tre volte',m:3,c:(f,T)=>Math.max(T.n,f.cmb&&f.cmbT>0?f.cmb:0)},
 {k:'atk',t:'COMBO COMPLETA',d:'Premi attacco a ripetizione senza fermarti',m:9,c:(f,T)=>f.st==='atk'&&f.conn?Math.max(T.n,f.step+1):f.st==='idle'&&T.n<9?0:T.n},
 {k:'grd',t:'PARA',d:'Tieni premuto quando ti attacca. All’ultimo istante lo stordisci!',m:2,cpu:-2,c:(f,T)=>(f.nblk||0)-(T.b0??(T.b0=f.nblk||0))},
 {k:'dod',t:'SCHIVA',d:'Schiva due volte: per un attimo non ti possono colpire',m:2,cpu:-2,ev:f=>f.st==='dodge'},
 {k:'spc',t:'SPECIALE',d:'Un colpo a distanza. Si ricarica da solo: guarda SPEC in alto',m:1,ev:f=>f.st==='spc'},
 {k:'ult',t:'MOSSA FINALE',d:'Barra piena? Fai partire la finale!',m:1,en:1,ev:f=>f.st==='ult',wait:150}];
function tutTick(){const T=G.tut,f=G.F[0],o=G.F[1];if(!f||G.phase!=='fight'||T.i>=TUT.length)return;const s=TUT[T.i];T.en=s.en||0;
 if(T.ok>0){o.cpu=-1;if(++T.ok>(s.wait||64)){T.i++;T.ok=0;T.n=0;T.a=T.b=0;T.b0=undefined;T.was=true;if(T.i>=TUT.length){T.end=1;S.te=0;AU.play('win');f.set('win')}}return}
 o.cpu=s.cpu||-1;let n=T.n;if(s.ev){const now=s.ev(f);if(now&&!T.was)n++;T.was=now}else n=s.c(f,T);if(n>T.n)AU.play('sel');T.n=n;if(T.n>=s.m){T.n=s.m;T.ok=1;AU.play('par');ring(f.x,f.y-120,150,'#7df08a',18,14)}}
const _upd=updFight;updFight=function(){_upd();if(G.tut)tutTick()};
function tutHud(){const T=G.tut;if(G.phase!=='fight')return;if(T.end){const I=['COMBATTI','RIPETI','MENU'],n=nav();if(n.u){S.te=(S.te+2)%3;AU.play('sel')}if(n.d){S.te=(S.te+1)%3;AU.play('sel')}const act=i=>{AU.play('ok');S.t0=G.t;if(i===0){S.sel=0;S.mode='vs';toSel()}else if(i===1)startTut(S.tdev);else G.scr='title'};overlay(I,S.te,'SEI PRONTO!');txt('Sotto combo? Con il 30% di energia premi Schivata per liberarti.',W/2,556,24,'#ffe27a','center',6,'b');I.forEach((_,i)=>btn(W/2-210,280+i*76,420,60,()=>act(i),()=>S.te=i));if(n.ok&&G.pt>20&&!T.lock){T.lock=1;act(S.te)}return}
 const s=TUT[T.i];if(!s)return;const x=250,y=124,w=780,h=150;ctx.fillStyle='rgba(20,7,15,.92)';ctx.fillRect(x-5,y-5,w+10,h+10);ctx.fillStyle=T.ok?'#58d870':'#ffc933';ctx.fillRect(x,y,w,6);ctx.fillStyle='#24101a';ctx.fillRect(x,y+6,w,h-6);
 txt((T.i+1)+' / '+TUT.length,x+w-18,y+36,20,'#c9a08e','right');txt(T.ok?'BRAVO!':s.t,x+22,y+50,38,T.ok?'#7df08a':'#fff');txt(s.d,x+22,y+80,20,'#f3dccb','left',0,'b');
 const L=KN[T.k][s.k];let X=x+22;const dn=G.t%34<14;for(let i=0;i<(s.k==='move'?L.length:1);i++){X+=keycap(L[i],X,y+96,20,!T.ok&&(s.k==='move'&&L.length>1?(G.t%68<34)===(i===0):dn))+10}if(s.k!=='move'&&L[1])txt('o '+L[1],X+4,y+124,20,'#d9b9a8','left',0,'b');
 for(let i=0;i<s.m;i++){const bx=x+w-22-(s.m-i)*26;ctx.fillStyle='#14070f';ctx.fillRect(bx-2,y+104,22,24);ctx.fillStyle=i<T.n?'#58d870':'#4a2b37';ctx.fillRect(bx,y+106,18,20);if(i<T.n){ctx.fillStyle='#d8ffd0';ctx.fillRect(bx,y+106,18,5)}}
 txt('Esc: pausa o esci',W/2,H-16,17,'#fff','center',4,'b')}
const _dfp=drawFight;drawFight=function(){_dfp();if(G.tut&&!G.paused)tutHud()};
/* ---------- COMANDI ---------- */
ctrl=function(){bgMenu('#12203a','#1a2c4c');header('COMANDI','');CARDS.forEach((c,k)=>keyCard(k,40+k*406,92,388,384,false,c[1],c[0]));
 ['Para all’ultimo istante: stordisci chi attacca.','Sotto combo, con almeno il 30% di energia: premi Schivata per liberarti.','Ogni colpo dato o preso carica l’energia. A barra piena parte la mossa finale.'].forEach((s,i)=>{ctx.fillStyle='#ffc933';ctx.fillRect(44,508+i*31,10,10);txt(s,66,519+i*31,20,'#fff','left',4,'b')});
 const on=hov(40,610,790,50);ctx.fillStyle='#14070f';ctx.fillRect(36,606,798,58);ctx.fillStyle=on?'#ffc933':'#2f1622';ctx.fillRect(40,610,790,50);txt('MUSICA DI JOK3R:  '+(AU.jk?AU.jk.name.slice(0,26)+'  (dal secondo '+AU.jk.from+')':'originale. Clicca per usare un tuo file'),58,642,20,on?'#1c0a12':'#fff','left');btn(40,610,790,50,()=>pickSong());if(AU.jk){ctx.fillStyle='#5e1820';ctx.fillRect(850,610,390,50);txt('TORNA ALL’ORIGINALE',1045,643,21,'#fff','center');btn(850,610,390,50,()=>{AU.jk=null})}
 txt('Esc: indietro     M: audio acceso o spento',W/2,H-18,18,'#d9b9a8','center',4,'b');const n=nav();if(n.back||n.ok&&G.t>S.t0+3){G.scr='title';S.t0=G.t}};
function pickSong(){const i=document.createElement('input');i.type='file';i.accept='audio/*';i.onchange=()=>{if(i.files[0])loadSong(i.files[0])};i.click();for(const k in keys)keys[k]=false}
/* ---------- MOSSE ---------- */
book=function(){const n=nav(),T0=66,CH_=452;if(n.l||n.r){S.book=(S.book+(n.r?1:NC-1))%NC;S.bt=0;AU.play('sel')}S.bt=(S.bt||0)+1;const i=S.book,c=CH[i];if(S.bk!==i||S.bs===undefined){S.bk=i;S.bs=G.t}const t=G.t-S.bs;rays(500,316,shade(c.col,-.55),shade(c.col,-.43),14,.02);dots('#14070f',T0+230,T0+CH_,0);bigCard(i,t,false,T0,CH_,1-Math.pow(1-clamp(t/9,0,1),3),c.col);header('MOSSE','');
 const y0=T0+CH_;ctx.fillStyle='#14070f';ctx.fillRect(0,y0,W,H-y0);ctx.fillStyle='#ffc933';ctx.fillRect(0,y0,W,5);txt(c.name.length?c.spc[1]:'',28,y0+38,21,'#8fd3ff','left',0,'b');txt(c.ult[1],28,y0+68,21,'#ff9a7a','left',0,'b');
 CH.forEach((q,k)=>{const x=28+k*137,y=y0+86,on=k===i;ctx.save();ctx.beginPath();ctx.rect(x,y,126,84);ctx.clip();ctx.fillStyle=shade(q.col,on?-.1:-.6);ctx.fillRect(x,y,126,84);ctx.imageSmoothingEnabled=false;if(!on)ctx.filter='brightness(.72)';ctx.drawImage(pxPor(k,0),x+12,y-6,104,104);ctx.filter='none';ctx.restore();ctx.lineWidth=on?6:3;ctx.strokeStyle=on?'#ffc933':'#4a2b37';ctx.strokeRect(x,y,126,84);btn(x,y,126,84,()=>{S.book=k;AU.play('sel')})});
 txt('A/D o frecce: cambia lottatore     Esc: indietro',W/2,H-12,17,'#d9b9a8','center',0,'b');if(n.back&&S.bt>3){G.scr='title';S.t0=G.t}};
