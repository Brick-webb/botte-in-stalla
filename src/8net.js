/* ---------- ONLINE 1 CONTRO 1 ----------
 I due PC giocano la stessa partita passo per passo e si scambiano solo i tasti (WebRTC, tramite PeerJS).
 Ogni tasto vale dopo NET.D passi, cosi arriva in tempo a entrambi. Il caso e uguale per tutti e due (seme comune). */
const NVER=1,NID='botte-in-stalla-',NABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const NET={st:'home',on:false,host:false,code:'',msg:'',sel:0,rtt:0,D:4,ep:0,run:false,f:0,mine:{},rem:{},hs:{},stall:0,cur:[0,1],ok:[false,false],want:[false,false],rounds:2,seq:0,rq:{},rn:0,last:0};
const nrng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const realRnd=Math.random;function seeded(fn){Math.random=NET.rng;try{fn()}finally{Math.random=realRnd}}
// i suoni non devono consumare i numeri casuali della partita
for(const k of['play','song']){const o=AU[k];AU[k]=function(...a){const r=Math.random;Math.random=realRnd;try{return o.apply(this,a)}finally{Math.random=r}}}
const me=()=>NET.host?0:1;
function nsend(m){if(NET.c&&NET.c.open)try{NET.c.send(m)}catch(e){}}
function nctl(m){m.i=NET.seq++;nsend(m)}
function nreset(){clearInterval(NET.hb);if(NET.p){const p=NET.p;NET.p=null;NET.c=null;try{p.destroy()}catch(e){}}Object.assign(NET,{on:false,run:false,ep:0,mine:{},rem:{},hs:{},ok:[false,false],want:[false,false],seq:0,rq:{},rn:0,rtt:0,t0:0});clearTimeout(NET.to)}
function nleave(msg=''){nreset();NET.st='home';NET.msg=msg;S.mode='vs';G.paused=false;G.res=null;S.t0=G.t}
function nlost(msg){nleave(msg);G.scr='net';AU.play('blk')}
function npeer(id){const o=window.BOTTE_PEER||{};return id?new Peer(id,o):new Peer(o)}
function nerr(e){const t=e&&e.type;if(t==='unavailable-id'){NET.p=null;return nhost()}if(NET.on&&(t==='network'||t==='disconnected'||t==='socket-closed'))return;
 nlost(t==='peer-unavailable'?'Stanza non trovata: controlla il codice.':t==='browser-incompatible'?'Questo browser non supporta il gioco online.':['network','server-error','socket-error','socket-closed'].includes(t)?'Non riesco a collegarmi a internet o al servizio delle stanze.':'Collegamento non riuscito. Riprova.')}
function nhost(){nreset();NET.host=true;NET.st='wait';NET.msg='';NET.code=Array.from({length:5},()=>pick([...NABC])).join('');NET.ready=false;const p=NET.p=npeer(NID+NET.code);p.on('open',()=>{NET.ready=true});p.on('error',e=>{if(NET.p===p)nerr(e)});p.on('disconnected',()=>{if(NET.p===p&&!NET.on)try{p.reconnect()}catch(e){}});
 p.on('connection',c=>{if(NET.c){c.on('open',()=>{c.send({k:'full'});setTimeout(()=>c.close(),400)});return}nwire(c)})}
function njoin(code){nreset();NET.host=false;NET.code=code;NET.st='join';NET.msg='';const p=NET.p=npeer();p.on('open',()=>{if(NET.p===p)nwire(p.connect(NID+code,{reliable:false,serialization:'json'}))});p.on('error',e=>{if(NET.p===p)nerr(e)});NET.to=setTimeout(()=>{if(NET.p===p&&!NET.on)nlost('Nessuna risposta. Riprova, o provate con un’altra connessione.')},20000)}
function nwire(c){NET.c=c;c.on('open',()=>{if(NET.c!==c)return;clearTimeout(NET.to);NET.on=true;NET.last=performance.now();NET.st='lobby';NET.cur=[0,1];S.t0=G.t;G.scr='net';AU.play('ok');nctl({k:'hi',v:NVER});
  NET.hb=setInterval(()=>{nsend({k:'p',t:performance.now()});if(performance.now()-NET.last>12000)nlost('Collegamento perso con l’altro giocatore.')},400)});
 c.on('data',m=>{if(NET.c===c)nrecv(m)});c.on('close',()=>{if(NET.c===c)nlost('L’altro giocatore è uscito.')});c.on('error',()=>{if(NET.c===c)nlost('Collegamento non riuscito. Riprova.')})}
