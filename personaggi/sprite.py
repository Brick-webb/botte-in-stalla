from bake import *
import ctypes
R=ctypes.CDLL('./rast.so');AT='/home/claude/ext/np/ara3d-data/package/assets/textures/'
D=np.pi/180
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def basis(d,f):
    d=unit(d);f=unit(f-d*np.dot(d,f));return np.stack([d,f,np.cross(d,f)],1)
def rotax(ax,a):
    ax=unit(np.asarray(ax,float));K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def armuv(v,J):
    o=np.zeros((len(v),2))
    for sd in'RL':
        a,b,c_=[J[k+'.'+sd][0] for k in('upperarm01','lowerarm01','wrist')];ax=unit(c_-a);t=(v-a)@ax;n1=unit(np.cross(ax,[0,0,1.]));n2=np.cross(ax,n1);d=v-a-t[:,None]*ax;m=(v[:,0]<0) if sd=='R' else (v[:,0]>=0);o[m]=np.stack([t+(0 if sd=='R' else 9),np.arctan2(d@n1,d@n2)],1)[m]
    return o
_g=np.random.RandomState(11).rand(4,64,64)
def noise(u,v,f,k=0):
    x,y=u*f+40,v*f+40;i,j=np.floor(x).astype(int),np.floor(y).astype(int);a,b=x-i,y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);g=lambda p,q:_g[k,p%64,q%64];return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
