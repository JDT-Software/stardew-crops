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
# outlines from tail to nose: (how far along, how thick)
SHAPE={
 'std':[(0,.16),(.16,.42),(.42,.92),(.62,1),(.82,.78),(.95,.4),(1,0)],
 'slim':[(0,.22),(.2,.6),(.45,.95),(.68,1),(.86,.72),(.96,.36),(1,0)],
 'round':[(0,.14),(.12,.5),(.34,.96),(.56,1),(.78,.86),(.93,.46),(1,0)],
 'big':[(0,.14),(.2,.4),(.5,.78),(.76,1),(.9,.86),(.98,.45),(1,0)],
 'long':[(0,.1),(.12,.55),(.3,.9),(.6,1),(.86,.92),(.97,.5),(1,0)]}
def prof(kind,a=0,b=1):
    P=SHAPE[kind];r=lambda u:next(p[1]+(q[1]-p[1])*(u-p[0])/(q[0]-p[0]) for p,q in zip(P,P[1:]) if u<=q[0])
    return [(r(u),u*2-1) for u in sorted({a,b,*[p[0] for p in P if a<p[0]<b]})]
def hull(k,kind,L,H,W,a=0,b=1,m=(0,0,0),segs=8):
    p=prof(kind,a,b);p=[(0,p[0][1])]+[q for q in p if q[0]>0]+[(0,p[-1][1])]
    return lathe(k,p,m,segs,[(0,90,0)],(H,W,L))
def fish(body,belly,fins,L=1,H=.42,W=.24,kind='std',tail='fork',top='tri',eye='ffffff',es=.085,bands=(),line=None,spots=None,extra=(),low=True):
    o=[hull(body,kind,L,H,W),hull(belly,kind,L*.93,H*.8,W*.88,m=(0,0,-H*.25))]
    b=-L+.1
    o.append(fin(fins,{'fork':[(b+.06,.09),(b-.42,H*.95+.08),(b-.24,0),(b-.42,-H*.95-.08),(b+.06,-.09)],
      'fan':[(b+.06,.1),(b-.28,H*.75),(b-.4,H*.3),(b-.4,-H*.3),(b-.28,-H*.75),(b+.06,-.1)],
      'moon':[(b+.05,.06),(b-.4,H*1.25+.1),(b-.14,.05),(b-.14,-.05),(b-.4,-H*1.25-.1),(b+.05,-.06)],
      'point':[(b+.06,.08),(b-.5,0),(b+.06,-.08)]}[tail]))
    z=H*.8
    tops={'tri':[(.3*L,z),(-.02*L,z+H*.62),(-.38*L,z*.72)],'sail':[(.42*L,z*.9),(.3*L,z+H*.7),(-.35*L,z+H*.5),(-.55*L,z*.55)],
      'spiky':[(.4*L,z*.92),(.34*L,z+H*.62),(.2*L,z+H*.2),(.12*L,z+H*.6),(-.02*L,z+H*.16),(-.1*L,z+H*.5),(-.26*L,z*.95),(-.4*L,z*.7)],
      'back':[(-.2*L,z*.85),(-.42*L,z+H*.42),(-.58*L,z*.5)],'low':[(.4*L,z*.95),(.2*L,z+H*.26),(-.5*L,z+H*.06),(-.62*L,z*.4)],'two':[(.32*L,z),(.12*L,z+H*.6),(-.05*L,z*.96)]}
    if top:o.append(fin(fins,tops[top]))
    if top=='two':o.append(fin(fins,[(-.2*L,z*.85),(-.36*L,z+H*.32),(-.52*L,z*.55)]))
    if low:o.append(fin(fins,[(-.12*L,-H*.85),(-.36*L,-H*1.45),(-.46*L,-H*.62)]))
    for s in(-1,1):
        o.append(fin(fins,[(.3*L,0),(.02*L,-.26),(-.06*L,-.05)],.04,(0,s*W*.93,-H*.18),[(s*32,0,0)]))
        o+=[ico(eye,es,(L*.66,s*W*.72,H*.2)),ico('15161c',es*.62,(L*.66+es*.35,s*(W*.72+es*.62),H*.2))]
    for c,a,q in bands:o.append(hull(c,kind,L*1.004,H*1.035,W*1.05,a,q))
    if line:c,h,up=line;o.append(hull(c,kind,L*.96,H*h,W*1.06,.06,.86,(0,0,H*up)))
    if spots:
        c,r,pts=spots
        for x,u in pts:
            for s in(-1,1):o.append(ico(c,r,(x*L,s*W*.93*math.sqrt(max(0,1-(u*1.05)**2))*(1-.55*abs(x)**1.6),u*H),(1,.5,1),sub=0))
    return o+list(extra)