function nrecv(m){if(!m||typeof m!=='object')return;NET.last=performance.now();
 if(m.k==='p')return nsend({k:'q',t:m.t});if(m.k==='q'){const r=performance.now()-m.t;NET.rtt=NET.rtt?NET.rtt*.8+r*.2:r;return}if(m.k==='full')return nlost('Stanza piena: stanno già giocando in due.');
 if(m.k==='in'){if(!Array.isArray(m.a))return;const R=NET.rem[m.e]=NET.rem[m.e]||{};m.a.forEach((v,j)=>{R[m.f+j]=v|0});if(m.h&&m.e===NET.ep){NET.hs[m.h[0]]=NET.hs[m.h[0]]||{};NET.hs[m.h[0]].r=m.h[1];ncheck(m.h[0])}return}
 if(!Number.isInteger(m.i))return;NET.rq[m.i]=m;while(NET.rq[NET.rn]){const q=NET.rq[NET.rn];delete NET.rq[NET.rn++];nctrl(q);if(!NET.on)return}}
function nctrl(m){const o=1-me();switch(m.k){
 case'hi':if(m.v!==NVER)nlost('Avete due versioni diverse: ricaricate tutti e due la pagina.');else nshare();break;
 case'pick':NET.cur[o]=clamp(m.c|0,0,NC-1);if(!!m.ok!==NET.ok[o]&&m.ok)AU.play('ok');NET.ok[o]=!!m.ok;if(!NET.host)NET.rounds=clamp(m.r|0,1,3);ngo();break;
 case'again':NET.want[o]=true;nagain();break;
 case'lobby':nlobby();break;
 case'start':if(!NET.host)nstart(m);break;
 case'bye':nlost('L’altro giocatore è uscito.')}}
function nshare(){const i=me();nctl({k:'pick',c:NET.cur[i],ok:NET.ok[i],r:NET.rounds})}
function nlobby(){NET.run=false;NET.st='lobby';NET.ok=[false,false];NET.want=[false,false];G.paused=false;G.res=null;G.scr='net';S.t0=G.t}
function ngo(){if(NET.host&&NET.on&&NET.st==='lobby'&&NET.ok[0]&&NET.ok[1])nhs()}
function nagain(){if(NET.host&&NET.want[0]&&NET.want[1])nhs()}
function nhs(){const m={k:'start',e:NET.ep+1,s:realRnd()*4294967296|0,g:realRnd()*4|0,r:NET.rounds,c:[...NET.cur],d:clamp(Math.ceil((NET.rtt/2+10)/16.7)+1,3,10)};nctl(m);nstart(m)}
function nstart(m){Object.assign(NET,{ep:m.e,D:m.d,f:0,mine:{},hs:{},stall:0,run:true,ok:[false,false],want:[false,false],st:'fight',rng:nrng(m.s),cur:m.c});for(const e in NET.rem)if(e<m.e)delete NET.rem[e];NET.rem[m.e]=NET.rem[m.e]||{};for(let i=0;i<m.d;i++)NET.mine[i]=NET.rem[m.e][i]=0;S.mode='net';G.t=0;G.shake=G.flash=0;S.t0=0;seeded(()=>startMatch([{ci:m.c[0],dev:0},{ci:m.c[1],dev:1}],{stage:m.g,rounds:m.r,net:true}))}
const nhash=()=>{let h=17;for(const f of G.F)for(const v of[f.x,f.y,f.hp,f.en,f.t,f.st.length])h=Math.imul(h,31)+Math.round(v*64)|0;return h};
function ncheck(k){const q=NET.hs[k];if(q&&q.r!==undefined&&q.l!==undefined){if(q.r!==q.l&&NET.run){NET.msg='La partita non era più uguale sui due PC: ricominciate.';NET.bad=(NET.bad||0)+1;nctl({k:'lobby'});nlobby()}delete NET.hs[k]}}
const mask=()=>{let v=0;if(live())dev.forEach(d=>ACTS.forEach((a,i)=>{if(d.now[a])v|=1<<i}));return v},unmask=v=>{const n={};ACTS.forEach((a,i)=>n[a]=!!(v>>i&1));return n};
const _tick=tick;tick=function(){if(!NET.run)return _tick();if(G.scr!=='fight'){return _tick()}
 pollDevs();const R=NET.rem[NET.ep],k=NET.f+NET.D;if(NET.mine[k]===undefined){NET.mine[k]=mask();const a=[];let s=Math.max(0,k-11);for(let j=s;j<=k;j++)a.push(NET.mine[j]);nsend({k:'in',e:NET.ep,f:s,a,h:NET.lh})}
 if(R[NET.f]===undefined){NET.stall++;return}NET.stall=0;
 const P0=[dev[0].now,dev[1].now],L=unmask(NET.mine[NET.f]),O=unmask(R[NET.f]);dev[me()].now=L;dev[1-me()].now=O;seeded(updFight);dev[0].now=P0[0];dev[1].now=P0[1];
 delete R[NET.f];delete NET.mine[NET.f-20];if(NET.f%60===59){NET.lh=[NET.f,nhash()];NET.hs[NET.f]=NET.hs[NET.f]||{};NET.hs[NET.f].l=NET.lh[1];ncheck(NET.f)}NET.f++};
