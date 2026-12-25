"""Sculpts the inside of the Community Center with Sculta: the rooms, their shelves and the goods that go on them.

    python3 tools/build_hall.py

Needs Python 3 and Node (Sculta runs through npx). z is up, the floor is at 0, and the viewer stands towards -y.
"""
import math
from pack import pack

def noise(*v): q=math.sin(sum(x*k for x,k in zip(v,(12.9898,78.233,37.719))))*43758.5453;return q-math.floor(q)
def tone(c,k): return '%02x%02x%02x'%tuple(max(0,min(255,round(int(c[i:i+2],16)*k))) for i in (0,2,4))
def level(v,n=5): return round(v*n)/n # a few steps of shade, so a model needs only a handful of colours
def P(e,m=(0,0,0),r=None): return e+''.join(' | rot(%.1f,%.1f,%.1f)'%q for q in (r or []))+' | move(%.3f,%.3f,%.3f)'%m
def turned(pts,segs): return 'revolve([%s],segs=%d)'%(','.join('(%.3f,%.3f)'%p for p in pts),segs)
def knock(seed,by): # push every corner a little, always the same way for the same corner, so nothing comes apart
    def f(x,y,z):
        a,b,c=(round(v*50) for v in (x,y,z));return x+(noise(a+seed,b,c)-.5)*by,y+(noise(a,b+seed,c)-.5)*by,z+(noise(a,b,c+seed)-.5)*by
    return {'warp':f}
def slab(w,d,h,m,c,seed,r=None,by=.04): # a plank or a stone, all one shade of its colour
    k=.86+.26*level(noise(seed,round(m[0]*7),round(m[2]*7)));return (P(f'box({w:.3f},{d:.3f},{h:.3f})',m,r),tone(c,k),knock(seed,by))
def mottled(c,k=9): return lambda x,y,z:tone(c,.86+.28*level(noise(round(x*k),round(y*k),round(z*k)),4))
def lathe(c,pts,m=(0,0,0),segs=8,r=None): return (P(turned(pts,segs),m,r),mottled(c))
def ball(c,r,m,s='',sub=1): return (P(f'icosphere({r:.3f},subdiv={sub})'+(f' | scale({s})' if s else ''),m),mottled(c))

WOOD,HONEY,DARK,PLASTER='9a6a42','c08a50','5d3d2c','ecdcb8'
W,H,BACK,FRONT=9.6,5.75,3.3,-1.1 # half of the width is each side of the middle; the front is cut open
def shell(wall=PLASTER,wood=WOOD,beam=DARK,ground=False,panel=WOOD): # floor, walls and ceiling. The cut edges show what they are made of
    p=[]
    for k in range(16):p.append(slab(.58,BACK-FRONT,.16,(-4.5+k*.6,(BACK+FRONT)/2,-.08),wood,k,by=.02))
    for k in range(9):p.append(slab(.24,.34,.28,(-4.6+k*1.15,FRONT+.2,-.3),HONEY,20+k)) # the ends of the joists under the floor
    p.append(slab(W+.5,.3,.26,(0,FRONT+.34,-.56),DARK,30))
    if ground: # the ground floor stands on stone
        p.append((P(f'box({W+.5},4.0,.5)',(0,1.3,-.9)),'3f2a22'))
        for k in range(13):p.append(slab(.74,.4,.42+.1*noise(k,5),(-4.45+k*.745,FRONT+.3,-.95),'8f8a86',31+k,by=.1))
    p.append((P(f'box({W},.2,{H})',(0,BACK+.1,H/2)),lambda x,y,z:tone(wall,.93+.09*level(noise(round(x*2),round(z*2))))))
    for s in(-1,1):
        p.append((P(f'box(.24,{BACK-FRONT-.2:.2f},{H})',(s*(W/2+.12),(BACK+FRONT)/2+.1,H/2)),lambda x,y,z:tone(wall,.88+.09*level(noise(round(y*2),round(z*2))))))
        p.append(slab(.34,.3,H+.1,(s*(W/2+.12),FRONT+.1,H/2),HONEY,50+s)) # the cut end of the wall
        p.append(slab(.08,4.1,.9,(s*(W/2-.04),1.2,.45),panel,52+s,by=.02));p.append(slab(.14,4.1,.1,(s*(W/2-.05),1.2,.94),HONEY,54+s,by=.02))
        for y in(.4,2.0):p.append(slab(.12,.2,H,(s*(W/2-.05),y,H/2),beam,56+s+y,by=.02))
    for x in(-1.36,1.36,-4.1,4.1):p.append(slab(.16,.1,H,(x,BACK-.04,H/2),beam,60+x,by=.02))
    for k in range(7):p.append(slab(.26,BACK-FRONT+.1,.3,(-4.2+k*1.4,(BACK+FRONT)/2,H-.12),beam,70+k,by=.03))
    for k in range(8):p.append(slab(W+.4,.54,.1,(0,FRONT+.3+k*.55,H+.1),wood,80+k,by=.02))
    p.append(slab(W+.6,.26,.3,(0,FRONT+.08,H+.16),HONEY,90,by=.04))
    return p
