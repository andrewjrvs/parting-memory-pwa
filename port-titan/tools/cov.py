import json,base64,io,numpy as np
from PIL import Image
ROOT='packs/'  # folder of the original models
CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Model:
    def __init__(s,n,root=ROOT):
        s.n=n;s.j=j=json.load(open(root+n+'.gltf.json'));s.buf=bytearray(base64.b64decode(j['buffers'][0]['uri'].split(',')[1]))
        a=j['meshes'][0]['primitives'][0];s.at=a['attributes'];s.P=s.rd(s.at['POSITION']).astype('f8');s.N=s.rd(s.at['NORMAL']).astype('f8')/127;s.UV=s.rd(s.at['TEXCOORD_0']).astype('f8')/65535;s.F=s.rd(a['indices']).reshape(-1,3).astype(int)
        s.J=s.rd(s.at['JOINTS_0']).astype(int);s.W=s.rd(s.at['WEIGHTS_0'])/255.
        m=j['materials'][0];tx=lambda t:j['textures'][t['index']]['source'];s.ib=tx(m['pbrMetallicRoughness']['baseColorTexture']);s.im=tx(m['pbrMetallicRoughness']['metallicRoughnessTexture']);s.inn=tx(m['normalTexture'])
        s.base,s.nrm,s.mr=[np.array(Image.open(io.BytesIO(base64.b64decode(j['images'][k]['uri'].split(',')[1]))).convert('RGB')) for k in(s.ib,s.inn,s.im)]
        s.base,s.nrm=[np.array(Image.fromarray(t).resize((1024,1024),Image.LANCZOS)) if t.shape[0]!=1024 else t for t in(s.base,s.nrm)]
    def loc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];return a,CT[a['componentType']],NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0),v.get('byteStride')
    def rd(s,i):
        a,dt,nc,off,st=s.loc(i);sz=np.dtype(dt).itemsize*nc;st=st or sz
        r=np.frombuffer(bytes(s.buf[off:off+st*(a['count']-1)+sz]),'u1');idx=(np.arange(a['count'])[:,None]*st+np.arange(sz)).ravel();return np.frombuffer(r[idx].tobytes(),dt).reshape(-1,nc).copy()
    def wr(s,i,x):
        a,dt,nc,off,st=s.loc(i);x=x.astype(dt);sz=np.dtype(dt).itemsize*nc;st=st or sz;b=np.frombuffer(x.tobytes(),'u1');B=np.frombuffer(s.buf,'u1').copy();idx=(np.arange(a['count'])[:,None]*st+np.arange(sz)).ravel()+off;B[idx]=b;s.buf=bytearray(B.tobytes())
        if 'min' in a:a['min']=[float(v) for v in x.min(0)];a['max']=[float(v) for v in x.max(0)]
    def bones(s):
        sk=s.j['skins'][0];M=s.rd(sk['inverseBindMatrices']).reshape(-1,4,4);return {s.j['nodes'][k]['name'].split(':')[-1].replace('mixamorig',''):np.linalg.inv(m.T.astype('f8'))[:3,3] for k,m in zip(sk['joints'],M)}
    def texpos(s,res=1024):
        """per texel: triangle index, position, normal"""
        T=np.full((res,res),-1);P3=np.zeros((res,res,3));N3=np.zeros((res,res,3));uv=s.UV*res-.5
        for k,f in enumerate(s.F):
            a,b,c=uv[f];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)
            x0=max(x0,0);y0=max(y0,0);x1=min(x1,res-1);y1=min(y1,res-1)
            d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
            if abs(d)<1e-9 or x1<x0 or y1<y0:continue
            X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d;v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d;w=1-u-v
            i=(u>-.02)&(v>-.02)&(w>-.02)
            if not i.any():continue
            yy,xx=Y[i],X[i];B=np.stack([u[i],v[i],w[i]],1);T[yy,xx]=k;P3[yy,xx]=B@s.P[f];N3[yy,xx]=B@s.N[f]
        return T,P3,N3
    def save(s,path):
        j=s.j
        for k,im,q in((s.ib,s.base,88),(s.inn,s.nrm,86),(s.im,s.mr,82)):
            o=io.BytesIO();Image.fromarray(im).save(o,'JPEG',quality=q,optimize=True);j['images'][k]['uri']='data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
        j['buffers'][0]['uri']='data:application/octet-stream;base64,'+base64.b64encode(bytes(s.buf)).decode();open(path,'w').write(json.dumps(j,separators=(',',':')))
