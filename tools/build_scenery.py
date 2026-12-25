"""Sculpts the fences, gates, lampposts, signposts, path bricks, flowers, the notice board, the Community Center and the tavern with Sculta, then packs them into scenery-data.js.

    python3 tools/build_scenery.py

Needs Python 3 and Node (Sculta runs through npx). z is up here, and one unit is about a metre.
"""
import math
from pack import pack

def noise(*v): q=math.sin(sum(x*k for x,k in zip(v,(12.9898,78.233,37.719))))*43758.5453;return q-math.floor(q)
def tone(c,k): return '%02x%02x%02x'%tuple(max(0,min(255,round(int(c[i:i+2],16)*k))) for i in (0,2,4))
def level(v,n=5): return round(v*n)/n # a few steps of shade, so a model needs only a handful of colours
def P(e,m=(0,0,0),r=None): return e+''.join(' | rot(%.1f,%.1f,%.1f)'%q for q in (r or []))+' | move(%.3f,%.3f,%.3f)'%m
def turned(pts,segs): return 'revolve([%s],segs=%d)'%(','.join('(%.3f,%.3f)'%p for p in pts),segs)
def knock(seed,by,also=None): # push every corner a little, always the same way for the same corner, so nothing comes apart
    def f(x,y,z):
        k=[round(v*50) for v in (x,y,z)];a,b,c=(x+(noise(k[0]+seed,k[1],k[2])-.5)*by,y+(noise(k[0],k[1]+seed,k[2])-.5)*by,z+(noise(k[0],k[1],k[2]+seed)-.5)*by*.6)
        return also(a,b,c) if also else (a,b,c)
    return {'warp':f}
BARK,WOOD,PALE,DARK,IRON='7d5038','b9803f','e6b878','4c3020','3a3438'
def grain(c,seed,axis=2,by=.26): # streaks that run along the wood
    def f(x,y,z):
        v=[x,y,z];along=v.pop(axis);return tone(c,1-by/2+by*level(noise(round(math.atan2(v[1],v[0])*3)+seed,round(along*1.6))))
    return f
def board(w,d,h,m,c,seed,r=None,edge=.03): return (P(f'box({w},{d},{h}) | bevel(all,{edge})',m,r),lambda x,y,z:tone(c,.88+.24*level(noise(round(x*7)+seed,round(y*7),round(z*4)))),knock(seed,.02))

# ---------- fences: squared posts with a slot for each rail, and rails split from a log ----------
def post(seed,h,w=.17,cap=False):
    lean=lambda x,y,z:(x+z*(noise(seed,1)-.5)*.1,y+z*(noise(seed,2)-.5)*.1,z)
    def paint(x,y,z):
        if z>h-.09:return tone(PALE,.9+.2*level(noise(round(x*20)+seed,round(y*20))))       # sawn end
        if z<.2:return tone('5f6b38' if noise(round(math.atan2(y,x)*2),seed)>.55 else BARK,.78) # damp and moss at the foot
        return grain(BARK,seed,by=.34)(x,y,z)
    top=h-.07
    parts=[(P(turned([(0,-.12),(w*1.18,-.12),(w*1.06,.3),(w*.96,top),(w*.66,h),(0,h+.015)],6)),paint,knock(seed,.045,lean))]
    for z in(.5,1.0):parts.append((P(f'box(.13,{w*1.76:.3f},.19)',(0,0,z)),DARK,knock(seed+z,.0,lean))) # the slots, showing dark on both faces
    if cap:parts.append((P(turned([(0,h-.02),(w*1.5,h-.02),(w*1.55,h+.06),(0,h+.2)],4),r=[(0,0,45)]),lambda x,y,z:tone(WOOD,.8+.3*level(noise(round(x*9),round(y*9),seed))),knock(seed,.03,lean)))
    return parts
def split(seed,l=2.28,r=.088): # one rail: thick in the middle, chopped thin where it goes through the post, with a sag
    sag=.05+.05*noise(seed,3);kink=(noise(seed,4)-.5)*.07
    def bend(x,y,z):return(x,y*1.05+kink*math.sin(x*2.3),z*1.12+sag*(x*x/1.3-.6)*.55)
    def paint(x,y,z):
        if abs(x)>l/2-.03:return PALE
        if z<-.03:return grain(BARK,seed,0,.2)(x,y,z)                                           # bark left on the underside
        return grain(WOOD if noise(seed,9)>.3 else 'a9713a',seed,0,.36)(x,y,z)
    return [(P(turned([(0,-l/2),(r*.62,-l/2),(r*(1.05+.12*noise(seed,5)),-l*.3),(r*1.04,l*.3),(r*.6,l/2),(0,l/2)],5),r=[(noise(seed)*360 and 0,90,0),(noise(seed)*360,0,0)]),paint,knock(seed,.05,bend))]
def leaf(gate_x,z,s,seed): # half of a field gate, hung on its left edge
    g=[];w=1.78
    for k,h in enumerate((.32,.62,.92,1.2)):g.append(board(w,.07,.13,(gate_x+s*w/2,0,h),WOOD,seed+k))
    g+=[board(.13,.11,1.16,(gate_x+s*.07,0,.76),BARK,seed+7),board(.12,.1,1.06,(gate_x+s*(w-.06),0,.76),BARK,seed+8),
        board(math.hypot(w-.2,.9),.06,.11,(gate_x+s*w/2,-.055,.76),'a9713a',seed+9,[(0,-s*math.degrees(math.atan2(.9,w-.2)),0)])]
    for h in(.36,1.16):g.append((P('box(.44,.03,.07)',(gate_x+s*.2,-.07,h)),IRON))
    return g

