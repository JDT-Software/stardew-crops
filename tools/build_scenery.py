"""Sculpts the fences, gates, lampposts, signposts, path bricks, flowers and the notice board with Sculta, then packs them into scenery-data.js.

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
   'brick0':brick(3,'c0745a'),'brick1':brick(8,'b3644e'),'brick2':brick(14,'cd8a6c'),'brick3':brick(21,'b06a54',.5),'notice':notice(),'ivy0':ivy(1),'ivy1':ivy(6),
   'daffodil':daffodil(),'daffodilstem':daffodilstem(),'dandelion':dandelion(),'dandelionstem':dandelionstem(),'tulip':tulip(),'tulipstem':tulipstem()}
if __name__=='__main__':pack(G,'scenery-data.js','SCENERY','pieces of scenery')
