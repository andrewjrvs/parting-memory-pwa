"""Who is in the story, and the parts of the town that most of the acts come back to. Each function gives an Act a floor of its own, so that every act can change it."""
from kit import *
def c(id,name,race,gender,figure,combat=None,**k): return dict(id=id,name=name,race=race,gender=gender,figure=figure,**({'combat':combat} if combat else {}),**k)
gun=lambda w,h,a=1,d=0,m=3:dict(weapon=w,health=h,armor=a,damage=d,move=m)
CAST=[c('bryn','Bryn','terran','f',2,gun('pistol',24)),c('bryn2','Bryn','terran','f',2,gun('pistol',26),lost='left'),c('bryn3','Bryn','terran','f',2,gun('pistol',34,2,2),lost='left'),
 c('hob','Hob Tarn','jovian','m',5,gun('fists',60,2,4,2)),c('teo','Teo Lund','venusian','m',1,gun('pistol',24),hat=True),c('marrack','Captain Marrack','neptunian','f',7,gun('rifle',46,2,3)),
 c('sool','Dr. Sool','mercurian','m',5),c('auld','Director Auld','saturnian','f',7),c('ledger','Ledger','holo','m',5,gun('pistol',30,2)),c('lis','Lis','saturnian','f',3,gun('pistol',26)),
 c('ada','Ada Pell','terran','f',5),c('cor','Cor Pell','terran','m',2,gun('fists',30)),c('wim','Wim Pell','terran','m',6,size=.72),c('fenn','Miss Fenn','uranian','f',5),c('osk','Brother Osk','neptunian','m',5),
 c('merrow','Merrow','neptunian','f',1),c('dag','Dag','jovian','f',4,gun('saber',40,2,2)),c('rill','Rill','neptunian','m',4,gun('rifle',28)),c('peg','Peg Ottery','neptunian','f',2),c('ned','Ned, from Halcyon','saturnian','m',3),
 c('ivo','Old Ivo','uranian','m',7),c('nan','Nan','mercurian','f',6,size=.86),c('brandt','Nurse Brandt','terran','f',3),c('pike','Mr. Pike','martian','m',7,gun('rifle',50,2,3)),c('skarn','Skarn','neptunian','f',3),
 c('raider','Raider','neptunian','m',2),c('raiderf','Raider','jovian','m',4),c('raiderw','Raider','neptunian','f',4),c('guard','Halcyon guard','saturnian','m',9),c('guardf','Halcyon guard','saturnian','f',9),c('bigguard','Halcyon guard','jovian','m',9),
 c('tamsin','Tamsin Roe','martian','f',2,gun('rifle',36,1,2)),c('sabe','Sabe Lund','venusian','f',5),c('mirrin','Mirrin','venusian','f',1,size=.62),c('voss','Dr. Voss','jovian','f',3),c('ruth','Ruth Ashby','terran','f',6),
 c('ostrander','Ostrander','uranian','m',2),c('strand','The Colonel','terran','m',7),c('june','June','jovian','f',1),c('vey','Dr. Vey','mercurian','f',3),c('anders','Anders Marrack','neptunian','m',2),
 c('pupil1','A boy','neptunian','m',6,size=.6),c('pupil2','A girl','jovian','f',1,size=.64),c('pupil3','A girl','uranian','f',6,size=.58),c('pip','Pip','neptunian','f',5,size=.64),c('elke','Elke Sool','mercurian','f',5,size=.56),c('hall','Mr. Hall','neptunian','m',7),c('kes','Kes','terran','m',2)]