# ---------- lampposts: a chamfered timber on a stone foot, a crossbeam with a brace, and an iron lantern on a hook ----------
def stones(seed,r,n,z=.09,size=.2):
    out=[]
    for k in range(n):
        a=k*2*math.pi/n+noise(seed,k)*.4;s=size*(.8+.5*noise(k,seed))
        out.append((P(f'icosphere({s:.3f},subdiv=1) | scale(1.1,.9,.8)',(r*math.cos(a),r*math.sin(a),z*(.6+noise(k,seed,2)*.8))),lambda x,y,z,k=k:tone('7f9a52' if z>.17 and noise(round(x*6),round(y*6),k)>.6 else '9a958f',.8+.32*level(noise(round(x*9)+k,round(y*9),round(z*9)))),knock(seed+k,.06)))
    return out
def lantern(x,z): # hangs from (x, z)
    iron=lambda k=1:tone(IRON,k)
    p=[(P('cyl(.012,.16,segs=4)',(x,0,z-.08)),iron()),(P('torus(.05,.014,segs=6,rings=3)',(x,0,z-.19),[(90,0,0)]),iron()),
       (P(turned([(0,0),(.26,0),(.24,.05),(.1,.15),(.07,.24),(0,.26)],6),(x,0,z-.5)),lambda a,b,c:iron(1.15+.4*level(noise(round(a*12),round(b*12))))),
       (P(turned([(0,0),(.17,0),(.2,.05),(.16,.09),(0,.09)],6),(x,0,z-1.0)),iron(1.1))]
    for k in range(6):
        a=k*math.pi/3;p.append((P('box(.024,.024,.44)',(x+.155*math.cos(a),.155*math.sin(a),z-.7),[(0,0,k*60)]),iron(.9)))
    return p
def glow(x,z): return [(P(turned([(0,0),(.12,0),(.135,.14),(.11,.36),(0,.4)],6),(x,0,z-.92)),lambda a,b,c:'ffffff' if c<z-.62 else 'f2e2cc')]
def lamp(seed,arms):
    h=3.05;reach=.78
    p=stones(seed,.24,6)+[(P(f'box(.26,.26,{h}) | bevel(vertical,.05)',(0,0,h/2)),lambda x,y,z:grain('8a5a3a',seed,by=.3)(x,y,z) if z>.5 else '5d3a28',knock(seed,.03)),
       board(.36,.36,.14,(0,0,.34),'6d4630',seed+1),board(.34,.34,.1,(0,0,h+.02),'a9713a',seed+2),
       (P(turned([(0,0),(.2,0),(0,.2)],4),(0,0,h+.07),[(0,0,45)]),tone(BARK,.9))]
    l=reach*len(arms)+.5;mid=(sum(arms)*reach)/2
    p.append((P(f'box({l:.3f},.17,.19) | bevel(all,.035)',(mid,0,h-.34)),grain('a9713a',seed+3,0),knock(seed+3,.03)))
    for s in arms:p.append(board(.66,.11,.12,(s*.36,0,h-.68),'8a5a3a',seed+5,[(0,-s*46,0)]));p+=lantern(s*reach,h-.43)
    return p
def sign(seed,arrows):
    p=stones(seed,.2,5,.06,.15)+post(seed,2.0,.12)[:1]+[(P(turned([(0,0),(.17,0),(0,.16)],4),(0,0,1.99),[(0,0,45)]),tone(BARK,.95),knock(seed,.02))]
    for k,(turn,z,l) in enumerate(arrows):
        o='(%.2f,-.15),(%.2f,-.15),(%.2f,0),(%.2f,.15),(%.2f,.15),(%.2f,0)'%(-.18,l-.18,l,l-.18,-.18,-.12)
        p.append((P(f'extrude2d([{o}],-.035,.035)',(0,0,z),[(90,0,0),(0,0,turn)]),lambda x,y,z,k=k:tone(('d9a35c','c98f4a','e6b878')[k%3],.9+.18*level(noise(round(z*22),k,seed))),knock(seed+k,.015)))
        for s in(-1,1):p.append((P('box(.035,.09,.035)',(0,0,z+s*.07),[(0,0,turn)]),IRON))
    return p

# ---------- the notice board: planks in a frame under a little roof, with papers pinned to it. The front faces -y ----------
def paper(seed,x,z,w,h,turn,c,pin,lines=3,mark=None): # one sheet, a corner lifting away from the board, with a pin and a few lines of writing
    y=-.115-.004*(seed%3);t=math.radians(turn)
    at=lambda a,b:(x+a*math.cos(t)+b*math.sin(t),z-a*math.sin(t)+b*math.cos(t))
    def lift(a,b,q):
        u=(a-x)*math.cos(t)-(q-z)*math.sin(t);v=(a-x)*math.sin(t)+(q-z)*math.cos(t)
        return (a,b-(.06 if v<0 and u>0 else 0),q)
    p=[(P(f'box({w},.012,{h})',(x,y,z),[(0,turn,0)]),lambda a,b,q:tone(c,.97 if b>y else 1),{'warp':lift})]
    a,b=at(0,h/2-.06);p.append((P('icosphere(.038,subdiv=0)',(a,y-.03,b)),pin))
    for k in range(lines):
        l=w*(.62 if k<lines-1 else .38);a,b=at((l-w*.62)/2,h*.16-k*.085);p.append((P(f'box({l:.3f},.008,.024)',(a,y-.016,b),[(0,turn,0)]),'8a6f52'))
    if mark:a,b=at(0,h*.02);p.append((P('cyl(.1,.014,segs=8)',(a,y-.014,b),[(90,0,0)]),mark))
    return p
