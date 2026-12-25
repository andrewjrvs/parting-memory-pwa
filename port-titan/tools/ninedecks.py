#!/usr/bin/env python3
"""Writes stories/nine-decks/story.json, the story Nine Decks, and checks its floors.
Run it in the port-titan folder, and then python3 tools/library.py stamp nine-decks.

A deck is a Deck: rooms are cut out of solid wall with room(), and letters are put on tiles with put(). check() stops on furniture that doesn't have its back
to a wall, on letters nobody can reach, and on events for letters that don't exist. All events are written with on(), which limits them to their deck."""
import json

# ---------- helpers ----------
sc=lambda place,d,name,**k:dict(kind='prop',look='scenery',place=place,dir=d,name=name,**k)
who=lambda w,d,**k:dict(kind='prop',look='person',who=w,dir=d,**k)
door=lambda name,**k:dict(kind='door',name=name,**k)
foes=lambda title,d,*group,**k:dict(kind='foes',group=list(group),title=title,dir=d,**k)
mark=lambda **k:dict(kind='mark',**k)
crate=lambda name,**loot:dict(kind='prop',look='crate',name=name,loot=loot)
med=lambda name='First aid cabinet':dict(kind='prop',look='med',name=name)
start=lambda d:dict(kind='start',dir=d)
say=lambda title,text,button=None,**k:dict(t='say',title=title,text=text,**({'button':button} if button else {}),**k)
goal=lambda i,**k:dict(t='goal',id=i,**k)
flag=lambda n,**k:dict(t='flag',name=n,**k)
toast=lambda title,text='',**k:dict(t='toast',title=title,text=text,**k)
sound=lambda n:dict(t='sound',name=n)
fight=lambda title,at,*group,**k:dict(t='fight',title=title,at=at,group=list(group),**k)
choice=lambda title,text,*options:dict(t='choice',title=title,text=text,options=list(options))
opt=lambda label,flag=None,**k:dict(label=label,**({'flag':flag} if flag else {}),**k)
mercy=lambda n,**k:dict(t='value',id='mercy',amount=n,**k)
goto=lambda f:dict(t='goto',floor=f)
act=lambda i:dict(t='chapter',id=i)
heal=dict(t='heal')
BACKED={'shelves','crates','bench','bunks','banner','stove','board','station','stands','desk0'} # these need a wall behind them

class Deck:
    def __init__(self,id,name,view,w,h,**k):
        self.id,self.w,self.h=id,w,h;self.g=[['#']*w for _ in range(h)];self.L={};self.E=[];self.data=dict(id=id,name=name,view=view,fps=True,locked=True,traffic=False,height=3.5,**k)
    def room(self,x,z,w,h,c=','):
        for j in range(z,z+h):
            for i in range(x,x+w):self.g[j][i]=c
    def put(self,c,what,*at):
        assert c not in self.L or what is None,(self.id,c);
        if what is not None:self.L[c]=what
        for x,z in at:
            assert self.g[z][x] in '.,' or self.L[c]['kind']=='door' or self.g[z][x]=='~',(self.id,c,x,z,self.g[z][x]);self.g[z][x]=c
    def on(self,when,key,*do,**k):
        self.E.append(dict(when=when,key=key,floor=self.id,**k,do=list(do)))
    def rows(self):return [''.join(r) for r in self.g]
    def check(self):
        g,L=self.g,self.L;D=((0,-1),(1,0),(0,1),(-1,0));bad=[]
        s=[(x,z) for z in range(self.h) for x in range(self.w) if L.get(g[z][x],{}).get('kind')=='start'];assert len(s)==1,(self.id,'start',s)
        seen={s[0]};q=[s[0]];touch=set()
        while q:
            x,z=q.pop()
            for a,b in D:
                n=(x+a,z+b);c=g[n[1]][n[0]] if 0<=n[0]<self.w and 0<=n[1]<self.h else '#';k=L.get(c,{}).get('kind')
                if n in seen or c in '#~':continue
                if k=='prop':touch.add(n);continue
                seen.add(n);q.append(n)
        for z in range(self.h):
            for x in range(self.w):
                c=g[z][x]
                if c in '#.,~':continue
                l=L[c]
                if (x,z) not in seen and (x,z) not in touch and not l.get('far'):bad.append((c,x,z,'nobody can get there'))
                if l.get('place') in BACKED and l['look']=='scenery':
                    a,b=D[(l['dir']+2)%4]
                    if 0<=x+a<self.w and g[z+b][x+a]!='#' and L.get(g[z+b][x+a],{}).get('place')!=l['place']:bad.append((c,x,z,'no wall behind',l['name']))
        used={c for r in g for c in r}
        for c in L:
            if c not in used:bad.append((c,'is not on the map'))
        for e in self.E:
            if e['when'] in('bump','step','win','meet','shot') and e['key'] not in L:bad.append((e['when'],e['key'],'has no letter'))
            for d in e['do']:
                if d['t']=='fight' and L.get(d['at'],{}).get('kind')!='mark':bad.append(('fight',d['at'],'has no mark'))
        assert not bad,(self.id,bad)
    def out(self):
        self.check();return dict(self.data,grid=self.rows(),legend={k:{a:b for a,b in v.items() if a!='far'} for k,v in self.L.items()})

# ---------- Deck One ----------
G="""##############################
#w,w,,k#######e,,e,,,e########
#,,P,,,#######,,,,,,,o########
#,S,,,,d,,g,,,,,a,,,,,########
#,,,,,,#######,,e,,e,,########
#2,,,1,#######c,,,,,,,########
##############,,b,,,,+########
##################q###########
##########,,,,,,,,m,,,,,,,####
###,v,,,,j,,h,,,,,,,,,,,,,####
###T,,,,,###r#####s#####t#####
###L,,,,,#,,,,,##,,,,##,,,,###
###,,,,,3#c,,,4##,W,Y##,,,n###
###,,,,,,#B,,,B##B,,B##B,K,###
###,,u,,3#####################
##############################""".split('\n')
L={'S':dict(kind='start',dir=1),'w':sc('shelves',2,'Clean towels, folded in threes'),'k':sc('crates',2,'Laundry baskets'),'1':sc('shelves',0,'Clean towels, folded in threes'),'2':sc('crates',0,'Laundry baskets'),'3':sc('crates',3,'Laundry baskets'),'4':sc('bunks',3,'Bunks'),'P':who('pim',2),
'd':dict(kind='door',name='The laundry door'),
'g':dict(kind='foes',group=['trooper'],title='A man with his back to you',dir=1),
'a':dict(kind='foes',group=['trooper'],title='Somebody walking up and down',path='b',dir=2),'b':dict(kind='mark'),
'o':dict(kind='foes',group=['marksman'],title='A woman with a rifle',dir=3),
'e':sc('fuel',2,'A boiler, ticking'),'c':dict(kind='prop',look='crate',name='The locker',loot=dict(potions=1,grenades=1)),'+':dict(kind='prop',look='med',name='First aid cabinet'),
'q':dict(kind='door',name='The door to the crew cabins'),'m':dict(kind='mark'),
'h':dict(kind='foes',group=['trooper','enforcer'],title='Two of them, arguing',dir=1),
'j':dict(kind='door',name='The door to the service lift',locked=True,flag='staff'),
'r':dict(kind='door',name='Cabin 2'),'s':dict(kind='door',name='Cabin 3',locked=True,flag='key'),'t':dict(kind='door',name='Cabin 4'),
'n':dict(kind='foes',group=['trooper'],title='Somebody sitting down on the job',dir=3),
'B':sc('bunks',0,'Bunks'),'K':sc('desk',2,'A desk, not one of ours',use='Search the desk'),
'W':who('lumen',0),'Y':who('wick',3),
'T':sc('station',1,'The ship\'s telephone',use='Use the telephone'),'L':sc('elevator',1,'The service lift',sign='LIFT',use='Take the service lift'),
'u':dict(kind='mark'),'v':dict(kind='mark')}
E=[
 dict(when='start',once=True,do=[
  say('The laundry',"The lamps go out. They think about it. Then they come back on, and they're red.\n\nSomewhere over your heads, a long way up, two hundred people stop talking at once. You hadn't known that you could hear them until they stopped."),
  say('Pim',"\"That's not a drill,\" says the woman who runs the laundry. She hasn't put down her iron. \"I know the drills. I do the tablecloths for the drills.\"\n\nThere are boots in the corridor. She looks at the door, and then she looks at you. \"You're not staff,\" she says. \"So they won't be counting you.\""),
  goal('out')]),
 dict(when='bump',key='P',ifNot='metguard',do=[
  say('Pim',"\"There's one of them outside. He's got his back to the door, the fool, he's watching the wrong end,\" says Pim. \"I'd hit him before he turns round. That's only my opinion. I'm in laundry.\"\n\n\"If you get by him, there's a telephone at the service lift. I'll be on the other end of it.\"")]),
 dict(when='bump',key='P',do=[say('Pim',"\"Still here,\" says Pim. \"I've barred the hatch, and I've got the iron. Boilers, then cabins, then the lift. And let my people out.\"")]),
 dict(when='win',key='g',once=True,do=[flag('metguard'),
  dict(t='toast',title='He was carrying something',text='Walk over it to pick it up'),goal('boiler')]),
 dict(when='step',key='m',once=True,do=[
  say('The crew passage',"Somebody is banging on a door. It's not a frightened sort of banging. It's three knocks, and a pause, and three knocks, as if there might be a bell somewhere that ought to have been answered."),
  goal('key')]),
 dict(when='bump',key='s',ifNot='key',do=[
  say('Cabin 3',"\"Good evening,\" says a voice on the other side. \"I regret that we appear to have been locked in. There are eleven of us. The person with the key was in Cabin 4, and was not at all polite.\"")]),
 dict(when='bump',key='K',ifNot='key',do=[
  say('A stranger\'s desk',"The key is on a string, at the back of a drawer. Under the key there's a drawing.\n\nIt's a ship, in three colors of crayon, with a lot of windows. There's a face in every one. Somebody has helped with the spelling. MORNING STAR, it says. FROM ME TO YOU.\n\nThe paper has been folded and unfolded so many times that it's nearly cloth."),
  say('A stranger\'s desk',"This ship is called the Evening Star.\n\nYou put it back where it was, and take the key."),
  flag('key'),goal('staff')]),
 dict(when='bump',key='W',ifNot='staff',do=[
  say('Mr. Lumen',"A Holo in a steward's jacket gives you a small, exact bow. Behind him, ten people are trying to look as though they hadn't been crying.\n\n\"Lumen. Head steward,\" he says. \"You have been hitting people. I'm obliged to you. I'm also obliged to mention that it's forbidden on this deck.\""),
  dict(t='choice',title='Mr. Lumen',text="\"They have the bridge,\" says Mr. Lumen. \"They have the dining room. They asked for the passenger list, and they read it as though they knew it already.\"",options=[
   dict(label='"Does the name Morning Star mean anything to you?"',flag='askedstar'),dict(label='"Get everybody to the laundry. Pim has an iron."',flag='sentaway')]),
  dict(t='say',ifFlag='askedstar',title='Mr. Lumen',text="He doesn't flicker. Holos don't, whatever people say. But for a moment he's very, very still.\n\n\"No,\" says Mr. Lumen. It's the first thing he has said that didn't have a polite end on it."),
  say('Mr. Lumen',"\"The service lift goes to Deck Three,\" he says. \"I'll unlock it from here. It's old, and it's slow, and I'm afraid that everybody will hear it.\""),
  flag('staff'),dict(t='heal'),goal('lift')]),
 dict(when='bump',key='W',do=[say('Mr. Lumen',"\"West end of the passage,\" says Mr. Lumen. \"Do mind the step. There isn't one, but people always feel that there ought to be.\"")]),
 dict(when='bump',key='Y',do=[say('Wick',"A boy of about fifteen is holding a tray in front of him like a shield. \"One of them said sorry,\" he says. \"When she locked us in. She said it twice.\"")]),
 dict(when='bump',key='T',ifFlag='staff',ifNot='held',do=[
  say('The telephone',"\"Laundry,\" says Pim. \"Good, it's you. Pull the big handle. Now, that's going to make a noise like a piano going downstairs, and every one of them on two decks is going to come and ask about it.\"\n\n\"So don't be there,\" she says. \"No. Wait. Be there. That's the whole difficulty.\"",'Pull the handle'),
  dict(t='sound',name='alarm'),
  dict(t='fight',title='The lift is on Deck Seven',group=['trooper','trooper'],at='v'),
  dict(t='toast',title='The lift is on Deck Five',text='More of them are coming up the back stairs'),
  dict(t='fight',title='Behind you, too',group=['trooper','enforcer'],at='u'),
  dict(t='fight',title='The lift is on Deck Two',group=['marksman','trooper','trooper'],at='v'),
  flag('held'),dict(t='sound',name='win'),
  say('The telephone',"The lift arrives with a sigh, and a smell of soup.\n\n\"Are you still there?\" says the telephone. \"Say something. Say anything. It needn't be clever.\""),goal('ride')]),
 dict(when='bump',key='L',ifNot='held',do=[say('The service lift',"The lift is somewhere else, as lifts are. There's a telephone next to it.")]),
 dict(when='bump',key='L',ifFlag='held',do=[
  say('The service lift',"The gate shuts, and the red light slides down past your feet. It's a comfortable, creaking, soup-colored sort of lift, and for the length of one deck nobody hits anybody."),
  goto('deck2')]),
 dict(when='yield',once=True,do=[
  say('On both knees',"It goes quiet, all at once. The gun is on the floor between you, and so are both knees, and there are two hands on top of a head that looks, now that you can see it, about as tired as yours.\n\nNobody says what happens next. That appears to be up to you.")]),
]
for e in E:
    if e['when'] not in('start','yield'):e['floor']='deck1'
