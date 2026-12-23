from chars import *
import io,sys
from multiprocessing import Pool
from PIL import Image
A=json.load(open('/tmp/anims.json'));PX_=7.7;W0,H0=250,215;OX=.46
def one(k):
    c=Char(C[k]);ne=C[k].get('noeye',False);ims=[];meta={};sm=.5
    for an,a in A[k].items():
        ids=[]
        for q in a['fr']:
            p=list(q['p']);lift=max(0,p[1])*.52;sp=q['sp'];tw=q['tw'];c.noeye=ne or bool(tw%1) or bool(sp);c.mood=q['ex'];Pn=c.pose(p,jaw=q['j'],turn=tw*360,**({'yaw':q['yw']} if 'yw' in q else {}));g=None
            if sp:g=Pn[:,1].min();ce=np.array([0,(g+Pn[:,1].max())/2,0]);Pn=(Pn-ce)@rotax([0,0,1],-sp*D).T+ce
            im=render(c,Pn,px=PX_,W=W0,H=H0,ox=OX,groundy=min(g,Pn[:,1].min()) if sp else None,yoff=int(lift),prop=bool(q['pr']))
            ys,xs=np.nonzero(im[...,3]);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            ids.append(len(ims));ims.append((im[y0:y1,x0:x1],x0-int(W0*OX),y0-(H0-6)))
        meta[an]={'f':ids,**({'ts':[round(t,1) for t in a['ts']]} if 'ts' in a else {}),**({'s':a['step'],'l':1} if a.get('loop') else {})}
    # impacchetta
    od=sorted(range(len(ims)),key=lambda i:-ims[i][0].shape[0]);AW=1500;x=y=h=0;R=[None]*len(ims);
    for i in od:
        im,ox,oy=ims[i];hh,ww=im.shape[:2]
        if x+ww>AW:x=0;y+=h+1;h=0
        R[i]=[x,y,ww,hh,int(ox),int(oy)];x+=ww+1;h=max(h,hh)
    S=np.zeros((y+h,AW,4),'u1')
    for i,(im,_,_) in enumerate(ims):a=R[i];S[a[1]:a[1]+a[3],a[0]:a[0]+a[2]]=im
    cols=np.unique(S.reshape(-1,4)[S.reshape(-1,4)[:,3]>0][:,:3],axis=0);im=Image.fromarray(S);
    pi=im.quantize(255,method=2,dither=0) if len(cols)>254 else im.quantize(256,method=2,dither=0);b=io.BytesIO();pi.save(b,'PNG');
    # ritratto grande: solo geometria, senza occhi a pixel
    P=[0,0,0,8,-2,0,40,10,60,20,-5,-20,-30];por=[]
    for m,j in(('n',0),('a',16)):
        c.noeye=True;c.mood=m;q=c.pose(P,yaw=34,jaw=j);hd=c.W['head'];gy=hd[1]-2.8;im=render(c,q-np.array([hd[0]+.25,0,0]),px=26,W=150,H=150,ox=.5,groundy=gy,ss=3,prop=2);im=im[2:-1,2:-2];bb=io.BytesIO();Image.fromarray(im).save(bb,'PNG');por.append(base64.b64encode(bb.getvalue()).decode());
        if m=='n':cv2.imwrite(f'/tmp/por_{k}.png',cv2.cvtColor(im,cv2.COLOR_RGBA2BGRA))
    print(k,len(ims),S.shape,len(cols),len(b.getvalue())//1024,'KB',flush=True)
    return k,{'png':base64.b64encode(b.getvalue()).decode(),'r':R,'a':meta,'por':por}
def ports(k):
    c=Char(C[k]);c.noeye=True;P=[0,0,0,8,-2,0,40,10,60,20,-5,-20,-30];q=c.pose(P,yaw=34);hd=c.W['head'];return render(c,q-np.array([hd[0]+.25,0,0]),px=26,W=150,H=150,ox=.5,groundy=hd[1]-2.8,ss=3,prop=2)[2:-1,2:-2]
if __name__=='__main__':
    with Pool(2) as p:r=dict(p.map(one,list(A),chunksize=1))
    open('/home/claude/game/sprites.json','w').write(json.dumps(r,separators=(',',':')))
    ims=[cv2.imread(f'/tmp/por_{k}.png',-1) for k in A];a=np.hstack(ims);bg=np.full((*a.shape[:2],3),(120,80,140),'u1');m=a[...,3]>0;bg[m]=a[...,:3][m];cv2.imwrite('/tmp/por.png',cv2.resize(bg,None,fx=1.4,fy=1.4,interpolation=0))
