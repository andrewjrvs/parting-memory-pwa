# Bakes a rotation into a one-mesh .glb, for a generated ship that came out rolled: turnglb.py in.glb out.glb "[[1,0,0],[0,1,0],[0,0,1]]"
import sys,json,struct,numpy as np
src,dst=sys.argv[1:3];M=np.array(eval(sys.argv[3]),float)
r=open(src,'rb').read();n=struct.unpack('<I',r[12:16])[0];j=json.loads(r[20:20+n]);B=bytearray(r[20+n+8:]);A=j['meshes'][0]['primitives'][0]['attributes']
for k in('POSITION','NORMAL'):
    a=j['accessors'][A[k]];v=j['bufferViews'][a['bufferView']];assert not v.get('byteStride') or v['byteStride']==12
    o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.frombuffer(bytes(B[o:o+a['count']*12]),'<f4').reshape(-1,3)@M.T;B[o:o+a['count']*12]=x.astype('<f4').tobytes()
h=json.dumps(j).encode();h+=b' '*(-len(h)%4);open(dst,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(h)+8+len(B))+struct.pack('<I',len(h))+b'JSON'+h+struct.pack('<I',len(B))+b'BIN\0'+bytes(B))