/* risultato e menu durante la partita */
const _ri=resItems;resItems=function(){return S.mode==='net'?['Rivincita','Cambia lottatori','Esci']:_ri()};
const _rg=resGo;resGo=function(s){if(S.mode!=='net')return _rg(s);if(s==='Rivincita'){if(!NET.want[me()]){AU.play('ok');NET.want[me()]=true;nctl({k:'again'});nagain()}}else if(s==='Esci'){nbye();G.scr='title'}else{AU.play('ok');nctl({k:'lobby'});nlobby()}};
function nbye(){nctl({k:'bye'});const p=NET.p;NET.p=null;NET.c=null;setTimeout(()=>{try{p.destroy()}catch(e){}},400);nleave()}
const _ov=overlay;overlay=function(I,s,t){if(S.mode==='net'&&t==='PAUSA'){_ov(['Torna a combattere','Esci dalla stanza'],s,'MENU');txt('Attento: online la partita non si ferma!',W/2,476,24,'#ffe27a','center',6,'b')}else _ov(I,s,t)};
const _fs=fightScr;fightScr=function(n){_fs(n);if(S.mode!=='net')return;if(G.scr==='title'&&NET.on){nbye();return}
 if(G.scr!=='fight')return;txt('TU SEI P'+(me()+1)+'   '+Math.round(NET.rtt)+' ms',W-14,H-14,17,'#fff','right',4,'b');
 if(G.res&&(NET.want[0]||NET.want[1]))txt(NET.want[me()]?'Aspetto l’altro giocatore...':'L’altro vuole la rivincita!',(W+430)/2,622,24,'#ffe27a','center',7,'b');
 if(NET.stall>40){ctx.fillStyle='rgba(20,7,15,.85)';ctx.fillRect(W/2-230,330,460,60);txt('ASPETTO L’ALTRO GIOCATORE...',W/2,369,25,'#ffc933','center')}};
/* ---------- SCHERMATE ---------- */
const nlink=()=>/^http/.test(location.protocol)?location.href.split('#')[0]+'#stanza='+NET.code:'';
function nbox(x,y,w,h,s,on,fn,hv,z=26){ctx.fillStyle='#14070f';ctx.fillRect(x-4,y-4,w+8,h+8);ctx.fillStyle=on?'#ffc933':'#2f1622';ctx.fillRect(x,y,w,h);ctx.fillStyle=on?'#fff3b0':'#48232f';ctx.fillRect(x,y,w,4);txt(s,x+w/2,y+h/2+z*.36,z,on?'#1c0a12':'#fff','center');if(fn)btn(x,y,w,h,fn,hv)}
function ncodeBox(code,y,ed){for(let i=0;i<5;i++){const x=W/2-265+i*108,c=code[i];ctx.fillStyle='#14070f';ctx.fillRect(x-4,y-4,106,128);ctx.fillStyle=c?'#ffc933':ed&&i===code.length&&G.t%50<28?'#6a4654':'#2f1622';ctx.fillRect(x,y,98,120);if(c)txt(c,x+49,y+90,86,'#1c0a12','center')}}
function net(){const n=nav(),ready=G.t>(S.t0||0)+3;bgMenu('#12203a','#1a2c4c');({home:nhome,enter:nenter,wait:nwait,join:njoinS,lobby:nlob}[NET.st]||nhome)(n,ready)}
function nhome(n,r){header('GIOCA ONLINE','1 CONTRO 1');const I=[['CREA UNA STANZA','Ti do un codice da mandare al tuo amico',nhost],['ENTRA CON UN CODICE','Scrivi il codice che ti hanno mandato',()=>{NET.st='enter';NET.typ='';NET.msg='';S.t0=G.t}]];if(n.u||n.d||n.l||n.r){NET.sel=1-NET.sel;AU.play('sel')}
 I.forEach((q,i)=>{const y=190+i*150,on=NET.sel===i;nbox(W/2-300,y,600,84,q[0],on,()=>{AU.play('ok');q[2]()},()=>NET.sel=i,38);txt(q[1],W/2,y+116,21,'#f3dccb','center',5,'b')});if(NET.msg)txt(NET.msg,W/2,540,25,'#ff9a7a','center',7,'b');
 txt('I due PC si collegano direttamente fra loro: gioca con persone che conosci.',W/2,630,19,'#d9b9a8','center',4,'b');txt('Esc: menu',W/2,H-18,18,'#d9b9a8','center',4,'b');if(r&&n.back){G.scr='title';S.t0=G.t}else if(r&&n.ok){AU.play('ok');I[NET.sel][2]()}}
