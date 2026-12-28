# Reading, changing and writing models, for the other tools in this folder. Needs numpy and Pillow.
#   g=Glb('in.glb')     g.j is its description and g.B its data. g.rd(i) reads what accessor i holds, g.wr(i,x) puts back as much, and g.save('out.glb') writes it all
#   p=Pack()            the data of a new file, made up with p.put()
import json,struct,io,base64,hashlib
import numpy as np
from PIL import Image
KIND={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};CODE={np.dtype(k):c for c,k in KIND.items()}
WIDE={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16};FULL={5120:127,5121:255,5122:32767,5123:65535}   # FULL: the whole number that stands for 1
def pad(B):B.extend(b'\0'*(-len(B)%4))
def write_glb(dst,j,B):
    B=bytearray(B);pad(B);j['buffers']=[dict(j['buffers'][0] if j.get('buffers') else {},byteLength=len(B))];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
    with open(dst,'wb') as f:f.write(struct.pack('<III',0x46546C67,2,28+len(t)+len(B))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(B),0x004E4942)+B)
def write_json(dst,j,B):
    # everything in one text file, as the game's packs have it. Returns how long it is
    B=bytearray(B);pad(B);t=json.dumps(dict(j,buffers=[{'byteLength':len(B),'uri':'data:application/octet-stream;base64,'+base64.b64encode(B).decode()}]),separators=(',',':'))
    with open(dst,'w') as f:f.write(t)
    return len(t)
def jpeg(pic,quality,**k):o=io.BytesIO();pic.save(o,'JPEG',quality=quality,**k);return o.getvalue()
def jpeg_uri(pic,quality):return{'uri':'data:image/jpeg;base64,'+base64.b64encode(jpeg(pic,quality,optimize=True)).decode()}

