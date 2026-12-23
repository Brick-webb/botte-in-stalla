import json,os,sys,glob,base64,numpy as np,cv2
from scipy.spatial import cKDTree
MH='/home/claude/ext/mh/makehuman/data/';PX='/home/claude/ext/np/makehuman-data-v1/package/public/data/'
V=[];VT=[];F=[];grp=None
for l in open(MH+'3dobjs/base.obj'):
    if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('vt '):VT.append([float(x) for x in l.split()[1:3]])
    elif l.startswith('g '):grp=l.split()[1]
    elif l.startswith('f ') and grp=='body':F.append([tuple(int(q) for q in t.split('/')[:2]) for t in l.split()[1:]])
V=np.array(V);VT=np.array(VT);N0=len(V)
def target(n):
    D=np.zeros((N0,3))
    for l in open(MH+'targets/'+n+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();D[int(a[0])]=[float(x) for x in a[1:4]]
    return D
SK=json.load(open(MH+'rigs/default.mhskel'));WT=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
KEEP=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','jaw','eye.L','eye.R']
for s in'LR':
    KEEP+=[b+'.'+s for b in['clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','pelvis','upperleg01','upperleg02','lowerleg01','lowerleg02','foot']]
    KEEP+=[f'finger{i}-{j}.{s}' for i in range(1,6) for j in range(1,4)]
par={k:v['parent'] for k,v in SK['bones'].items()}
def up(b):
    while b not in KEEP:b=par[b]
    return b
KEEP.sort(key=lambda b:(lambda f:f(f,b))(lambda f,b:0 if par[b] is None else 1+f(f,par[b])))
BI={b:i for i,b in enumerate(KEEP)}
BW=np.zeros((N0,len(KEEP)))
for b,ws in WT.items():
    j=BI[up(b)]
    for i,w in ws:BW[i,j]+=w
s=BW.sum(1,keepdims=True);BW=np.where(s>0,BW/np.maximum(s,1e-9),0);BW[(s[:,0]==0),0]=1
def bodyshape(c):
    v=V.copy();g=c['g'];o='male' if g=='male' else 'female'
    v+=target(f'macrodetails/caucasian-{o}-young')
    for m,wm in c['muscle'].items():
        for w,ww in c['weight'].items():
            v+=wm*ww*target(f'macrodetails/universal-{o}-young-{m}muscle-{w}weight')
    for t,k in c.get('t',{}).items():v+=k*target(t)
    return v
def proxy(kind,name):
    j=json.load(open(glob.glob(PX+f'proxies/{kind}/{name}/{name}.json')[0]));f=j['faces'];i=0;T=[];uv=np.array(j['uvs'][0]).reshape(-1,2)
    while i<len(f):
        t=f[i];i+=1;q=4 if t&1 else 3;v=f[i:i+q];i+=q
        if t&2:i+=1
        if t&4:i+=1
        u=[0]*q
        if t&8:u=f[i:i+q];i+=q
        if t&16:i+=1
        if t&32:i+=q
        if t&64:i+=1
        if t&128:i+=q
        c=list(zip(v,u));T.append((c[0],c[1],c[2]))
        if q==4:T.append((c[0],c[2],c[3]))
    return dict(ref=np.array(j['ref_vIdxs']),w=np.array(j['weights']),off=np.array(j['offsets']),T=T,uv=uv,dir=os.path.dirname(glob.glob(PX+f'proxies/{kind}/{name}/{name}.json')[0]),n=len(j['ref_vIdxs']))
def fit(p,v):
    pos=(v[p['ref']]*p['w'][...,None]).sum(1)+p['off'];bw=(BW[p['ref']]*np.clip(p['w'],0,None)[...,None]).sum(1);bw/=np.maximum(bw.sum(1,keepdims=True),1e-9);return pos,bw
def normals(pos,tri):
    n=np.zeros_like(pos);a,b,c=pos[tri[:,0]],pos[tri[:,1]],pos[tri[:,2]];fn=np.cross(b-a,c-a)
    for k in range(3):np.add.at(n,tri[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
class Out:
    def __init__(s):s.bin=bytearray();s.meta={'meshes':[]}
    def arr(s,a):
        while len(s.bin)%4:s.bin.append(0)
        o=len(s.bin);s.bin+=a.tobytes();return[o,a.size]
    def mesh(s,name,pos,bw,T,uv,mat,extra=None,nrm=None):
        tri=np.array([[c[0] for c in t] for t in T]);n=nrm if nrm is not None else normals(pos,tri);m={};idx=[];pi=[];ui=[]
        for t in T:
            for c in t:
                if c not in m:m[c]=len(pi);pi.append(c[0]);ui.append(c[1])
                idx.append(m[c])
        pi=np.array(pi);b=bw[pi];o=np.argsort(-b,1)[:,:4];w=np.take_along_axis(b,o,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9)
        d=dict(name=name,mat=mat,pos=s.arr(pos[pi].astype('<f4')),nrm=s.arr(n[pi].astype('<f4')),uv=s.arr(uv[ui].astype('<f4')),si=s.arr(o.astype('u1')),sw=s.arr(w.astype('<f4')),idx=s.arr(np.array(idx,dtype='<u4')))
        if extra:
            for k,a in extra.items():d.setdefault('ex',{})[k]=s.arr(a[pi].astype('<f4'))
        s.meta['meshes'].append(d)
def tex(path,sz,q=88):
    im=cv2.imread(path,cv2.IMREAD_UNCHANGED);return cv2.resize(im,(sz,sz),interpolation=cv2.INTER_AREA)
def comps(T,n):
    p=list(range(n))
    def f(x):
        while p[x]!=x:p[x]=p[p[x]];x=p[x]
        return x
    for t in T:
        a=f(t[0][0])
        for c in t[1:]:p[f(c[0])]=a
    return[f(t[0][0]) for t in T]
def uvmask(T,uv,sel,sz):
    m=np.zeros((sz,sz),'u1')
    for t,k in zip(T,sel):
        if k:cv2.fillConvexPoly(m,np.array([[uv[c[1]][0]*sz,(1-uv[c[1]][1])*sz] for c in t],dtype=np.int32),255)
    return cv2.dilate(m,np.ones((5,5),'u1'))
