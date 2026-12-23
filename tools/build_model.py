"""Sculpts the soil beds, columns and crops with Sculta, then packs them into farm-data.js.

    python3 tools/build_model.py

Needs Python 3 and Node (Sculta runs through npx). Column height is profit, so if
you change a number here, change it in DATA inside index.html too.
"""
import base64,math,pathlib,subprocess,tempfile

# (crop, profit on 40 tiles in a 28-day season): spring, summer, fall
D=[
 [('Strawberry', 26000), ('Potato', 16000), ('Rhubarb', 14000), ('Cauliflower', 11067), ('Kale', 10773), ('Green Bean', 9600), ('Garlic', 8400), ('Parsnip', 5600), ('Blue Jazz', 3880), ('Tulip', 2773), ('Unmilled Rice', -320)],
 [('Starfruit', 42987), ('Red Cabbage', 27000), ('Blueberry', 22773), ('Hops', 18680), ('Melon', 18587), ('Hot Pepper', 14400), ('Tomato', 13000), ('Radish', 11573), ('Poppy', 9000), ('Summer Spangle', 7480), ('Wheat', 5040), ('Corn', 3973), ('Sunflower', -12000)],
 [('Cranberries', 24067), ('Pumpkin', 24000), ('Grape', 21600), ('Artichoke', 20400), ('Beet', 16800), ('Eggplant', 14200), ('Amaranth', 14080), ('Fairy Rose', 12987), ('Bok Choy', 12000), ('Yam', 11200), ('Wheat', 5040), ('Corn', 3973), ('Sunflower', -12000)]
]
def c(h): return '(%.3f,%.3f,%.3f)'%tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
G1,G2,G3='3f8f3a','5fb04a','2c6e34'
# each helper returns (shape, colour); local origin sits on top of the column, z up
def T(e,s=None,r=None,m=(0,0,0)):
    if s:e+=' | scale(%.3f,%.3f,%.3f)'%s
    for q in (r or []):e+=' | rot(%.1f,%.1f,%.1f)'%q
    return e+' | move(%.3f,%.3f,%.3f)'%m
def ico(k,r,m,s=(1,1,1),rot=None,sub=1): return (T(f'icosphere({r},subdiv={sub})',s,rot,m),k)
def lathe(k,pts,m=(0,0,0),segs=8,rot=None,s=None): return (T('revolve([%s],segs=%d)'%(','.join('(%.3f,%.3f)'%p for p in pts),segs),s,rot,m),k)
def stick(k,r0,r1,h,m=(0,0,0),rot=None,segs=5,s=None): return (T(f'cone({r0},{r1},{h},segs={segs},z0=0)',s,rot,m),k)
def leaves(k,n,L,tilt,z,w=0.13,r=0.0,off=0,flat=0.35):
    o=[]
    for i in range(n):
        a=off+i*360/n
        prof=[(0,0),(w,L*0.45),(0,L)]
        o.append(lathe(k,prof,(r*math.cos(math.radians(a)),r*math.sin(math.radians(a)),z),4,[(0,tilt,0),(0,0,a)],(flat,1,1)))
    return o
def petals(k,n,L,w,z,y=0,off=0,lean=0):   # flower facing the viewer
    return [lathe(k,[(0,0),(w,L*0.6),(0,L)],(0,y,z),4,[(lean,0,0),(0,off+i*360/n,0)],(1,0.35,1)) for i in range(n)]
def stalks(k,head,n,h,spread,hl):
    o=[]
    for i in range(n):
        a=i*360/n+20;t=spread*(0.5 if i==0 else 1);x,y=0.16*math.cos(math.radians(a)),0.16*math.sin(math.radians(a))
        rot=[(0,t,0),(0,0,a)]
        o.append(stick(k,0.035,0.03,h,(x,y,0),rot,4))
        d=math.sin(math.radians(t))*h;z=math.cos(math.radians(t))*h
        o.append(lathe(head,[(0,0),(0.12,hl*.3),(0.09,hl*.75),(0,hl)],(x+d*math.cos(math.radians(a)),y+d*math.sin(math.radians(a)),z-0.08),5,rot))
    return o
def bunch(k,pts,r): return [ico(k,r,p) for p in pts]
star=lambda R,r:','.join('(%.3f,%.3f)'%((R if i%2==0 else r)*math.sin(i*math.pi/5),(R if i%2==0 else r)*math.cos(i*math.pi/5)) for i in range(9,-1,-1)) 
def star3(k,k2):
    return [(T(f'extrude2d([{star(.78,.36)}],-0.17,0.17)',None,[(90,0,0)],(0,0,.68)),k),(T(f'extrude2d([{star(.46,.2)}],-0.23,0.23)',None,[(90,0,0)],(0,0,.68)),k2)]
