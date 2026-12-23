from parts import *
SKIN=['#ffdcae','#f0ad7a','#c4704e','#7c3a38']
def body(p,s):return 'skin'
def lips(p,s):
    if not hasattr(s,'mo'):s.mo=np.mean([s.v[SK['joints'][SK['bones'][b][q]]].mean(0) for b,q in(('oris01','head'),('oris05','head'))],0) if False else None
    if s.mo is None:
        e=(s.eyeL+s.eyeR)/2;m=(np.arange(N0)<13380)&(abs(s.v[:,0])<.05)&(s.v[:,2]>e[2]);q=s.v[m];q=q[(q[:,1]<e[1]-.55)&(q[:,1]>e[1]-1.25)]
        # bocca: rientranza fra le labbra sul profilo
        o=q[np.argsort(-q[:,1])];b=np.linspace(e[1]-1.2,e[1]-.6,25);pr=np.array([o[abs(o[:,1]-y)<.06][:,2].max() if (abs(o[:,1]-y)<.06).any() else np.nan for y in b]);d=[(pr[k-3]+pr[k+3])/2-pr[k] if 3<=k<22 else -9 for k in range(25)];s.mo=np.array([0,b[int(np.nanargmax(d))],0])
    if s.c['g']=='female' and not hasattr(s,'mk'):s.mk=1;s.mo=np.array([0,(s.eyeL[1]+s.eyeR[1])/2-.74,0])
    e=(s.eyeL+s.eyeR)/2;w=.21 if s.c['g']=='female' else .27
    return 'lip' if abs(p[0])<w and abs(p[1]-s.mo[1])<.1*(1-(abs(p[0])/w)**2*.6)+.015 and p[2]>e[2]+.05 else 'skin'

T_=lumtex
def hairmesh(s,n,k=(1.06,1.06,1.06),d=(0,0,0),cut=None,fn=None,m='hair'):
    p=proxy('hair',n);pos,bw=fit(p,s.v);h=head(s)['c'];pos=h+(pos-h)*np.array(k)+np.array(d)
    if fn:pos=fn(pos,s)
    T=[t for t in p['T'] if not(cut and cut(pos[[q[0] for q in t]].mean(0),s))];bw=np.zeros_like(bw);bw[:,BI['head']]=1;s.add(pos,bw,T,p['uv'],[m]*len(T),s.c['mat'],None)
def ring(s,c,rx,rz,r,m,bone,y2=0,flat=1.,n=22):
    P,T=tube([[c[0]+rx*np.sin(a),c[1]+y2*np.cos(a),c[2]+rz*np.cos(a)] for a in np.linspace(0,2*np.pi,n)],r,8,flat,(0,1,0));s.solid(P,T,m,bone)
def legring(s,sd,q,rad,h,m,th=.12):
    k,a=s.J['lowerleg01.'+sd][0],s.J['foot.'+sd][0];ax=unit(a-k);c=lerp(k,a,q);u=unit(np.cross(ax,[0,0,1.]));w=np.cross(ax,u);P=[];T=[];n=16
    for t,r in((0,rad),(.06,rad+th),(h-.06,rad+th),(h,rad)):
        for i in range(n):g=2*np.pi*i/n;P.append(c+ax*t+(u*np.cos(g)+w*np.sin(g))*r)
    for j in range(3):
        for i in range(n):a0,b0,c0,d0=j*n+i,j*n+(i+1)%n,(j+1)*n+i,(j+1)*n+(i+1)%n;T+=[(a0,b0,d0),(a0,d0,c0)]
    s.solid(np.array(P),T,m,'lowerleg02.'+sd)
def p_blur(x,y):
    ax=np.abs(x);g=np.where(ax<.72+.06*np.sin(y*3),1,0)
    red=(np.abs(y-3.75-.42*np.sin(x*8.5))<.17)&(ax<.6)|(np.abs(y-2.75-.06*np.sin(x*8))<.1)&(ax<.55)|(np.abs(y-2.4)<.07)&(ax<.36)
    r=np.where(g==1,np.where(red,2,1),0);r=np.where((ax>.74)&(ax<.86),3,r)
    pk=(ax>.95)&(ax<1.6)&(y>4.35)&(y<5.35);pe=pk&((ax<1.03)|(ax>1.52)|(y<4.43)|(np.abs(y-5.05)<.05)|(y>5.27));r=np.where(pe,3,r);return np.where((g==0)&(y<1.5),3,r)
def blur_extra(s):
    h=head(s);e=h['e'];n=s.J['neck01'][0]
    ring(s,n+[0,.02,.12],.84,.92,.29,'felpa','spine01',-.18,.8)
    for z in(-.2,.2):P,T=tube([n+[z,-.25,1.05],n+[z*1.2,-.95,1.25],n+[z*1.1,-1.5,1.28]],.05,5);s.solid(P,T,'laccio','spine02')
    for sd in'LR':legring(s,sd,.7,.66,.5,'risvolto');legring(s,sd,.86,.5,.75,'boot',.1);legring(s,sd,.83,.53,.16,'calza',.1)
    def f(p,s):  # volume mosso in alto e dietro
        u=np.clip((p[:,1]-e[1]-.3)/1.1,0,1);p=p.copy();p[:,1]+=u*(.16+.1*np.sin(p[:,0]*6+p[:,2]*4));p[:,2]-=u*.05;return p
    hairmesh(s,'short02',(1.12,1.1,1.1),fn=f)
    # ciuffo che ricade di lato e qualche ciocca ribelle
    for x,l,dx,r in((-.42,.62,.3,.26),(-.1,.72,.36,.28),(.25,.62,.34,.26),(.52,.7,.2,.22)):lock(s,[x,e[1]+1.12,e[2]+.02],[x+dx,e[1]+1.0-l,e[2]+.42-abs(x+dx)*.35],r,'hair',(0,.16,.16),.6)
    for a,b in(((-.3,1.2,-.6),(-.66,1.12,-1.5)),((.2,1.2,-.6),(.5,1.15,-1.55)),((-.7,.7,-1.2),(-.98,.5,-1.6)),((0,.5,-1.75),(.1,.2,-2.1)),((.7,.7,-1.2),(.98,.45,-1.6))):lock(s,e+a,e+b,.26,'hair',(0,.08,0),.6)
