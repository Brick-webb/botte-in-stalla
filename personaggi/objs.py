from chars import *
import io
from PIL import Image
class Obj:
    def __init__(s,mat):s.c={'mat':mat};s.mats=[None];s.lum=[None];s.P=[];s.T=[];s.M=[];s.n=0;s.noeye=True;s.pats={}
    mat=Char.mat
    def solid(s,pos,tri,m,bone=None):
        s.P.append(np.asarray(pos,float));s.T.append(np.array(tri)+s.n);s.M.append(np.full(len(tri),s.mat(m,s.c['mat'],None)));s.n+=len(pos)
    def e(s,c,r,m,n=10,k=14,rot=0):
        P,T=ellipsoid([0,0,0],r,n,k)
        if rot:P=P@rotax([0,0,1],rot*D).T
        s.solid(P+np.array(c,float),T,m)
    def t(s,pts,r,m,flat=1.,n=9):P,T=tube(pts,r,n,flat,(0,0,1));s.solid(P,T,m)
    def out(s,px,W,H,yaw=0,ox=.5,pitch=0):
        P=np.concatenate(s.P);
        if pitch:P=P@rotax([1,0,0],pitch*D).T
        if yaw:P=P@rotax([0,1,0],yaw*D).T
        s.T=np.concatenate(s.T);s.M=np.concatenate(s.M).astype('u1');s.UV=np.zeros((len(P),2));s.ntri=s.nport=len(s.T);s.P=np.round(P,5);s.Q={'head':np.eye(3)}
        im=render(s,P,px=px,W=W,H=H,ox=ox,yoff=2);ys,xs=np.nonzero(im[...,3]);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;return im[y0:y1,x0:x1],x0-int(W*ox),y0-(H-8)
WH={'white':['#ffffff']*4,'nero':['#5a566e','#2c2838','#191622','#0c0a12'],'occhio':['#ff5a4a']*4}
def horse(g,col,mane):
    s=Obj({**WH,'pelo':col,'crin':mane,'zoc':['#6a5a50','#3e322c','#261c1a','#140e0e']});b=.12*np.sin(g*2)
    s.e([0,3.5+b,0],[2.05,1.02,.86],'pelo');s.e([1.35,3.65+b,0],[1.05,1.12,.84],'pelo');s.e([-1.45,3.7+b,0],[1.08,1.12,.9],'pelo')
    s.t([[1.6,4+b,0],[2.4,4.9+b,0],[3.05,5.7+b*1.5,0]],[1.0,.72,.5],'pelo',.72);h=np.array([3.15,5.85+b*1.5,0])
    s.t([h+[-.25,.12,0],h+[.55,-.12,0],h+[1.25,-.62,0],h+[1.75,-.98,0]],[.5,.52,.36,.3],'pelo',.8);s.e(h+[1.75,-1.0,0],[.3,.26,.26],'pelo')
    for z in(-.24,.24):s.t([h+[-.12,.4,z],h+[-.2,1.0,z*1.2]],[.17,.02],'pelo');s.e(h+[.55,.12,z*1.62],[.12,.12,.09],'occhio')
    s.e(h+[1.95,-.95,.2],[.08,.08,.06],'nero')
    for i in range(9):
        q=i/8;p=np.array([lerp(3.0,1.35,q),lerp(6.2,4.75,q)+b,0]);w=.2*np.sin(g*2-i*.7);s.t([p,p+[-.45,.28+w,.05],p+[-1.05,.0+w*1.5,.1]],[.3,.26,.03],'crin',.6)
    for i in range(4):w=.35*np.sin(g*2-1-i*.5);s.t([[-2.35,4.15+b,0],[-3.1,4.35+w-.15*i,.08*i],[-4.0,3.6+w*1.4-.25*i,.1*i]],[.24,.3,.04],'crin',.7)
    for x,z,o,f in((1.5,.42,0,1),(1.5,-.42,.7,1),(-1.6,.45,3.0,0),(-1.6,-.45,3.7,0)):
        a=np.sin(g+o)*.95;k=max(0,np.cos(g+o))*1.35;hp=np.array([x,3.2+b,z]);kn=hp+[np.sin(a)*1.45,-np.cos(a)*1.45,0]
        a2=a-k*(1 if f else 1) if f else a-k;ft=kn+[np.sin(a2)*1.5,-np.cos(a2)*1.5,0]
        s.t([hp,lerp(hp,kn,.5),kn],[.62,.48,.29],'pelo');s.t([kn,lerp(kn,ft,.5),ft],[.29,.2,.2],'pelo');s.t([ft,ft+[.12,-.32,0]],[.25,.33],'zoc')
    return s
