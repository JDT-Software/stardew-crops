"""Sculpts what the people wear and hold with Sculta. KayKit's own hats and weapons stay out of the page.

    python3 tools/build_gear.py

Needs Python 3 and Node (Sculta runs through npx). z is up and the viewer stands towards -y.
Headwear is measured from the head bone, and a tool from the slot in the hand, with its handle pointing up.
"""
import math
from pack import pack

def P(e,m=(0,0,0),r=None): return e+''.join(' | rot(%.1f,%.1f,%.1f)'%q for q in (r or []))+' | move(%.3f,%.3f,%.3f)'%m
def turned(pts,segs): return 'revolve([%s],segs=%d)'%(','.join('(%.3f,%.3f)'%p for p in pts),segs)

def goggles():
    p=[(P(turned([(.515,-.05),(.565,-.045),(.565,.045),(.515,.05),(.515,-.05)],18),(0,0,.68),[(-5,0,0)]),'5a3a22')]
    for s in(-1,1):
        p.append((P(turned([(0,0),(.15,0),(.165,.05),(.14,.11),(0,.11)],10),(s*.175,-.5,.75),[(78,0,0),(0,0,s*14)]),'c08a3a'))
        p.append((P(turned([(0,.1),(.108,.1),(.07,.135),(0,.145)],10),(s*.175,-.5,.75),[(78,0,0),(0,0,s*14)]),'9fdbe2'))
    return p
# the head lies along x, so it meets the bar with its end
def hammer(): return [(P(turned([(0,-.2),(.045,-.2),(.05,-.05),(.038,.3),(.045,.72),(0,.72)],7)),'8a5a2b'),(P('box(.24,.21,.21)',(-.02,0,.72)),'6d7683'),(P('box(.09,.25,.25)',(.135,0,.72)),'8b95a3'),(P('box(.07,.17,.17)',(-.165,0,.72)),'5b6370')]
# a rod: the origin is where the right hand holds it
def rod(): return [(P(turned([(0,-.45),(.05,-.45),(.055,.45),(0,.45)],7)),'d9b27c'),(P(turned([(0,.45),(.036,.45),(.014,3.7),(0,3.72)],6)),'8a5a2b'),
    (P(turned([(0,-.06),(.11,-.06),(.11,.06),(0,.06)],9),(0,-.13,.62),[(0,90,0)]),'6d7683'),(P('box(.03,.03,.14)',(.1,-.13,.62)),'3b3f46')]+[(P('torus(.035,.012,segs=6,rings=3)',(0,-.045,z)),'8b95a3') for z in(1.5,2.5,3.6)]
def bobber(): return [(P(turned([(0,-.14),(.1,-.08),(.14,0),(0,0)],8)),'f4f1e6'),(P(turned([(0,0),(.14,0),(.1,.08),(0,.14)],8)),'d9342f'),(P(turned([(0,.12),(.02,.12),(.02,.26),(0,.26)],5)),'f4f1e6')]
def sunhat(): # a soft hat with the brim turned down
    return [(P(turned([(0,1.08),(.3,1.05),(.5,.92),(.575,.7),(.575,.62),(0,.66)],14)),'f3ead6'),(P(turned([(.578,.62),(.6,.63),(.59,.72),(.572,.72),(.578,.62)],14)),'3f8f8b'),(P(turned([(.55,.66),(.84,.5),(.86,.53),(.57,.7),(.55,.66)],14)),'f3ead6')]
def pail(): # hangs from its handle, which is the origin
    return [(P(turned([(0,-.72),(.2,-.72),(.27,-.28),(.235,-.28),(.18,-.66),(0,-.66)],10)),'4f8fb0'),(P(turned([(.268,-.3),(.29,-.3),(.29,-.25),(.24,-.25),(.268,-.3)],10)),'dfe9ee'),(P(turned([(0,-.42),(.22,-.42),(0,-.38)],10)),'e6cf9a')]+\
        [(P('box(.03,.03,.36)',(s*.13,0,-.13),[(0,-s*46,0)]),'dfe9ee') for s in(-1,1)]+[conch((.06,-.05,-.34),(70,0,30),'f7b7a0','ffe3d2'),conch((-.08,.05,-.35),(80,0,200),'f3e2c4','fff6e6')]