ENC=dict(id='enceladus',name='Enceladus',port='Underlight',kind='planet',r=10,period=9,color='#dff4ff',size=.3,desc='A white moon, with a sea inside it, and a town on the underside of the ice.',stock=['potion'])
WHALES=[dict(at=[20,40],up=-9,size=1.5,ring=20,speed=.8),dict(at=[53,14],up=3,size=1.15,ring=9,speed=.7,color='#bff0e0'),dict(at=[58,20],up=-6,size=1.8,ring=14,speed=.5)]
# ---------- the town ----------
# Everybody who has a place in the square keeps it from the first act to the last. lines: what they say, by name: a text, a list of steps, or None if they are not there.
def town(a,lines={},id='town',name='Underlight',queue=3,doors=(),lamps='',sign='COMFORT FOR WORKING PEOPLE',**data):
    f=a.floor(id,name,'underlight',44,30,height=5,whales=data.pop('whales',WHALES),**data);f.plan='town'
    f.room('top',3,4,38,3).room('square',14,9,16,9,'.').room('low',3,19,30,3).room('walk',34,8,7,17,'.').room('west',3,8,4,10).room('alley',9,11,3,5)
    for x,z,w,h in((17,7,2,2),(25,7,2,2),(17,18,2,1),(25,18,2,1),(36,7,2,1),(33,20,1,1),(4,7,2,1),(4,18,2,1),(7,13,2,1),(12,13,2,1)):f.hall(x,z,w,h)
    f.view_edge(41,9,2,15)
    for n,x,z,t in(('d_hall',8,3,"The whalers' hall"),('d_chapel',21,3,'The chapel'),('d_office',33,3,'Halcyon House'),('d_kitchen',8,22,"Hob's kitchen"),('d_school',18,22,'The school'),('d_flats',28,22,'The lodging house'),('d_clinic',2,12,'The clinic'),('d_locks',37,25,'The locks')):f.door(x,z,n,way(t))
    f.start('walk',3,15,0)
    f.at('square',7,4,'fountain',sc('fountain','A fountain. It has frozen, and nobody has the heart to thaw it',art='frozen'))
    if isinstance(lines,str):lines={k:'' for k in lines.split()}
    L=lines.get
    def man(k,put,what):
        t=L(k)
        if t is None:return
        put(k,what)
        if t:
            for e in (t if isinstance(t,list) and t and isinstance(t[0],tuple) else [(t,{})]):a.last(id,k,*([S(next(c['name'] for c in CAST if c['id']==k),e[0])] if isinstance(e[0],str) else e[0]),**e[1])
    man('peg',lambda k,w:f.n('square',1,k,w),who('peg','stall',p('neptunian','m',2),sign='EELS'))
    man('ned',lambda k,w:f.n('square',7,k,w),who('ned','stall',sign=sign,art='blue'))
    if queue:f.at('square',9,2,'queue',body('jovian','m',2,'queue',*[p(*x) for x in(('neptunian','f',2),('terran','m',1),('venusian','f',2))][:queue-1]))
    man('ivo',lambda k,w:f.at('square',2,6,k,w),who('ivo','cafe','nan'))
    man('merrow',lambda k,w:f.at('walk',1,4,k,w),who('merrow',doing='point'))
    man('ada',lambda k,w:f.n('low',18,k,w),who('ada','shop',sign='PELL. ROPE, TIN, ODDMENTS'))
    man('wim',lambda k,w:f.at('low',21,1,k,w),who('wim',doing='carry'))
    # The small things and the street lamps stand where they have always stood. Where an act needs the place for something else, that thing is left out.
    # dark: the lamps are out that night, which the name says too
    def street(f):
        for x,z,d,what in STREET_THINGS:f.spare(x,z,sc(*what),d)
        for i,(x,z) in enumerate(((12,5),(32,5),(15,20),(27,20),(39,20))):
            if 'lamp1a' not in f.N:f.spare(x,z,sc('lamppost','A lamp, on a post. '+lamps,art='out') if lamps else sc('lamppost','A lamp, on a post'),2,'post%d'%i)
    f.data['late']=f.data.get('late',[])+[street]
    return f
STREET_THINGS=((28,6,0,('plant','Kelp, in a tub')),(15,12,0,('plant','Kelp, in a tub')),(20,17,0,('plant','Kelp, in a tub')),(19,10,2,('seat','A bench')),(22,20,0,('seat','A bench')),(34,17,1,('seat','A bench with a view')),
  (9,4,2,('banner','Halcyon. Sleep well')),(18,4,2,('barrels','Oil barrels')),(3,4,2,('nets','Nets')),(13,21,0,('nets','Nets')),(5,16,2,('cones','Somebody is mending the pipes')),(6,12,3,('bottles','Empty bottles, small ones, a great many')),(10,11,2,('icerocks','Ice, where the roof has come in a little')))