def rug(a,b):return [(P('box(5.4,1.7,.03)',(0,-.1,.02)),a),(P('box(5.0,1.35,.035)',(0,-.1,.025)),b),(P('box(4.3,.8,.04)',(0,-.1,.03)),a)]
def lamps():return [q for s in(-1,1) for q in(slab(.1,.34,.08,(s*(W/2-.2),.95,3.6),'4c4440',95,by=.01),slab(.24,.24,.05,(s*(W/2-.36),.8,3.24),'4c4440',96,by=.01),slab(.24,.24,.05,(s*(W/2-.36),.8,3.6),'4c4440',97,by=.01))]
def roof(): # over the top floor, cut open too: slates on both slopes and a dark loft behind
    p=[(P('extrude2d([(-15.4,0),(15.4,0),(0,4.2)],-.1,.1)',(0,2.2,0),[(90,0,0)]),'4a342a')]
    for s in(-1,1):
        for k in range(12):
            t=(k+.5)/12;p.append(slab(1.4,4.4,.2,(s*(15.9-15.9*t),.9,4.45*t+.05),'7b5a78',k+s,[(0,s*15.6,0)],.06))
        p.append(slab(16.4,.3,.3,(s*7.9,FRONT-.05,2.05),HONEY,40+s,[(0,s*15.6,0)],.03))
    for x in(-10,-5,0,5,10):p.append(slab(.3,.3,4.2*(1-abs(x)/15.4),(x,FRONT+.4,2.1*(1-abs(x)/15.4)),DARK,50+x,by=.03))
    p.append(slab(30.8,.3,.3,(0,FRONT+.4,.12),DARK,60,by=.03));return p
def sack(x,y,k,seed,fill): # open at the top, with what is in it heaped up
    return [(P(turned([(0,0),(.36*k,0),(.46*k,.18*k),(.42*k,.5*k),(.3*k,.72*k),(.36*k,.82*k),(.28*k,.78*k),(0,.74*k)],8),(x,y,0)),mottled('c9a56f'),knock(seed,.05)),
        ball(fill,.27*k,(x,y,.74*k),'1,1,.55')]
def barrel(x,y,k,seed): return [(P(turned([(0,0),(.36*k,0),(.46*k,.45*k),(.36*k,.92*k),(.3*k,.92*k),(.3*k,.86*k),(0,.86*k)],10),(x,y,0)),mottled('a06a3c',4))]+[(P(turned([(r*k,h*k),((r+.03)*k,h*k),((r+.03)*k,(h+.07)*k),(r*k,(h+.07)*k)],10),(x,y,0)),'6f6a68') for r,h in((.405,.16),(.405,.7))]
def string(x,y,top,c,n,r,seed): # onions, garlic or peppers on a cord from the ceiling
    p=[(P(f'cylinder(.02,{.4+n*r*.8:.2f},segs=4)',(x,y,top-.2-n*r*.4)),'d8c08a')]
    for k in range(n):a=k*2.4;p.append(ball(tone(c,.9+.2*noise(k,seed)),r,(x+math.cos(a)*r*.75,y+math.sin(a)*r*.75,top-.42-k*r*.8),'1,1,.95',0))
    return p
def pantry():
    p=shell()
    p+=barrel(-4.25,.1,.95,3)+sack(-4.2,-.62,.62,5,'e8d9a0')+sack(4.22,.15,.85,6,'d98a3a')+sack(4.3,-.62,.6,7,'7fa850')
    p+=string(-4.25,.2,H-.2,'efe6d2',7,.15,1)+string(4.25,.2,H-.2,'b8553a',7,.16,2)+string(-4.2,-.5,H-.2,'c23a26',6,.1,3)+string(4.2,-.5,H-.2,'e8c050',5,.12,4)
    return p+rug('8a4a3a','c9803f')+lamps()
def glow():return [(P('box(.18,.18,.3)',(s*(W/2-.36),.8,3.42)),'ffd98a') for s in(-1,1)]
def bay(back='d9b27c',frame=HONEY,side=WOOD,mid=True): # shelves for one bundle: 2.5 wide, two high
    p=[slab(2.5,.06,1.72,(0,.36,.86),back,1,by=.0)]
    for z,t in((.05,.1),(.88,.07),(1.72,.1)):
        if mid or t>.08:p.append(slab(2.56,.78,t,(0,0,z),frame,round(z*9),by=.015))
    for s in(-1,1):p.append(slab(.1,.76,1.7,(s*1.23,0,.86),side,8+s,by=.015))
    return p
