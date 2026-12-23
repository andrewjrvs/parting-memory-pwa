# Turns a rigged .glb that faces +X, as Tripo's own exports do, to face +Z like the other characters. Without it the shared
# animations are laid on sideways. Bakes the turn into the mesh, the skin and the top bone. python3 turn.py in.glb out.glb
# Needs plain float data with one buffer view per attribute; run it before coat.py, hair.py and glbpack.py.
import sys,json,struct,numpy as np
src,dst=sys.argv[1:3];r=open(src,'rb').read();n=struct.unpack('<I',r[12:16])[0];j=json.loads(r[20:20+n]);B=bytearray(r[20+n+8:])
R=np.array([[0,0,-1.],[0,1,0],[1,0,0]]);R4=np.eye(4);R4[:3,:3]=R;H=2**-.5;RQ=(0,-H,0,H)
def edit(i,k,f):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];assert a['componentType']==5126 and v.get('byteStride',4*k)==4*k
    o=v.get('byteOffset',0)+a.get('byteOffset',0);x=f(np.frombuffer(bytes(B),'<f4',a['count']*k,o).reshape(-1,k).astype(float)).astype('<f4');B[o:o+x.nbytes]=x.tobytes()
    if 'min' in a:a['min']=x.min(0).tolist();a['max']=x.max(0).tolist()
done=set()
def once(i,k,f):
    if i not in done:done.add(i);edit(i,k,f)
for m in j['meshes']:
    for p in m['primitives']:
        for k in('POSITION','NORMAL'):once(p['attributes'][k],3,lambda x:x@R.T)
for s in j['skins']:once(s['inverseBindMatrices'],16,lambda x:np.einsum('nij,jk->nik',x.reshape(-1,4,4).transpose(0,2,1),R4.T).transpose(0,2,1).reshape(-1,16))
def mul(a,b):ax,ay,az,aw=a;bx,by,bz,bw=b;return[aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz]
J=set(j['skins'][0]['joints']);kid={c for i in J for c in j['nodes'][i].get('children',[])}
for i in J-kid:
    N=j['nodes'][i];assert 'matrix' not in N;N['translation']=(R@np.array(N.get('translation',[0,0,0]))).tolist();N['rotation']=mul(RQ,N.get('rotation',[0,0,0,1]))
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4);B+=b'\0'*(-len(B)%4)
open(dst,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(B))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(B),0x004E4942)+bytes(B))
