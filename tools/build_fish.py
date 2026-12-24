"""Sculpts every fish with Sculta, then packs them into fish-data.js.

    python3 tools/build_fish.py

Needs Python 3 and Node (Sculta runs through npx). Each fish is about 2 units long, nose towards +x.
"""
import base64,json,math,pathlib,struct,subprocess,tempfile

def rgb(h): return '(%.3f,%.3f,%.3f)'%tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def T(e,s=None,r=None,m=(0,0,0)):
    if s:e+=' | scale(%.3f,%.3f,%.3f)'%s
    for q in (r or []):e+=' | rot(%.1f,%.1f,%.1f)'%q
    return e+' | move(%.3f,%.3f,%.3f)'%m
def ico(k,r,m,s=(1,1,1),rot=None,sub=1): return (T(f'icosphere({r},subdiv={sub})',s,rot,m),k)
def lathe(k,pts,m=(0,0,0),segs=8,rot=None,s=None): return (T('revolve([%s],segs=%d)'%(','.join('(%.3f,%.3f)'%p for p in pts),segs),s,rot,m),k)
def cone(k,r,h,m,rot=None,segs=4): return (T(f'cone({r},0.004,{h},segs={segs},z0=0)',None,rot,m),k)
def fin(k,pts,t=.05,m=(0,0,0),rot=None): # a flat fin in the fish's own upright plane
    a=sum(pts[i-1][0]*pts[i][1]-pts[i][0]*pts[i-1][1] for i in range(len(pts)))
    p=pts if a>0 else pts[::-1]
    return (T('extrude2d([%s],%.3f,%.3f)'%(','.join('(%.3f,%.3f)'%q for q in p),-t/2,t/2),None,[(90,0,0)]+(rot or []),m),k)
# a part is (Sculta expression, colour, how to finish it). The colour can be a function of where a facet sits, which is
# how backs, bellies, bars and stripes are painted. 'warp' bends a part and 'flat' keeps only the two faces of a fin.
def mix(a,b,t): return '%02x%02x%02x'%tuple(round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (0,2,4))
def noise(*v): q=math.sin(sum(x*k for x,k in zip(v,(12.9898,78.233,37.719))))*43758.5453;return q-math.floor(q)
# outlines from tail to nose: (how far along, how thick)
SHAPE={
 'std':[(0,.17),(.08,.24),(.2,.5),(.42,.9),(.6,1),(.76,.88),(.88,.62),(.96,.33),(1,0)],
 'slim':[(0,.24),(.08,.34),(.2,.6),(.42,.93),(.62,1),(.78,.88),(.9,.58),(.97,.3),(1,0)],
 'round':[(0,.16),(.07,.24),(.16,.56),(.34,.95),(.54,1),(.72,.9),(.86,.64),(.95,.36),(1,0)],
 'big':[(0,.16),(.08,.24),(.24,.48),(.5,.8),(.72,1),(.85,.94),(.94,.68),(.985,.36),(1,0)],
 'long':[(0,.12),(.12,.5),(.3,.88),(.6,1),(.8,.96),(.92,.74),(.975,.42),(1,0)],
 'pike':[(0,.3),(.08,.42),(.2,.78),(.42,1),(.66,1),(.78,.86),(.86,.56),(.94,.42),(.985,.3),(1,0)]}
def thick(kind,u): # a smooth curve through the outline
    P=SHAPE[kind];u=min(1,max(0,u));i=next(i for i in range(len(P)-1) if u<=P[i+1][0]);p,q=P[i],P[i+1];h=q[0]-p[0];t=(u-p[0])/h
    m=lambda j:0 if 0<j<len(P)-1 and (P[j+1][1]-P[j][1])*(P[j][1]-P[j-1][1])<=0 else (P[min(j+1,len(P)-1)][1]-P[max(j-1,0)][1])/(P[min(j+1,len(P)-1)][0]-P[max(j-1,0)][0])
    return max(0,(2*t**3-3*t*t+1)*p[1]+(t**3-2*t*t+t)*h*m(i)+(3*t*t-2*t**3)*q[1]+(t**3-t*t)*h*m(i+1))
def fan(k,base,tips,n,notch=.12,m=(0,0,0),rot=None,shade=.16,tip=None): # a fin with rays: panels in two tones with a scalloped edge
    l=[0]
    for p,q in zip(tips,tips[1:]):l.append(l[-1]+math.dist(p,q))
    def along(P,u):
        d=u*l[-1];i=next(i for i in range(len(P)-1) if d<=l[i+1]+1e-9);t=(d-l[i])/((l[i+1]-l[i]) or 1);return tuple(a+(b-a)*t for a,b in zip(P[i],P[i+1]))
    o=[];lerp=lambda p,q,t:tuple(a+(b-a)*t for a,b in zip(p,q))
    for i in range(n):
        u,v=i/n,(i+1)/n;b0,b1=(lerp(base[0],base[-1],w) for w in(u,v));t0,t1=along(tips,u),along(tips,v);e=lerp(lerp(t0,t1,.5),lerp(b0,b1,.5),notch)
        pts=[b0,b1,t1,e,t0];pts=[q for j,q in enumerate(pts) if math.dist(q,pts[j-1])>.004]
        c=tip[0] if tip and i in tip[1] else k
        o.append((fin(k,pts,.014,m,rot)[0],mix(c,'000000',shade) if i%2 else c,{'flat':1}))
    return o
TOPS={'tri':[((.24,-.2),[(.14,.2),(-.02,.66),(-.28,.34)],6,.1)],
 'spiky':[((.36,-.12),[(.32,.3),(.16,.66),(-.02,.6),(-.16,.28)],7,.42),((-.13,-.48),[(-.14,.42),(-.3,.62),(-.55,.36)],5,.12)],
 'sail':[((.36,-.5),[(.26,.5),(.12,.66),(-.2,.46),(-.6,.42)],10,.14)],
 'back':[((-.34,-.62),[(-.4,.25),(-.52,.8),(-.76,.42)],6,.1)],'low':[((.45,-.74),[(.36,.3),(0,.34),(-.5,.36),(-.84,.2)],12,.2)],
 'two':[((.34,.0),[(.3,.35),(.16,.64),(-.06,.12)],6,.4),((-.1,-.44),[(-.14,.5),(-.3,.36),(-.54,.24)],5,.12)]}
