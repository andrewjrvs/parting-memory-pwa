"""What the acts of The Long Way Up are written with. tools/longway.py puts them together.

A Floor is cut out of solid wall. room() names a rectangle, and things are put along its walls by name: f.n('kitchen', 2, 'hob', who('hob', place='stove')) stands on
the third tile of the north wall and faces into the room. Events and steps use those names, and out() turns them into the letters of the map.
An Act holds floors, goals and events. Of the events for one thing the first that fits runs, so what is special comes before what is usual."""
import random
D=((0,-1),(1,0),(0,1),(-1,0))
WALLED={'window','fastfood','bins','stall','shop','racks','shelves','bottles','leaflet','boarded','bench','crates','flags','stands','bunks','banner','target','stove','board','station','pods','picsaturn','picvenus','picadmiral','piccomet','picroses','pane','painted','mirror','locker','drawers','reels','sink','hole','hatch','lift','clock','crack','patch','drape','slate','coats','shelf','grate','steps','barrels','nets','sacks','bowls','blueglass'}
WINDOWS={'glass','pane','helm','bow'}
OVER={'flood','chandelier','carpet','ringmat','light','arch'}
LETTERS=[c for c in 'ABCDEFGHIJKLMNOPQRTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!$%&*+/:;<=>?@^_|'+'ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĴĵĶķĸĹĺĻļĽľĿŀŁłŃńŅņŇňŊŋŌōŎŏŐő']
# ---------- things ----------
def sc(place,name='',**k): return dict(kind='prop',look='scenery',place=place,name=name,**k)
def who(w,place=None,*near,**k):
    o=dict(kind='prop',look='person',who=w,**k)
    if place:o['place']=place
    if near:o['with']=[dict(who=n) if isinstance(n,str) else n for n in near]
    return o
def bed(race,gender,figure=1,doing='sleep',name='Somebody in a bunk',use='Look in the bunk',**k): return body(race,gender,figure,'bunks',doing=doing,name=name,use=use,**k)     # somebody in a bed
def p(race,gender,figure=1,**k): return dict(race=race,gender=gender,figure=figure,**k)     # somebody without a name
def body(race,gender,figure=1,place=None,*near,**k):
    o=dict(kind='prop',look='person',**p(race,gender,figure),**k)
    if place:o['place']=place
    if near:o['with']=[dict(who=n) if isinstance(n,str) else n for n in near]
    return o
def door(name,**k): return dict(kind='door',name=name,**k)
def way(name,**k): return dict(kind='door',name=name,stay=True,**k)                          # a door that leads to another floor
def foes(title,*group,**k): return dict(kind='foes',group=list(group),title=title,**k)
def mark(**k): return dict(kind='mark',**k)
def crate(name,**loot): return dict(kind='prop',look='crate',name=name,loot=loot)
def med(name='First aid cabinet'): return dict(kind='prop',look='med',name=name)
def ship(name,**k): return dict(kind='prop',look='ship',name=name,**k)
# ---------- steps ----------
def S(title,text,button=None,**k): return dict(t='say',title=title,text=text,**({'button':button} if button else {}),**k)
def goal(i,**k): return dict(t='goal',id=i,**k)
def flag(n,**k): return dict(t='flag',name=n,**k)
def off(n,**k): return dict(t='flag',name=n,value=False,**k)
def toast(title,text='',**k): return dict(t='toast',title=title,text=text,**k)
def sound(n,**k): return dict(t='sound',name=n,**k)
def cavein(at,flag,**k): return dict(t='cavein',at=at,flag=flag,**k)                       # the roof comes down on it: give the thing a "then" with a place
def man(race,gender,figure,called): return dict(race=race,gender=gender,figure=figure,called=called)                # how an enemy is drawn (foeLooks of an act, looks of a fight)
def fight(title,*group,**k): return dict(t='fight',title=title,group=list(group),**k)
def spawn(at,title,*group,**k): return dict(t='spawn',at=at,title=title,group=list(group),**k)
def ask(title,text,*options,**k): return dict(t='choice',title=title,text=text,options=list(options),**k)
def opt(label,flag=None,**k): return dict(label=label,**({'flag':flag} if flag else {}),**k)
def val(i,n,**k): return dict(t='value',id=i,amount=n,**k)
def goto(f,at=None,**k): return dict(t='goto',floor=f,**({'at':at} if at else {}),**k)
def act(i,**k): return dict(t='chapter',id=i,**k)
def give(title,**k): return dict(t='give',title=title,**k)
def gone(key,**k): return dict(t='remove',key=key,**k)
def lock(key,v=True,**k): return dict(t='lock',key=key,value=v,**k)
def msg(i,who,subject,text,**k): return dict(t='message',id=i,subject=subject,text=text,**{'from':who},**k)
def card(text,by=None,button=None,**k): return dict(t='card',text=text,**({'by':by} if by else {}),**({'button':button} if button else {}),**k)
def habit(**k): return dict(t='habit',**k)
def game(g,title,text='',settings='',**k): return dict(t='minigame',game=g,title=title,captain=True,single=True,  # the game says how it went, and the story goes on
        **({'text':text} if text else {}),**({'settings':settings} if settings else {}),**k)
