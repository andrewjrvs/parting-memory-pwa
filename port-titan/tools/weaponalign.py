# Turns a weapon .glb so that it lies the way glbweapon.py expects: longest side along X, next longest up Y, centered.
# The file must have plain float positions and normals and one mesh (tripo_unpack.mjs makes such a file).
# usage: weaponalign.py in.glb out.glb flipX flipY [snap [degrees]]
# flipX and flipY are 1 or -1, whichever puts the muzzle or point at -X and the top at +Y: look at the result and run it again if needed.
# snap: any word keeps to the file's own axes, for a model that is already straight. degrees: a last turn about Z.
import sys,json,struct
import numpy as np
src,dst,flipx,flipy=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
raw=bytearray(open(src,'rb').read());n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);off=20+n+8
def view(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];assert not v.get('byteStride') or v['byteStride']==12
    return np.frombuffer(raw,'<f4',a['count']*3,off+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,3),a
p=j['meshes'][0]['primitives'][0]['attributes'];P,ap=view(p['POSITION']);N,an=view(p['NORMAL'])
Q=P.astype('f8');c=Q.mean(0);w,E=np.linalg.eigh(np.cov((Q-c).T));x=E[:,2];y=E[:,1]
if len(sys.argv)>5:
    k=np.abs(x).argmax();x=np.eye(3)[k]*np.sign(x[k]);y[k]=0;m=np.abs(y).argmax();y=np.eye(3)[m]*np.sign(y[m])
x=x*flipx;y=y*flipy;z=np.cross(x,y);M=np.stack([x,y,z])
A=((Q-c)@M.T);t=np.radians(float(sys.argv[6])) if len(sys.argv)>6 else 0;RZ=np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]]);A=A@RZ.T;M=RZ@M;B=N@M.T;mid=(A.max(0)+A.min(0))/2;A-=mid
def put(i,arr):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=off+v.get('byteOffset',0)+a.get('byteOffset',0);raw[o:o+arr.size*4]=arr.astype('<f4').tobytes()
put(p['POSITION'],A);put(p['NORMAL'],B);print(dst,A.min(0).round(3),A.max(0).round(3));open(dst,'wb').write(raw)
