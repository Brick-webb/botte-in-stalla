/* ================= GRAFICA A PIXEL ================= */
const U=.52,SPR={};
let OI;async function loadSprites(){const im=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src='data:image/png;base64,'+s});OI=await im(OBJS.png);await Promise.all(CH.map(async c=>{const d=SPRITES[c.k];SPR[c.k]={img:await im(d.png),r:d.r,a:d.a,por:await Promise.all(d.por.map(im))}}))}
const tsi=(a,t)=>{let i=0;while(i+1<a.ts.length&&a.ts[i+1]<=t)i++;return i};
function frameId(c,an,t){const a=SPR[c.k].a[an];if(!a)return SPR[c.k].a.idle.f[0];const n=a.f.length;return a.f[a.l?((Math.floor(t/a.s)%n)+n)%n:a.ts?tsi(a,t):clamp(t|0,0,n-1)]}
function fFrame(f){const c=f.c,t=f.t,F=(a,q=t)=>frameId(c,a,q),A=SPR[c.k].a;switch(f.st){
 case'idle':if(f.busy>0)return F('kick',t%6<4?1:0);if(Math.abs(f.vx)>.8)return F('walk',(((f.wp/TAU)%1)+1)%1*10);return F('idle',G.t+f.slot*13);
 case'jump':return f.vy<0?F('jumpU'):F('jumpD',f.vy<4?0:9);case'airatk':return F('airatk');case'atk':return F('atk'+f.step);
 case'air':return F('air',f.vy<-7?0:f.vy<0?1:f.vy<7?2:3);case'hit':return F(f.hv?'hitA':'hitB');case'stun':return F('stun');
 case'win':case'lose':{const I=A[f.st+'In'],T=I.f.length*6;return t<T?F(f.st+'In'):F(f.st,t-T)}
 case'ult':if(c.k==='jok'&&f.t>10)return f.t>234?F('singEnd',0):F('sing',f.t-10);return F('ult');
 default:return F(f.st)}}
// disegna un fotogramma allineato alla griglia dei pixel (scala s = pixel schermo per pixel sprite)
function spr(c,id,x,y,flip,s){const S=SPR[c.k],r=S.r[id],m=ctx.getTransform();const X=Math.round(m.a*x+m.e),Y=Math.round(m.d*y+m.f),k=s||1;ctx.save();ctx.setTransform((flip<0?-1:1)*k,0,0,k,X,Y);ctx.imageSmoothingEnabled=false;ctx.drawImage(S.img,r[0],r[1],r[2],r[3],r[4],r[5],r[2],r[3]);ctx.restore()}
drawF=function(f){const c=f.c,sh=clamp(1+f.y/500,.35,1),wd=(f.ci===8?72:54);ctx.globalAlpha=.5;ell(ctx,f.x,3,wd*sh*(f.st==='down'||f.st==='air'?1.5:1),9*sh,'#120810');ctx.globalAlpha=1;
 const id=fFrame(f);
 if(f.st==='dodge')for(let i=3;i>0;i--){ctx.globalAlpha=.16*(4-i);spr(c,id,f.x-f.vx*i*3.4,f.y,f.f)}ctx.globalAlpha=1;
 if(f.en>=100&&!f.dead&&G.phase!=='over'&&!G.train)for(let i=0;i<5;i++){const a=G.t*.08+i*1.26,y=((G.t*2.6+i*46)%210);ctx.globalAlpha=.8*(1-y/210);ctx.fillStyle=i%2?'#fff':c.col;ctx.fillRect(f.x+Math.sin(a)*46-3,f.y-10-y,6,16)}ctx.globalAlpha=1;
 if(f.inv>0&&f.st!=='ult'&&f.st!=='win'&&G.t%6<3)ctx.globalAlpha=.55;
 ctx.filter=f.white>2?'brightness(3) saturate(.3)':f.slowT>0&&!f.dead?'sepia(.5) saturate(1.8)':f.st==='ult'&&f.t<10&&f.t%4<2?'brightness(1.8)':'none';
 spr(c,id,f.x+(f.st==='hit'&&G.hs?(G.hs%2?4:-4):0),f.y,f.f);ctx.filter='none';ctx.globalAlpha=1;
 if(f.st==='atk'){const b=c.cb[f.step],m=b.m;if(f.t>=m.st-1&&f.t<m.st+m.ac+2){const q=solve(m.Sx,c.L),e=m.k?q.ff:/cross|slapb|body/.test(m.k_)?q.bw:q.fw,k=1-(f.t-m.st+1)/(m.ac+3);ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.f,1);const ex=b.p?62:20,up=m.up?1:-1,w=(b.p?40:30)*k,X=e[0]+ex,Y=e[1]-6;for(const[a,col]of[[1,c.col],[.62,'#fff0c0'],[.28,'#fff']]){ctx.beginPath();ctx.moveTo(X-110,Y+up*92);ctx.quadraticCurveTo(X+4+w*a*.5,Y+up*(70+w*a*.5),X+4,Y);ctx.quadraticCurveTo(X-8-w*a,Y+up*(46-w*a*.3),X-110,Y+up*92);ctx.fillStyle=col;ctx.fill()}ctx.restore()}}
 if(f.st==='block'){ctx.globalAlpha=.25+.4*(f.bs>0?1:0);ctx.beginPath();ctx.ellipse(f.x+f.f*14,f.y-118,76+(f.ci===8?14:0),132,0,0,TAU);ctx.fillStyle=f.guard<35?'#ff8a6b':'#a9dcff';ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=3+f.guard*.04;ctx.stroke()}
 if(f.st==='stun')for(let i=0;i<3;i++){const a=G.t*.12+i*2.1;star5(ctx,f.x+Math.cos(a)*40,f.y-262+Math.sin(a)*10,11,'#ffd35c',INK,3)}
 if(f.st==='win')scene(f,c.win.fx);if(f.st==='lose')scene(f,c.lose.fx);
 if(!f.dead&&G.phase!=='over'&&!G.demo){const y=f.y-286+Math.sin(G.t*.1)*3,s=f.dev!=null?'P'+(f.slot+1):G.train?'':'CPU';if(s){txt(s,f.x,y,f.dev!=null?28:22,G.opt&&G.opt.teams?PC[f.team]:f.pcol,'center',8);ctx.beginPath();ctx.moveTo(f.x-9,y+7);ctx.lineTo(f.x+9,y+7);ctx.lineTo(f.x,y+18);ctx.fill()}}};