def whiskers(k,L,H,W,n=2): return [cone(k,.028,.5+.1*i,(L*.86,s*W*.45,-H*.16),[(0,115+i*22,0),(0,0,s*(38+i*16))]) for s in(-1,1) for i in range(n)]
def crown(x,z): return [lathe('ffcf3f',[(0,0),(.15,0),(.17,.1),(0,.1)],(x,0,z),8)]+[cone('ffcf3f',.055,.14,(x+.125*math.cos(a*math.pi/3),.125*math.sin(a*math.pi/3),z+.09)) for a in range(6)]
def tentacles(k,n,L,x,r,bend=0): return [cone(k,.075,L*(1 if i%2 else .82),(x,r*math.cos(i*2*math.pi/n),r*math.sin(i*2*math.pi/n)),[(0,-90+bend*math.sin(i*2*math.pi/n),0),(0,0,-bend*math.cos(i*2*math.pi/n))],5) for i in range(n)]
def flatfish(top,mark,under,L,spot): # lies on its side, both eyes up
    o=[hull(top,'round',L,.13,.62),hull(under,'round',L*.95,.1,.56,m=(0,0,-.05)),(T('extrude2d([(-.02,.1),(-.42,.42),(-.36,0),(-.42,-.42),(-.02,-.1)],-0.03,0.03)',None,None,(-L+.08,0,0)),mark)]
    for s in(-1,1):o.append((T('extrude2d([%s],-0.025,0.025)'%','.join('(%.3f,%.3f)'%p for p in ([(.55,0),(.2,.3),(-.45,.26),(-.7,0)] if s>0 else [(-.7,0),(-.45,-.26),(.2,-.3),(.55,0)])),None,None,(0,s*.46,0)),mark))
    o+=[e for y in(-.1,.14) for e in(ico('fff6d8',.085,(L*.62,y,.13)),ico('15161c',.05,(L*.64,y,.2)))]
    return o+[ico(spot,.075,(x,y,.115),(1,1,.35),sub=0) for x,y in((-.4,.18),(-.1,-.26),(.1,.28),(.22,-.05),(-.5,-.14),(-.16,.04))]
def slug(a,b,c): return [lathe(a,[(0,-.98),(.2,-.9),(.32,-.5),(.36,0),(.32,.55),(.2,.9),(0,.98)],(0,0,0),8,[(0,90,0)],(.85,1,1))]+[ico(b,.075,(x,.3*math.sin(t)*(1-.25*x*x),.29*math.cos(t)*(1-.25*x*x)),sub=0) for x in(-.65,-.32,0,.32,.65) for t in(-1.1,-.1,.95)]+[cone(c,.045,.24,(.93,.09*math.cos(a*1.26),.09*math.sin(a*1.26)),[(0,90,0),(0,0,18*math.cos(a*1.26))]) for a in range(5)]
def squid(a,b,L=1): return [lathe(a,[(0,-.95),(.3,-.5),(.34,-.05),(.24,.22),(0,.26)],(.0,0,0),8,[(0,-90,0)],(1,.85,1)),fin(b,[(.88,0),(.42,.52),(.3,.1),(.3,-.1),(.42,-.52)],.06)]+[(e,k) for s in(-1,1) for e,k in(ico('ffffff',.12,(-.12,s*.24,.06)),ico('15161c',.075,(-.14,s*.33,.06)))]+tentacles(b,8,.85,-.18,.13,12)

