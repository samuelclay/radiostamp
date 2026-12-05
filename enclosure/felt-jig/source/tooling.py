"""Radio Stamp felt tooling. Coordinates in mm in the rear skin's outer-face plane."""
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / 'parts'
SKIN_START, CROWN, HALF_WIDTH, TIP_R = -5.45, 101.4, 9.45, 2.0
APRON = 6.0

def polar(center, radius, degrees):
    angle = math.radians(degrees)
    return center[0] + radius*math.cos(angle), center[1] + radius*math.sin(angle)

class Outline:
    """Continuous, counterclockwise loop of straight segments and circular arcs."""
    def __init__(self, start):
        self.start, self.edges = start, []

    def line(self, end):
        self.edges.append(('line', end))

    def arc(self, center, radius, start, end):
        self.edges.append(('arc', center, radius, start, end))

    def points(self, max_angle=3):
        points = [self.start]
        for kind, *args in self.edges:
            if kind == 'line':
                points.append(args[0])
            else:
                center, radius, a, b = args
                count = math.ceil(abs(b-a)/max_angle)
                points.extend(polar(center, radius, a+(b-a)*i/count) for i in range(1,count+1))
        return points

def skin_outline(offset, relief=False):
    r, small = HALF_WIDTH + offset, TIP_R + offset
    left = SKIN_START + TIP_R
    corner_y = HALF_WIDTH - TIP_R
    path = Outline((left, -r))
    def curved(center, radius, base_radius, a, b, darts):
        if not relief:
            path.arc(center, radius, a, b)
            return
        sector = (b-a)/darts
        # Remove approximately the excess circumference in each angular sector.
        half_gap = sector * offset / (2*radius)
        previous = a
        for i in range(darts):
            angle = a + (i+.5)*sector
            path.arc(center, radius, previous, angle-half_gap)
            path.line(polar(center, base_radius+0.8, angle))
            path.line(polar(center, radius, angle+half_gap))
            previous = angle+half_gap
        path.arc(center, radius, previous, b)
    path.line((CROWN, -r))
    curved((CROWN,0), r, HALF_WIDTH, -90,90,8)
    path.line((left,r))
    curved((left,corner_y), small, TIP_R, 90,180,2)
    path.line((SKIN_START-offset,-corner_y))
    curved((left,-corner_y),small,TIP_R,180,270,2)
    return path

def rect(x0,y0,x1,y1):
    p=Outline((x0,y0))
    for v in [(x1,y0),(x1,y1),(x0,y1),(x0,y0)]: p.line(v)
    return p

def circle(x,y,r):
    p=Outline((x+r,y))
    p.arc((x,y),r,0,180)
    p.arc((x,y),r,180,360)
    return p

def rounded_rect(x0,y0,x1,y1,r):
    p = Outline((x0+r,y0))
    for center,a in [((x1-r,y0+r),-90),((x1-r,y1-r),0),
                     ((x0+r,y1-r),90),((x0+r,y0+r),180)]:
        p.line(polar(center,r,a))
        p.arc(center,r,a,a+90)
    return p

BLANK = skin_outline(APRON, True)
WINDOW = rect(.65,-5.4,6.35,5.4)
plate = rounded_rect(-17.45,-21.45,122.85,21.45,3)
# Each layer is (name, start elevation, thickness, profiles). Each profile is outer, then holes.
STENCIL = [('Trace outline and rear window',0,2.4,[[BLANK,WINDOW]])]
NEST = [('Floor with finger lift',0,2.4,[[plate,circle(52.7,0,5)]]),
        ('Forming pocket',2.4,3.25,[[plate,skin_outline(1.25)]]),
        ('Blank locating stops',5.65,1.6,[
            [rect(x,y,x+8,y+2)] for x in (14,81) for y in (-17.7,15.7)
        ] + [[rect(-13.7,-3,-11.7,3)],[rect(117.1,-3,119.1,3)]])]
PLUG = [('Press flange',0,4,[[skin_outline(1.5)]]),
        ('Tucking nose',4,1.8,[[skin_outline(-1.85)]])]
TOOLS = {'tracing-stencil':STENCIL,'forming-nest':NEST,'tucking-plug':PLUG}

def wire(path,z):
    import cadquery as cq
    def vec(p): return cq.Vector(*p,z)
    last = path.start
    edges=[]
    for k,*args in path.edges:
        if k=='line':
            end=args[0]
            edges.append(cq.Edge.makeLine(vec(last),vec(end)))
        else:
            center,r,a,b=args
            mid,end=polar(center,r,(a+b)/2),polar(center,r,b)
            edges.append(cq.Edge.makeThreePointArc(vec(last),vec(mid),vec(end)))
        last=end
    return cq.Wire.assembleEdges(edges)

def solid(layers):
    import cadquery as cq
    additions=[]
    for name,z,depth,profiles in layers:
        for outer,*holes in profiles:
            additions.append(cq.Solid.extrudeLinear(wire(outer,z),[wire(h,z) for h in holes],cq.Vector(0,0,depth)))
    return additions[0].fuse(*additions[1:]).clean() if len(additions)>1 else additions[0]

def build():
    import cadquery as cq
    import trimesh
    for name,layers in TOOLS.items():
        shape=solid(layers)
        assert shape.isValid() and len(shape.Solids())==1
        target=str(PARTS/name)
        cq.exporters.export(shape,target+'.step')
        reread=cq.importers.importStep(target+'.step').val()
        assert len(reread.Solids())==1 and abs(reread.Volume()-shape.Volume()) < 1e-4
        cq.exporters.export(shape,target+'.stl',tolerance=.015,angularTolerance=.09)
        mesh=trimesh.load(target+'.stl')
        assert mesh.is_volume and mesh.is_watertight and abs(mesh.volume/shape.Volume()-1)<0.001
        print(name,mesh.extents.round(3),shape.Volume())

if __name__=='__main__': build()