G1,L1,E1=G,L,E

# ---------- Deck Two: baggage ----------
d2=Deck('deck2','Deck Two','archive',34,18)
d2.room(1,7,4,5);d2.room(6,5,12,10);d2.room(6,1,5,3);d2.room(19,8,7,3);d2.room(20,3,5,4);d2.room(19,12,7,4);d2.room(27,5,6,9)
d2.put('S',start(1),(2,9));d2.put('L',sc('elevator',1,'The service lift',sign='LIFT',use='Take the service lift'),(1,9))
d2.put('T',sc('station',1,"The ship's telephone",use='Use the telephone'),(1,11))
d2.put('d',door('The door to the baggage hold'),(5,9));d2.put('q',door("The purser's cage",locked=True,flag='cagekey'),(8,4))
d2.put('e',door('The mail passage'),(18,9));d2.put('r',door('A store room, with fresh straw on the step'),(22,7));d2.put('o',door('Lost property'),(22,11));d2.put('m',door('The mail room'),(26,9))
d2.put('w',sc('crates',2,'Trunks, with nine labels each'),(2,7),(4,7),(7,5),(11,5),(15,5),(17,5),(27,5),(31,5),(21,12))
d2.put('u',sc('crates',0,'Trunks, with nine labels each'),(7,14),(13,14),(17,14),(28,13),(32,13))
d2.put('A',sc('crates',0,'Cabin trunks'),(8,8),(9,8),(13,8),(14,8),(10,11),(29,8),(28,11));d2.put('B',sc('crates',2,'Cabin trunks'),(8,9),(9,9),(13,9),(14,9),(10,12),(29,9),(28,12))
d2.put('C',sc('cart',1,'A baggage cart'),(15,12))
d2.put('a',foes('A man counting trunks',2,'trooper',path='12'),(7,11));d2.put('1',mark(),(12,13));d2.put('2',mark(),(16,7))
d2.put('n',foes('A woman with a rifle',3,'marksman'),(17,12));d2.put('f',foes('Somebody whistling',1,'trooper'),(24,8))
d2.put('g',foes('Two of them, reading the mail',0,'enforcer','trooper'),(30,11))
d2.put('X',crate("The purser's strongbox",items=['shotgun'],potions=1,credits=60),(8,1));d2.put('+',med(),(10,3));d2.put('b',sc('shelves',2,'Things that people have handed in'),(6,1),(20,12))
d2.put('K',sc('desk',2,'The lost property desk',use='Look through the lost property'),(24,15))
d2.put('H',sc('crates',2,'Boxes, packed in straw',use='Open one of the boxes'),(20,3),(22,3),(24,3))
d2.put('F',sc('station',3,'The fuse board',use='Put the fuse back'),(32,9))
d2.put('x',mark(),(19,9));d2.put('y',mark(),(6,7));d2.put('z',mark(),(17,8))
d2.on('enter','deck2',goal('fuse'),say('Deck Two',"The lift stops. It isn't where it was going. It thinks about that for a while, and then the light in it goes out.\n\nBeyond the gate there's a long, brown, dusty quiet, and a smell of leather. This is where the trunks live."),once=True)
d2.on('bump','T',say('The telephone',"\"That'll be the fuse,\" says Pim. \"Somebody's pulled it. The board's in the mail room, right at the other end, because the man who built this ship had never carried anything.\"\n\n\"Your suitcase will be in lost property,\" she says. \"Everybody's is. I don't know why they bother with labels.\""),ifNot='fuse')
d2.on('bump','T',say('The telephone',"\"It's lit up again on my board,\" says Pim. \"Get in it before somebody has another idea.\""))
d2.on('bump','q',say("The purser's cage","It's locked, with a proper lock. Through the bars there's a strongbox, and a card: KEY AT LOST PROPERTY. Under that, in another hand: AGAIN."),ifNot='cagekey')
d2.on('bump','K',say('Lost property',"Eleven umbrellas, a wooden leg, one of every sort of glove. The key to the purser's cage, on a hook, with a tag that says NOT LOST.\n\nAnd your suitcase. It's been opened, and it's been closed again by somebody who folds better than you do."),
  say('Your suitcase',"There's a sheet of paper on top that you didn't pack. It's the form for the prize. Your name is on it, and your address, and none of it is in your writing.\n\nWHY WOULD YOU LIKE TO TRAVEL ON THE EVENING STAR? it says. And underneath, in small, careful letters: Because somebody ought to be there who had nothing to do with it."),
  flag('cagekey'),flag('form'),dict(t='give',title='Your suitcase',potions=2),once=True)
d2.on('bump','H',say('Boxes, packed in straw',"You were expecting guns. It's lamps.\n\nThey're small, and made of brass, the sort that people put in a window. Each one has a paper label tied to it with thread, and each label has a name. Harriet Moss. Ivo Lund. Baby Lund. The ink is all from one pen.\n\nYou count the boxes, and the rows, and do the sum. Two hundred and fourteen."),
  flag('lamps'),toast('Two hundred and fourteen lamps','They came aboard at Neptune, with the flowers'),once=True)
d2.on('bump','H',say('Boxes, packed in straw',"You put the lid back on. It seems polite."))
d2.on('win','g',toast('That was the mail room','The fuse board is on the east wall'),once=True)
d2.on('bump','F',say('The fuse board',"The fuse is on the floor under the board, next to a cup of tea that's still warm. It goes back in with a clunk that you feel in your teeth.\n\nEverywhere behind you, one after another, lamps wake up. So does everybody else."),flag('fuse'),sound('alarm'),goal('back'),
  fight('Somebody has noticed the lights','x','trooper','trooper'),toast('More of them','They are coming through the baggage hold'),once=True)
d2.on('bump','F',say('The fuse board',"It hums. You leave it alone."))
d2.on('step','z',fight('The way back','y','enforcer','marksman'),heal,once=True,ifFlag='fuse')
d2.on('bump','L',say('The service lift',"It's dark in there, and it isn't going anywhere. There's a telephone in the corner."),ifNot='fuse')
d2.on('bump','L',say('The service lift',"You pull the gate shut. Pim is still talking when the telephone goes out of reach.\n\n\"...and mind yourself on Three,\" it says, getting smaller. \"There's no lights on Three. There's no anything on Three. I've been ringing them all night, and somebody keeps picking up and not saying a word.\""),act('act2'))

# ---------- Deck Three: machines, in the dark ----------
d3=Deck('deck3','Deck Three','camp',38,22,dark={})
d3.room(32,8,5,5);d3.room(20,5,11,11);d3.room(21,1,9,3);d3.room(21,17,9,4);d3.room(12,8,7,5);d3.room(12,2,7,5);d3.room(4,7,7,7)
d3.put('S',start(3),(35,10));d3.put('L',sc('elevator',3,'The service lift',sign='LIFT',use='Try the lift'),(36,10));d3.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(34,8))
d3.put('c',sc('crates',0,'Spare parts'),(33,12),(20,15),(30,15),(14,12),(21,20),(29,20));d3.put('w',sc('crates',2,'Spare parts'),(20,5),(30,5),(21,1),(17,8))
d3.put('d',door('The door to the machine hall'),(31,10));d3.put('p',door('The pump room'),(25,4));d3.put('b',door('The battery room'),(25,16));d3.put('k',door('The workshop passage'),(19,10));d3.put('m',door("The stokers' mess"),(15,7))
d3.put('j',door('The bulkhead',locked=True,flag='both'),(11,10));d3.put('Z',door('The stairs to Deck Four',stay=True),(3,10))
d3.put('D',sc('drive',2,'A pump the size of a bus, not pumping'),(23,8),(28,8));d3.put('E',sc('drive',0,'A pump the size of a bus, not pumping'),(23,12),(28,12));d3.put('f',sc('fuel',2,'Tanks'),(25,1),(28,1),(8,7),(5,7))
d3.put('V',sc('station',3,'The water main, a wheel as wide as you are',use='Turn the wheel'),(29,2));d3.put('W',sc('station',3,'The main breaker, a handle with a red knob',use='Throw the breaker'),(29,18))
d3.put('s',foes('Something that ticks',1,'sentry',path='12'),(21,10));d3.put('1',mark(),(26,6));d3.put('2',mark(),(26,14))
d3.put('t',foes('Something that hums',1,'drone','drone'),(23,2));d3.put('h',foes('Something that spits',1,'shock','drone'),(23,18))
d3.put('i',foes('A light that has nobody behind it',0,'welder'),(16,11));d3.put('g',foes('The baggage loader, a long way from the baggage',1,'loader'),(6,10))
d3.put('M',who('mott',2),(15,3));d3.put('X',crate("Mott's lunch box",items=['pistols'],potions=1,grenades=1),(18,2));d3.put('+',med(),(18,5));d3.put('n',sc('bunks',2,'Bunks'),(12,2));d3.put('o',sc('stove',1,'A stove, and a kettle that never quite boils'),(12,5))
d3.put('C',sc('cafe',0,'Three cups, and a game of cards that nobody has finished'),(16,5));d3.put('u',mark(),(26,10));d3.put('v',mark(),(12,10))
S3=dict(when='start',once=True,do=[
  say('Deck Three',"Somebody has turned the dark on.\n\nThat's what it feels like. It isn't that there's no light. It's that there's a great deal of something else. You have the lamp from the lift, and it shows you about as much as you'd see of a cathedral with a match."),
  goal('power')])
d3.on('bump','T',say('The telephone',"\"It's not broken down,\" says Pim. \"It's been turned off. Neatly. The water's off at the pump room, north side, and the breaker's off in the battery room, south side. The bulkhead won't lift till both of them are on.\"\n\n\"And there's machines loose,\" she says. \"They don't get angry, and they don't get tired, and they can't see much further than you can. So put your back to something.\""),ifNot='both')
d3.on('bump','T',say('The telephone',"\"Lovely,\" says Pim. \"I've got hot water. West, now, past the workshop. There's an old stoker called Mott who'll be in the mess, because Mott is always in the mess.\""))
d3.on('bump','L',say('The service lift',"This is as far as it goes until somebody wakes the engines."))
d3.on('bump','V',say('The water main',"It takes both arms and a word you didn't know you knew. Then something the size of a whale turns over in its sleep, somewhere under the floor."),flag('water'),flag('both',ifFlag='breaker'),goal('breaker',ifNot='both'),goal('bulkhead',ifFlag='both'),sound('boom'),
  fight('It woke something up','u','drone','sentry',ifNot='breaker'),fight('Now they all know','u','shock','sentry','drone',ifFlag='breaker'),ifNot='water')
d3.on('bump','W',say('The main breaker',"There's a note tied to the handle. I.Q., it says. DO NOT, and then nothing, as if the person writing it had been unable to think of a reason that they liked.\n\nYou do."),flag('breaker'),flag('both',ifFlag='water'),goal('water',ifNot='both'),goal('bulkhead',ifFlag='both'),sound('alarm'),
  fight('It woke something up','u','drone','sentry',ifNot='water'),fight('Now they all know','u','shock','sentry','drone',ifFlag='water'),ifNot='breaker')
d3.on('bump','V',say('The water main',"It's on. You can hear it going to wherever water goes."));d3.on('bump','W',say('The main breaker',"It's on. The note turns round on its string."))
d3.on('bump','j',say('The bulkhead',"Two lamps over it, and both of them red. One says WATER and the other says POWER. Below that, somebody has scratched: AND PATIENCE."),ifNot='both')
d3.on('bump','M',say('Mott',"An old Mercurian is playing cards by the light of the stove, against two empty chairs. One of the chairs is winning.\n\n\"Machines won't come in here,\" she says. \"I had a word with them. Sit, if you're sitting.\""),
  choice('Mott',"She looks you over, the way that you'd look at a boiler.",opt('"Who set the machines loose?"','askedmachines'),opt('"Is it warm in here, or is that me?"','askedwarm')),
  say('Mott',"\"The chief did,\" says Mott. \"Ines Quill. Nobody made her. She came down here with a list and did it herself, one after the other, and she patted each of them on the head. She said it was so nobody would get hurt.\"\n\nShe turns over a card. \"Best engineer I ever saw. She was on the other ship's plans, you know. Before.\"",ifFlag='askedmachines'),
  say('Mott',"\"It's you,\" says Mott. \"But it's a kind thing to say about a stove. Have my lunch box. There's something in it that I took off a passenger once, two of them, and I never had the wrists.\"\n\nShe turns over a card. \"When you see the chief, don't shout. She's been shouted at. It doesn't go in.\"",ifFlag='askedwarm'),
  heal,flag('mott'),ifNot='mott')
d3.on('bump','M',say('Mott',"\"The left-hand chair cheats,\" says Mott."))
d3.on('win','g',toast('That was the last of the baggage','The stairs are behind it'),once=True)
d3.on('bump','Z',say('The stairs to Deck Four',"Iron stairs, going up into a red glow, and a sound that isn't there yet. It's like standing next to somebody very large who is holding their breath."),goto('deck4'))