class Char:
    """manichino + materiali: ogni materiale ha una rampa di 4 toni scelta a mano"""
    def __init__(s,c):
        s.c=c;s.mats=[None];s.lum=[None];s.v=bodyshape(c);v=s.v
        s.J={b:(v[SK['joints'][SK['bones'][b]['head']]].mean(0),v[SK['joints'][SK['bones'][b]['tail']]].mean(0)) for b in KEEP}
        s.head0=np.array([s.J[b][0] for b in KEEP]);s.P=[];s.BW=[];s.T=[];s.UV=[];s.M=[];s.n=0;cl=[]
        for o in c['wear']:
            p=proxy('clothes',o['n']);pos,bw=fit(p,v);n0=normals(pos,np.array([[q[0] for q in t] for t in p['T']]))
            cc=comps(p['T'],p['n']);keys=sorted(set(cc),key=lambda k:-pos[[q[0] for t,z in zip(p['T'],cc) if z==k for q in t]][:,1].max())
            pos=pos+n0*o.get('puff',.05);tri=[];mt=[]
            big=sorted(set(cc),key=lambda k:-cc.count(k))
            for t,k in zip(p['T'],cc):
                q=o['m'](k,big,pos[[z[0] for z in t]].mean(0));
                if q is None:continue
                tri.append(t);mt.append(q)
            tx=o.get('tx')
            if o.get('uvf'):U_=o['uvf'](pos);tri=[tuple((q[0],q[0]) for q in t) for t in tri]
            else:U_=p['uv']
            s.add(pos,bw,tri,U_,mt,c['mat'],tx);cl.append(pos[sorted({q[0] for t in tri for q in t})])
        cv=np.concatenate(cl);kt=cKDTree(cv);dist,ix=kt.query(v);
        tri0=np.array([[q[0]-1 for q in f] for f in F]);bn=normals(v,np.concatenate([tri0[:,:3],tri0[:,[0,2,3]]]))
        hid=(dist<.55)&(((cv[ix]-v)*bn).sum(1)>-.12);s.bn=bn
        T=[]
        for f in F:
            q=[(a-1,b-1) for a,b in f]
            if all(hid[a] for a,_ in q):continue
            T+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
        s.eyeL,s.eyeR=s.J['eye.L'][0],s.J['eye.R'][0];s.top=v[np.unique([a-1 for f in F for a,_ in f])][:,1].max()
        ms=[c['skinm'](v[[q[0] for q in t]].mean(0),s) for t in T]
        A_=[(t,m) for t,m in zip(T,ms) if m!='tat'];s.add(v,BW,[t for t,_ in A_],VT,[m for _,m in A_],c['mat'],None)
        B_=[tuple((q[0],q[0]) for q in t) for t,m in zip(T,ms) if m=='tat']
        if B_:s.add(v,BW,B_,armuv(v,s.J),['tat']*len(B_),c['mat'],None)
        s.pats={}
        for k,(fn,subs) in c.get('pat',{}).items():s.pats[s.mat(k,c['mat'],None)]=(fn,[s.mat(q,c['mat'],None) for q in subs])
        for k,n,m in(('eyes','HighPolyEyes',None),('eyebrows',c.get('brow','eyebrow001'),'brow')):
            p=proxy(k,n);pos,bw=fit(p,v)
            if m:
                pos=pos+np.array([0,.02,.05]);ce=np.where(pos[:,:1]>0,s.eyeL,s.eyeR)
                pos=pos.copy();mid=(pos[:,1].min()+pos[:,1].max())/2;pos[:,1]=mid+(pos[:,1]-mid)*c.get('browk',1.5);s.add(pos,bw,p['T'],p['uv'],[m]*len(p['T']),c['mat'],None)
            else:
                ms=[]
                for t in p['T']:
                    q=pos[[z[0] for z in t]].mean(0);e=s.eyeL if q[0]>0 else s.eyeR;r=np.hypot(q[0]-e[0],q[1]-e[1]);ms.append('iris' if r<.088 else 'white')
                s.add(pos,bw,p['T'],p['uv'],ms,c['mat'],None)
        if c.get('extra'):c['extra'](s)
        s.ntri=sum(len(t) for t in s.T)
        if c.get('pglass'):__import__('chars').glasses(s,'frame')
        s.nport=sum(len(t) for t in s.T)
        if c.get('prop'):__import__('chars').props(s)
        s.P=np.concatenate(s.P);s.BWa=np.concatenate(s.BW);s.T=np.concatenate(s.T);s.UV=np.concatenate(s.UV);s.M=np.concatenate(s.M).astype('u1')
        bk=c.get('bulk')
        if bk:   # volume in più: spessore attorno all'osso, spalle e anche si allargano
            tk,ak,lk=bk;Dp=np.zeros_like(s.P)
            for i,b in enumerate(KEEP):
                w=s.BWa[:,i];k=np.nonzero(w>1e-4)[0];b0=b.split('.')[0];sg=1 if b.endswith('.L') else -1
                if not len(k):continue
                d=s.P[k]-s.head0[i];mv=np.zeros_like(d);arm=b0.startswith(('shoulder','upperarm','lowerarm','wrist','finger'));lg=b0.startswith(('upperleg','lowerleg','foot'))
                if b0.startswith(('spine','root','pelvis','clavicle')):
                    z0=s.J['spine03'][0][2];t_=(tk-1)*(.55 if b0.startswith(('root','pelvis','spine05')) else 1);mv[:,0]=s.P[k][:,0]*t_;mv[:,2]=(s.P[k][:,2]-z0)*t_
                elif b0.startswith('neck'):mv[:,[0,2]]=d[:,[0,2]]*(tk-1)*.6
                if b0.startswith(('upperarm','lowerarm','upperleg','lowerleg')):
                    ax=unit(s.J[b][1]-s.J[b][0]);q=d-(d@ax)[:,None]*ax;mv+=q*((ak if arm else lk)-1)
                if arm:mv[:,0]+=sg*(tk-1)*1.55
                if lg:mv[:,0]+=sg*(lk-1)*.95
                Dp[k]+=w[k][:,None]*mv
            s.P=s.P+Dp;h2=s.head0.copy()
            for i,b in enumerate(KEEP):
                b0=b.split('.')[0];sg=1 if b.endswith('.L') else -1
                if b0.startswith(('upperarm','lowerarm','wrist','finger','shoulder')):h2[i,0]+=sg*(tk-1)*1.55
                if b0.startswith(('upperleg','lowerleg','foot')):h2[i,0]+=sg*(lk-1)*.95
            s.head0=h2
        # esagerazione: mani, avambracci, piedi, testa
        s.sc={b:1. for b in KEEP}
        for sd in'LR':
            for b in KEEP:
                if b.endswith('.'+sd):
                    if b.startswith(('wrist','finger')):s.sc[b]=c.get('fist',1.62)
                    if b.startswith('lowerarm'):s.sc[b]=c.get('fore',1.3)
                    if b.startswith('foot'):s.sc[b]=c.get('foot',1.42)
                    if b.startswith('upperarm'):s.sc[b]=c.get('uarm',1.22)
        for b in('spine03','spine02','spine01','clavicle.L','clavicle.R','shoulder01.L','shoulder01.R'):s.sc[b]=c.get('chest',1.1)
        for b in('head','jaw','eye.L','eye.R'):s.sc[b]=c.get('head',1.2)
    def mat(s,name,mats,tx):
        k=(name,id(tx) if tx is not None else 0)
        if k not in[m and m[2] for m in s.mats]:s.mats.append((np.array([hexc(h) for h in mats[name]]),name,k));s.lum.append(tx)
        return[m and m[2] for m in s.mats].index(k)
    def add(s,pos,bw,T,uv,ms,mats,tx):
        m={};pi=[];ui=[];idx=[]
        for t in T:
            for q in t:
                if q not in m:m[q]=len(pi);pi.append(q[0]);ui.append(q[1])
                idx.append(m[q]+s.n)
        s.P.append(pos[pi]);s.BW.append(bw[pi]);s.UV.append(uv[ui]);s.T.append(np.array(idx).reshape(-1,3));s.M.append(np.array([s.mat(x,mats,tx) for x in ms]));s.n+=len(pi)
    def solid(s,pos,tri,m,bone='head'):
        bw=np.zeros((len(pos),len(KEEP)));bw[:,BI[bone]]=1;s.add(np.asarray(pos,float),bw,[tuple((int(i),0) for i in t) for t in tri],np.zeros((1,2)),[m]*len(tri) if isinstance(m,str) else m,s.c['mat'],None)
    def pose(s,p,yaw=44,splay=None,open=False,jaw=0,hy=None,turn=0):
        """p = stessa posa a 13 numeri del gioco; il personaggio guarda a destra"""
        asp=s.c.get("splay",9) if splay is None else splay;splay=9 if splay is None else splay
        x,y,r,t,h,f0,f1,b0,b1,l0,l1,k0,k1=p;Q={}
        # mondo: X avanti, Y su, Z verso la camera; il modello guarda +Z -> ruota
        def face(yw):return rotax([0,1,0],yw*D)          # +Z -> +X quando yw=90
        lean=lambda a:rotax([0,0,1],-a*D)
        tw=np.clip((f0-b0)/75,-1,1)*26
        base=lean(r);pel=base@lean(t*.25)@face(yaw+8+tw*.3);che=base@lean(t)@face(yaw-4+tw)
        def dirv(a,z):return base@unit(np.array([np.sin(a*D),-np.cos(a*D),z]))
        def flex(a,sg):return base@np.array([np.cos(a*D),np.sin(a*D),0])*sg
        sp=['spine05','spine04','spine03','spine02','spine01'];Q['root']=pel
        for i,b in enumerate(sp):
            u=(i+1)/5;Q[b]=base@lean(t*(.25+.75*u))@face((yaw+8+tw*.3)*(1-u)+(yaw-4+tw)*u)
        hd=base@lean(t*.3+h)@face(yaw+2 if hy is None else hy)
        for i,b in enumerate(('neck01','neck02','neck03')):Q[b]=base@lean(lerp(t,t*.3+h,(i+1)/4))@face(yaw+tw*.4)
        for b in('head','eye.L','eye.R'):Q[b]=hd
        Q['jaw']=hd@rotax([1,0,0],jaw*D)
        for sd,(u,l),(q0,q1),z in(('R',(f0,f1),(l0,l1),1),('L',(b0,b1),(k0,k1),-1)):
            sh,el,wr=[s.J[b+'.'+sd][0] for b in('upperarm01','lowerarm01','wrist')]
            raise_=np.clip((u-60)/120,0,1)*np.array([0,1,0]);
            Q['clavicle.'+sd]=che@rotax([0,0,1],(-1 if sd=='R' else 1)*raise_[1]*24*D);Q['shoulder01.'+sd]=Q['clavicle.'+sd]
            zu=np.tan(asp*D)*z*(1 if abs(u)<70 else .35)
            a=basis(el-sh,np.array([0,0,1.]));T=basis(dirv(u,zu),flex(u,1));Q['upperarm01.'+sd]=Q['upperarm02.'+sd]=T@a.T
            a=basis(wr-el,np.array([0,0,1.]));T=basis(dirv(l,-zu*(.6 if asp<12 else .12)),flex(l,1));lo=T@a.T;Q['lowerarm01.'+sd]=lo;Q['lowerarm02.'+sd]=lo
            ax=unit(wr-el);Q['wrist.'+sd]=lo@rotax(ax,(-38 if sd=='R' else 38)*D)
            # pugno
            mc=[s.J[f'finger{i}-1.{sd}'][0] for i in(2,5)];pn=unit(np.cross(mc[0]-wr,mc[1]-wr))*(1 if sd=='R' else -1)
            for i in range(1,6):
                Rk=np.eye(3)
                for j in(1,2,3):
                    b=f'finger{i}-{j}.{sd}';d=unit(s.J[b][1]-s.J[b][0]);ax2=unit(np.cross(d,pn));ang=(6 if open else (78,92,70)[j-1]) if i>1 else (0 if open else (18,38,50)[j-1])
                    Rk=Rk@rotax(ax2,ang*D);Q[b]=Q['wrist.'+sd]@Rk
            hp,kn,an=[s.J[b+'.'+sd][0] for b in('upperleg01','lowerleg01','foot')]
            zl=np.sin(splay*.8*D)*z;a=basis(kn-hp,np.array([0,0,-1.]));T=basis(dirv(q0,zl),flex(q0,-1));Q['upperleg01.'+sd]=Q['upperleg02.'+sd]=T@rotax([1,0,0],0)@a.T@face(0)
            Q['pelvis.'+sd]=pel
            a=basis(an-kn,np.array([0,0,-1.]));T=basis(dirv(q1,zl*.3),flex(q1,-1));sh_=T@a.T;Q['lowerleg01.'+sd]=Q['lowerleg02.'+sd]=sh_
            near=-82<q1<50 and abs(r)<20;pt=min(46,max(0,-q1-20)*.9) if near else None
            out=face(90-(20 if sd=='R' else 38)+0);Q['foot.'+sd]=(lean(pt)@out) if near else sh_@rotax([1,0,0],28*D)
        # posizioni
        W={};S=s.sc;
        for i,b in enumerate(KEEP):
            q=up(par[b]) if par[b] else None
            W[b]=np.zeros(3) if q is None else W[q]+Q[q]@((s.head0[i]-s.head0[BI[q]])*(S[q] if S[b]==S[q] else 1)*s.c.get('len',{}).get(b.split('.')[0],1))
        Pn=np.zeros_like(s.P)
        for i,b in enumerate(KEEP):
            w=s.BWa[:,i];k=np.nonzero(w>1e-4)[0]
            if len(k):
                d=s.P[k]-s.head0[i];
                sc=S[b]
                if b.startswith(('lowerarm','upperarm')):ax=unit(s.J[b][1]-s.J[b][0]);a=(d@ax)[:,None]*ax;d=a+(d-a)*sc
                else:d=d*sc
                Pn[k]+=w[k][:,None]*(d@Q[b].T+W[b])
        s.W=W;s.Q=Q;return Pn if not turn else Pn@rotax([0,1,0],turn*D).T