def pay(n,note,**k): return dict(t='pay',amount=n,note=note,hand=True,**k)                # there is no bank in this story
def spend(left,text,title='Your pockets',**k): return dict(t='spend',left=left,title=title,text=text,**k)
heal=dict(t='heal')
def back(**k): return dict(t='return',**k)
def part(**k): return dict(t='part',**k)
def anim(at,a,**k): return dict(t='anim',at=at,anim=a,**k)
def only(c,*steps): return [dict(s,**c) for s in steps]        # the same conditions on several steps: *only(dict(ifFlag='x'), S(..), S(..))
def add(i,n,**k): return val(i,n,**k)
# ---------- a floor ----------
class Floor:
    def __init__(s,id,name,view,w,h,**data):
        s.id,s.name,s.view,s.w,s.h,s.data=id,name,view,w,h,data;s.g=[['#']*w for _ in range(h)];s.rooms={};s.L={};s.N={};s.free=list(LETTERS);s.rnd=random.Random(id);s.far=set();s.many={};s.plan=None;s.later=set()                                    # later: tiles that somebody stands in front of for a while, on purpose
    def room(s,name,x,z,w,h,c=','):
        assert x>0 and z>0 and x+w<s.w and z+h<s.h,(s.id,name,'outside the map')
        s.rooms[name]=(x,z,w,h)
        for j in range(z,z+h):
            for i in range(x,x+w):s.g[j][i]=c
        return s
    def hall(s,x,z,w,h,c=','):
        for j in range(z,z+h):
            for i in range(x,x+w):
                if s.g[j][i]=='#':s.g[j][i]=c
        return s
    def view_edge(s,x,z,w,h): return s.hall(x,z,w,h,'~')
    def put(s,x,z,name,what=None,d=None):
        c=s.N.get(name)
        if c is None:
            assert what is not None,(s.id,name,'is not known');what=dict(what)
            if d is not None and 'dir' not in what and what['kind'] in('prop','start','foes','mark'):what['dir']=d
            c='S' if what['kind']=='start' else s.free.pop(0);s.N[name]=c;s.L[c]=what
        elif d is not None and s.L[c].get('dir',d)!=d:                       # the same thing at another wall needs a letter of its own
            return s.put(x,z,name+'@'+str(d),dict({k:v for k,v in s.L[c].items() if k!='dir'}),d)
        ok=s.g[z][x] in '.,' or s.L[c]['kind']=='door' or s.L[c]['kind']=='terminal'
        assert ok,(s.id,name,x,z,'is taken by',s.g[z][x]);s.g[z][x]=c;return s
    def moor(s,room,i,name,what,n=1):
        """A boat in the water, along the south edge of a room that is open there (floors with "water")."""
        x,z,w,h=s.rooms[room]
        for k in range(n):
            assert s.g[z+h][x+i+k]=='~',(s.id,name,'is not in the water');s.g[z+h][x+i+k]='.';s.put(x+i+k,z+h,name,what if k==0 else None,0 if what['look']!='ship' and k==0 else None)
        return s
    def _along(s,room,side,i,name,what):
        x,z,w,h=s.rooms[room]
        for k in ([i] if isinstance(i,int) else i):
            if k<0:k+=w if side in'ns' else h
            a,b={'n':(x+k,z),'s':(x+k,z+h-1),'w':(x,z+k),'e':(x+w-1,z+k)}[side]
            if what and what.get('place')=='steps':                       # stairs are set into the wall, like a door
                p,q={'n':(0,-1),'s':(0,1),'w':(-1,0),'e':(1,0)}[side];a+=p;b+=q;assert all(not(0<=a+u<s.w and 0<=b+v<s.h) or s.g[b+v][a+u] in '#~' for u,v in D if (u,v)!=(-p,-q)) and s.g[b][a]=='#',(s.id,name,'has no room in the wall');s.g[b][a]=s.g[b-q][a-p] if s.g[b-q][a-p] in '.,' else ','
            s.put(a,b,name,what,{'n':2,'s':0,'w':1,'e':3}[side])
        return s
    def n(s,room,i,name,what=None):return s._along(room,'n',i,name,what)
    def s_(s,room,i,name,what=None):return s._along(room,'s',i,name,what)
    def w_(s,room,i,name,what=None):return s._along(room,'w',i,name,what)
    def e(s,room,i,name,what=None):return s._along(room,'e',i,name,what)
    def at(s,room,i,j,name,what=None,d=2):
        x,z,w,h=s.rooms[room];return s.put(x+i,z+j,name,what,d)
    def shut(s,room,*names):
        """Fills a room in again, with its door and what is in it."""
        x,z,w,h=s.rooms.pop(room);cs=[s.N[n] for n in names]
        for j in range(s.h):
            for i in range(s.w):
                if s.g[j][i] in cs or x<=i<x+w and z<=j<z+h:s.g[j][i]='#'
        for n in names:del s.L[s.N.pop(n)]
    def start(s,room,i,j,d):
        x,z,w,h=s.rooms[room];return s.put(x+i,z+j,'S',dict(kind='start',dir=d))
    def door(s,x,z,name,what):return s.put(x,z,name,what)
    def _reach(s):
        st=[(x,z) for z in range(s.h) for x in range(s.w) if s.L.get(s.g[z][x],{}).get('kind')=='start'];assert len(st)==1,(s.id,'has',len(st),'starts')
        seen={st[0]};q=[st[0]];touch=set()
        while q:
            x,z=q.pop()
            for a,b in D:
                n=(x+a,z+b);c=s.g[n[1]][n[0]] if 0<=n[0]<s.w and 0<=n[1]<s.h else '#';L=s.L.get(c,{})
                if n in seen or c in '#~':continue
                if L.get('kind')=='prop' or L.get('kind')=='terminal' or L.get('stay'):touch.add(n);continue
                seen.add(n);q.append(n)
        return seen,touch
    def lost(s):
        seen,touch=s._reach();out=[]
        for z in range(s.h):
            for x in range(s.w):
                c=s.g[z][x]
                if c not in '#~' and (x,z) not in s.later and (x,z) not in seen and (x,z) not in touch and s.L.get(c,{}).get('place')!='bow':out.append((c,x,z,s.L.get(c,{}).get('name') or s.L.get(c,{}).get('who','')))
        return out
    def dress(s,room,*things):
        """Finds a place for each thing by itself: along a wall with its back to it, or anywhere that leaves every way open. A pair (name, thing) can have events."""
        x,z,w,h=s.rooms[room];base=len(s.lost())
        for n,t in enumerate(things):
            name,t=t if isinstance(t,tuple) else ('%s~%d~%d'%(room,n,len(s.N)),t);wall=t.get('place') in WALLED;spots=[]
            for j in range(h):
                for i in range(w):
                    if s.g[z+j][x+i] not in '.,':continue
                    dirs=[d for d in range(4) if s.g[z+j-D[d][1]][x+i-D[d][0]]=='#' and s.g[z+j+D[d][1]][x+i+D[d][0]] in '.,']
                    # never right in front of a door
                    if any(s.L.get(s.g[z+j+b][x+i+a],{}).get('kind') in('door','start') for a,b in D):continue
                    if wall:spots+=[(i,j,d) for d in dirs]
                    elif t.get('kind')=='mark' or all(s.g[z+j+b][x+i+a] in '.,#' for a,b in D):spots+=[(i,j,d) for d in (dirs or [2 if j<h/2 else 0])]
            s.rnd.shuffle(spots)
            for i,j,d in spots:
                was=s.g[z+j][x+i];keep=(dict(s.N),dict(s.L),list(s.free))
                s.put(x+i,z+j,name,dict(t),t.get('dir',d))
                if len(s.lost())<=base:break
                s.g[z+j][x+i]=was;s.N,s.L,s.free=keep
            else:raise AssertionError((s.id,room,'has no room for',t.get('name') or t.get('who') or t))
        return s
    def spare(s,x,z,what,d=2,name=None):
        """A thing in a place of its own, if nothing else is there and every way stays open."""
        if s.g[z][x] not in '.,':return
        was=s.g[z][x];base=len(s.lost());keep=(dict(s.N),dict(s.L),list(s.free));name=name or 'spare~%d~%d'%(x,z)
        if what['place'] in WALLED and s.g[z-D[d][1]][x-D[d][0]]!='#':print(s.id,x,z,'no wall',what['name'])
        s.put(x,z,name,dict(what),d)
        if len(s.lost())>base:s.g[z][x]=was;s.N,s.L,s.free=keep
    def sleepers(s,room,spots,name,*who):
        """Somebody different in each of several beds along the north wall. Events for the name are for all of them, and for name0, name1 and so on for one."""
        s.many[name]=[name+str(i) for i in range(len(spots))]
        for i,(x,w) in enumerate(zip(spots,who,strict=True)):s.n(room,x,name+str(i),w)
        return s
    def key(s,n):
        assert n in s.N,(s.id,'has nothing called',n);return s.N[n]
    def look_out(s):
        """Takes the wall away behind every window, and then whatever solid wall is further out than one tile from a room, so that there is a view."""
        solid=lambda x,z:not(0<=x<s.w and 0<=z<s.h) or s.g[z][x] in '#~'
        for z in range(s.h):
            for x in range(s.w):
                l=s.L.get(s.g[z][x],{})
                if l.get('place') not in WINDOWS:continue
                a,b=D[((2 if l.get('dir') is None else l['dir'])+2)%4];X,Z=x+a,z+b
                if l['place'] in('helm','bow') and s.g[Z][X] not in '#~':continue
                assert s.g[Z][X] in '#~' and sum(not solid(X+i,Z+j) for i,j in D)==1,(s.id,l.get('name') or l.get('who'),x,z,'has no outside wall behind it');s.g[Z][X]='~'
        q=[(x,z) for z in range(s.h) for x in range(s.w) if s.g[z][x]=='~']
        while q:
            x,z=q.pop()
            for a,b in D:
                X,Z=x+a,z+b
                if 0<=X<s.w and 0<=Z<s.h and s.g[Z][X]=='#' and all(solid(X+i,Z+j) for i in(-1,0,1) for j in(-1,0,1)):s.g[Z][X]='~';q.append((X,Z))
    def out(s):
        for f in s.data.pop('late',[]):f(s)                                       # what goes wherever there is room left
        bad=s.lost();assert not bad,(s.id,'nobody can get to',bad[:6])
        for z in range(s.h):
            for x in range(s.w):
                l=s.L.get(s.g[z][x])
                if l and l.get('place') in WALLED|{'frontdoor'} and l['kind']=='prop':
                    a,b=D[(l['dir']+2)%4];assert s.g[z+b][x+a]=='#',(s.id,l.get('name') or l.get('who'),x,z,'has no wall behind it')
        s.look_out()
        L={}
        for c,l in s.L.items():
            l=dict(l)
            if 'path' in l:l['path']=''.join(s.key(n) for n in l['path'])
            L[c]=l
        assert all(any(c in r for r in s.g) for c in L),s.id
        return dict(id=s.id,name=s.name,view=s.view,traffic=s.data.get('traffic',False),locked=True,**{k:v for k,v in s.data.items() if k not in('traffic','locked')},grid=[''.join(r) for r in s.g],legend=L)