def kitchen(a,id='kitchen',upstairs=False,name="Hob's kitchen",**data):
    f=a.floor(id,name,'council',24,18,height=4,**data);f.plan='kitchen';f.room('main',2,2,13,9).room('scullery',17,2,5,5).room('yard',17,9,5,6);f.hall(15,4,2,1).hall(19,7,1,2)
    f.door(8,11,'out',way('The door to the street'));f.door(16,4,'swing',door('The back kitchen door'));f.start('main',6,7,0)
    f.n('main',[3,4,5],'stove',sc('stove','The range. It has not been out for nineteen years'));f.n('main',[9,10],'shelves',sc('bowls','Bowls. None of them match'))
    f.at('main',3,4,'table',sc('longtable','A long table',art='b'));f.at('main',9,4,'table2',sc('longtable','A long table',art='a'));f.n('scullery',2,'sink',sc('sink','The sink'));f.e('scullery',3,'sacks',sc('sacks','Flour'));f.s_('yard',1,'bins',sc('bins','The trash cans'))
    f.w_('main',2,'chair',sc('chair','A chair, pulled out a little. Nobody sits in it'))
    if upstairs:f.door(1,8,'stairs',way('The stairs'))
    return f
def hall(a,id='hall',name="The whalers' hall",**data):
    f=a.floor(id,name,'council',30,22,height=7,**data);f.room('main',2,3,22,13).room('back',25,5,3,5);f.hall(24,7,1,1);f.door(12,16,'out',way('The door to the street'));f.start('main',10,11,0)
    f.n('main',[2,19],'flags',sc('flags','The flags of boats that came home'));f.n('main',[6,15],'banner',sc('board','Names. They go up further than you can read',art='names'));f.at('main',10,1,'bones',sc('jaw','The jaw of a whale. You could park a boat in it'))
    for i,(x,z) in enumerate(((3,4),(17,4))):f.at('main',x,z,'bench%d'%i,body('neptunian','m',4,'longtable',p('jovian','f',4),p('neptunian','f',2),p('terran','m',2)))
    # rows of long tables on both sides of the fire, with room to walk between them, and some open floor in front of the fire
    def tables(f):
        for j in range(2,11,2):
            for i in (1,2,3,5,6,7,8,9,10,11,12,13,14,15,17,18,19):
                n=(i*5+j*3)%7
                if f.g[3+j][2+i]==',' and (i!=10 or j==4) and not(j in(4,6) and i in(9,11)) and not(j==10 and i in(12,13,14)):f.at('main',i,j,'table%d'%min(n,3),sc('longtable','A long table, cut all over with names',**({} if n>2 else dict(art='abc'[n]))))
    f.data['late']=[tables]
    f.at('main',10,6,'fire',sc('fire','A fire, in the middle of the floor, the way they like it'));f.e('back',2,'kegs',sc('barrels','Barrels'))
    return f
def clinic(a,id='clinic',name='The clinic',**data):
    f=a.floor(id,name,'ward',28,18,height=4,**data);f.room('ward',2,2,15,7).room('corridor',2,10,24,2).room('office',18,2,7,7).room('store',2,13,6,3);f.door(9,9,'wardd',door('The ward'));f.door(21,9,'officed',door('Dr. Sool'));f.door(4,12,'stored',door('The dispensary',locked=True,rating=35))
    f.door(26,11,'out',way('The door to the street'));f.start('corridor',20,1,3);f.n('ward',[1,4,7],'beds',sc('bunks','A bed, made very tight'));f.n('ward',13,'med',med('The bandage cart'));f.at('office',3,3,'desk',sc('desk','A tidy desk'));f.n('office',[1,2],'books',sc('shelves','Books. They have been read'));f.w_('store',1,'glass',sc('bottles','Small blue glasses, in rows'))
    return f
def dispensary(f,box=None):
    """What there is behind the locked door of the clinic. Put in last, so that the letters of the floor stay as they were for games that are under way."""
    f.s_('store',0,'brown',sc('bottles','Brown bottles, with dust on them',art='brown'));f.s_('store',2,'book',sc('desk',"The doctor's notebook",use='Read',sign='ONE AT A TIME'));f.s_('store',5,'slips',sc('drawers','A cabinet of little drawers',use='Look'))
    f.e('store',1,'leaflet',sc('leaflet','A leaflet from Halcyon House, pinned up',use='Read'))
    if box:f.n('store',5,'tonic',box)
    return f