G={
128:[ico('e3c24d',.62,(0,0,0),(1,.92,.94),sub=2),ico('fff3cf',.56,(.02,0,-.12),(1,.95,.92),sub=2),fin('c9962f',[(-.5,.1),(-.95,.3),(-.86,0),(-.95,-.3),(-.5,-.1)])]+[cone('8f6a22',.055,.24,(.56*math.cos(a)*math.cos(e),.52*math.sin(a)*math.cos(e),.54*math.sin(e)),[(0,90-math.degrees(e),0),(0,0,math.degrees(a))]) for e in(-.55,.1,.75) for a in[i*math.pi/4+e for i in range(8)]]+[e for s in(-1,1) for e in(ico('ffffff',.13,(.45,s*.3,.2)),ico('15161c',.08,(.53,s*.36,.2)),fin('c9962f',[(0,.1),(-.3,.16),(-.3,-.12)],.04,(0,s*.56,0),[(0,0,-s*50)]))]+[ico('d78a6a',.08,(.62,0,-.02),(.6,1.3,.7))],
129:fish('8fa9bd','e6eef2','7690a6',.85,.2,.14,'slim',top='back',line=('c9d7e0',.2,.05)),
130:fish('3f5f94','dfe6ec','f0c23c',1.1,.42,.3,'std','moon','two',line=('6f8fc0',.16,.1)),
131:fish('6f8fae','dfe9ee','587795',.85,.26,.15,'slim',top='back',spots=('3a4f66',.05,((.35,.2),(.12,.22),(-.1,.22),(-.32,.2)))),
132:fish('b98a4a','ead9b0','8f6530',.95,.5,.24,'round',top='sail'),
136:fish('5f8a3f','e4ecc4','47692f',1.05,.44,.28,'big','fan','spiky',line=('35512a',.18,.04)),
137:fish('8d7a3c','e9dfb4','6b5a2a',.95,.38,.24,'std','fan','spiky',bands=[('6a5828',a,a+.07) for a in(.24,.4,.56,.7)]),
138:fish('6f9f8a','eef0dc','55806e',1,.36,.23,'slim',top='tri',line=('e2607a',.3,.0),spots=('3d5b52',.04,((.3,.55),(.05,.6),(-.2,.55),(-.42,.45)))),
139:fish('e0715a','f6d8c8','9c4636',1.12,.4,.25,'slim',top='tri',bands=[('5f7a5a',.86,1)]),
140:fish('9a8a3a','efe6c0','c9a638',1.05,.34,.24,'slim','fork','two',eye='e8f6ff',es=.11),
141:fish('d9a83a','f7e8c0','d9582f',.9,.42,.24,'std','fork','spiky',bands=[('5f6a35',a,a+.06) for a in(.28,.42,.56,.7)]),
142:fish('b0793a','ecd3a0','8a5a28',1,.48,.3,'round','fork','sail',extra=whiskers('8a5a28',1,.48,.3,1)),
143:fish('5a6472','cdd2d6','454d59',1.1,.36,.36,'big','fan','tri',es=.07,extra=whiskers('2f353e',1.1,.36,.36,3)),
144:fish('6a8f52','e8ecc8','4f6e3c',1.2,.27,.2,'long','fork','back',spots=('d5dd9a',.055,((.5,.2),(.25,-.1),(.02,.25),(-.2,-.05),(-.42,.2)))),
145:fish('e8a82f','ffdf8a','4a8f9f',.78,.55,.22,'round','fan','sail',spots=('3f86a0',.06,((.35,.1),(.1,.4),(.05,-.1),(-.2,.25),(-.3,-.15)))),
146:fish('d8503f','ffc6b0','f0a048',.95,.34,.22,'std','fork','two',line=('f7c34a',.12,.0),extra=whiskers('f0a048',.95,.34,.2,1)),
147:fish('5f86b8','e2ebf2','48699a',.9,.3,.17,'slim',top='tri',line=('a9c2da',.2,-.05)),
148:fish('4f6a4a','b9c39a','3a5236',1.35,.17,.15,'long','point','low',es=.06,low=False),
149:[ico('d9604a',.46,(.28,0,.16),(1.05,.95,1.12),sub=2)]+[e for s in(-1,1) for e in(ico('ffe9b8',.12,(.55,s*.26,.12)),ico('15161c',.07,(.63,s*.31,.12)))]+[cone('c44e3a',.13,1.15,(.02,.24*math.cos(i*math.pi/4),.02+.24*math.sin(i*math.pi/4)-.12),[(0,-96+18*math.sin(i*math.pi/4),0),(0,0,-22*math.cos(i*math.pi/4))],6) for i in range(8)],
150:fish('dc3b34','ffb7a0','b32a28',1,.47,.24,'big','fork','spiky'),
151:squid('e88aa0','c9607c'),
154:slug('8a6a3f','b8935a','d8b67a'),
155:slug('7a3fa8','b67ae0','e0b0ff'),
156:fish('dfe6ee','f8fbff','b9c6d6',.95,.38,.22,'std','fan','sail',eye='cfd6de',es=.1),
158:[ico('8c7a6a',.55,(0,0,0),(1.35,.7,.75),sub=1),ico('6f6054',.32,(-.2,0,.3),(1.3,.8,.7),sub=0),fin('6f6054',[(-.62,.12),(-1,.34),(-1,-.34),(-.62,-.12)],.1)]+[cone('5a4d44',.09,.24,(x,0,.42),[(0,-18,0)]) for x in(-.32,-.05,.22)]+[e for s in(-1,1) for e in(ico('ffd84a',.1,(.52,s*.26,.16)),ico('15161c',.06,(.59,s*.3,.16)))],
161:fish('8fd8f0','eafaff','5fb8e0',.7,.42,.24,'round','fan','spiky',extra=[cone('eafaff',.07,.34,(x,0,.3),[(0,-24,0)]) for x in(-.2,.04,.26)]),
162:fish('d8401f','ffb02f','ff7a1a',1.35,.2,.18,'long','point','low',eye='ffe36a',es=.07,low=False,spots=('ffd23f',.055,((.6,.1),(.35,-.1),(.1,.15),(-.15,-.1),(-.4,.1),(-.6,0)))),
164:fish('d9b878','f6e8c2','b8935a',1.05,.24,.26,'slim','fan','low',spots=('a37c45',.05,((.35,.3),(.1,.1),(-.12,.35),(-.35,.1)))),
165:fish('a8452a','e8b080','6f2818',1,.45,.28,'round','point','sail',extra=[lathe('6f2818',[(0,0),(.09,.05),(.07,.32),(0,.4)],(-1.02,0,.05),6,[(0,-50,0)]),lathe('6f2818',[(0,0),(.08,.05),(.06,.28),(0,.34)],(-1.3,0,.32),6,[(0,-8,0)]),cone('f0d060',.06,.26,(-1.34,0,.62),[(0,52,0)])]),
267:flatfish('a88a5a','8a6d42','efe4c8',.95,'d8bf8a'),
269:fish('3f3a78','8f88c8','5a50a0',1,.46,.28,'round','fork','sail',eye='ffe36a',spots=('c8c0ff',.04,((.3,.3),(.05,-.05),(-.2,.35),(-.4,0)))),
698:fish('6f7a86','d5dade','565f6a',1.3,.32,.27,'long','moon','back',es=.055,extra=[cone('b9c2ca',.09,.17,(x,0,.26)) for x in(-.7,-.42,-.14,.14,.42)]+[lathe('6f7a86',[(0,0),(.13,0),(.09,.22),(0,.32)],(1.18,0,-.02),6,[(0,94,0)])]+whiskers('d5dade',1.35,.3,.2,1)),
699:fish('c98a35','f4e2b8','8f5a22',1,.38,.24,'slim','fan','tri',bands=[('6b4520',a,a+.035) for a in(.2,.3,.4,.5,.6,.7)]),
700:fish('6f5f3a','dccf98','54472a',1,.36,.36,'big','fan','tri',es=.07,extra=whiskers('3a311d',1,.36,.36,2)),
701:fish('8f9f9a','e8efe8','6f807c',.95,.5,.25,'round','fan','sail',bands=[('6d7d79',a,a+.05) for a in(.3,.46,.62)]),
702:fish('7f8f5f','ecefd0','66754a',.95,.36,.25,'std','fork','tri'),
704:fish('f28c1f','ffd35a','d9461f',1.15,.44,.26,'big','moon','sail'),
705:fish('5b7a9f','eef3f6','3f5876',1.1,.4,.3,'std','moon','two',extra=[fin('3f5876',[(.3,0),(-.45,-.16),(-.5,-.06)],.04,(0,s*.29,-.02),[(s*14,0,0)]) for s in(-1,1)]),
706:fish('8fa8a0','f0f4ea','70897f',1,.42,.2,'std',top='tri',spots=('4a5f58',.06,((.42,.25),(.22,.25),(.04,.22)))),
707:fish('7a6a4f','d8ccb0','5e503a',1.2,.38,.32,'big','fan','low',es=.08,spots=('4a3e2b',.07,((.45,.3),(.2,.0),(0,.4),(-.22,.05),(-.42,.3)))),
708:flatfish('6f7a5a','56603f','eef0e0',1.05,'98a27c'),
734:fish('7a5a35','c8a870','4f8f3f',.85,.42,.26,'round','fan','sail',extra=[fin('62b04a',[(0,0),(.12,.2),(0,.36),(-.12,.2)],.05,(-.05,0,.52),[(0,-20,0)])]),
795:fish('3a2a52','6a4a8a','8f3fd0',1.12,.42,.26,'slim','fork','spiky',eye='ff4a5a'),
796:fish('6fbf3a','c8f07a','4f9a2a',.95,.42,.3,'round','fan','low',spots=('d8ff8a',.07,((.4,.35),(.1,-.1),(-.15,.4),(-.38,0)))),
836:[(T('extrude2d([(.8,0),(.3,.42),(-.1,.98),(-.42,.42),(-.7,.1),(-.7,-.1),(-.42,-.42),(-.1,-.98),(.3,-.42)],-0.05,0.05)'),'6f7f95'),ico('8796ab',.42,(.12,0,.05),(1.35,.85,.34)),ico('e8edf2',.4,(.1,0,-.05),(1.3,.8,.26)),cone('566579',.07,1.05,(-.62,0,.02),[(0,-88,0)]),cone('f0e2b0',.035,.28,(-1.1,0,.05),[(0,-60,0)])]+[e for s in(-1,1) for e in(ico('ffe36a',.075,(.42,s*.2,.16)),ico('15161c',.045,(.47,s*.22,.2)))],
837:fish('d8532f','ffd9b8','b8391f',.85,.42,.25,'round','fan',None,bands=[('fff0e0',a,a+.06) for a in(.26,.42,.58,.74)],extra=[cone('e8a070',.035,.62,(x,0,.26),[(0,-10-22*i,0)]) for i,x in enumerate((.36,.2,.04,-.12,-.28))]+[cone('e8a070',.035,.6,(.2,s*.2,-.05),[(0,-95-a,0),(0,0,-s*42)]) for s in(-1,1) for a in(-28,0,28)]),
838:fish('2f9fd8','8fe0f0','f0c23c',.75,.62,.17,'round','fan','sail',bands=[('1f5fa8',a,a+.05) for a in(.3,.46,.62,.78)]),
'Goby':fish('d8a85a','f6e2b8','4fa0b8',.85,.26,.22,'big','fan','two',es=.11,bands=[('b07a35',a,a+.06) for a in(.3,.5,.68)]),
798:squid('3f3f8f','6f5fd0')+[ico('8ff0ff',.05,(x,s*.29,z),sub=0) for x,z in((.2,.1),(.4,-.08),(.05,-.12)) for s in(-1,1)],
799:fish('8f7a9f','d8c8e0','6f5a80',.9,.36,.22,'round','fan','back',eye='d8ffb0',es=.19),
800:[ico('e8a0a0',.5,(.08,0,0),(1.15,.95,.86),sub=2),ico('d98a8c',.28,(-.5,0,-.02),(1.5,.8,.8)),fin('c97a80',[(-.75,.08),(-1.05,.26),(-1.05,-.26),(-.75,-.08)]),ico('e08c92',.17,(.6,0,.0),(.8,1.2,.9)),lathe('a85a62',[(0,0),(.2,.02),(.2,.06),(0,.08)],(.52,0,-.2),6,[(0,70,0)],(.35,1,1))]+[e for s in(-1,1) for e in(ico('ffffff',.09,(.46,s*.27,.2)),ico('15161c',.055,(.53,s*.3,.2)),fin('c97a80',[(0,.08),(-.3,.1),(-.26,-.14)],.05,(.02,s*.46,-.08),[(s*30,0,-s*30)]))],
159:fish('e0243f','ff8a6a','ffb02f',1.15,.55,.28,'round','moon','sail',extra=crown(.3,.46)),
160:fish('5f4a3a','a08a6a','e0702f',1.05,.55,.42,'big','fan','spiky',eye='fff2a0',es=.09,extra=[cone('8a705a',.04,.6,(.45,0,.4),[(0,35,0)]),ico('fff27a',.12,(.86,0,.88))]+[cone('fff6e0',.045,.16,(.94,y,-.1)) for y in(-.2,-.07,.07,.2)]+crown(.1,.52)),
163:fish('4f8f3f','f0e08a','f0a02f',1.4,.5,.34,'big','moon','sail',eye='ffe36a',es=.1,bands=[('ffcf3f',.86,.9)],spots=('ffcf3f',.06,((.45,.4),(.2,.1),(-.05,.4),(-.3,.1),(-.5,.35))),extra=crown(.5,.44)),
775:fish('8fc8f0','f2fbff','4f8fd8',1.25,.46,.28,'slim','moon','spiky',extra=[cone('f2fbff',.08,.4,(x,0,.34),[(0,-28,0)]) for x in(-.4,-.14,.12)]+crown(.55,.36)),
682:fish('5fbf4a','d0f07a','8f4fd0',1.15,.55,.34,'round','fork','spiky',eye='ff5a5a',es=.11,spots=('c8ff5a',.09,((.35,.35),(.1,-.15),(-.15,.4),(-.38,0))),extra=whiskers('8f4fd0',1.15,.5,.34,2)+[ico('ff5a5a',.09,(.78,0,.34)),ico('15161c',.055,(.86,0,.37))]+crown(.2,.48)),
}

