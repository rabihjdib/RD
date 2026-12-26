import cv2,numpy as np,sys,os
def track(gr,masks,ref,static):
  o=cv2.ORB_create(5000);k,d=o.detectAndCompute(gr[ref],static);H=[]
  for i,g in enumerate(gr):
    k2,d2=o.detectAndCompute(g,None);ma=cv2.BFMatcher(cv2.NORM_HAMMING,True).match(d,d2)
    A=np.float32([k[x.queryIdx].pt for x in ma]);B=np.float32([k2[x.trainIdx].pt for x in ma])
    ok=[masks[i][int(min(b[1]//2,1279)),int(min(b[0]//2,719))]<10 for b in B];A=A[ok];B=B[ok]
    h,inl=cv2.estimateAffine2D(A,B,ransacReprojThreshold=2.5,maxIters=5000);H.append(h)
  H=np.array(H);w=np.array([1,2,3,2,1.])/9;P=np.pad(H,((2,2),(0,0),(0,0)),'edge')
  return np.stack([(P[i:i+5]*w[:,None,None]).sum(0) for i in range(len(H))])
def run(n,cnt,ref,plate,pm,static,feather,spill=False):
  fr=[cv2.imread(f'f/{n}/{i+1:03d}.png') for i in range(cnt)];M=np.load(f'm66{n}.npy')
  H=track([cv2.cvtColor(f,6) for f in fr],M,ref,static);print(n,H[0].round(3).tolist(),H[-1].round(3).tolist())
  os.makedirs(f'c/{n}',exist_ok=True)
  rng=np.random.default_rng(1)
  for i,f in enumerate(fr):
    p=cv2.warpAffine(plate,H[i],(1440,2560),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    a=cv2.warpAffine(pm,H[i],(1440,2560),borderMode=cv2.BORDER_REPLICATE)
    a=cv2.GaussianBlur(a,(feather,feather),0).astype(np.float32)/255
    t=cv2.resize(M[i],(1440,2560),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    a=(a*(1-np.clip((t-.03)/.75,0,1)))[...,None]
    if spill:
      f=f.astype(np.float32);inner=cv2.erode(t,np.ones((61,61),np.uint8));Y=f.max(2)
      z=np.zeros(t.shape,np.float32);z[560:900,930:1330]=1;z=cv2.GaussianBlur(z,(61,61),0)
      q=z*(1-inner)*np.clip((150-Y)/40,0,1);lim=np.maximum(f[...,0],f[...,1])*1.02
      f[...,2]=f[...,2]*(1-q)+np.minimum(f[...,2],lim)*q
    g=cv2.GaussianBlur(rng.normal(0,2.2,(2560,1440)).astype(np.float32),(3,3),0)[...,None]
    cv2.imwrite(f'c/{n}/{i+1:03d}.png',np.clip(f*(1-a)+(p+g)*a,0,255).astype(np.uint8),[cv2.IMWRITE_PNG_COMPRESSION,1])