def _old(s):
    h=head(s);e=h['e'];skull(s,'hair',lambda p,s:p[1]>e[1]+.55+(p[2]-e[2])*.25 or (p[2]<e[2]-1.0 and p[1]>e[1]-.55),.13)
    # poche ciocche larghe, tirate indietro, su un volume pieno
    P,T=ellipsoid(h['c']+[0,.72,-.05],[.8,.78,.95]);s.solid(P,T,'hair')
    for x,y,z,dx,dy,dz,r in((0,1.15,.35,.1,.72,-.45,.46),(-.42,.9,.15,-.42,.75,-.2,.42),(.42,.9,.15,.45,.72,-.2,.42),(-.2,1.0,-.35,-.2,.85,-.65,.44),(.25,1.0,-.4,.25,.8,-.7,.44),(-.66,.5,-.3,-.62,.3,-.35,.36),(.66,.5,-.3,.62,.3,-.35,.36),(0,.75,-.85,0,.5,-.85,.46),(-.45,.45,-.85,-.35,.12,-.75,.4),(.45,.45,-.85,.35,.12,-.75,.4),(0,.1,-.95,0,-.2,-.62,.42)):
        b=h['c']+[x,y+.02,z+.1];lock(s,b,b+[dx,dy,dz],r,'hair',(0,.12,.06),.62)
    for x,l,dx in((-.55,.5,-.12),(-.2,.72,.1),(.18,.52,.2),(.5,.62,.16)):lock(s,[x,e[1]+1.02,e[2]+.02],[x+dx,e[1]+1.0-l,e[2]+.5-abs(x)*.4],.3,'hair',(0,.2,.22),.55)
def beads(s,c,r,n,mats,bone,sz=.1,tilt=.35,ry=None):
    for k in range(n):
        a=2*np.pi*k/n;P,T=ellipsoid([c[0]+np.cos(a)*r,c[1]+np.sin(a)*tilt*-r,c[2]+np.sin(a)*(ry or r)],[sz]*3,5,6);s.solid(P,T,mats[k%len(mats)],bone)
def marza_extra(s):
    beard(s,'beard',.42);s.round=True;e=(s.eyeL+s.eyeR)/2
    for sg in(-1,1):P,T=tube([[sg*.62,e[1]+.05,e[2]+.12],[sg*.86,e[1]+.05,e[2]-.75]],.045,6);s.solid(P,T,'frame')
    P,T=tube([s.eyeR+[.3,.05,.3],s.eyeL+[-.3,.05,.3]],.04,6);s.solid(P,T,'frame')
    n=s.J['neck01'][0];beads(s,n+[0,-.12,.42],.86,18,['bead1','bead2','bead3','bead4'],'spine01',.13,.42,.95)
    for sd in'RL':
        w=s.J['wrist.'+sd][0];ax=unit(w-s.J['lowerarm01.'+sd][0]);n1=unit(np.cross(ax,[0,0,1.]));n2=np.cross(ax,n1)
        for q,ms in(((-.3,['bead4','beard']),(-.12,['bead2','bead4'])) if sd=='R' else ((-.25,['watch']),)):
            for k in range(10):
                a=k/10*2*np.pi;P,T=ellipsoid(w+ax*q+(n1*np.cos(a)+n2*np.sin(a))*.34,[.1]*3,5,6);s.solid(P,T,ms[k%len(ms)],'lowerarm02.'+sd)
def tee(part):
    def m(k,b,p):
        if b.index(k)==0:return 'pants' if part=='body' else None
        sl=abs(p[0])>1.62 or p[1]>6.35 and abs(p[0])>.95
        return ('sleeve' if sl else None) if part=='sleeve' else (None if sl else 'jersey')
    return m
def p_jersey(x,y):   # maglia gialla a pennellate, fianchi neri
    w=np.sin(y*5.2+noise(x,y*.4,.9)*4.5+x*.5);r=np.where(w>.5,1,0);return np.where(abs(x)>1.5,2,r)
def p_sleeve(x,z):   # tre righe gialle lungo la spalla
    c=z+.25;return np.where((np.abs(np.abs(c)-.38)<.1)|(np.abs(c)<.1),1,0)
def p_tat(t,a):      # manica tatuata: grigi, petrolio, rosso, arancio
    n=noise(t,a,1.9);m=noise(t,a,3.4,1);r=np.zeros(len(t),int);r=np.where(n>.42,1,r);r=np.where((m>.66),2,r);r=np.where((noise(t,a,1.3,2)>.7),3,r);r=np.where((noise(t,a,1.5,3)>.74),4,r);r=np.where(m<.24,0,r);return r
def marza_skin(p,s):
    if p[0]<-2.0 and p[1]>1.5:
        w=s.J['wrist.R'][0]
        if p[0]>w[0]+.05:return 'tat'
    return 'skin'