def chapel(a,id='chapel',name='The chapel',**data):
    f=a.floor(id,name,'comet',20,24,height=8,**data);f.plan='chapel';f.room('nave',4,3,12,16).room('porch',8,20,4,2);f.hall(9,19,2,1);f.door(9,22,'out',way('The door to the street'));f.start('porch',2,0,0);f.at('nave',5,2,'whale',sc('icewhale','A whale, carved out of the ice it hangs in. It has been touched so often that it has no face'))
    for j in(6,9,12):
        f.at('nave',2,j,'pew%d'%j,sc('pews','Pews'));f.at('nave',8,j,'pewb%d'%j,sc('pews','Pews'))
    f.n('nave',[1,9],'glass',sc('blueglass','Blue glass, with the sea behind it'));return f
def school(a,id='school',name='The school',**data):
    f=a.floor(id,name,'council',22,16,height=4,**data);f.room('class',2,2,14,8).room('coats',17,4,3,5);f.hall(16,6,1,1);f.door(8,10,'out',way('The door to the street'));f.start('class',6,6,0);f.n('class',[5,6],'board',sc('board','Drawings of whales. Every one of them is smiling',art='drawings'));f.n('class',[1,12],'books',sc('shelves','Books'));f.at('class',3,4,'t1',sc('foodtable','A small table'));f.at('class',9,4,'t2',sc('foodtable','A small table'));f.at('class',12,2,'globe',sc('globe','A globe of Enceladus. Somebody has drawn the town on the inside'));return f
def boat(f,x,z,name,what,model,**k):
    """A boat that lies at a quay. She takes up two tiles."""
    f.at('quay' if 'quay' in f.rooms else 'dock',x,z,name,ship(what,model=model,**k));f.at('quay' if 'quay' in f.rooms else 'dock',x+1,z,name)
def locks(a,id='locks',name='The locks',ships=True,**data):
    f=a.floor(id,name,'underlight',40,24,height=7,water=1.3,whales=data.pop('whales',[dict(at=[20,30],up=-8,size=1.4,ring=14)]),**data);f.plan='locks';f.room('quay',3,4,24,13,'.').room('shed',29,4,8,7).room('pump',29,13,8,5);f.hall(27,7,2,1).hall(27,15,2,1);f.view_edge(3,17,24,2);f.door(14,3,'out',way('The way up to the town'));f.start('quay',11,1,2)
    f.door(28,7,'shedd',door('The net shed'));f.door(28,15,'pumpd',door('The pump house'))
    if ships:f.moor('quay',7,'wren',ship('The Wren'),2)
    f.at('quay',3,8,'pool',sc('pool','The moon pool. It goes down for ever'));f.at('quay',18,4,'oil',sc('fuel','Oil'));f.at('quay',19,9,'oil2',sc('fuel','Oil'));f.n('shed',[1,2,5],'nets',sc('nets','Nets'));f.n('pump',[2,3],'pumps',sc('drive','The pumps. If they stop, so does the town'));f.e('pump',3,'board',sc('station','The lock board'));f.n('quay',[2,20],'bell',sc('slate','The tide board'));return f
def office(a,id='office',name='Halcyon House',**data):
    f=a.floor(id,name,'salon',28,18,height=6,**data);f.room('lobby',2,8,14,7).room('room',17,3,9,9).room('books',2,2,13,4);f.door(8,15,'out',way('The door to the street'));f.door(16,10,'aulddoor',door('The Director'));f.door(8,7,'booksdoor',door('Accounts')) ;f.hall(8,6,1,1);f.start('lobby',6,5,0)
    f.at('lobby',9,2,'desk',body('saturnian','f',6,'desk',sign='HALCYON'));f.w_('lobby',2,'pic',sc('picsaturn','A painting of the rings, seen from a yacht'));f.dress('lobby',sc('plant','A real fern'),sc('exhibit','The first bottle ever filled'),sc('seat','A very comfortable bench'));f.at('room',4,2,'big',sc('desk',"The Director's desk. There is nothing on it"));f.n('room',[1,7],'rb',sc('shelves','Ledgers, bound in blue'));f.n('books',[1,2,3,9,10,11],'acc',sc('shelves','Ledgers, bound in blue'));return f