def lerp(a,b,k):return a+(b-a)*k
LIGHT=unit(np.array([.5,.74,.42]))
def render(s,Pn,px=11.,W=300,H=260,ox=.45,ss=3,rim=True,groundy=None,yoff=0,prop=False):
    """px = pixel per decimetro alla risoluzione finale"""
    w,h=W*ss,H*ss;k=px*ss;gy=Pn[:,1].min() if groundy is None else groundy
    S=np.stack([Pn[:,0]*k+w*ox,h-6*ss-(Pn[:,1]-gy)*k-yoff*ss,Pn[:,2]],1).astype('f4');N=normals(Pn,s.T)
    # normali saldate per posizione
    key=np.round(s.P,4);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();A=np.zeros((inv.max()+1,3));np.add.at(A,inv,N);N=unit(A)[inv].astype('f4')
    mat=np.zeros(w*h,'u1');z=np.full(w*h,-1e9,'f4');n=np.zeros(w*h*3,'f4');uv=np.zeros(w*h*2,'f4');p=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t))
    sel_=np.r_[0:s.ntri] if not prop else np.r_[0:s.nport] if prop==2 else np.r_[0:s.ntri,s.nport:len(s.T)];T=np.ascontiguousarray(s.T[sel_].astype('i4'));U=np.ascontiguousarray(s.UV.astype('f4'));S=np.ascontiguousarray(S);N=np.ascontiguousarray(N);M=np.ascontiguousarray(s.M[sel_])
    R.rast(w,h,len(T),p(T,ctypes.c_int),p(S,ctypes.c_float),p(N,ctypes.c_float),p(U,ctypes.c_float),p(M,ctypes.c_ubyte),p(mat,ctypes.c_ubyte),p(z,ctypes.c_float),p(n,ctypes.c_float),p(uv,ctypes.c_float))
    mat=mat.reshape(h,w);z=z.reshape(h,w);n=unit(n.reshape(h,w,3));uv=uv.reshape(h,w,2);n=np.where(n[...,2:]<0,-n,n)
    L=(n*LIGHT).sum(2);v=L*.5+.5
    # ombra proiettata: chi sta davanti e sopra-destra fa ombra
    zz=np.where(mat>0,z,-1e9)
    for d in(4,8,13):
        sh=np.full_like(zz,-1e9);dx,dy=int(d*ss*.35),int(d*ss*.6);sh[dy:,:w-dx]=zz[:h-dy,dx:];occ=(sh>zz+.35+d*.05)&(sh<zz+3.2)&(mat>0);v=np.where(occ,np.minimum(v,.46),v)
    grp=np.arange(len(s.mats))
    for i,(fn,subs) in getattr(s,'pats',{}).items():
        m=mat==i;q=uv[m];r=fn(q[:,0],q[:,1]);a=np.array([i]+subs);mat[m]=a[r]
        for z_ in subs:grp[z_]=i
    for i in range(1,len(s.mats)):
        if s.lum[i] is not None:
            m=mat==i;t=s.lum[i];th,tw=t.shape;q=uv[m];v[m]+=t[np.clip(((1-q[:,1])*th).astype(int),0,th-1),np.clip((q[:,0]*tw).astype(int),0,tw-1)]
    for i,m_ in enumerate(s.mats):
        if m_ and m_[1] in('skin','lip','tat','green'):v[mat==i]+=.075
    thr=s.c.get('thr',(.915,.71,.47));tone=np.select([v>thr[0],v>thr[1],v>thr[2]],[0,1,2],3)
    ident=mat.astype(int)*4+tone;ident[mat==0]=0
    # riduzione a pixel per maggioranza, con priorità a occhi e sopracciglia
    B=ident.reshape(H,ss,W,ss).transpose(0,2,1,3).reshape(H,W,-1);out=np.zeros((H,W),int)
    st=np.sort(B,2);best=np.zeros((H,W),int);cnt=np.zeros((H,W),int)
    for a in range(ss*ss):
        c=(B==B[...,a:a+1]).sum(2);u=c>cnt;best[u]=B[...,a][u];cnt[u]=c[u]
    pr=[i for i,m in enumerate(s.mats) if m and m[1] in('iris','brow','lip','frame')]
    for i in pr:
        c=((B//4)==i).sum(2);u=c>=max(2,ss*ss*(.4 if s.mats[i][1]=='iris' else .26));best[u]=i*4+1
    Z=z.reshape(H,ss,W,ss).max((1,3));Z=np.where(best>0,Z,-1e9)
    pal=np.zeros((len(s.mats)*4,3));
    for i,m in enumerate(s.mats):
        if m:pal[i*4:i*4+4]=m[0]
    col=pal[best];al=best>0;mm=best//4
    # linee interne: salto di profondità o cambio di materiale -> tono più scuro
    nm=[m and m[1] for m in s.mats];line=np.zeros_like(al);soft=np.zeros_like(al)
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        Zs=np.roll(Z,(dy,dx),(0,1));ms=np.roll(mm,(dy,dx),(0,1));as_=np.roll(al,(dy,dx),(0,1))
        line|=al&as_&(Zs-Z>.75);soft|=al&as_&(grp[ms]!=grp[mm])&(Zs>Z+.02)
    keep=np.isin(mm,pr+[i for i,q in enumerate(nm) if q=='white'])
    dk=pal[mm*4+3]*.42+np.array([18,6,20]);col=np.where((line&~keep)[...,None],dk,col);col=np.where((soft&~line&~keep)[...,None],pal[mm*4+3]*.72,col)
    # occhi e sopracciglia ritoccati a pixel, seguendo la testa
    if not getattr(s,'noeye',False):
        Hd=s.Q['head'];fw=Hd@np.array([0,0,1.]);k1=px;exp=getattr(s,'mood',0)
        for e,sg in((s.eyeL,1),(s.eyeR,-1)):
            i=BI['head'];q=s.W['head']+Hd@((e+np.array([0,.0,.16])-s.head0[i])*s.sc['head'])
            q=s.post(q) if getattr(s,'post',None) else q
            nv=Hd@unit(np.array([sg*.55,0,1.]))
            if nv[2]<.12 or abs(Hd[1,1])<.6:continue
            X=int(q[0]*k1+W*ox);Y=int(H-6-(q[1]-gy)*k1-yoff);d=1 if fw[0]>=0 else -1
            if not(3<X<W-4 and 4<Y<H-3) or Z[Y,X]>q[2]+.55:continue
            if getattr(s,'mood','') in('h','k') and not getattr(s,'round',False):
                for j in range(-1,3):
                    if 0<=X+d*j<W:col[Y,X+d*j]=(26,12,22)
                continue
            if getattr(s,'round',False):
                r_=3 if nv[2]>.5 else 2;ir=pal[[z and z[1] for z in s.mats].index('iris')*4];fr_=(20,12,24)
                for yy in range(-2,3):
                    for xx in range(-r_,r_+1):
                        edge=abs(yy)==2 or abs(xx)==r_
                        if abs(yy)==2 and abs(xx)==r_:continue
                        if 0<=X+xx<W:
                            col[Y+yy,X+xx]=fr_ if edge else col[Y+yy,X+xx]*.35+np.array([255,236,214])*.65;al[Y+yy,X+xx]=True
                for x in(X-1,X,X+1):
                    col[Y,x]=(255,255,255)
                col[Y,X+d*(1 if r_==3 else 0)]=ir;col[Y+1,X+d*(1 if r_==3 else 0)]=ir
                for j in range(-2,3):col[Y-4,X+j]=pal[[z and z[1] for z in s.mats].index('brow')*4]
                continue
            wd=3 if nv[2]>.45 else 2;xs=[X-d*(wd-2)+d*j for j in range(wd)]
            iris=pal[[z and z[1] for z in s.mats].index('iris')*4];brow=pal[[z and z[1] for z in s.mats].index('brow')*4]
            for j,x in enumerate(xs):
                col[Y-1,x]=(26,12,22);col[Y,x]=(255,255,255) if j<wd-1 else iris;
                if j==wd-1:col[Y+1,x]=iris
            for j in range(-1,wd+1):col[Y-3+(1 if j>=wd-1 else 0),xs[0]+d*j]=brow
    # contorno esterno
    ed=np.zeros_like(al)
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):ed|=~al&np.roll(al,(dy,dx),(0,1))
    img=np.zeros((H,W,4),'u1');img[...,:3]=np.clip(col,0,255);img[...,3]=al*255;img[ed]=(22,12,26,255)
    return img
def lumtex(n,amt=.5,blur=5,sz=1024):
    g=cv2.resize(cv2.cvtColor(cv2.imread(AT+n),cv2.COLOR_BGR2GRAY),(sz,sz),interpolation=cv2.INTER_AREA).astype('f4')/255;a=cv2.GaussianBlur(g,(0,0),blur);b=cv2.GaussianBlur(g,(0,0),60);return (a-b)*amt*2
