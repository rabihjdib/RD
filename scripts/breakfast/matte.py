import onnxruntime as ort,cv2,numpy as np,sys
n=sys.argv[1];s=ort.InferenceSession('rvm.onnx');rec=[np.zeros((1,1,1,1),np.float32)]*4
c=cv2.VideoCapture(f'v/{n}.mp4');T=int(sys.argv[2]);out=[]
for i in range(T):
  ok,f=c.read()
  if not ok:break
  x=cv2.resize(f,(720,1280),interpolation=cv2.INTER_AREA)[:,:,::-1].transpose(2,0,1)[None].astype(np.float32)/255
  _,p,*rec=s.run(None,{'src':x,'r1i':rec[0],'r2i':rec[1],'r3i':rec[2],'r4i':rec[3],'downsample_ratio':np.array([.5],np.float32)})
  out.append((p[0,0]*255).astype(np.uint8))
np.save(f'm{n}.npy',np.stack(out));print(n,len(out))