class Glb:
    def __init__(self,src):
        raw=open(src,'rb').read();n=struct.unpack('<I',raw[12:16])[0];self.size=len(raw);self.j=json.loads(raw[20:20+n]);self.B=bytearray(raw[28+n:])
    def loc(self,i):
        a=self.j['accessors'][i];v=self.j['bufferViews'][a['bufferView']];dt=np.dtype(KIND[a['componentType']]);nc=WIDE[a['type']];return a,dt,nc,v.get('byteOffset',0)+a.get('byteOffset',0),v.get('byteStride') or dt.itemsize*nc
    def raw(self,i):   # the numbers as they are stored, a row for each corner
        a,dt,nc,off,step=self.loc(i);return np.ndarray((a['count'],nc),dt,bytes(self.B),off,(step,dt.itemsize)).copy()
    def rd(self,i):   # the numbers they stand for
        a=self.j['accessors'][i];x=self.raw(i).astype('f8');return x/FULL[a['componentType']] if a.get('normalized') else x
    def stored(self,i,x):a,dt=self.loc(i)[:2];return(np.round(x*FULL[a['componentType']]) if a.get('normalized') else x).astype(dt)
    def wr(self,i,x):
        a,dt,nc,off,step=self.loc(i);assert step==dt.itemsize*nc;b=self.stored(i,x).tobytes();self.B[off:off+len(b)]=b
    def add(self,b,**k):   # more data at the end. Returns its buffer view
        pad(self.B);self.j['bufferViews'].append({'buffer':0,'byteOffset':len(self.B),'byteLength':len(b),**k});self.B.extend(b);return len(self.j['bufferViews'])-1
    def regrow(self,i,x):   # like wr, for x with another number of rows. x: as stored
        a=self.j['accessors'][i];a.update(bufferView=self.add(x.tobytes()),count=len(x));a.pop('byteOffset',None)
    def accessor(self,x,typ):x=np.asarray(x);self.j['accessors'].append({'bufferView':self.add(x.tobytes()),'componentType':CODE[x.dtype],'count':len(x),'type':typ});return len(self.j['accessors'])-1
    # --- pictures
    def color(self,material=0):j=self.j;return j['images'][j['textures'][j['materials'][material]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
    def bytes_of(self,view):v=self.j['bufferViews'][view];o=v.get('byteOffset',0);return bytes(self.B[o:o+v['byteLength']])
    def picture(self,image):return Image.open(io.BytesIO(self.bytes_of(image['bufferView']))).convert('RGB')
    def repaint(self,image,a,quality=92):image.update(bufferView=self.add(jpeg(Image.fromarray(a),quality,subsampling=0)),mimeType='image/jpeg')
    # --- the skeleton: its skin, the names of the bones without what is before a colon, where each name is, the inverse of how each bone rests, and where it is
    def bones(self,exact='f8'):
        sk=self.j['skins'][0];names=[self.j['nodes'][k]['name'].split(':')[-1] for k in sk['joints']];rest=self.rd(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(exact)
        return sk,names,{k:i for i,k in enumerate(names)},rest,np.array([np.linalg.inv(m)[:3,3] for m in rest])
    def hang(self,parent,C,name):
        # Chains of new bones under joint `parent`, turned as it is: C[a,r] is where bone r of chain a goes, and name%(a,r) what it is called. Returns the number of the first joint and its node.
        sk,names,_,rest,_=self.bones();nodes=self.j['nodes'];up=np.linalg.inv(rest[parent]);more=[];node=len(nodes)
        for a,chain in enumerate(C):
            last,at=sk['joints'][parent],up
            for r,p in enumerate(chain):
                nodes.append({'name':name(a,r),'translation':[float(v) for v in (np.linalg.inv(at)@np.r_[p,1])[:3]]});nodes[last].setdefault('children',[]).append(len(nodes)-1);last=len(nodes)-1
                at=up.copy();at[:3,3]=p;more.append(np.linalg.inv(at));sk['joints'].append(last)
        sk['inverseBindMatrices']=self.accessor(np.concatenate([rest,more]).transpose(0,2,1).astype('<f4'),'MAT4');return len(names),node
    def save(self,dst):write_glb(dst,self.j,self.B)
def weld(P):_,w=np.unique(np.round(P*20000).astype(int),axis=0,return_inverse=True);return w.ravel()   # one number for all the corners in the same place
def four(full):   # the four joints that move a corner most, and how much, from a row with a share for every joint
    J=np.argsort(-full,1)[:,:4];W=np.take_along_axis(full,J,1);W/=W.sum(1,keepdims=True);J[W<=0]=0;return J,W

class Pack:
    def __init__(self):self.buf=bytearray();self.views=[];self.accs=[];self.had={}
    def add(self,b,**k):pad(self.buf);self.views.append({'buffer':0,'byteOffset':len(self.buf),'byteLength':len(b),**k});self.buf.extend(b);return len(self.views)-1
    def put(self,arr,typ,target=None,norm=False,minmax=False,stride=None,once=False):
        data=arr.tobytes();key=(hashlib.md5(data).digest(),arr.dtype,typ) if once else None
        if key in self.had:return self.had[key]
        more={k:v for k,v in(('target',target),('byteStride',stride)) if v};a={'bufferView':self.add(data,**more),'componentType':CODE[arr.dtype],'count':len(arr),'type':typ}
        if norm:a['normalized']=True
        if minmax:a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
        self.accs.append(a);n=len(self.accs)-1
        if once:self.had[key]=n
        return n
    def corners(self,idx):big=idx.max()>65535;return self.put(idx.astype('<u4' if big else '<u2'),'SCALAR',34963)
# The pictures of g, made smaller, as JPEG. sizes: the longest side and the quality of 'color', 'normal' and 'rough' pictures. touch(pic): a last change to the colors
def small_pictures(g,sizes,touch=None):
    j=g.j;tex=j.get('textures',[]);of=lambda t:tex[t['index']]['source'] if t else None;role={};out=[]
    for m in j['materials']:
        p=m.get('pbrMetallicRoughness',{})
        for k,t in(('color',p.get('baseColorTexture')),('normal',m.get('normalTexture')),('rough',p.get('metallicRoughnessTexture'))):role[of(t)]=k
    for i,im in enumerate(j.get('images',[])):
        k=role.get(i,'rough');size,q=sizes[k];pic=g.picture(im)
        if max(pic.size)>size:pic=pic.resize((size,size),Image.LANCZOS)
        out.append(jpeg_uri(touch(pic) if touch and k=='color' else pic,q))
    return out
# The one part of a model that is one object: its attributes, how it is painted, its corners
def one_part(g):
    j=g.j;assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1 and not j.get('skins'),'expected one mesh with one material and no skeleton'
    p=j['meshes'][0]['primitives'][0];A=p['attributes'];return p,g.raw(A['POSITION']).astype('f8'),g.raw(A['NORMAL']).astype('f8') if 'NORMAL' in A else None,g.raw(A['TEXCOORD_0']).astype('<f4'),g.raw(p['indices']).reshape(-1)
# Writes a model that does not move as the game's packs have it. pos, nrm and uv: '<f4'. mat: what to call it. Returns how long the file is
def write_static(dst,g,part,name,pos,nrm,uv,idx,sizes,touch=None):
    j=g.j;P=Pack();mat=dict(j['materials'][part.get('material',0)],name=name)
    prim={'attributes':{'POSITION':P.put(pos,'VEC3',34962,minmax=True),'NORMAL':P.put(nrm,'VEC3',34962),'TEXCOORD_0':P.put(uv,'VEC2',34962)},'indices':P.corners(idx),'material':0}
    if name=='prop':mat.pop('extensions',None)
    out={'asset':{'version':'2.0','generator':'port-titan '+name+' pack'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':name,'mesh':0}],'meshes':[{'primitives':[prim]}],
         'materials':[mat],'textures':j.get('textures',[]),'images':small_pictures(g,sizes,touch),'accessors':P.accs,'bufferViews':P.views}
    if j.get('samplers'):out['samplers']=j['samplers']
    return write_json(dst,out,P.buf)
