"""Measure the jig in its working position against the released mechanical STEP."""
import cadquery as cq
from tooling import ROOT, TOOLS, solid, skin_outline, WINDOW, wire

def run():
    exported=ROOT.parent/'solidcraft'/'radiostamp-mechanical.step'
    solids=cq.importers.importStep(str(exported)).solids().vals()
    skins=[p for p in solids if abs(p.BoundingBox().zlen-2.375)<1e-4]
    assert len(skins)==2
    rear=min(skins,key=lambda p:p.Volume())
    front=max(skins,key=lambda p:p.Volume()).rotate((0,0,0),(1,0,0),180).translate((0,0,6.35))
    nest=solid(TOOLS['forming-nest'])
    plug=solid(TOOLS['tucking-plug']).rotate((0,0,0),(1,0,0),180).translate((0,0,10.575))
    # Skin exterior at 3.4 mm: 2.4 mm floor plus 1 mm felt.
    for name, skin in [('front',front),('rear',rear)]:
        skin=skin.translate((0,0,3.4))
        for tool in [nest,plug]:
            assert skin.intersect(tool).Volume() < 1e-5
        # Overall minimum is the clearance beneath the nose.
        assert abs(skin.distance(plug)-0.375)<1e-4
        assert abs(nest.distance(skin)-1)<1e-4
        print(name,'skin, pocket and plug clear')
    aperture=cq.Solid.extrudeLinear(wire(WINDOW,.1),[],cq.Vector(0,0,.8))
    assert rear.intersect(aperture).Volume()<1e-5
    assert abs(front.intersect(aperture).Volume()-5.7*10.8*.8)<1e-5
    # Cross-check that paper/STEP stencil hole matches the rear cut and face projection.
    stencil=solid(TOOLS['tracing-stencil'])
    assert stencil.intersect(aperture).Volume()<1e-5
    assert abs(stencil.BoundingBox().xlen-128.3)<1e-5
    assert abs(stencil.BoundingBox().ylen-30.9)<1e-5
    assert plug.intersect(nest).Volume()<1e-5
    print('rear charging window and flat blank dimensions verified')
if __name__=='__main__': run()