function nenter(){header('ENTRA IN UNA STANZA','');txt('SCRIVI IL CODICE DI 5 CARATTERI',W/2,190,32,'#ffc933','center',8);ncodeBox(NET.typ,250,true);nbox(W/2-150,440,300,64,'ENTRA',NET.typ.length===5,()=>{if(NET.typ.length===5){AU.play('ok');njoin(NET.typ)}});txt('Puoi anche incollarlo con Ctrl+V.     Esc: indietro',W/2,560,21,'#f3dccb','center',5,'b')}
function nwait(n,r){header('LA TUA STANZA','');if(!NET.ready){txt('CREO LA STANZA...',W/2,330,36,'#ffc933','center',8)}else{txt('MANDA QUESTO CODICE AL TUO AMICO',W/2,170,32,'#ffc933','center',8);ncodeBox(NET.code,215);const L=nlink(),cp=G.t<(NET.cpT||0);nbox(W/2-220,390,440,64,cp?'COPIATO!':L?'COPIA IL LINK DELLA STANZA':'COPIA IL CODICE',true,()=>{NET.cpT=G.t+90;try{navigator.clipboard.writeText(L||NET.code).catch(()=>{})}catch(e){}});txt(L?'Con il link entra subito, senza scrivere il codice.':'Lui apre il gioco, va su Online e scrive il codice.',W/2,494,21,'#f3dccb','center',5,'b');txt('Aspetto che entri'+'.'.repeat(1+Math.floor(G.t/25)%3),W/2,570,28,'#fff','center',6)}
 txt('Tieni aperta questa finestra.     Esc: chiudi la stanza',W/2,H-18,18,'#d9b9a8','center',4,'b');if(ui.back)nleave()}
