import sys,json,struct
for f in sys.argv[1:]:
    raw=open(f,'rb').read();n=struct.unpack('<I',raw[12:16])[0];j=json.loads(raw[20:20+n])
    acc=j.get('accessors',[]);bv=j.get('bufferViews',[])
    verts=sum(acc[p['attributes']['POSITION']]['count'] for m in j['meshes'] for p in m['primitives'])
    # bytes by use
    animb=set()
    for a in j.get('animations',[]):
        for s in a['samplers']:animb.add(acc[s['input']]['bufferView']);animb.add(acc[s['output']]['bufferView'])
    imgb=sum(bv[i['bufferView']]['byteLength'] for i in j.get('images',[]) if 'bufferView' in i)
    ab=sum(bv[i]['byteLength'] for i in animb)
    print(f.split('/')[-1],len(raw),'gen',j['asset'].get('generator'),'ext',j.get('extensionsUsed'))
    print('  meshes',len(j['meshes']),'verts',verts,'skins',len(j.get('skins',[])),'joints',[len(s['joints']) for s in j.get('skins',[])][:3],'mats',[(m.get('name'),[k for k in m if k!='name']) for m in j.get('materials',[])][:4])
    print('  images',[(i.get('mimeType'),bv[i['bufferView']]['byteLength']) for i in j.get('images',[])],'animbytes',ab,'imgbytes',imgb,'json',n)
    print('  anims',[(a.get('name'),len(a['channels']),acc[a['samplers'][0]['input']]['count'],round(acc[a['samplers'][0]['input']].get('max',[0])[0],2)) for a in j.get('animations',[])])
    print('  nodes',[x.get('name') for x in j['nodes']][:6])
