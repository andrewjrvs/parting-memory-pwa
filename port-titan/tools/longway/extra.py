"""The mini-games and the pictures of the story. fill() puts them in story.json, and writes their files the way the library keeps them."""
import base64,hashlib,json
from pathlib import Path
HERE=Path(__file__).resolve().parent;OUT=HERE.parent.parent/'stories'/'long-way-up'
GAMES=dict(arm='Arm-wrestling',watch='The watch',breathe='Breathing',dive='The rope',soup='The long table')
LIMBS=('arm','soup','breathe') # these move the 3D people's bones themselves
ALT=json.loads((HERE/'pictures.json').read_text()) if (HERE/'pictures.json').exists() else {}
def put(file,data):
    p=OUT/(file+'.json');p.parent.mkdir(parents=True,exist_ok=True);t=json.dumps({'format':'port-titan-glb','glb':base64.b64encode(data).decode()})
    if not p.exists() or p.read_text()!=t:p.write_text(t)
def fill(st):
    from calls import CALLS
    st['habit']['calls']=CALLS
    common=(HERE/'games'/'common.js').read_text();limbs=(HERE/'games'/'limbs.js').read_text();st['minigames']=[]
    for g,n in GAMES.items():
        put('minigames/%s.js'%g,(common+(limbs if g in LIMBS else '')+(HERE/'games'/(g+'.js')).read_text()).encode());st['minigames'].append(dict(id=g,name=n,file='minigames/%s.js'%g))
    st['pictures']=[dict(id=i,file='pictures/%s.jpg'%i,alt=a) for i,a in ALT.items() if (OUT/'pictures'/(i+'.jpg.json')).exists()]
