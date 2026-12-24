/* ---------- ONLINE, DA 2 A 4 ----------
 Tutti i PC giocano la stessa partita passo per passo e si scambiano solo i tasti (WebRTC, tramite PeerJS).
 Ogni tasto vale dopo NET.D passi, cosi arriva in tempo a entrambi. Il caso e uguale per tutti (seme comune). */
const NVER=2,NID='botte-in-stalla-',NABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// chi crea la stanza fa da centro: riceve i tasti di tutti e li gira agli altri
const NET={st:'home',on:false,host:false,code:'',msg:'',sel:0,me:0,L:[],pl:[],c0:0,k0:false,md:0,cpu:0,lv:2,rounds:2,D:4,ep:0,run:false,f:0,hu:[],rem:{},dr:{},hs:{},stall:0,want:[],mw:false};
const nrng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const realRnd=Math.random;function seeded(fn){Math.random=NET.rng;try{fn()}finally{Math.random=realRnd}}
// i suoni non devono consumare i numeri casuali della partita
for(const k of['play','song']){const o=AU[k];AU[k]=function(...a){const r=Math.random;Math.random=realRnd;try{return o.apply(this,a)}finally{Math.random=r}}}
const nraw=(l,m)=>{if(l.c.open)try{l.c.send(m)}catch(e){}},nsend=(l,m)=>nraw(l,{...m,i:l.seq++}),nall=(m,x)=>NET.L.forEach(l=>{if(l!==x&&l.on)nsend(l,m)}),nup=m=>{if(NET.L[0])nsend(NET.L[0],m)};
const nrtt=()=>NET.L.reduce((a,l)=>Math.max(a,l.rtt),0);
function nreset(){clearInterval(NET.hb);clearTimeout(NET.to);const p=NET.p;NET.p=null;NET.L=[];if(p)try{p.destroy()}catch(e){}Object.assign(NET,{on:false,run:false,ready:false,ep:0,rem:{},hs:{},dr:{},pl:[],want:[],mw:false,k0:false,me:0,got:false})}
function nleave(msg=''){nreset();NET.st='home';NET.msg=msg;S.mode='vs';G.paused=false;G.res=null;S.t0=G.t}
function nlost(msg){nleave(msg);G.scr='net';AU.play('blk')}
function nbye(){const p=NET.p;if(NET.host)nall({k:'bye'});else nup({k:'bye'});NET.p=null;setTimeout(()=>{try{p.destroy()}catch(e){}},400);nleave()}
function npeer(id){const o=window.BOTTE_PEER||{};return id?new Peer(id,o):new Peer(o)}
function nerr(e){const t=e&&e.type;if(t==='unavailable-id'&&!NET.ready){NET.p=null;return nhost()}if(NET.ready||NET.on)return;
 nlost(t==='peer-unavailable'?'Stanza non trovata: controlla il codice.':t==='browser-incompatible'?'Questo browser non supporta il gioco online.':['network','server-error','socket-error','socket-closed'].includes(t)?'Non riesco a collegarmi a internet o al servizio delle stanze.':'Collegamento non riuscito. Riprova.')}
