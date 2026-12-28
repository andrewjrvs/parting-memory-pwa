# Bakes a rotation into a one-mesh .glb, for a generated ship that came out rolled: turnglb.py in.glb out.glb "[[1,0,0],[0,1,0],[0,0,1]]"
import sys,numpy as np
from glb import Glb
src,dst=sys.argv[1:3];M=np.array(eval(sys.argv[3]),float)
g=Glb(src);A=g.j['meshes'][0]['primitives'][0]['attributes']
for k in('POSITION','NORMAL'):g.wr(A[k],g.rd(A[k])@M.T)
g.save(dst)
