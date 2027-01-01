"""How the people who stand or sit by themselves hold their bodies, where it isn't said where they are put down. One line for each pose: floor:person,
the person being a character, a name, or race, gender and figure. act4/town:wim is for one act only. THIS GIVES THE STORY AWAY."""
POSES=dict(
 talk='school:fenn school2:fenn office:auld act2/clinic:sool office:pike chapel:osk pitx:The_caller ship3:rill line9:lis walk12:merrow',
 ground='''tunnels:merrow ragged:skarn act4/school:wim cut3:fenn cut3:osk cut3:Tam_Hosken cut3:merrow break:bryn ward4:neptunianf2 crush4:osk crush4:A_man_with_a_lunch_box
  bunk:teo low:uranianm7 stair5:Somebody_that_you_know night3:cor low7:A_woman_by_the_pump low7:The_man_with_the_spoon stores:terranm1 pat9:ada ship2:hob low11:marrack
  act11/town:terranm2 act11/town:jovianf2 act11/town:neptunianm5 act11/town:venusianf1 town2:terranm2 pit11:hob lowb:The_woman_by_the_pump lowb:Bartholomew lowb:The_old_fighter''',
 doze='bunk:pip lodge:Somebody_under_a_blanket gant:Mr._Gant',
 nod='act3/pells:cor locks19:A_fat_man,_asleep_on_a_bollard top:terranm1 night9:terranf1 kitchen2:pip bar:strand',
 sit='act3/town:wim', stand='act4/town:wim kitchen:terranf1', cradle='stair5:A_woman_with_a_package')
def pose(chapters):
    want={k:d for d,l in POSES.items() for k in l.split()};used=set()
    for c in chapters:
        for f in c['floors']:
            for key,l in f['legend'].items():
                if l.get('look')!='person' or l.get('place'):continue
                who=(l.get('who') or l.get('called') or l.get('name') or l['race']+l['gender']+str(l.get('figure',1))).replace(' ','_')
                for k in(f['id']+':'+who,c['id']+'/'+f['id']+':'+who):
                    if k in want:l['doing']=want[k];used.add(k)
                # whoever sits by a wall has it at their back, unless they were turned another way
                if l.get('doing') in('sit','ground','doze','nod') and l.get('dir',2)==2:
                    g=f['grid'];z=next(i for i,r in enumerate(g) if key in r);x=g[z].index(key);wall=[g[z+b][x+a]=='#' for a,b in((0,-1),(1,0),(0,1),(-1,0))]
                    if not wall[0]:l['dir']=next(((i+2)%4 for i in(2,1,3) if wall[i] and not wall[(i+2)%4]),2)
    assert not set(want)-used,('nobody like that',sorted(set(want)-used))