# ---------- Deck Four: the engines ----------
d4=Deck('deck4','Deck Four','jupiter',42,22)
d4.data['height']=7;d4.data['dark']=dict(ifNot='power')
d4.room(1,8,5,5);d4.room(7,3,20,15);d4.room(28,8,9,7);d4.room(28,2,7,5)
d4.put('S',start(1),(2,10));d4.put('Y',door('The stairs down',stay=True),(0,10));d4.put('d',door('The door to the engines'),(6,10));d4.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(4,8))
d4.g[9][17]=d4.g[11][17]='#' # the core's conduits run as far as the next wall, so it stands between two pillars
d4.put('N',sc('warpcore',1,'The heart of the ship, asleep'),(17,10))
d4.put('e',sc('engine',2,'A piston as tall as a house',sign='PORT'),(11,6),(23,6));d4.put('E',sc('engine',0,'A piston as tall as a house',sign='STARBOARD'),(11,14),(23,14))
d4.put('f',sc('fuel',2,'Tanks'),(8,3),(20,3));d4.put('F',sc('fuel',0,'Tanks'),(8,17),(16,17));d4.put('c',sc('crates',0,'Tools, put away properly'),(14,14),(19,6),(26,17),(31,14));d4.put('C',sc('crates',2,'Tools, put away properly'),(14,15),(19,7),(15,3),(29,2))
d4.put('k',door('The control room'),(27,10));d4.put('x',door("The stokers' lockers"),(27,4))
d4.put('Q',who('quill',3),(33,11));d4.put('H',sc('station',2,'The big handle',use='Pull the big handle'),(33,8));d4.put('h',sc('station',2,'Dials'),(31,8),(35,8));d4.put('L',sc('elevator',3,'The passenger lift',sign='LIFT',use='Take the lift'),(36,11))
d4.put('1',sc('station',2,'The first valve',use='Turn the first valve'),(13,3));d4.put('2',sc('station',0,'The second valve',use='Turn the second valve'),(21,17));d4.put('3',sc('station',3,'The third valve',use='Turn the third valve'),(26,7))
d4.put('a',foes('A man with a lamp',2,'trooper',path='mn'),(9,8));d4.put('m',mark(),(13,8));d4.put('n',mark(),(9,14));d4.put('b',foes('A woman with a rifle',3,'marksman'),(25,12))
d4.put('g',foes('Two of them, being told about pistons',2,'enforcer','trooper'),(20,13));d4.put('o',foes('Somebody going through the lockers',2,'trooper'),(33,3))
d4.put('X',crate('Locker 9',items=['machinegun'],grenades=2),(34,2));d4.put('+',med(),(34,6));d4.put('p',mark(),(18,4));d4.put('q',mark(),(8,10));d4.put('r',mark(),(24,16));d4.put('v',mark(),(30,11))
d4.on('enter','deck4',say('Deck Four',"The engines of the Evening Star are four pistons and a heart, and none of it is moving. The quiet has a weight. You can hear people talking a long way off, in low voices, the way that people do in church."),goal('chief'),once=True)
d4.on('bump','Y',say('The stairs down',"Down there it's dark, and Mott is losing to a chair."))
d4.on('bump','T',say('The telephone',"\"Four's the engines,\" says Pim. \"The control room's right across, on the far side. If anybody can wake her up, it's Ines Quill.\"\n\nThere's a pause, with an iron in it. \"I always liked Ines,\" says Pim. \"She sends her own sheets down folded.\""))
d4.on('bump','Q',say('Ines Quill',"The chief engineer is sitting at the desk with her hands flat on it. She's Uranian, and thin, and there's grease on her that must be older than you are. Nobody's guarding her. It takes you a moment to see what's wrong with that.\n\n\"I turned them off,\" says Ines Quill. \"Nobody held a gun to me. I thought that I'd better say so before you were kind.\""),
  say('Ines Quill',"\"There was another ship,\" she says. \"The same plans. The Morning Star. She had a crack in the reactor casing as long as my arm, and three of us reported it. We were thanked. She sailed on the Tuesday.\"\n\nShe opens a drawer, and takes out a sheet of paper in a cover that's gone soft. \"That's the report. That's the date. That's the stamp that says he read it. I've had it for twenty years. I don't think I'm the right person to have it any more.\""),
  flag('report'),toast('The report on the Morning Star','Three names, one date and a stamp'),
  choice('Ines Quill',"\"You want your lift,\" says Ines Quill. \"There's a slow way. Three valves, by hand, in order, and she wakes up like a cat. Nobody hears a thing. Or there's that,\" and she looks at the big handle, \"which is how they do it in films.\"",opt('"Show me the slow way."','slow'),opt('"There isn\'t time. I\'ll pull the handle."','fast')),
  say('Ines Quill',"\"First by the north wall,\" she says. \"Second by the south. Third over here, by the door. In that order, or she'll sulk.\" She almost smiles. \"There are two more of them down there now, looking for the others. They're only children. Walk softly.\"",ifFlag='slow'),
  mercy(8,ifFlag='slow'),dict(t='spawn',at='p',group=['trooper'],title='Somebody calling a name',ifFlag='slow'),dict(t='spawn',at='r',group=['trooper'],title='Somebody with a lamp',ifFlag='slow'),goal('valve1',ifFlag='slow'),
  say('Ines Quill',"\"No,\" says Ines Quill. \"There never is.\" She gets up, and goes to stand in the corner, with her back to it.",ifFlag='fast'),goal('handle',ifFlag='fast'),ifNot='report')
d4.on('bump','Q',say('Ines Quill',"\"Hester Vale,\" says Ines Quill, when you ask her who. \"Up on Nine. Her little girl drew the ship. She made eleven of them, one for everybody in the family, with faces in the windows. I've seen the one that came back.\""),ifFlag='power')
d4.on('bump','Q',say('Ines Quill',"\"North, then south, then here,\" says Ines Quill. \"Listen to her. She'll tell you when.\""),ifFlag='slow')
d4.on('bump','Q',say('Ines Quill',"She looks at the handle, and then at you, and says nothing at all, quite loudly."))
d4.on('bump','H',say('The big handle',"It's red, and it's big, and there's a chair next to it, and a woman in the chair who'd clearly like you not to."),ifNot='report')
d4.on('bump','H',say('The big handle',"You let go of it again. You said the slow way."),ifFlag='slow',ifNot='power')
d4.on('bump','H',say('The big handle',"It comes down all at once. The whole deck jumps. The lamps go white, and the heart of the ship goes from nothing to everything like a slammed door, and four pistons as tall as houses all start shouting at each other.\n\nThey'll have heard it on Nine. They'll have heard it on Neptune.",'Hold on to something'),flag('power'),mercy(-4),sound('boom'),
  fight('Everybody on the deck','v','trooper','trooper'),fight('And everybody from the stairs','v','enforcer','marksman'),fight('And whoever was asleep','v','trooper','enforcer','trooper'),heal,goal('up'),ifFlag='fast',ifNot='power')
d4.on('bump','H',say('The big handle',"She's awake. Once is enough."))
d4.on('bump','1',say('The first valve',"It turns as if it had been waiting. Far down in the floor there's one low note, and then the ship seems to think better of it. Not yet."),flag('v1'),goal('valve2'),ifFlag='slow',ifNot='v1')
d4.on('bump','2',say('The second valve',"The note comes back, and this time there's another one under it. The nearest piston lets out a breath, and moves by the width of a hand."),flag('v2'),goal('valve3'),ifFlag='v1',ifNot='v2')
d4.on('bump','3',say('The third valve',"She wakes up like a cat. The lamps come up slowly, from brown to gold. The great heart in the middle of the hall goes round once, twice, and settles down to it, and all round you four tall things begin to nod to each other like old friends at a concert.\n\nNobody shouts. Nobody comes. Behind the glass of the control room, Ines Quill has her hand over her mouth."),flag('power'),heal,goal('up'),ifFlag='v2',ifNot='power')
for k in '123':d4.on('bump',k,say('A valve',"It's a valve. It has a number on it, and a good deal of dignity. You leave it as it is."))
d4.on('bump','L',say('The passenger lift',"This one has a mirror, and a little velvet seat. It won't go anywhere without the engines."),ifNot='power')
d4.on('bump','L',say('The passenger lift',"It has a mirror, and a little velvet seat, and it plays you eight bars of a waltz. You look at yourself in the mirror, and you see the lift's point of view.\n\nFIVE, says a small gold voice. PROMENADE. PLEASE MIND YOUR HATS."),act('act3'))

# ---------- Deck Five: the promenade, and the cabins ----------
d5=Deck('deck5','Deck Five','salon',44,19)
d5.room(1,7,3,5);d5.room(5,8,29,3)
for x in(5,12,19,26):d5.room(x,3,6,4);d5.room(x,12,6,4)
d5.room(35,5,8,9)
d5.put('S',start(1),(2,9));d5.put('L',sc('elevator',1,'The passenger lift',sign='LIFT',use='Take the lift'),(1,9));d5.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(2,7))
d5.put('d',door('The promenade'),(4,9))
d5.put('1',door('The linen room'),(8,7));d5.put('2',door('Suite 2. Somebody is singing'),(15,7));d5.put('3',door('Suite 3'),(22,7));d5.put('4',door('Suite 4, the owner\'s',locked=True,flag='passkey'),(29,7))
d5.put('5',door('Suite 5. It has your name on it'),(8,11));d5.put('6',door('Suite 6'),(15,11));d5.put('7',door('Suite 7'),(22,11));d5.put('8',door('Suite 8'),(29,11));d5.put('9',door('The grand landing',locked=True,flag='plan'),(34,9))
d5.put('=',mark(place='carpet',dir=1),*[(x,9) for x in range(5,34) if x not in(9,18,24,31)]);d5.put('p',mark(place='carpet',dir=1),(9,9));d5.put('q',mark(place='carpet',dir=1),(24,9));d5.put('s',mark(place='carpet',dir=1),(18,9));d5.put('t',mark(place='carpet',dir=1),(31,9))
d5.put('a',foes('Somebody walking up and down',1,'trooper',path='pq'),(12,8));d5.put('b',foes('A woman with a rifle, sitting on a gilt chair',3,'marksman'),(33,8));d5.put('c',foes('Somebody trying door handles',1,'trooper'),(21,10))
d5.put('w',sc('shelves',2,'Towels, folded in threes'),(6,3),(10,3));d5.put('K',sc('desk',2,"The steward's desk",use="Look in the steward's desk"),(9,6))
d5.put('A',who('abernathy',2,place='bench'),(16,3));d5.put('v',sc('plant',2,'A fern with opinions'),(12,3),(24,3),(5,15),(26,15),(1,7),(1,11),(35,5),(42,5),(35,13),(42,13));d5.put('n',sc('piano',2,'A small piano, for a small cabin'),(13,6))
d5.put('u',sc('bunks',2,'A bed that somebody has left in a hurry'),(20,3),(27,3));d5.put('U',sc('bunks',0,'A bed that nobody has slept in'),(10,15),(16,15),(23,15),(30,15))
d5.put('x',sc('desk',2,"The professor's desk",use="Look at the professor's papers"),(23,6));d5.put('y',sc('desk',2,"The owner's desk",use="Look in the owner's desk"),(30,6));d5.put('z',sc('exhibit',2,'A medal, in a glass case',use='Read the card on the medal'),(31,3))
d5.put('B',sc('cafe',0,'A table for two, set for one'),(7,14));d5.put('Y',sc('desk',0,'A writing desk',use='Look at your own desk'),(6,12));d5.put('O',sc('desk',0,"The judge's writing desk",use="Look at the judge's letter"),(13,12))
d5.put('D',sc('desk',0,'A dressing table',use='Look through the jewelry box'),(20,12));d5.put('X',crate("Somebody's hunting case",potions=1,grenades=2),(17,14));d5.put('+',med('A bathroom cabinet'),(24,14))
d5.put('C',sc('cafe',0,'A small table, with grapes'),(14,5),(21,5),(28,5),(13,14),(21,14),(27,13));d5.put('E',sc('bench',2,'A bench, and somebody\'s luggage'),(13,3),(22,3),(28,3));d5.put('G',sc('bench',0,'A bench, and somebody\'s luggage'),(14,15),(21,15),(28,15),(9,15))
d5.put('H',sc('shelves',2,'Novels, all of them about sailors'),(17,3),(17,12),(23,12));d5.put('J',sc('tank',2,'A fish tank. The fish have the best cabin on the ship'),(10,13));d5.put('N',sc('banner',2,'Curtains'),(30,3));d5.put('P',sc('crates',2,'Laundry, on its way to Pim'),(5,3),(8,3));d5.put('Q',sc('exhibit',1,'A model of the ship'),(26,5))
d5.put('g',foes('Two of them, eating the pillow chocolates',0,'trooper','enforcer'),(28,14));d5.put('j',crate('A box of pillow chocolates',potions=2,credits=40),(31,12))
d5.put('e',foes('One on the landing',3,'enforcer'),(37,9));d5.put('f',foes('And the one with the rifle behind her',3,'marksman','trooper'),(41,7));d5.put('F',sc('statue',3,'The Spirit of Punctuality'),(40,9));d5.put('m',mark(),(39,11))
d5.put('i',door('The stairs to dinner',stay=True),(43,9));d5.put('I',mark(place='chandelier'),(38,7))
S5=dict(when='start',once=True,do=[
  say('Deck Five',"There's carpet. It goes on being carpet for longer than you'd think was possible. There are gilt numbers on the doors, and a smell of lilies, and at the far end somebody has shot a clock.\n\nThis is the ship that you were promised. You've got soot on it already."),goal('passkey')])