def fish(back,belly,fins,L=1,H=.42,W=.24,kind='std',tail='fork',top='tri',eye='e8c86a',es=.085,bands=(),line=None,spots=None,extra=(),low=True,
         side=None,under=None,arch=.0,mouth=.88,scales=.07,head=None,worms=None,mottle=None,tailtip=None,adipose=False,finlets=None,jaw=0,flank=(.34,-.42)):
    side=side or mix(back,belly,.38);under=under or fins
    r=lambda x:thick(kind,(x/L+1)/2);cam=lambda x:arch*H*(1-(x/L)**2);zt=lambda x:cam(x)+r(x)*H;zb=lambda x:cam(x)-r(x)*H
    edges=[.735,.755]+[e for _,a,q in bands for e in(a,q)]
    us=sorted({0,1,*[.5-.5*math.cos(math.pi*(i/15)**.92) for i in range(1,15)]});us=[u for u in us if u in(0,1) or all(abs(u-e)>.022 for e in edges)];us=sorted(set(us)|set(edges))
    def paint(x,y,z):
        u=(x/L+1)/2;R=max(.02,r(x)*H);v=(z-cam(x))/R;w=v+.1*math.sin(x*7)
        c=back if w>flank[0]+.22 else mix(back,side,.55) if w>flank[0] else side if w>flank[1]+.2 else mix(side,belly,.6) if w>flank[1] else belly
        if head and u>.745:c=head if v>-.45 else mix(head,belly,.6)
        if line and abs(v-line[2])<line[1] and u<.95:c=line[0]
        for q,a,e in bands:
            if a-.001<=u<=e+.001 and v>(-.55 if e<.84 else -2):c=q
        if worms and u<.74 and v>-.45 and math.sin(x*21+math.sin(v*5+x*4)*1.9+(y>0))>.15:c=worms
        if mottle and v>-.3 and noise(round(x*5),round(v*2.4),y>0)>.62:c=mix(c,mottle,.75)
        if .735<=u<=.755 and -.62<v<.66:return mix(c,'000000',.42) # the edge of the gill cover
        if u<.735 and scales:c=mix(c,'ffffff' if noise(x,v,y)>.5 else '000000',scales) # a shimmer of scales
        elif u>.755:c=mix(c,'000000',.05)
        return c
    p=[(0,-1)]+[(max(.004,thick(kind,u)),u*2-1) for u in us if u<1]+[(0,1)]
    o=[lathe(None,p,(0,0,0),14,[(0,90,0)],(H,W,L))];o=[(o[0][0],paint,{'warp':lambda x,y,z:(x,y,z+cam(x))})]
    # mouth: a dark slit that follows the snout, with a lip under it
    mz=cam(L*.95)-H*.1;hw=lambda x:W*math.sqrt(max(0,r(x)**2-((mz-cam(x))/H)**2))
    xs=[L*(2*(mouth+(1-mouth)*t)-1) for t in(0,.25,.5,.75,.92)];xs=[x for x in xs if hw(x)>.004] or [L*.8]
    out=[(x,hw(x)+.012) for x in xs]+[(xs[-1]+.045+jaw*.04,0)]+[(x,-hw(x)-.012) for x in xs[::-1]]
    o.append((T('extrude2d([%s],-0.012,0.012)'%','.join('(%.3f,%.3f)'%q for q in (out if sum(out[i-1][0]*out[i][1]-out[i][0]*out[i-1][1] for i in range(len(out)))>0 else out[::-1])),None,None,(0,0,mz)),mix(back,'100808',.78)))
    # eyes: white, a coloured iris, a pupil and a glint
    ex=L*.68;ez=cam(ex)+H*r(ex)*.34;ey=W*r(ex)*math.sqrt(1-.34**2)
    for s in(-1,1):
        at=lambda d,q=0,z=0:(ex+q,s*(ey-es*.32+d),ez+z);turn=[(-s*90,0,0),(0,0,-s*14)]
        o+=[lathe('fbfaf2',[(0,0),(es,0),(es*.86,es*.42),(es*.5,es*.62),(0,es*.66)],at(0),9,turn),lathe(eye,[(0,0),(es*.72,0),(es*.6,es*.12),(0,es*.14)],at(es*.6),9,turn),
            lathe('14141c',[(0,0),(es*.46,0),(es*.36,es*.09),(0,es*.1)],at(es*.71),8,turn),cone('ffffff',es*.17,es*.1,at(es*.8,es*.17,es*.2),turn,5)]
    # fins, each with its rays
    b=-L+.1;hb=max(.05,r(b)*H*.92);h=H*.95+.1
    tails={'fork':([(b-.44,h),(b-.33,h*.52),(b-.2,0),(b-.33,-h*.52),(b-.44,-h)],8,.1),'fan':([(b-.24,h*.74),(b-.38,h*.42),(b-.42,0),(b-.38,-h*.42),(b-.24,-h*.74)],8,.1),
      'moon':([(b-.46,h*1.3),(b-.22,h*.6),(b-.12,0),(b-.22,-h*.6),(b-.46,-h*1.3)],8,.04),'point':([(b-.05,.1),(b-.3,.09),(b-.52,0),(b-.3,-.09),(b-.05,-.1)],6,.1),
      'shark':([(b-.66,h*1.35),(b-.36,h*.6),(b-.22,0),(b-.24,-h*.45),(b-.3,-h*.72)],8,.08)}[tail]
    if tail=='moon': # a crescent, too slim for rays: just a darker front half
        c=cam(b)
        for d in(1,-1):
            for k,pts in((mix(fins,'000000',.22),[(b+.05,0),(b+.05,hb),(b-.46,h*1.3),(b-.1,h*.34)]),(fins,[(b+.05,0),(b-.1,h*.34),(b-.46,h*1.3),(b-.21,h*.38),(b-.14,0)])):
                o.append((fin(k,[(x,c+z*d) for x,z in pts],.016)[0],k,{'flat':1}))
    else:o+=fan(fins,[(b+.06,cam(b)+hb),(b+.06,cam(b)-hb)],[(x,z+cam(b)) for x,z in tails[0]],tails[1],tails[2],tip=tailtip)
    for (x0,x1),tips,n,notch in TOPS.get(top,()):
        o+=fan(fins,[(x0*L,zt(x0*L)-.03),(x1*L,zt(x1*L)-.03)],[(x*L,zt(min(x0,max(x1,x))*L)+q*H) for x,q in tips],n,notch)
    if adipose:o+=fan(fins,[(-.5*L,zt(-.5*L)-.02),(-.62*L,zt(-.62*L)-.02)],[(-.56*L,zt(-.56*L)+.1),(-.7*L,zt(-.6*L)+.09)],2)
    if low:o+=fan(under,[(-.16*L,zb(-.16*L)+.03),(-.5*L,zb(-.5*L)+.03)],[(-.24*L,zb(-.2*L)-H*.52),(-.42*L,zb(-.4*L)-H*.4),(-.62*L,zb(-.5*L)-H*.16)],5,.12)
    for s in(-1,1):
        px=.4*L;o+=fan(under,[(0,.05),(0,-.07)],[(-.24*L,.1),(-.36*L,-.04),(-.3*L,-.18),(-.14*L,-.2)],5,.1,(px,s*W*r(px)*.94,cam(px)-H*.3),[(0,0,-s*26),(s*12,0,0)])
        qx=.12*L
        if low:o+=fan(under,[(.05,0),(-.05,0)],[(-.04,-H*.42),(-.2,-H*.36)],3,.1,(qx,s*W*.42,zb(qx)+H*.1),[(s*22,0,0)])
    if finlets:
        for i in range(5):
            x=-(.5+i*.085)*L
            for z,d in((zt(x)-.01,1),(zb(x)+.01,-1)):o.append((fin(finlets,[(x+.05,z),(x-.02,z),(x-.075,z+d*.085)],.02)[0],finlets,{'flat':1}))
    if spots:
        c,q,pts=spots
        for x,v in pts:
            for s in(-1,1):
                v=max(-.8,min(.86,v));R=r(x*L);o.append((T(f'cone({q},{q*.7:.3f},0.018,segs=6,z0=0)',(1,.85,1),[(-s*(90-math.degrees(math.asin(v))*.8),0,0)],(x*L,s*W*R*math.sqrt(1-v*v)*.985,cam(x*L)+v*R*H*.985)),c))
    return o+list(extra)
