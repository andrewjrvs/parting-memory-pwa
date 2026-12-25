# Shrinks a rigged .glb and writes it as one self-contained glTF JSON file. -size 2048 keeps a larger colour picture.
import sys,json,struct,io,base64,hashlib
import numpy as np
from PIL import Image
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def convert(src,dst):
    raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n]);B=raw[20+n+8:]
    bvs=j['bufferViews'];acc=j['accessors']
    def read(i):
        a=acc[i];v=bvs[a['bufferView']];dt,sz=CT[a['componentType']];nc=NC[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or sz*nc
        if st==sz*nc:return np.frombuffer(B,dt,a['count']*nc,off).reshape(a['count'],nc).copy()
        out=np.zeros((a['count'],nc),dt)
        for k in range(a['count']):out[k]=np.frombuffer(B,dt,nc,off+k*st)
        return out
    buf=bytearray();nbv=[];nacc=[];cache={}
    def view(data,target=None,stride=None):
        while len(buf)%4:buf.append(0)
        v={'buffer':0,'byteOffset':len(buf),'byteLength':len(data)}
        if target:v['target']=target
        if stride:v['byteStride']=stride
        buf.extend(data);nbv.append(v);return len(nbv)-1
    def put(arr,ctype,typ,target=None,norm=False,minmax=False,count=None,stride=None,dedupe=False):
        data=arr.tobytes();key=(hashlib.md5(data).hexdigest(),ctype,typ) if dedupe else None
        if key and key in cache:return cache[key]
        a={'bufferView':view(data,target,stride),'componentType':ctype,'count':count if count is not None else len(arr),'type':typ}
        if norm:a['normalized']=True
        if minmax:a['min']=[float(x) for x in arr.min(axis=0)];a['max']=[float(x) for x in arr.max(axis=0)]
        nacc.append(a)
        if key:cache[key]=len(nacc)-1
        return len(nacc)-1
    quant=False
    for m in j['meshes']:
        for p in m['primitives']:
            A=p['attributes'];N={}
            pos=read(A['POSITION']).astype('<f4');N['POSITION']=put(pos,5126,'VEC3',34962,minmax=True)
            if 'NORMAL' in A:
                nr=read(A['NORMAL']).astype('f8');nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-9)
                q=np.zeros((len(nr),4),'i1');q[:,:3]=np.round(nr*127).astype('i1');N['NORMAL']=put(q,5120,'VEC3',34962,norm=True,stride=4);quant=True
            if 'TEXCOORD_0' in A:
                uv=read(A['TEXCOORD_0']).astype('f8')
                if uv.min()>=0 and uv.max()<=1:N['TEXCOORD_0']=put(np.round(uv*65535).astype('<u2'),5123,'VEC2',34962,norm=True)
                else:N['TEXCOORD_0']=put(uv.astype('<f4'),5126,'VEC2',34962)
            if 'JOINTS_0' in A:
                jn=read(A['JOINTS_0']);N['JOINTS_0']=put(jn.astype('u1') if jn.max()<256 else jn.astype('<u2'),5121 if jn.max()<256 else 5123,'VEC4',34962)
            if 'WEIGHTS_0' in A:
                w=read(A['WEIGHTS_0']).astype('f8');w/=np.maximum(w.sum(axis=1,keepdims=True),1e-9);q=np.round(w*255).astype('i4')
                d=255-q.sum(axis=1);q[np.arange(len(q)),q.argmax(axis=1)]+=d;N['WEIGHTS_0']=put(q.astype('u1'),5121,'VEC4',34962,norm=True)
            for k in A:
                if k not in N:raise SystemExit('unhandled attribute '+k)
            p['attributes']=N
            if 'indices' in p:
                ix=read(p['indices']).reshape(-1);big=ix.max()>65535;p['indices']=put(ix.astype('<u4' if big else '<u2'),5125 if big else 5123,'SCALAR',34963)
    for s in j.get('skins',[]):
        if 'inverseBindMatrices' in s:s['inverseBindMatrices']=put(read(s['inverseBindMatrices']).astype('<f4'),5126,'MAT4')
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
            ns={'input':put(t,5126,'SCALAR',minmax=True,dedupe=True),'output':put(v,5126,{1:'SCALAR',3:'VEC3',4:'VEC4'}[v.shape[1]]),'interpolation':s.get('interpolation','LINEAR')}
            sm2.append(ns);ch2.append({'sampler':len(sm2)-1,'target':c['target']})
        an['channels']=ch2;an['samplers']=sm2
    sizes={0:1024,1:1024,2:512}
    role={}
    tex=j.get('textures',[])
    def src_of(t):return tex[t['index']]['source'] if t else None
    for mat in j['materials']:
        p=mat.get('pbrMetallicRoughness',{})
        role[src_of(p.get('baseColorTexture'))]=(int(sys.argv[sys.argv.index('-size')+1]) if '-size' in sys.argv else 1024,86);role[src_of(mat.get('normalTexture'))]=(1024,84);role[src_of(p.get('metallicRoughnessTexture'))]=(512,80)
    for k,im in enumerate(j.get('images',[])):
        v=bvs[im['bufferView']];data=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];size,q=role.get(k,(512,80))
        pic=Image.open(io.BytesIO(data)).convert('RGB')
        if max(pic.size)>size:pic=pic.resize((size,size),Image.LANCZOS)
        o=io.BytesIO();pic.save(o,'JPEG',quality=q,optimize=True)
        j['images'][k]={'uri':'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()}
    while len(buf)%4:buf.append(0)
    j['bufferViews']=nbv;j['accessors']=nacc;j['buffers']=[{'byteLength':len(buf),'uri':'data:application/octet-stream;base64,'+base64.b64encode(bytes(buf)).decode()}]
    if quant:j['extensionsUsed']=sorted(set(j.get('extensionsUsed',[])+['KHR_mesh_quantization']));j['extensionsRequired']=sorted(set(j.get('extensionsRequired',[])+['KHR_mesh_quantization']))
    out=json.dumps(j,separators=(',',':'));open(dst,'w').write(out)
    print(src.split('/')[-1],len(raw),'->',len(out),'bin',len(buf),'channels kept',kept,'dropped',dropped)
if __name__=='__main__':convert(sys.argv[1],sys.argv[2])