function njoinS(){header('ENTRA IN UNA STANZA','');txt('MI COLLEGO ALLA STANZA '+NET.code+'.'.repeat(1+Math.floor(G.t/25)%3),W/2,340,36,'#ffc933','center',8);txt('Esc: annulla',W/2,H-18,18,'#d9b9a8','center',4,'b');if(ui.back)nleave()}
function nset(c,ok){const i=me();if(c!==NET.cur[i]){NET.ct=NET.ct||[0,0];NET.ct[i]=G.t}NET.cur[i]=c;NET.ok[i]=ok;AU.play(ok?'ok':'sel');nshare();ngo()}
function nlob(n,r){const i=me(),T0=66,CH_=452;ctx.fillStyle='#14070f';ctx.fillRect(0,0,W,H);
 for(let q=0;q<2;q++){const x=q*W/2,w=W/2,ci=NET.cur[q],c=CH[ci],ok=NET.ok[q],sk=26;if(!NET.sh)NET.sh=[[],[]];if(NET.sh[q][0]!==ci||NET.sh[q][1]!==ok)NET.sh[q]=[ci,ok,G.t];const t=Math.max(0,G.t-NET.sh[q][2]);ctx.save();ctx.beginPath();ctx.moveTo(q?x+sk/2:x,T0);ctx.lineTo(q?W:x+w+sk/2,T0);ctx.lineTo(q?W:x+w-sk/2,T0+CH_);ctx.lineTo(q?x-sk/2:x,T0+CH_);ctx.closePath();ctx.clip();rays(x+w/2,T0+250,shade(c.col,-.55),shade(c.col,-.43),14,.02);dots('#14070f',T0+230,T0+CH_,0);
  ctx.imageSmoothingEnabled=false;ctx.drawImage(pxPor(ci,ok?1:0),x+(q?300:-6),T0+CH_-390,330,330);const d=ok?winS(ci,t):demoS(ci,t);mspr(ci,d[0],d[1],x+(q?170:460),T0+CH_-84,q?-1:1,2);ctx.fillStyle='rgba(20,7,15,.9)';ctx.fillRect(x-20,T0+CH_-66,w+40,66);ctx.fillStyle=c.col;ctx.fillRect(x-20,T0+CH_-68,w+40,4);txt(c.name,x+w/2,T0+CH_-32,30,'#fff','center');txt(ok?'PRONTO!':c.tag,x+w/2,T0+CH_-9,19,ok?'#7df08a':'#ffd98a','center',0,'b');
  ctx.fillStyle=PC[q];ctx.fillRect(q?x+20:x,T0,q===i?230:210,34);txt('P'+(q+1)+(q===i?'  SEI TU':'  AVVERSARIO'),(q?x+34:x+14),T0+26,23,'#14070f');ctx.restore()}
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(W/2+10,T0);ctx.lineTo(W/2+16,T0);ctx.lineTo(W/2-10,T0+CH_);ctx.lineTo(W/2-16,T0+CH_);ctx.fill();header('STANZA '+NET.code,'PING '+Math.round(NET.rtt)+' ms');
 const y0=T0+CH_;ctx.fillStyle='#14070f';ctx.fillRect(0,y0,W,H-y0);ctx.fillStyle='#ffc933';ctx.fillRect(0,y0,W,5);
 CH.forEach((q,k)=>{const x=28+k*137,y=y0+18,a=NET.cur[0]===k,b=NET.cur[1]===k,on=a||b;ctx.save();ctx.beginPath();ctx.rect(x,y,126,92);ctx.clip();ctx.fillStyle=shade(q.col,on?-.1:-.6);ctx.fillRect(x,y,126,92);ctx.imageSmoothingEnabled=false;if(!on)ctx.filter='brightness(.72)';ctx.drawImage(pxPor(k,0),x+9,y-8,108,108);ctx.filter='none';ctx.restore();ctx.lineWidth=on?6:3;ctx.strokeStyle=a&&b?(G.t%30<15?PC[0]:PC[1]):a?PC[0]:b?PC[1]:'#4a2b37';ctx.strokeRect(x,y,126,92);btn(x,y,126,92,()=>nset(k,true))});
 const rs='ROUND DA VINCERE: '+NET.rounds;if(NET.host)nbox(28,y0+126,300,38,rs+'  (W/S)',false,()=>{NET.rounds=NET.rounds%3+1;nshare()},null,18);else txt(rs,28,y0+153,20,'#f3dccb');
 txt(NET.msg||(NET.ok[i]?'Aspetto che l’altro sia pronto...':'A/D: scegli     Spazio o click: pronto     Esc: esci'),W/2+(NET.host?170:0),y0+153,20,NET.msg?'#ff9a7a':NET.ok[i]&&G.t%50<34?'#ffc933':'#d9b9a8','center',0,'b');
 if(!r)return;if(ui.back){if(NET.ok[i])nset(NET.cur[i],false);else{nbye();G.scr='title';S.t0=G.t}return}if(!NET.ok[i]){NET.msg&&(n.l||n.r||n.ok)&&(NET.msg='');if(n.l||n.r)nset((NET.cur[i]+(n.r?1:NC-1))%NC,false);else if(n.ok)nset(NET.cur[i],true)}if(NET.host&&(n.u||n.d)&&!NET.ok[i]){NET.rounds=(NET.rounds-1+(n.u?1:2))%3+1;AU.play('sel');nshare()}}
/* scrittura del codice */
const ntype=s=>{NET.typ=(NET.typ+s.toUpperCase().replace(/^.*#STANZA=/,'').replace(/[^A-Z0-9]/g,'')).slice(0,5);AU.play('sel')};
addEventListener('keydown',e=>{if(G.scr!=='net'||NET.st!=='enter'||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();AU.init();if(e.key==='Escape'){nleave()}else if(e.key==='Backspace'){NET.typ=NET.typ.slice(0,-1);e.preventDefault()}else if(e.key==='Enter'){if(NET.typ.length===5){AU.play('ok');njoin(NET.typ)}}else if(/^[a-z0-9]$/i.test(e.key))ntype(e.key);else if(e.key===' ')e.preventDefault()},true);
addEventListener('paste',e=>{if(G.scr==='net'&&NET.st==='enter'){NET.typ='';ntype((e.clipboardData.getData('text')||'').trim())}});
addEventListener('beforeunload',()=>{if(NET.on)nctl({k:'bye'})});
MENU.splice(1,0,['ONLINE','Sfida un amico a distanza, 1 contro 1',()=>{G.scr='net';NET.st='home';NET.msg='';S.t0=G.t}]);
function nboot(){const m=/#stanza=([a-z0-9]{5})$/i.exec(location.hash);if(!m)return false;history.replaceState(null,'',location.pathname+location.search);G.scr='net';njoin(m[1].toUpperCase());return true}
