from lam import *
import comp
a=cv2.imread('f/20/030.png');mt=cv2.resize(np.load('m6620.npy')[29],(1440,2560))
roi=np.zeros(a.shape[:2],np.uint8);roi[0:735,790:1440]=255
h=(red(a,18,45)*(roi>0)*(mt<80)>.3).astype(np.uint8)*255;h=cv2.morphologyEx(h,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(h);h=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255
m=cv2.dilate(h,cv2.getStructuringElement(2,(110,110)));m[0:200,1000:1290]=255;m[620:860,960:1290]=255
cups=700 # below this keep LaMa's cup/shelf reconstruction
p=cv2.dilate((mt>20).astype(np.uint8)*255,np.ones((25,25),np.uint8));mm=m|p
o=a.copy();o[0:1000,500:1440]=lama(a[0:1000,500:1440],mm[0:1000,500:1440],.6)
# smooth wall fill (membrane) replacing LaMa's tinted wall
S=8;sm=cv2.resize(a[0:704],(180,88),interpolation=cv2.INTER_AREA).astype(np.float32)
hole=cv2.resize(cv2.dilate(mm,np.ones((9,9),np.uint8))[0:704],(180,88))>0
x=sm.copy();x[hole]=np.median(sm[30:60,100:112].reshape(-1,3),0)
for _ in range(12000):
  q=np.pad(x,((1,1),(1,1),(0,0)),'edge');av=(q[:-2,1:-1]+q[2:,1:-1]+q[1:-1,:-2]+q[1:-1,2:])/4;x[hole]=av[hole]
w=cv2.resize(x,(1440,704),interpolation=cv2.INTER_CUBIC)
ramp=np.clip((695-np.arange(704))/70,0,1)[:,None,None]
sel=(mm[0:704]>0)[...,None]*ramp;o[0:704]=np.clip(o[0:704]*(1-sel)+w*sel,0,255)
st=np.full((2560,1440),255,np.uint8);st[0:750,780:]=0
comp.run('20',58,29,o,m,st,81,spill=True)
