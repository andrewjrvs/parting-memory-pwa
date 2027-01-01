"""A plain way to write events, so that what people say needs no quotes round it. Act.script(text, **names) reads it. One directive at the start of a line:

@ bump town.teo if=metteo not=gone goal=party val=people:some|many once      when something happens (bump, last, step, win, meet, enter, start, land), with conditions
@ early town.ned before=ned                     what somebody says until their scene, at every goal before it in the act's list (or goal=x|y, for those goals)
# Title {if=x not=y val=.. pic=.. btn=..}      somebody speaks: the lines under it are the text, and an empty line starts a paragraph. Two # in a row without a text are an error.
#                                              the same title as before
? Title {if=x}                                 a choice: the text, and then a line for each answer: - label => flag, honesty+6, anger-1
! goal('hob'), flag('x')                       any steps, as Python, with the names of kit.py, places.py and the act
> Title | text {if=x}                          a notice
// a remark"""
import re
def conds(t):
    k={}
    for w in t.split():
        if w=='once':k['once']=True;continue
        a,_,b=w.partition('=')
        if a=='if':k['ifFlag']=b
        elif a=='not':k['ifNot']=b
        elif a=='goal':k['ifGoal']=b
        elif a=='before':k['before']=b
        elif a=='act':k['ifAct']=b
        elif a=='val':
            for v in b.split(','):
                n,_,l=v.partition(':');l=l.split('|');k.setdefault('ifValue',{})[n]=l if len(l)>1 else l[0]
        elif a=='pic':k['picture']=b
        elif a=='btn':k['button']=b.replace('_',' ')
        else:raise AssertionError(('what is',w))
    return k
def head(l):
    m=re.match(r'(.*?)\s*\{([a-z]+=[^{}]*)\}\s*$',l);return (m.group(1),conds(m.group(2))) if m else (l,{})
def paras(ls):
    out=[];p=[]
    for l in ls+['']:
        if l.strip():p.append(l.strip())
        elif p:out.append(' '.join(p));p=[]
    return '\n\n'.join(out)
def read(text,names):
    """A list of (when, floor, key, steps, conditions)."""
    ev=[];cur=None;last='';ls=text.strip('\n').split('\n');i=0
    def body():
        nonlocal i;b=[]
        while i<len(ls) and not re.match(r'[@#?!>] |[@#?!>]$|//|- ',ls[i]):b.append(ls[i]);i+=1
        return paras(b)
    while i<len(ls):
        l=ls[i];i+=1
        if not l.strip() or l.startswith('//'):continue
        c,r=l[0],l[1:].strip()
        if c=='@':
            p=r.split(None,2) if r.split()[0]!='start' else [r.split()[0],'']+([r.split(None,1)[1]] if len(r.split())>1 else []);when,where=p[0],p[1];k=conds(p[2] if len(p)>2 else '');floor,_,key=where.partition('.')
            if when in('enter','land','read'):floor,key=None,where
            if when=='start':floor=key=None
            cur=[];ev.append((when,floor,key,cur,k))
        elif c=='#':
            t,k=head(r);last=t=t or last;b=body();assert b and t,('no text',l,ls[i:i+1]);k={**k};m=re.search(r'\s*\{pic=(\w+)\}',b)
            if m:k['picture']=m.group(1);b=b.replace(m.group(0),'')
            bt=k.pop('button',None);cur.append(dict(t='say',title=t,text=b,**({'button':bt} if bt else {}),**k))
        elif c=='?':
            t,k=head(r);last=t=t or last;b=body();o=[]
            while i<len(ls) and ls[i].startswith('- '):
                a,_,z=ls[i][2:].partition(' => ');i+=1;op=dict(label=a.strip())
                for w in filter(None,(x.strip() for x in z.split(','))):
                    m=re.match(r'(\w+)([+-]\d+)$',w)
                    if m:op.setdefault('add',{})[m.group(1)]=int(m.group(2))
                    else:op['flag']=w
                o.append(op)
            assert len(o)>1,(l,'has no answers');cur.append(dict(t='choice',title=t,text=b,options=o,**k))
        elif c=='>':
            r,k=head(r);t,_,x=r.partition('|');cur.append(dict(t='toast',title=t.strip(),text=x.strip(),**k))
        elif c=='!':
            r,k=head(r)
            try:v=eval('['+r+']',names)
            except Exception as e:raise AssertionError((l,repr(e)))
            for x in v:cur+=[dict(y,**k) for y in (x if isinstance(x,list) else [x])]
        else:raise AssertionError(('cannot read',l))
    return ev