# ---------- the goods that are not crops. They are fitted to their place on the shelf, so only their shape matters ----------
def egg(c,spots=None):
    f=mottled(c,6);return [(P(turned([(0,0),(.2,.05),(.3,.22),(.28,.42),(.16,.64),(0,.72)],9)),(lambda x,y,z:spots if spots and noise(round(x*7),round(y*7),round(z*7))>.82 else f(x,y,z)))]
def bottle(c,cap,label): # squat, with a wide neck
    return [lathe(c,[(0,0),(.27,0),(.3,.08),(.3,.42),(.17,.62),(.17,.74),(0,.74)],segs=8),lathe(cap,[(0,0),(.2,0),(.2,.12),(0,.12)],(0,0,.72),8),slab(.34,.04,.24,(0,-.285,.26),label,3,by=0)]
def jug(cap): return bottle('f6f1e4',cap,'e9dcc0')+[(P('torus(.13,.035,segs=8,rings=4) | rot(90,0,0)',(.33,0,.4)),'f6f1e4')]
def jar(c,lid):return [lathe(c,[(0,0),(.27,0),(.31,.06),(.31,.46),(.25,.54),(0,.54)],segs=8),lathe(lid,[(0,0),(.29,0),(.31,.05),(.27,.14),(0,.16)],(0,0,.53),8),slab(.3,.04,.2,(0,-.29,.27),'fff4d6',4,by=0)]
def fruit(c,blush,stem='5d3d2c',leaf='5fa348'):
    f=mottled(c);g=mottled(blush);return [(P(turned([(0,.05),(.16,0),(.33,.14),(.37,.32),(.28,.52),(.1,.58),(0,.54)],9)),lambda x,y,z:(g if x-.4*y>.18 else f)(x,y,z)),(P('box(.05,.05,.2)',(.02,0,.62),[(0,12,0)]),stem),(P('icosphere(.12,subdiv=0) | scale(1.2,.6,.25)',(.13,0,.66),[(0,-20,0)]),leaf)]
def cheese(c,hole):
    f=mottled(c,5);return [(P('extrude2d([(-.42,-.26),(.42,0),(-.42,.26)],0,.4) | rot(0,0,48)'),lambda x,y,z:hole if noise(round(x*8),round(y*8),round(z*8),)>.86 else f(x,y,z))]
def wool():return [ball('f4eee0',.19+.05*noise(k),(.22*math.cos(k*2.4)*(k>0),.16*math.sin(k*2.4)*(k>0),.24+.1*noise(k,3)),'1,1,.95',1) for k in range(7)]
def cloth():return [(P('cylinder(.17,.78,segs=8) | rot(0,90,0)',(0,0,.18)),mottled('efe3c8')),(P('cylinder(.15,.7,segs=8) | rot(0,90,0)',(.02,.02,.46)),mottled('d8c49c')),slab(.5,.05,.3,(.1,-.17,.16),'f8efd8',5,[(8,0,0)],.02)]
def cherry():return [ball('c22838',.2,(-.2,0,.2)),ball('d8364a',.2,(.18,-.04,.22)),(P('box(.035,.035,.46)',(-.1,0,.55),[(0,22,0)]),'5a8a3a'),(P('box(.035,.035,.44)',(.09,0,.55),[(0,-22,0)]),'5a8a3a'),(P('icosphere(.14,subdiv=0) | scale(1.4,.6,.3)',(.12,0,.78)),'5fa348')]
def parcel():return [slab(.7,.5,.44,(0,0,.22),'c9a56f',6,by=.05),slab(.1,.54,.47,(0,0,.23),'8a4a3a',7,by=.01),slab(.74,.1,.47,(0,0,.23),'8a4a3a',8,by=.01)]
def bulb(c,tip,leaf,k=1): # a root with leaves: stands on its point
    p=[(P(turned([(0,0),(.05,.02),(.2*k,.3),(.22*k,.44),(0,.54)],7)),lambda x,y,z:tone(tip if z<.2 else c,.86+.28*level(noise(round(x*9),round(z*9)))))]
    return p+[(P('box(.09,.03,.42)',(.12*(j-1),0,.68),[(0,(j-1)*26,0)]),tone(leaf,.9+.1*j)) for j in range(3)]
def flower(c,mid,n=6,stem='4f8f3a'):
    return [(P('cylinder(.03,.6,segs=5)',(0,0,.3)),stem),(P('icosphere(.16,subdiv=0) | scale(1.3,.3,.5)',(.16,0,.2)),stem)]+[(P('icosphere(.15,subdiv=0) | scale(1.2,.45,.8)',(.2*math.cos(j*2*math.pi/n),0,.74+.2*math.sin(j*2*math.pi/n)),),tone(c,.9+.12*(j%3))) for j in range(n)]+[(P('icosphere(.11,subdiv=0)',(0,-.07,.74)),mid)]