def flat(a,id='flat',name='Your room',**data):
    f=a.floor(id,name,'council',14,12,height=3.5,**{'outside':dict(sky='underlight',passing=dict(kind='bubbles',speed=.5)),'whales':[dict(at=[6,-9],up=3,size=1.3,ring=6,speed=.6),dict(at=[10,-13],up=6,size=1.6,ring=9,speed=.5,color='#bff0e0')],**data});f.room('room',2,2,9,7);f.door(6,9,'out',way('The stairs down to the street'));f.start('room',4,5,0);f.n('room',1,'bed',sc('bunks','Your bed'));f.n('room',4,'pane',sc('pane','Your window. It has the sea in it'));f.n('room',7,'shelf',sc('shelves','What you came with'));f.at('room',6,3,'table',sc('foodtable','A table, by the window'));return f

CLOSED=dict(d_hall="It's shut. Somebody inside is singing, and somebody else is asking them not to.",d_chapel="It's shut. The bell rope has been tied up out of the wind.",d_office="The glass doors stay as they are. They know who works here, and who doesn't.",d_kitchen="There's no handle. There's a light under it.",d_school="It's shut. There's a chalk whale on the step, and a smaller one behind it.",d_flats="It's shut. So, by the sound of it, is everybody in there.",d_clinic="A card says BACK SOON, in a neat, slanting hand.",d_locks="The wheel won't turn. The tide's wrong.")
def streets(a,open,town='town',closed={}):
    """Joins the doors of the town to the floors that are there, and gives the others something to say. open: {door: floor}."""
    for d,t in CLOSED.items():
        if d in open:
            f=open[d];a.last(town,d,goto(f,'out'));a.last(f,'out',goto(town,d))
        else:a.last(town,d,S(next(l['name'] for l in [a.F[town].L[a.F[town].N[d]]]),closed.get(d,t)))
# ---------- out of town ----------
def ice(a,id,name,w,h,rooms,halls,start,view='comet',height=4,**data):
    """Tunnels in the ice. rooms: {name: (x, z, w, h)}. halls: a list of (x, z, w, h). start: (room, i, j, dir)."""
    f=a.floor(id,name,view,w,h,height=height,**data)
    for n,r in rooms.items():f.room(n,*r)
    for r in halls:f.hall(*r)
    f.start(*start);return f
def deck(a,id,name,whales=None,**data):
    """The open deck of a whaler, with the sea on both sides. bow, waist and stern. She is steered from the bow, where the windows are."""
    f=a.floor(id,name,data.pop('view','abyss'),36,15,height=data.pop('height',6),whales=whales or [dict(at=[18,-6],up=-3,size=1.6,ring=10,speed=.7),dict(at=[24,22],up=-7,size=1.3,ring=9,speed=.6,color='#bff0e0')],**data);f.plan='deck'
    f.room('stern',2,4,8,7).room('waist',11,3,13,9,'.').room('bow',25,5,8,5);f.hall(10,6,1,3);f.hall(24,6,1,3);f.view_edge(11,1,13,2);f.view_edge(11,12,13,2)
    f.e('bow',2,'helm',sc('helm','The wheel'));f.s_('stern',[1,2],'nets',sc('nets','Nets'));f.n('stern',[3,4],'oil',sc('barrels','Oil barrels, empty'));f.start('stern',5,3,1)
    f.e('bow',[0,1,3,4],'bow',sc('bow','The bow window'));f.at('stern',2,3,'mess',sc('longtable','A long table, bolted down, with names cut in it',art='a'));f.at('stern',3,3,'mess2',sc('longtable','A long table, bolted down, with names cut in it'));return f