def kuro_extra(s):
    h=head(s);e=h['e'];skull(s,'hair',lambda p,s:p[1]>e[1]+.5+(p[2]-e[2])*.3 or (p[2]<e[2]-.62 and p[1]>e[1]-1.1),.14);cap(s)
    for x in(-1,1):
        for k,(o,l,r) in enumerate(((.12,2.9,.21),(.36,2.5,.24),(.62,3.4,.27))):
            pts=[[x*(.7+.03*k),e[1]+.36,e[2]-.42-o]]+[[x*(.8+.08*k+.1*q+.09*np.sin(q*8+k)),e[1]+.36-l*q,e[2]-.42-o+.5*q+.08*np.cos(q*6+k)] for q in np.linspace(.15,1,8)];P,T=tube(pts,[r*(.8+.3*np.sin(q*3.1))*(1-q**5)+.02 for q in np.linspace(0,1,9)],8,.7,(0,0,1));s.solid(P,T,'hair')
    for i,x in enumerate(np.linspace(-.85,.85,7)):
        l=3.9+.5*(i%2);pts=[[x*(.85+.6*q)+.12*np.sin(q*8+i),e[1]+.2-l*q,e[2]-1.3+abs(x)*.3-.9*np.sin(q*1.5)+.1*np.cos(q*7+i)] for q in np.linspace(0,1,9)];P,T=tube(pts,[.4*(1-q**4)+.02 for q in np.linspace(0,1,9)],8,.75,(0,0,1));s.solid(P,T,'hair')
    w=s.J['wrist.L'][0];ax=unit(w-s.J['lowerarm01.L'][0]);u=unit(np.cross(ax,[0,0,1.]));v2=np.cross(ax,u)
    for k in range(12):a=k/12*6.28;P,T=ellipsoid(w-ax*.35+(u*np.cos(a)+v2*np.sin(a))*.36,[.12]*3,5,6);s.solid(P,T,'watch','lowerarm02.L')
def z05(k,big,p):return {0:'jacket',1:'jeans',2:'shirt',3:'shirt'}.get(big.index(k),'shirt')
def star(x,y,r):
    a=np.arctan2(x,y);d=np.hypot(x,y);k=np.abs(((a/(2*np.pi)*5)%1)-.5)*2;return d<r*(.42+.58*k**1.3)
def tee2(part,cut=1.62):
    def m(k,b,p):
        if b.index(k)==0:return 'pants' if part=='body' else None
        sl=abs(p[0])>cut and p[1]>3.4 or p[1]>6.35 and abs(p[0])>.95
        return ('sleeve' if sl else None) if part=='sleeve' else (None if sl else 'jersey')
    return m
TEE=lambda puff=.08,sh='shoes05':[dict(n='male_casualsuit04',m=tee2('body'),uvf=lambda p:p[:,:2],puff=puff),dict(n='male_casualsuit04',m=tee2('sleeve'),uvf=lambda p:p[:,[0,2]],puff=puff),dict(n=sh,m=lambda k,b,p:'shoe' if p[1]>-8.08 else 'sole',puff=.06)]
def tatskin(left=True,right=True):
    def f(p,s):
        if abs(p[0])>2 and p[1]>1.2 and abs(p[0])<abs(s.J['wrist.R'][0][0])-.05 and (left if p[0]>0 else right):return 'tat'
        return lips(p,s) if 'lip' in s.c['mat'] else 'skin'
    return f
BLK=['#6a6680','#33303f','#1c1926','#0d0a13'];INKP=dict(ink=['#6c6a80','#47455c','#2e2c42','#1a1828'],teal=['#7fb8c0','#4a8a98','#2d5b70','#1c3448'],red=['#d86a5a','#a83a3a','#742430','#441622'],orange=['#ffb45a','#f08a2a','#a8541c','#5e2c14'],dark=['#5a586e','#393750','#242238','#141222'])
W_=dict(white=['#ffffff']*4)
def bandp(lo,hi,sub=1):return lambda x,z:np.where((np.abs(x)>lo)&(np.abs(x)<hi),sub,0)
def lines_tat(t,a):
    return np.where(np.abs(np.sin(t*4.2+np.sin(a*2)*.9))<.32,1,np.where(noise(t,a,2.2)>.74,1,0))
def full_tat(t,a):
    n=noise(t,a,2.1);m=noise(t,a,3.4,1);r=np.where(n>.4,1,0);r=np.where(m>.7,2,r);r=np.where(noise(t,a,1.4,2)>.72,3,r);return r
def spider_tat(t,a):
    u=t%9;return np.where((np.hypot((u-4.1)*1.6,a-.4)<.62)|(np.hypot((u-5.1)*1.3,a+.2)<.5)|(np.abs(u-3.3)<.09),1,0)
# --- extra
def pesh_extra(s):
    e=head(s)['e'];hairmesh(s,'short04',(1.02,1,1.02),cut=lambda p,s:p[2]>e[2]-.62);beard(s,'beard',.12);cap(s,'cap','bill',back=True)
    P,T=[],[]
    for e_,sg in((s.eyeL,1),(s.eyeR,-1)):P,T=ellipsoid(e_+[sg*.03,0,.2],[.36,.21,.16]);s.solid(P,T,'lens')
    for sg in(-1,1):P,T=tube([[sg*.6,e[1]+.07,e[2]+.12],[sg*.86,e[1]+.05,e[2]-.75]],.07,6);s.solid(P,T,'lens')
    P,T=tube([s.eyeR+[.2,.05,.3],s.eyeL+[-.2,.05,.3]],.07,6);s.solid(P,T,'lens')
    P,T=ellipsoid([-.86,e[1]-.62,e[2]-.75],[.1]*3,5,6);s.solid(P,T,'gold')
def p_pesh(x,y):
    ax=np.abs(x);d=y-4.75;w=.5*np.clip(1-ax/1.5,0,1)+.04
    lame=(np.abs(d-.5*np.sin(ax*3.4)*np.clip(ax-.25,0,1))<w*.42)&(ax<1.45)&(ax>.2);sp=(np.abs(ax-.75-.22*d)<.07)&(np.abs(d)<.85)|(np.abs(ax-1.15+.25*d)<.06)&(np.abs(d)<.6)|(ax<.1)&(np.abs(d)<.62)
    r=np.where(lame|sp,1,0);c=np.hypot(x-1.12,y-5.95);return np.where((c<.27),2,np.where(c<.36,1,r))