# ---------- an act ----------
class Act:
    def __init__(s,id,title,intro='',**k):s.id,s.title,s.intro,s.k=id,title,intro,k;s.F={};s.goals=[];s.E=[];s.soon=[];s.late=[]
    def floor(s,*a,**k):f=Floor(*a,**k);s.F[f.id]=f;return f
    def add(s,f):s.F[f.id]=f;return f
    def goal(s,*pairs):
        for i,t in pairs:s.goals.append(dict(id=i,text=t))
    def on(s,floor,when,key,*do,**k):
        flat=[]
        for d in do:flat+=d if isinstance(d,list) else [d]
        s.E.append((floor,when,key,flat,k))
    def last(s,floor,key,*do,**k):
        """What somebody says when nothing else fits, whatever order it is written in."""
        s.late.append((floor,'bump',key,sum([d if isinstance(d,list) else [d] for d in do],[]),k))
    def start(s,*do):s.on(None,'start','',*do,once=True)
    def enter(s,floor,*do,**k):s.on(None,'enter',floor,*do,**k)
    def bump(s,floor,key,*do,**k):s.on(floor,'bump',key,*do,**k)
    def step(s,floor,key,*do,**k):s.on(floor,'step',key,*do,**k)
    def win(s,floor,key,*do,**k):s.on(floor,'win',key,*do,**k)
    def script(s,text,**names):
        import sys,kit,places,script
        for when,floor,key,do,k in script.read(text,{**vars(places),**vars(kit),**sys._getframe(1).f_globals,'a':s,**names}):
            if when=='last':s.last(floor,key,*do,**k)
            elif when=='early':s.soon.append((floor,key,do,k))
            elif when=='start':s.start(*do)
            else:s.on(floor,when,key,*do,**k)
    def early(s):
        """The "@ early" lines, one event for each goal. Worked out at the end, when the act has all of its goals."""
        ids=[g['id'] for g in s.goals];out=[]
        for floor,key,do,k in s.soon:
            k=dict(k);b=k.pop('before',None);l=ids[:ids.index(b)] if b else k['ifGoal'].split('|');assert l and set(l)<=set(ids),(s.id,key,l)
            out+=[(floor,'bump',key,do,{**k,'ifGoal':g}) for g in l]
        return out
    def link(s,a,da,b,db,**k):
        """Two doors that lead to each other."""
        s.bump(a,da,goto(b,db),**k);s.bump(b,db,goto(a,da),**k)
    def out(s):
        gs={g['id'] for g in s.goals};ev=[]
        for floor,when,key,do,k in s.E+s.early()+s.late:
          for key in (s.F[floor].many.get(key,[key]) if floor else [key]):
            e=dict(when=when,**k)
            if when in('bump','step','win','meet','terminal','shot'):e['key']=s.F[floor].key(key);e['floor']=floor
            elif key:e['key']=key
            if when=='enter':assert key in s.F,(s.id,'no floor',key)
            here=s.F[floor] if floor else s.F.get(key) if when=='enter' else s.F[s.k['start']['floor']] if when=='start' and s.k.get('start',{}).get('floor') else None;out=[]
            for d in do:
                d=dict(d);f=s.F[d['floor']] if d.get('floor') else here
                if d['t']=='goal':assert d['id'] in gs,(s.id,'no goal',d['id'])
                for a in('at','key','guard','from'):
                    if a in d and d['t'] not in('message','space','system'):
                        names=d[a].split() if d['t']=='anim' else [d[a]];assert f,(s.id,d);d[a]=''.join(f.key(n) for n in names)
                out.append(d)
                if d['t']=='goto':here=s.F[d['floor']]
            e['do']=out;ev.append(e)
        return dict(id=s.id,title=s.title,**({'intro':s.intro} if s.intro else {}),**s.k,goals=s.goals,floors=[f.out() for f in s.F.values()],events=ev)