def whiskers(k,L,H,W,n=2): return [cone(k,.024,.42+.11*i,(L*(.9-.05*i),s*W*.42,-H*(.12+.05*i)),[(0,112+i*17,0),(0,0,s*(30+i*17))]) for s in(-1,1) for i in range(n)]
def crown(x,z): return [lathe('ffcf3f',[(0,0),(.15,0),(.17,.1),(0,.1)],(x,0,z),8)]+[cone('ffcf3f',.055,.14,(x+.125*math.cos(a*math.pi/3),.125*math.sin(a*math.pi/3),z+.09)) for a in range(6)]
def tentacles(k,n,L,x,r,bend=0): return [cone(k,.075,L*(1 if i%2 else .82),(x,r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n)),[(0,-90+bend*math.sin(i*2*math.pi/n),0),(0,0,-bend*math.cos(i*2*math.pi/n))],5) for i in range(n)]
def smooth(k,kind,L,H,W,paint,segs=14,n=14): # a plain body with a painter, for the odd ones out
    return (lathe(None,[(0,-1)]+[(max(.004,thick(kind,u)),u*2-1) for u in [.5-.5*math.cos(math.pi*i/n) for i in range(n)]]+[(0,1)],(0,0,0),segs,[(0,90,0)],(H,W,L))[0],paint)
def flatfish(top,mark,under,L,spot): # lies on its side, both eyes up
    def paint(x,y,z):
        if z<-.015:return under
        n=noise(round(x*6),round(y*6));c=mark if n>.7 else mix(top,spot,.45) if n<.2 else top
        if abs(y)<.03 and x<.45:c=mix(top,'000000',.3) # the line along its side
        return mix(c,'ffffff' if noise(x,y)>.5 else '000000',.06)
    o=[smooth(None,'round',L,.12,.58,paint)]+[(T(e.split(' | ')[0],None,None,(-L+.08,0,0)),c,h) for e,c,h in fan(mark,[(.02,.1),(.02,-.1)],[(-.26,.34),(-.4,.18),(-.42,0),(-.4,-.18),(-.26,-.34)],7)]
    for s in(-1,1):
        o+=[(e.split(' | ')[0]+f' | move(0,0,0)',c,h) for e,c,h in fan(mark,[(.62*L,s*.3),(.1*L,s*.55),(-.8*L,s*.14)][::2],[(.58*L,s*.42),(.3*L,s*.68),(-.05*L,s*.8),(-.4*L,s*.6),(-.84*L,s*.3)],15,.16)]
    for y in(-.12,.13):o+=[lathe('fff6d8',[(0,0),(.085,0),(.075,.05),(0,.075)],(L*.66,y,.075),9),lathe('d9a53a',[(0,0),(.055,0),(0,.02)],(L*.665,y,.138),8),lathe('15161c',[(0,0),(.036,0),(0,.02)],(L*.668,y,.15),8)]
    return o+[lathe(spot,[(0,0),(.055,0),(.045,.018),(0,.022)],(x,y,.12*thick('round',(x/L+1)/2)*math.sqrt(max(0,1-(y/(.58*thick('round',(x/L+1)/2)))**2))-.006),7) for x,y in((-.4,.14),(-.1,-.22),(.1,.24),(.25,-.1),(-.5,-.1),(-.18,.06),(.02,-.05),(-.3,-.2),(.32,.2))]
def skin(back,belly,dots,scale=6,cut=.74,low=-.12): return lambda x,y,z:mix(belly if z<low else mix(back,belly,.4) if z<low+.1 else dots if noise(round(x*scale),round(y*scale),round(z*scale))>cut else back,'ffffff' if noise(x,y,z)>.5 else '000000',.06)
def eyes(k,es,x,y,z,turn=14): # a pair: white, iris, pupil, glint
    o=[]
    for s in(-1,1):
        q=[(-s*90,0,0),(0,0,-s*turn)];a=math.radians(turn);at=lambda d,w=0:(x+d*math.sin(a),s*(y+d*math.cos(a)),z+w)
        o+=[lathe('fbfaf2',[(0,0),(es,0),(es*.86,es*.42),(es*.5,es*.62),(0,es*.66)],at(0),10,q),lathe(k,[(0,0),(es*.72,0),(es*.6,es*.12),(0,es*.14)],at(es*.6),10,q),lathe('14141c',[(0,0),(es*.46,0),(es*.36,es*.09),(0,es*.1)],at(es*.71),9,q),cone('ffffff',es*.17,es*.1,at(es*.8,es*.2),q,5)]
    return o
