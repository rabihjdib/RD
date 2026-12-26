from lam import *
import comp
def mk(n,ref,dx=0,dy=0):
  a=cv2.imread(f'f/{n}/{ref+1:03d}.png');mt=cv2.resize(np.load(f'm66{n}.npy')[ref],(1440,2560))
  X,Y=850+dx,700+dy;x1=min(X+590,1440)
  box=np.zeros(a.shape[:2],np.uint8);box[Y+165:Y+385,X+145:X+300]=255
  t=(red(a,25,50)>.3).astype(np.uint8)*255&box&(mt<60).astype(np.uint8)*255
  t=cv2.morphologyEx(t,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));t=cv2.dilate(t,np.ones((11,11),np.uint8))
  P=np.array([(95,398),(150,365),(195,330),(240,300),(290,275),(350,280),(400,330),(400,430),(300,470),(255,450),(180,490),(140,482),(135,455),(100,440)])+[X,Y]
  cv2.fillPoly(t,[P.astype(np.int32)],255)
  p=cv2.dilate((mt>20).astype(np.uint8)*255,np.ones((25,25),np.uint8));mm=t|p
  s=np.s_[Y:Y+650,X:x1];o=a.copy();o[s]=lama(a[s],mm[s]);return a,o,t,s
if __name__=='__main__':
  a,o,t,s=mk('14',164)
  st=np.zeros((2560,1440),np.uint8);st[200:1100,100:1100]=255
  cv2.imwrite('p14.jpg',np.hstack([a[s],o[s],cv2.cvtColor(t,8)[s]]))
  comp.run('14',176,164,o,t,st,9)