d5.on('bump','T',say('The telephone',"\"They're all in the dining room, on Six,\" says Pim. \"Two hundred of them, sat at the tables with their hands on the cloth. The soup went out at eight. Nobody's been told that they can start.\"\n\n\"The stairs are at the far end, and that lot will have locked the landing,\" she says. \"But there's a steward's desk in the linen room. A steward's desk has everything.\""),ifNot='passkey')
d5.on('bump','T',say('The telephone',"\"Read their letters,\" says Pim. \"I'd never say that, as a rule. I iron their things, and I don't look in the pockets. But I'd look tonight.\""))
d5.on('bump','L',say('The passenger lift',"It would like you to know that this floor is Five, and that there are hats."))
d5.on('bump','K',say("The steward's desk","A passkey on a ribbon, a sewing kit, and a list in very exact handwriting. SUITE 4, MR. CRANE. Do not disturb. Do not disagree. Has the other key to the landing, and will not lend it."),flag('passkey'),goal('plan'),once=True)
d5.on('bump','K',say("The steward's desk","A sewing kit. You feel that Mr. Lumen would know if you'd touched it."))
d5.on('bump','A',say('Mrs. Abernathy',"A very old lady in a very large hat is sitting on her luggage, singing. She stops when the verse does.\n\n\"I told them that I'd come to dinner when I'd finished,\" says Mrs. Abernathy. \"That was at eight. It's a long song.\""),
  choice('Mrs. Abernathy',"\"You're the other one who didn't pay,\" she says. \"I won my ticket, too. Isn't it funny? I never win things.\"",opt('"Did you ever have anything to do with a ship called the Morning Star?"','askedabernathy'),opt('"Stay in here, and keep singing."','leftabernathy')),
  say('Mrs. Abernathy',"She folds her hands. They're good hands, with ink in them that must have gone in fifty years ago.\n\n\"I typed it,\" says Mrs. Abernathy. \"I was in the pool. They gave me a page that said it was a crack, and an hour later they gave me a page that said it was a comet. I said, which one? And the gentleman said, dear, just the last one.\"\n\n\"So I typed the last one. I've always been very quick.\"",ifFlag='askedabernathy'),
  say('Mrs. Abernathy',"\"It has nineteen verses,\" says Mrs. Abernathy, \"and in the last one everybody drowns. But it's a cheerful tune.\"",ifFlag='leftabernathy'),
  dict(t='give',title="Mrs. Abernathy's cough mixture",potions=2),flag('abernathy'),ifNot='abernathy')
d5.on('bump','A',say('Mrs. Abernathy',"\"Verse eleven,\" says Mrs. Abernathy. \"Things begin to go wrong for the captain.\""))
d5.on('bump','x',say("The professor's papers","COMETS AND OTHER MISFORTUNES, a lecture by Professor A. Lisle, with slides. There are forty copies, and under them there's a letter from the Corona Line, twenty years old, thanking him for his opinion.\n\nIt says how much the opinion was worth. It's more than the comet weighed."),flag('ev1'),once=True)
d5.on('bump','x',say("The professor's papers","You put the letter in your pocket. The slides are all of the same comet."))
d5.on('bump','z',say('A medal, in a glass case',"TO ALDOUS CRANE, says the card, FOR HIS COURAGE IN A TIME OF LOSS. It's dated eleven days after the Morning Star. It's a very handsome medal. There isn't a mark on it, and there's a cloth next to the case."))
d5.on('bump','y',say("The owner's desk","Everything is in a leather folder, because nobody has ever told him no. A bill for a casing that was never fitted. A sheet of figures: the cost of turning her round, and the cost of not. He's underlined the second one. It was cheaper.\n\nThe key to the landing is in a dish with some mints."),flag('ev2'),flag('plan'),goal('landing'),once=True)
d5.on('bump','y',say("The owner's desk","You take the last mint as well."))
d5.on('bump','Y',say('Your own suite',"You'd nearly forgotten that you had one. There are flowers, and a card. It isn't from the line.\n\nI'm sorry about your holiday, it says. When it's over, please would you tell it the way it was. H.V."),flag('card'),once=True)
d5.on('bump','Y',say('Your own suite',"The bed's been turned down. There's a chocolate on it. It seems a very long time ago."))
d5.on('bump','O',say("The judge's writing desk","There's a letter that begins I ought to have, and stops. Under it there are nine more. They all begin I ought to have. One of them gets as far as a comma.\n\nThe paper says The Honorable Sabine Orr, and the wastepaper basket is full."),flag('ev3'),once=True)
d5.on('bump','O',say("The judge's writing desk","I ought to have. You know how she feels."))
d5.on('bump','D',say('The jewelry box',"There are pearls in it, and a policy. The company that insured the Morning Star paid out in nine days, and never sent anybody to look. The lady who signed for it got a corner office, and, by the look of these, a good deal of the sea."),flag('ev4'),once=True)
d5.on('bump','D',say('The jewelry box',"You leave the pearls. They look like a lot of teeth."))
d5.on('bump','9',say('The grand landing',"It's locked, and it's walnut. Somebody on the other side is humming the same song as the old lady, but not as well."),ifNot='plan')
d5.on('meet','e',fight('Up the stairs, two at a time','m','trooper'),once=True)
d5.on('bump','i',say('The stairs to dinner',"The stairs are marble, and shallow, so that people in long clothes can come down them slowly and be looked at. You go up them the other way.\n\nThere's a coat rail at the top, and a pile of clean napkins. You take one. You couldn't say why."),goto('deck6'))

# ---------- Deck Six: dinner ----------
d6=Deck('deck6','Deck Six','salon',44,26)
d6.data['height']=7
d6.room(1,10,5,5);d6.room(2,3,3,6);d6.room(5,3,24,3);d6.room(2,16,3,8);d6.room(5,20,18,4);d6.room(7,7,22,12);d6.room(30,8,9,8);d6.room(33,18,6,4)
G6=d6.g
for x in range(9,28):G6[6][x]=','
d6.put('S',start(1),(2,12));d6.put('Y',door('The marble stairs',stay=True),(0,12))
d6.put('f',door('The front door of the dining room'),(6,12));d6.put('n',door('The musicians\' gallery'),(3,9));d6.put('k',door('The kitchens'),(3,15));d6.put('K',door('A swing door, with a round window'),(18,19));d6.put('o',door('The smoking room'),(29,12));d6.put('s',door('The strong room',stay=True),(35,17))
G6[16][35]=',';G6[6][28]=','
d6.put('r',sc('rail',0,'The rail of the gallery'),*[(x,6) for x in range(9,28)])
P=lambda r,g,f,**k:dict(race=r,gender=g,figure=f,**k)
guests=lambda name,*p:dict(kind='prop',look='person',place='banquet',dir=2,name=name,**{k:v for k,v in p[0].items()},**{'with':list(p[1:])})
lady,gent,dame,lord=P('terran','f',8),P('venusian','m',7),P('saturnian','f',7),P('neptunian','m',7)
d6.put('t',guests('Table nine',lady,gent,dame),(11,10),(22,10));d6.put('u',guests('Table four',gent,lady,lord),(11,16),(23,16));d6.put('w',guests('Table twelve',dame,lord,lady),(16,9))
d6.put('E',guests('Table six',lady,gent),(11,13),(26,16));d6.put('F',guests('Table seven',lord,dame),(20,9),(17,17));d6.put('G',sc('banquet',2,'A table where everybody has gone under the cloth'),(15,8),(24,13),(13,17),(24,8))
d6.put('O',who('orr',1),(16,14));d6.put('A',who('crane',3),(18,14));d6.put('b',sc('banquet',2,'The top table'),(17,15))
d6.put('i',sc('piano',3,'The piano, with the lid shut'),(27,9));d6.put('I',mark(place='chandelier'),(14,12),(20,12));d6.put('v',sc('plant',2,'A palm that has seen a lot of weddings'),(7,7),(28,18),(7,18),(1,10),(1,14),(30,8),(38,8),(30,15))
d6.put('j',mark(),(7,12));d6.put('1',mark(),(9,14));d6.put('2',mark(),(26,13))
d6.put('a',foes('The one at the front door',2,'trooper'),(9,10));d6.put('B',foes('The one with the list',3,'trooper',path='12'),(14,13));d6.put('c',foes('A woman with a rifle',3,'marksman'),(27,12));d6.put('e',foes('The one with the long blade',0,'enforcer'),(20,17))
d6.put('g',foes('A rifle at the rail',2,'marksman'),(20,4));d6.put('h',foes('Somebody asleep behind a cello',1,'trooper'),(8,4));d6.put('y',foes('Two of them, tasting the soup',2,'trooper','trooper'),(12,21))
d6.put('q',sc('stove',0,'Soup for two hundred'),(8,23),(12,23),(16,23));d6.put('Q',sc('stove',2,'Soup for two hundred'),(8,20),(14,20));d6.put('C',who('cook',3),(21,22));d6.put('X',crate('A drawer of kitchen knives',items=['knives'],potions=1),(5,23))
d6.put('z',sc('crates',2,'Plates'),(5,20),(22,20));d6.put('M',crate('An instrument case with no instrument in it',grenades=3,potions=1),(28,3));d6.put('m',sc('stands',2,'Chairs for an orchestra'),(12,3),(24,3))
d6.put('L',sc('elevator',3,'The passenger lift',sign='LIFT',use='Take the lift'),(38,12));d6.put('+',med('Brandy, and bandages'),(34,8));d6.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(36,8));d6.put('x',sc('cafe',0,'Armchairs, and ash'),(33,14))
d6.put('W',sc('crates',0,'Silver, in felt'),(33,21),(38,21));d6.put('D',mark(),(35,19));d6.put('3',mark(),(27,17));d6.put('4',mark(),(8,8))
d6.on('enter','deck6',say('Deck Six',"There are three ways into the dining room. The front door is in front of you. The gallery is to the north, up where the band sits. The kitchens are to the south, and you can smell them.\n\nIt's full of people in there. Whatever you do, do it carefully. A stray shot is a real one."),goal('dinner'),once=True)
d6.on('bump','Y',say('The marble stairs',"You've only just come up them."))
d6.on('step','j',choice('The front door',"Two hundred faces turn round, very slightly, without anybody moving their heads. Five of the hijackers are in here with them. The one at the door says, \"Who are you?\"\n\nYou still have the napkin.",opt('Hold it up. "Table nine. I went to wash my hands."','napkin',skill='persuasion',rating=15),opt('Hold it up, and put your gun on the floor','gundown'),opt('Drop the napkin','dropped')),
  say('The front door',"\"Table nine,\" says the one at the door, and looks at the list, and looks at the other one. They've both been awake for two days. \"Tell the kitchen that they can start,\" one of them says to the other. \"This is horrible.\"\n\nThey go out together, past you, quite quickly. It's the best lie that you've ever told.",ifFlag='napkin'),
  dict(t='remove',key='a',ifFlag='napkin'),dict(t='remove',key='B',ifFlag='napkin'),mercy(6,ifFlag='napkin'),
  say('The front door',"You put it down, slowly, on the carpet. Nobody has done that tonight. The one at the door is about twenty, and she looks at the gun, and then at you, and then at the door behind you.\n\n\"I've got a sister,\" she says, to nobody. She walks out past you, and she doesn't run until she's round the corner. You pick the gun up again. The others haven't decided yet.",ifFlag='gundown'),
  dict(t='remove',key='a',ifFlag='gundown'),mercy(4,ifFlag='gundown'),toast('Mind the guests','',ifFlag='dropped'),once=True)
for k,n in(('t','Table nine'),('u','Table four'),('w','Table twelve'),('E','Table six'),('F','Table seven')):
    d6.on('shot',k,mercy(-6),flag('hitguest'),toast('That was a passenger','They are sitting very still, and it did not help'))
    d6.on('bump',k,say(n,{'t':"\"We did have a reservation,\" says a gentleman, without moving his lips. \"I only mention it.\"",'u':"\"Is it over?\" says somebody. \"Only I've been holding this spoon since eight.\"",'w':"\"We've been told to think about what we've done,\" says a lady in a great many diamonds. \"I've been through the whole list twice, and I can't think what they mean.\" She sounds as if she can.",'E':"\"Don't look at me,\" says somebody, looking at you. \"I only sold them the paint.\"",'F':"\"Are you the entertainment?\" says a gentleman, with a good deal of hope."}[k]))