def manu_extra(s):
    e=head(s)['e'];rg=np.random.RandomState(8)
    def f(p,s):u=np.clip((p[:,1]-e[1]-.4)/1.0,0,1);p=p.copy();p[:,1]+=u*(.1+.07*np.sin(p[:,0]*8+p[:,2]*6));return p
    hairmesh(s,'short02',(1.16,1.06,1.14),fn=f)
    for k in range(13):   # ciocche mosse tutto intorno
        a=k/13*6.28;b=e+[np.sin(a)*.66,.78+.2*rg.rand(),-.7+np.cos(a)*.78];d=np.array([np.sin(a)*.42,-.6+.25*rg.rand(),np.cos(a)*.3]);lock(s,b,b+d,.32,'hair',(np.sin(a)*.2,.22,np.cos(a)*.15),.62)
    for x,l,dx,r in((-.62,.95,-.06,.26),(-.34,.8,.16,.28),(-.02,.92,.12,.28),(.3,.76,.14,.28),(.6,.95,.08,.24)):lock(s,[x,e[1]+1.2,e[2]-.02],[x+dx,e[1]+1.02-l,e[2]+.4-abs(x)*.38],r,'hair',(-.08,.14,.22),.58)
    for x in(-.84,.84):lock(s,[x*.95,e[1]+.6,e[2]-.55],[x*1.06,e[1]-.45,e[2]-.5],.26,'hair',(x*.12,0,.06),.6)
    P,T=ellipsoid([-.9,e[1]-.66,e[2]-.72],[.09]*3,5,6);s.solid(P,T,'gold')
def moon_extra(s):
    w=s.J['wrist.L'][0];ax=unit(w-s.J['lowerarm01.L'][0]);u=unit(np.cross(ax,[0,0,1.]));v2=np.cross(ax,u)
    for k in range(10):a=k/10*6.28;P,T=ellipsoid(w-ax*.2+(u*np.cos(a)+v2*np.sin(a))*.34,[.1]*3,5,6);s.solid(P,T,'cap','lowerarm02.L')
    hairmesh(s,'short04',(1.03,1,1.03),cut=lambda p,s:p[2]>s.eyeL[2]-.62);beard(s,'beard',.1);cap(s,'cap','bill');e=head(s)['e'];P,T=ellipsoid([-.12,e[1]+.98,e[2]+.14],[.2,.17,.08],6,8);s.solid(P,T,'gold')
def zano_extra(s):
    e=head(s)['e'];hairmesh(s,'bob02',(1.08,1.06,1.06),(0,.04,0),cut=lambda p,s:p[2]>e[2]-.72 and p[1]<e[1]+.6)
    for x,tx,l,r in((-.05,-.62,.95,.3),(-.3,-.8,1.35,.3),(.1,.62,.8,.3),(.35,.84,1.3,.28)):lock(s,[x,e[1]+1.15,e[2]-.02],[tx,e[1]+1.0-l,e[2]+.18-abs(tx)*.45],r,'hair',(tx*.25,.2,.2),.5)
    cans(s);P,T=tube([[-.23,e[1]-.75,e[2]+.29],[0,e[1]-.68,e[2]+.41],[.23,e[1]-.75,e[2]+.29]],.055,6);s.solid(P,T,'beard')
def cicc_extra(s):
    e=head(s)['e']
    def f(p,s):u=np.clip((p[:,1]-e[1]-.55)/.8,0,1)*np.clip((p[:,2]-e[2]+1.5)/1.4,0,1);p=p.copy();p[:,1]+=u*.45;p[:,2]+=u*.12;return p
    skull(s,'fade',lambda p,s:(p[1]>e[1]+.62 or (p[2]<e[2]-.95 and p[1]>e[1]-.75)),.03)
    hairmesh(s,'short01',(1.0,1.02,1.03),fn=f,cut=lambda p,s:p[1]<e[1]+.95 or p[2]<e[2]-1.75);n=s.J['neck01'][0];ring(s,n+[0,.12,.2],.62,.7,.055,'fade','spine01',-.3)
    for x in(-.4,-.05,.3):lock(s,[x,e[1]+1.1,e[2]-.1],[x-.05,e[1]+1.5,e[2]-.8],.3,'hair',(0,.2,.25),.7)
    beard(s,'beard',.2,chinonly=True);P,T=tube([[-.33,e[1]-.86,e[2]+.24],[-.15,e[1]-.7,e[2]+.4],[.15,e[1]-.7,e[2]+.4],[.33,e[1]-.86,e[2]+.24]],.075,6);s.solid(P,T,'beard')
def jok_extra(s):
    e=head(s)['e'];hairmesh(s,'short01',(1.02,1.0,1.02));beard(s,'beard',.4);
def p_felpa(x,y):
    a=((x*1.5+y*1.1+50)%1.6)<.8;b=((x*1.5-y*1.1+50)%1.6)<.8;r=np.where((y>1.2)&(y<3.5)&(np.abs(x)<1.7),np.where(a&b,1,np.where(a^b,2,0)),0);return np.where(np.abs(x+.02)<.075,1,np.where(r>0,r+1,0))