def put(parts,m,rot=''): return [(e+rot+' | move(%.3f,%.3f,%.3f)'%m,c,h) for e,c,h in parts]
def slug(a,b,c): return [(lathe(None,[(0,-.98),(.13,-.95),(.23,-.84),(.31,-.6),(.35,-.3),(.36,0),(.35,.3),(.31,.58),(.24,.8),(.14,.94),(0,.98)],(0,0,0),12,[(0,90,0)],(.85,1,1))[0],skin(a,mix(a,'ffffff',.35),mix(a,b,.5),7,.7,-.16))]+[cone(b,.065-.02*abs(x),.13,(x,.34*math.sin(t)*(1-.3*x*x),.28*math.cos(t)*(1-.3*x*x)),[(-math.degrees(t),0,0)],6) for i,x in enumerate((-.78,-.58,-.38,-.18,.02,.22,.42,.62,.78)) for t in((-1.2,-.4,.4,1.2) if i%2 else (-.85,0,.85))]+[q for i in range(8) for t in[i*math.pi/4] for q in(cone(c,.035,.2,(.92,.1*math.cos(t),.1*math.sin(t)),[(0,90,0),(0,0,20*math.cos(t))],5),ico(mix(c,'ffffff',.4),.035,(1.1,.17*math.cos(t),.12*math.sin(t)),sub=0))]
def squid(a,b,L=1): return [(lathe(None,[(0,-.95),(.1,-.86),(.2,-.68),(.29,-.45),(.335,-.2),(.33,0),(.26,.17),(.2,.26),(0,.3)],(0,0,0),12,[(0,-90,0)],(1,.85,1))[0],skin(a,mix(a,'ffffff',.45),b,9,.66,-.14))]+[(e,c,h) for s in(-1,1) for e,c,h in fan(b,[(.9,s*.02),(.34,s*.26)],[(.84,s*.2),(.6,s*.52),(.4,s*.5),(.3,s*.34)],6)]+eyes('e8c040',.12,-.12,.2,.05,-6)+tentacles(b,8,.72,-.18,.13,14)+[q for s in(-1,1) for q in(cone(mix(b,'ffffff',.2),.04,1.05,(-.18,s*.07,-.03),[(0,-90,0),(0,0,s*7)],5),ico(mix(b,'ffffff',.3),.07,(-1.18,s*.2,-.03),(1.9,.7,.7),sub=0))]