def conch(m=(0,0,0),r=(0,0,0),a='f7b7a0',b='ffe3d2'): return (P(turned([(0,-.02),(.05,0),(.095,.06),(.06,.09),(.07,.11),(.04,.14),(.045,.155),(0,.23)],7),m,[r]),lambda x,y,z:a if round((x+y+z)*22)%2 else b)
def noise(*v): q=math.sin(sum(x*k for x,k in zip(v,(12.9898,78.233,37.719))))*43758.5453;return q-math.floor(q)
def hay(x,y,z): return ('e8c25a','d9ad42','c99a35','efd078')[int(noise(round(x*6),round(y*6),round(z*7))*4)]
def shaggy(seed,by): # hay never stacks up smooth
    def f(x,y,z):
        if z<.02:return x,y,z
        k=1+(noise(round(x*50),round(y*50),round(z*50),)-.5)*by;return x*k,y*k,z*(1+(noise(round(z*50),round(x*50),seed)-.5)*by)
    return f
def helmet(): # a hard hat with a lamp on the front
    return [(P(turned([(0,1.1),(.2,1.08),(.4,.98),(.54,.8),(.575,.62),(.54,.62),(0,.66)],12)),'e0a23a'),(P(turned([(.56,.62),(.7,.57),(.71,.61),(.57,.67),(.56,.62)],12)),'c98a2c'),(P('box(.09,.86,.05)',(0,0,1.06)),'c98a2c'),
        (P(turned([(0,0),(.12,0),(.135,.1),(0,.1)],8),(0,-.52,.84),[(90,0,0)]),'6d7683'),(P(turned([(0,.09),(.1,.09),(.06,.13),(0,.135)],8),(0,-.52,.84),[(90,0,0)]),'fff0b0')]
def lantern(): # hangs from its ring, which is the origin
    return [(P('torus(.07,.016,segs=8,rings=4) | rot(90,0,0)',(0,0,-.05)),'4a515c'),(P(turned([(0,-.1),(.06,-.12),(.17,-.22),(.17,-.26),(0,-.26)],8)),'5b6370'),(P(turned([(0,-.62),(.17,-.62),(.17,-.56),(0,-.56)],8)),'5b6370')]+\
        [(P('box(.025,.025,.32)',(.135*math.cos(a),.135*math.sin(a),-.41)),'4a515c') for a in(.785,2.356,3.927,5.498)]
def glow(): return [(P(turned([(0,-.56),(.1,-.54),(.12,-.42),(.07,-.3),(0,-.27)],7)),lambda x,y,z:'fff3c4' if z<-.42 else 'ffd76a')]
def cap(): # a flat cap, with a pencil tucked in at the side
    return [(P(turned([(0,1.02),(.3,1.0),(.53,.86),(.59,.7),(.55,.62),(0,.66)],13)),'6b4a33'),(P('box(.62,.34,.05)',(0,-.6,.65),[(14,0,0)]),'573a27'),(P('box(.05,.05,.06)',(0,0,1.03)),'573a27'),
        (P(turned([(0,-.17),(.024,-.17),(.024,.15),(0,.22)],5),(-.6,-.12,.62),[(78,0,0)]),'e8b42e')]
# the handle is at the origin and the blade runs forward from it, along the handle's own up
def saw(): return [(P('box(.075,.2,.2)',(0,.02,.02)),'8a5230'),(P('box(.085,.08,.09)',(0,.02,.02)),'5d3520'),(P('box(.022,.2,1.0)',(0,.05,.62)),'b9c1cb')]+[(P(turned([(0,0),(.034,0),(0,.05)],3),(0,.145,.2+.1*i),[(-90,0,0)]),'9aa3ae') for i in range(9)]
def trestle(): # two pairs of legs, with a plank across that sticks out where it is being cut
    p=[(P('box(2.1,.34,.075)',(.35,-1.12,.6)),'d9a86a'),(P('box(.03,.35,.08)',(-.44,-1.12,.602)),'8a5e33')]
    for x in(-.12,1.02):
        p.append((P('box(.13,.62,.11)',(x,-1.12,.51)),'9a6a3c'))
        for s in(-1,1):p.append((P('box(.1,.09,.56)',(x,-1.12+s*.29,.25),[(s*14,0,0)]),'8a5a2f'))
    return p+[(P(turned([(0,0),(.26,0),(.12,.07),(0,.11)],7),(-.46,-1.12,0)),'e6c08a'),(P('box(1.5,.2,.07)',(.5,-1.75,.035),[(0,0,6)]),'c9965a'),(P('box(1.3,.2,.07)',(.55,-1.72,.105),[(0,0,-5)]),'d9a86a')]
