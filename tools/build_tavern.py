"""Sculpts the inside of the tavern with Sculta, adds furniture from two KayKit packs, and writes tavern-data.js.

The furniture is by Kay Lousberg (www.kaylousberg.com) and is CC0:
https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0 (commit 96d5930)
https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0 (commit b0ca9bd)

Put the .glb files named in DUNGEON (from addons/kaykit_dungeon_remastered/Assets/gltf, called name.gltf.glb there) in a folder called 'dungeon',
and the .gltf and .bin files named in BITS, with furniturebits_texture.png (from addons/kaykit_furniture_bits/Assets/gltf), in one called 'bits'. Then run
  python3 -I tools/build_tavern.py <the folder both are in>

z is up while sculpting, the floor is at 0, and the viewer stands towards -y. Their textures become one flat colour for each triangle, like everything else here.
"""
import base64,hashlib,json,math,pathlib,struct,sys,zlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from pack import pack
from build_hall import P,slab,lathe,noise,tone,level,turned,HONEY,WOOD,DARK

DUNGEON=['bottle_A_brown','bottle_A_green','bottle_A_labeled_brown','bottle_A_labeled_green','bottle_B_brown','bottle_B_green','bottle_C_brown','bottle_C_green','barrel_large','keg_decorated','stool','shelf_large','candle_triple','plate_food_A','plate_stack']
BITS=['armchair_pillows','rug_oval_A','table_small','lamp_table','pictureframe_large_A','pictureframe_medium','pictureframe_small_B']
W,H,BACK,FRONT=14.4,5.0,4.2,-3.4 # as in build_hall.py: the front is cut open

# ---------- the room ----------
def room():
    p=[];deep=BACK-FRONT;mid=(BACK+FRONT)/2
    for k in range(20):p.append(slab(.7,deep,.16,(-6.84+k*.72,mid,-.08),'94704c',k,by=.02)) # floorboards
    for k in range(11):p.append(slab(.26,.34,.28,(-6.8+k*1.36,FRONT+.2,-.3),HONEY,30+k)) # the ends of the joists
    p.append(slab(W+.6,.3,.26,(0,FRONT+.34,-.56),DARK,41));p.append((P(f'box({W+.6},4.0,.5)',(0,-1.0,-.95)),'3f2a22'))
    for k in range(19):p.append(slab(.74,.4,.44+.1*noise(k,5),(-6.85+k*.76,FRONT+.3,-.98),'8f8780',42+k,by=.1))
    p.append((P(f'box({W},.12,{H})',(0,BACK+.16,H/2)),'5a3822'))
    for r in range(8): # planks along the walls
        z=.32+r*.625
        for k,(x,w) in enumerate(((-4.9,4.6),(0,5.1),(4.9,4.6))):p.append(slab(w,.12,.6,(x,BACK+.05,z),'9c7349',70+r*3+k,by=.02))
        for s in(-1,1):p.append(slab(.2,deep-.2,.6,(s*(W/2+.1),mid+.1,z),'8f6842',100+r+s,by=.02))
    for s in(-1,1):
        p.append(slab(.4,.36,H+.1,(s*(W/2+.12),FRONT+.1,H/2),HONEY,120+s)) # the cut end of the wall
        for y in(-.6,1.8):p.append(slab(.22,.3,H,(s*(W/2-.08),y,H/2),DARK,122+s+y,by=.03))
    for x in(-7.0,-2.45,3.95,7.0):p.append(slab(.36,.3,H,(x,BACK-.1,H/2),DARK,126+x,by=.03))
    p.append(slab(W,.34,.36,(0,BACK-.12,H-.3),DARK,130,by=.03));p.append(slab(W,.1,.26,(0,BACK-.04,.13),DARK,131,by=.02))
    for k in range(6):p.append(slab(.32,deep+.1,.36,(-6+k*2.4,mid,H-.1),DARK,132+k,by=.03)) # the beams, with boards on top
    for k in range(13):p.append(slab(W+.5,.6,.1,(0,FRONT+.3+k*.6,H+.14),WOOD,140+k,by=.02))
    p.append(slab(W+.7,.3,.34,(0,FRONT+.08,H+.2),HONEY,155,by=.04))
    # a window over the end of the bar, at dusk
    for a in(-1,1):p.append(slab(.16,.2,1.75,(-1.62+a*.68,BACK-.1,2.7),HONEY,160+a,by=.02));p.append(slab(1.7,.26,.16,(-1.62,BACK-.12,2.7+a*.84),HONEY,162+a,by=.02))
    return p+[slab(.08,.12,1.6,(-1.62,BACK-.1,2.7),HONEY,164,by=.01),slab(1.3,.12,.08,(-1.62,BACK-.1,2.8),HONEY,165,by=.01)]
