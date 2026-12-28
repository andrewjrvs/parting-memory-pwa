import sys
import numpy as np
from glb import Glb
g=Glb(sys.argv[1]);j=g.j
print('size',g.size,'generator',j['asset'].get('generator'),'extensions',j.get('extensionsUsed'))
print('scenes',j.get('scenes'),'skins',len(j.get('skins',[])),'animations',[a.get('name') for a in j.get('animations',[])])
for i,nd in enumerate(j['nodes']):print(' node',i,{k:v for k,v in nd.items() if k!='children'},'children',nd.get('children'))
for mi,m in enumerate(j['meshes']):
    for p in m['primitives']:
        pos=g.raw(p['attributes']['POSITION']).astype('f8');tris=j['accessors'][p['indices']]['count']//3 if 'indices' in p else len(pos)//3
        print('mesh',mi,m.get('name'),'verts',len(pos),'triangles',tris,'attrs',list(p['attributes']))
        print('  min',np.round(pos.min(0),3),'max',np.round(pos.max(0),3),'size',np.round(pos.max(0)-pos.min(0),3),'centre',np.round((pos.max(0)+pos.min(0))/2,3))
        # where is the bulk along the longest axis, to find the grip end and the barrel end
        ax=int(np.argmax(pos.max(0)-pos.min(0)));lo,hi=pos[:,ax].min(),pos[:,ax].max();print('  longest axis','XYZ'[ax])
        for k in range(5):
            a0=lo+(hi-lo)*k/5;a1=lo+(hi-lo)*(k+1)/5;s=pos[(pos[:,ax]>=a0)&(pos[:,ax]<=a1)]
            if len(s):print('   slice %.3f..%.3f'%(a0,a1),'verts',len(s),'other-axes min',np.round(s.min(0),3),'max',np.round(s.max(0),3))
print('materials',[(m.get('name'),list(m.keys())) for m in j.get('materials',[])])
print('images',[(i.get('mimeType'),j['bufferViews'][i['bufferView']]['byteLength']) for i in j.get('images',[])])