def notice(seed=31):
    p=[]
    for s in(-1,1):
        p.append((P('box(.2,.2,2.42) | bevel(vertical,.04)',(s*1.08,0,1.17)),grain('7d5038',seed+s,by=.32),knock(seed+s,.03)))
        for k in range(4):
            a=k*math.pi/2+s*.5;r=.15+.05*noise(k,s,seed);p.append((P(f'icosphere({r:.3f},subdiv=0) | scale(1.15,1,.8)',(s*1.08+.2*math.cos(a),.2*math.sin(a),.05)),tone('9a958f',.85+.3*noise(k,s))))
    for k in range(4):p.append(board(2.02,.07,.325,(0,0,.97+k*.33),('b9803f','a9713a','c08a48','b07a3e')[k],seed+k,edge=.02))
    for z in(.77,2.17):p.append(board(2.3,.15,.12,(0,-.02,z),'8a5a3a',seed+z,edge=.025))
    for s in(-1,1): # two rows of planks on each side of the roof, the upper one lapping over the lower
        for k,(y,z) in enumerate(((.36,2.36),(.13,2.52))):p.append(board(2.72-.06*k,.36,.06,(0,s*y,z),('6d4630','8a5a3a')[k],seed+k*3+s,[(-s*34,0,0)],.015))
        p.append(board(.1,.72,.1,(s*1.2,0,2.3),'7d5038',seed+s,edge=.02))
    p.append(board(2.76,.13,.09,(0,0,2.63),'5d3a28',seed+9,edge=.025))
    p+=paper(1,-.66,1.63,.5,.64,-5,'fff4d6','d8402f',4)+paper(2,-.02,1.72,.6,.46,3,'ffe59a','2f8fe0',2)+paper(3,.64,1.56,.48,.6,6,'fdf0dc','3f9a4a',3)
    p+=paper(4,-.1,1.16,.42,.42,-7,'cfe6f5','d8402f',0,'ffb627')+paper(5,-.62,1.06,.44,.3,4,'f8cfc4','f2c14e',2)+paper(6,.5,1.04,.5,.28,-3,'fff4d6','2f8fe0',2)
    return p

# ---------- the Community Center: an old plastered hall with a bell tower. The front faces -y ----------
# 'hall' is always there. Each room of the bundles mends one part of it, so every part comes twice: worn (0) and mended (1)
PLASTER,BEAM,SLATE='efe0bd','6b4630','7b5a78'
def slab(w,d,h,m,c,seed,r=None,by=.05): # a plain plank, stone or shingle: 12 triangles
    return (P(f'box({w:.3f},{d:.3f},{h:.3f})',m,r),lambda x,y,z:tone(c,.84+.3*level(noise(round(m[0]*7)+seed,round(m[1]*7+m[2]*5)))),knock(seed,by))
def gable(half,low,high,y,c,thick=.12): return (P(f'extrude2d([({-half},{low}),({half},{low}),(0,{high})],{-thick/2},{thick/2})',(0,y,0),[(90,0,0)]),c)
COLS,ROWS,TILE=7,6,11.8/7
def shingle(side,row,col,seed,slip=0,lift=0): # one of the big slates on the main roof
    t=(row+.45)/ROWS;x=-5.9+TILE*(col+.5)+(.12 if row%2 else -.12)
    return slab(TILE*.97,.98,.1,(x,side*4.05*(1-t),3.78+2.72*t+.1+lift),SLATE,seed+row*3+col,[(0,slip,0),(-side*33.9,0,0)],.07)
HOLES={(-1,1,1),(-1,2,1),(-1,2,0),(-1,4,5),(-1,3,5),(-1,1,6),(1,2,3),(1,3,3),(1,1,5)}
WINDOWS=[(-4.35,0),(-2.75,0),(2.75,0),(4.35,0)]
def hall():
    p=[slab(11.5,7.1,.6,(0,0,.1),'8f8a86',1),(P('box(10.7,6.3,3.6)',(0,0,2.1)),PLASTER),(P('box(3.5,1.7,3.6)',(0,-3.75,2.1)),PLASTER)]
    for k in range(15):x=-5.4+k*.77;p+=[slab(.72,.3,.34+.14*noise(k),(x,-3.5,.28),'9a958f',k,by=.09)] if abs(x)>1.9 else []
    for s in(-1,1):
        for k in range(7):p.append(slab(.3,.8,.36+.14*noise(k,s),(s*5.65,-2.7+k*.9,.28),'9a958f',k+s,by=.09))
        for y in(-3.2,3.2):p.append(slab(.34,.34,3.7,(s*5.32,y,2.1),BEAM,3+s,by=.03))
        for x in(3.55,1.95):p.append(slab(.2,.14,3.5,(s*x,-3.2,2.1),BEAM,5+s,by=.03))
        p.append(slab(.3,.3,3.7,(s*1.72,-4.6,2.1),BEAM,7+s,by=.03))
        p.append(slab(3.5,.12,.17,(s*3.55,-3.19,1.3),BEAM,8+s,by=.02));p.append(slab(3.9,.16,.24,(s*3.5,-3.22,3.72),BEAM,9+s,by=.03))
        p.append(slab(.16,6.2,.24,(s*5.38,0,3.72),BEAM,10+s,by=.03));p.append(slab(.12,6.2,.17,(s*5.37,0,1.3),BEAM,11+s,by=.02))
        for y in(-1.1,1.1):p.append(slab(.12,.2,3.5,(s*5.37,y,2.1),BEAM,12+y,by=.03))
        p.append((P('extrude2d([(-3.3,3.8),(3.3,3.8),(0,6.1)],-.06,.06)',(s*5.3,0,0),[(90,0,0),(0,0,90)]),tone(PLASTER,.95)))
        p.append(slab(.14,.2,2.2,(s*5.4,0,4.9),BEAM,13+s,by=.02))
        # the main roof: dark boards underneath, slates on top, and a trim board up each end
        p.append((P('box(11.5,4.95,.1)',(0,s*2.02,5.12),[(-s*33.9,0,0)]),'3b2d38'))
        for e in(-1,1):p.append(slab(.22,4.95,.24,(e*5.92,s*2.05,5.2),'d8b06a',14+e+s,[(-s*33.9,0,0)],.03))
        for row in range(ROWS):
            for col in range(COLS):
                hid=s<0 and col==3 and row<3 # under the roof over the door
                if (s,row,col) not in HOLES and not hid:p.append(shingle(s,row,col,20))
        for k in range(4):p.append(slab(4.3,.86,.1,(s*(2.12-k*.56),-3.1,3.86+k*.5),SLATE,50+k+s,[(0,0,90),(0,s*41.5,0)],.05))
        p.append(slab(.2,.2,2.75,(s*1.12,-5.2,4.78),'d8b06a',60+s,[(0,-s*48.5,0)],.03))
    p+=[slab(11.9,.3,.2,(0,0,6.62),'5a3f58',70,by=.04),slab(.28,4.4,.18,(0,-3.1,5.82),'5a3f58',71,by=.04),gable(1.85,3.8,5.6,-4.58,PLASTER),
        slab(3.5,.18,.24,(0,-4.63,3.78),BEAM,72,by=.03),slab(.18,.14,1.6,(0,-4.66,4.6),BEAM,73,by=.02),
        slab(2.3,.12,2.75,(0,-4.6,1.75),'2a1c18',74,by=0)]
    for s in(-1,1):p.append(slab(.24,.24,2.8,(s*1.12,-4.66,1.75),'8a5a3a',75+s,by=.03))
    p.append(slab(2.6,.26,.26,(0,-4.68,3.2),'8a5a3a',77,by=.03))
    for k in range(5):p.append(slab(.2,.14,3.5,(-4+k*2,3.2,2.1),BEAM,16+k,by=.03)) # the back
    for z in(1.3,3.72):p.append(slab(10.6,.14,.2,(0,3.2,z),BEAM,78,by=.03))
    # the bell tower
    p+=[slab(1.9,1.9,1.1,(0,.2,6.75),PLASTER,80,by=.03),slab(2.1,2.1,.16,(0,.2,7.3),BEAM,81,by=.03),slab(2.1,2.1,.16,(0,.2,8.75),BEAM,82,by=.03),
        (P(turned([(0,0),(1.62,0),(1.5,.12),(0,1.5)],4),(0,.2,8.8),[(0,0,45)]),lambda x,y,z:tone(SLATE,.8+.3*level(noise(round(x*2),round(y*2)))),knock(83,.05)),
        (P(turned([(0,0),(.07,0),(.05,.7),(0,.75)],5),(0,.2,10.2)),'d8b06a')]
    for a in(-1,1):
        for b in(-1,1):p.append(slab(.2,.2,1.4,(a*.82,.2+b*.82,8.02),BEAM,84+a+b,by=.02))
    return p