def props(s):
    """oggetti in mano, visibili solo nei fotogrammi che li usano"""
    w=s.J['wrist.R'][0];ax=unit(w-s.J['lowerarm01.R'][0]);u=unit(np.cross(ax,[0,0,1.]));q=np.cross(ax,u);h=w+ax*.55;k=1/s.c.get('fist',1.62)
    at=lambda a,b=0,c=0:h+(ax*a+u*b+q*c)*k
    def tb(pts,r,m,flat=1.):P,T=tube([at(*z) for z in pts],[z*k for z in r] if hasattr(r,'__len__') else r*k,8,flat,q);s.solid(P,T,m,'wrist.R')
    def box(a0,a1,b0,b1,c0,c1,m):
        P=[at(a,b,c) for a in(a0,a1) for b in(b0,b1) for c in(c0,c1)];T=[(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)];s.solid(P,T,m,'wrist.R')
    n=s.c.get('prop');k0=k
    if n in('fish','bacch'):k=k*1.35
    if n=='fish':
        tb([(0,0),(.5,0),(1.4,0),(2.6,0),(3.5,0),(4,0)],[.16,.3,.62,.66,.42,.08],'pesce',.55);P=[at(.25,0),at(-.6,.75),at(-.6,-.75)];s.solid(P,[(0,1,2)],'pesce2','wrist.R');P=[at(1.6,.5),at(2.6,1.15),at(2.9,.5)];s.solid(P,[(0,1,2)],'pesce2','wrist.R')
        for c in(-.33,.33):P,T=ellipsoid(at(3.35,.12,c),[.13*k*1.6]*3,5,6);s.solid(P,T,'white','wrist.R')
    if n=='tasti':
        box(-.2,4.6,-.85,.85,-.14,.14,'plast')
        for i in range(7):
            for j in range(3):
                for c in(-.17,.17):box(.05+i*.65,.55+i*.65,-.72+j*.5,-.32+j*.5,c-.04,c+.04,'key%d'%((i+j)%4))
    if n=='spada':tb([(-.5,0),(.3,0)],.13,'elsa');tb([(.3,-.6),(.3,.6)],.15,'elsa');tb([(.4,0),(1.8,-.12),(3.4,.1),(4.8,.7)],[.3,.32,.36,.04],'lama',.25)
    if n=='bacch':
        tb([(-.9,0),(2.7,0)],.13,'legno');P,T=ellipsoid(at(3.2,0),[.5*k]*3,7,9);s.solid(P,T,'gemma','wrist.R')
        for a in range(5):t=a/5*6.28;tb([(3.2+.4*np.cos(t),.4*np.sin(t)),(3.2+1.05*np.cos(t),1.05*np.sin(t))],[.2,.02],'gold')
    if n=='mic':tb([(-.7,0),(.9,0)],.2,'plast');P,T=ellipsoid(at(1.25,0),[.42*k]*3,8,10);s.solid(P,T,'lama','wrist.R')
    if n=='padella':tb([(-.3,0),(1.9,0)],.15,'legno');P=[at(3.1+1.25*np.cos(t),1.25*np.sin(t),c) for c in(-.18,.18) for t in np.linspace(0,6.283,18)[:-1]];n_=17;T=[(i,(i+1)%n_,n_+i) for i in range(n_)]+[((i+1)%n_,n_+(i+1)%n_,n_+i) for i in range(n_)]+[(0,i,i+1) for i in range(1,n_-1)]+[(n_,n_+i+1,n_+i) for i in range(1,n_-1)];s.solid(P,T,'ferro','wrist.R')