def cluster(c,n,r,leaf='4f8f3a',rows=3): # berries
    p=[]
    for k in range(n):a=k*2.4;t=k/n;p.append(ball(tone(c,.85+.3*noise(k)),r,(math.cos(a)*.24*(1-.75*t)*1.1,math.sin(a)*.2*(1-.7*t),r+t*.5),'',0))
    return p+[(P('icosphere(.17,subdiv=0) | scale(1.5,.8,.3)',(.05,0,.68)),leaf)]
def mushroom(cap,stem,dots=None,tall=.34,wide=.36):
    f=mottled(cap);return [lathe(stem,[(0,0),(.15,0),(.11,tall*.5),(.13,tall),(0,tall)],segs=7),(P(turned([(0,tall-.04),(wide,tall-.02),(wide*.9,tall+.14),(wide*.5,tall+.28),(0,tall+.32)],9)),lambda x,y,z:dots if dots and noise(round(x*8),round(y*8),round(z*8))>.8 else f(x,y,z))]
def nut(c,cap):return [lathe(c,[(0,0),(.14,.08),(.3,.34),(.26,.5),(0,.52)],segs=8),lathe(cap,[(0,.46),(.33,.44),(.27,.6),(0,.66)],segs=8)]
def log(c,end,n):
    at=[(-.2,.17),(.2,.17),(0,.5)][:n];return [q for k,(x,z) in enumerate(at) for q in((P('cylinder(.18,.8,segs=7) | rot(90,0,0)',(x,0,z)),mottled(tone(c,.92+.1*k))),(P('cylinder(.13,.82,segs=7) | rot(90,0,0)',(x,0,z)),end))]
def rock(c,n=1):return [(P('icosphere(.36,subdiv=1) | scale(1.1,.9,.8)',(0,0,.28)),mottled(c,5),knock(4,.12))]+([(P('icosphere(.18,subdiv=0)',(.36,-.1,.13)),tone(c,.88),knock(6,.06))] if n>1 else [])
def crystal(c,k=5):return [(P(f'cone({.13+.03*noise(j):.3f},.03,{h:.2f},segs=5,z0=0)',(x,0,0),[(0,t,0)]),lambda x,y,z:tone(c,.8+.35*level(noise(round(x*7),round(y*7),round(z*4))))) for j,(x,h,t) in enumerate(((0,.75,0),(-.1,.55,-24),(.1,.6,22),(-.16,.36,-48),(.17,.38,46))[:k])]
def gem(c):return [(P(turned([(0,0),(.36,.34),(.24,.5),(0,.5)],8)),lambda x,y,z:tone(c,.8+.4*level(noise(round(x*8),round(y*8),round(z*8)))))]
def shellfish(c,ribs):return [(P(f'icosphere(.36,subdiv=1) | scale(1,.55,.8)',(0,0,.3)),lambda x,y,z:tone(ribs if round(x*11)%2 else c,.92+.14*level(noise(round(x*9),round(z*9)))))]
def spiral(c,c2,k=4): # snail shells
    return [(P(f'icosphere({.32-.065*j:.3f},subdiv=1) | scale(1,.7,1)',(.1*j-.05,-.05*j,.3+.09*j)),mottled(c if j%2==0 else c2)) for j in range(k)]
def crusty(c,claws=True,legs=3,long=True): # lobsters, crayfish and crabs
    w='1.7,.8,.6' if long else '1.3,1,.7';p=[(P(f'icosphere(.24,subdiv=1) | scale({w})',(0,0,.26)),mottled(c))]
    for s in(-1,1):
        for j in range(legs):p.append((P('box(.05,.05,.3)',(s*(.1+.14*j) if long else s*(.34+.02*j),-.18-.05*j,.13),[(24,s*20,0)]),tone(c,.8)))
        if claws:p.append((P('icosphere(.13,subdiv=0) | scale(1.2,.7,.9)',(s*(.42 if not long else .2)+(.0 if not long else .38),-.24,.38+.1*(s>0))),tone(c,1.08)))
    if long:p+=[(P('icosphere(.14,subdiv=0) | scale(1,.9,.5)',(-.46,0,.24)),tone(c,.9)),(P('box(.42,.02,.02)',(.55,-.06,.44),[(0,-24,0)]),c)]
    for s in(-1,1):p.append((P('icosphere(.045,subdiv=0)',(.3+s*.05 if long else s*.1,-.2,.42)),'2a1c18'))
    return p
def bar(c):return [(P('extrude2d([(-.44,0),(.44,0),(.32,.26),(-.32,.26)],-.2,.2)',(0,0,0),[(90,0,0)]),lambda x,y,z:tone(c,.85+.3*level(noise(round(x*5),round(z*9))))),(P('box(.4,.02,.1)',(0,-.21,.13)),tone(c,1.18))]
def coins(n): # stacks of gold, more of them the more it is
    p=[]
    for k in range((3,6,9,13)[n]):
        a=k*2.4;d=.0 if k==0 else .22*math.sqrt(k);high=max(1,round((4+3*noise(k,n))*(1.45-.085*k)));x,y=d*math.cos(a)*1.2,d*math.sin(a)*.22
        for j in range(high):p.append((P('cylinder(.15,.075,segs=8)',(x+.02*(noise(k,j)-.5),y,.04+j*.08)),tone('f2c14e',.84+.26*noise(k,j,3))))
    return p