def dog(g,sit=0):
    s=Obj({**WH,'pelo':['#ffd08a','#e8a04c','#b06a28','#6a3a18'],'bianco':['#ffffff','#fdf0dc','#d8bca0','#94745c'],'lingua':['#ff8a94']*4});b=.08*np.sin(g*2)
    if sit:s.t([[-.7,.7,0],[-.1,1.3,0],[.45,2.0,0]],[.72,.74,.56],'pelo',.85);h=np.array([.75,2.85,0])
    else:s.t([[-1.25,1.55+b,0],[0,1.5+b,0],[1.1,1.7+b,0]],[.56,.62,.62],'pelo',.85);h=np.array([1.75,2.45+b,0])
    s.e(h-[.35,.75,0],[.5,.6,.5],'bianco');s.e(h,[.72,.64,.66],'pelo');s.e(h+[.62,-.2,0],[.46,.3,.34],'bianco');s.e(h+[1.0,-.08,0],[.14,.11,.13],'nero')
    for z in(-.36,.36):s.t([h+[-.12,.42,z],h+[-.2,1.05,z*1.1]],[.26,.03],'pelo');s.e(h+[.44,.14,z*.95],[.09,.11,.07],'nero')
    s.t([h+[.7,-.42,0],h+[.72,-.85,0]],[.13,.1],'lingua')
    c=np.array([-1.45,2.35+b,0]) if not sit else np.array([-1.15,1.6,0]);s.t([c+[np.cos(a)*.42,np.sin(a)*.42,0] for a in np.linspace(-2.2,2.4,9)],[.3,.34,.36,.36,.34,.3,.26,.2,.08],'pelo')
    for x,z,o in((1.0,.3,0),(1.0,-.3,.8),(-1.05,.3,3.1),(-1.05,-.3,3.9)):
        if sit:hp=np.array([.45 if x>0 else -.55,1.2 if x>0 else .5,z]);ft=np.array([.65 if x>0 else .15,.12,z])
        else:a=np.sin(g+o)*.95;hp=np.array([x,1.35+b,z]);ft=hp+[np.sin(a)*1.15,-np.cos(a)*1.15,0]
        s.t([hp,ft],[.34,.2],'pelo');s.e(ft+[.1,0,0],[.27,.16,.2],'bianco')
    return s
def shark():
    s=Obj({**WH,'pelle':['#a8c8e0','#5f87ac','#38587e','#1c3150'],'pancia':['#ffffff','#e6eef6','#a8b8cc','#66788e'],'bocca':['#c83a4a','#8a1c2c','#5a101c','#300810'],'dente':['#ffffff']*4})
    s.t([[-.6,-1,0],[-.7,2,0],[-.35,5,0],[.35,7.4,0],[1.1,9.2,0],[1.5,10.2,0]],[2.2,2.6,2.35,1.8,1.05,.12],'pelle',.85,16);s.t([[.4,-1,.25],[.55,2,.3],[.95,4.6,.3],[1.45,6.0,.25]],[1.9,2.2,1.75,.5],'pancia',.88,16)
    s.t([[1.0,8.6,.45],[1.35,7.4,.75],[1.5,6.3,.7],[1.55,5.7,.5]],[.12,.85,.8,.1],'bocca',.8,12)
    for i in range(7):y=8.4-i*.42;s.t([[1.95-i*.02-abs(i-3)*.12,y,1.05],[2.3-abs(i-3)*.14,y-.28,1.25]],[.2,.01],'dente');s.t([[.62+abs(i-3)*.1,y-.1,1.25],[.95+abs(i-3)*.06,y-.3,1.45]],[.2,.01],'dente')
    s.e([-.1,7.7,1.42],[.2,.2,.14],'nero');s.e([-.05,7.78,1.55],[.07,.07,.05],'white')
    s.t([[-2.5,3.6,0],[-3.6,4.3,0],[-4.6,3.6,0]],[1.2,.8,.05],'pelle',.3);s.t([[1.6,3.1,1.0],[2.9,2.3,1.6],[4.0,1.0,1.8]],[.9,.62,.05],'pelle',.4);return s
