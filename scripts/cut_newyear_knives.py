import cv2,numpy as np
U=cv2.imread('trio_up.png').astype(np.float32);M=cv2.imread('trio_mask.png',0).astype(np.float32)/255
print(U.shape)
# source px -> up px : (x-140)*2,(y-290)*2
K={'chef':((157,1213),(633,303)),'kiritsuke':((438,1211),(832,337)),'petty':((622,1205),(966,532))}
n,lab,st,ce=cv2.connectedComponentsWithStats((M>.35).astype(np.uint8))
# matte: soft edge from isnet sharpened, then whiteness removal along border
ink=np.clip((250-U.min(2))/70,0,1)
A=np.clip((M-.35)/.4,0,1)
core=cv2.erode((M>.5).astype(np.uint8),np.ones((11,11)))
A=np.where(core>0,1,A*ink)
for k,(tip,butt) in K.items():
    t=np.array([(tip[0]-140)*2,(tip[1]-290)*2],float);b=np.array([(butt[0]-140)*2,(butt[1]-290)*2],float)
    d=b-t;L=np.hypot(*d);ang=np.degrees(np.arctan2(d[0],-d[1]))
    # component: nearest to middle of blade
    mid=t+d*.35; s=lab[int(mid[1])-60:int(mid[1])+60,int(mid[0])-60:int(mid[0])+60];s=s[s>0];c=np.bincount(s).argmax()
    sel=cv2.dilate((lab==c).astype(np.uint8),np.ones((9,9)))
    rgba=np.dstack([U,A*sel*255])
    W,H=700,int(L)+80
    R=cv2.getRotationMatrix2D((float(t[0]),float(t[1])),ang,1.0); R[0,2]+=W/2-t[0];R[1,2]+=H-30-t[1]
    wu=cv2.warpAffine(U,R,(W,H),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)).clip(0,255)
    wa=cv2.warpAffine((A*sel).astype(np.float32),R,(W,H)).clip(0,1)
    ys=np.where((wa>.5).any(1))[0];lf=np.full(H,np.nan);rt=np.full(H,np.nan)
    for y in ys:
        q=np.where(wa[y]>.5)[0];lf[y]=q[0];rt[y]=q[-1]
    heel=int(H*{'chef':.40,'kiritsuke':.41,'petty':.44}[k]);hr=heel+int(np.nanargmax(rt[heel-60:heel+60]))-60+30
    tipy=H-30
    P=[(y,rt[y]) for y in range(hr,ys.max()+1) if rt[y]==rt[y]]+[(tipy,W/2)]
    hull=[]
    for p in sorted(P):
        while len(hull)>1 and (hull[-1][0]-hull[-2][0])*(p[1]-hull[-2][1])-(hull[-1][1]-hull[-2][1])*(p[0]-hull[-2][0])>=0: hull.pop()
        hull.append(p)
    hy,hx=zip(*hull);yy=np.arange(hr,tipy);R_=np.interp(yy,hy,hx)-1.5
    L_=np.interp(yy,ys,cv2.GaussianBlur(np.array([lf[y] for y in ys],np.float32)[:,None],(1,9),0)[:,0])+1
    j=int(H*{'chef':.74,'kiritsuke':.97,'petty':.78}[k])-hr;ch=np.interp(yy,[yy[j],tipy],[L_[j],W/2]);L_=np.where(yy>yy[j],np.minimum(L_,ch),L_)
    L_=np.minimum(L_,R_)
    poly=np.array(list(zip(R_*16,yy*16.))+list(zip(L_[::-1]*16,yy[::-1]*16.)),np.int32)
    f=np.zeros((H,W),np.uint8);cv2.fillPoly(f,[poly],255,cv2.LINE_AA,4)
    al=wa.copy();al[hr:]=f[hr:]/255.
    # close holes above the heel
    al=np.maximum(al,cv2.erode(cv2.morphologyEx((wa>.5).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25))),np.ones((5,5))).astype(np.float32)*(np.arange(H)<hr-40)[:,None])
    # darken near-white fringe pixels that are paper, not steel
    edge=cv2.erode((al>.5).astype(np.uint8),np.ones((9,9)))==0
    wu=np.where((edge&(wu.min(2)>200))[...,None],wu*.62,wu)
    o=np.dstack([wu,al*255]);a=o[...,3:]
    # edge decontaminate: pull bright fringe to interior colour
    er=cv2.erode((a[...,0]>250).astype(np.uint8),np.ones((5,5)))
    _,idx=cv2.distanceTransformWithLabels(1-er,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.nonzero(er);lut=np.zeros((idx.max()+1,3));lut[idx[ys,xs]]=o[ys,xs,:3]
    o[...,:3]=np.where((er>0)[...,None],o[...,:3],lut[idx])
    print(k,W,H,'L',L,'ang',ang,'comp',c)
    cv2.imwrite(f'/home/user/RD/public/newyear/{k}.png',o.astype(np.uint8))
# steel texture for the 2026 digits + noise tile
r=np.random.default_rng(1);g=lambda s,sx,sy:(lambda n:n/n.std())(cv2.GaussianBlur(r.standard_normal((1920,1080)).astype(np.float32),(0,0),sx,sigmaY=sy))
v=104+13*g(0,60,60)+8*g(0,40,.7)+7*g(0,3,3)+9*g(0,.6,.6)
im=np.dstack([v*.98,v,v*1.0])
rust=np.clip((g(0,50,70)+.7*g(0,9,9)+.35*g(0,1.5,1.5)-1.35)/.5,0,1)[...,None]*.75
im=im*(1-rust)+np.dstack([34+8*g(0,2,2),66+18*g(0,2,2),118+28*g(0,2,2)])*rust
im=im.astype(np.float32).copy()
for _ in range(90):
    x,y=r.uniform(0,1080),r.uniform(0,1920);a=r.normal(.5,.5);l=r.uniform(40,260);c=float(r.choice([60,150,170]))
    cv2.line(im,(int(x),int(y)),(int(x+l*np.cos(a)),int(y+l*np.sin(a))),(c,c,c),1,cv2.LINE_AA)
cv2.imwrite('/home/user/RD/public/newyear/steel.jpg',np.clip(im,0,255).astype(np.uint8),[1,88])
nz=np.clip(128+42*r.standard_normal((512,512)),0,255);cv2.imwrite('/home/user/RD/public/newyear/grain.png',nz.astype(np.uint8))