def pot(x,y,k,leaf,seed,c='b0664e'):
    return [(P(turned([(0,0),(.24*k,0),(.34*k,.42*k),(.38*k,.42*k),(.38*k,.52*k),(0,.5*k)],8),(x,y,0)),mottled(c))]+[(P(f'icosphere({.16*k:.3f},subdiv=0) | scale(.6,.35,2.6)',(x+math.cos(j*1.26+seed)*.2*k,y+math.sin(j*1.26+seed)*.2*k,.86*k),[(math.sin(j*1.26+seed)*-28,math.cos(j*1.26+seed)*28,0)]),tone(leaf,.85+.3*noise(j,seed))) for j in range(5)]
def bundle(x,y,top,c,seed):return [(P(f'icosphere(.13,subdiv=0) | scale(.7,.7,2.2)',(x+.1*math.cos(j*2.1),y+.1*math.sin(j*2.1),top-.75-.06*j)),tone(c,.85+.3*noise(j,seed))) for j in range(4)]+[(P('cylinder(.02,.5,segs=4)',(x,y,top-.3)),'d8c08a')]

G={}
# Pantry
G.update({'pantry':pantry(),'pantryglow':glow(),'bay':bay(),
   'egg':egg('f7efe0'),'brownegg':egg('b9774a'),'duckegg':egg('e6dcb8','b9ad84'),'milk':bottle('f6f1e4','c98a4a','e2b96a'),'goatmilk':jug('4f8fd0'),
   'wool':wool(),'cloth':cloth(),'oil':bottle('c98a2e','6b4630','8f5a24'),'cheese':cheese('f2b63a','c98a22'),'goatcheese':cheese('f3e6c4','d2bd8c'),
   'honey':jar('e8962a','f4ead2'),'jelly':jar('8a2440','5d3d2c'),'apple':fruit('c8202c','e0503a'),'apricot':fruit('f09a3a','f4bc58'),'orange':fruit('f07f1a','f8a030'),
   'peach':fruit('f4a08c','e8708a'),'pomegranate':fruit('a01c50','c03a68'),'cherry':cherry(),'parcel':parcel()})
# Crafts Room
def crafts():
    p=shell('b4c290',panel='7f9a5a')
    for k,(x,y,z) in enumerate(((-4.3,.2,.2),(-3.92,.2,.2),(-4.11,.2,.52),(-4.3,.2,.84))):p+=[(P('cylinder(.19,1.3,segs=7) | rot(90,0,0)',(x,y,z)),mottled(tone('7a5138',.9+.06*k))),(P('cylinder(.14,1.32,segs=7) | rot(90,0,0)',(x,y,z)),'e2b880')]
    p+=pot(4.2,.25,1.1,'5fa348',1)+pot(4.32,-.6,.75,'8ab04a',2,'5f8f9a')+pot(-4.25,-.72,.7,'4f9440',3,'d8a24a')
    for x,y,c,s in((-4.2,.2,'7fa850',1),(-4.2,-.55,'b46bc0',2),(4.2,.2,'e8c050',3),(4.25,-.55,'6f9a50',4)):p+=bundle(x,y,H-.2,c,s)
    return p+rug('4f7a4a','a8c070')+lamps()
G.update({'crafts':crafts(),'craftsglow':glow(),'roof':roof(),
   'horseradish':bulb('e8dcc0','cdb98c','5fa348'),'daffodilbunch':flower('ffd23f','f08a24'),'leek':bulb('f4f0dc','ffffff','4f9440',.6),'dandelionbunch':flower('ffe14a','f2b51f',9),
   'spiceberry':cluster('d8402f',7,.14),'sweetpea':flower('c05ad0','f0c0f4',5),'mushroom':mushroom('b98a5a','efe0c0'),'plum':fruit('6a2a6a','8a4090'),'hazelnut':nut('9a5a34','6b3f24'),'blackberry':cluster('3a2a5a',12,.12),
   'winterroot':bulb('b08a5a','8a6a42','7a9a5a'),'crystalfruit':fruit('6ad0e8','b0f0ff','3f8fb0','d8f8ff'),'snowyam':bulb('dfe8f4','b8c8e0','8fb0c8',1.2),'crocus':flower('8a5ad8','ffd23f',6),
   'wood':log('8a5a34','e2b880',3),'stone':rock('9a958f',2),'hardwood':log('6b2f24','c8744a',2),
   'coconut':[(P('icosphere(.36,subdiv=1)',(0,0,.35)),mottled('7a4a2c'),knock(3,.04))]+[(P('icosphere(.05,subdiv=0)',(x,-.32,.45+z)),'2f1c14') for x,z in((-.09,0),(.09,0),(0,.13))],
   'cactusfruit':[(P(turned([(0,0),(.22,.04),(.3,.3),(.24,.56),(.16,.6),(0,.56)],8)),mottled('d83a78'))]+[(P('cone(.05,.004,.16,segs=4,z0=0)',(.13*math.cos(j*1.05),.13*math.sin(j*1.05),.56),[(-20*math.sin(j*1.05),20*math.cos(j*1.05),0)]),'5fa348') for j in range(6)],
   'cavecarrot':bulb('b8683a','8a4a2a','a0b060'),'redmushroom':mushroom('d8342a','f4ead2','fff4e0'),'purplemushroom':mushroom('7a4ac0','e4d8f0'),
   'syrup':bottle('b85a1c','6b4630','f2d28a'),'resin':bottle('5f9a4a','6b4630','d8e8a8'),'tar':bottle('3a2c28','8a6a4a','b09a78'),
   'morel':[lathe('ecdcb8',[(0,0),(.13,0),(.1,.3),(0,.3)],segs=7),(P(turned([(0,.22),(.24,.26),(.27,.44),(.18,.68),(0,.78)],8)),lambda x,y,z:'5a3f28' if noise(round(x*9),round(y*9),round(z*9))>.6 else 'b08a5a',knock(9,.05))]})