def parrot(f):
    s=Obj({**WH,'rosso':['#ff8a7a','#ee3a34','#a81c2a','#5e0e1c'],'giallo':['#ffe88a','#ffc52c','#c08418','#6e4810'],'blu':['#7ab8ff','#2f6fe0','#1e429c','#102258'],'becco':['#fff0c8','#e8c88a','#9a7a4a','#54402a']})
    s.t([[-1.1,2.2,0],[0,2.5,0],[1.0,3.0,0]],[.45,.72,.6],'rosso');s.e([1.35,3.5,0],[.62,.58,.56],'rosso');s.t([[1.8,3.62,0],[2.25,3.45,0],[2.35,3.05,0]],[.34,.24,.03],'becco')
    for z in(-.42,.42):s.e([1.55,3.62,z],[.19,.2,.12],'white');s.e([1.62,3.62,z*1.22],[.08,.09,.06],'nero')
    for i in range(3):s.t([[-1.0,2.15,-.15+i*.15],[-2.4,1.75-.12*i,-.2+i*.2],[-3.5,1.5-.3*i,-.2+i*.2]],[.26,.22,.05],('blu','rosso','giallo')[i],.5)
    a=[1.15,.45,-.35,-.8][f]
    for z in(1,-1):
        for i,(m,l) in enumerate((('rosso',1.5),('giallo',2.2),('blu',3.0))):s.t([[.35-i*.35,2.95,z*.45],[.1-i*.5,2.95+np.sin(a)*l*.55,z*(.5+np.cos(a)*l*.4)],[-.5-i*.62,2.95+np.sin(a)*l,z*(.5+np.cos(a)*l*.62)]],[.42,.42,.08],m,.35)
    return s
def car(f):
    s=Obj({**WH,'scocca':['#8affa8','#2fd06a','#168a48','#0a4a2c'],'striscia':['#fff48a','#ffd21f','#c48a14','#70480c'],'vetro':['#e8fbff','#7ad0f4','#3a7aac','#1c3e62'],'gomma':['#55525e','#26242c','#16141a','#0a090c'],'cerchio':['#ffffff','#c8ccd8','#80869c','#484c62'],'luce':['#fffbd0']*4})
    s.t([[-5.6,1.7,0],[-4.4,1.9,0],[-1,1.85,0],[2.4,1.75,0],[5.0,1.35,0],[6.2,1.0,0]],[1.0,1.35,1.4,1.35,1.05,.3],'scocca',1.35,14);s.t([[-2.8,2.9,0],[-1.6,3.7,0],[.4,3.65,0],[1.9,2.7,0]],[.3,1.0,.95,.2],'vetro',1.35,12)
    s.t([[-1.7,4.55,0],[.2,4.45,0]],[.25,.25],'scocca',3.2);s.t([[-5.9,3.3,-1.7],[-5.9,3.3,1.7]],[.42,.42],'striscia',.3);
    for z in(-1.1,1.1):s.t([[-5.4,2.4,z],[-5.8,3.3,z]],[.14,.14],'nero')
    s.t([[-4.8,2.0,1.72],[0,2.1,1.9],[4.6,1.5,1.42]],[.18,.2,.1],'striscia')
    for x in(-3.5,3.4):
        for z in(-1.55,1.55):
            P,T=tube([[x,1.05,z-.4],[x,1.05,z+.4]],1.08,16);s.solid(P,T,'gomma');s.e([x,1.05,z+.4*np.sign(z)],[1.05,1.05,.1],'gomma');s.e([x,1.05,z+.46*np.sign(z)],[.62,.62,.1],'cerchio')
            for k in range(5):a=k/5*6.28+f*.6;s.t([[x,1.05,z+.56*np.sign(z)],[x+.52*np.cos(a),1.05+.52*np.sin(a),z+.56*np.sign(z)]],[.09,.09],'nero')
    for z in(-.9,.9):s.e([5.75,1.45,z],[.3,.2,.26],'luce')
    return s
def burger():
    s=Obj({**WH,'pane':['#ffd894','#eba048','#b06422','#6a3614'],'carne':['#a8623c','#6e3820','#442013','#26110b'],'cacio':['#fff08a','#ffc92c','#d08c18','#80500e'],'insa':['#b8f07a','#62c440','#358428','#1a4a18'],'pomo':['#ff8a6a','#e83a2c','#9c1e20','#540e14'],'semi':['#fff8dc']*4})
    s.e([0,.75,0],[3.0,.85,3.0],'pane',10,22);P,T=tube([[0,1.2,0],[0,1.95,0]],3.2,22,1,(0,0,1));s.solid(P,T,'carne');s.e([0,1.95,0],[3.15,.28,3.15],'carne',8,22)
    n=8
    for k in range(n):a=k/n*6.28;s.t([[2.4*np.cos(a),2.2,2.4*np.sin(a)],[3.25*np.cos(a),2.05,3.25*np.sin(a)],[3.45*np.cos(a),1.45+.3*(k%2),3.45*np.sin(a)]],[.95,.75,.05],'cacio',.25)
    s.e([0,2.5,0],[3.1,.26,3.1],'pomo',8,22)
    for k in range(22):a=k/22*6.28;s.e([3.1*np.cos(a),2.8+.13*(k%2),3.1*np.sin(a)],[.62,.22,.62],'insa',6,8)
    s.e([0,3.2,0],[3.05,2.05,3.05],'pane',14,24);r=np.random.RandomState(2)
    for k in range(26):a=r.rand()*6.28;q=.25+r.rand()*.95;s.e([3.05*np.sin(q)*np.cos(a),3.2+2.05*np.cos(q),3.05*np.sin(q)*np.sin(a)],[.19,.1,.12],'semi',5,6)
    return s