/* arene: riduzione a pixel con retino */
const _st={};const _gs=getStage;const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.5);
getStage=function(i){if(_st[i])return _st[i];const S=_gs(i),px=(src,k)=>{const c=document.createElement('canvas');c.width=Math.round(BW*U);c.height=Math.round(BH*U);const x=c.getContext('2d');x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let y=0,p=0;y<c.height;y++)for(let q=0;q<c.width;q++,p+=4){if(a[p+3]<128){a[p+3]=0;continue}a[p+3]=255;const b=BAY[(y&3)*4+(q&3)]*20;for(let z=0;z<3;z++){const v=a[p+z]*k[z]+k[z+3]+b;a[p+z]=Math.round(v/20)*20}}x.putImageData(d,0,0);return c};
 const far=[[.72,.66,.86,6,2,16],[.95,.9,1,0,0,6],[.82,.82,.95,4,2,14],[.86,.76,.88,6,2,14]][i],near=far.map((v,j)=>j<3?v*1.12:v);return _st[i]={far:px(S.far,far),near:px(S.near,near)}};
const _ds=drawStage;drawStage=function(i,cx){const S=getStage(i),q=v=>Math.round(v*U)/U,o=q((cx-900)*.3);ctx.imageSmoothingEnabled=false;ctx.drawImage(S.far,BX+o,BY,BW,BH);const t=G.t;ctx.save();ctx.translate(o,0);
 if(i===0)[[270,0,-1],[1530,1,1]].forEach(([x,k,d])=>{ctx.save();ctx.translate(x+d*30,-92+Math.round(Math.sin(t*.05+k*2))*2);ctx.scale(-d,1);ob(ctx,'horse'+k,3+(Math.sin(t*.03+k)>.6?1:0),0);ctx.restore()});
 if(i===1){ctx.save();ctx.beginPath();ctx.rect(570,-710,660,400);ctx.clip();ctx.fillStyle='#0c0718';ctx.fillRect(560,-720,680,420);for(let q=0;q<22;q++){const h=30+Math.abs(Math.sin(t*.07+q*.8)*Math.cos(t*.031+q))*250,n=Math.floor(h/16);for(let j=0;j<n;j++){ctx.fillStyle=j>12?'#ff5a6a':j>7?'#ffc93d':'#8f6bff';ctx.fillRect(582+q*30,-318-j*16,24,12)}}ctx.restore();circ(ctx,1190,-680,9,t%60<30?'#ff3d3d':'#5a1a1a')}
 if(i===2&&t%14<4)for(let q=0;q<4;q++)circ(ctx,((t*97+q*631)%2100)-150,-540+((t*53+q*277)%380),6,'#fff');
 ctx.restore();ctx.drawImage(S.near,BX,BY,BW,BH)};