def halldoor(ok): # Crafts Room: the door and the steps up to it
    if ok:
        p=[slab(3-.5*k,.5,.24,(0,-5.75+k*.46,.02+k*.2),'b9803f',90+k,by=.03) for k in range(3)]
        for s in(-1,1):p+=[slab(.98,.1,2.6,(s*.51,-4.7,1.78),'3f8a7a',93+s,by=.02),slab(.7,.08,.12,(s*.51,-4.77,2.5),'2f6b60',94,by=.01),slab(.7,.08,.12,(s*.51,-4.77,1.1),'2f6b60',95,by=.01),(P('icosphere(.08,subdiv=0)',(s*.14,-4.82,1.75)),'f2c14e')]
        return p
    return [slab(2.7,.5,.2,(.1,-5.55,.0),'7a6450',90,[(0,4,6)],.06),slab(1.2,.5,.2,(-.7,-5.1,.22),'7a6450',91,[(0,-7,-5)],.06),
        slab(2.7,.1,.34,(0,-4.76,2.45),'9a7a55',92,[(0,14,0)],.04),slab(2.7,.1,.34,(0,-4.8,1.7),'86694a',93,[(0,-10,0)],.04),slab(2.6,.1,.3,(.05,-4.78,1.0),'9a7a55',94,[(0,7,0)],.04)]
def hallgarden(ok): # Pantry: flower boxes, or weeds along the wall
    p=[]
    for k,(x,_) in enumerate(WINDOWS):
        if ok:
            p.append(slab(1.25,.34,.28,(x,-3.45,1.5),'a9713a',100+k,by=.03))
            for j in range(5):a=x-.48+j*.24;p.append((P(f'icosphere({.15+.05*noise(j,k):.3f},subdiv=0)',(a,-3.5+.06*(j%2),1.74+.07*noise(j,k,2))),('f0467f','5fa348','ffd23f','5fa348','ff8a5c')[(j+k)%5]))
    for k in range(9 if not ok else 4):
        x=(-5.2,-4.5,-3.7,-2.6,2.2,3.0,3.9,4.7,5.3)[k] if not ok else (-5.2,-2.0,2.0,5.2)[k];h=(.7+.9*noise(k,4)) if not ok else .55
        p.append((P(f'icosphere({.42 if ok else .34+.16*noise(k):.3f},subdiv=0) | scale(1.1,.8,{h*1.6:.2f})',(x,-3.85,.35)),lambda a,b,c,k=k:tone('5fa348' if ok else '7f8a45',.8+.35*level(noise(round(a*4),round(c*4),k)))))
    if not ok: # ivy creeping up the corner
        for k in range(13):
            z=.6+k*.25;p.append((P(f'icosphere({.2+.12*noise(k,8):.3f},subdiv=0) | scale(1,.4,1)',(-4.95+.8*noise(k,9)*(1-k/16),-3.36,z)),lambda a,b,c,k=k:tone('6f8a3f',.75+.4*noise(k,5))))
    return p
