"""People whom the text talks about and who are only there for a while: two men with a handcart, a line of mourners, somebody at a door.
longway.py calls fill(acts) last of all, so that nobody here moves the letters of anything else on a floor."""
from kit import *
def fill(acts):
    A={a.id:a for a in acts}
    def here(act,floor,x,z,key,what,d=2,**when):
        f=A[act].F[floor]
        if f.g[z][x] not in '.,~#':                                         # a mark for a step: somebody stands on it now
            c=f.g[z][x];assert f.L[c]['kind']=='mark',(act,floor,x,z,f.L[c]);f.g[z][x]=','
        assert f.g[z][x] in '.,',(act,floor,x,z,f.g[z][x])
        if when:what=dict(what,only=when)
        f.put(x,z,key,what,d)
    def line(act,floor,key,*steps):A[act].last(floor,key,*steps)
    G=lambda *g:dict(ifGoal=list(g) if len(g)>1 else g[0])
    f=A['act3'].F['cut3'];here('act3','cut3',36,11,'pike3',who('pike'),d=3,**G('drill3'))
    # Kelp Street, with their coats on over their nightclothes
    w=A['act3'].F['town'];w.L[w.N['wim']]['only']=dict(ifNot='kelp3')
    X=dict(name='Somebody from Kelp Street',called='Somebody from Kelp Street')
    here('act3','town',13,19,'wimk',who('wim',doing='sit'),**G('kelp'))
    here('act3','town',10,20,'kelpa',body('neptunian','m',5,'talk',p('terran','f',5),p('uranian','m',1),p('jovian','f',2),**X),d=1,**G('kelp'))
    here('act3','town',13,21,'kelpb',body('terran','m',7,'talk',p('venusian','f',1),p('neptunian','f',1),p('terran','m',1),**X),d=0,**G('kelp'))
    here('act3','town',11,21,'kelpl',sc('lamp','A lantern, on a crate'),**G('kelp'))
    line('act3','town','wimk',S('Wim Pell',"He doesn't look up."))
    for k in('kelpa','kelpb'):line('act3','town',k,S('Kelp Street',"They move up, to let you by."))
    here('act6','kitchen',21,11,'men6',who('raider','talk','raiderf',p('terran','m',1),called='A man with an anchor on his arm'),d=3,**G('men6'))
    here('act6','night6',39,19,'teow',who('teo',doing='point'),d=3,**G('town6'))
    here('act7','town19',32,19,'ladsp',who('guard','talk','bigguard',called='A man in a Halcyon cap'),d=3,**G('lads19'))
    here('act7','town19',32,21,'cart19',sc('stall','A handcart, with a sheet over it',art='cart'),d=3,**G('lads19'))
    here('act7','low7',39,13,'caps7',who('guard','talk','bigguard','guard','bigguard',called='A man in a Halcyon cap'),d=3,**G('crate7'))
    here('act7','low7',41,11,'blue7',sc('crates','A blue crate, with ribbons on it. It came down on a rope'),**G('crate7'))
    here('act7','low7',39,17,'line7a',body('uranian','f',5,'talk',p('terran','m',1),p('neptunian','m',5),p('jovian','f',2),name='Somebody in the line',called='Somebody in the line'),d=0,**G('crate7'))
    here('act7','low7',42,17,'line7b',body('terran','m',5,'talk',p('venusian','f',1),p('neptunian','f',1),p('terran','f',2),name='Somebody in the line',called='Somebody in the line'),d=0,**G('crate7'))
    for k in('line7a','line7b'):line('act7','low7',k,S('The line',"Nobody in the line looks at you. They're looking at the crate."))
    # the men who stop to watch somebody carry an onion
    here('act7','locks',24,11,'bollard',body('jovian','m',1,doing='nod',name='A fat man, asleep on a bollard'),d=3,**G('crates'))
    here('act7','locks',24,5,'toss',body('terran','m',5,'talk',p('neptunian','m',4),name='Two men, playing pitch-and-toss',called='Two men, playing pitch-and-toss'),**G('crates'))
    line('act7','locks','bollard',S('A fat man, asleep on a bollard',"He's snoring. There's a gull's feather stuck to his lip, and it goes in and out."));line('act7','locks','toss',S('Two men, playing pitch-and-toss',"\"Mind your back,\" says one of them. They both stop, to see you pick something up."))
    here('act7','town',13,19,'mrhall',who('hall',doing='sit',name="An old man on the step, with a whaler's hat in his hands",called='An old man'))
    line('act7','town','mrhall',S('An old man',"He nods to you. He thinks that you're just somebody going by."))
    c=A['act7'].F['chapel']                                                     # they are in the kitchen until then
    for k in('hobc','pipc'):c.L[c.N[k]]['only']=G('lamp')
    here('act7','chapel',12,14,'nedc',who('ned'),d=0,**G('lamp'));here('act7','chapel',5,17,'lornec',body('neptunian','m',4,'talk',p('uranian','m',1),p('jovian','f',2),called='Lorne'),d=0,**G('lamp'));here('act7','chapel',13,17,'linec',body('terran','f',5,'talk',p('neptunian','m',5),p('venusian','f',1),p('terran','m',1),name='Some of them from the line',called='Somebody from the line'),d=0,**G('lamp'))
    line('act7','chapel','nedc',S('Ned',"He's holding his paper hat. He's folded it so small that it won't ever go back."));line('act7','chapel','lornec',S('Lorne',"He doesn't get up. He moves his feet, so that you can go by."));line('act7','chapel','linec',S('Somebody from the line',"They've come straight here. They've still got their blankets on."))
    here('act9','pat9',3,5,'girl9',body('venusian','f',2,name="The girl who couldn't do her shoes up",called='The girl',roof=True),d=0,**G('hatch9'))
    A['act9'].F['pat9'].later.update({(3,6),(2,5)})                                        # she's at the hatch, and it can't be used while she is there
    here('act9','day9',24,8,'ord9',body('jovian','m',3,called='An orderly',name='An orderly'),d=3);line('act9','day9','ord9',S('An orderly',"\"All in good time,\" says the orderly. He's got his hands behind his back."))
    here('act9','garden',17,12,'auld9',who('auld'),d=0,**G('auld9'));here('act9','garden',16,13,'pike9',who('pike'),d=0,**G('auld9'))
    for i,x in enumerate((14,19)):here('act9','garden',x,13,'white%d'%i,body('saturnian','m',3,'talk',p('saturnian','f',3),p('jovian','m',3),p('neptunian','m',3),called='An orderly',name='Some of the orderlies'),d=0,**G('auld9'))
    here('act9','garden',19,6,'lisg',who('lis'),**G('auld9'))
    here('act9','dock9',12,7,'lis9',who('lis'),**G('boat9'));here('act9','dock9',14,6,'out9a',body('venusian','f',2,'talk',p('terran','m',7),p('uranian','f',2),p('jovian','f',2),name='Some of the eleven',called='One of the eleven'),**G('boat9'));here('act9','dock9',16,6,'out9b',body('terran','m',5,'talk',p('neptunian','f',1),p('terran','f',5),p('neptunian','m',5),name='Some of the eleven',called='One of the eleven'),**G('boat9'))
    here('act9','town',9,21,'hob9',who('hob'),d=3,ifGoal='home9',ifFlag='ada_home');line('act9','town','hob9',S('Hob Tarn',"He's counting them, over your head. You see his lips going."))
    here('act11','town',38,24,'skarn2',who('skarn'),d=0,**G('low2'));line('act11','town','skarn2',S('Skarn',"She's got a coil of rope over her shoulder. \"I know all of the holes,\" says Skarn. \"I lived in most of them.\""))
    # the long white streetcar, and the people who are getting on it
    for i,(x,part)in enumerate(((24,'back'),(25,'door'),(26,'front'))):here('act11','town',x,11,'car%d'%i,sc('tram','A long white streetcar, with curtains. BRIGHTWATER, it says',art=part),**G('tram'))
    Q=dict(name='People, getting on',called='Somebody in the line')
    for i,(x,z,b)in enumerate(((27,12,('uranian','m',1,'f')),(28,13,('terran','f',5,'m')),(29,14,('neptunian','m',5,'f')),(23,12,('jovian','f',2,'m')),(22,14,('venusian','f',1,'m')))):
        here('act11','town',x,z,'getting%d'%i,body(b[0],b[1],b[2],'talk',p('terran',b[3],1 if b[3]=='m' else 2),p('neptunian',b[3],1),p('jovian',b[3],1 if b[3]=='m' else 2),**Q),d=3 if x>25 else 1,**G('tram'));line('act11','town','getting%d'%i,S('The line',"There isn't any pushing. They're helping each other up the step."))
    for i in range(3):line('act11','town','car%d'%i,S('The streetcar',"It's warm. You can feel it from here. All of the curtains are clean."))
    here('act11','kitchen',17,14,'sixty',sc('crates','A crate, with a note on it'),d=1,**G('crate'));line('act11','kitchen','sixty',S('A crate',"There's a note on it."))
    here('act11','town2',37,13,'nedw',who('ned',doing='point'),d=0,**G('ned11'));here('act11','locks11',12,16,'auldg',who('auld'),d=3,**G('auld11'))
    for m in('kitchen3',):
        f=A['act11'].F[m];f.L[f.N['chair']]['then']=dict(ifFlag='hob_here',who='hob',doing='sit',name='Hob, in the chair')
    for i,(x,z,b)in enumerate(((6,11,('neptunian','m',4)),(13,11,('jovian','f',4)),(5,13,('terran','m',1)),(14,13,('uranian','m',1)),(6,17,('terran','f',5)),(13,17,('venusian','f',1)),(8,18,('neptunian','f',1)),(12,18,('jovian','m',1)))):
        here('act11','chapel',x,z,'up%d'%i,body(*b,'talk',p('terran','f',2),p('neptunian','m',5),p('terran','m',5),name='People, in their blankets',called='Somebody in a blanket'),d=0,**G('bell'));line('act11','chapel','up%d'%i,S('The chapel',"They don't say anything. They're looking at the rope."))
    here('act12','works12',37,13,'fore12',body('jovian','m',3,name='The foreman',called='The foreman'),d=3,**G('foreman12'));here('act12','walk12',34,11,'brynw',who('bryn3',doing='work'),d=0,ifFlag='peace_bryn')
    line('act12','walk12','brynw',S('Bryn',"\"I checked it three times,\" says Bryn. She's doing it again."))