def bomb():
    s=Obj({**WH,'ferro':['#8a84a4','#3a364a','#211e2c','#100e16'],'miccia':['#ffe0a0','#d8a048','#946024','#523214'],'teschio':['#ffffff','#f0ecf8','#b0a8c4','#6a6288']})
    s.e([0,3,0],[3,3,3],'ferro',18,26);s.t([[0,5.7,0],[0,6.5,0]],[.85,.85],'ferro');s.e([0,6.5,0],[.85,.1,.85],'ferro');s.t([[0,6.4,0],[.3,7.2,0],[1.0,7.7,0],[1.6,7.5,0]],[.16]*4,'miccia')
    s.e([.5,3.4,2.75],[1.05,.95,.35],'teschio');s.e([.5,2.55,2.75],[.62,.45,.3],'teschio')
    for x in(.1,.92):s.e([x,3.4,3.08],[.27,.3,.12],'nero')
    for x in(.25,.5,.75):s.t([[x,2.65,3.02],[x,2.25,3.02]],[.06,.06],'nero')
    return s
def meteor():
    s=Obj({**WH,'roccia':['#ffb0e0','#b05a90','#6a3060','#381838'],'lava':['#ffffff','#ffd0f4','#ff8fd8','#c050a0']});s.e([0,2,0],[2,2,2],'roccia',14,18);r=np.random.RandomState(5)
    for k in range(16):d=unit(r.randn(3));s.e(np.array([0,2,0])+d*1.75,[.55,.5,.55],'roccia' if k%3 else 'lava',7,9)
    return s
def fish():
    s=Obj(dict(PM,**WH));s.t([[-1.4,0,0],[-.8,0,0],[.3,0,0],[1.5,0,0],[2.2,0,0],[2.6,0,0]],[.12,.35,.8,.78,.45,.08],'pesce',.5,12);s.solid([[-1.2,0,0],[-2.2,.9,0],[-2.2,-.9,0]],[(0,1,2)],'pesce2');s.solid([[0,.7,0],[1.3,1.35,0],[1.4,.6,0]],[(0,1,2)],'pesce2')
    for z in(-.38,.38):s.e([1.9,.14,z],[.2,.2,.1],'white');s.e([1.95,.14,z*1.25],[.09,.09,.06],'nero')
    return s
def shoe_():
    s=Obj({**WH,'oro':['#fff4a8','#ffc92c','#c08418','#6a4410']});s.t([[np.cos(a)*1.5,np.sin(a)*1.7+2,0] for a in np.linspace(-1.05,4.2,18)],.46,'oro',.7,9)
    for a in(-.6,0,.6,2.5,3.1,3.75):s.e([np.cos(a)*1.5,np.sin(a)*1.7+2,.32],[.13,.13,.1],'nero',5,7)
    return s
def ball(f):
    s=Obj({**WH,'cuoio':['#ffffff','#eceaf4','#a8a4bc','#646078']});R_=rotax([.4,.2,1],f*.35);s.e([0,1.5,0],[1.5]*3,'cuoio',16,22);ph=(1+5**.5)/2
    for v in[(0,a,b*ph) for a in(-1,1) for b in(-1,1)]+[(a,b*ph,0) for a in(-1,1) for b in(-1,1)]+[(b*ph,0,a) for a in(-1,1) for b in(-1,1)]:
        d=R_@unit(np.array(v,float));u=unit(np.cross(d,[.3,.5,.8]));w=np.cross(d,u);c=np.array([0,1.5,0]);P=[c+d*1.52]+[c+unit(d+(u*np.cos(a)+w*np.sin(a))*.36)*1.53 for a in np.arange(5)/5*6.283];s.solid(P,[(0,i+1,(i+1)%5+1) for i in range(5)],'nero')
    return s