PM=dict(pesce=['#c8f4ff','#5fc0e0','#2f7fa8','#184a68'],pesce2=['#7ac8e8','#3a8fb8','#205f80','#103448'],plast=['#6c6880','#3a3648','#221f2e','#110f18'],key0=['#ff6a5a']*4,key1=['#ffd23a']*4,key2=['#5affa1']*4,key3=['#5ab6ff']*4,elsa=['#ffe88a','#e0a83a','#94661c','#523510'],lama=['#ffffff','#dce6f0','#94a4bc','#525e78'],legno=['#c98a58','#8a5230','#58301e','#301810'],gemma=['#ffd0ff','#d070f0','#8a3ab8','#4a1c70'],ferro=['#9a9aac','#55556a','#33333f','#1a1a22'],white=['#ffffff']*4)
C={
'blur':dict(g='male',fist=1.42,fore=1.16,uarm=1.1,chest=1.04,muscle={'max':.55,'average':.45},weight={'average':1},t={'head/head-rectangular':.3},skinm=lips,extra=blur_extra,
  wear=[dict(n='male_casualsuit02',m=lambda k,b,p:('manica' if abs(p[0])>1.75 else 'giubbo') if b.index(k)==0 else None,uvf=lambda p:p[:,:2],puff=.15),dict(n='male_casualsuit05',m=lambda k,b,p:'jeans' if b.index(k)==1 and p[1]>-6.55 else None,tx=T_('outfit_male_casualsuit05_dye.jpg',.5),puff=.13),dict(n='shoes01',m=lambda k,b,p:'boot',puff=.06)],
  pat=dict(giubbo=(p_blur,['felpa','rosso','cuci'])),
  mat=dict(giubbo=['#8b8f9c','#5d616e','#3c3f4c','#22232e'],manica=['#8b8f9c','#5d616e','#3c3f4c','#22232e'],cuci=['#a9adba','#7b7f8c','#2b2d38','#191a22'],felpa=['#4c4658','#262230','#17141e','#0c0a10'],rosso=['#ff6a52','#e62a2a','#a01824','#5c0e18'],laccio=['#e8e4f0','#b8b2c8','#7c7690','#4a4660'],risvolto=['#ffffff','#d4e4f6','#9cb4d6','#647ca6'],calza=['#ff9a5a','#e8612a','#a83c1c','#6a2412'],skin=SKIN,lip=['#d8805f']*4,jacket=['#b9c6e0','#7585ad','#465280','#262a4e'],shirt=['#5a4a5e','#33283c','#1d1526','#100a18'],jeans=['#a9d4ff','#5a96e0','#2f5cae','#1b2f6c'],boot=['#ffce7a','#dc8a34','#94501f','#4f2418'],hair=['#8e5e42','#543427','#35201b','#1e1112'],white=['#ffffff','#ffffff','#d8d4ea','#a9a2c4'],iris=['#3a1c10']*4,brow=['#3a1c14']*4)),
'marza':dict(g='male',pglass=1,splay=20,muscle={'average':.9,'max':.1},weight={'min':.7,'average':.3},t={'head/head-oval':.4},fore=1.06,uarm=1.0,foot=1.34,skinm=marza_skin,extra=marza_extra,fist=1.36,chest=.99,
  wear=[dict(n='male_casualsuit04',m=tee('body'),uvf=lambda p:p[:,:2],puff=.1),dict(n='male_casualsuit04',m=tee('sleeve'),uvf=lambda p:p[:,[0,2]],puff=.1),dict(n='shoes05',m=lambda k,b,p:'shoe' if p[1]>-8.08 else 'sole',puff=.06)],
  pat=dict(jersey=(p_jersey,['jersey2','black']),sleeve=(p_sleeve,['riga']),tat=(p_tat,['ink','teal','red','orange'])),
  mat=dict(skin=['#ffe0b8','#f2b583','#c8775a','#80403c'],lip=['#d07a68']*4,jersey=['#fff7a0','#ffe23c','#d99a1c','#8a5414'],riga=['#fff07a','#ffd21f','#c48a14','#70420f'],jersey2=['#ffe04a','#fbbf14','#b87a10','#70420f'],black=['#5d5a72','#2f2c40','#1b1828','#0e0b16'],sleeve=['#5d5a72','#2f2c40','#1b1828','#0e0b16'],
   tat=['#e0b594','#bd8a70','#8a5a52','#553238'],ink=['#7f8294','#4e5166','#33354a','#1e1d2e'],teal=['#7fb8c0','#4a8a98','#2d5b70','#1c3448'],red=['#e06a5a','#b03a3a','#7a2430','#481622'],orange=['#ffb46a','#e07a34','#a04c24','#5e2a1c'],
   pants=['#e9f4ff','#b4d2ee','#7a9cca','#46608e'],shoe=['#ffffff','#e6e6f0','#a8a8c4','#5e5e82'],sole=['#5d5a72','#2f2c40','#1b1828','#0e0b16'],beard=['#8a5238','#52301f','#321b15','#1b0e0c'],frame=['#140c18']*4,watch=['#ffffff','#c8ccd8','#80869c','#484c62'],
   bead1=['#ff5a4a']*4,bead2=['#ffffff','#ffffff','#d8d8e8','#a0a0b8'],bead3=['#3aa0ff']*4,bead4=['#ffd23a']*4,white=['#ffffff']*4,iris=['#33466a']*4,brow=['#3a2018']*4)),
'kuro':dict(g='female',muscle={'average':.8,'max':.2},weight={'average':.85,'max':.15},t={'hip/hip-scale-horiz-incr':.45,'buttocks/buttocks-volume-incr':.3,'breast/female-young-averagemuscle-averageweight-maxcup-averagefirmness':.45,'hip/hip-waist-up':.3},skinm=lips,extra=kuro_extra,fist=1.38,foot=1.3,fore=1.15,uarm=1.08,head=1.22,chest=1.02,
  wear=[dict(n='male_casualsuit02',m=lambda k,b,p:('trim' if abs(p[0])>4.35 else 'top') if b.index(k)==0 else None,puff=.02,uvf=lambda p:p[:,:2]),dict(n='female_casualsuit01',m=lambda k,b,p:None if b.index(k)==0 else 'legs',tx=T_('outfit_female_casualsuit01_dye.jpg',.25),puff=.03),dict(n='shoes05',m=lambda k,b,p:'shoe' if p[1]>-8.08 else 'sole',puff=.06)],
  pat=dict(top=(p_felpa,['zip','geo1','geo2'])),
  mat=dict(watch=['#e4ffd8','#a8dc9c','#6a9c68','#3c5e40'],zip=['#5c6088','#3f4268','#2a2c4c','#17182e'],geo1=['#8f95b8','#666c94','#444a70','#262a48'],geo2=['#e4e8f6','#b6bcd6','#7e85aa','#474c70'],skin=['#ffe6c8','#f8bd95','#d08468','#874848'],lip=['#e07078','#d4525e','#b83a4c','#8a2838'],trim=['#aeb6d4','#7c84ae','#4c5284','#2a2d58'],top=['#ffffff','#c9cfe6','#8a90bc','#4c4f80'],legs=['#ffc2d0','#f07f9e','#b8486f','#6c2448'],shoe=['#ffffff','#fde6ee','#d8a0b8','#8a4c70'],sole=['#ff9ab8','#f2587f','#a83058','#5e1838'],hair=['#96604a','#5c3a2e','#3a231f','#201214'],cap=['#ffd0dc','#f58ba6','#bb5277','#702c50'],bill=['#f7a8bd','#d9688a','#96395f','#581f40'],white=['#ffffff','#ffffff','#e4dcf0','#b9a9c8'],iris=['#6a2c14']*4,brow=['#4a2218']*4)),
'pesh':dict(g='male',muscle={'max':.55,'average':.45},weight={'average':1},t={},fist=1.42,fore=1.16,uarm=1.1,chest=1.04,skinm=tatskin(),extra=pesh_extra,wear=TEE(),noeye=True,
  pat=dict(jersey=(p_pesh,['black','stemma']),sleeve=(bandp(9,10),['black']),tat=(lines_tat,['ink'])),
  mat=dict(skin=['#ffe6c4','#f9bd90','#d98a66','#96503f'],lip=['#c87460']*4,jersey=['#b79bff','#7a52ee','#4c2cae','#2a1768'],black=BLK,sleeve=['#b79bff','#7a52ee','#4c2cae','#2a1768'],tat=['#ffe6c4','#f9bd90','#d98a66','#96503f'],pants=['#5e5a78','#393650','#232036','#13111f'],shoe=['#ffffff','#e0dcf4','#a49cc8','#5c5488'],sole=['#a98cff','#7a52ee','#4c2cae','#2a1768'],hair=['#6e4a34','#45291e','#2c1814','#180c0c'],beard=['#8e5a3c','#5c3724','#3a2018','#1f100e'],stemma=['#e8e4ff','#c8c0f0','#8a80c0','#4c4480'],cap=['#8c8e86','#585a54','#393a38','#202022'],bill=['#787a72','#4a4b47','#2f3030','#1a1a1c'],lens=['#7c6ab0','#1e1830','#120e1e','#0a0712'],gold=['#fff0a0','#ffce3a','#b8841c','#6a4810'],iris=['#33201a']*4,brow=['#3a2018']*4,**W_,**INKP)),
'manu':dict(g='male',muscle={'average':.95,'max':.05},weight={'min':.75,'average':.25},t={'head/head-oval':.4},fist=1.34,fore=1.05,uarm=1.0,chest=.98,foot=1.34,skinm=tatskin(False,True),extra=manu_extra,wear=TEE(.06),
  pat=dict(jersey=(lambda x,y:np.where(y>6.3,2,np.where(np.abs((np.abs(x)*1.55+.2)%1-.5)<.085,1,np.where((np.hypot(np.abs(x-.62)*1.1,y-5.35)<.3),3,np.where((np.abs(y-4.15)<.14)&(np.abs(x)<1.0)&(np.sin(x*17)>-.55),4,0)))),['pin','blu','stemma','scritta']),sleeve=(p_sleeve,['riga']),tat=(spider_tat,['dark'])),
  mat=dict(skin=['#ffe6c6','#f6bd92','#cc7e62','#844340'],lip=['#d0705e']*4,jersey=['#ffffff','#f0eef6','#b9b4d0','#6e688e'],stemma=['#ffd88a','#e8a040','#a8602c','#5c3018'],scritta=['#5a5e78','#33364a','#222436','#141522'],pin=['#e0708a','#c23a57','#8a2440','#521428'],blu=['#6a8cff','#2f50c8','#1e3488','#121e50'],sleeve=['#d9486a','#a3233f','#6c1430','#3e0a1e'],riga=['#ffe8a8','#f1c874','#b08840','#68501f'],tat=['#ffe6c6','#f6bd92','#cc7e62','#844340'],pants=['#6a6e84','#42465c','#2a2d40','#171928'],shoe=['#ffffff','#f0eef6','#b0a8c4','#6a6288'],sole=['#e0708a','#c23a57','#8a2440','#521428'],hair=['#5e5478','#2e263c','#1a1424','#0c0812'],gold=['#fff0a0','#ffce3a','#b8841c','#6a4810'],iris=['#2e4a34']*4,brow=['#1a1220']*4,**W_,**INKP)),
'moon':dict(g='male',muscle={'max':.55,'average':.45},weight={'average':1},t={'head/head-square':.3},fist=1.42,fore=1.16,uarm=1.1,chest=1.04,skinm=lips,extra=moon_extra,wear=TEE(.08,'shoes06'),
  pat=dict(jersey=(lambda x,y:np.where((np.abs(x)+np.abs(y-4.7)<.42)&(np.abs(x)*np.abs(y-4.7)<.022),1,np.where((np.abs(np.abs(x)-.3)<.07)&(np.abs(np.abs(y-4.7)-.3)<.07),2,0)),['wstar','gold']),sleeve=(bandp(2.62,3.5),['gold'])),
  mat=dict(skin=['#ffd8ac','#eca878','#bc6c4e','#743636'],lip=['#c06a56']*4,jersey=BLK,wstar=['#ffffff','#f4f4fa','#b8b8d0','#70708e'],sleeve=BLK,gold=['#fff0a0','#ffce3a','#b8841c','#6a4810'],pants=['#93a07c','#65714f','#424b36','#252b20'],shoe=['#6c6880','#403c52','#262334','#14121e'],sole=['#fff0a0','#ffce3a','#b8841c','#6a4810'],hair=['#5a4034','#38241c','#241512','#130a0a'],beard=['#7a5240','#4a2e22','#2e1b16','#180d0c'],cap=['#6a84cc','#30468a','#1e2c5c','#101836'],bill=['#5a72b8','#283c78','#182450','#0e1530'],iris=['#3a5ca0']*4,brow=['#2e1b16']*4,**W_)),
'zano':dict(g='male',muscle={'average':1},weight={'min':.75,'average':.25},t={'head/head-oval':.5},fist=1.34,fore=1.05,uarm=1.0,chest=.98,foot=1.36,skinm=lips,extra=zano_extra,
  wear=[dict(n='male_elegantsuit01',m=lambda k,b,p:'pants' if b.index(k)==1 else ('skin' if p[2]>.5 and p[1]>5.35 and abs(p[0])<(p[1]-5.3)*.34 else 'shirt' if p[2]>.55 and abs(p[0])<max(0,(p[1]-3.1)*.2) else ('shirt' if p[1]>6.75 else 'jacket')),tx=T_('outfit_male_elegantsuit01_dye.jpg',.4),puff=.04),dict(n='shoes05',m=lambda k,b,p:'shoe' if p[1]>-8.08 else 'sole',puff=.06)],
  mat=dict(skin=['#ffe8cc','#f8c49e','#d0866a','#884848'],lip=['#d0786a']*4,jacket=['#86acff','#3f6ef4','#2646b4','#14266c'],shirt=['#ffffff','#eceaf8','#aeaad0','#66628e'],pants=['#7a9ef4','#3760d8','#213c9c','#12215e'],shoe=['#ffffff','#f0eef6','#b0a8c4','#6a6288'],sole=['#ff8a7a','#f04040','#a02430','#5c121e'],hair=['#fff8ec','#d8cfd0','#9c8f94','#5e5058'],beard=['#7a5a4c']*4,phone=['#7a7490','#3a3448','#221e2e','#110e18'],phone2=['#ff9a8a','#f04040','#a02430','#5c121e'],iris=['#4a6a8a']*4,brow=['#6a5a60']*4,**W_)),
'cicc':dict(g='male',bulk=(1.22,1.16,1.18),splay=24,muscle={'average':.75,'max':.25},weight={'max':1.05},t={'stomach/stomach-pregnant-incr':.42,'torso/torso-scale-horiz-incr':.25,'torso/torso-scale-depth-incr':.3,'hip/hip-scale-horiz-incr':.4,'hip/hip-scale-depth-incr':.3,'armslegs/l-upperarm-fat-incr':0.3,'armslegs/l-lowerarm-fat-incr':0.3,'armslegs/l-upperleg-fat-incr':0.3,'armslegs/l-lowerleg-fat-incr':0.3,'armslegs/r-upperarm-fat-incr':0.3,'armslegs/r-lowerarm-fat-incr':0.3,'armslegs/r-upperleg-fat-incr':0.3,'armslegs/r-lowerleg-fat-incr':0.3,'head/head-fat-incr':.35,'neck/neck-double-incr':.2},fist=1.44,fore=1.12,uarm=1.08,chest=1.03,skinm=tatskin(True,True),extra=cicc_extra,wear=TEE(.1),
  pat=dict(jersey=(lambda x,y:np.where(np.abs(np.abs(x)-.24)<.09,1,np.where((np.abs(x)<.09)&(np.abs((y*1.3)%1-.5)<.18),2,np.where((y>6.45)|(y<1.45),1,0))),['gold','wstar']),sleeve=(lambda x,z:np.where((np.abs(x)>2.62)|(np.abs(np.abs(x)-1.72)<.07),1,np.where((np.abs(np.abs(x)-2.25)<.25)&(noise(x,z,3.1)>.52),2,0)),['gold','orange']),tat=(lambda t,a:np.where((noise(t,a,1.5)>.6)&(t%9>2.6)&(t%9<4.7),np.where(noise(t,a,3)>.5,1,2),0),['pur','orange'])),
  mat=dict(skin=SKIN,lip=['#c87460']*4,jersey=BLK,sleeve=BLK,gold=['#fff48a','#ffd51f','#bf8d14','#6e4e0c'],wstar=['#ffffff']*4,fade=['#a07a68','#6a4c44','#452f2e','#281a1c'],pur=['#8a78c8','#5d4aa8','#3c2e78','#221a48'],tat=SKIN,pants=['#8ab0e8','#4a70b4','#2c4678','#182848'],shoe=['#fff48a','#ffd51f','#bf8d14','#6e4e0c'],sole=['#ffffff','#e6e6f0','#a8a8c4','#5e5e82'],hair=['#5e4e54','#2e2228','#1a1218','#0c080c'],beard=['#4e3a3a','#2a1c1e','#180f12','#0c0708'],iris=['#4a2c18']*4,brow=['#1e1418']*4,**W_,**INKP)),
'jok':dict(g='male',bulk=(1.4,1.42,1.42),splay=40,muscle={'average':.7,'max':.3},weight={'max':1.35},t={'stomach/stomach-pregnant-incr':.95,'torso/torso-scale-horiz-incr':.75,'torso/torso-scale-depth-incr':.8,'hip/hip-scale-horiz-incr':1.1,'hip/hip-scale-depth-incr':.9,'armslegs/l-upperarm-fat-incr':0.85,'armslegs/l-lowerarm-fat-incr':0.85,'armslegs/l-upperleg-fat-incr':0.85,'armslegs/l-lowerleg-fat-incr':0.85,'armslegs/r-upperarm-fat-incr':0.85,'armslegs/r-lowerarm-fat-incr':0.85,'armslegs/r-upperleg-fat-incr':0.85,'armslegs/r-lowerleg-fat-incr':0.85,'head/head-fat-incr':.7,'neck/neck-double-incr':.6,'stomach/stomach-tone-decr':.6},fist=1.6,fore=1.16,uarm=1.1,chest=1.05,head=1.24,foot=1.5,skinm=tatskin(),extra=jok_extra,wear=TEE(.12),
  pat=dict(jersey=(lambda x,y:np.where(y>6.4,1,np.where((np.abs(y-4.55)<.17)&(np.abs(x)<1.05)&(np.sin(x*15)>-.6),2,np.where((np.abs(x+.75)<.34)&(np.abs(y-5.5)<.22),3,np.where((np.abs(x+.75)<.2)&(np.abs(y-5.25)<.16),4,0)))),['gold','wstar','rosso','ciano']),sleeve=(lambda x,z:np.where((np.abs(x)>2.68),1,np.where(np.abs(np.abs(z+.25)-.3)<.09,2,0)),['gold','gray']),tat=(full_tat,['ink','dark','red'])),
  mat=dict(skin=['#ffdcb2','#ecab7c','#bc6e52','#743838'],lip=['#c06a56']*4,jersey=BLK,sleeve=BLK,rosso=['#ff6a52','#e62a2a','#a01824','#5c0e18'],ciano=['#9af0ff','#3ab8e0','#1f7098','#103c58'],gray=['#a8a6ba','#75738a','#4a485e','#2a2838'],gold=['#fff48a','#ffd51f','#bf8d14','#6e4e0c'],wstar=['#ffffff','#f4f4fa','#b8b8d0','#70708e'],tat=['#d8a88a','#b07e64','#7e5042','#4a2c2a'],pants=['#84849c','#54546c','#363648','#1e1e2a'],shoe=['#6c6880','#403c52','#262334','#14121e'],sole=['#ffc86a','#ffa51f','#b06a10','#643a08'],hair=['#5e4e54','#2e2228','#1a1218','#0c080c'],beard=['#4e3a3a','#2a1c1e','#180f12','#0c0708'],iris=['#5a3a18']*4,brow=['#1e1418']*4,**W_,**INKP)),
}
for k_,p_ in dict(marza='tasti',pesh='fish',manu='spada',kuro='bacch',cicc='padella',jok='mic').items():C[k_]['prop']=p_
for c_ in C.values():
    for a_,b_ in PM.items():c_['mat'].setdefault(a_,b_)
    c_['mat'].setdefault('gold',['#fff0a0','#ffce3a','#b8841c','#6a4810'])
