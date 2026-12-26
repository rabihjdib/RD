import torch,cv2,numpy as np
torch.set_num_threads(3)
M=torch.jit.load('lama.pt',map_location='cpu').eval()
def lama(img,mask,scale=1.0):
  h,w=img.shape[:2];W=int(round(w*scale/8))*8;H=int(round(h*scale/8))*8
  i=cv2.resize(img,(W,H),interpolation=cv2.INTER_AREA);m=(cv2.resize(mask,(W,H))>10).astype(np.float32)
  with torch.no_grad(): o=M(torch.from_numpy(i[:,:,::-1].copy()).permute(2,0,1)[None].float()/255,torch.from_numpy(m)[None,None])[0].permute(1,2,0).numpy()
  o=(np.clip(o,0,1)*255).astype(np.uint8)[:,:,::-1]
  return cv2.resize(o,(w,h),interpolation=cv2.INTER_CUBIC)
def red(img,lo=25,hi=60):
  b,g,r=[c.astype(np.float32) for c in cv2.split(cv2.GaussianBlur(img,(3,3),0))]
  return np.clip((r-np.maximum(b,g)*1.0-lo)/(hi-lo),0,1)