def fork(): # the right hand is at the origin
    return [(P(turned([(0,-.5),(.035,-.5),(.035,1.0),(0,1.0)],6)),'9a6a3c'),(P('box(.4,.05,.05)',(0,0,1.02)),'6d7683')]+[(P('box(.035,.035,.42)',(x,0,1.24)),'8b95a3') for x in(-.18,-.06,.06,.18)]
def forkful(): return [(P(turned([(0,-.2),(.2,-.14),(.29,.02),(.18,.2),(0,.26)],8),(0,-.05,1.25)),hay,{'warp':shaggy(3,.22)})]
def stack(): return [(P(turned([(0,0),(.8,0),(.86,.2),(.72,.62),(.42,1.0),(0,1.16)],11)),hay,{'warp':shaggy(1,.16)}),(P(turned([(0,0),(.36,0),(.2,.13),(0,.17)],7),(.85,-.5,0)),hay,{'warp':shaggy(2,.2)})]
def straw(): # a wide straw hat with a red band
    weave=lambda x,y,z:'e6c878' if round(math.hypot(x,y)*14+z*14)%2 else 'd9b862'
    return [(P(turned([(0,1.07),(.33,1.04),(.52,.93),(.57,.66),(0,.68)],14)),weave),(P(turned([(.572,.66),(.6,.67),(.585,.78),(.565,.78),(.572,.66)],14)),'b5342f'),(P(turned([(.55,.69),(.82,.58),(.86,.63),(.84,.65),(.56,.73),(.55,.69)],14)),weave)]
def postcap(): # a round cap with a shiny peak and a badge
    return [(P(turned([(0,1.02),(.4,1.02),(.62,.92),(.6,.84),(.545,.78),(.55,.62),(0,.66)],14)),'34507f'),(P(turned([(.552,.62),(.57,.62),(.57,.74),(.55,.74),(.552,.62)],14)),'e0a23a'),
        (P('box(.66,.36,.045)',(0,-.6,.63),[(18,0,0)]),'22324f'),(P(turned([(0,0),(.08,0),(.08,.04),(0,.05)],6),(0,-.565,.82),[(80,0,0)]),'f0c75a')]
def satchel(): # hangs at the hip on a strap across the chest. Measured from the chest bone
    return [(P('box(.2,.5,.42)',(.52,-.02,-.42),[(0,-6,0)]),'8a5230'),(P('box(.225,.54,.2)',(.525,-.02,-.29),[(0,-6,0)]),'a4673c'),(P('box(.03,.08,.08)',(.65,-.02,-.36),[(0,-6,0)]),'e0b24a')]+\
        [(P('box(.03,.3,.22)',(.46+.04*i,-.04+.07*i,-.12+.02*i),[(8-12*i,0,0)]),c) for i,c in enumerate(('f6efdc','e9d9b8'))]
def letter(): return [(P('box(.44,.02,.3)',(0,0,.1)),'f8f1de'),(P('box(.4,.012,.012)',(0,-.014,.13),[(0,24,0)]),'cbb98f'),(P('box(.4,.012,.012)',(0,-.014,.13),[(0,-24,0)]),'cbb98f'),(P(turned([(0,0),(.045,0),(.04,.02),(0,.022)],7),(0,-.01,.11),[(90,0,0)]),'c2392f')]
def beanie(): # a knitted hat with a bobble
    rib=lambda x,y,z:('d9a02e' if round(math.degrees(math.atan2(y,x))/22.5)%2 else 'e6b445')
    return [(P(turned([(0,1.22),(.32,1.18),(.54,1.02),(.62,.68),(0,.7)],16)),rib),(P(turned([(.58,.56),(.655,.58),(.655,.74),(.6,.76),(.58,.56)],16)),'f4efe2'),(P('icosphere(.14,subdiv=1)',(0,0,1.31)),'f4efe2')]