function nbeat(){NET.hb=setInterval(()=>{const w=performance.now();for(const l of[...NET.L]){if(l.on)nraw(l,{k:'p',t:w});if(w-l.last>8000)ngone(l)}},400)}
function nlink0(c){return{c,seq:0,rq:{},rn:0,rtt:0,last:performance.now(),on:false,cur:0,ok:false,want:false,kl:-1}}
function nhost(){nreset();NET.host=true;NET.st='wait';NET.msg='';NET.c0=0;NET.md=0;NET.cpu=0;NET.code=Array.from({length:5},()=>pick([...NABC])).join('');const p=NET.p=npeer(NID+NET.code);
 p.on('open',()=>{if(NET.p!==p||NET.ready)return;NET.ready=NET.on=true;NET.st='lobby';S.t0=G.t;nbeat();nshare()});p.on('error',e=>{if(NET.p===p)nerr(e)});p.on('disconnected',()=>setTimeout(()=>{if(NET.p===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},1500));
 p.on('connection',c=>{const no=k=>{const f=()=>{c.send({k,i:0});setTimeout(()=>c.close(),500)};c.open?f():c.on('open',f)};if(NET.p!==p)return;if(NET.L.length>=3)return no('full');if(NET.run)return no('busy');nwire(c)})}
function njoin(code){nreset();NET.host=false;NET.code=code;NET.st='join';NET.msg='';const p=NET.p=npeer();p.on('open',()=>{if(NET.p===p&&!NET.L.length)nwire(p.connect(NID+code,{reliable:false,serialization:'json'}))});p.on('error',e=>{if(NET.p===p)nerr(e)});NET.to=setTimeout(()=>{if(NET.p===p&&!NET.on)nlost('Nessuna risposta. Riprova, o provate con un’altra connessione.')},20000)}
function nwire(c){const l=nlink0(c);NET.L.push(l);const mine=()=>NET.L.includes(l),op=()=>{if(!mine())return;l.on=true;l.last=performance.now();if(NET.host){nsend(l,{k:'hi',v:NVER});const us=[NET.c0,...NET.L.filter(q=>q!==l).map(q=>q.cur)];l.cur=CH.findIndex((_,i)=>!us.includes(i));AU.play('ok');ntidy();nshare()}else{clearTimeout(NET.to);NET.on=true;nbeat();nsend(l,{k:'hi',v:NVER})}};
 c.open?op():c.on('open',op);c.on('data',m=>{if(mine())nrecv(l,m)});c.on('close',()=>{if(mine())ngone(l)});c.on('error',()=>{if(mine())ngone(l)})}
// qualcuno se ne va: in lobby si libera il posto, in partita lo sostituisce la CPU
function ngone(l,msg){if(!NET.host)return nlost(msg||(NET.on?'Collegamento perso con chi ha creato la stanza.':'Collegamento non riuscito. Riprova.'));const s=NET.L.indexOf(l)+1;NET.L.splice(s-1,1);try{l.c.close()}catch(e){}if(NET.run&&l.slot!==undefined){NET.dr[l.slot]=l.kl+1;nall({k:'drop',e:NET.ep,s:l.slot,f:l.kl+1});nwants()}ntidy();nshare();if(!NET.run)AU.play('blk')}
function nrecv(l,m){if(!m||typeof m!=='object')return;l.last=performance.now();
 if(m.k==='p')return nraw(l,{k:'q',t:m.t});if(m.k==='q'){const r=performance.now()-m.t;l.rtt=l.rtt?l.rtt*.8+r*.2:r;return}
 if(m.k==='in'){if(!Array.isArray(m.a)||m.e<NET.ep)return;const s=NET.host?l.slot:m.s,R=nrem(m.e);if(s===undefined||s===NET.me||!R[s])return;m.a.forEach((v,j)=>{const k=m.f+j;if(k>=NET.f||m.e>NET.ep)R[s][k]=v|0});if(NET.host){while(R[s][l.kl+1]!==undefined||l.kl+1<NET.f)l.kl++;NET.L.forEach(q=>{if(q!==l&&q.on)nraw(q,{k:'in',e:m.e,s,f:m.f,a:m.a})});if(m.h){const k=s+':'+m.h[0];ncheck(m.h[0],m.h[1])}}return}
 if(!Number.isInteger(m.i))return;l.rq[m.i]=m;while(l.rq[l.rn]){const q=l.rq[l.rn];delete l.rq[l.rn++];nctrl(l,q);if(!NET.L.includes(l))return}}
const nrem=e=>NET.rem[e]=NET.rem[e]||[{},{},{},{}];
function nctrl(l,m){if(m.k==='hi'&&m.v!==NVER){if(NET.host)return;return nlost('Avete due versioni diverse: ricaricate la pagina con Ctrl+F5.')}
 if(NET.host)switch(m.k){
  case'pick':l.cur=clamp(m.c|0,0,NC-1);if(m.o&&!l.ok)AU.play('ok');l.ok=!!m.o;nshare();break;
  case'again':l.want=true;nwants();break;
  case'lobby':nlobby();break;
  case'bye':ngone(l);break}
 else switch(m.k){
  case'lob':if(!Array.isArray(m.pl))return;if(NET.st==='join'||!NET.got){NET.got=true;NET.c0=clamp(m.pl[m.y].c|0,0,NC-1);NET.st='lobby';S.t0=G.t;G.scr='net';AU.play('ok')}else if(m.pl.length>NET.pl.length)AU.play('ok');NET.me=m.y;NET.pl=m.pl.slice(0,4).map(q=>({c:clamp(q.c|0,0,NC-1),o:!!q.o}));Object.assign(NET,{md:m.md|0,cpu:m.cpu|0,lv:m.lv|0,rounds:m.r|0});break;
  case'start':nstart(m);break;
  case'drop':if(m.e===NET.ep)NET.dr[m.s]=m.f;break;
  case'w':NET.want=m.w||[];NET.nh=m.n;break;
  case'back':nback(m.t);break;
  case'full':nlost('Stanza piena: sono già in 4.');break;case'busy':nlost('Stanno già combattendo: riprova a fine partita.');break;
  case'bye':ngone(l,'Chi ha creato la stanza l’ha chiusa.');break}}
/* stanza */
const nhum=()=>NET.host?1+NET.L.filter(l=>l.on).length:NET.pl.length,ntot=()=>nhum()+NET.cpu;
const nmodes=()=>{const t=ntot();return[0].concat(t===4?[1]:[],NET.cpu>0&&t>=3?[2]:[])};
function ntidy(){NET.cpu=clamp(NET.cpu,0,4-nhum());if(!nmodes().includes(NET.md))NET.md=0}
function nshare(){if(NET.run)return;if(!NET.host){nup({k:'pick',c:NET.c0,o:NET.k0});if(NET.pl[NET.me])NET.pl[NET.me]={c:NET.c0,o:NET.k0};return}const A=NET.L.filter(l=>l.on);NET.pl=[{c:NET.c0,o:NET.k0},...A.map(l=>({c:l.cur,o:l.ok}))];A.forEach((l,i)=>nsend(l,{k:'lob',pl:NET.pl,y:i+1,md:NET.md,cpu:NET.cpu,lv:NET.lv,r:NET.rounds}))}
function nback(msg=''){NET.run=false;NET.st='lobby';NET.k0=false;NET.want=[];NET.mw=false;NET.msg=msg||'';G.paused=false;G.res=null;G.scr='net';S.t0=G.t}
function nlobby(msg){if(!NET.host)return nup({k:'lobby'});NET.L.forEach(l=>{l.ok=l.want=false;l.slot=undefined});nback(msg);nall({k:'back',t:msg||''});ntidy();nshare()}
function nwants(){if(!NET.host||!NET.run)return;const A=NET.L.filter(l=>l.on),n=1+A.length,w=(NET.mw?1:0)+A.filter(l=>l.want).length;NET.want=w;NET.nh=n;nall({k:'w',w,n});if(w>=n&&G.res){ntidy();if(ntot()<2)nlobby();else nhs()}}
const nready=()=>NET.pl.length&&NET.pl.every(q=>q.o)&&ntot()>=2;
function nhs(){const A=NET.L.filter(l=>l.on),us=[NET.c0,...A.map(l=>l.cur)],sl=us.map(c=>({c,h:1})),fr=CH.map((_,i)=>i).filter(i=>!us.includes(i)).sort(()=>realRnd()-.5);for(let i=0;i<NET.cpu;i++)sl.push({c:fr[i],h:0});
 const h=A.map(l=>l.rtt/2).sort((a,b)=>b-a),m={k:'start',e:NET.ep+1,s:realRnd()*4294967296|0,g:realRnd()*4|0,r:NET.rounds,sl,lv:NET.lv,md:NET.md,d:clamp(Math.ceil(((h[0]||0)+(h[1]||0)+10)/16.7)+1,3,12)};A.forEach((l,i)=>{l.slot=i+1;l.kl=m.d-1;l.ok=l.want=false;nsend(l,{...m,y:i+1})});nstart({...m,y:0})}
function nstart(m){for(const e in NET.rem)if(e<m.e)delete NET.rem[e];const R=nrem(m.e);Object.assign(NET,{ep:m.e,D:m.d,f:0,hs:{},dr:{},stall:0,run:true,k0:false,want:0,nh:m.sl.filter(q=>q.h).length,mw:false,lh:null,st:'fight',msg:'',rng:nrng(m.s),me:m.y,hu:m.sl.map((q,i)=>q.h?i:-1).filter(i=>i>=0)});for(const s of NET.hu)for(let i=0;i<m.d;i++)R[s][i]=0;
 S.mode='net';G.t=0;G.shake=G.flash=0;S.t0=0;seeded(()=>startMatch(m.sl.map((q,i)=>q.h?{ci:q.c,dev:i}:{ci:q.c,cpu:m.lv}),{stage:m.g,rounds:m.r,teams:m.md,net:true}))}
const nhash=()=>{let h=17;for(const f of G.F)for(const v of[f.x,f.y,f.hp,f.en,f.t,f.st.length])h=Math.imul(h,31)+Math.round(v*64)|0;return h};
// chi ospita confronta la partita degli altri con la sua
function ncheck(k,r){const q=NET.hs[k]=NET.hs[k]||{r:[]};if(r!==undefined)q.r.push(r);if(q.l!==undefined&&NET.run&&q.r.some(v=>v!==q.l)){NET.bad=(NET.bad||0)+1;nlobby('La partita non era più uguale su tutti i PC: ricominciate.')}}
const mask=()=>{let v=0;if(live())dev.forEach(d=>ACTS.forEach((a,i)=>{if(d.now[a])v|=1<<i}));return v},unmask=v=>{const n={};ACTS.forEach((a,i)=>n[a]=!!(v>>i&1));return n};
const _tick=tick;tick=function(){if(!NET.run||G.scr!=='fight')return _tick();
 pollDevs();const R=nrem(NET.ep),M_=R[NET.me],k=NET.f+NET.D;if(M_[k]===undefined){M_[k]=mask();const a=[],s=Math.max(0,k-11);for(let j=s;j<=k;j++)a.push(M_[j]);const m={k:'in',e:NET.ep,s:NET.me,f:s,a};if(!NET.host&&NET.lh)m.h=NET.lh;NET.L.forEach(l=>{if(l.on)nraw(l,m)})}
 const act=NET.hu.filter(s=>!(NET.dr[s]<=NET.f));if(act.some(s=>R[s][NET.f]===undefined)){NET.stall++;return}NET.stall=0;
 for(const s of NET.hu)if(NET.dr[s]<=NET.f&&G.F[s].dev!=null){const f=G.F[s];f.dev=null;f.cpu=2}
 const P0=dev.map(d=>d.now);for(const s of act)dev[s].now=unmask(R[s][NET.f]);seeded(updFight);dev.forEach((d,i)=>d.now=P0[i]);
 for(const s of NET.hu)delete R[s][NET.f-20];if(NET.f%60===59){const h=nhash();NET.lh=[NET.f,h];if(NET.host){NET.hs[NET.f]=NET.hs[NET.f]||{r:[]};NET.hs[NET.f].l=h;ncheck(NET.f);delete NET.hs[NET.f-600]}}NET.f++};
/* risultato e menu durante la partita */
const _ri=resItems;resItems=function(){return S.mode==='net'?['Rivincita','Cambia lottatori','Esci']:_ri()};
const _rg=resGo;resGo=function(s){if(S.mode!=='net')return _rg(s);if(s==='Rivincita'){if(!NET.mw){AU.play('ok');NET.mw=true;if(NET.host)nwants();else nup({k:'again'})}}else if(s==='Esci'){nbye();G.scr='title'}else{AU.play('ok');nlobby()}};
const _ov=overlay;overlay=function(I,s,t){if(S.mode==='net'&&t==='PAUSA'){_ov(['Torna a combattere','Esci dalla stanza'],s,'MENU');txt('Attento: online la partita non si ferma!',W/2,476,24,'#ffe27a','center',6,'b')}else _ov(I,s,t)};
const _fs=fightScr;fightScr=function(n){_fs(n);if(S.mode!=='net')return;if(G.scr==='title'&&NET.on){nbye();return}
 if(G.scr!=='fight')return;if(!G.res)txt('TU SEI P'+(NET.me+1)+'   '+Math.round(nrtt())+' ms',W-14,H-14,17,'#fff','right',4,'b');
 if(G.res&&(NET.want>0||NET.mw))txt('Rivincita: '+Math.max(NET.want||0,NET.mw?1:0)+' su '+NET.nh+(NET.mw?'  Aspetto gli altri...':'  Ci stai?'),(W+430)/2,622,24,'#ffe27a','center',7,'b');
 if(NET.stall>40){ctx.fillStyle='rgba(20,7,15,.85)';ctx.fillRect(W/2-230,330,460,60);txt('ASPETTO GLI ALTRI GIOCATORI...',W/2,369,25,'#ffc933','center')}};
/* ---------- SCHERMATE ---------- */
const nlink=()=>/^http/.test(location.protocol)?location.href.split('#')[0]+'#stanza='+NET.code:'';
function nbox(x,y,w,h,s,on,fn,hv,z=26){ctx.fillStyle='#14070f';ctx.fillRect(x-4,y-4,w+8,h+8);ctx.fillStyle=on?'#ffc933':'#2f1622';ctx.fillRect(x,y,w,h);ctx.fillStyle=on?'#fff3b0':'#48232f';ctx.fillRect(x,y,w,4);txt(s,x+w/2,y+h/2+z*.36,z,on?'#1c0a12':'#fff','center');if(fn)btn(x,y,w,h,fn,hv)}
function ncodeBox(code,y,ed){for(let i=0;i<5;i++){const x=W/2-265+i*108,c=code[i];ctx.fillStyle='#14070f';ctx.fillRect(x-4,y-4,106,128);ctx.fillStyle=c?'#ffc933':ed&&i===code.length&&G.t%50<28?'#6a4654':'#2f1622';ctx.fillRect(x,y,98,120);if(c)txt(c,x+49,y+90,86,'#1c0a12','center')}}
function net(){const n=nav(),ready=G.t>(S.t0||0)+3;bgMenu('#12203a','#1a2c4c');({home:nhome,enter:nenter,wait:nwait,join:njoinS,lobby:nlob}[NET.st]||nhome)(n,ready)}
function nhome(n,r){header('GIOCA ONLINE','DA 2 A 4 GIOCATORI');const I=[['CREA UNA STANZA','Ti do un codice da mandare ai tuoi amici',nhost],['ENTRA CON UN CODICE','Scrivi il codice che ti hanno mandato',()=>{NET.st='enter';NET.typ='';NET.msg='';S.t0=G.t}]];if(n.u||n.d||n.l||n.r){NET.sel=1-NET.sel;AU.play('sel')}
 I.forEach((q,i)=>{const y=190+i*150,on=NET.sel===i;nbox(W/2-300,y,600,84,q[0],on,()=>{AU.play('ok');q[2]()},()=>NET.sel=i,38);txt(q[1],W/2,y+116,21,'#f3dccb','center',5,'b')});if(NET.msg)txt(NET.msg,W/2,540,25,'#ff9a7a','center',7,'b');
 txt('I PC si collegano direttamente fra loro: gioca con persone che conosci.',W/2,630,19,'#d9b9a8','center',4,'b');txt('Esc: menu',W/2,H-18,18,'#d9b9a8','center',4,'b');if(r&&n.back){G.scr='title';S.t0=G.t}else if(r&&n.ok){AU.play('ok');I[NET.sel][2]()}}
function nenter(){header('ENTRA IN UNA STANZA','');txt('SCRIVI IL CODICE DI 5 CARATTERI',W/2,190,32,'#ffc933','center',8);ncodeBox(NET.typ,250,true);nbox(W/2-150,440,300,64,'ENTRA',NET.typ.length===5,()=>{if(NET.typ.length===5){AU.play('ok');njoin(NET.typ)}});txt('Puoi anche incollarlo con Ctrl+V.     Esc: indietro',W/2,560,21,'#f3dccb','center',5,'b')}
function nwait(){header('LA TUA STANZA','');txt('CREO LA STANZA...',W/2,340,36,'#ffc933','center',8);txt('Esc: annulla',W/2,H-18,18,'#d9b9a8','center',4,'b');if(ui.back)nleave()}
function njoinS(){header('ENTRA IN UNA STANZA','');txt('MI COLLEGO ALLA STANZA '+NET.code+'.'.repeat(1+Math.floor(G.t/25)%3),W/2,340,36,'#ffc933','center',8);txt('Esc: annulla',W/2,H-18,18,'#d9b9a8','center',4,'b');if(ui.back)nleave()}
function nset(c,ok){if(c===NET.c0&&ok===NET.k0)return;NET.c0=c;NET.k0=ok;AU.play(ok?'ok':'sel');nshare()}
const NLV=['','FACILE','NORMALE','DIFFICILE'];
// in 2 contro 2 chi ospita sceglie il compagno: P1 sta con P3
function nmate(q){if(!NET.host||NET.md!==1||q<1||q>=NET.pl.length||NET.pl.length<3||q===2)return;const A=NET.L.filter(l=>l.on),a=A[q-1],b=A[1],i=NET.L.indexOf(a),j=NET.L.indexOf(b);NET.L[i]=b;NET.L[j]=a;AU.play('ok');nshare()}
function nlob(n,r){const T0=66,CH_=424,P=NET.pl,me=NET.me,h=P.length,t=h+NET.cpu,A=NET.md===1;ctx.fillStyle='#14070f';ctx.fillRect(0,0,W,H);NET.sh=NET.sh||[[],[],[],[]];
 for(let q=0;q<4;q++){const w=W/4,x=q*w,sk=26,p=P[q],cp=!p&&q<t;ctx.save();ctx.beginPath();ctx.moveTo(q?x+sk/2:x,T0);ctx.lineTo(q<3?x+w+sk/2:W,T0);ctx.lineTo(q<3?x+w-sk/2:W,T0+CH_);ctx.lineTo(q?x-sk/2:x,T0+CH_);ctx.closePath();ctx.clip();
  const tm=t>1&&NET.md?teamOf(NET.md,q,cp):q;
  if(p){const c=CH[p.c],z=NET.sh[q];if(z[0]!==p.c||z[1]!==p.o)NET.sh[q]=[p.c,p.o,G.t];const tt=Math.max(0,G.t-NET.sh[q][2]);rays(x+w/2,T0+250,shade(c.col,-.55),shade(c.col,-.43),14,.02);dots('#14070f',T0+210,T0+CH_,0);
   if(p.o){ctx.imageSmoothingEnabled=false;ctx.drawImage(pxPor(p.c,1),x+w/2-140,T0+CH_-342,280,280)}else{const d=demoS(p.c,tt);mspr(p.c,d[0],d[1],x+w*.45,T0+CH_-82,1,2)}
   ctx.fillStyle='rgba(20,7,15,.9)';ctx.fillRect(x-20,T0+CH_-64,w+40,64);ctx.fillStyle=c.col;ctx.fillRect(x-20,T0+CH_-66,w+40,4);txt(c.name,x+w/2-2,T0+CH_-32,Math.min(27,27*11/c.name.length),'#fff','center');txt(p.o?'PRONTO!':c.tag,x+w/2-2,T0+CH_-10,18,p.o?'#7df08a':'#ffd98a','center',0,'b')}
  else{ctx.fillStyle=q%2?'#25121c':'#1e0e17';ctx.fillRect(x-20,T0,w+40,CH_);if(cp){big('CPU',x+w/2,T0+220,96,'#8d6474','#6a4654','#24101a');txt(NLV[NET.lv]+' · A SORPRESA',x+w/2,T0+262,19,'#d9b9a8','center',0,'b')}
   else if(q===t){txt('INVITA UN AMICO',x+w/2,T0+116,24,'#ffc933','center');for(let i=0;i<5;i++){const X=x+w/2-133+i*54;ctx.fillStyle='#ffc933';ctx.fillRect(X,T0+140,49,62);txt(NET.code[i]||'',X+25,T0+186,42,'#1c0a12','center')}const L=nlink(),k=G.t<(NET.cpT||0);nbox(x+w/2-125,T0+224,250,46,k?'COPIATO!':L?'COPIA IL LINK':'COPIA IL CODICE',true,()=>{NET.cpT=G.t+90;try{navigator.clipboard.writeText(L||NET.code).catch(()=>{})}catch(e){}},null,20);txt(L?'Con il link entra subito':'Lui va su Online e lo scrive',x+w/2,T0+302,17,'#d9b9a8','center',0,'b')}else txt('LIBERO',x+w/2,T0+220,30,'#5a3a46','center')}
  if(p||cp){const c=PC[tm];ctx.fillStyle=c;const lb='P'+(q+1)+(q===me?'  TU':'')+(NET.md?'  · SQUADRA '+(tm?'B':'A'):'');ctx.font=Math.round(23*1.32)+'px PixTitle';ctx.fillRect(x+(q?14:0),T0,ctx.measureText(lb).width+28,34);txt(lb,x+(q?28:14),T0+26,23,'#14070f')}
  ctx.restore();if(A&&NET.host&&h>2&&q&&p&&q!==2)btn(x+20,T0+40,w-40,CH_-50,()=>nmate(q))}
 for(let q=1;q<4;q++){const x=q*W/4;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x+10,T0);ctx.lineTo(x+16,T0);ctx.lineTo(x-10,T0+CH_);ctx.lineTo(x-16,T0+CH_);ctx.fill()}
 header('STANZA '+NET.code,h>1?'PING '+Math.round(nrtt())+' ms':'ONLINE');const y0=T0+CH_;ctx.fillStyle='#14070f';ctx.fillRect(0,y0,W,H-y0);ctx.fillStyle='#ffc933';ctx.fillRect(0,y0,W,5);
 CH.forEach((q,k)=>{const x=28+k*137,y=y0+17,wh=P.map((p,i)=>p.c===k?i:-1).filter(i=>i>=0),on=wh.length;ctx.save();ctx.beginPath();ctx.rect(x,y,126,84);ctx.clip();ctx.fillStyle=shade(q.col,on?-.1:-.6);ctx.fillRect(x,y,126,84);ctx.imageSmoothingEnabled=false;if(!on)ctx.filter='brightness(.72)';ctx.drawImage(pxPor(k,0),x+11,y-8,104,104);ctx.filter='none';ctx.restore();ctx.lineWidth=on?6:3;ctx.strokeStyle=on?PC[wh[Math.floor(G.t/14)%on]]:'#4a2b37';ctx.strokeRect(x,y,126,84);btn(x,y,126,84,()=>nset(k,true))});
 const O=[['MODALITÀ: '+MODN[NET.md],420,nmodes().length>1,()=>{const m=nmodes();NET.md=m[(m.indexOf(NET.md)+1)%m.length]}],['CPU: '+NET.cpu,150,h<4,()=>{NET.cpu=(NET.cpu+1)%(5-h)}],['LIVELLO: '+NLV[NET.lv],290,NET.cpu>0,()=>{NET.lv=NET.lv%3+1}],['ROUND DA VINCERE: '+NET.rounds,300,true,()=>{NET.rounds=NET.rounds%3+1}]];let X=28;
 O.forEach(([s,w,en,fn])=>{const y=y0+119,hv=NET.host&&en&&hov(X,y,w,38);ctx.fillStyle=hv?'#ffc933':NET.host&&en?'#47202e':'#24101a';ctx.fillRect(X,y,w,38);txt(s,X+w/2,y+26,18,hv?'#1c0a12':en?'#fff':'#7d5d69','center');if(NET.host&&en)btn(X,y,w,38,()=>{fn();ntidy();AU.play('sel');nshare()});X+=w+21});
 const go=nready(),my=y0+193;if(NET.host&&NET.k0&&go){nbox(W/2-190,y0+168,380,48,'INIZIA LA RISSA!',G.t%50<36,()=>nhs(),null,25)}else txt(NET.msg||(NET.k0?(t<2?'Aspetta un amico, o aggiungi una CPU.':NET.host?'Aspetto che siano tutti pronti...':go?'Tutti pronti: aspetto che parta chi ha creato la stanza.':'Aspetto gli altri...'):A&&NET.host&&h>2?'Clicca un amico in alto per averlo in squadra.     Spazio: pronto':'A/D: scegli     Spazio o click: pronto     Esc: esci'),W/2,my,21,NET.msg?'#ff9a7a':NET.k0?'#ffc933':'#d9b9a8','center',0,'b');
 if(!r)return;if(ui.back){if(NET.k0)nset(NET.c0,false);else{nbye();G.scr='title';S.t0=G.t}return}if(!NET.k0){if(n.l||n.r||n.ok)NET.msg='';if(n.l||n.r)nset((NET.c0+(n.r?1:NC-1))%NC,false);else if(n.ok)nset(NET.c0,true)}else if(n.ok&&NET.host&&go)nhs()}
