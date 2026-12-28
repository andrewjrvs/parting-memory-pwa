# Paints a model's whole picture in shades of one color, keeping its light and dark. Made for the Holo captain, whose face came out in skin tones.
#   python3 onehue.py in.glb out.glb [r g b, default 150 50 235]
import sys,numpy as np
from glb import Glb
src,dst=sys.argv[1:3];C=np.array([float(k) for k in sys.argv[3:6]] or [150,50,235],'f4')
g=Glb(src);i=g.color()
a=np.asarray(g.picture(i)).astype('f4');lum=(a@np.array([.3,.59,.11],'f4'))/np.median(a@np.array([.3,.59,.11],'f4'));lum=np.clip(lum,.25,1.6)[...,None]
out=np.where(lum<=1,C*lum,C+(255-C)*(lum-1)*.6).clip(0,255).astype('u1')
g.repaint(i,out);g.save(dst)