for k in 'OAC':d6.on('shot',k,mercy(-6),toast('Careful','That was very nearly somebody'))
d6.on('bump','C',say('The cook',"\"Leek and potato,\" says the cook, who's sitting on an upturned pan with her arms folded. \"Four hours. And they sat there and let it go cold, on purpose, so that it'd mean something.\"\n\nShe nods at the swing door. \"Two in the middle, one with a rifle by the piano, one with a sword by this door here. She's got her back to it. And don't you dare break the window.\""),heal,once=True)
d6.on('bump','C',say('The cook',"\"I'm heating it up again,\" says the cook. \"Somebody's going to eat this.\""))
d6.on('bump','T',say('The telephone',"\"I can hear plates,\" says Pim. \"Is that plates? Oh, that's lovely. Are they eating?\""),ifFlag='names')
d6.on('bump','T',say('The telephone',"\"Don't talk to me,\" says Pim. \"You've got two hundred people in there. Go on.\""))
d6.on('bump','A',say('Aldous Crane',"A large, pink, well-ironed man looks up at you as if you'd brought the wrong wine. \"At last,\" says Aldous Crane. \"I'm Crane. This is my ship. There's a boat on the top deck. You'll take me to it.\"\n\nThe woman next to him says, quite quietly, \"Sit down, Aldous.\" He's already sitting down."),ifNot='names')
d6.on('bump','O',say('Judge Orr',"The woman at the top table is small, and straight, and very old. In front of her there's a sheet of paper, and somebody has put her glasses on top of it.\n\n\"They wanted me to read this aloud,\" says Judge Sabine Orr. \"I've been saying that I couldn't see it.\"\n\nThen the doors go."),
  fight('They have come back for the judge','3','enforcer','trooper'),fight('And from the front','4','trooper','marksman'),heal,
  say('Judge Orr',"It's quiet again. Somebody puts down a spoon.\n\nJudge Orr picks up the glasses, and puts them on. She stands, which takes a while, and two hundred people watch her do it.\n\n\"Aldous Crane,\" she reads. \"Who was told about the crack, and did the sum. Arthur Lisle, who was paid to say that it was a comet. Constance Dunmore, who paid out in nine days, so that nobody would look.\""),
  say('Judge Orr',"She goes on for some time. It's a neat list. Everybody on it did one small thing, and was thanked.\n\n\"She called for help for eleven hours,\" reads the judge. \"There was a ship two hours away. Nobody was sent, because sending somebody would have meant saying why.\"\n\nShe turns over the page, and there's one more name. \"Sabine Orr,\" she reads. \"Who closed the file.\"\n\nShe takes off the glasses. \"Well,\" she says. \"I could see it after all.\""),
  flag('names'),toast('The list of names','214 on one side of it, and 31 on the other'),
  say('Judge Orr',"\"I'll say it again,\" says the judge, \"to anybody. In a court, if there's one that'll have me. I should like that written down, please, before I'm brave enough to change my mind.\"\n\nYou write it down on the napkin. She signs it."),flag('confession'),goal('crane'),ifNot='names')
d6.on('bump','O',say('Judge Orr',"\"I had nineteen drafts,\" says Judge Orr. \"It was only ever one sentence.\""))
d6.on('bump','A',say('Aldous Crane',"\"Very moving,\" says Aldous Crane. His face is shining. \"I'll buy it. The list, the napkin, all of it. What does a person like you make in a year? Say it in a big voice.\""),
  choice('Aldous Crane',"The whole room is looking at you. Some of them have picked up their knives, and not for the soup.",opt('Let him go with the others. He gets a lawyer, like anybody','cranefree'),opt('Lock him in the strong room, with the silver','cranelocked'),opt('Send him up to Hester Vale','cranegiven')),
  say('Aldous Crane',"\"Sensible,\" says Crane, and he's off, faster than you'd have thought, with his napkin still tucked in his collar. He doesn't wait for the others. He doesn't look at the judge. Somewhere above you a door shuts.",ifFlag='cranefree'),
  say('Aldous Crane',"There's a room off the smoking room where they keep the forks. It has a very good door. \"You'll regret this,\" says Crane, through it. \"I'm a regrettable man. No, wait.\"\n\nThe cook hangs the key round her neck, next to her thermometer.",ifFlag='cranelocked'),
  say('Aldous Crane',"One of the hijackers is sitting on the floor by the piano, with her hands on her head. You help her up. \"Take him to her,\" you say. \"To Hester. Not to anybody else.\"\n\nShe looks at him for a long time. \"Come on, Mr. Crane,\" she says. \"Mind the step.\"",ifFlag='cranegiven'),
  mercy(4,ifFlag='cranegiven'),dict(t='remove',key='A'),flag('cranedone'),goal('up6'),ifNot='cranedone')
d6.on('bump','s',say('The strong room',"\"I can offer you a directorship,\" says the door."),ifFlag='cranelocked')
d6.on('bump','s',say('The strong room',"Forks, says the label, and Other."))
d6.on('bump','L',say('The passenger lift',"You could go up now. But there are two hundred people behind you, and one of them has something to read out."),ifNot='cranedone')
d6.on('bump','L',say('The passenger lift',"Behind you, all at once, two hundred spoons begin.\n\nSEVEN, says the lift. OBSERVATION, CORRESPONDENCE, AND THE STARS."),act('act4'))

# ---------- Deck Seven: the radio room ----------
d7=Deck('deck7','Deck Seven','kestrel',40,21)
d7.room(1,8,4,5);d7.room(6,6,10,9);d7.room(7,1,8,4);d7.room(6,16,6,4);d7.room(17,9,7,3);d7.room(25,5,12,11);d7.room(29,1,4,3);d7.room(29,17,4,3);d7.g[4][30]=',';d7.g[16][30]=','
d7.put('S',start(1),(2,10));d7.put('L',sc('elevator',1,'The passenger lift',sign='LIFT',use='Take the lift'),(1,10));d7.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(3,8))
d7.put('d',door('The signals office'),(5,10));d7.put('n',door('The chart room'),(10,5));d7.put('p',door('The post office'),(8,15));d7.put('e',door('The passage to the radio room'),(16,10));d7.put('r',door('The radio room',locked=True,flag='let'),(24,10))
d7.put('f',sc('desk',2,'A desk, with forty telegrams that say HAVING A LOVELY TIME'),(8,8),(12,8));d7.put('F',sc('desk',0,'A desk, with forty telegrams that say HAVING A LOVELY TIME'),(8,12),(12,12));d7.put('h',sc('shelves',2,'Log books'),(6,6),(15,6),(7,1),(14,1));d7.put('H',sc('station',0,'A bank of switches'),(6,14),(14,14),(25,15),(35,15))
d7.put('a',foes('Somebody reading other people\'s telegrams',1,'trooper',path='12'),(10,10));d7.put('1',mark(),(14,8));d7.put('2',mark(),(7,13));d7.put('b',foes('Two of them, with a chart upside down',2,'marksman','trooper'),(12,2));d7.put('c',foes('One of them, knocking on a door',1,'enforcer'),(22,10));d7.put('g',foes('Somebody with a rifle, bored',3,'marksman'),(15,12))
d7.put('G',sc('globe',2,'The chart table',use='Look at the course'),(10,2));d7.put('X',crate('A signal gun, and its rockets',items=['launcher'],grenades=2),(6,19));d7.put('w',sc('crates',2,'Mail for Mercury'),(11,16));d7.put('W',sc('crates',0,'Mail for Mercury'),(9,19),(11,19),(29,19),(32,19));d7.put('+',med(),(25,5))
d7.put('P',who('teller',3),(34,10));d7.put('R',sc('station',3,'The radio',use='Use the radio'),(36,10));d7.put('i',sc('station',2,'Valves, glowing orange'),(27,5),(34,5));d7.put('j',sc('crates',1,'Batteries'),(25,13));d7.put('J',sc('fuel',2,'Batteries'),(29,8),(29,12));d7.put('o',sc('fuel',2,'Batteries'),(32,7),(32,13))
d7.put('x',mark(),(19,10));d7.put('y',mark(),(30,2));d7.put('z',mark(),(30,18))
S7=dict(when='start',once=True,do=[
  say('Deck Seven',"The windows start here. There's nothing in them but stars, and all of them are in the wrong place.\n\nA voice comes out of the wall. It's a woman's voice, and it isn't loud. \"This is Hester Vale,\" it says. \"I'm on the bridge. You've been letting people out. I don't mind that. But please don't touch the radio. It wouldn't be the first time that nobody came.\""),goal('radio')])
d7.on('bump','T',say('The telephone',"\"There's a radio man,\" says Pim. \"Teller. He's older than the radio. He's locked himself in at the end there, and he won't pick up for them, and he won't pick up for me.\"\n\n\"I'll have one more try,\" she says. \"You just knock.\""))
d7.on('bump','L',say('The passenger lift',"CORRESPONDENCE, says the lift, a little sadly. It'll wait."))
d7.on('bump','G',say('The course',"The chart is lit from underneath. A gold line leaves Neptune, and swings in toward Mercury, with a picture of a lady in a sun hat at the end.\n\nThe ship isn't on it. The ship is a small white dot a very long way off to one side, and in front of the dot there's a cross, in pencil. No name. Just a date, twenty years ago tonight."),flag('course'),toast('The ship is not going to Mercury'),once=True)
d7.on('bump','G',say('The course',"The dot is a good deal closer to the cross."))
d7.on('bump','r',say('The radio room',"You knock. Nothing happens for a while. It's a listening sort of nothing.\n\n\"Three knocks,\" says an old voice at last. \"They all do four. You're from the laundry.\"\n\nA bolt goes back, and then another, and then what sounds like a wardrobe."),flag('let'),goal('teller'),ifNot='let')
d7.on('bump','P',say('Teller',"He's a Neptunian, and he's as thin as a coat hanger, and he has headphones on. He doesn't take them off. You get the feeling that he hasn't for some time.\n\n\"I was on nights at Triton,\" says Teller. \"Twenty years ago. I heard her. The Morning Star. She called for eleven hours, very polite, every ten minutes. They told me to log it as weather.\"\n\nHe looks up. \"So I logged it as weather.\""),
  say('Teller',"\"They want me to sit in the dark and think about it,\" he says. \"I've done that. I'd sooner send it. All of it, the whole eleven hours, I kept the tapes. It'll take five minutes to warm up, and the needle will jump on Nine the second I start, and they'll come through all three doors.\"\n\n\"Or you could just call for help,\" says Teller. \"It's your neck.\""),
  choice('What does the message say?',"He puts one finger on the key, as if it were somebody's shoulder.",
    opt('"Send the truth. The tapes, the names, everything, to everybody."','truth'),opt('"We are hijacked. Send a patrol." And nothing about why','mayday'),opt('"Ask what Mr. Crane would pay for it not to be sent."','sold')),
  say('Teller',"He takes off the headphones. It leaves a dent. \"Right,\" says Teller. \"Right.\" He has the tapes in a biscuit tin. He's had them there for twenty years, under the biscuits.",ifFlag='truth'),
  say('Teller',"\"That's sensible,\" says Teller. He looks a little smaller. \"That's what they'll want to hear.\" There's a biscuit tin next to the radio. He moves it out of sight.",ifFlag='mayday'),
  say('Teller',"He asks. It doesn't take long, and there's a number, and the number is enormous. \"They were always quick with a number,\" says Teller. He writes it on a telegram, and gives it to you by the corner. \"I'll send for a patrol, then. That's free.\"",ifFlag='sold'),
  mercy(6,ifFlag='truth'),mercy(-8,ifFlag='sold'),dict(t='pay',amount=5000,note='From the Corona Line, for your discretion',ifFlag='sold'),
  sound('alarm'),toast('The needle has jumped on Nine','Hold the radio room'),
  fight('One door','x','trooper','trooper'),toast('Two minutes','\"Lovely signal,\" says Teller'),
  fight('Two doors','y','enforcer','trooper'),
  say('The voice from the wall',"\"Please don't,\" says Hester Vale. She sounds tired, and quite near. \"I asked nicely. I know what you'll say. You'll say that somebody has to stop. I've been waiting for somebody to stop for twenty years.\""),
  fight('Three doors','z','marksman','trooper'),fight('All of them','x','enforcer','trooper','marksman'),
  sound('win'),heal,flag('sent'),
  say('Teller',"\"Gone,\" says Teller. He holds up one of the headphones, and you put your ear to it. It's eleven hours long, but you only need the start. It's a man's voice, very calm, saying the name of a ship, and saying please.\n\n\"Every set from here to Mercury,\" says Teller. He's crying, and he hasn't noticed. \"They can log THAT as weather.\"",ifFlag='truth'),
  say('Teller',"\"Gone,\" says Teller. \"There's a patrol at Uranus. They say nine hours.\" He puts the headphones back on. \"It's quicker than last time,\" he says.",ifNot='truth'),
  say('The voice from the wall',"\"Rook,\" says Hester Vale, from the wall, not to you. \"Rook, no. Put that down. That isn't what we said. Rook...\"\n\nThere's a noise like a chair. Then a different voice, young, and very pleasant. \"New plan,\" it says. \"We're not reading anything to anybody. I'm going to go and find Mr. Crane.\""),
  flag('rook'),goal('up7'),ifNot='sent')