G={
128:[(ico('x',.62,(0,0,0),(1,.92,.94),sub=2)[0],lambda x,y,z:mix('fff6dc' if z<-.16 else 'f0d98a' if z<-.02 else ('7a5a1c' if noise(round(x*6),round(y*6),round(z*5))>.72 else 'e0b93c') if z<.34 else '9a7424','ffffff' if noise(x,y,z)>.5 else '000000',.05))]
  +[(e+' | move(-0.56,0,0)',c,h) for e,c,h in fan('d9a02c',[(0,.12),(0,-.12)],[(-.28,.26),(-.4,.1),(-.4,-.1),(-.28,-.26)],7)]+[(e+' | move(-0.34,0,0.44)',c,h) for e,c,h in fan('d9a02c',[(.1,0),(-.12,-.06)],[(.02,.26),(-.18,.24),(-.3,.04)],5)]
  +[cone('fff0c0' if e<0 else '6f5018',.045,.2,(.57*math.cos(a)*math.cos(e),.53*math.sin(a)*math.cos(e),.55*math.sin(e)),[(0,90-math.degrees(e),0),(0,0,math.degrees(a))],5) for e,n in((-.95,6),(-.5,9),(-.08,10),(.4,9),(.9,6)) for a in[i*2*math.pi/n+e for i in range(n)] if not(-.35<e<.7 and abs((a+math.pi)%(2*math.pi)-math.pi)<.75)]
  +[q for s in(-1,1) for q in(lathe('fbfaf2',[(0,0),(.14,0),(.12,.06),(.06,.1),(0,.105)],(.4,s*.36,.17),10,[(-s*90,0,0),(0,0,-s*42)]),lathe('4fb0a0',[(0,0),(.095,0),(.08,.018),(0,.02)],(.462,s*.43,.17),10,[(-s*90,0,0),(0,0,-s*42)]),lathe('14141c',[(0,0),(.06,0),(.05,.015),(0,.018)],(.476,s*.446,.17),9,[(-s*90,0,0),(0,0,-s*42)]),cone('ffffff',.022,.012,(.51,s*.45,.21),[(-s*90,0,0),(0,0,-s*42)],5))]
  +[(e+f' | rot(0,0,{-s*42}) | move(0.02,{s*.54},-0.04)',c,h) for s in(-1,1) for e,c,h in fan('d9a02c',[(0,.1),(0,-.1)],[(-.22,.2),(-.32,.0),(-.22,-.18)],6)]+[ico('d98a68',.1,(.6,0,-.04),(.7,1.35,.75)),ico('fffbe8',.06,(.66,0,-.04),(.6,1.2,.5),sub=0)],
129:fish('5f7f9a','eef3f6','8fa3b0',.85,.19,.13,'slim',top='tri',side='c6d3dc',line=('e8eef2',.16,.12),mouth=.8,eye='d9dfe4'),
130:fish('24406e','e9eef2','31507f',1.1,.42,.31,'std','moon','two',side='7f9cc0',finlets='f2c53d',under='f0c23c',eye='d8dce2',scales=.04),
131:fish('3f6a8a','eef3f4','7d97a8',.85,.25,.15,'slim',top='tri',side='b9cdd8',spots=('2f4a60',.04,((.4,.2),(.24,.22),(.08,.23),(-.08,.23),(-.24,.23),(-.4,.22))),eye='e6d9a0'),
132:fish('8a6328','ecdcae','6f4c22',.95,.5,.22,'round',top='sail',side='c79a52',arch=.12,scales=.1,mouth=.93,eye='d9a441'),
136:fish('3f6b30','eef0d2','55803f',1.05,.43,.28,'big','fan','spiky',side='86ab58',line=('2c4a24',.15,.02),mouth=.78,jaw=.5,eye='c98a2e',scales=.08),
137:fish('6b5a28','ebe0b4','6b5a2a',.95,.39,.24,'std','fan','spiky',side='a08a45',bands=[('544519',a,a+.04) for a in(.2,.3,.4,.5,.6)],mouth=.86,jaw=.2,eye='c4472e'),
138:fish('4f7a5f','f3efe4','6f8f78',1,.35,.22,'slim',top='tri',side='b9c9b8',line=('e4708a',.2,.04),adipose=True,mouth=.85,spots=('27392f',.028,((.62,.62),(.45,.6),(.3,.75),(.2,.5),(.05,.7),(-.08,.5),(-.2,.72),(-.34,.5),(-.46,.66),(-.62,.45),(-.75,.2))),under='d98a72',eye='d8c070'),
139:fish('b8402f','f3cbb8','8f3a2c',1.12,.4,.24,'slim',top='tri',side='e2705a',head='4f7050',arch=.14,adipose=True,mouth=.83,jaw=1,eye='d9c46a'),
140:fish('6f6424','f5efd2','9a8638',1.05,.33,.23,'slim','fork','two',side='b8a24c',eye='dcefff',es=.105,mottle='4f4718',mouth=.82,jaw=.2,tailtip=('fbfaf0',(7,)),extra=[ico('1c1a10',.055,(.12,0,.42),(1,.25,1),sub=0)]),
141:fish('6f7a30','f8ecc8','8f8a3a',.9,.42,.23,'std','fork','spiky',side='e0b63e',bands=[('4a5a26',a,a+.045) for a in(.16,.26,.36,.46,.56,.66)],under='e8602c',arch=.1,eye='e8c040'),
142:fish('7f5522','f0dcae','8a5a28',1,.47,.29,'round','fork','sail',side='c08a40',arch=.14,scales=.15,mouth=.93,under='b5642c',extra=whiskers('8a5a28',1,.47,.29,2),eye='e0b050'),
143:fish('39434f','e3e6e6','3f4853',1.1,.34,.36,'big','fork','tri',side='6f7c88',es=.06,scales=.02,adipose=True,mouth=.86,mottle='2f3842',eye='c9b060',extra=whiskers('2a3038',1.1,.36,.36,4)),
144:fish('3f5f2c','f0f0d2','7a6a35',1.25,.26,.19,'pike','fork','back',side='668a42',scales=.05,mouth=.8,jaw=.4,eye='e8c83a',spots=('dbe39a',.036,((.38,.35),(.3,-.05),(.18,.25),(.1,-.2),(0,.4),(-.06,.05),(-.18,.3),(-.26,-.12),(-.36,.2),(-.5,.35),(-.54,-.05),(-.68,.12)))),
145:fish('4f7a5a','ffb84a','4a8060',.78,.54,.2,'round','fan','spiky',side='e8b23a',arch=.06,mouth=.93,head='5f9a8a',spots=('3a8fae',.036,((.3,.45),(.22,.05),(.1,.35),(.05,-.2),(-.08,.5),(-.12,.1),(-.28,.35),(-.32,-.1),(-.46,.2))),extra=[ico('1d2430',.075,(.33,s*.185,.1),(1,.3,1.1),sub=0) for s in(-1,1)],eye='c8462e'),
146:fish('b8322a','ffdccb','e88a3a',.95,.33,.22,'std','fork','two',side='e8604a',line=('f7c34a',.12,0),head='d0402f',scales=.12,mouth=.9,extra=whiskers('f5e0c0',.95,.34,.2,1),eye='f0c060'),
147:fish('2f5a86','f0f5f7','7a97ae',.9,.3,.16,'slim',top='tri',side='a9c4d8',line=('dfeaf0',.18,-.1),scales=.12,mouth=.88,jaw=.2,eye='e2dcb0'),
148:fish('3a4f34','d3d6a2','2f4229',1.35,.165,.15,'long','point','low',side='5f7a4c',es=.052,low=False,scales=.02,mouth=.86,mottle='2c3c28',eye='e0a83a'),
149:[(ico('x',.46,(.28,0,.16),(1.05,.95,1.12),sub=2)[0],lambda x,y,z:mix('f0a088' if z<-.12 else 'a83a2a' if noise(round(x*7),round(y*7),round(z*7))>.76 else 'd9604a','ffffff' if noise(x,y,z)>.5 else '000000',.05))]
  +eyes('f0b840',.125,.5,.335,.16,40)
  +[q for i in range(8) for c,t in[(math.cos(i*math.pi/4),math.sin(i*math.pi/4))] for q in[cone('d9604a' if i%2 else 'c44e3a',.13,1.15,(.02,.24*c,-.1+.24*t),[(0,-96+18*t,0),(0,0,-22*c)],7)]+[lathe('ffd0bc',[(0,0),(.034-.004*n,0),(0,.014)],(-.16-.17*n,(.24+.4*(.16+.17*n)*.95)*c,-.1+(.24+.3*(.16+.17*n))*t-(.112-.018*n)),6,[(180,0,0)]) for n in range(5)]],
150:fish('b02024','ffc8b4','c42e2c',1,.47,.24,'big','fork','spiky',side='e4483e',arch=.12,scales=.1,mouth=.86,jaw=.3,eye='e83a2a'),
151:squid('e88aa0','c9607c'),
154:slug('8a6a3f','b8935a','d8b67a'),
155:slug('7a3fa8','b67ae0','e0b0ff'),
156:fish('b8c6d8','fbfdff','c9d6e4',.95,.37,.21,'std','fan','sail',side='dfe8f2',eye='7f94b8',es=.1,scales=.05,bands=[('a4b6cc',a,a+.02) for a in(.2,.28,.36,.44,.52,.6)]),
158:[(ico('x',.55,(0,0,0),(1.35,.72,.78),sub=2)[0],skin('86745f','b3a084','574a3e',7,.62,-.2)),(ico('x',.34,(-.2,0,.3),(1.4,.8,.7),sub=1)[0],skin('75644f','75644f','4d4136',8,.5,-9))]+put(fan('6f5f4c',[(0,.14),(0,-.14)],[(-.24,.32),(-.36,.12),(-.36,-.12),(-.24,-.32)],7),(-.64,0,0))+[cone('d8c49a' if i%2 else '4f4338',.06,.26,(.3-.13*i,0,.42+.05*math.sin(i)),[(0,-22,0)],5) for i in range(6)]+[q for s in(-1,1) for q in put(fan('8a7356',[(0,.12),(0,-.1)],[(-.16,.24),(-.36,.12),(-.38,-.1),(-.2,-.26)],7),(.14,s*.36,-.12),f' | rot(0,0,{-s*38})')]+eyes('ffd84a',.1,.5,.24,.16,34)+[ico('8a4a3a',.12,(.68,0,-.06),(.5,1.6,.35),sub=1)]+[ico('9a8870',.05,(x,s*y,z),sub=0) for x,y,z in((.2,.36,.1),(-.1,.38,.05),(-.35,.32,.1),(.35,.3,.22),(-.2,.36,-.12)) for s in(-1,1)],
161:fish('4fa9d8','f4fcff','7fd0f0',.7,.42,.24,'round','fan','spiky',side='a8e2f5',eye='3f7fd0',scales=.12,extra=[cone('f4fdff',.07,.34,(x,0,.3),[(0,-24,0)],5) for x in(-.24,-.04,.16)]+[cone('d8f6ff',.05,.22,(x,s*.2,.18),[(-s*48,0,0),(0,-20,0)],5) for x in(-.14,.08) for s in(-1,1)]),
162:fish('8f1f12','ffc23f','ff7a1a',1.35,.19,.17,'long','point','low',side='e0451c',eye='ffe36a',es=.065,low=False,scales=.1,worms='ffb52e',mouth=.84,jaw=.2),
164:fish('b48d4e','f8ebca','c29a5c',1.05,.24,.26,'slim','fan','low',side='dcbc80',mottle='94703c',mouth=.86,spots=('8a6534',.036,((.35,.4),(.2,.1),(.05,.45),(-.12,.15),(-.28,.45),(-.44,.1))),eye='d0a040'),
165:fish('6f2416','eebf8c','6f2818',1,.45,.28,'round','point','sail',side='b0502e',scales=.14,arch=.08,eye='f0c030',extra=[lathe('6f2818',[(0,0),(.09,.05),(.07,.32),(0,.4)],(-1.02,0,.05),6,[(0,-50,0)]),ico('6f2818',.075,(-1.31,0,.33),sub=1),lathe('6f2818',[(0,0),(.08,.05),(.06,.28),(0,.34)],(-1.3,0,.32),6,[(0,-8,0)]),cone('f0d060',.06,.26,(-1.34,0,.62),[(0,52,0)])]),
267:flatfish('a88a5a','8a6d42','efe4c8',.95,'d8bf8a'),
269:fish('241f52','a39ad8','4a4196',1,.46,.28,'round','fork','sail',side='4c4590',arch=.12,scales=.14,eye='ffe36a',extra=whiskers('8f88c8',1,.46,.28,1),spots=('dcd6ff',.026,((.3,.5),(.15,.1),(.02,.6),(-.1,.25),(-.25,.55),(-.35,.05),(-.5,.35)))),
698:fish('4f5a66','e6e9ea','5a6470',1.3,.31,.27,'long','shark','back',side='8f9ba6',es=.05,scales=.03,mouth=.9,extra=[cone('d3dae0',.08,.13,(x,0,z),[(0,-14,0)]) for x,z in((-.8,.2),(-.58,.25),(-.34,.28),(-.1,.29),(.14,.29),(.38,.28),(.6,.27))]+[cone('c3ccd3',.055,.07,(x,s*y,.04),[(-s*90,0,0)]) for x,y in((-.7,.18),(-.48,.22),(-.25,.24),(0,.255),(.25,.255),(.48,.25)) for s in(-1,1)]+[lathe('66727e',[(0,0),(.13,0),(.09,.22),(0,.34)],(1.14,0,-.02),8,[(0,96,0)])]+[cone('e6e9ea',.018,.2,(1.2+.05*i,s*.05,-.1),[(0,172,0)]) for i in(0,1) for s in(-1,1)]),
699:fish('7a4a1c','f7e6be','a8662a',1,.39,.24,'slim','fan','tri',side='d79a45',worms='5f3a18',adipose=True,under='e07a35',mouth=.83,jaw=.3,eye='d9a040'),
700:fish('46391d','e8d79c','4c3d22',1,.35,.36,'big','fan','tri',side='7f6c3c',es=.06,scales=.02,adipose=True,mouth=.88,mottle='3a2f18',extra=whiskers('2c2414',1,.36,.36,4),eye='c9a040'),
701:fish('5f726c','eef4ea','7a8a84',.95,.5,.24,'round','fan','sail',side='a6b7b0',arch=.1,scales=.1,bands=[('63756f',a,a+.035) for a in(.22,.34,.46,.58)],mouth=.93,under='c9857a',eye='e0a848'),
702:fish('55683a','f3f4da','7a7a48',.95,.35,.25,'std','fork','tri',side='a3b07a',scales=.13,mouth=.9,under='d08a5a',eye='e0c060'),
704:fish('c9560f','ffe07a','c23a1a',1.15,.44,.25,'big','moon','sail',side='f7a024',scales=.13,mouth=.82,jaw=.5,bands=[('5a2410',.0,.06)],eye='ffdf5a'),
705:fish('27456a','f3f7f9','35557c',1.1,.4,.3,'std','moon','two',side='8fabc6',finlets='4a6a8c',scales=.04,eye='dfe3e6',extra=[fin('3f5876',[(.3,0),(-.45,-.16),(-.5,-.06)],.04,(0,s*.29,-.02),[(s*14,0,0)]) for s in(-1,1)]),
706:fish('4f7a78','f6f8f0','7f918c',1,.43,.19,'std',top='tri',side='bccfca',scales=.12,mouth=.88,spots=('36504a',.045,((.4,.3),(.27,.32),(.14,.32),(.01,.31),(-.12,.3))),eye='e6d890'),
707:fish('54452c','e6dcc0','5e503a',1.2,.37,.32,'big','fan','low',side='8f7a54',es=.075,mottle='352a18',mouth=.76,jaw=.8,scales=.06,spots=('3a2e1a',.05,((.4,.4),(.25,.05),(.08,.5),(-.1,.15),(-.28,.45),(-.44,.1))),eye='d8b850',extra=[cone('fffbe8',.018,.06,(1.02+.05*i,s*(.17-.06*i),-.05),[(0,180,0)]) for i in range(3) for s in(-1,1)]),
708:flatfish('6f7a5a','56603f','eef0e0',1.05,'98a27c'),
734:fish('523a1e','d8b880','4f8f3f',.85,.42,.26,'round','fan','sail',side='86643a',worms='5f4526',scales=.08,eye='a8d05a',extra=[fin('62b04a',[(0,0),(.12,.2),(0,.36),(-.12,.2)],.05,(-.05,0,.52),[(0,-20,0)])]),
795:fish('1f1430','7a56a0','7f35c0',1.12,.41,.25,'slim','fork','spiky',side='3f2b5c',eye='ff4a5a',scales=.1,adipose=True,mouth=.82,jaw=1,line=('8f3fd0',.12,0)),
796:fish('4a9a26','d6f78c','4f9a2a',.95,.42,.3,'round','fan','low',side='7fcf44',scales=.05,mouth=.84,spots=('e2ffa0',.055,((.4,.45),(.2,-.05),(.05,.5),(-.15,.1),(-.32,.4),(-.48,0))),eye='ffd84a',extra=[ico('a8f060',.07,(x,s*.12,-.42),(.7,.7,1.5),sub=0) for x,s in((.1,1),(-.2,-1),(-.4,1))]),
836:[(T('extrude2d([(.8,0),(.62,.2),(.3,.5),(.02,.86),(-.14,1),(-.26,.8),(-.42,.42),(-.7,.1),(-.7,-.1),(-.42,-.42),(-.26,-.8),(-.14,-1),(.02,-.86),(.3,-.5),(.62,-.2)],-0.025,0.025)'),'5f7088'),(lathe(None,[(0,-1),(.3,-.8),(.62,-.4),(.72,0),(.66,.4),(.42,.78),(.16,.95),(0,1)],(0,0,0),14,[(0,90,0)],(.2,.92,.74))[0],skin('7f90a8','eef2f5','4f8fd0',9,.72,-.03)),cone('4f5f74',.06,1.1,(-.6,0,.02),[(0,-88,0)],6),cone('f0e2b0',.03,.3,(-1.05,0,.05),[(0,-62,0)])]+[ico('4f8fd0',.045,(x,s*y,.03),(1,1,.4),sub=0) for x,y in((.3,.36),(.05,.62),(-.14,.8),(-.2,.52),(.12,.42)) for s in(-1,1)]+eyes('ffd23f',.075,.42,.16,.13,20)+[(T('extrude2d([(-.1,-.012),(.1,-.012),(.1,.012),(-.1,.012)],-0.01,0.01)',None,[(0,0,90)],(.74,0,.035)),'39465a')],
837:fish('9a2f1c','ffe6cf','b8391f',.85,.41,.25,'round','fan',None,side='c8482a',low=True,scales=.05,mouth=.88,eye='f0d060',bands=[('fff3e4',a,a+.035) for a in(.14,.24,.34,.44,.54,.64)]+[('fff3e4',.78,.8),('fff3e4',.86,.88)],
  extra=[cone('f0c8a0' if i%2 else 'a83a22',.03,.66-.03*i,(.36-i*.1,0,.32),[(0,-8-9*i,0)],4) for i in range(8)]+[e for s in(-1,1) for e in fan('e07048',[(0,.12),(0,-.12)],[(-.1,.62),(-.42,.5),(-.62,.16),(-.62,-.2),(-.4,-.5),(-.1,-.56)],11,.5,(.3,s*.2,-.06),[(0,0,-s*48)],.42)]+[cone('c8482a',.03,.16,(.6,s*.1,.24),[(s*-20,20,0)]) for s in(-1,1)]),
838:fish('1f6fb8','8fe6f5','f0c23c',.72,.62,.16,'round','fan','sail',side='3fb0e0',scales=.06,arch=.02,mouth=.95,bands=[('164a90',a,a+.03) for a in(.16,.27,.38,.49,.6)]+[('164a90',.82,.86)],eye='e83a2a'),
'Goby':fish('a8763a','f8e8c0','4fa0b8',.85,.26,.22,'big','fan','two',side='dcae62',es=.1,scales=.06,mouth=.88,bands=[('8a5a26',a,a+.04) for a in(.2,.34,.48,.62)],eye='f0d070'),
798:squid('3f3f8f','6f5fd0')+[ico('8ff0ff',.05,(x,s*.29,z),sub=0) for x,z in((.2,.1),(.4,-.08),(.05,-.12)) for s in(-1,1)],
799:fish('5f4a72','e6d8ee','6f5a80',.9,.36,.22,'round','fan','back',side='9c87ae',eye='c8ff8a',es=.17,scales=.04,mouth=.84,jaw=.4,line=('b8f5d8',.12,0)),
800:[(ico('x',.5,(.08,0,0),(1.15,.95,.86),sub=2)[0],skin('e8a0a0','f5c6c0','d98a8c',5,.7,-.2)),(ico('x',.28,(-.5,0,-.02),(1.5,.8,.8),sub=1)[0],skin('dc9092','f0b8b4','c97a80',6,.7,-.12)),ico('e08c92',.17,(.6,0,.0),(.8,1.2,.9)),lathe('a85a62',[(0,0),(.2,.02),(.2,.06),(0,.08)],(.5,0,-.2),10,[(0,70,0)],(.35,1,1))]+put(fan('c97a80',[(0,.08),(0,-.08)],[(-.2,.24),(-.32,.1),(-.32,-.1),(-.2,-.24)],6),(-.82,0,0))+put(fan('c97a80',[(.2,0),(-.24,-.04)],[(.12,.16),(-.1,.18),(-.3,.06)],6),(-.1,0,.4))+[q for s in(-1,1) for q in put(fan('d07f86',[(0,.1),(0,-.1)],[(-.18,.2),(-.32,.04),(-.24,-.18)],6),(.04,s*.44,-.1),f' | rot(0,0,{-s*36})')]+eyes('8fb0c8',.1,.42,.25,.2,34),
159:fish('a80f2c','ffb08a','ffb02f',1.15,.54,.27,'round','moon','sail',side='e8304a',arch=.08,scales=.13,mouth=.88,jaw=.3,line=('ff7a5a',.12,0),eye='ffd84a',extra=crown(.3,.52)),
160:fish('3f2f24','b8a07a','e0702f',1.05,.54,.42,'big','fan','spiky',side='6f5644',mottle='2c2018',scales=.08,mouth=.74,jaw=1,eye='fff2a0',es=.085,extra=[cone('8a705a',.04,.6,(.45,0,.4),[(0,35,0)]),ico('fff27a',.12,(.86,0,.88))]+[cone('fff6e0',.035,.15,(.86+.13*(1-abs(y)*4),y,-.07)) for y in(-.24,-.14,-.05,.05,.14,.24)]+crown(.05,.56)),
163:fish('2c5f28','f6e79a','f0a02f',1.4,.49,.33,'big','moon','sail',side='5f9f48',scales=.13,mouth=.8,jaw=.7,adipose=True,eye='ffe36a',es=.09,bands=[('ffcf3f',.715,.735)],spots=('ffcf3f',.045,((.34,.5),(.22,.15),(.1,.55),(-.02,.2),(-.14,.55),(-.28,.2),(-.4,.5),(-.52,.15),(-.64,.4))),extra=crown(.42,.5)),
775:fish('4f98d8','f6fdff','4f8fd8',1.25,.45,.27,'slim','moon','spiky',side='a4d8f5',scales=.13,mouth=.84,jaw=.4,eye='5f8fe0',line=('e8f8ff',.12,0),extra=[cone('f2fbff',.08,.4,(x,0,.34),[(0,-28,0)]) for x in(-.4,-.14,.12)]+crown(.5,.4)),
682:fish('3a8a30','def58c','8f4fd0',1.15,.54,.33,'round','fork','spiky',side='74cc52',arch=.1,scales=.12,mottle='2c6a3a',mouth=.88,eye='ff5a5a',es=.105,spots=('c8ff5a',.09,((.35,.35),(.1,-.15),(-.15,.4),(-.38,0))),extra=whiskers('8f4fd0',1.15,.5,.34,3)+[ico('fbfaf2',.1,(.72,0,.42)),ico('ff5a5a',.07,(.77,0,.45)),ico('15161c',.045,(.83,0,.47))]+crown(.2,.56)),
}

