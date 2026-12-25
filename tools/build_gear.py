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
G={'helmet':helmet(),'lantern':lantern(),'glow':glow(),'cap':cap(),'saw':saw(),'trestle':trestle(),'fork':fork(),'forkful':forkful(),'stack':stack(),'straw':straw(),'goggles':goggles(),'hammer':hammer(),'rod':rod(),'bobber':bobber(),'sunhat':sunhat(),'pail':pail(),'shell':[conch((0,0,.06),(82,0,0))],'shell2':[conch((0,0,.06),(82,0,60),'f3e2c4','d9b98c')]}
if __name__=='__main__':pack(G,'gear-data.js','GEAR','hats and tools')