d7.on('bump','P',say('Teller',"\"He'll be going through the theater,\" says Teller. \"Rook. It's the only way up. Hester's sensible. That one's just young.\"\n\nHe offers you a biscuit. They're terrible."),ifFlag='sent')
d7.on('bump','R',say('The radio',"\"Eleven hours,\" says Teller. \"Every ten minutes. I used to say good night to them.\""))
d7.on('bump','L',say('The passenger lift',"Not yet."),ifNot='sent')
d7.E=[e for e in d7.E if not(e['key']=='L')]
d7.on('bump','L',say('The passenger lift',"CORRESPONDENCE, says the lift, a little sadly. There's still a door at the far end that nobody has knocked on properly."),ifNot='sent')
d7.on('bump','L',say('The passenger lift',"EIGHT, says the lift. THEATER AND WINTER GARDEN. TONIGHT: A MURDER AT THE VICARAGE.\n\nIt's quiet for a moment. LATE ADMISSION AT THE MANAGEMENT'S DISCRETION, it says."),goto('theater'))

# ---------- Deck Eight: the theater ----------
d8=Deck('theater','Deck Eight: the theater','salon',38,21)
d8.data['height']=7
d8.room(1,8,5,5);d8.room(7,4,20,13);d8.room(28,6,8,9);d8.g[8][27]=d8.g[12][27]=','
d8.put('S',start(1),(2,10));d8.put('L',sc('elevator',1,'The passenger lift',sign='LIFT'),(1,10));d8.put('d',door('The stalls'),(6,10));d8.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(3,8));d8.put('v',sc('plant',2,'A palm'),(1,8),(1,12),(5,8),(5,12))
d8.put('s',sc('stands',3,'The stalls'),*[(x,z) for x in(10,13,16,19,22) for z in(6,7,8,12,13,14)])
BACKED.discard('stands')
d8.put('=',mark(place='carpet',dir=1),*[(x,10) for x in range(7,27) if x not in(9,14,19,24)]);d8.put('I',mark(place='chandelier'),(18,9),(18,11))
d8.put('b',sc('banner',2,'A curtain'),*[(x,4) for x in range(8,27,3)],(30,6),(33,6));d8.put('B',sc('banner',0,'A curtain'),*[(x,16) for x in range(8,27,3)],(30,14),(33,14))
d8.put('1',mark(place='carpet',dir=1),(9,10));d8.put('2',mark(place='carpet',dir=1),(14,10));d8.put('3',mark(place='carpet',dir=1),(19,10));d8.put('4',mark(place='carpet',dir=1),(24,10));d8.put('5',mark(),(12,5));d8.put('6',mark(),(12,15))
d8.put('a',foes("Rook's people, in the good seats",3,'trooper','trooper'),(18,5));d8.put('c',foes("Rook's people, in the cheap seats",3,'enforcer'),(14,15));d8.put('e',foes('A rifle in the wings',3,'marksman'),(29,8));d8.put('g',foes('Somebody walking the aisle',3,'trooper',path='14'),(23,9));d8.put('h',foes('And one who likes the scenery',3,'marksman','enforcer'),(31,12))
d8.put('V',who('perrin',3),(30,10));d8.put('W',sc('cafe',0,'The vicarage, as far as anybody can see from the front'),(32,8));d8.put('j',sc('plant',2,'A plant, painted on one side'),(29,7),(34,12));d8.put('k',sc('piano',2,'A piano. In act three there is a body in it'),(34,8));d8.put('m',sc('board',3,'The plot, with string'),(35,9));d8.put('w',sc('shelves',2,'Books, painted on'),(28,6),(35,6));d8.put('X',crate('Props: weapons, various',items=['sword'],potions=2),(35,14));d8.put('+',med('The nurse in act two is a real nurse'),(28,14))
d8.put('Z',door('The stage door, to the winter garden',stay=True),(36,10))
d8.on('enter','theater',say('Deck Eight',"There's a play on. There has been a play on since seven o'clock, because nobody told the actors to stop.\n\nMost of them got away in the interval. One of them is still out there, in a dog collar, on his own, doing all the parts."),goal('stage'),once=True)
d8.on('bump','L',say('The passenger lift',"NO READMISSION, says the lift."))
d8.on('bump','T',say('The telephone',"\"He's gone up through the theater with about ten of them,\" says Pim. \"The rest are still Hester's. You can tell which is which. Hester's lot say sorry.\"\n\nThere's a voice behind her. \"Mr. Lumen says to tell you that there's a stage door,\" says Pim. \"He says do please go round the scenery, and not through it.\""))
d8.on('bump','V',say('Sir Perrin Vole',"\"...and THAT, Inspector, is where I was on the night of the... is this an interval?\" says Sir Perrin Vole. He's a large Jovian in a small dog collar, and he's gone hoarse. \"I daren't stop. As long as I'm talking, they sit down.\"\n\nHe looks out at the seats. \"They were a very good house, you know,\" he says. \"Before.\""),
  choice('Sir Perrin Vole',"\"The young man came through here,\" he says. \"The pleasant one. He asked me where a person would hide, if he were a coward and rather large.\"",opt('"What did you tell him?"','askedvole'),opt('"Who did it? In the play?"','askedplay')),
  say('Sir Perrin Vole',"\"The winter garden,\" says Sir Perrin. \"I was in the middle of a speech. It simply came out.\" He takes off the dog collar and looks at it. \"There's a sword in the props. It's real. The insurance people were furious. Do take it.\"",ifFlag='askedvole'),
  say('Sir Perrin Vole',"\"Everybody,\" says Sir Perrin. \"That's the twist. They each did a little bit.\" He's quiet for a moment. \"It got rather a silence tonight,\" he says. \"There's a sword in the props, by the way, and it's real. Do take it.\"",ifFlag='askedplay'),
  heal,flag('vole'),goal('garden'),ifNot='vole')
d8.on('bump','V',say('Sir Perrin Vole',"\"I shall do the curtain call,\" says Sir Perrin. \"Somebody ought to.\""))
d8.on('shot','V',mercy(-6),toast('He is acting','You are not'))
d8.on('bump','Z',say('The stage door',"It's warm on the other side, and it smells of earth. You'd forgotten about earth."),goto('garden'))

# ---------- Deck Eight: the winter garden ----------
d9=Deck('garden','Deck Eight: the winter garden','winter',38,24)
d9.data['height']=5
d9.room(1,9,4,5);d9.room(6,3,24,18,'.')
for x,z,w,h in((10,6,4,1),(21,6,5,1),(9,9,1,2),(12,10,2,1),(12,12,2,1),(20,10,1,3),(9,14,1,3),(13,16,4,1),(21,16,3,1),(24,12,1,3),(16,3,1,2),(16,19,1,2)):
    for a in range(x,x+w):
        for b in range(z,z+h):d9.g[b][a]='#' # hedges, behind walls with arches
d9.room(31,8,6,7)
d9.put('S',start(1),(2,11));d9.put('Y',door('The stage door',stay=True),(0,11));d9.put('d',door('The garden gate'),(5,11));d9.put('v',sc('plant',2,'Ferns'),(1,9),(4,9),(1,13),(4,13),(31,8),(31,14))
d9.put('t',sc('tree',2,'An orange tree, a long way from anything'),(8,5),(13,4),(19,5),(26,4),(8,18),(12,18),(20,18),(27,18),(16,8),(16,14),(22,12),(27,7));d9.put('r',sc('roses',2,'Roses'),(10,7),(11,7),(12,7),(13,7),(21,7),(22,7),(23,7),(11,14),(12,14),(13,15),(14,15),(21,15),(22,15),(18,3),(18,20),(7,8),(7,14),(24,18),(25,18));d9.put('f',sc('fountain',2,'A fountain, with a fish in it'),(16,11))
d9.put('b',sc('bench',2,'A bench'),(10,3),(22,3));d9.put('R',sc('bench',0,'A bench'),(9,20),(23,20));d9.put('q',sc('pool',2,'The lily pond'),(26,11));d9.put('p',sc('statue',3,'The Spirit of Moderation'),(28,7))
d9.put('a',foes("Rook's people, looking under the roses",0,'trooper','trooper'),(14,8));d9.put('c',foes('A rifle by the pond',3,'marksman'),(25,9));d9.put('e',foes('Somebody cutting down a tree, for no reason',0,'enforcer'),(14,17));d9.put('g',foes('Walking round the fountain',2,'trooper',path='123'),(18,9));d9.put('1',mark(roof=False),(18,13));d9.put('2',mark(roof=False),(14,13));d9.put('3',mark(roof=False),(14,9))
d9.put('A',who('crane',3),(29,16));d9.put('H',who('nell',3,place='talk'),(28,14));d9.put('4',mark(roof=False),(8,11));d9.put('5',mark(roof=False),(17,18));d9.put('6',mark(roof=False),(18,5));d9.put('7',mark(roof=False),(25,15))
d9.put('u',door('The staff stairs',locked=True,flag='saved'),(30,11));d9.put('Z',door('The stairs to Deck Nine',stay=True),(37,11));d9.put('X',crate("The gardener's shed, in a box",potions=2,grenades=3),(6,20));d9.put('+',med('Aloe, mostly'),(6,3));d9.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(34,8))
d9.on('enter','garden',say('The winter garden',"Somebody has put a garden in the sky. There's a glass roof, and past the glass there's everything else, and under it there are orange trees, and gravel, and a fountain with one bewildered fish.\n\nThere are people with guns going through the roses."),goal('findcrane'),once=True)
d9.on('bump','Y',say('The stage door',"\"...is where I was on the NIGHT of the...\" says somebody, faintly."))
d9.on('bump','A',say('Aldous Crane',"He's behind the last orange tree, and most of him shows.",ifFlag='cranefree'),
  say('Aldous Crane',"He's behind the last orange tree, and most of him shows. There's a fork in his hand. The strong room, it turns out, has a very good door and a very poor wall.",ifFlag='cranelocked'),
  say('Aldous Crane',"He's behind the last orange tree, and most of him shows. The hijacker you sent him up with is standing in front of him with her arms out. She hasn't got a gun. \"Hester said talk,\" she says to you. \"Rook said something else. I'm with Hester.\"",ifFlag='cranegiven'),
  say('Aldous Crane',"\"There are more of them coming,\" says Crane. \"That boy looked at me. Nobody's ever looked at me like that. He told me their names. His mother's, and his father's.\" He seems to be waiting for you to tell him that it isn't fair."),
  toast('Rook knows where he is','Keep between him and the trees'),fight('Through the gate','4','trooper','trooper','enforcer'),fight('And over the roses','5','marksman','trooper'),fight('And round the other side','6','enforcer','marksman','trooper'),
  sound('win'),heal,
  say('Aldous Crane',"The last of them sits down on the gravel. The fish goes round.\n\n\"You could have let them,\" says Crane, after a while. It isn't thanks. It's more as if you'd shown him a sum that didn't come out. \"I would have.\""),
  flag('saved'),goal('nine'),ifNot='saved')
d9.on('bump','A',say('Aldous Crane',"He's looking up through the glass. \"I never came and saw it,\" says Aldous Crane. \"The place. They asked me if I'd like to.\""))
d9.on('bump','H',say('Nell',"A hijacker is standing by the pond with her hands where you can see them. She's about sixty, and she's wearing somebody's good coat.\n\n\"Sorry,\" she says. \"I'm Nell. I was the one with the key. I'm Hester's, not his. My brother was a stoker on the Morning Star. He used to send me the labels off jam.\"\n\n\"Hester doesn't want anybody dead,\" says Nell. \"She wants them to stand in it. That's all. Just to go and stand in it, and say.\""),flag('nell'),once=True)
d9.on('bump','H',say('Nell',"\"If she won't listen,\" says Nell, \"tell her that the lamps are all right. I packed them myself. None of them got broken.\""))
for k in 'AH':d9.on('shot',k,mercy(-6),toast('Careful','That was very nearly somebody'))
d9.on('bump','T',say('The telephone',"\"Nine's the bridge,\" says Pim. \"I don't know what to tell you about Nine. I've never been above Four. I know what sort of sheets they have.\"\n\n\"Come back down after,\" she says. \"I've kept your place.\""))
d9.on('bump','u',say('The staff stairs',"It's locked from this side, and Crane has the key, and he's somewhere in here behind a tree."),ifNot='saved')
d9.on('bump','Z',say('The stairs to Deck Nine',"The last stairs are narrow, and white, and there's a rope. CREW ONLY, says a sign.\n\nWell, you've been doing their job all night."),act('act5'))