out=[]
for key,parts in G.items():
    for n,(e,col) in enumerate(parts):out.append(f'fish_{key}_{n} = {e} | color{rgb(col)}')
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
fishes={}
for node in doc['nodes']:
    name=node.get('name','')
    if 'mesh' not in node or not name.startswith('fish_'):continue
    M=matrix(node);flip=det(M)<0 # Sculta shares repeated shapes and places them with a transform
    key,n=name.split('_')[1:3];f=fishes.setdefault(key,{'at':{},'p':[],'t':[],'c':[],'k':[]});col=G[int(key) if key.isdigit() else key][int(n)][1]
    if col not in f['c']:f['c'].append(col)
    for pr in doc['meshes'][node['mesh']]['primitives']:
        P=read(pr['attributes']['POSITION']);I=[i[0] for i in read(pr['indices'])] if 'indices' in pr else list(range(len(P)));idx=[]
        for x,y,z in P:
            q=tuple(round(1000*(r[0]*x+r[1]*y+r[2]*z+r[3])) for r in M);idx.append(f['at'].setdefault(q,len(f['p'])))
            if idx[-1]==len(f['p']):f['p'].append(q)
        for a in range(0,len(I),3):
            t=[idx[I[a+k]] for k in ((0,2,1) if flip else (0,1,2))]
            if len(set(t))==3:f['t'].append(t);f['k'].append(f['c'].index(col))
assert len(fishes)==len(G),set(map(str,G))-set(fishes)
data=bytearray();index={}
for key,f in fishes.items():
    index[key]=[len(data),len(f['p']),len(f['t']),f['c']]
    data+=struct.pack('<%dh'%(3*len(f['p'])),*[v for p in f['p'] for v in p])+struct.pack('<%dH'%(3*len(f['t'])),*[v for t in f['t'] for v in t])+bytes(f['k'])
    if len(data)%2:data.append(0)
(root/'fish-data.js').write_text('window.FISH='+json.dumps({'index':index,'data':base64.b64encode(bytes(data)).decode()},separators=(',',':'))+';\n')
print('Wrote fish-data.js:',len(G),'fish,',sum(len(f['t']) for f in fishes.values()),'triangles')