def mug(): return [(P(turned([(0,-.02),(.11,-.02),(.125,.2),(.1,.2),(.09,.15),(0,.15)],9)),'c2553f'),(P(turned([(0,.15),(.095,.15),(0,.156)],9)),'4a2a18'),(P('torus(.07,.02,segs=8,rings=4) | rot(90,0,0)',(.15,0,.09)),'c2553f')]
def bench(): # the seat is at .4
    p=[(P('box(2.5,.2,.07)',(0,y,.365),[(0,0,r)]),c) for y,r,c in((-.3,.4,'b67f45'),(-.06,-.3,'a8713a'),(.18,.3,'b67f45'))]+[(P('box(2.5,.06,.18)',(0,.36+.05*i,.66+.24*i),[(-10,0,0)]),c) for i,c in enumerate(('a8713a','b67f45'))]
    for s in(-1,1):p+=[(P('box(.12,.1,.36)',(s*1.02,-.32,.17)),'6b4024'),(P('box(.12,.1,1.02)',(s*1.02,.36,.5),[(-6,0,0)]),'6b4024'),(P('box(.13,.78,.08)',(s*1.02,-.02,.3)),'6b4024'),(P('box(.14,.72,.06)',(s*1.16,-.04,.62)),'7a4a2b'),(P('box(.09,.09,.3)',(s*1.16,-.32,.47)),'6b4024')]
    return p
def kerchief(): # a scarf tied at the back, with spots
    return [(P(turned([(0,1.05),(.3,1.02),(.49,.88),(.585,.64),(.575,.56),(0,.62)],16)),lambda x,y,z:'fff3d0' if noise(round(x*5),round(y*5),round(z*6))>.84 else 'e8b73a'),(P(turned([(0,0),(.12,.05),(.1,.2),(0,.24)],7),(.03,.6,.5),[(-60,0,24)]),'e8b73a'),(P(turned([(0,0),(.12,.05),(.1,.2),(0,.24)],7),(-.03,.6,.5),[(-60,0,-24)]),'d9a52c')]
def can(): # held by the handle on top, which is the origin, with the spout to the front
    return [(P(turned([(0,-.52),(.2,-.52),(.21,-.16),(.17,-.13),(0,-.13)],10)),'6fa3b8'),(P(turned([(.205,-.4),(.222,-.4),(.222,-.34),(.205,-.34),(.205,-.4)],10)),'dfe9ee'),
        (P(turned([(0,0),(.055,0),(.035,.52),(0,.52)],6),(0,-.17,-.42),[(52,0,0)]),'5d8fa3'),(P(turned([(0,0),(.04,0),(.1,.09),(0,.1)],8),(0,-.56,-.115),[(52,0,0)]),'dfe9ee'),(P('torus(.14,.024,segs=10,rings=4) | rot(0,90,0)',(0,.02,-.1)),'dfe9ee')]
def patch(): # a few flowers in dug earth
    p=[(P(turned([(0,0),(.85,0),(.7,.08),(0,.11)],11)),'6b4024')]
    for i,(x,y,h) in enumerate(((-.4,-.2,.5),(0,-.34,.42),(.38,-.12,.55),(-.16,.2,.6),(.26,.3,.5),(-.52,.22,.4))):
        c=('e8637a','f2c230','f6f0e0')[i%3];p+=[(P(turned([(0,0),(.022,0),(.018,h),(0,h)],5),(x,y,.06)),'4f8a3a'),(P(turned([(0,0),(.13,.03),(.15,.09),(.05,.07),(0,.07)],7),(x,y,h+.04)),c),(P(turned([(0,0),(.05,.01),(0,.06)],6),(x,y,h+.1)),'e0a02a' if i%3!=1 else '8a5230'),
            (P(turned([(0,0),(.07,.09),(0,.24)],4),(x+.04,y,.1),[(0,48,i*60)]),'5f9e44')]
    return p