# ---------- the endings ----------
def endings():
    return [
  say('The boat deck',"Judge Orr is on the stairs with a blanket round her. \"There'll be a hearing,\" she says. \"I've written to them. I got past the comma.\"",ifFlag='truth'),
  say('Aldous Crane',"Mr. Crane goes home in a patrol boat, between two officers. One of them had an uncle on the Morning Star. It's a long way to Mercury, and nobody offers him a mint.",ifFlag='truth',ifNot='leftlog'),
  say('The hijackers',"The ones who gave up are sitting in the promenade, in a row, with cups of tea. Somebody has given them the good cups. When you go by, they stand up.",ifValue=dict(mercy='high')),
  dict(t='end',title='A quiet settlement',text="You have the book, and nobody has heard the call. It turns out that a book can be bought. It isn't a small sum, and every family gets the same, and there's a line at the bottom that says that nobody did anything.\n\nThey sign. They're tired. Hester Vale signs last, and she keeps the pen.\n\nEverybody lives. You'd be surprised how quietly.",ifFlag='log',ifNot='truth'),
  dict(t='end',title='A quiet settlement',text="Everybody has heard the call. But a call is only a voice, and there are people whose job it is to say that voices are sad, and prove nothing. Was there a log? they ask you, very kindly. Did you go and look?\n\nCrane pays. The line changes its name. In the spring somebody puts up a stone with the right number on it, and none of the names.\n\nEverybody lives. The Morning Star is still out there, with her lamps out.",ifFlag='truth',ifNot='across'),
  dict(t='end',title='A quiet settlement',text="Everybody has heard the call. But a call is only a voice, and there are people whose job it is to say that voices are sad, and prove nothing. Was there a log? They ask you that very kindly.\n\nCrane pays. The line changes its name. In the spring somebody puts up a stone with the right number on it, and none of the names.\n\nEverybody lives. You think about the table, and the square with no dust.",ifFlag='truth',ifNot='log'),
  dict(t='end',title='Heroes',text="They give you a medal. Aldous Crane pins it on himself, and there's a band.\n\nFOR COURAGE, it says, IN THE RECOVERY OF THE EVENING STAR. The hijackers were very dangerous people, says the paper, and nobody is sure what they wanted. The lamps are sold, with the rest of the lost property.\n\nIt's a very handsome medal. You keep a cloth next to it. You know exactly what it's for.",ifNot='truth'),
  say('Two hundred and fourteen lamps',"Nobody plans it. The woman with the key opens the first box, and then the cook's there, and Mott, and a lady in a great many diamonds. They take the boats across, back and forth, all night, and they put a lamp in every window that's left.\n\nThe hijackers hold the ladders. The guests hand things up. Judge Orr does the low ones."),
  say('Mr. Lumen',"Mr. Lumen goes over in the last boat, by himself, and he's gone for some time.\n\nWhen he comes back, he stops in front of you, and gives you the small, exact bow. \"There was a step,\" he says. And then, in quite a different voice, a cat's, as far as you can tell: \"And I remember every one of them.\""),
  dict(t='end',title='The names are read',text="It takes Hester Vale forty minutes. She reads them from the book, over Teller's radio, to every set from here to Mercury, and after each one she stops for as long as it takes to say please.\n\nThen the ones on the other list come up, one at a time, and stand where she's standing, and say what they did.\n\nIn the window behind her the Morning Star has her lamps on. There's a face in every one, if you know how to look.\n\nYou go down to the laundry. Pim's kept your place. She has found your suitcase, and she's ironed everything in it."),
]

# ---------- Deck Nine: the bridge ----------
d0=Deck('deck9','Deck Nine','kestrel',36,19)
d0.room(1,7,4,5);d0.room(6,8,11,3);d0.room(7,3,8,4);d0.room(7,12,8,4);d0.room(18,3,13,13)
for z in range(3,16):
    for x in range(31,36):d0.g[z][x]='~'
d0.put('S',start(1),(2,9));d0.put('Y',door('The stairs down',stay=True),(0,9));d0.put('T',sc('station',2,"The ship's telephone",use='Use the telephone'),(3,7));d0.put('d',door("The officers' passage"),(5,9));d0.put('n',door("The captain's cabin",locked=False),(10,7));d0.put('o',door('The chart room'),(10,11));d0.put('k',door('The bridge',locked=True,flag='bridge'),(17,9))
d0.put('a',foes('Two at the door of the bridge',3,'enforcer','trooper'),(15,9));d0.put('b',foes("Rook's people, in the captain's chairs",0,'trooper','marksman'),(12,4));d0.put('c',foes("Somebody drawing on the charts",2,'trooper'),(12,13))
d0.put('C',who('captain',2),(8,4));d0.put('q',sc('desk',0,"The captain's desk"),(14,3));d0.put('h',sc('shelves',2,'Log books, going back to the first voyage'),(7,3),(11,3));d0.put('B',sc('bunks',2,"The captain's bunk"),(12,12))
d0.put('G',sc('globe',0,'The chart table',use='Look at the chart'),(9,13));d0.put('H',sc('shelves',0,'Charts'),(7,15),(14,15));d0.put('X',crate("The officers' locker",grenades=3,potions=3),(7,12));d0.put('+',med(),(14,6))
d0.put('r',sc('cafe',0,'Coffee, still warm'),(11,5));d0.put('t',sc('plant',2,'A plant that has crossed the equator of everything'),(8,3),(13,3),(8,12),(14,12));d0.put('u',sc('globe',0,'Where everything is, and where it was'),(22,5),(22,13));d0.put('w',sc('bow',3,'The bow window',use='Look out of the window'),*[(30,z) for z in(5,6,7,8,10,11,12,13)]);d0.put('W',sc('helm',3,'The wheel'),(30,9))
d0.data['height']=5;d0.data['adrift']=dict(model='corvette',at=[46,9],up=9,size=5,turn=100,roll=24);d0.put('D',sc('desk',1,"The first mate's desk"),(25,6),(25,12));d0.put('i',sc('station',2,'Lights, all green'),(20,3),(24,3),(28,3));d0.put('I',sc('station',0,'Lights, all green'),(20,15),(24,15),(28,15));d0.put('V',who('hester',3),(28,9));d0.put('j',mark(),(19,9));d0.put('x',mark(),(24,9))
S9=dict(when='start',once=True,do=[
  say('Deck Nine',"It's very quiet, and very clean. There's a mat to wipe your feet on, and you do.\n\nThe floor is humming. She's slowing down. Wherever it was that the Evening Star was going, she's nearly there."),goal('captain')])
d0.on('bump','Y',say('The stairs down',"You've come up eight decks. You aren't going back for your hat."))
d0.on('bump','T',say('The telephone',"\"We've all gone up to look,\" says Pim. \"The staff, and the guests, all of us, at the windows on Seven. Nobody said to. There's something out there, love. It hasn't got its lamps on.\""))
d0.on('bump','C',say('The captain',"Captain Osric Thole is tied to his own chair, with his own ties. He has a black eye, and beautiful manners.\n\n\"The code for the bridge is my wife's birthday,\" he says, \"and I'm ashamed to say that I had to look it up. It's in the drawer.\"\n\n\"I was third mate on the Morning Star,\" says the captain. \"I had a cold, that Tuesday. They sent me home.\""),flag('bridge'),heal,goal('rook'),ifNot='bridge')
d0.on('bump','C',say('The captain',"\"Go on,\" says the captain. \"I'll untie myself. I taught them the knots.\""))
d0.on('bump','G',say('The chart',"The white dot and the pencil cross are on top of each other."))
d0.on('bump','k',say('The bridge',"There's a panel of buttons, and it wants four numbers. Behind the door, two people are arguing. One of them is winning, because he isn't listening."),ifNot='bridge')
d0.on('step','j',say('Rook',"The whole front of the bridge is glass, and the glass is full of her.\n\nThe Morning Star is lying on her side in the dark, with no lamps, and her back broken. She's the same ship. She has the same windows. Somebody drew them once, with a face in every one."),
  say('Rook',"There's a woman at the wheel, with gray hair. She doesn't turn round. Between you and her there's a young man in a red scarf, with a very pleasant face.\n\n\"You're the one from the laundry,\" says Rook. \"You know what they did. You've read it, you've got it in your pocket. And you still stood in front of him.\"\n\n\"Rook,\" says Hester Vale.\n\n\"No,\" says Rook. \"I'm finishing this. Then him. Then the lot of them, with the ship on top.\""),
  dict(t='duel',title='Rook',text='He takes off the scarf, and hangs it on the back of a chair. He does it carefully. Somebody must have made it for him.',floor='deck9',at='x',foe='captain-martian',who='rook',health=120),
  flag('rookdown'),
  choice('Rook',"He's on the floor, with one hand on his ribs. The gun is by your foot. He looks about twelve. \"Go on, then,\" says Rook.",opt('Kick the gun away, and give him the scarf','rookspared'),opt('Hit him again','rookstruck')),
  say('Rook',"He looks at the scarf for a while. Then he puts it on, and puts his face in it, and that's the end of Rook, really. What's left is somebody called Daniel, who was six.",ifFlag='rookspared'),
  say('Rook',"It doesn't make the noise that you thought it would. Hester Vale turns round at last, and looks at you, and you see her write something down behind her eyes.",ifFlag='rookstruck'),
  mercy(12,ifFlag='rookspared'),mercy(-25,ifFlag='rookstruck'),heal,goal('hester'),ifNot='rookdown')
d0.on('shot','V',mercy(-10),toast('Hester Vale did not move','She did not even look round'))
d0.on('bump','w',say('The bow window',"There's a hole in her side that you could sail a small boat through. The edges are bent outward. You don't have to be an engineer. It wasn't a comet."))
d0.on('bump','V',say('Hester Vale',"She has one hand on the wheel. There's a paper in the other, soft as cloth, with three colors of crayon on it.\n\n\"She was nine,\" says Hester Vale. \"Tamsin. She went ahead with her aunt. I had one more week of work. It was a treat. She wrote to me from Uranus, to say that the soup was orange.\""),
  say('Hester Vale',"\"I could go straight ahead,\" she says. \"It'd be quick. We'd all be in the same place, then, and they'd have to send somebody.\" Her knuckles are white. \"I wasn't going to. I had lamps. But nobody has said it. Four years, and all those tickets, and not one of them has come up here and said it.\""),
  choice('Hester Vale',"The Morning Star gets a little bigger in the glass.",
    opt('"Judge Orr has said it. She read out every name. Listen, she signed it."','showed',ifFlag='confession',ifValue=dict(mercy=['medium','high'])),
    opt('"It\'s been sent. All eleven hours. Every set from here to Mercury."','told',ifFlag='truth'),
    opt('"There\'s a log over there. Let me go across and get it."','offered',ifValue=dict(mercy=['medium','high'])),
    opt('"Take your hand off the wheel, or I\'ll shoot."','forced')),
  say('Hester Vale',"You give her the napkin. She reads it twice. There's soup on it.\n\n\"That's her name,\" says Hester Vale. \"That's her own name, she's put it last.\" Her hand comes off the wheel one finger at a time.",ifFlag='showed'),
  say('Hester Vale',"She doesn't believe you. Then the speaker over the wheel crackles, and it's a man's voice, very calm, saying the name of a ship, and saying please. After that there's another voice, from somewhere near Saturn. \"We hear you,\" it says. \"Morning Star, we hear you. Oh, God. We hear you.\"\n\nHester Vale sits down on the floor.",ifFlag='told'),
  say('Hester Vale',"\"You'd go in there?\" says Hester Vale. She looks at you as if you'd offered to carry something. \"None of us could. We came all this way, and we got to the window, and none of us could.\"",ifFlag='offered'),
  dict(t='end',title='Two wrecks',text="She nods, as if you'd told her the time. \"There,\" says Hester Vale. \"I did wonder if there'd be anybody.\"\n\nShe doesn't let go. You do shoot. It makes no difference at all to the wheel.\n\nThe Evening Star reaches her sister at four minutes past three. It's logged, afterwards, as a comet.",lost=True,ifFlag='forced',ifValue=dict(mercy='low')),
  say('Hester Vale',"\"All right,\" says Hester Vale. She lets go, and puts her hands up, and the drawing goes up with them. \"All right. You've done your job.\"\n\nShe isn't being unkind. That's what makes it hard to stand there.",ifFlag='forced'),
  flag('stopped'),goal('across'),ifNot='stopped')
d0.on('bump','V',say('Hester Vale',"\"There's a boat at the laundry hatch,\" says Hester Vale. \"It was for me.\"",ifNot='forced'),
  say('Hester Vale',"She's looking past you, at the glass. \"There's a boat at the laundry hatch,\" she says. \"I don't suppose that you'd want it.\"",ifFlag='forced'),
  choice('The Morning Star',"She's a hundred yards away. There's nobody over there to hit. There might be a log.",opt('Take the boat across','across'),opt('Turn the ship round, and go home','home')),
  say('The laundry hatch',"Pim holds the hatch. She's brought a flask, and a coat, and she does up the top button of the coat without asking you.\n\n\"It's the same ship,\" says Pim. \"You know your way round her. You've been hitting people on her all night.\" She stops. \"That's the laundry, over there,\" she says. \"Across from mine. I used to think about her. Whoever she was.\"",ifFlag='across'),
  dict(t='chapter',id='wreck',ifFlag='across'),
  *endings(),ifFlag='stopped')

# ---------- the Morning Star: Deck One again, twenty years dead ----------
dm=Deck('morning','The Morning Star','wreck',len(G1[0]),len(G1),dark={})
dm.g=[list(r) for r in G1]
keep=dict(S=start(1),d=door('The laundry door'),q=door('The door to the crew cabins'),j=door('The door to the service lift'),r=door('Cabin 2'),s=door('Cabin 3'),t=door('Cabin 4'))
back=dict(w=sc('shelves',2,'Towels. They are still folded in threes'),k=sc('crates',2,'Laundry baskets'),B=sc('bunks',0,'Bunks, with the blankets gone'),e=sc('fuel',2,'A boiler, cold'))
back['1']=sc('shelves',0,'Towels. They are still folded in threes');back['2']=sc('crates',0,'Laundry baskets');back['3']=sc('crates',3,'Laundry baskets');back['4']=sc('bunks',3,'Bunks, with the blankets gone')
for z in range(dm.h):
    for x in range(dm.w):
        if dm.g[z][x] not in '#,' and dm.g[z][x] not in keep and dm.g[z][x] not in back:dm.g[z][x]=','