# Fish Tank
def tankroom():
    p=shell('bcd8dc','7f8f96','3f5a68',True,'5a8a9a')+barrel(-4.25,.15,.95,3)+barrel(4.25,.2,.85,4)
    for s in(-1,1): # nets and floats on the walls
        for k in range(5):p+=[(P('box(.03,.03,1.7)',(s*4.62,-.5+k*.0+.02*k,2.1),[(k*18-36,0,0)]),'d8c8a0')]
        for k in range(3):p.append(ball(('d8402f','f4ead2','2f8fe0')[k],.15,(s*4.5,-.75+k*.32,1.5+.2*(k%2))))
    p+=[lathe('8d95a3',[(0,0),(.26,0),(.34,.5),(.3,.5),(0,.42)],(-4.2,-.65,0),9),ball('5fb0d8',.27,(-4.2,-.65,.42),'1,1,.3'),(P('torus(.34,.1,segs=12,rings=6)',(4.28,-.62,.12)),lambda x,y,z:'d8402f' if (round(math.atan2(y+.62,x-4.28)*4/math.pi)%2) else 'f4ead2')]
    return p+rug('2f6b8a','8fc8d8')+lamps()
def tank(): # a glassless aquarium: gravel, weed and blue water behind
    p=bay('3f9ac0','4f6a78','4f6a78',False)
    for k in range(9):p.append((P(f'icosphere({.1+.05*noise(k):.3f},subdiv=0) | scale(1.3,1,.6)',(-1.0+k*.25,.12*(k%2)+.1,.13)),tone('d8c08a',.85+.3*noise(k,2))))
    for x,h in((-1.02,.9),(-.9,.6),(1.0,1.1),(.88,.7)):p.append((P(f'icosphere(.1,subdiv=0) | scale(.6,.4,{h*5:.1f})',(x,.24,.1+h*.5)),tone('3f9a5a',.9+.2*noise(x))))
    return p
G.update({'fishtank':tankroom(),'fishtankglow':glow(),'tank':tank(),
   'lobster':crusty('c8402a'),'crayfish':crusty('7a3a34',legs=4),'crab':crusty('e8702a',long=False),'cockle':shellfish('b08a6a','8a6448'),'mussel':shellfish('3a4a6a','4f6488'),
   'shrimp':crusty('f09a8a',False),'snail':spiral('8a6a3a','5fa348'),'periwinkle':spiral('5f8fa0','8fc0c8',5),'oyster':shellfish('a8a49a','c8c4b8'),'clam':shellfish('f0dcc8','dcb8a0')})