def panes(ok): # Fish Tank: the windows
    p=[]
    for k,(x,_) in enumerate(WINDOWS):
        p.append(slab(1.12,.1,1.42,(x,-3.2,2.42),'2a2430',110,by=0))
        if ok:
            for a in(-1,1):p+=[slab(.12,.14,1.6,(x+a*.54,-3.26,2.42),'d8b06a',111+a,by=.02),slab(1.2,.14,.12,(x,-3.26,2.42+a*.74),'d8b06a',113+a,by=.02)]
            p+=[slab(.07,.1,1.4,(x,-3.28,2.42),'d8b06a',115,by=.01),slab(1.05,.1,.07,(x,-3.28,2.5),'d8b06a',116,by=.01)]
        else:p+=[slab(1.5,.1,.26,(x,-3.3,2.75-.1*(k%2)),'8a7050',111+k,[(0,16-26*(k%2),0)],.04),slab(1.45,.1,.24,(x,-3.33,2.12),'9a7a55',115+k,[(0,-11+20*(k%2),0)],.04)]
    return p
def light():return [slab(.98,.05,1.32,(x,-3.26,2.42),'ffdf9a',120,by=0) for x,_ in WINDOWS]
def chimney(ok): # Boiler Room
    p=[];n=9 if ok else 3
    for k in range(n):
        for a in(-1,1):p.append(slab(.5,.98,.32,(3.9+a*.25,1.5,4.6+k*.32),'a0785f' if (k+a)%3 else '8f8a86',130+k*2+a,by=.06))
    if ok:p+=[slab(1.25,1.2,.2,(3.9,1.5,7.5),'6f6a68',150,by=.04),(P(turned([(.22,0),(.26,0),(.22,.45),(.15,.45)],6),(3.9,1.5,7.55)),'8a4a36')]
    else:
        for k,(x,y,z,t) in enumerate(((3.2,-2.6,4.95,20),(6.5,-2.2,.1,35),(6.9,-1.2,.1,70),(6.3,-3.3,.05,10),(4.5,2.1,5.6,40))):p.append(slab(.5,.42,.3,(x,y,z),'a0785f',140+k,[(0,0,t)],.08))
    return p
def plaster(ok): # Bulletin Board: sound walls and a string of flags, or bare brick showing through
    p=[]
    if ok:
        for k in range(9):
            t=(k+.5)/9*2-1;x=t*1.65;z=3.62-.32*(1-t*t);p.append((P('extrude2d([(-.15,.12),(.15,.12),(0,-.26)],-.02,.02)',(x,-4.92,z),[(90,0,0)]),('d8402f','ffd23f','3f8a7a','f4ead2')[k%4]))
        return p
    for k,(x,z,w,h) in enumerate(((-3.55,.95,1.5,.5),(3.2,3.35,1.2,.4),(5.0,.95,.5,.55),(-5.05,3.0,.3,.9),(1.4,2.9,.4,.9),(-1.42,1.2,.4,.7))):
        y=-4.63 if abs(x)<1.7 else -3.17
        for r in range(max(2,round(h/.2))):p.append(slab(w*(.7+.3*noise(k,r)),.06,.17,(x+.1*(noise(r,k)-.5),y,z+(r-1)*.2),'b0664e',160+k*5+r,by=.03))
    return p
def rooftop(ok): # Vault: the holes in the roof, and the bell
    p=[]
    if ok:
        for s,row,col in sorted(HOLES):p.append(shingle(s,row,col,20))
        p+=[(P(turned([(0,.0),(.44,0),(.4,.12),(.27,.42),(.2,.62),(0,.7)],8),(0,.2,7.72)),lambda x,y,z:tone('f2c14e',.85+.3*level(noise(round(x*5),round(y*5))))),(P('icosphere(.1,subdiv=0)',(0,.2,7.7)),'a9713a'),slab(1.7,.12,.12,(0,.2,8.46),BEAM,171,by=.02)]
        return p
    for s,row,col in sorted(HOLES)[::2]:p.append(shingle(s,row,col,20,slip=17 if col%2 else -15,lift=.03))
    for k,(x,z) in enumerate(((-4.3,4.6),(-3.6,4.6),(4,5.3))):p.append(slab(.13,1.7,.12,(x,-4.05*(1-(z-3.78)/2.72),z+.14),'8a6a4a',172+k,[(33.9,0,0)],.03))
    return p

# ---------- the tavern: a small timber inn with a stone foot, a big chimney and a porch. The front faces -y ----------
LOG,OAK,THATCH,ROCK='b07a45','5f3d28','b5533c','9a938b'
TROWS,TCOLS,TLOW,THIGH,TDEEP=5,7,3.5,6.9,4.1
TLEAN=math.degrees(math.atan2(THIGH-TLOW,TDEEP));TSLOPE=math.hypot(THIGH-TLOW,TDEEP)
LIT=[(-3.15,-3.02),(3.15,-3.02)]
def frame(x,y,z,w,h,seed): # a window's dark hollow, its frame and its bars
    p=[slab(w+.1,.1,h+.1,(x,y,z),'2a1c18',seed,by=0)]
    for a in(-1,1):p+=[slab(.15,.18,h+.26,(x+a*(w/2+.05),y-.08,z),'e6b878',seed+a,by=.02),slab(w+.36,.18,.15,(x,y-.08,z+a*(h/2+.05)),'e6b878',seed+2+a,by=.02)]
    return p+[slab(.08,.1,h,(x,y-.1,z),'e6b878',seed+5,by=.01),slab(w,.1,.08,(x,y-.1,z+.05),'e6b878',seed+6,by=.01)]
def porchlamp(x,y,z): # its glass is in 'tavernlight'
    return [slab(.3,.3,.07,(x,y,z-.24),'3a3438',1,by=0),(P(turned([(0,0),(.24,0),(.06,.18),(0,.18)],4),(x,y,z+.2),[(0,0,45)]),'3a3438')]+[slab(.04,.04,.44,(x+a*.11,y+b*.11,z),'3a3438',2,by=0) for a in(-1,1) for b in(-1,1)]
