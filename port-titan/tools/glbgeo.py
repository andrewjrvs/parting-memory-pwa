import sys,json,struct
import numpy as np
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
f=sys.argv[1];raw=open(f,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:]
print('size',len(raw),'generator',j['asset'].get('generator'),'extensions',j.get('extensionsUsed'))
print('scenes',j.get('scenes'),'skins',len(j.get('skins',[])),'animations',[a.get('name') for a in j.get('animations',[])])
for i,nd in enumerate(j['nodes']):print(' node',i,{k:v for k,v in nd.items() if k!='children'},'children',nd.get('children'))
bvs=j['bufferViews'];acc=j['accessors']
def read(i):
    a=acc[i];v=bvs[a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or sz*nc
    if st==sz*nc:return np.frombuffer(B,dt,a['count']*nc,off).reshape(a['count'],nc)
    return np.array([np.frombuffer(B,dt,nc,off+k*st) for k in range(a['count'])])
for mi,m in enumerate(j['meshes']):
    for p in m['primitives']:
        pos=read(p['attributes']['POSITION']).astype('f8');tris=acc[p['indices']]['count']//3 if 'indices' in p else len(pos)//3
        print('mesh',mi,m.get('name'),'verts',len(pos),'triangles',tris,'attrs',list(p['attributes']))
        print('  min',np.round(pos.min(0),3),'max',np.round(pos.max(0),3),'size',np.round(pos.max(0)-pos.min(0),3),'centre',np.round((pos.max(0)+pos.min(0))/2,3))
        # where is the bulk along the longest axis, to find the grip end and the barrel end
        ax=int(np.argmax(pos.max(0)-pos.min(0)));lo,hi=pos[:,ax].min(),pos[:,ax].max();print('  longest axis','XYZ'[ax])
        for k in range(5):
            a0=lo+(hi-lo)*k/5;a1=lo+(hi-lo)*(k+1)/5;s=pos[(pos[:,ax]>=a0)&(pos[:,ax]<=a1)]
            if len(s):print('   slice %.3f..%.3f'%(a0,a1),'verts',len(s),'other-axes min',np.round(s.min(0),3),'max',np.round(s.max(0),3))
print('materials',[(m.get('name'),list(m.keys())) for m in j.get('materials',[])])
print('images',[(i.get('mimeType'),bvs[i['bufferView']]['byteLength']) for i in j.get('images',[])])