def sprig(): # a green felt hat with a seedling growing out of the band
    return [(P(turned([(0,1.16),(.22,1.12),(.44,.96),(.57,.64),(0,.66)],13)),'4f8a5a'),(P(turned([(.56,.62),(.76,.6),(.8,.67),(.57,.7),(.56,.62)],13)),'437a4e'),(P(turned([(.575,.67),(.595,.68),(.55,.79),(.535,.78),(.575,.67)],13)),'7a4a2b'),
        (P(turned([(0,0),(.018,0),(.014,.3),(0,.3)],5),(.5,-.2,.76),[(0,16,0)]),'8cc86a'),(P(turned([(0,0),(.07,.08),(0,.22)],4),(.58,-.2,1.02),[(0,60,0)]),'8cc86a'),(P(turned([(0,0),(.07,.08),(0,.22)],4),(.58,-.2,1.02),[(0,-50,0)]),'a4d880')]
def cart(): # a market cart, open to the front, with an awning, sacks of seed and packets
    p=[(P('box(2.5,1.1,.1)',(0,0,.72)),'a8713a'),(P('box(2.5,.07,.26)',(0,-.55,.84)),'b67f45'),(P('box(2.5,.07,.36)',(0,.55,.89)),'8a5a2f')]+[(P('box(.07,1.1,.26)',(s*1.24,0,.84)),'8a5a2f') for s in(-1,1)]
    for s in(-1,1):
        p+=[(P('torus(.42,.06,segs=14,rings=5) | rot(90,0,0)',(s*.62,-.68,.46)),'5d3a1e'),(P(turned([(0,-.08),(.1,-.08),(.1,.08),(0,.08)],8),(s*.62,-.68,.46),[(90,0,0)]),'c9a24a')]+[(P('box(.05,.05,.78)',(s*.62,-.68,.46),[(0,a,0)]),'8a5230') for a in(0,60,120)]
        p+=[(P('box(.08,.08,1.7)',(s*1.18,y,1.5)),'6b4024') for y in(-.48,.48)]+[(P('box(.09,.09,.5)',(s*1.1,.45,.34)),'6b4024')]
    for i in range(6):p.append((P('box(.46,1.5,.05)',(-1.15+.46*i,0,2.42),[(13,0,0)]),'d9553f' if i%2 else 'f6ecd2'));p.append((P('box(.46,.04,.17)',(-1.15+.46*i,-.73,2.17)),'d9553f' if i%2 else 'f6ecd2'))
    for i,(x,c,t) in enumerate(((-.9,'d9c79a','8cb04a'),(-.32,'cdb584','e0a23a'),(.27,'d9c79a','7a3a2a'))):p+=[(P(turned([(0,0),(.24,0),(.27,.16),(.21,.36),(.25,.42),(0,.38)],9),(x,.18,.78)),c),(P(turned([(0,0),(.2,0),(0,.09)],8),(x,.18,1.15)),t)]
    for i in range(6):c=('e8637a','f2c230','7ab85a','6d8fd0','e0893a','b05ab0')[i];p+=[(P('box(.2,.035,.29)',(-.95+.27*i,-.36,.92),[(-14,0,0)]),'f8f1de'),(P('box(.13,.02,.13)',(-.95+.27*i,-.388,.93),[(-14,0,0)]),c)]
    return p+[(P('box(.62,.5,.3)',(.88,.12,.92)),'8a5a2f')]+[(P('icosphere(.12,subdiv=1)',(.72+.17*(i%3),.02+.2*(i//3),1.12)),('d9553f','e08a2e','d9553f')[i%3]) for i in range(6)]
def beret(): return [(P(turned([(0,1.13),(.36,1.12),(.62,1.0),(.66,.88),(.56,.76),(.55,.64),(0,.68)],14),(.04,.03,0),[(0,6,0)]),'a8452f'),(P(turned([(.553,.63),(.58,.63),(.58,.72),(.55,.72),(.553,.63)],14)),'7a2f22'),(P(turned([(0,0),(.03,0),(.02,.12),(0,.12)],5),(.1,.03,1.1)),'7a2f22')]
def shroom(m,s,c,spots=True): # a mushroom, with white spots on the red ones
    x,y,z=m;p=[(P(turned([(0,0),(.05*s,0),(.035*s,.1*s),(.04*s,.17*s),(0,.17*s)],6),m),'f3e8d2'),(P(turned([(0,.13*s),(.13*s,.15*s),(.12*s,.21*s),(.06*s,.27*s),(0,.285*s)],9),m),c)]
    return p+([(P('icosphere(%.3f,subdiv=0)'%(.022*s),(x+.085*s*math.cos(a),y+.085*s*math.sin(a),z+.243*s)),'fff6e6') for a in(-1.9,-.5,1.1,2.7)] if spots else [])
def ring(): # a clump on the forest floor
    p=[]
    for x,y,s,c,d in((-.55,.1,1.5,'c9392f',1),(-.3,-.25,1.1,'c9392f',1),(.5,.2,1.7,'b0703a',0),(.72,-.05,1.1,'b0703a',0),(.05,.4,1.2,'d9a05a',0)):p+=shroom((x,y,0),s,c,d)
    return p
def basket(): # woven, with the origin at the top of its handle
    weave=lambda x,y,z:'c9965a' if (round(math.degrees(math.atan2(y,x))/30)+round(z*14))%2 else 'a8713a'
    return [(P(turned([(0,-.66),(.21,-.66),(.29,-.36),(.25,-.36),(.2,-.58),(0,-.58)],12)),weave),(P(turned([(.27,-.38),(.31,-.38),(.31,-.33),(.26,-.33),(.27,-.38)],12)),'8a5a2f')]+[(P('box(.05,.05,.4)',(s*.15,0,-.17),[(0,-s*42,0)]),'8a5a2f') for s in(-1,1)]+\
        shroom((-.1,-.05,-.5),1.1,'b0703a',0)+shroom((.1,.04,-.5),1.15,'d9a05a',0)+shroom((.02,-.13,-.52),.9,'c9392f')
def brim(): # a traveller's hat, with the brim up at the sides
    side=lambda x,y,z:(x,y,z+max(0,abs(x)-.55)*.42)
    return [(P(turned([(0,1.2),(.24,1.23),(.5,1.14),(.61,.88),(.63,.64),(0,.68)],14)),'8a6238'),(P(turned([(.632,.65),(.652,.66),(.64,.78),(.62,.78),(.632,.65)],14)),'3b2a1c'),(P(turned([(.6,.64),(.95,.6),(.97,.64),(.61,.69),(.6,.64)],16)),'7a5530',{'warp':side})]
def pack_(): # a big pack with a bedroll on top. Measured from the chest bone
    return [(P('box(.7,.36,.86)',(0,.58,.0)),'5f7a4a'),(P('box(.74,.4,.24)',(0,.58,.38)),'4c643b'),(P('box(.46,.14,.34)',(0,.81,-.16)),'718f58'),(P('box(.06,.05,.12)',(0,.89,-.02)),'e0b24a')]+[(P('box(.07,.39,.9)',(s*.22,.585,.02)),'8a5a36') for s in(-1,1)]+\
        [(P(turned([(0,-.48),(.15,-.48),(.17,-.4),(.17,.4),(.15,.48),(0,.48)],9),(0,.56,.64),[(0,90,0)]),'c9553f'),(P(turned([(0,0),(.1,.0),(.1,.02),(0,.02)],8),(.48,.56,.64),[(0,90,0)]),'f1dfb8')]+[(P(turned([(.171,-.04),(.185,-.04),(.185,.04),(.171,.04),(.171,-.04)],9),(s*.24,.56,.64),[(0,90,0)]),'6b4024') for s in(-1,1)]+\
        [(P(turned([(0,0),(.1,0),(.12,.2),(.04,.3),(.04,.36),(0,.36)],8),(.45,.55,-.32)),'c9a24a')]
def staff(): return [(P(turned([(0,-.64),(.03,-.64),(.042,.3),(.036,1.25),(.055,1.36),(0,1.42)],6)),'8a6238'),(P(turned([(.044,-.1),(.056,-.1),(.056,.12),(.044,.12),(.044,-.1)],6)),'c9553f')]
def chart(): # an unrolled map, seen by whoever holds it
    return [(P('box(.62,.018,.44)',(0,0,.12)),'f1e2b8'),(P('box(.13,.012,.1)',(-.17,.013,.2)),'7fae5a'),(P('box(.2,.012,.12)',(.14,.013,.05)),'e0b24a'),(P('box(.34,.012,.022)',(0,.014,.14),[(0,28,0)]),'c2392f')]+[(P(turned([(0,-.23),(.034,-.23),(.034,.23),(0,.23)],7),(s*.32,0,.12)),'d9c48e') for s in(-1,1)]
def cake(): # pink icing over a cream cake, with cherries and one candle
    drip=lambda x,y,z:(x,y,z-(.05 if round(math.degrees(math.atan2(y,x))/30)%2 else 0)*(1 if z<.27 else 0))
    return [(P(turned([(0,0),(.36,0),(.4,.035),(0,.03)],14)),'f4f1e6'),(P(turned([(0,.03),(.3,.03),(.3,.13),(0,.13)],14)),'e8b878'),(P(turned([(0,.13),(.31,.13),(.31,.165),(0,.165)],14)),'fff4e0'),(P(turned([(0,.165),(.3,.165),(.3,.28),(0,.28)],14)),'e8b878'),
        (P(turned([(.29,.235),(.325,.235),(.325,.3),(.28,.335),(0,.34)],24)),'f08fae',{'warp':drip})]+[(P('icosphere(.045,subdiv=1)',(.22*math.cos(a*1.0472),.22*math.sin(a*1.0472),.365)),'c9252f') for a in range(6)]+\
        [(P(turned([(0,.33),(.026,.33),(.026,.52),(0,.52)],7)),'8fd0e8'),(P(turned([(0,.53),(.03,.56),(.022,.6),(0,.66)],6)),'ffc23d')]
def cakestand(): # a little round table for it
    return [(P(turned([(0,.72),(.44,.72),(.46,.76),(.44,.8),(0,.8)],14)),'b9793c'),(P(turned([(0,.05),(.07,.05),(.05,.4),(.08,.72),(0,.72)],8)),'8a5a2f'),(P(turned([(0,0),(.27,0),(.24,.06),(0,.08)],10)),'8a5a2f')]
# ---------- hair and beards. Measured from the head bone and nearly white, because the page paints them in each person's own hair colour ----------
def lock(x,y,z): return ('ffffff','ececec','dcdcdc')[int(noise(round(x*9),round(y*9),round(z*9))*3)]
def tuft(r,k,m,rot=None,sub=1): return (P('icosphere(%.3f,subdiv=%d) | scale(%.2f,%.2f,%.2f)'%((r,sub)+k),m,[rot] if rot else None),lock)
def jaw(low,top,side,cheek,out=1): # a beard round the jaw: how low it hangs at the chin, its top edge under the mouth, and the same two at the ears
    def f(x,y,z):
        a=abs(math.degrees(math.atan2(x,-y)));k=min(1,a/72)**1.6;r=.62 if a>96 else out*(1+.05*math.cos(a*.19));return x*r,y*r,(low+(side-low)*k)+((top+(cheek-top)*k)-(low+(side-low)*k))*z
    return (P(turned([(.24,0),(.36,.02),(.445,.4),(.455,.75),(.42,1),(.24,1)],20)),lock,{'warp':f})
def handlebar(): return [tuft(.1,(1.35,.62,.62),(s*.105,-.445,.195),(0,s*14,s*-14)) for s in(-1,1)]+[tuft(.052,(1.5,.8,.8),(s*.25,-.405,.215),(0,-s*38,s*-24),0) for s in(-1,1)]
def walrus(): return [tuft(.115,(1.25,.7,.95),(s*.095,-.45,.17),(0,s*24,s*-12)) for s in(-1,1)]+[tuft(.07,(1,.8,1.4),(s*.205,-.415,.09),(0,s*12,0),0) for s in(-1,1)]
def goatee(): return [tuft(.115,(1,.72,1.25),(0,-.375,-.035)),tuft(.06,(1,.8,1.2),(0,-.37,-.17),None,0)]+[tuft(.06,(1.3,.6,.5),(s*.07,-.45,.205),(0,s*18,s*-12),0) for s in(-1,1)]
def stubbybeard(): return [jaw(-.09,.105,.02,.36)]+[tuft(.075,(1.4,.55,.5),(s*.085,-.44,.2),(0,s*20,s*-14),0) for s in(-1,1)]
def chinstrap(): return [jaw(-.08,.06,.03,.38,.985)]
def bigbeard(): return [jaw(-.34,.105,-.02,.34,1.04)]+[tuft(.1,(1.3,.6,.65),(s*.1,-.45,.185),(0,s*20,s*-14)) for s in(-1,1)]
def chops(): return [tuft(.15,(.5,.85,1.25),(s*.365,-.17,.16),(0,0,s*-14)) for s in(-1,1)]
def plait(): return [tuft(.1-.014*n,(1,.85,.95),(0,-.47+.01*n,-.13-.13*n)) for n in range(3)]+[(P(turned([(0,-.03),(.07,-.03),(.07,.03),(0,.03)],7),(0,-.44,-.47)),'8a8a8a'),tuft(.06,(1,.9,1.3),(0,-.44,-.55),None,0)]
def curls(): # springy hair that shows all round under a hat
    return [tuft(.135+.02*(n%2),(1,1,1),(.455*math.sin(math.radians(a)),-.455*math.cos(math.radians(a)),z),None,1 if a<120 or a>240 else 0) for z,by in((.5,0),(.3,14),(.1,4)) for n,a in enumerate(range(62+by,300-by,29))]
def shortcurls(): return [tuft(.115,(1,1,1),(.45*math.sin(math.radians(a)),-.45*math.cos(math.radians(a)),z),None,0) for z,by in((.52,0),(.34,12)) for a in range(68+by,294-by,27)]
def braids():
    p=[]
    for s in(-1,1):
        p+=[tuft(.108-.008*n,(1,.95,.9),(s*(.425+.012*n),-.17-.03*n,.17-.13*n)) for n in range(5)]+[(P(turned([(0,-.03),(.062,-.03),(.062,.03),(0,.03)],7),(s*.48,-.3,-.465)),'8a8a8a'),tuft(.07,(1,.9,1.35),(s*.485,-.305,-.55),None,0)]
    return p
G={'handlebar':handlebar(),'walrus':walrus(),'goatee':goatee(),'stubbybeard':stubbybeard(),'chinstrap':chinstrap(),'bigbeard':bigbeard(),'chops':chops(),'plait':plait(),'curls':curls(),'shortcurls':shortcurls(),'braids':braids(),'cake':cake(),'cakestand':cakestand(),'beret':beret(),'ring':ring(),'mushroom':shroom((0,0,0),1.5,'c9392f'),'basket':basket(),'brim':brim(),'pack':pack_(),'staff':staff(),'chart':chart(),'postcap':postcap(),'satchel':satchel(),'letter':letter(),'beanie':beanie(),'mug':mug(),'bench':bench(),'kerchief':kerchief(),'can':can(),'patch':patch(),'sprig':sprig(),'cart':cart(),'helmet':helmet(),'lantern':lantern(),'glow':glow(),'cap':cap(),'saw':saw(),'trestle':trestle(),'fork':fork(),'forkful':forkful(),'stack':stack(),'straw':straw(),'goggles':goggles(),'hammer':hammer(),'rod':rod(),'bobber':bobber(),'sunhat':sunhat(),'pail':pail(),'shell':[conch((0,0,.06),(82,0,0))],'shell2':[conch((0,0,.06),(82,0,60),'f3e2c4','d9b98c')]}
if __name__=='__main__':pack(G,'gear-data.js','GEAR','hats and tools')
