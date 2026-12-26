"""Prepare the Cheese & Wine clips: select and retime frames, evening grade, shade behind the
words, drop the audio. `toast` also writes the couple cut out (toast-front.webm).

    python3 prep_cheesewine_clips.py toast|board|wine|laugh FOLDER_WITH_SOURCE_CLIPS

Run it where the output should go. Needs numpy, Pillow, onnxruntime, ffmpeg and, for `toast`,
seg.onnx in the working folder (u2net_human_seg.onnx from the rembg v0.0.0 release).
"""
import subprocess as sp,sys,numpy as np,glob
from PIL import Image,ImageFilter
U=sys.argv[2].rstrip('/')+'/'
W,H=1080,1920
def rd(k):
    f=glob.glob(U+k+'*.mp4')[0]
    b=sp.run(['ffmpeg','-v','error','-i',f,'-an','-vf',f'scale={W}:{H}:flags=lanczos,unsharp=5:5:0.7:5:5:0','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE,check=True).stdout
    return np.frombuffer(b,np.uint8).reshape(-1,H,W,3)
ramp=[]
n=62
for s in (2,4,6,8,10,10,10,9,8,6,4,3): n+=s; ramp.append(n)
SEG={'toast':('2161',list(range(14,108)),'top'),
 'board':('c552',list(range(20,62))+ramp+list(range(n+1,n+83)),'top'),
 'wine':('2161',list(range(116,210)),'bottom'),
 'laugh':('8372',list(range(46,120)),'bottom')}
name=sys.argv[1];k,idx,side=SEG[name]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);y=yy/H;x=xx/W
r=np.sqrt(((x-.5)/.75)**2+((y-.52)/.72)**2);vig=1-.42*np.clip((r-.5)/.6,0,1)**1.5
d=y if side=='top' else 1-y
sh=np.interp(d,[0,.16,.28,.46] if side=='top' else [0,.2,.32,.44],[.88,.76,.5,0] if side=='top' else [.66,.56,.42,0]).astype(np.float32)
# the board move only needs its shade once the server has left
def shade(i): return sh*(np.clip((i-40)/16,0,1) if name=='board' else 1)
if name=='toast': sh=np.interp(y,[0,.15,.25,.36],[.86,.76,.45,0]).astype(np.float32)
D=np.array([22,17,13],np.float32)
def grade(f,i,k=1):
    a=f.astype(np.float32)/255
    a=np.clip((a-.5)*1.1+.48,0,1)**1.06
    a*=np.array([1,.92,.81],np.float32)
    l=a.mean(2,keepdims=True);a=l+(a-l)*1.12
    a=np.clip(a,0,1)*255*vig[...,None]
    s=k*shade(i)[...,None];return np.clip(a*(1-s)+D*s,0,255).astype(np.uint8)
v=rd(k)
def enc(o,pf,extra): return sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt',pf,'-s',f'{W}x{H}','-r','30','-i','-']+extra+[o],stdin=sp.PIPE)
e=enc(name+'.mp4','rgb24',['-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','15'])
if name=='toast':
    import onnxruntime as ort
    so=ort.SessionOptions();so.intra_op_num_threads=3
    net=ort.InferenceSession('seg.onnx',so);inp=net.get_inputs()[0].name
    fg=enc('toast-front.webm','rgba',['-c:v','libvpx-vp9','-crf','24','-b:v','0','-deadline','realtime','-cpu-used','6','-row-mt','1','-pix_fmt','yuva420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'])
    prev=None
def src(i,n):
    f=v[n]
    if name!='toast': return f
    o=int(round(125*i/(len(idx)-1)));return np.concatenate([np.repeat(f[:1],o,0),f[:H-o]]) if o else f
for i,n in enumerate(idx):
    F=src(i,n)
    g=grade(F,i);e.stdin.write(g.tobytes())
    if name=='toast':
        t=np.asarray(Image.fromarray(F).resize((320,320),Image.LANCZOS)).astype(np.float32);t/=t.max()
        t=(t-[.485,.456,.406])/[.229,.224,.225]
        m=net.run(None,{inp:t.transpose(2,0,1)[None].astype(np.float32)})[0][0,0]
        m=(m-m.min())/(m.max()-m.min());prev=m if prev is None else .6*m+.4*prev
        a=np.asarray(Image.fromarray((prev*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)/255
        a=np.clip((a-.35)/.4,0,1)*np.clip((.38-y)/.05,0,1);g=grade(F,i,.45)
        fg.stdin.write(np.dstack([g,(a*255).astype(np.uint8)]).tobytes())
e.stdin.close();e.wait()
if name=='toast': fg.stdin.close();fg.wait()
print(name,len(idx))
