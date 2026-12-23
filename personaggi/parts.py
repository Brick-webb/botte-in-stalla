from sprite import *
def ellipsoid(c,r,n=10,m=14):
    P=[];T=[]
    for i in range(n+1):
        for j in range(m):a=np.pi*i/n;b=2*np.pi*j/m;P.append([c[0]+r[0]*np.sin(a)*np.cos(b),c[1]+r[1]*np.cos(a),c[2]+r[2]*np.sin(a)*np.sin(b)])
    for i in range(n):
        for j in range(m):
            a,b,c_,d=i*m+j,i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m;T+=[(a,b,d),(a,d,c_)]
    return np.array(P),T
def tube(pts,rad,m=8,flat=1.,upv=(0,1,0)):
    pts=np.array(pts,float);P=[];T=[];k=len(pts)
    for i,p in enumerate(pts):
        d=unit(pts[min(i+1,k-1)]-pts[max(i-1,0)]);a=np.cross(d,upv);a=unit(a) if np.linalg.norm(a)>1e-3 else np.array([1.,0,0]);b=np.cross(d,a);r=rad[i] if hasattr(rad,'__len__') else rad
        for j in range(m):t=2*np.pi*j/m;P.append(p+a*np.cos(t)*r+b*np.sin(t)*r*flat)
    for i in range(k-1):
        for j in range(m):a,b,c,d=i*m+j,i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m;T+=[(a,b,d),(a,d,c)]
    return np.array(P),T
def lock(s,base,tip,r,m='hair',bend=(0,0,0),flat=.7,bone='head',n=6):
    base,tip,bend=map(lambda q:np.array(q,float),(base,tip,bend));pts=[lerp(base,tip,t)+bend*np.sin(np.pi*t) for t in np.linspace(0,1,n)];rad=[r*(1-t**1.6)*1.0+.01 for t in np.linspace(0,1,n)];P,T=tube(pts,rad,7,flat);s.solid(P,T,m,bone)
def head(s):
    e=(s.eyeL+s.eyeR)/2;return dict(e=e,c=np.array([0,e[1]+.42,e[2]-.72]),top=s.top)
def skull(s,m,cut,off=.1,front=None):
    """guscio sul cranio: capelli, cappello, rasatura"""
    v=s.v;T=[];
    for f in F:
        q=[a-1 for a,_ in f];p=v[q].mean(0)
        if p[1]>s.eyeL[1]-1.4 and abs(p[0])<1.2 and cut(p,s):T+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    ids=sorted({i for t in T for i in t});mp={i:k for k,i in enumerate(ids)};pos=v[ids]+s.bn[ids]*(off if not callable(off) else np.array([off(v[i]) for i in ids])[:,None]);s.solid(pos,[[mp[i] for i in t] for t in T],m)
def beard(s,m='beard',long=0,chinonly=False):
    e=(s.eyeL+s.eyeR)/2;ch=s.v[[a-1 for f in F for a,_ in f]];mouth=s.J['jaw'][1];
    v=s.v;mo=np.array([0,e[1]-.93,0]);T=[]
    fr=v[(abs(v[:,0])<.1)&(v[:,1]>e[1]-1.0)&(v[:,1]<e[1]-.8)&(np.arange(N0)<13380)];zf=fr[:,2].max()
    def den(p):
        dy=e[1]-p[1];
        if abs(p[0])>.95 or p[2]<e[2]-1.05 or dy<.1 or dy>1.52:return 0
        side=np.clip((zf-p[2])/1.3,0,1);topy=lerp(.62,.05,side**1.2);
        if abs(p[0])<.33 and .8<dy<1.06 and p[2]>zf-.32:return 0
        if dy<topy:return 0
        if side<.28 and dy<.66:return 0
        if chinonly and side>.42:return 0
        return 1
    for f in F:
        q=[a-1 for a,_ in f];p=v[q].mean(0)
        if p[1]>e[1]-2 and p[1]<e[1] and den(p):T+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    ids=sorted({i for t in T for i in t});mp={i:k for k,i in enumerate(ids)};P0=v[ids];off=np.full(len(ids),.05);dy=e[1]-P0[:,1];g=np.clip((dy-1.0)/.6,0,1);pos=P0+s.bn[ids]*(off+g*.1)[:,None];pos[:,1]-=g*long*np.clip(1-abs(P0[:,0])/.75,0,1);pos[:,2]+=g*long*.12;s.solid(pos,[[mp[i] for i in t] for t in T],m)
def cans(s,band='phone',cup='phone2'):
    h=head(s);x=abs(s.v[(abs(s.v[:,1]-h['e'][1])<.2)&(np.arange(N0)<13380)][:,0]);x=x[x<1.5].max();c=np.array([0,h['e'][1]-.05,h['e'][2]-.98])
    R_=s.top-c[1]+.16;P,T=tube([[np.cos(a)*(x+.1),c[1]+np.sin(a)*R_,c[2]] for a in np.linspace(0,np.pi,18)],.13,8,1.,(0,0,1));s.solid(P,T,band)
    for sg in(-1,1):
        P,T=ellipsoid([sg*(x+.02),c[1],c[2]],[.24,.46,.38]);s.solid(P,T,band);P,T=ellipsoid([sg*(x+.16),c[1],c[2]],[.17,.3,.24]);s.solid(P,T,cup)
def glasses(s,m='frame',lens=None):
    for e,sg in((s.eyeL,1),(s.eyeR,-1)):
        c=e+np.array([sg*.02,-.02,.33]);a,b=.33,.27
        pts=[[c[0]+a*np.sign(np.cos(t))*abs(np.cos(t))**.85,c[1]+b*np.sign(np.sin(t))*abs(np.sin(t))**.85,c[2]-abs(np.cos(t))*.02-max(0,sg*np.cos(t))*.1] for t in np.linspace(0,2*np.pi,22)];P,T=tube(pts,.034,6,1,(0,0,1));s.solid(P,T,m)
        P,T=tube([[c[0]+sg*a,c[1]+.08,c[2]-.1],[sg*.82,c[1]+.08,e[2]-.7]],.04,6);s.solid(P,T,m)
        if lens:P,T=ellipsoid(c+[0,0,-.02],[a,b,.06]);s.solid(P,T,lens)
    P,T=tube([s.eyeR+[.26,.04,.34],s.eyeL+[-.26,.04,.34]],.045,6);s.solid(P,T,m)
def cap(s,m='cap',bill='bill',back=False,tilt=0):
    e=(s.eyeL+s.eyeR)/2;cut=lambda p,s:p[1]>e[1]+.42+(p[2]-e[2]-.2)*(.2 if not back else .1)
    skull(s,m,cut,lambda p:.2+.05*np.clip(p[1]-e[1]-.5,0,1));z=(e[2]+.12) if not back else e[2]-1.95;sg=-1 if back else 1
    P=[];T=[];n=9;k=5
    for i in range(k):
        for j in range(n):
            u=j/(n-1)*2-1;q=i/(k-1);P.append([u*.72*(1-.12*q*q),e[1]+.52-.16*u*u-.13*q-(.12 if back else 0),z+sg*(q*(.95 if not back else .7)*np.sqrt(max(0,1-.55*u*u))-.1*u*u)])
    m0=len(P);P=np.array(P);P=np.concatenate([P,P-[0,.07,0]])
    for o in(0,m0):
        for i in range(k-1):
            for j in range(n-1):a=o+i*n+j;T+=[(a,a+1,a+n+1),(a,a+n+1,a+n)]
    s.solid(P,T,bill)