ICE=dict(sky='abyss',below='#0a2430',passing=dict(kind='ice',speed=2.2))
SNOW=dict(sky='abyss',below='#0a2430',passing=dict(kind='snow',speed=-.5))
SEA=[dict(at=[36,5],up=-1,size=1.2,ring=9,speed=.8),dict(at=[10,-10],up=5,size=1.6,ring=9,speed=.6),dict(at=[14,19],up=3,size=1.3,ring=8,speed=.7,color='#bff0e0')]
def wren(a,id='deck2',name='The Wren',whales=None,quay=None,outside=None,hatch="There's a great deal of nothing on the other side of it.",**data):
    """The inside of the Wren, as she is in the other stories too (WREN in data.js, which goes one row further up): hold, bunks, galley, chart nook and bridge, with one long passage through them."""
    f=a.floor(id,name,data.pop('view','wren'),28,9,height=3.5,**({'whales':whales} if whales else {}),**({'outside':outside} if outside else {}),**data)
    f.room('hold',2,2,3,5).room('bunks',7,2,3,5).room('galley',12,2,3,5).room('chart',17,2,1,5).room('bridge',17,3,3,3);f.hall(5,4,12,1);f.start('hold',1,2,1);f.door(3,7,'out',way('The hatch'))
    f.at('hold',0,2,'engine',sc('drive','The engine'),d=1);f.n('hold',0,'fuel',sc('fuel','Fuel tanks'));f.s_('hold',2,'medw',med())
    f.n('bunks',[0,2],'bunks',sc('bunks','Your bunks'));f.n('bunks',1,'glass',sc('glass','A window, and a seat'));f.s_('bunks',1,'glass');f.s_('bunks',2,'bunks')
    f.n('galley',0,'galley',sc('stove','The galley stove, with a pot tied to it'));f.n('galley',1,'glass');f.n('galley',2,'books',sc('shelves','Books and tins'));f.s_('galley',0,'tablew',sc('cafe','The table'));f.s_('galley',1,'glass')
    f.n('chart',0,'radio',sc('station','The radio'));f.s_('chart',0,'map',sc('board','A chart of Saturn, and a postcard of a beach'));f.e('bridge',[0,2],'bow',sc('bow','The bow window'))
    a.last(id,'out',goto(*quay) if quay else S('The hatch',hatch))
    for k,t,x in(('engine','The engine',"She runs on one part hydrogen and two parts bad language. There's a spoon jammed in the housing. If you take it out, she stops."),('tablew','The table',"It's bolted down. So are the chairs. The cups aren't, and there are two of them left.")):a.last(id,k,S(t,x))
    return f
def patience(a,id,name='The Patience',outside=None,hatch="There's a great deal of nothing on the other side of it.",**data):
    """The inside of the Patience, with the rooms of PATIENCE in data.js: the stern, a way past the engine on either side, the cabin round its long table, and the wheelhouse."""
    f=a.floor(id,name,data.pop('view','wren'),24,8,height=3.5,**({'outside':outside} if outside else {}),**data)
    f.room('stern',2,1,4,5).room('cabin',9,1,4,5).room('wheel',15,2,2,3);f.hall(6,2,3,1).hall(6,4,3,1).hall(8,3,1,1).hall(13,3,2,1).hall(17,3,1,1);f.start('stern',1,1,1);f.door(3,6,'out',way('The hatch',roof=True))
    f.w_('stern',[1,2,3],'stern',sc('glass','The stern window'));f.n('stern',2,'glass',sc('glass','A window, and a seat'));f.n('stern',3,'fuel',sc('fuel','Fuel tanks'));f.at('stern',3,2,'engine',sc('drive','The engine'),d=3)
    f.s_('stern',0,'rope',sc('crates','Rope, varnish and spare planks',roof=True));f.s_('stern',2,'medw',med())
    f.at('cabin',-1,2,'galley',sc('stove','The galley stove, with a pot tied to it'),d=1);f.at('cabin',1,2,'tablew',sc('longtable','The long table'),d=2);f.at('cabin',2,2,'tablew');f.n('cabin',0,'bunks',sc('bunks','Your bunks'));f.s_('cabin',0,'bunks')
    f.n('cabin',2,'glass');f.s_('cabin',2,'glass');f.n('cabin',3,'books',sc('shelves','Books and tins'));f.s_('cabin',3,'sink',sc('sink','The sink'))
    f.n('wheel',0,'radio',sc('station','The radio'));f.s_('wheel',0,'map',sc('board','A chart of Saturn, with pencil lines all over it'));f.n('wheel',1,'glass');f.s_('wheel',1,'glass')
    a.last(id,'out',S('The hatch',hatch))
    for k,t,x in(('engine','The engine',"It's small, and it's older than you are. Somebody's written on the housing, in pencil: *Knock twice, and then ask nicely.*"),('tablew','The long table',"Somebody made it out of the same planks as the boat. There's a rim round the edge, so that the bowls stay on."),('sink','The sink',"It's one tap, and a plug on a bit of string.")):a.last(id,k,S(t,x))
    return f
