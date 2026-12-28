# Moves the gray levels of a model's own picture, so that pale cloth gets lighter and dark armor darker. Strong colors stay.
#   python3 graylevels.py in.glb out.glb 0,30,56,98,152,190,222,255     the new levels for 0, 40, 80, 110, 135, 165, 200 and 255
# Without the levels it only prints how the picture's grays are spread (5th to 95th percentile), to compare two models.
import sys,numpy as np
from glb import Glb
src,dst=sys.argv[1:3]
g=Glb(src);i=g.j['images'][0]
a=np.asarray(g.picture(i)).astype('f4');mx=a.max(2);s=(mx-a.min(2))/np.maximum(mx,1);gray=s<.2
print('gray levels',np.percentile(mx[gray],[5,15,25,35,45,55,65,75,85,95]))
if len(sys.argv)>3:
    xs=[0,40,80,110,135,165,200,255];ys=[float(k) for k in sys.argv[3].split(',')]
    k=np.interp(mx,xs,ys)/np.maximum(mx,1);m=np.clip((.26-s)/.08,0,1);out=(a*(1-m+m*k)[...,None]).clip(0,255).astype('u1')
    g.repaint(i,out,93);g.save(dst)