/* scrittura del codice */
const ntype=s=>{NET.typ=(NET.typ+s.toUpperCase().replace(/^.*#STANZA=/,'').replace(/[^A-Z0-9]/g,'')).slice(0,5);AU.play('sel')};
addEventListener('keydown',e=>{if(G.scr!=='net'||NET.st!=='enter'||e.ctrlKey||e.metaKey||e.altKey)return;e.stopImmediatePropagation();AU.init();if(e.key==='Escape'){nleave()}else if(e.key==='Backspace'){NET.typ=NET.typ.slice(0,-1);e.preventDefault()}else if(e.key==='Enter'){if(NET.typ.length===5){AU.play('ok');njoin(NET.typ)}}else if(/^[a-z0-9]$/i.test(e.key))ntype(e.key);else if(e.key===' ')e.preventDefault()},true);
addEventListener('paste',e=>{if(G.scr==='net'&&NET.st==='enter'){NET.typ='';ntype((e.clipboardData.getData('text')||'').trim())}});
addEventListener('beforeunload',()=>{if(NET.on){if(NET.host)nall({k:'bye'});else nup({k:'bye'})}});
MENU.splice(1,0,['ONLINE','Da 2 a 4 amici, ognuno dal suo PC',()=>{G.scr='net';NET.st='home';NET.msg='';S.t0=G.t}]);
function nboot(){const m=/#stanza=([a-z0-9]{5})$/i.exec(location.hash);if(!m)return false;history.replaceState(null,'',location.pathname+location.search);G.scr='net';njoin(m[1].toUpperCase());return true}