def keg(x,y,z,k,seed): # a standing barrel with two hoops
    hoop=lambda q,r:(P(turned([(r,q-.05),(r+.03,q-.05),(r+.03,q+.05),(r,q+.05),(r,q-.05)],9),(x,y,z)),'4a4448')
    return [(P(turned([(0,0),(.33*k,0),(.42*k,.5*k),(.33*k,1.0*k),(.28*k,1.0*k),(.28*k,.95*k),(0,.95*k)],9),(x,y,z)),lambda a,b,c:tone('9a6236',.82+.32*level(noise(round(math.atan2(b-y,a-x)*3),seed)))),hoop(.24*k,.375*k),hoop(.76*k,.375*k)]
def tavern():
    p=[slab(9.0,6.3,.7,(0,0,.1),'8f8780',1,by=.03),(P('box(8.6,5.9,3.4)',(0,0,1.95)),'6d4629')]
    for k in range(13): # the stone foot, along the front and the sides
        x=-4.2+k*.7
        if abs(x)>1.0:p.append(slab(.66,.34,.62+.22*noise(k,5),(x,-3.02,.42),ROCK,k,by=.09))
    for s in(-1,1):
        for k in range(8):p.append(slab(.34,.74,.62+.22*noise(k,s,6),(s*4.36,-2.6+k*.75,.42),ROCK,k+s,by=.09))
        for r in range(6): # planks laid along the walls
            z=1.0+r*.46
            p.append(slab(3.3,.14,.43,(s*2.62,-2.98,z),LOG,20+r+s*3,by=.035));p.append(slab(.14,5.9,.43,(s*4.32,0,z),LOG,30+r+s*3,by=.035))
        for y in(-2.98,2.95):p.append(slab(.42,.42,3.5,(s*4.3,y,1.95),OAK,40+s,by=.04))
        p.append(slab(.26,.24,3.3,(s*1.0,-3.04,1.95),OAK,42+s,by=.03))
        # the ends: plaster and beams up to the ridge
        p.append((P(f'extrude2d([(-2.95,{TLOW}),(2.95,{TLOW}),(0,{THIGH-.35})],-.07,.07)',(s*4.26,0,0),[(90,0,0),(0,0,90)]),'ead7ae'))
        p+=[slab(.16,5.9,.3,(s*4.34,0,3.62),OAK,44+s,by=.03),slab(.16,.24,2.8,(s*4.36,0,4.9),OAK,45+s,by=.02),slab(.16,2.9,.2,(s*4.36,0,4.75),OAK,46+s,by=.02)]
        # the roof: dark boards with thick wooden shingles on top
        p.append((P(f'box(9.6,{TSLOPE:.2f},.1)',(0,s*TDEEP/2,(TLOW+THIGH)/2),[(-s*TLEAN,0,0)]),'4a2a22'))
        for e in(-1,1):p.append(slab(.26,TSLOPE+.1,.32,(e*4.86,s*TDEEP/2,(TLOW+THIGH)/2+.06),'d8a55e',47+e+s,[(-s*TLEAN,0,0)],.03))
        w=9.5/TCOLS
        for row in range(TROWS):
            for col in range(TCOLS):
                t=(row+.45)/TROWS;x=-4.75+w*(col+.5)+(.09 if row%2 else -.09)
                if s<0 and row<2 and col==3:continue # under the gable over the door
                p.append(slab(w*.97,TSLOPE/TROWS*1.22,.13,(x,s*TDEEP*(1-t),TLOW+(THIGH-TLOW)*t+.12),THATCH,50+s+row*7+col,[(-s*TLEAN+s*4,0,0)],.07))
        # the gable over the porch, on two posts
        for k in range(4):p.append(slab(3.2,.82,.13,(s*(1.86-k*.52),-3.35,3.42+k*.5),THATCH,90+k+s,[(0,0,90),(0,s*43.9,0)],.05))
        p+=[slab(.24,.24,2.75,(s*1.09,-4.98,4.32),'d8a55e',94+s,[(0,-s*46,0)],.03),slab(.3,.3,3.2,(s*1.6,-4.7,1.65),OAK,96+s,by=.04),slab(.2,.2,.95,(s*1.28,-4.7,2.85),OAK,97+s,[(0,-s*42,0)],.02)]
        p.append(slab(.2,2.0,.2,(s*1.6,-3.8,3.25),OAK,98+s,by=.02))
    p+=[slab(9.9,.36,.26,(0,0,7.06),'8a3d2c',100,by=.04),slab(.32,3.3,.22,(0,-3.4,5.32),'8a3d2c',101,by=.04),
        gable(1.75,3.4,5.05,-4.66,'ead7ae'),slab(3.7,.24,.28,(0,-4.72,3.32),OAK,102,by=.03),slab(.18,.14,1.4,(0,-4.76,4.1),OAK,103,by=.02)]
    for k in range(5):p.append(slab(.78,2.0,.16,(-1.56+k*.78,-4.1,.36),'c08a50',104+k,by=.03)) # the porch floor
    p+=[slab(3.0,.5,.2,(0,-5.3,.16),'b9803f',110,by=.04)]
    # the door: planks with iron straps and a small lit window
    p+=[slab(1.7,.12,2.6,(0,-2.98,1.7),'2a1c18',111,by=0)]+[slab(.42,.12,2.4,(-.63+k*.42,-3.06,1.62),'4f7d5b',112+k,by=.02) for k in range(4)]
    p+=[slab(1.6,.06,.1,(0,-3.14,z),'3a3438',116,by=.01) for z in(.85,2.65)]+[(P('icosphere(.08,subdiv=0)',(.56,-3.18,1.6)),'f2c14e'),slab(2.1,.2,.24,(0,-3.08,3.06),OAK,117,by=.02)]
    for a in(-1,1):p.append(slab(.09,.08,.6,(a*.27,-3.15,2.15),'e6b878',118,by=0));p.append(slab(.6,.08,.09,(0,-3.15,2.15+a*.27),'e6b878',119,by=0))
    for k,(x,y) in enumerate(LIT): # windows, each with a box of flowers
        p+=frame(x,y-.04,2.25,1.7,1.25,120+k*9)+[slab(2.0,.4,.32,(x,y-.28,1.33),'8a5a36',140+k,by=.03)]
        for j in range(6):p.append((P(f'icosphere({.17+.06*noise(j,k):.3f},subdiv=0)',(x-.8+j*.32,y-.32+.07*(j%2),1.6+.07*noise(j,k,2))),('ffd23f','5fa348','f0467f','5fa348','fff0d8','5fa348')[(j+k)%6]))
    # the big stone chimney at the left end
    for k in range(15):
        wide=1.0 if k<8 else .72;n=2 if k%2 else 1
        for a in range(-1,2,2):p.append(slab(1.0,wide*(1.1 if (a>0)==(k%2>0) else .9),.56,(-4.85,.7+a*wide*.5,.3+k*.54),ROCK if (k+a)%3 else '857d78',150+k*2+a,by=.08))
    p+=[slab(1.25,1.75,.2,(-4.85,.7,8.2),'6f6a68',190,by=.04)]+[(P(turned([(.24,0),(.29,0),(.24,.5),(.17,.5)],7),(-4.85,.7+a*.38,8.26)),'a8543c') for a in(-1,1)]
    # the hanging sign: a mug of something with foam on top
    p+=[slab(1.75,.16,.16,(5.1,-3.0,3.3),OAK,200,by=.02),slab(.95,.13,.13,(4.75,-3.0,2.98),OAK,202,[(0,-38,0)],.02)]+[slab(.04,.04,.34,(5.3+a*.4,-3.0,3.1),'3a3438',201,by=0) for a in(-1,1)]
    p+=[slab(1.2,.14,1.15,(5.3,-3.0,2.38),'d8a55e',203,by=.03)]
    for a in(-1,1):p+=[slab(.5,.05,.56,(5.24,-3.0+a*.09,2.28),'e8a02c',204,by=0),slab(.6,.07,.2,(5.24,-3.0+a*.1,2.64),'fff6e6',205,by=.02),slab(.1,.05,.4,(5.63,-3.0+a*.09,2.28),'fff6e6',206,by=0),slab(.16,.05,.09,(5.55,-3.0+a*.09,2.44),'fff6e6',207,by=0),slab(.16,.05,.09,(5.55,-3.0+a*.09,2.12),'fff6e6',208,by=0)]
    # barrels, and a bench under the window
    p+=keg(2.35,-4.0,-.05,1.05,1)+keg(4.75,-3.7,-.05,1.15,2)+keg(-2.3,-4.1,-.05,.95,3)
    p+=[slab(1.7,.5,.12,(-3.75,-4.05,.62),'c08a50',210,by=.03)]+[slab(.14,.42,.62,(-3.75+a*.65,-4.05,.28),OAK,211+a,by=.02) for a in(-1,1)]
    return p+porchlamp(-1.6,-5.0,2.45)+porchlamp(1.6,-5.0,2.45)+[slab(.05,.36,.05,(a*1.6,-4.95,2.88),'3a3438',215,by=0) for a in(-1,1)]
