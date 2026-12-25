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
G={'goggles':goggles(),'hammer':hammer(),'rod':rod(),'bobber':bobber(),'sunhat':sunhat(),'pail':pail(),'shell':[conch((0,0,.06),(82,0,0))],'shell2':[conch((0,0,.06),(82,0,60),'f3e2c4','d9b98c')]}
if __name__=='__main__':pack(G,'gear-data.js','GEAR','hats and tools')