out=[]
for key,parts in G.items():
    for n,(e,col,*_) in enumerate(parts):out.append(f'fish_{key}_{n} = {e} | color{rgb(col if isinstance(col,str) else "ffffff")}')
root=pathlib.Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as tmp:
    glb=pathlib.Path(tmp)/'fish.glb'
    subprocess.run(['npx','-y','sculta-3d@0.4.7','eval','--strict','--scene','--out',str(glb)],input='\n'.join(out),text=True,check=True,stdout=subprocess.DEVNULL)
    raw=glb.read_bytes()
# unpack the GLB, then repack each fish as small whole numbers: corner points, triangles and a colour for each triangle
size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);blob=raw[28+size:]
def read(i):
    a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3}[a['type']];f,w={5126:('f',4),5125:('I',4),5123:('H',2)}[a['componentType']]
    at=v.get('byteOffset',0)+a.get('byteOffset',0);step=v.get('byteStride',n*w)
    return [struct.unpack_from('<%d%s'%(n,f),blob,at+k*step) for k in range(a['count'])]
def matrix(n):
    if 'matrix' in n:m=n['matrix'];return [[m[c*4+r] for c in range(4)] for r in range(3)]
    x,y,z,w=n.get('rotation',(0,0,0,1));s=n.get('scale',(1,1,1));t=n.get('translation',(0,0,0))
    R=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
    return [[R[r][c]*s[c] for c in range(3)]+[t[r]] for r in range(3)]