def tavernlight(): # the panes and lantern glass, which the page draws without shade
    return [slab(1.66,.05,1.2,(x,y-.1,2.25),'ffd88a',220,by=0) for x,y in LIT]+[slab(.46,.05,.46,(0,-3.13,2.15),'ffd88a',221,by=0)]+[slab(.19,.19,.38,(a*1.6,-5.0,2.45),'ffc65a',222,by=0) for a in(-1,1)]

# ---------- the paths: worn clay bricks ----------
def brick(seed,c,moss=0): # .56 long, with soft shoulders; only the part above the ground is kept
    def paint(x,y,z):
        if noise(round(x*5)+seed,round(y*8))<moss:return tone('8a9a58',.95)
        return tone(c,(1.0 if z>.1 else .82)+.1*level(noise(round(x*4)+seed,round(y*9))))
    return [(P('box(.56,.255,.24) | bevel(top_rim,.035)'),paint,{**knock(seed,.018),'sunk':1})]
def ivy(seed): # a trail of leaves winding up a post; the page tints it with the season
    p=[]
    for k in range(12):
        a=k*1.2+seed;z=.06+k*.094;r=.19;s=.12+.05*noise(k,seed)
        p.append((P(f'extrude2d([(0,-1),(.75,-.35),(.95,.35),(.3,.5),(0,1),(-.3,.5),(-.95,.35),(-.75,-.35)],-.12,.12) | scale({s:.3f},{s:.3f},{s:.3f})',(r*math.cos(a),r*math.sin(a),z),[(90,0,90),(0,-18,0),(0,0,math.degrees(a))]),tone('ffffff',.62+.38*level(noise(k,seed,5))),{'flat':1}))
    return p

# ---------- flowers: about .7 tall, 60 triangles or fewer. The bloom is apart from the stem and leaves, so it can open and close ----------
def placed(at,tilt): # put a bloom on top of its stem, tipped towards the viewer, and find the way back for painting it
    t=math.radians(tilt);c,s=math.cos(t),math.sin(t)
    return (lambda x,y,z:(x+at[0],y*c-z*s+at[1],y*s+z*c+at[2])),(lambda x,y,z:(x-at[0],(y-at[1])*c+(z-at[2])*s,(z-at[2])*c-(y-at[1])*s))