dm.L={**keep,**back}
dm.put('P',sc('desk',2,'An ironing board. The iron is standing on its end',use='Look at the iron'),(3,2));dm.put('K',sc('desk',2,'A desk',use='Look in the desk'),(24,13));dm.put('W',sc('bunks',2,'Bunks, and a wall of small drawings',use='Look at the drawings'),(20,11));dm.put('G',sc('cafe',0,'A table, with a book on it',use='Take the book'),(19,13))
dm.put('T',sc('station',1,"The ship's telephone",use='Answer the telephone'),(3,10));dm.put('L',sc('elevator',1,'The service lift',sign='LIFT'),(3,11));dm.put('m',mark(),(17,8));dm.put('v',mark(),(7,9));dm.put('x',mark(),(10,3))
dm.put('n',sc('station',3,'The place where the crack is',use='Look at the wall'),(21,4))
SM=dict(when='start',once=True,do=[
  say('The Morning Star',"There's no sound at all. You hadn't known how much noise your own ship made, just by being all right.\n\nYou're in the laundry. The door's in the same place. The shelves are in the same place. The towels are folded in threes."),goal('log')])
dm.on('bump','P',say('The iron',"It's standing on its end, the way that you'd put it down if you were called away for a minute, and were careful."))
dm.on('step','x',say('The boiler passage',"This is where the man had his back to you. There's nobody here now, and there wasn't then. You walk on the outsides of your feet anyway."),once=True)
dm.on('bump','n',say('The wall',"It starts at the floor, and it goes up past your head, and it's as wide as your arm. You put your arm in it. Somebody has drawn round the end with chalk, and written a date, and three sets of initials. I.Q. is the last.\n\nThe date's a week before the Tuesday."),flag('crack'),once=True)
dm.on('bump','n',say('The wall',"It's still there. That's rather the point of it."))
dm.on('step','m',say('The crew passage',"All the cabin doors are shut, except that they aren't locked. On your ship, somebody was knocking here."),once=True)
dm.on('bump','K',say('A desk',"There's a sheet of paper, and three crayons. It's a ship, with a lot of windows, and a face in every one. The name on this one is EVENING STAR. FROM ME TO YOU, IN CASE YOU GET HERE FIRST.\n\nShe'd only done half of the windows."),flag('drawing'),once=True)
dm.on('bump','K',say('A desk',"You leave the crayons. She'll have known where she put them."))
dm.on('bump','W',say('A wall of small drawings',"Somebody ran out of paper, and somebody else said that it was all right, just this once, to use the wall. There's a cat. There's a sun. There's a tall gentleman in a steward's jacket, taking a bow, and he's been colored in very carefully.\n\nMr. Lumen, it says. He does voices."),flag('lumenwall'),once=True)
dm.on('bump','W',say('A wall of small drawings',"The cat has a hat on."))
dm.on('bump','G',say('The log',"This was the last warm room. You can tell. They'd brought all the blankets in here, and all the lamps, and put them in a ring.\n\nThe book is on the table, shut, with a pencil next to it. It's the ship's log. For eleven hours somebody kept it, in a neat sort of hand, every ten minutes. Called again. No reply. Sang."),
  say('The log',"The last page isn't an entry. It's a list. It's everybody. Two hundred and fourteen names, and each one has signed for themselves, except for where somebody has held the pencil for a baby.\n\nUnder it, in the neat hand: We should like it known that nobody was unkind."),
  flag('found'),goal('phone'),sound('talk'),toast('Somewhere down the passage','A telephone is ringing'),ifNot='found')
dm.on('bump','G',say('The table',"There's a square on it with no dust, where the book was."))
dm.on('bump','T',say('The telephone',"\"Hello?\" says the telephone. It's a long way off. \"It's Aldous Crane. They've let me use the... Look. I can see your lamp, in the windows. I know what you've got.\"\n\n\"I'll give you anything,\" he says. \"I'll give you the line. All of it. You can paint your name on the side. Just leave it on the table. They're dead. It isn't as if they'd mind.\""),
  choice('The telephone',"The book is heavier than it looks. It has a ribbon in it.",opt('Hang up, and bring it home','log'),opt('"Say that again. The part about the line."','leftlog')),
  say('The telephone',"You put it back on its hook. It rings again almost at once. It goes on ringing for quite a long time, politely, about every ten seconds, and nobody comes.",ifFlag='log'),
  say('The telephone',"You go back, and put the book on the table, in the square with no dust. It fits exactly.\n\n\"Good,\" says Crane. \"Good. You see? Everybody has a number.\" He sounds so relieved. He sounds almost fond of you.",ifFlag='leftlog'),
  goal('leave'),ifFlag='found',ifNot='answered')
dm.on('bump','T',say('The telephone',"It isn't connected to anything. The wire's been cut for twenty years."))
dm.on('step','v',say('The west end of the passage',"You trip. There's a step.\n\nOn your ship there isn't one. People always feel that there ought to be, he said. He'd been told to forget the Morning Star, and he'd done as he was told, all of it, except for the step."),once=True)
dm.on('bump','L',say('The service lift',"The gate's open. There's a small brown suitcase in it, with a label, all ready to go up."))
dm.L['H']=door('The hatch, and the boat',stay=True);dm.g[3][0]='H'
if dm.g[3][1]=='#':dm.g[3][1]=','
dm.on('bump','H',say('The hatch',"The boat's still there, with Pim's flask in it. You haven't got what you came for."),ifNot='answered')
dm.on('bump','H',say('The hatch',"You shut the hatch behind you as quietly as you can. It's a thing that you do in a house at night, when there are people asleep.\n\nAcross the way, all the windows of the Evening Star are lit, and there's somebody standing in every one."),*endings(),ifFlag='answered')
for e in dm.E:
    if e['key']=='T' and e.get('ifFlag')=='found':e['do'].insert(-1,flag('answered'))

# ---------- the story ----------
for d,n in((d3,1.1),(d4,1.2),(d5,1.3),(d6,1.35),(d7,1.5),(d8,1.55),(d9,1.65),(d0,1.8)):d.data['tough']=n
person=lambda id,name,race,gender,figure:dict(id=id,name=name,race=race,gender=gender,figure=figure)
g=lambda **k:[dict(id=a,text=b) for a,b in k.items()]
looks=dict(trooper=dict(race='terran',gender='m',figure=2),marksman=dict(race='saturnian',gender='f',figure=2),enforcer=dict(race='martian',gender='m',figure=2))
act1=dict(id='act1',title='Act One: Below the Waterline',intro="The Evening Star, one night out from Neptune. Nine decks, two hundred guests, and an orchestra.\n\nYou won your {tickets|ticket}. You don't remember entering. Deck One is the laundry, which isn't on the tour, but neither is your suitcase, and somebody thought that they'd seen it down here.",
 start=dict(floor='deck1'),goals=g(out='Get out of the laundry. Hit the guard before he turns round',boiler='Go through the boiler room, to the crew cabins',key='Find the key to Cabin 3. It was in Cabin 4',staff='Let the staff out of Cabin 3',lift='Use the telephone at the service lift, at the west end of the passage',ride='Take the service lift',
  fuse="Put the fuse back in the mail room, at the east end. Your suitcase is in lost property",back='Go back to the service lift, and take it to Deck Three'),
 foeLooks=looks,floors=[dict(id='deck1',name='Deck One',view='wren',fps=True,locked=True,traffic=False,height=3.5,grid=G1,legend=L1),d2.out()],events=E1+d2.E)
act2=dict(id='act2',title='Act Two: The Engine Deck',intro="No lamps and no lifts above here until the engines answer.",start=dict(floor='deck3'),
 begin=dict(flags=['staff','key','fuse','cagekey','form','lamps'],items=['pistol','rifle','saber','shotgun'],potions=1,grenades=2,level=3),
 goals=g(power='Turn on the water in the pump room, to the north, and the breaker in the battery room, to the south',water='Turn on the water, in the pump room to the north',breaker='Throw the breaker, in the battery room to the south',bulkhead='Go west through the bulkhead, and up the stairs',chief='Cross the engine hall, and find the chief engineer in the control room',valve1='Turn the first valve, on the north wall of the engine hall',valve2='Turn the second valve, on the south wall',valve3='Turn the third valve, by the control room',handle='Pull the big handle',up='Take the passenger lift to Deck Five'),
 foeLooks=looks,floors=[d3.out(),d4.out()],events=[S3]+d3.E+d4.E)
act3=dict(id='act3',title='Act Three: Dinner for Two Hundred',intro="The passengers are in the dining room, at the tables, with the soup going cold.",start=dict(floor='deck5'),
 begin=dict(flags=['staff','key','fuse','cagekey','form','lamps','mott','report','slow','power'],items=['pistol','rifle','saber','shotgun','pistols','machinegun'],potions=2,grenades=3,level=5),
 goals=g(passkey="Find a passkey. The steward's desk is in the linen room, the first door on the north side",plan="Get the key to the landing from the owner's suite. Look into the other cabins on the way",landing='Unlock the grand landing at the east end, and go up to dinner',dinner='Free the dining room, and talk to the judge at the top table',crane='Decide what to do with Aldous Crane',up6='Take the lift to Deck Seven. It is past the smoking room'),
 foeLooks=looks,floors=[d5.out(),d6.out()],events=[S5]+d5.E+d6.E)
act4=dict(id='act4',title='Act Four: Off the Chart',intro="The ship isn't going to Mercury.",start=dict(floor='deck7'),
 begin=dict(flags=['staff','key','fuse','cagekey','form','lamps','mott','report','slow','power','names','confession','cranedone','cranefree'],items=['pistol','rifle','saber','shotgun','pistols','machinegun','knives'],potions=3,grenades=4,level=6),
 goals=g(radio='Find the radio room, at the east end, and knock',teller='Talk to Teller, and hold the radio room',up7='Take the lift to Deck Eight',stage='Get across the theater, to the actor on the stage',garden='Go through the stage door, to the winter garden',findcrane='Find Aldous Crane before Rook does',nine='Take the staff stairs to Deck Nine'),
 foeLooks=looks,floors=[d7.out(),d8.out(),d9.out()],events=[S7]+d7.E+d8.E+d9.E)
act5=dict(id='act5',title='Act Five: The Bridge',intro="Something has come up in the bow window.",start=dict(floor='deck9'),
 begin=dict(flags=['staff','key','fuse','cagekey','form','lamps','mott','report','slow','power','names','confession','cranedone','cranefree','course','let','truth','sent','vole','nell','saved'],items=['pistol','rifle','saber','shotgun','pistols','machinegun','knives','launcher','sword'],potions=4,grenades=5,level=8),
 goals=g(captain="Find the captain. His cabin is on the north side of the passage",rook='Go through to the bridge',hester='Talk to Hester Vale',across='Talk to Hester Vale again, when you are ready to go'),
 foeLooks=looks,floors=[d0.out()],events=[S9]+d0.E)
wreck=dict(id='wreck',title='The Morning Star',intro="There's air in her, of a sort. Pim checked it twice.",start=dict(floor='morning'),
 begin=dict(flags=act5['begin']['flags']+['bridge','rookdown','rookspared','showed','stopped','across'],items=act5['begin']['items'],potions=6,grenades=6,level=9),
 goals=g(log="Find the ship's log. The last people aboard were in Cabin 3",phone='Answer the telephone, at the west end of the passage',leave='Go back to the laundry hatch, and take the boat home'),
 foeLooks={},floors=[dm.out()],events=[SM]+dm.E)
st=dict(kind='story',id='nine-decks',title='Nine Decks',blurb="A liner is taken on her first night out, and you are at the bottom of her, in the laundry, with no weapons. Nine decks, five acts and four endings, played in first person from start to finish.",start='act1',maxCrew=1,weapons='found',
 values=[dict(id='mercy',name='Mercy',min=0,max=100,start=40,levels=[{'id':'low','from':0},{'id':'medium','from':25},{'id':'high','from':60}])],
 surrender=dict(value='mercy',spared=3,struck=-12),
 characters=[person('pim','Pim','jovian','f',5),person('lumen','Mr. Lumen','holo','m',1),person('wick','Wick','terran','m',1),person('mott','Mott','mercurian','f',2),person('quill','Ines Quill','uranian','f',2),person('abernathy','Mrs. Abernathy','terran','f',5),person('cook','The cook','jovian','f',2),
  person('orr','Judge Orr','saturnian','f',7),person('crane','Aldous Crane','venusian','m',7),person('teller','Teller','neptunian','m',1),person('perrin','Sir Perrin Vole','jovian','m',7),person('nell','Nell','terran','f',2),person('captain','Captain Thole','terran','m',4),person('rook','Rook','martian','m',4),person('hester','Hester Vale','terran','f',1)],
 chapters=[act1,act2,act3,act4,act5,wreck])
for c in st['chapters']: # every goal that a step names has to exist
    ids={x['id'] for x in c['goals']}
    for e in c['events']:
        for d in e['do']:assert d['t']!='goal' or d['id'] in ids,(c['id'],d['id'])
if __name__=='__main__':
    json.dump(st,open('stories/nine-decks/story.json','w'),indent=1,ensure_ascii=False)
    print(len(st['chapters']),'acts,',sum(len(c['floors']) for c in st['chapters']),'floors,',sum(len(c['events']) for c in st['chapters']),'events')