M={
'Strawberry':[lathe('e5322e',[(0,0),(.26,.16),(.52,.62),(.5,.86),(.26,1.02),(0,1.04)],segs=8)]+leaves(G1,6,.52,78,1.0,.15)+[stick(G3,.05,.04,.22,(0,0,1.0))]+[ico('ffe08a',.045,(.47*math.cos(math.radians(a)),.47*math.sin(math.radians(a)),z),sub=0) for a,z in((-90,.66),(-62,.42),(-118,.42),(-40,.74),(-140,.74))],
'Potato':[ico('c4935a',.5,(-.08,.05,.42),(1.25,.9,.82),[(0,12,20)]),ico('b07f49',.34,(.46,-.28,.27),(1.2,.95,.8),[(0,-10,-25)])],
'Rhubarb':[x for a,t in((0,14),(75,18),(150,14),(225,18),(300,15)) for x in (stick('d8356f',.1,.07,.85,(.08*math.cos(math.radians(a)),.08*math.sin(math.radians(a)),0),[(0,t,0),(0,0,a)],5),ico(G2 if a%150 else G1,.34,(.34*math.cos(math.radians(a)),.34*math.sin(math.radians(a)),.98),(1,.85,.55),[(0,18,a)]))],
'Cauliflower':[ico('f3ecd0',r,p) for r,p in((.36,(0,0,.62)),(.25,(.3,-.12,.55)),(.25,(-.3,-.1,.55)),(.25,(0,-.32,.52)),(.24,(.05,.32,.55)),(.22,(.15,-.12,.86)),(.2,(-.16,-.06,.86)))]+leaves(G2,7,.85,38,0,.26,.12),
'Kale':leaves('2f7a3c',8,.85,56,0.02,.24,.06)+leaves('3f9a4b',7,.9,34,.04,.22,.05,20)+leaves('63b862',5,.95,13,.05,.18,.04,10),
'Green Bean':[x for a,t,z in((0,28,0),(120,24,.05),(240,30,0),(60,8,.12)) for x in [lathe('7cc242',[(0,0),(.11,.2),(.09,.5),(.12,.8),(0,1.12)],(.1*math.cos(math.radians(a)),.1*math.sin(math.radians(a)),z),5,[(0,t,0),(0,0,a)])]]+leaves(G1,4,.42,72,.12,.17),
'Garlic':[lathe('f4ecdc',[(0,0),(.34,.04),(.54,.3),(.42,.58),(.14,.78),(.09,1.12),(0,1.18)],segs=7)]+[lathe('dcc8dc',[(0,0),(.2,.18),(.17,.42),(0,.64)],(.32*math.cos(math.radians(a)),.32*math.sin(math.radians(a)),0),5) for a in(-90,-20,-160)],
'Parsnip':[lathe('f0dfa0',[(0,0),(.1,.18),(.3,.62),(.36,.86),(.2,.98),(0,1.0)],segs=7)]+leaves(G2,6,.6,26,.92,.12),
'Blue Jazz':[stick(G1,.05,.045,.7)]+leaves(G2,3,.55,55,.02,.14)+[ico('4a6cf0',.36,(0,0,.95))]+[ico('8ea6ff',.13,(.36*math.cos(math.radians(a))*math.cos(math.radians(e)),.36*math.sin(math.radians(a))*math.cos(math.radians(e)),.95+.36*math.sin(math.radians(e))),sub=0) for e,k in((0,6),(45,4),(-40,4)) for a in range(0,360,360//k)],
'Tulip':[stick(G1,.05,.045,.75)]+leaves(G2,3,.85,20,0,.16,.05,30)+[lathe('ef5a92',[(0,0),(.26,.12),(.34,.36),(.27,.5),(0,.42)],(0,0,.68),6)]+leaves('ff86b3',5,.6,13,.7,.17,.13),
'Unmilled Rice':stalks('8fb04a','e6cf8a',7,.72,20,.5),
'Starfruit':star3('f7a81e','ffd050')+leaves(G1,2,.35,60,1.36,.12),
'Red Cabbage':[ico('8a3a94',.5,(0,0,.5))]+leaves('a64fae',6,.86,42,.0,.36,.16,0,.3)+leaves('6f2c7c',6,.95,20,.02,.3,.3,30,.3),
'Blueberry':bunch('3f57c4',((-.3,-.1,.28),(.3,-.12,.28),(0,.28,.28),(0,-.28,.62),(-.05,.1,.74)),.31)+[ico('8193ee',.09,p,sub=0) for p in((-.34,-.36,.4),(.32,-.4,.4),(0,-.56,.74))]+leaves(G1,4,.45,62,.94,.16),
'Hops':[lathe('8cc653',[(0,0),(.3,.2),(.36,.5),(.22,.95),(0,1.2)],segs=7)]+leaves('b9e57c',6,.55,30,.06,.24,.16,0,.3)+leaves('a2d766',6,.55,24,.34,.24,.24,30,.3)+leaves('c6ee8d',5,.5,12,.66,.2,.2,0,.3)+leaves(G1,3,.45,78,.02,.17,.2,-90),
'Melon':[ico('6cb55a',.52,(-.12,.16,.5)),stick(G3,.06,.04,.2,(-.12,.16,.98)),(T('extrude2d([(-.5,.42),(-.36,.1),(0,-.06),(.36,.1),(.5,.42)],-0.12,0.12)',None,[(90,0,0),(0,0,-14)],(.24,-.42,.1)),'2f8f45'),(T('extrude2d([(-.42,.46),(-.3,.16),(0,.03),(.3,.16),(.42,.46)],-0.15,0.15)',None,[(90,0,0),(0,0,-14)],(.24,-.42,.1)),'f7738a')],
'Hot Pepper':[x for r_,m_ in(([(0,-20,0)],(-.12,0,0)),([(0,22,0),(0,0,-30)],(.12,-.06,0))) for x in (lathe('e02b22',[(0,0),(.12,.25),(.23,.72),(.18,.92),(0,.94)],m_,6,r_),lathe(G1,[(0,.9),(.17,.88),(.05,1.02),(.04,1.18),(0,1.18)],m_,5,r_))],
'Tomato':[lathe('e8402a',[(0,0),(.36,.03),(.58,.34),(.48,.68),(.2,.78),(0,.74)],segs=8)]+leaves(G1,5,.45,80,.76,.12)+[stick(G3,.05,.04,.24,(0,0,.74))],
'Radish':[lathe('e22a68',[(.0,.2),(.22,.24),(.44,.52),(.38,.8),(.14,.94),(0,.94)],segs=7),lathe('fbe9ef',[(0,0),(.08,.1),(.24,.27),(0,.3)],segs=7)]+leaves(G2,6,.62,30,.88,.16),
'Poppy':[stick(G1,.05,.04,.82)]+leaves(G2,3,.5,50,0,.12)+petals('e8392b',5,.6,.34,.92,-.06)+petals('ff5d45',5,.48,.26,.92,-.13,36)+[ico('2b1a22',.17,(0,-.17,.92),sub=0)],
'Summer Spangle':[stick(G1,.05,.04,.82)]+leaves(G2,3,.55,48,0,.13)+petals('26a9d8',7,.56,.17,.95,-.05)+petals('8fe0f5',7,.36,.12,.95,-.13,26)+[ico('ffd34d',.13,(0,-.17,.95),sub=0)],
'Wheat':stalks('c9a03a','f0c754',7,.74,13,.56),
'Corn':[lathe('ffd63a',[(0,.1),(.24,.16),(.29,.55),(.22,1.02),(0,1.3)],segs=8)]+leaves(G2,4,1.02,14,0,.27,.12,45)+leaves(G1,3,.75,40,0,.2,.08,-90),
'Sunflower':[stick(G1,.06,.05,.85)]+leaves(G2,2,.55,62,.12,.17)+petals('ffc61f',10,.62,.16,.95,-.04)+petals('ffa800',10,.5,.13,.95,.02,18)+[ico('6b3f1c',.25,(0,-.08,.95),(1,.5,1))],
'Cranberries':bunch('c41f3e',((-.32,-.05,.24),(.3,-.14,.24),(.02,.28,.24),(-.04,-.36,.24),(.02,-.06,.58)),.27)+leaves(G1,5,.5,58,.74,.14),
'Pumpkin':[ico('ef7d16' if i%2 else 'f8952e',.36,(.27*math.cos(i*math.pi/3.5),.27*math.sin(i*math.pi/3.5),.42),(1,1,1.15)) for i in range(7)]+[stick('5d7a2c',.1,.07,.3,(0,0,.76),[(0,14,0)],5)]+leaves(G1,1,.42,74,.84,.16,0,-50),
'Grape':bunch('7d4cba',((0,0,.2),(-.2,-.06,.48),(.2,-.06,.48),(0,.2,.48),(-.33,0,.78),(0,-.2,.78),(.33,0,.78),(0,.22,.78)),.23)+leaves(G2,3,.5,66,1.0,.24,0,-90)+[stick('6d4a24',.05,.04,.3,(0,0,.98))],
'Artichoke':[stick(G3,.11,.11,.16),lathe('5f9a58',[(0,0),(.34,.12),(.42,.45),(.24,.85),(0,1.05)],(0,0,.1),7)]+leaves('6fae66',7,.55,40,.12,.27,.2,0,.35)+leaves('8cc47e',7,.55,26,.36,.25,.26,25,.35)+leaves('a7d694',5,.5,12,.66,.2,.18,0,.35),
'Beet':[lathe('9a1f52',[(0,0),(.07,.12),(.34,.34),(.46,.58),(.34,.82),(.1,.92),(0,.92)],segs=8)]+[stick('c22e63',.045,.035,.3,(0,0,.88),[(0,18,0),(0,0,a)],4) for a in(0,120,240)]+leaves(G1,6,.6,24,1.04,.16),
'Eggplant':[lathe('5b3390',[(0,0),(.3,.06),(.46,.34),(.36,.72),(.22,1.0),(0,1.08)],rot=[(0,12,0)],segs=8),lathe(G1,[(0,.94),(.29,.9),(.12,1.1),(.05,1.28),(0,1.28)],rot=[(0,12,0)],segs=6)],
'Amaranth':[x for a,t,h in((0,0,1.25),(30,22,.98),(150,22,1.0),(270,20,.95)) for x in [lathe('c2245f' if t else 'e03a78',[(0,.15),(.16,.35),(.2,.6),(.12,.86),(0,h)],(0,0,0),5,[(0,t,0),(0,0,a)])]]+leaves(G2,5,.55,62,0,.17),
'Fairy Rose':[stick(G1,.05,.045,.72)]+leaves(G2,3,.5,55,.02,.14)+leaves('f58ab5',6,.5,48,.66,.24,.06)+leaves('ffb3d0',5,.5,26,.7,.21,.05,20)+[lathe('ffd6e6',[(0,0),(.15,.12),(.12,.42),(0,.36)],(0,0,.76),5)],
'Bok Choy':[lathe('f3f5e6',[(0,0),(.28,.04),(.34,.24),(.2,.55),(0,.6)],segs=7)]+leaves('4fa64a',7,.95,30,.12,.27,.12)+leaves('74c462',4,.95,10,.2,.22,.05,40),
'Yam':[ico('c4622f',.36,(-.12,.06,.36),(1.7,.9,.9),[(0,18,15)]),ico('a94f26',.27,(.3,-.3,.24),(1.7,.9,.85),[(0,-12,-30)])]
}
BED=[c('62ad48'),c('f2b52c'),c('de6f30')]
out=[];n=0
def part(e,col,name=None):
    global n;n+=1;out.append(f'{name or "p%d"%n} = {e} | color{col}')
def crop(name,x,y,z,prefix):
    for k,(e,col) in enumerate(M[name]):
        part(e+f' | scale(1.12,1.12,1.12) | move({x:.3f},{y:.3f},{z:.3f})',c(col),f'{prefix}_{k}')
for r,crops in enumerate(D):
    z=(r-1)*11
    part(f'box(21.6,9.6,0.42,at=(0,{-z:.2f},0.09)) | bevel(vertical,0.9) | bevel(top_rim,0.14)',c('6e4122'))
    for i,(name,v) in enumerate(crops):
        x=-8.85+(i%7)*2.95; y=-(z+(2.6 if i>=7 else -2.6)); h=max(v,0)/42987*4.2
        if v>0:
            part(f'cone(0.86,0.72,{h:.3f},segs=8,z0=0) | rot(0,0,22.5) | move({x:.3f},{y:.3f},0.3)',BED[r],f'bar_{r}_{i}')
        else:
            part(f'cone(1.15,1.02,0.2,segs=8,z0=0) | rot(0,0,22.5) | move({x:.3f},{y:.3f},0.3)',c('d9281f'),f'pit_{r}_{i}')
            part(f'cyl(0.82,0.05,segs=8) | rot(0,0,22.5) | move({x:.3f},{y:.3f},0.52)',c('1d0806'),f'pit_{r}_{i}_in')
        crop(name,x,y,0.3+h+(0.03 if v>0 else 0.2),f'crop_{r}_{i}')
root=pathlib.Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as tmp:
    glb=pathlib.Path(tmp)/'farm.glb'
    subprocess.run(['npx','-y','sculta-3d@0.4.7','eval','--strict','--scene','--out',str(glb)],input='\n'.join(out),text=True,check=True,stdout=subprocess.DEVNULL)
    (root/'farm-data.js').write_text('window.FARM="'+base64.b64encode(glb.read_bytes()).decode()+'";\n')
print('Wrote farm-data.js')
