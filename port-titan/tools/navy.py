# Darkens bright blue skin to deep navy in a model's own picture and leaves teal, white and warm colours alone.
#   python3 navy.py in.glb out.glb [brightness of the blue parts, .75] [-teal]
# -pink turns stray pink marks navy (the male engineer's forearm). -teal also turns yellow and olive cloth dark teal (the male scientist's suit).
import sys,numpy as np
from glb import Glb
src,dst=sys.argv[1:3];A=[k for k in sys.argv[3:] if k not in('-teal','-pink')];K=float(A[0]) if A else .75
g=Glb(src);i=g.color()
im=g.picture(i);h=np.asarray(im.convert('HSV')).astype('f4');deg=h[...,0]*360/255;s=h[...,1]/255
# full effect between 212 and 262 degrees of hue, fading out towards teal (195) and purple (285), and for greys
m=np.clip((deg-198)/14,0,1)*np.clip((285-deg)/23,0,1)*np.clip((s-.25)/.2,0,1)
a=np.asarray(im).astype('f4');out=np.round(a*(1-m[...,None]*(1-K))).clip(0,255)
if '-teal' in sys.argv:
    y=np.clip((deg-40)/6,0,1)*np.clip((100-deg)/10,0,1)*np.clip((s-.3)/.15,0,1);lum=a@np.array([.3,.59,.11],'f4');out=out*(1-y[...,None])+y[...,None]*lum[...,None]*np.array([.12,.85,.95],'f4')
if '-pink' in sys.argv:
    y=np.clip((deg-280)/10,0,1)*np.clip((350-deg)/8,0,1)*np.clip((s-.25)/.15,0,1);out=out*(1-y[...,None])+y[...,None]*np.array([24,40,120],'f4')
out=out.clip(0,255).astype('u1')
g.repaint(i,out);g.save(dst)
print('share of the picture darkened',round(float((m>.5).mean()),3))