portrait=function(i,w,h,ex='n',z=1.9){const k=i+'_'+w+'_'+h+ex+z;if(POR[k])return POR[k];const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.imageSmoothingEnabled=false;const s=Math.max(1,Math.max(w,h)*2/146*(z>3?1:z<1?1.35:1.12)),I=SPR[CH[i].k].por[ex==='n'||ex==='k'||ex==='h'?0:1],W0=146*s;if(ex==='k')x.filter='grayscale(.8)';x.drawImage(I,w-W0/2,h*2-W0*(z<1?.92:1)+(z<1?W0*.12:0),W0,W0);return POR[k]=c};
/* passata del mondo a bassa risoluzione */
const LC=document.createElement('canvas');LC.width=Math.ceil(W/.72*U)+2;LC.height=Math.ceil(H/.72*U)+2;const lctx=LC.getContext('2d');const MC=document.createElement('canvas');MC.width=LC.width*3;MC.height=LC.height*3;const xctx=MC.getContext('2d');
function world(){const q=G.cam,z=q.z,s=G.shake,lw=Math.round(W/z*U),lh=Math.round(H/z*U);ctx=lctx;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,LC.width,LC.height);ctx.setTransform(U,0,0,U,Math.round(lw/2-q.x*U+(s?rnd(-s,s)*U:0)),Math.round((GS/z-q.y)*U+(s?rnd(-s,s)*.6*U:0)));
 drawStage(G.stage,q.x);if(G.dim>0){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(10,4,20,'+G.dim+')';ctx.fillRect(0,0,LC.width,LC.height);ctx.restore()}
 const back=G.pr.filter(p=>['horse','car'].includes(p.k)&&(p.hc||0)%2===0),fr=G.pr.filter(p=>!back.includes(p));back.forEach(drawPr);
 [...G.F].sort((a,b)=>(a.dead?0:a.st==='atk'||a.st==='win'?2:1)-(b.dead?0:b.st==='atk'||b.st==='win'?2:1)).forEach(drawF);fr.forEach(drawPr);drawFx();ctx=mctx;
 xctx.imageSmoothingEnabled=false;xctx.drawImage(LC,0,0,lw,lh,0,0,lw*3,lh*3);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(MC,0,0,lw*3,lh*3,0,0,W,H)}
const _cut=cutin;
drawFight=function(){G.dim=lerp(G.dim||0,G.pr.some(p=>p.isUlt)?.42:0,.12);world();if(!G.paused)G.shake=G.shake>.6?G.shake*.88:0;
 if(G.flash>0){ctx.globalAlpha=G.flash/12;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;if(!G.paused)G.flash--}
 if(!G.demo&&!(G.mwin&&G.pt>110&&G.phase==='over'))hud();if(G.cut)cutin();
 if(G.phase==='intro'&&!G.demo){const t=G.pt;if(t<58){const k=clamp(t/10,0,1);ctx.globalAlpha=k*clamp((58-t)/8,0,1);txt(G.train?'ALLENAMENTO':'ROUND '+G.round,W/2,380,110*(1.6-.6*k)*(G.train?.7:1),'#fff','center',22)}else{const k=clamp((t-58)/7,0,1);txt('BOTTE!',W/2,390,lerp(300,160,k),'#ff4b3e','center',30)}ctx.globalAlpha=1}
 if(G.phase==='over'&&G.pt>80&&(!G.mwin||G.pt<110)&&!G.demo){const w=G.F.filter(f=>f.team===G.wt);txt(G.wt==null?'PAREGGIO':w.map(f=>f.c.short||f.c.name).join(' + ')+' A PUNTO',W/2,350,w.length>1?50:64,'#ffd35c','center',16)}
 if(G.mwin&&G.phase==='over'&&G.pt>110&&!G.demo){const w=G.F.filter(f=>f.team===G.wt),k=clamp((G.pt-110)/14,0,1);ctx.save();ctx.translate((1-k)*-W,0);ctx.fillStyle=w[0].c.col;ctx.beginPath();ctx.moveTo(0,64);ctx.lineTo(W,30);ctx.lineTo(W,134);ctx.lineTo(0,168);ctx.fill();ctx.translate(W/2,122);ctx.rotate(-.0266);txt((w.length>1?'VINCONO ':'VINCE ')+w.map(f=>f.c.short||f.c.name).join(' + '),0,10,w.length>1?48:66,'#fff','center',14);ctx.restore()}};

