"""Longer ways round. detour() puts new goals in front of one that an act already has, so that a part can be added without touching what was written."""
def detour(a,at,goals,to=None):
    """Whatever set the goal `at` sets the first of `goals` instead: (id, text) each. The last event of the new part sets `at`. to=(old floor, new floor, key): where that step led."""
    n=0
    for e in a.E+a.late:
        hit=False
        for d in e[3]:
            if d.get('t')=='goal' and d['id']==at:d['id']=goals[0][0];hit=True;n+=1
        if hit and to:
            for d in e[3]:
                if d.get('t')=='goto' and d['floor']==to[0]:
                    d['floor']=to[1];d.pop('at',None)
                    if len(to)>2:d['at']=to[2]
    assert n,(a.id,'nothing sets the goal',at)
    i=next(i for i,g in enumerate(a.goals) if g['id']==at);a.goals[i:i]=[dict(id=x,text=t) for x,t in goals]
