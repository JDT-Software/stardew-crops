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
def shell(): # floor, walls and ceiling. The cut edges show what they are made of
    p=[]
    for k in range(16):p.append(slab(.58,BACK-FRONT,.16,(-4.5+k*.6,(BACK+FRONT)/2,-.08),WOOD,k,by=.02))
    for k in range(9):p.append(slab(.24,.34,.28,(-4.6+k*1.15,FRONT+.2,-.3),HONEY,20+k)) # the ends of the joists under the floor
    p.append(slab(W+.5,.3,.26,(0,FRONT+.34,-.56),DARK,30));p.append((P(f'box({W+.5},4.0,.5)',(0,1.3,-.9)),'3f2a22'))
    for k in range(13):p.append(slab(.74,.4,.42+.1*noise(k,5),(-4.45+k*.745,FRONT+.3,-.95),'8f8a86',31+k,by=.1))
    p.append((P(f'box({W},.2,{H})',(0,BACK+.1,H/2)),lambda x,y,z:tone(PLASTER,.93+.09*level(noise(round(x*2),round(z*2))))))
    for s in(-1,1):
        p.append((P(f'box(.24,{BACK-FRONT-.2:.2f},{H})',(s*(W/2+.12),(BACK+FRONT)/2+.1,H/2)),lambda x,y,z:tone(PLASTER,.88+.09*level(noise(round(y*2),round(z*2))))))
        p.append(slab(.34,.3,H+.1,(s*(W/2+.12),FRONT+.1,H/2),HONEY,50+s)) # the cut end of the wall
        p.append(slab(.08,4.1,.9,(s*(W/2-.04),1.2,.45),WOOD,52+s,by=.02));p.append(slab(.14,4.1,.1,(s*(W/2-.05),1.2,.94),HONEY,54+s,by=.02))
        for y in(.4,2.0):p.append(slab(.12,.2,H,(s*(W/2-.05),y,H/2),DARK,56+s+y,by=.02))
    for x in(-1.36,1.36,-4.1,4.1):p.append(slab(.16,.1,H,(x,BACK-.04,H/2),DARK,60+x,by=.02))
    for k in range(7):p.append(slab(.26,BACK-FRONT+.1,.3,(-4.2+k*1.4,(BACK+FRONT)/2,H-.12),DARK,70+k,by=.03))
    for k in range(8):p.append(slab(W+.4,.54,.1,(0,FRONT+.3+k*.55,H+.1),WOOD,80+k,by=.02))
    p.append(slab(W+.6,.26,.3,(0,FRONT+.08,H+.16),HONEY,90,by=.04))
    return p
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
    p.append((P('box(5.4,1.7,.03)',(0,-.1,.02)),'8a4a3a'));p.append((P('box(5.0,1.35,.035)',(0,-.1,.025)),'c9803f'));p.append((P('box(4.3,.8,.04)',(0,-.1,.03)),'8a4a3a'))
    for s in(-1,1):p+=[slab(.1,.34,.08,(s*(W/2-.2),.95,3.6),'4c4440',95,by=.01),slab(.24,.24,.05,(s*(W/2-.36),.8,3.24),'4c4440',96,by=.01),slab(.24,.24,.05,(s*(W/2-.36),.8,3.6),'4c4440',97,by=.01)]
    return p
def glow():return [(P('box(.18,.18,.3)',(s*(W/2-.36),.8,3.42)),'ffd98a') for s in(-1,1)]
def bay(): # shelves for one bundle: 2.5 wide, two high
    p=[slab(2.5,.06,1.72,(0,.36,.86),'d9b27c',1,by=.0)]
    for z,t in((.05,.1),(.88,.07),(1.72,.1)):p.append(slab(2.56,.78,t,(0,0,z),HONEY,round(z*9),by=.015))
    for s in(-1,1):p.append(slab(.1,.76,1.7,(s*1.23,0,.86),WOOD,8+s,by=.015))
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
G={'pantry':pantry(),'pantryglow':glow(),'bay':bay(),
   'egg':egg('f7efe0'),'brownegg':egg('b9774a'),'duckegg':egg('e6dcb8','b9ad84'),'milk':bottle('f6f1e4','c98a4a','e2b96a'),'goatmilk':jug('4f8fd0'),
   'wool':wool(),'cloth':cloth(),'oil':bottle('c98a2e','6b4630','8f5a24'),'cheese':cheese('f2b63a','c98a22'),'goatcheese':cheese('f3e6c4','d2bd8c'),
   'honey':jar('e8962a','f4ead2'),'jelly':jar('8a2440','5d3d2c'),'apple':fruit('c8202c','e0503a'),'apricot':fruit('f09a3a','f4bc58'),'orange':fruit('f07f1a','f8a030'),
   'peach':fruit('f4a08c','e8708a'),'pomegranate':fruit('a01c50','c03a68'),'cherry':cherry(),'parcel':parcel()}
if __name__=='__main__':pack(G,'hall-data.js','HALLS','rooms and goods')
