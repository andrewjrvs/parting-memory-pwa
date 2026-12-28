# Shrinks a rigged .glb and writes it as one self-contained glTF JSON file. -size 2048 keeps a larger colour picture.
# -keep leaves the pictures as they are, for a model that was made this small before.
import sys,base64
import numpy as np
from glb import Glb,Pack,small_pictures,write_json
def convert(src,dst):
    g=Glb(src);j,read=g.j,g.raw;P=Pack();put=P.put
    quant=False
    for m in j['meshes']:
        for p in m['primitives']:
            A=p['attributes'];N={}
            pos=read(A['POSITION']).astype('<f4');N['POSITION']=put(pos,'VEC3',34962,minmax=True)
            if 'NORMAL' in A:
                nr=read(A['NORMAL']).astype('f8');nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-9)
                q=np.zeros((len(nr),4),'i1');q[:,:3]=np.round(nr*127).astype('i1');N['NORMAL']=put(q,'VEC3',34962,norm=True,stride=4);quant=True
            if 'TEXCOORD_0' in A:
                uv=g.rd(A['TEXCOORD_0'])
                if uv.min()>=0 and uv.max()<=1:N['TEXCOORD_0']=put(np.round(uv*65535).astype('<u2'),'VEC2',34962,norm=True)
                else:N['TEXCOORD_0']=put(uv.astype('<f4'),'VEC2',34962)
            if 'JOINTS_0' in A:
                jn=read(A['JOINTS_0']);N['JOINTS_0']=put(jn.astype('u1') if jn.max()<256 else jn.astype('<u2'),'VEC4',34962)
            if 'WEIGHTS_0' in A:
                w=read(A['WEIGHTS_0']).astype('f8');w/=np.maximum(w.sum(axis=1,keepdims=True),1e-9);q=np.round(w*255).astype('i4')
                d=255-q.sum(axis=1);q[np.arange(len(q)),q.argmax(axis=1)]+=d;N['WEIGHTS_0']=put(q.astype('u1'),'VEC4',34962,norm=True)
            for k in A:
                if k not in N:raise SystemExit('unhandled attribute '+k)
            p['attributes']=N
            if 'indices' in p:p['indices']=P.corners(read(p['indices']).reshape(-1))
    for s in j.get('skins',[]):
        if 'inverseBindMatrices' in s:s['inverseBindMatrices']=put(read(s['inverseBindMatrices']).astype('<f4'),'MAT4')
    nodes=j['nodes'];rest={'translation':[0,0,0],'scale':[1,1,1],'rotation':[0,0,0,1]};dropped=kept=0
    for an in j.get('animations',[]):
        ch2=[];sm2=[]
        for c in an['channels']:
            s=an['samplers'][c['sampler']];path=c['target']['path'];t=read(s['input']).astype('<f4');v=read(s['output']).astype('<f4');node=nodes[c['target']['node']]
            if s.get('interpolation','LINEAR')!='LINEAR':
                pass
            else:
                const=float(np.abs(v-v[0]).max())<1e-5
                if const and path in rest:
                    r=np.array(node.get(path,rest[path]),'f4')
                    if float(np.abs(v[0]-r).max())<1e-4:dropped+=1;continue
                    t=t[[0,-1]];v=v[[0,-1]]
                elif t[-1,0]-t[0,0]>4 and len(t)>8:
                    idx=list(range(0,len(t),2))
                    if idx[-1]!=len(t)-1:idx.append(len(t)-1)
                    t=t[idx];v=v[idx]
            kept+=1
            ns={'input':put(t,'SCALAR',minmax=True,once=True),'output':put(v,{1:'SCALAR',3:'VEC3',4:'VEC4'}[v.shape[1]]),'interpolation':s.get('interpolation','LINEAR')}
            sm2.append(ns);ch2.append({'sampler':len(sm2)-1,'target':c['target']})
        an['channels']=ch2;an['samplers']=sm2
    big=int(sys.argv[sys.argv.index('-size')+1]) if '-size' in sys.argv else 1024
    if '-keep' in sys.argv:j['images']=[{'uri':'data:'+im['mimeType']+';base64,'+base64.b64encode(g.bytes_of(im['bufferView'])).decode()} for im in j.get('images',[])]
    elif j.get('images'):j['images']=small_pictures(g,{'color':(big,86),'normal':(1024,84),'rough':(512,80)})
    j['bufferViews']=P.views;j['accessors']=P.accs
    if quant:j['extensionsUsed']=sorted(set(j.get('extensionsUsed',[])+['KHR_mesh_quantization']));j['extensionsRequired']=sorted(set(j.get('extensionsRequired',[])+['KHR_mesh_quantization']))
    n=write_json(dst,j,P.buf)
    print(src.split('/')[-1],g.size,'->',n,'bin',len(P.buf),'channels kept',kept,'dropped',dropped)
if __name__=='__main__':convert(sys.argv[1],sys.argv[2])