def bar(): # the counter, from x -2 to 3.6, with a step behind it for whoever is serving
    p=[slab(5.9,1.05,.15,(.8,1.6,1.0),'d08a48',1,by=.03),slab(5.6,.06,.1,(.8,1.05,.86),'8a5630',2,by=.01),(P('box(5.5,.7,.9)',(.8,1.65,.46)),'6b4228')]
    for k in range(9):p.append(slab(.56,.1,.8,(-1.64+k*.61,1.27,.47),'9a5f36',3+k,by=.02))
    for k in range(4):p.append(slab(.16,.16,.92,(-1.95+k*1.833,1.22,.46),'5f3a24',14+k,by=.02))
    for s in(-1,1):p.append(slab(.1,.74,.86,(.8+s*2.78,1.65,.46),'8a5630',18+s,by=.02))
    p.append((P('cylinder(.045,5.5,segs=7)',(.8,1.02,.2),[(0,90,0)]),'e0b24a')) # a brass rail for your feet
    for k in range(4):p.append(slab(.07,.24,.07,(-1.7+k*1.67,1.12,.2),'b98a34',22+k,by=0))
    for k in range(7):p.append(slab(.72,.95,.1,(-1.45+k*.75,2.75,.25),'8a5a36',26+k,by=.02))
    for x in(-1.6,.8,3.2):p.append(slab(.14,.9,.2,(x,2.75,.1),'5f3a24',33+x,by=.01))
    return p
LAMPS=[(-4.4,.6,3.35),(.8,.5,3.45),(4.6,-.5,3.35)]
def lamps(): # tin shades on long cords
    p=[]
    for x,y,z in LAMPS:
        p.append((P(f'cylinder(.025,{H-z-.4:.2f},segs=5)',(x,y,(H+z+.35)/2)),'2a1c18'))
        p.append((P(turned([(0,.42),(.1,.42),(.14,.3),(.62,.02),(.6,-.02),(.1,.24),(0,.24)],12),(x,y,z)),lambda a,b,c,z=z:tone('3f6b52',.8+.35*level((c-z)/.42))))
    return p