// oggetti: mode 0 = appoggiato a terra, 1 = centrato (con rotazione)
function ob(c,n,i,mode,rot,dy){const L=OBJS.o[n],r=L[((i|0)%L.length+L.length)%L.length],m=c.getTransform(),fl=m.a*m.d-m.b*m.c<0?-1:1;let a=Math.atan2(m.b,m.a);if(fl<0)a=Math.atan2(-m.b,-m.a);if(rot!==undefined)a=rot;const y=(dy||0)*U;c.save();c.setTransform(1,0,0,1,Math.round(m.e),Math.round(m.f));c.imageSmoothingEnabled=false;if(mode)c.rotate(Math.round(a/.26)*.26);c.scale(fl,1);if(mode)c.drawImage(OI,r[0],r[1],r[2],r[3],Math.round(-r[2]/2),Math.round(-r[3]/2+y),r[2],r[3]);else c.drawImage(OI,r[0],r[1],r[2],r[3],r[4],Math.round(r[5]+y),r[2],r[3]);c.restore()}
horse=function(c,t,col){if(col==='#ff6a3a')return;const k=col==='#d8d0c4'?1:col==='#3b2a2a'?2:0;ob(c,'horse'+k,t*.62,0)};
dog=function(c,t,o){o==='sit'?ob(c,'dogsit',0,0):ob(c,'dog',t*.55,0)};parrot=function(c,t){ob(c,'parrot',[0,1,2,3,2,1][Math.floor(t*.3)%6],1,0)};
ball=function(c,r,t,fire){if(fire){for(let i=4;i>=0;i--)circ(c,-r*(.4+i*.55),Math.sin(t+i)*r*.25,r*(1.1-i*.17),['#fff2a8','#ffc933','#ff8a2b','#ff5a2b','#c92b1e'][i])}ob(c,'ball',t*.8,1,0)};
burger=function(c,s){s>2?ob(c,'bigburger',0,0,0,118):ob(c,'burger',0,1)};
bomb=function(c,r,t){ob(c,'bomb',0,0,0,70);const x=50+rnd(-3,3);star5(c,x,-158,rnd(16,26),'#ffb52b');star5(c,x,-158,rnd(8,13),'#fff')};
shark=function(c){ob(c,'shark',0,0,0,195)};car=function(c,t){ob(c,'car',t*.9,0)};PROP.fish=function(c){c.save();c.translate(28,0);ob(c,'fish',0,1);c.restore()};shoeH=function(c,t){ob(c,'shoe',0,1,t)};

/* concerto di Jok3r */
const _dp=drawPr;drawPr=function(p){if(p.k!=='concert')return _dp(p);const c=ctx,t=p.t,B=28.125,k=1-(t%B)/B,up=clamp(t/14,0,1)*clamp((p.life-t)/10,0,1),C=['#ffd51f','#ff5aa8','#5ad1ff','#6be36b'];c.save();
 for(let i=0;i<4;i++){const a=Math.sin(t*.045+i*1.7)*.55,x0=p.x+(i-1.5)*230;c.globalAlpha=(.13+.13*k)*up;c.fillStyle=C[(i+Math.floor(t/B))%4];c.beginPath();c.moveTo(x0-12,-900);c.lineTo(x0+12,-900);c.lineTo(x0+Math.tan(a)*900+105,4);c.lineTo(x0+Math.tan(a)*900-105,4);c.fill()}
 c.globalAlpha=1;for(const s of[-1,1])for(const j of[0,1]){c.save();c.translate(p.x+s*(j?205:135),(1-up)*320-(k>.7?5:0));ob(c,'speaker',k>.72?1:0,0);c.restore()}
 for(let i=0;i<12;i++){const q=((t*1.5+i*31)%230)/230,s=i%2?1:-1,x=p.x+s*(70+q*330+Math.sin(t*.1+i)*16),y=-120-q*250-(i%3)*34;c.globalAlpha=(1-q)*up;const col=C[i%4];c.save();c.translate(x,y);c.rotate(Math.sin(t*.12+i)*.3);c.lineWidth=5;c.strokeStyle=INK;for(const w of[1,0]){c.fillStyle=w?INK:col;const e=w?4:0;c.beginPath();c.ellipse(0,0,13+e,10+e,-.4,0,TAU);c.fill();c.fillRect(8-e/2,-44-e/2,5+e,44+e);c.fillRect(8-e/2,-44-e/2,20+e,9+e)}c.restore()}c.restore()};
/* il giocatore può trascinare sul gioco un proprio file audio: resta solo sul suo computer */
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',async e=>{e.preventDefault();const f=e.dataTransfer&&e.dataTransfer.files[0];if(f)loadSong(f)});
async function loadSong(f,from){AU.init();if(!AU.c)return false;try{const buf=await AU.c.decodeAudioData(await f.arrayBuffer());if(from===undefined)from=parseFloat(String(prompt('Da che secondo parte il ritornello?','0')||'0').replace(',','.'))||0;AU.jk={buf,from:clamp(from,0,Math.max(0,buf.duration-1)),name:f.name};return true}catch(e){alert('Non riesco a leggere questo file audio.');return false}}
