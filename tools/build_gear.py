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
G={'goggles':goggles(),'hammer':hammer()}
if __name__=='__main__':pack(G,'gear-data.js','GEAR','hats and tools')
