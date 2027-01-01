#!/usr/bin/env python3
"""Writes stories/long-way-up/story.json, the story The Long Way Up, and checks its floors.
Run it in the port-titan folder, and then python3 tools/library.py stamp long-way-up. The acts are in tools/longway, one file each. THEY GIVE THE WHOLE STORY AWAY."""
import json,sys,base64,importlib
from pathlib import Path
HERE=Path(__file__).resolve().parent;sys.path.insert(0,str(HERE/'longway'));sys.dont_write_bytecode=True
from places import CAST
OUT=HERE.parent/'stories'/'long-way-up';OUT.mkdir(exist_ok=True)
acts=[importlib.import_module(f.stem).ACT for f in sorted((HERE/'longway').glob('act*.py'))]
for f in sorted((HERE/'longway').glob('more*.py')):
    if f.stem!='more':
        m=importlib.import_module(f.stem);a=next(a for a in acts if a.id=='act%d'%int(f.stem[4:6]));n,l=len(a.E),len(a.late);m.add(a);a.E[:]=a.E[n:]+a.E[:n];a.late[:]=a.late[l:]+a.late[:l]
L=lambda **k:[dict(id=a,**{'from':b}) for a,b in k.items()]
V=lambda i,name,start,lo,hi,**k:dict(id=i,name=name,start=start,min=lo,max=hi,levels=L(**k))
story=dict(kind='story',id='long-way-up',title='The Long Way Up',blurb="One night in a town under the ice, with four crates to deliver. A long story, in twelve acts. It is about addiction, and about the people who hold the rope.",start='act1',maxCrew=4,fair=True,
 habit=dict(name='Hush',tint='#8fe4ff',ifFlag='hush',clean='clean',slip='slipped',hold='people',calls=[]),
 values=[V('people','People on the rope',0,0,320,none=0,few=50,some=120,many=215),V('honesty','Honesty',50,0,240,low=0,medium=50,high=100),V('anger','Anger',0,0,10,calm=0,hot=4,white=7),V('crates','Crates',0,0,4,some=0,done=4),V('saved','Saved',0,0,3,none=0,some=1,all=3),V('held','Held',0,0,2,none=0,one=1,both=2),V('chores','Done',0,0,12,none=0,one=1,two=2,three=3,four=4,five=5,six=6,seven=7,eight=8,nine=9),V('tries','Tries',0,0,9,few=0,many=3)],
 characters=CAST)
try:
    import extra;extra.fill(story)
except ImportError:pass
from fixed import fix;fix(acts)
from crowd import fill;fill(acts)
story['chapters']=[a.out() for a in acts]
from poses import pose;pose(story['chapters'])
ids={x['id'] for x in story['chapters']};vs={v['id']:{l['id'] for l in v['levels']} for v in story['values']};cs={c['id'] for c in CAST};ms={m['id'] for m in story.get('minigames',[])};ps={q['id'] for q in story.get('pictures',[])};lost=set();on=set();need={}
def walk(o,at):
    if isinstance(o,dict):
        for k in('ifFlag','ifNot'):
            if o.get(k):need.setdefault(o[k],at)
        if 'flag' in o and isinstance(o['flag'],str):on.add(o['flag'])
        if o.get('t')=='flag':on.add(o['name'])
        for k,l in(o.get('ifValue') or {}).items():
            for x in([l] if isinstance(l,str) else l):assert x in vs[k],(at,k,x)
        for w in[o.get('who')]:
            if w and o.get('t')!='message' and w not in cs:raise AssertionError((at,'no character',w))
        if o.get('t')=='chapter' and o['id'] not in ids:lost.add(o['id'])
        if o.get('t')=='minigame':assert not ms or o['game'] in ms,(at,o['game'])
        if o.get('picture') and o['picture'] not in ps:lost.add('picture '+o['picture']);del o['picture']
        for k,v in list(o.items()):walk(v,at)
    elif isinstance(o,list):
        for v in o:walk(v,at)
for c_ in story['chapters']:
    for f in c_['floors']:walk(f,c_['id']+' '+f['id'])
    for e in c_['events']:walk(e,c_['id']+' '+e.get('floor','')+' '+e['when'])
never={k:v for k,v in need.items() if k not in on and k not in('parted','slipped')}
(OUT/'story.json').write_text(json.dumps(story,ensure_ascii=False,indent=None,separators=(',',':')),encoding='utf-8')
words=sum(len(str(s.get('text','')).split())+sum(len(o['label'].split()) for o in s.get('options',[])) for c_ in story['chapters'] for e in c_['events'] for s in e['do'])
print(len(story['chapters']),'acts,',sum(len(c_['floors']) for c_ in story['chapters']),'floors,',sum(len(c_['events']) for c_ in story['chapters']),'events,',words,'words,',(OUT/'story.json').stat().st_size//1024,'KB')
if lost:print('not there yet:',*sorted(lost),sep='\n  ')
if never:print('flags that nothing turns on:',never)