# Boiler Room
def boiler():
    p=shell('a8786a','6f6a68','4a4440',True,'7f6058')
    for row in range(9): # a few bricks standing out of the wall
        for k in range(5):
            if noise(row,k)>.45:p.append(slab(.62,.06,.2,(-4.2+k*2.05+.7*noise(k,row),BACK-.02,.6+row*.58),'9a5a48',row+k,by=.03))
    p+=[(P('cylinder(.78,5.2,segs=12) | rot(0,90,0)',(0,2.5,4.05)),lambda x,y,z:tone('8a4a36',.82+.3*level(noise(round(x*2),round(z*4)))))]
    for x in(-2.62,-1.3,0,1.3,2.62):p.append((P('cylinder(.84,.14,segs=12) | rot(0,90,0)',(x,2.5,4.05)),'c98a4a'))
    for x in(-.65,.65):p+=[(P('cylinder(.24,.1,segs=10) | rot(90,0,0)',(x,1.7,4.1)),'c9b48a'),(P('cylinder(.19,.12,segs=10) | rot(90,0,0)',(x,1.69,4.1)),'fff4d6'),(P('box(.03,.02,.17)',(x+.03,1.6,4.14),[(0,30*x,0)]),'c23a26')]
    for s in(-1,1):p+=[(P('cylinder(.17,1.2,segs=8)',(s*1.95,2.5,5.2)),'c98a4a'),(P('cylinder(.15,1.5,segs=8) | rot(0,90,0)',(s*3.4,2.6,4.05)),'c98a4a'),(P('cylinder(.15,4.0,segs=8)',(s*4.18,2.6,2.0)),'c98a4a'),ball('c98a4a',.22,(s*4.18,2.6,4.05)),(P('torus(.24,.05,segs=10,rings=4) | rot(90,0,0)',(s*4.18,2.3,2.6)),'c23a26')]
    for k in range(15):a=k*2.4;d=.13*math.sqrt(k);p.append((P(f'icosphere({.2-.004*k:.3f},subdiv=0)',(4.2+d*math.cos(a),-.35+d*math.sin(a),.5-.11*math.sqrt(k)*.9)),tone('3a3438',.8+.5*noise(k)),knock(k,.06)))
    return p+barrel(-4.25,-.3,.95,5)+rug('4a4440','8a5a48')+lamps()
G.update({'boiler':boiler(),'boilerglow':glow()+[(P('box(.8,.06,.34)',(0,1.72,3.62)),'ff9a3a')],'rack':bay('8a7468','5a5a62','4c4c54'),
   'copper':bar('d8763a'),'iron':bar('b8bcc4'),'gold':bar('f2c14e'),'quartz':crystal('e8e8f4'),'earth':[(P('icosphere(.34,subdiv=0) | scale(1,.7,.9)',(0,0,.32)),mottled('b07a4a',6))],'tear':[lathe('9ae0f4',[(0,0),(.2,.04),(.3,.24),(.2,.48),(0,.8)],segs=8)],'firequartz':crystal('e8523a'),
   'slime':[lathe('5fc048',[(0,0),(.36,0),(.38,.14),(.28,.36),(.1,.5),(0,.52)],segs=9),ball('a8f088',.08,(-.12,-.24,.3),'',0)],
   'batwing':[(P('extrude2d([(-.45,.35),(-.2,.6),(.45,.66),(.3,.35),(.18,.42),(.05,.12),(-.08,.32),(-.25,.05)],-.04,.04)',(0,0,0),[(90,0,0)]),mottled('5a4a78',5)),(P('box(.9,.1,.06)',(0,0,.62),[(0,-10,0)]),'3a2c50')],
   'solar':[ball('ffe14a',.2,(0,0,.36))]+[(P('cone(.09,.004,.24,segs=4,z0=0)',(.16*math.cos(j*.785),0,.36+.16*math.sin(j*.785)),[(0,90-j*45,0)]),'ffb627') for j in range(8)],
   'void':[ball('3a1f4a',.24,(0,0,.36))]+[(P('cone(.08,.004,.2,segs=4,z0=0)',(.18*math.cos(j*.785+.2),0,.36+.18*math.sin(j*.785+.2)),[(0,90-j*45-11,0)]),'8a3ac0') for j in range(8)]})
# Bulletin Board
def bulletin():
    p=shell('f0d0a8',panel='a85a3f')
    for s in(-1,1): # notices on the side walls, plants on the floor and flags along the front
        p.append(slab(.06,1.5,1.1,(s*4.72,-.35,2.2),'c9995c',30+s,by=.01))
        for k in range(5):p.append((P('box(.03,.34,.4)',(s*4.67,-.85+.27*k,2.4-.4*(k%2)),[(k*9-18,0,0)]),('fff4d6','ffe59a','cfe6f5','f8cfc4','fff4d6')[k]))
        p+=pot(s*4.25,.6,1,'5fa348',s+2,'d8a24a')
    for k in range(17):t=(k+.5)/17*2-1;p.append((P('extrude2d([(-.2,.0),(.2,.0),(0,-.44)],-.02,.02)',(t*4.5,FRONT+.35,H-.36-.34*(1-(t*2.0%1.0*2-1)**2)),[(90,0,0)]),('d8402f','ffd23f','3f8a7a','f4ead2','2f8fe0')[k%5]))
    return p+rug('a83a34','e8b04a')+lamps()