def det(m): return m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0])
def cross(a,b,c): u=[q-p for p,q in zip(a,b)];v=[q-p for p,q in zip(a,c)];return (u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
fishes={}
for node in doc['nodes']:
    name=node.get('name','')
    if 'mesh' not in node or not name.startswith('fish_'):continue
    M=matrix(node);flip=det(M)<0 # Sculta shares repeated shapes and places them with a transform
    key,n=name.split('_')[1:3];f=fishes.setdefault(key,{'at':{},'p':[],'t':[],'c':[],'k':[]});part=G[int(key) if key.isdigit() else key][int(n)];col=part[1];how=part[2] if len(part)>2 else {}
    facets=[]
    for pr in doc['meshes'][node['mesh']]['primitives']:
        P=read(pr['attributes']['POSITION']);I=[i[0] for i in read(pr['indices'])] if 'indices' in pr else list(range(len(P)));idx=[]
        for x,y,z in P:
            w=[r[0]*x+r[1]*y+r[2]*z+r[3] for r in M];
            if 'warp' in how:a,b,c=how['warp'](w[0],-w[2],w[1]);w=[a,c,-b] # the file has y up, the sculpting has z up
            q=tuple(round(1000*v) for v in w);idx.append(f['at'].setdefault(q,len(f['p'])))
            if idx[-1]==len(f['p']):f['p'].append(q)
        for a in range(0,len(I),3):
            t=[idx[I[a+k]] for k in ((0,2,1) if flip else (0,1,2))]
            if len(set(t))<3:continue
            A,B,C=([v/1000 for v in f['p'][j]] for j in t);nor=cross(A,B,C);size=math.hypot(*nor)
            if size<1e-6:continue
            facets.append((t,[(p+q+r)/3 for p,q,r in zip(A,B,C)],nor,size))
    broad=max(facets,key=lambda q:q[3]) # the biggest face of a fin; anything at a right angle to it is just the thin edge
    for t,mid,nor,size in facets:
        if 'flat' in how and abs(sum(a*b for a,b in zip(nor,broad[2])))<.5*size*broad[3]:continue
        c=col(mid[0],-mid[2],mid[1]) if callable(col) else col
        if c not in f['c']:f['c'].append(c)
        f['t'].append(t);f['k'].append(f['c'].index(c))
assert len(fishes)==len(G),set(map(str,G))-set(fishes)
data=bytearray();index={}
for key,f in fishes.items():
    index[key]=[len(data),len(f['p']),len(f['t']),f['c']]
    data+=struct.pack('<%dh'%(3*len(f['p'])),*[v for p in f['p'] for v in p])+struct.pack('<%dH'%(3*len(f['t'])),*[v for t in f['t'] for v in t])+bytes(f['k'])
    if len(data)%2:data.append(0)
(root/'fish-data.js').write_text('window.FISH='+json.dumps({'index':index,'data':base64.b64encode(bytes(data)).decode()},separators=(',',':'))+';\n')
print('Wrote fish-data.js:',len(G),'fish,',sum(len(f['t']) for f in fishes.values()),'triangles')