def speaker(b):
    s=Obj({**WH,'cassa':['#6a6484','#322e42','#1c1926','#0e0c14'],'cono':['#a8a2bc','#6a6480','#3a3648','#1c1a26'],'giallo':['#fff48a','#ffd51f','#bf8d14','#6e4e0c']})
    P=[[x,y,z] for x in(-1.7,1.7) for y in(0,6.6) for z in(-1.3,1.3)];s.solid([P[i] for q in((1,5,7,3),(4,0,2,6),(3,7,6,2),(0,1,3,2),(5,4,6,7)) for i in q],[t for k in range(5) for t in((k*4,k*4+1,k*4+2),(k*4,k*4+2,k*4+3))],'cassa')
    for y,r in((1.95,1.35),(4.75,1.1)):
        a=np.linspace(0,2*np.pi,22);T_=tube([[np.cos(t)*r,y+np.sin(t)*r,1.34] for t in a],.17,7,1,(0,0,1));s.solid(T_[0],T_[1],'giallo');s.e([0,y,1.32],[r*.93,r*.93,.1+b*.14],'cono');s.e([0,y,1.42+b*.25],[r*.42,r*.42,.3],'cassa')
    return s
if __name__=='__main__':
    BR=(['#e0a068','#a8683a','#6a3a22','#361c14'],['#5a3a30','#36201c','#1c100e','#0e0808']);WHt=(['#ffffff','#dcd6d8','#9c94a8','#5a5268'],['#a8a0b0','#746c80','#46404e','#262230']);BK=(['#7a6470','#44343c','#261c24','#120c12'],['#3a2c36','#201820','#120c12','#080508'])
    PX8=7.7;items={}
    for n,(a,b) in dict(horse0=BR,horse1=WHt,horse2=BK).items():items[n]=[horse(g,a,b).out(PX8*1.5,170,130,yaw=14) for g in np.arange(8)/8*2*np.pi]
    items['dog']=[dog(g).out(PX8*1.35,90,70,yaw=16) for g in np.arange(8)/8*2*np.pi];items['dogsit']=[dog(0,1).out(PX8*1.35,90,70,yaw=16)]
    items['shark']=[shark().out(PX8*2.05,240,215,yaw=8)];items['parrot']=[parrot(i).out(PX8*1.1,90,80,yaw=20) for i in(0,1,2,3)];items['car']=[car(i).out(PX8*1.75,220,110,yaw=16,pitch=0) for i in range(3)]
    items['burger']=[burger().out(PX8*.72,60,50,pitch=14)];items['bigburger']=[burger().out(PX8*3.6,220,180,pitch=14)];items['bomb']=[bomb().out(PX8*1.55,90,110)];items['meteor']=[meteor().out(PX8*1.35,70,60)];items['bigmeteor']=[meteor().out(PX8*2.5,110,100)]
    items['speaker']=[speaker(i).out(PX8*1.25,70,80,yaw=20) for i in(0,1)];items['fish']=[fish().out(PX8*1.1,70,40)];items['shoe']=[shoe_().out(PX8*.95,50,50)];items['ball']=[ball(i).out(PX8*.95,40,40) for i in range(6)];items['ghorse']=None
    del items['ghorse'];o={};ims=[]
    for k,L in items.items():
        o[k]=[]
        for im,x,y in L:ims.append(im);o[k].append([0,0,im.shape[1],im.shape[0],x,y,len(ims)-1])
    od=sorted(range(len(ims)),key=lambda i:-ims[i].shape[0]);AW=900;x=y=h=0;pos={}
    for i in od:
        hh,ww=ims[i].shape[:2]
        if x+ww>AW:x=0;y+=h+1;h=0
        pos[i]=(x,y);x+=ww+1;h=max(h,hh)
    S=np.zeros((y+h,AW,4),'u1')
    for i,im in enumerate(ims):a,b=pos[i];S[b:b+im.shape[0],a:a+im.shape[1]]=im
    for L in o.values():
        for r in L:r[0],r[1]=pos[r.pop()];r[:]=[int(v) for v in r]
    b=io.BytesIO();Image.fromarray(S).quantize(256,method=2,dither=0).save(b,'PNG');json.dump({'png':base64.b64encode(b.getvalue()).decode(),'o':o},open('/home/claude/game/objs.json','w'),separators=(',',':'));print(len(b.getvalue())//1024,'KB',S.shape)
    bg=np.full((*S.shape[:2],3),(150,110,130));m=S[...,3]>0;bg[m]=S[...,:3][m];cv2.imwrite('/tmp/o.png',cv2.resize(bg[...,::-1].astype('u1'),None,fx=2,fy=2,interpolation=0))