def glow():return [(P('icosphere(.17,subdiv=1)',(x,y,z+.06)),'ffe2a0') for x,y,z in LAMPS]+[slab(1.22,.04,1.55,(-1.62,BACK-.03,2.7),'6c83bd',1,by=0),slab(1.22,.05,.62,(-1.62,BACK-.035,2.24),'b98bb0',1,by=0),slab(1.22,.05,.3,(-1.62,BACK-.045,2.07),'f0a578',1,by=0)]
def ember(c,k=7):return lambda x,y,z:tone(c,.84+.3*level(noise(round(x*k),round(y*k),round(z*k)),4))
FIRE=-4.75 # where the middle of the fireplace is
def hearth(): # rough stones round an open fire, with the chimney going up through the roof
    p=[];x0=FIRE
    for r in range(3): # the two sides
        for s in(-1,1):p.append(slab(.62+.1*noise(r,s),1.1,.5,(x0+s*(1.03+.04*noise(r,s,2)),BACK-.5,.25+r*.49),('9a938b','857d78','a59c92')[(r+s)%3],1+r*2+s,by=.07))
    for k in range(3):p.append(slab(.72,1.14,.44,(x0-.72+k*.72,BACK-.5,1.67),('a59c92','9a938b','857d78')[k],10+k,by=.06)) # over the opening
    for s in(-1,1):p.append(slab(.36,1.1,.44,(x0+s*1.24,BACK-.5,1.67),'8f8780',13+s,by=.05))
    p+=[slab(1.5,.1,1.5,(x0,BACK-.08,.75),'2a1c18',15,by=0),slab(1.6,1.0,.1,(x0,BACK-.5,.05),'3a2a24',16,by=0),slab(3.2,.95,.14,(x0,BACK-1.45,.07),'8f8780',17,by=.05),slab(3.0,.42,.16,(x0,BACK-1.12,1.98),'7a4a2b',18,by=.03)]
    for r in range(6): # the chimney
        n=3 if r%2 else 2;w=2.1-.05*r
        for k in range(n):p.append(slab(w/n-.02,.86,.49,(x0-w/2+w/n*(k+.5),BACK-.4,2.31+r*.49),('9a938b','a59c92','857d78','8f8780')[(r*2+k)%4],20+r*3+k,by=.06))
    for k,(a,b,z,t) in enumerate(((-.28,.55,.2,8),(.24,.5,.2,-10),(0,.52,.4,4))):p.append((P('cylinder(.13,1.0,segs=7)',(x0+a*.6,BACK-b,z),[(0,90,0),(0,0,t*2)]),ember('6b4024')))
    for k in range(5):p.append((P('cylinder(.1,.75,segs=6)',(x0+1.95+(k%3)*.21-(.1 if k>2 else 0),BACK-.55,.1+(k//3)*.18),[(90,0,0)]),ember('8a5a36'))) # logs for later
    for x,z,w,h,c in((-1.1,2.2,.2,.3,'c9553f'),(1.05,2.14,.3,.18,'3f8f8b')):p.append(slab(w,.2,h,(x0+x,BACK-1.14,z),c,40,by=.02))
    return p
def flame(c,seed): # one tongue of the fire, 1 high, standing on its own foot so the page can make it flicker. Drawn without shade
    lean=(noise(seed,3)-.5)*.25;return [(P(turned([(0,0),(.25,.12),(.31,.3),(.17,.65),(0,1)],6)),c,{'warp':lambda a,b,d:(a+lean*d*d,b,d)})]
def rag():return [(P('box(.34,.24,.03)',(0,-.04,-.05)),'f4ead2',{'warp':lambda x,y,z:(x,y,z+.025*math.sin(x*14+y*9))}),(P('box(.34,.05,.034)',(0,-.12,-.05)),'c9553f')]
def cat(): # asleep in a ball, nose on its tail
    fur=lambda x,y,z:'f4ecdf' if y<-.27 and z<.17 else tone('4a4650',.85+.3*level(noise(round(x*9),round(y*9),round(z*9)),4))
    p=[(P('icosphere(.36,subdiv=2) | scale(1.15,.9,.62)',(0,0,.2)),fur),(P('icosphere(.19,subdiv=1) | scale(1,.9,.85)',(-.27,-.24,.2)),lambda x,y,z:'f4ecdf' if y<-.33 and z<.21 else '4a4650')]
    for s in(-1,1):p.append((P('extrude2d([(-.07,0),(.07,0),(0,.13)],-.02,.02)',(-.27+s*.1,-.22,.33),[(90,0,0)]),'4a4650'))
    for k in range(7):a=-.5-k*.3;p.append((P('icosphere(%.3f,subdiv=0)'%(.085-.004*k),(.42*math.cos(a),.36*math.sin(a)-.02,.09)),'4a4650' if k<5 else 'f4ecdf'))
    for s in(-1,1):p.append(slab(.07,.02,.015,(-.27+s*.075,-.4,.215),'2a2430',1,by=0))
    return p+[(P('icosphere(.022,subdiv=0)',(-.27,-.425,.17)),'e08a8a')]
BALL,CLOTH=.075,.76
def pool(): # 3.5 by 2, with the balls still racked at the far end
    p=[(P('box(3.1,1.6,.1)',(0,0,CLOTH-.05)),'3f9a57'),slab(3.3,1.8,.24,(0,0,.56),'6b4024',1,by=.02)]
    for s in(-1,1):
        p.append(slab(3.5,.2,.2,(0,s*.9,.76),'9a5a32',2+s,by=.02));p.append(slab(.2,1.7,.2,(s*1.65,0,.76),'9a5a32',4+s,by=.02))
        p.append((P('box(3.1,.06,.08)',(0,s*.78,CLOTH+.03)),'2f7a45'));p.append((P('box(.06,1.6,.08)',(s*1.53,0,CLOTH+.03)),'2f7a45'))
        for x in(-1.4,1.4):p.append((P(turned([(0,0),(.13,0),(.1,.1),(.15,.3),(.13,.5),(0,.5)],8),(x,s*.72,0)),ember('5f3a24')))
        for x in(-1.52,0,1.52):p.append((P('cylinder(.12,.02,segs=9)',(x,s*(.78 if x else .82),CLOTH+.105)),'1c1410'))
        for x in(-1.1,-.75,-.4,.4,.75,1.1):p.append(slab(.05,.03,.02,(x,s*.92,.865),'f1dfb8',6,by=0))
    n=0
    for r in range(4):
        for k in range(r+1):p.append((P(f'icosphere({BALL},subdiv=1)',(.55+r*.135,(k-r/2)*.155,CLOTH+BALL)),('f2c12e','3563b5','d8402f','6a3f8f','e8792a','2f8a4a','8a2f35','26222a','f2c12e','3563b5')[n]));n+=1
    return p+[(P(f'icosphere({BALL},subdiv=1)',(-.35,-.5,CLOTH+BALL)),'e8792a'),(P(f'icosphere({BALL},subdiv=1)',(.1,.45,CLOTH+BALL)),'6a3f8f')]
def cueball():return [(P(f'icosphere({BALL},subdiv=1)'),'fbf6ea')]
def cue():return [(P(turned([(0,-.97),(.034,-.97),(.036,-.3),(0,-.3)],7)),'5f2f24'),(P(turned([(0,-.3),(.034,-.3),(.018,1.0),(0,1.0)],7)),'e8c07a'),(P(turned([(0,1.0),(.019,1.0),(.017,1.06),(0,1.07)],7)),'f4f4f0')]
def art(): # what is in the picture frames: a mountain, a boat and a sunflower
    def flat(pts,x,z,out,c):return (P('extrude2d([%s],-.01,.01)'%','.join('(%.2f,%.2f)'%q for q in pts),(x,BACK-out,z),[(90,0,0)]),c)
    box=lambda w,h:[(-w,-h),(w,-h),(w,h),(-w,h)]
    p=[flat(box(.46,.56),5.4,3.0,0.260,'9cc7d8'),flat([(-.46,-.56),(.46,-.56),(.46,-.2),(-.46,-.3)],5.4,3.0,0.285,'6f9a4f'),flat([(-.42,-.3),(.3,-.22),(-.05,.36)],5.4,3.0,0.275,'7d7f8c'),flat([(-.16,.17),(.03,.16),(-.05,.36)],5.4,3.0,0.290,'f4f4f0')]
    p+=[flat(box(.3,.4),-3.05,2.6,0.260,'f3dca8'),flat([(-.02,-.4),(.03,-.4),(.03,.05),(-.02,.05)],-3.05,2.6,0.275,'5f8a45')]
    p+=[flat([(.21*math.cos(k*math.pi/8)*(1 if k%2 else .7),.08+.21*math.sin(k*math.pi/8)*(1 if k%2 else .7)) for k in range(16)],-3.05,2.6,0.290,'f2b92e'),flat([(.09*math.cos(k*math.pi/4),.08+.09*math.sin(k*math.pi/4)) for k in range(8)],-3.05,2.6,0.305,'6b4024')]
    return p+[flat(box(.3,.17),FIRE,3.2,1.090,'bfe0e6'),flat([(-.3,-.17),(.3,-.17),(.3,-.06),(-.3,-.06)],FIRE,3.2,1.105,'3f7fa8'),flat([(-.12,-.08),(.1,-.08),(.15,-.02),(-.17,-.02)],FIRE,3.2,1.120,'8a4a32'),flat([(-.01,0),(.11,0),(-.01,.14)],FIRE,3.2,1.120,'fff6e6')]
def bobble():return [(P(turned([(0,1.24),(.3,1.2),(.52,1.04),(.62,.84),(.6,.7),(0,.7)],12)),lambda x,y,z:tone('c23a35',.86+.24*level(noise(round(math.atan2(y,x)*4))))),(P(turned([(.6,.6),(.68,.62),(.68,.78),(.6,.8),(.6,.6)],12)),'f3ead6'),(P('icosphere(.17,subdiv=1)',(0,0,1.32)),'f3ead6')]
def glasses():return [(P('torus(.125,.02,segs=12,rings=4) | rot(90,0,0)',(s*.175,-.56,.4)),'2a2430') for s in(-1,1)]+[slab(.12,.03,.03,(0,-.57,.42),'2a2430',1,by=0)]+[slab(.03,.46,.03,(s*.4,-.36,.42),'2a2430',2,[(0,0,-s*25)],0) for s in(-1,1)]
def novel(): # open, with the pages towards whoever holds it
    p=[slab(.6,.03,.42,(.24,0,.1),'8a2f35',1,by=0)]
    for s in(-1,1):p.append(slab(.27,.05,.37,(.24+s*.14,.03,.1),'f7eeda',2+s,[(0,0,s*8)],0))
    return p
def shadehat():return [(P(turned([(0,1.16),(.28,1.13),(.53,1.0),(.61,.8),(.61,.64),(0,.68)],14)),lambda x,y,z:tone('f0c95a',.9+.18*level(noise(round(math.atan2(y,x)*4),round(z*8))))),(P(turned([(.612,.66),(.635,.67),(.625,.79),(.6,.79),(.612,.66)],14)),'3f8a4f'),(P(turned([(.58,.68),(.95,.55),(.98,.59),(.6,.73),(.58,.68)],16)),lambda x,y,z:tone('f0c95a',.86+.2*level(noise(round(math.atan2(y,x)*5)))))]
def visor():return [(P(turned([(.56,.62),(.6,.62),(.6,.74),(.56,.74),(.56,.62)],14)),'2f6b45'),(P('extrude2d([(-.5,-.3),(-.36,-.68),(0,-.84),(.36,-.68),(.5,-.3)],-.025,.025)',(0,-.12,.63),[(12,0,0)]),'3f9a57')]
def tankard(): # foam on top, and the hand goes round the handle
    return [(P(turned([(0,-.2),(.17,-.2),(.16,.16),(.18,.2),(0,.17)],9)),lambda x,y,z:tone('a9713a',.85+.3*level(noise(round(math.atan2(y,x)*3))))),(P(turned([(.165,-.12),(.19,-.12),(.19,-.05),(.165,-.05),(.165,-.12)],9)),'8f8a86'),(P(turned([(.16,.06),(.185,.06),(.185,.13),(.16,.13),(.16,.06)],9)),'8f8a86'),
        (P('icosphere(.17,subdiv=1) | scale(1,1,.5)',(0,0,.2)),'fff6e6')]
# ---------- what they wear. Measured from the head bone, like the hats in build_gear.py ----------
def bandana():return [(P(turned([(0,1.19),(.26,1.17),(.5,1.03),(.62,.84),(.645,.62),(.6,.6),(0,.66)],12)),lambda x,y,z:tone('f2b92e',.86+.22*level(noise(round(math.atan2(y,x)*3),round(z*6))))),(P(turned([(.63,.58),(.68,.59),(.67,.72),(.64,.72),(.63,.58)],12)),'d8962a'),
    (P('icosphere(.1,subdiv=0)',(.1,.68,.66)),'d8962a'),slab(.12,.05,.34,(.02,.74,.48),'f2b92e',1,[(12,-14,0)],.02),slab(.12,.05,.3,(.2,.73,.5),'f2b92e',2,[(12,16,0)],.02)]
def flatcap():return [(P(turned([(0,1.14),(.4,1.12),(.68,.98),(.74,.86),(.64,.72),(.6,.62),(0,.68)],13),(0,-.04,0),[(5,0,0)]),lambda x,y,z:tone('6f7a45',.86+.26*level(noise(round(math.atan2(y,x)*2.5),round(z*5))))),
    (P('box(.78,.42,.06)',(0,-.72,.66),[(12,0,0)]),'59633a'),(P('icosphere(.06,subdiv=0)',(0,-.04,1.16)),'59633a')]
G={'room':room(),'bar':bar(),'lamps':lamps(),'innglow':glow(),'art':art(),'tankard':tankard(),'bandana':bandana(),'flatcap':flatcap(),'hearth':hearth(),'flame0':flame('ff7a24',1),'flame1':flame('ffc23d',2),'flame2':flame('fff0a0',3),'rag':rag(),'cat':cat(),'pool':pool(),'cueball':cueball(),'cue':cue(),'bobble':bobble(),'glasses':glasses(),'novel':novel(),'shadehat':shadehat(),'visor':visor()}

# ---------- the furniture ----------
def png(raw): # rows of (r,g,b), from an 8-bit picture that isn't interlaced
    at,data=8,b''
    while at<len(raw):
        n,kind=struct.unpack('>I4s',raw[at:at+8]);body=raw[at+8:at+8+n];at+=12+n
        if kind==b'IHDR':w,h,bits,sort,_,_,laced=struct.unpack('>IIBBBBB',body);assert bits==8 and not laced and sort in(2,3,6),(bits,sort,laced)
        elif kind==b'PLTE':table=[tuple(body[i:i+3]) for i in range(0,n,3)]
        elif kind==b'IDAT':data+=body
    size={2:3,3:1,6:4}[sort];data=zlib.decompress(data);wide=w*size;rows=[];last=bytearray(wide)
    for y in range(h):
        how=data[y*(wide+1)];row=bytearray(data[y*(wide+1)+1:(y+1)*(wide+1)])
        for i in range(wide):
            a=row[i-size] if i>=size else 0;b=last[i];c=last[i-size] if i>=size else 0
            if how==4:q=a+b-c;d=(abs(q-a),abs(q-b),abs(q-c));add=a if d[0]<=d[1] and d[0]<=d[2] else b if d[1]<=d[2] else c
            else:add=(0,a,b,(a+b)//2)[how]
            row[i]=(row[i]+add)&255
        rows.append([table[v] for v in row] if sort==3 else [tuple(row[i:i+3]) for i in range(0,wide,size)]);last=row
    return rows
pictures={}
def furniture(folder,name):
    if name in BITS:doc=json.loads((folder/'bits'/f'{name}.gltf').read_text());blob=(folder/'bits'/f'{name}.bin').read_bytes();paint=(folder/'bits'/'furniturebits_texture.png').read_bytes()
    else:
        raw=(folder/'dungeon'/f'{name}.glb').read_bytes();n=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+n]);blob=raw[28+n:]
        v=doc['bufferViews'][doc['images'][0]['bufferView']];paint=blob[v.get('byteOffset',0):][:v['byteLength']]
    key=hashlib.sha256(paint).digest();rows=pictures.get(key) or pictures.setdefault(key,png(paint));high,wide=len(rows),len(rows[0])
    def read(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];f,w={5126:('f',4),5125:('I',4),5123:('H',2)}[a['componentType']];step=v.get('byteStride',k*w)
        return [struct.unpack_from('<%d%s'%(k,f),blob,v.get('byteOffset',0)+a.get('byteOffset',0)+n*step) for n in range(a['count'])]
    points,at,tris,colours,shade=[],{},[],[],[]
    for q in doc['meshes'][0]['primitives']:
        pos,uv,idx=read(q['attributes']['POSITION']),read(q['attributes']['TEXCOORD_0']),[i[0] for i in read(q['indices'])];own=[]
        for p in pos:
            r=tuple(round(1000*v) for v in p);own.append(at.setdefault(r,len(points)))
            if own[-1]==len(points):points.append(r)
        for i in range(0,len(idx),3):
            t=[own[j] for j in idx[i:i+3]]
            if len(set(t))<3:continue
            u,v=(sum(uv[j][k] for j in idx[i:i+3])/3 for k in(0,1));c='%02x%02x%02x'%tuple(min(255,round(x/12)*12) for x in rows[min(high-1,int(v%1*high))][min(wide-1,int(u%1*wide))])
            if c not in colours:colours.append(c)
            tris.append(t);shade.append(colours.index(c))
    assert len(colours)<256
    return points,tris,colours,shade
swap=lambda c:c[4:]+c[2:4]+c[:2] # orange becomes blue
if __name__=='__main__':
    folder=pathlib.Path(sys.argv[1]);pack(G,'tavern-data.js','TAVERNS','pieces of the tavern')
    file=pathlib.Path(__file__).resolve().parent.parent/'tavern-data.js';head='window.TAVERNS=';d=json.loads(file.read_text()[len(head):].rstrip().rstrip(';'));data=bytearray(base64.b64decode(d['data']))
    for name in DUNGEON+BITS:
        points,tris,colours,shade=furniture(folder,name);d['index'][name.replace('_','')]=[len(data),len(points),len(tris),colours]
        data+=struct.pack('<%dh'%(3*len(points)),*[v for p in points for v in p])+struct.pack('<%dH'%(3*len(tris)),*[v for t in tris for v in t])+bytes(shade)
        if len(data)%2:data.append(0)
        if name=='armchair_pillows':d['index']['bluearmchair']=[*d['index']['armchairpillows'][:3],[swap(c) for c in colours]]
    d['data']=base64.b64encode(bytes(data)).decode();file.write_text(head+json.dumps(d,separators=(',',':'))+';\n');print('With furniture:',len(d['index']),'pieces,',round(file.stat().st_size/1000),'KB')
