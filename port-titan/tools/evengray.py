# Takes the tint out of gray cloth and armor in a model's own picture, so that one uniform is the same gray on everybody. Strong colors stay.
#   python3 evengray.py in.glb out.glb [how colorful still counts as gray, 0 to 1, default .22]
import sys,numpy as np
from glb import Glb
src,dst=sys.argv[1:3];T=float(sys.argv[3]) if len(sys.argv)>3 else .22
g=Glb(src);i=g.color()
a=np.asarray(g.picture(i)).astype('f4');mx=a.max(2);s=(mx-a.min(2))/np.maximum(mx,1)
m=np.clip((T+.06-s)/.06,0,1)[...,None]*.85;lum=(a@np.array([.3,.59,.11],'f4'))[...,None]*np.array([.985,1,1.02],'f4');out=np.round(a*(1-m)+lum*m).clip(0,255).astype('u1')
g.repaint(i,out);g.save(dst)
print('share taken as gray',round(float((m>.4).mean()),3))