G.update({'bulletin':bulletin(),'bulletinglow':glow(),'cork':bay('c9995c','a85a3f','8a4634'),
   'fern':[(P('torus(.2,.055,segs=12,rings=5) | rot(90,0,0)',(-.06,0,.55)),mottled('5fa348')),(P('cylinder(.055,.56,segs=6)',(.13,0,.28)),'4f8f3a'),ball('7fc058',.09,(-.02,0,.55),'',0)],
   'truffle':[(P('icosphere(.34,subdiv=1) | scale(1.1,.9,.8)',(0,0,.28)),mottled('6a4030',7),knock(8,.13))],
   'maki':[q for x,z in((-.24,.18),(.24,.18),(0,.52)) for q in((P('cylinder(.21,.32,segs=9) | rot(90,0,0)',(x,0,z)),'2f4a3a'),(P('cylinder(.17,.34,segs=9) | rot(90,0,0)',(x,0,z)),'fbf6ea'),(P('cylinder(.07,.36,segs=6) | rot(90,0,0)',(x,0,z)),'f0803a'))],
   'friedegg':[(P('cylinder(.46,.05,segs=12)',(0,.05,.36),[(62,0,0)]),'cfd8e4'),(P('icosphere(.34,subdiv=1) | scale(1.05,.95,.16)',(0,0,.38),[(62,0,0)]),'fffaf0',knock(5,.05)),(P('icosphere(.14,subdiv=1) | scale(1,1,.7)',(0,-.07,.42),[(62,0,0)]),'ffb627')],
   'urchin':[ball('5a2f78',.2,(0,0,.36))]+[(P('cone(.05,.004,.24,segs=4,z0=0)',(.15*math.cos(j*.6283),-.04*(j%2),.36+.15*math.sin(j*.6283)),[(0,90-j*36,0)]),tone('7a4aa8',.9+.2*(j%2))) for j in range(10)],
   'feather':[(P('icosphere(.2,subdiv=1) | scale(.8,.16,2.1)',(0,0,.44),[(0,24,0)]),lambda x,y,z:tone('2f8a6a' if z>.4 else 'dfe8e0',.88+.2*level(noise(round(z*9))))),(P('box(.03,.03,.3)',(-.16,0,.06),[(0,24,0)]),'f4ead2')],
   'aquamarine':gem('4fc8e0'),'nautilus':[(P(f'icosphere({.34-.06*j:.3f},subdiv=1) | scale(1,.55,1)',(.13*math.cos(j*1.6)*(j>0),-.05*j,.34+.13*math.sin(j*1.6)*(j>0))),mottled('f0c8a0' if j%2==0 else 'c8703a')) for j in range(4)],
   'frozengeode':[(P('icosphere(.35,subdiv=1) | scale(1,.9,.95)',(0,0,.32)),lambda x,y,z:'c8f4ff' if noise(round(x*7),round(y*7),round(z*7))>.7 else tone('4f9ac8',.9+.2*noise(round(x*5),round(z*5))),knock(7,.08))],
   'hay':[slab(.8,.5,.5,(0,0,.25),'e2b84f',5,by=.05)]+[slab(.08,.53,.53,(x,0,.25),'a8783a',6,by=.01) for x in(-.2,.2)],
   'wine':[lathe('5a1f3a',[(0,0),(.17,0),(.18,.4),(.07,.56),(.07,.78),(0,.78)],segs=8),lathe('c98a4a',[(0,0),(.08,0),(.08,.1),(0,.1)],(0,0,.74),7),slab(.2,.03,.18,(0,-.17,.22),'fff4d6',3,by=0)],
   'rabbitfoot':[(P('icosphere(.17,subdiv=1) | scale(.9,.8,2)',(0,0,.32),[(0,12,0)]),mottled('d8b48a')),ball('f4e4cc',.15,(-.07,-.05,.12),'1.2,1,.7'),lathe('f2c14e',[(0,0),(.12,0),(.12,.1),(0,.1)],(.08,0,.62),7)]})
# Vault
def vault():
    p=shell('a8a8b4','74747e','54545e',True,'6a6a78')
    for s in(-1,1):p+=[slab(.1,1.6,.14,(s*4.7,-.3,1.7+k*.7),'c9a24a',20+k,by=.01) for k in range(3)]
    for x,y,k,q in((-4.2,.1,.95,1),(-4.25,-.68,.65,2),(4.22,.1,.9,3),(4.2,-.66,.62,4)):p+=sack(x,y,k,q,'f2c14e')
    for x in(-3.6,-2.2,0,2.2,3.6):
        for z in(.5,2.62,5.2):p.append((P('icosphere(.09,subdiv=0)',(x,BACK-.1,z)),'c9a24a'))
    return p+rug('6a2438','d8a83a')+lamps()
G.update({'vault':vault(),'vaultglow':glow(),'safe':bay('3a3a46','8a8a98','74747e',False)+[(P('box(.12,.74,1.5)',(1.36,-.62,.86),[(0,0,-20)]),'8a8a98'),(P('torus(.16,.04,segs=8,rings=4) | rot(0,90,0)',(1.26,-.7,.9),[(0,0,-20)]),'c9a24a')],
   'gold1':coins(0),'gold2':coins(1),'gold3':coins(2),'gold4':coins(3)})
if __name__=='__main__':pack(G,'hall-data.js','HALLS','rooms and goods')