def bloom(pts,segs,at,tilt,paint,bend=lambda x,y,z,k:(x,y,z),top=False): # top: leave out the underside, where another ring hides it
    # bend is told which way round each corner is, so every other one can be a petal's tip
    to,back=placed(at,tilt);turn=lambda x,y:round(math.atan2(y,x)/(2*math.pi/segs))%segs
    def petal(x,y,z):a,b,c=back(x,y,z);return paint(math.hypot(a,b),c,int(math.atan2(b,a)/(2*math.pi/segs)%segs))
    return (turned(pts,segs),petal,{'warp':lambda x,y,z:to(*bend(x,y,z,turn(x,y))),**({'sunk':1} if top else {})})
def stalk(h,at,c='4f8f3a'): # thin, with a bend in it, ending in the back of the bloom
    def bend(x,y,z):k=max(0,min(1,z/h));return(x+at[0]*k*k+.03*math.sin(k*3),y+at[1]*k*k,z)
    return (turned([(0,-.03),(.026,-.03),(.02,h*.6),(0,h)],3),lambda x,y,z:tone(c,.86+.2*level(z/h)),{'warp':bend,'sunk':1})
def frond(l,w,turn,lean,c='5fa348',jag=0): # one leaf: narrow at the foot, widest in the middle, arching over to its tip
    t=math.radians(turn)
    def bend(x,y,z):k=z/l;out=lean*k*k+.03+y*.25;across=x*(1-jag*(x>0));return(math.cos(t)*out-math.sin(t)*across,math.sin(t)*out+math.cos(t)*across,z*(1-.18*k*lean/l))
    return (turned([(0,0),(w,l*.45),(0,l)],3),lambda x,y,z:tone(c,.8+.3*level(noise(turn,round(x*20),round(y*20)))),{'warp':bend})
def daffodil(): # six pale petals behind a deeper trumpet
    at=(.02,-.05,.62);tip=lambda x,y,z,k:(x,y,z) if abs(z)<.001 and math.hypot(x,y)<.01 else (x*(1 if k%2 else .64),y*(1 if k%2 else .64),z+(.05 if k%2 else -.01)) if math.hypot(x,y)>.01 else (x,y,z)
    return [bloom([(0,-.02),(.255,.0),(0,.03)],12,at,62,lambda r,z,k:tone('ffe25a' if k//2%2 else 'fff08c',.97+.06*noise(k)),tip),
            bloom([(0,.02),(.115,.2),(0,.08)],6,at,62,lambda r,z,k:'ff9a1f' if r<.05 else tone('ffb824',.95+.12*(k%2)),lambda x,y,z,k:(x,y,z+(.02 if k%2 and math.hypot(x,y)>.05 else 0)))]
def daffodilstem():return [stalk(.62,(.02,-.03)),frond(.6,.045,150,.14),frond(.5,.045,20,.16,'6fb255')]
def dandelion(): # two rings of thin rays, the upper one smaller and brighter
    at=(-.02,-.03,.46);ray=lambda f:lambda x,y,z,k:(x*(1 if k%2 else f),y*(1 if k%2 else f),z) if math.hypot(x,y)>.01 else (x,y,z)
    return [bloom([(0,-.03),(.22,.03),(0,.07)],12,at,34,lambda r,z,k:tone('fbbf1a',.94+.12*(k%2)),ray(.8)),
            bloom([(0,.03),(.15,.09),(0,.125)],14,at,34,lambda r,z,k:tone('ffdf45',.95+.1*(k%2)),ray(.74),top=True)]
def dandelionstem():return [stalk(.46,(-.02,-.02),'7fa04e'),frond(.3,.09,200,.3,'4f9440',.45),frond(.27,.085,-25,.28,'5da34a',.45)]
def tulip(): # a cup of three petals, each with its tip up
    at=(.01,-.02,.5);cup=lambda x,y,z,k:(x*(1.0 if k%2 else .84),y*(1.0 if k%2 else .84),z+(.07 if k%2 else -.045)) if z>.2 and math.hypot(x,y)>.01 else (x,y,z)
    return [bloom([(0,-.01),(.15,.1),(.145,.27),(0,.12)],6,at,10,lambda r,z,k:tone('b81f58',.95) if r<.09 and z>.1 else tone('f0467f' if k//2%2 else 'e63570',(1.06 if z<.07 else 1.0)+.08*(k%2)),cup)]
def tulipstem():return [stalk(.52,(.01,-.02)),frond(.52,.085,165,.17,'5a9c4c'),frond(.44,.08,-10,.2,'69ad58')]

G={**{f'post{k}':post(11+k*7,1.36+.1*noise(k,3)) for k in range(4)},'gatepost':post(5,1.62,.21,True),
   **{f'rail{k}':split(20+k*3) for k in range(5)},
   'gateleft':leaf(0,0,1,40),'gateright':leaf(0,0,-1,60),
   'lamp1':lamp(3,[1]),'glow1':glow(.78,2.62),'lamp2':lamp(8,[-1,1]),'glow2':glow(-.78,2.62)+glow(.78,2.62),
   'sign1':sign(4,[(12,1.72,.95),(160,1.4,.85),(75,1.08,.8)]),'sign2':sign(9,[(-20,1.7,.9),(120,1.36,.85)]),
   'brick0':brick(3,'c0745a'),'brick1':brick(8,'b3644e'),'brick2':brick(14,'cd8a6c'),'brick3':brick(21,'b06a54',.5),'notice':notice(),'hall':hall(),'halllight':light(),'tavern':tavern(),'tavernlight':tavernlight(),
   **{f'{n}{k}':f(k) for n,f in (('halldoor',halldoor),('hallgarden',hallgarden),('hallpanes',panes),('hallchimney',chimney),('hallwalls',plaster),('hallroof',rooftop)) for k in (0,1)},
   'ivy0':ivy(1),'ivy1':ivy(6),
   'daffodil':daffodil(),'daffodilstem':daffodilstem(),'dandelion':dandelion(),'dandelionstem':dandelionstem(),'tulip':tulip(),'tulipstem':tulipstem()}
if __name__=='__main__':pack(G,'scenery-data.js','SCENERY','pieces of scenery')
