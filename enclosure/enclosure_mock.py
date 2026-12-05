"""Mock-up of the Radio Stamp stick enclosure and its felt jig.

  Blender -b --python enclosure_mock.py -- <stick.glb> <out_prefix> [samples]

Writes <out_prefix>-hero.png, -exploded.png, -jig.png and -foot.png.

This is a picture of the concept at real dimensions, not print-ready CAD:
snap bumps, board ledges and print tolerances are not modelled.

Coordinates of one stick: x = mm from the board's dock tip towards the cell,
y across the stick, z = 0 at the outer plastic face of the back skin.
All dimensions are in mm and collected in P below.
"""
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
GLB, OUT = args[0], args[1]
SAMPLES = int(args[2]) if len(args) > 2 else 96

P = dict(
    board_l=72.2, board_w=13.0, board_t=0.8,
    cav_hw=6.75,        # cavity half-width: board + 0.25 a side
    chassis_wall=1.0,
    gap=0.7,            # between chassis and skin wall: the felt tuck is squeezed here
    skin=1.0,           # skin wall and floor
    felt=1.0,
    interior_h=4.35,    # 0.3 + board 0.8 + tallest part 2.95 + 0.3
    seam_felt=0.8,      # one felt layer, squeezed, between the two skin rims
    foot_tip=-4.5, foot_end=13.0,   # bare plastic foot, in x
    cell=(75.5, 30.0, 10.0, 3.0),   # start x, length, width, thickness (stand-in)
    round_centre=101.4,             # centre of the round end
)
CH_HW = P["cav_hw"] + P["chassis_wall"]          # 7.75
SKIN_IN = CH_HW + P["gap"]                        # 8.45
SKIN_OUT = SKIN_IN + P["skin"]                    # 9.45
FELT_OUT = SKIN_OUT + P["felt"]                   # 10.45
Z_FLOOR = P["skin"]                               # 1.0  inside face of the back skin
Z_TOP = Z_FLOOR + P["interior_h"]                 # 5.35 inside face of the front skin
Z_OUT = Z_TOP + P["skin"]                         # 6.35 outer plastic face, front
Z_SEAM = Z_OUT / 2                                # 3.175
BOARD_Z = Z_FLOOR + 0.3 + P["board_t"] / 2        # board mid-plane
XC = P["round_centre"]
FE = P["foot_end"]
print("OUTER SIZE", round(XC + FELT_OUT - P["foot_tip"], 1), "x", 2 * FELT_OUT, "x", Z_OUT + 2 * P["felt"])

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
coll = scene.collection


# ---------- materials ----------
def principled(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]


def setin(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return


def plastic(name, rgb, rough=0.45):
    m, nt, b = principled(name)
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    bev = nt.nodes.new("ShaderNodeBevel"); bev.inputs["Radius"].default_value = 0.25
    nt.links.new(bev.outputs["Normal"], b.inputs["Normal"])
    return m


def metal(name, rgb, rough=0.3):
    m, nt, b = principled(name)
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 1.0
    return m


def felt_mat(name, rgb):
    """Wool felt: matt, slightly mottled, fibrous bump, soft edges."""
    m, nt, b = principled(name)
    b.inputs["Roughness"].default_value = 1.0
    setin(b, ["Sheen Weight", "Sheen"], 0.25)
    setin(b, ["Sheen Roughness"], 0.6)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mottle = nt.nodes.new("ShaderNodeTexNoise"); mottle.inputs["Scale"].default_value = 1.6; mottle.inputs["Detail"].default_value = 6
    fibre = nt.nodes.new("ShaderNodeTexNoise"); fibre.inputs["Scale"].default_value = 9.0; fibre.inputs["Detail"].default_value = 8
    nt.links.new(coord.outputs["Object"], mottle.inputs["Vector"])
    nt.links.new(coord.outputs["Object"], fibre.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = 0.3; ramp.inputs["From Max"].default_value = 0.7
    ramp.inputs["To Min"].default_value = 0.72; ramp.inputs["To Max"].default_value = 1.12
    nt.links.new(mottle.outputs[0], ramp.inputs["Value"])
    mix = nt.nodes.new("ShaderNodeMixRGB"); mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1.0
    mix.inputs[1].default_value = (*rgb, 1)
    nt.links.new(ramp.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], b.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.55; bump.inputs["Distance"].default_value = 0.25
    nt.links.new(fibre.outputs[0], bump.inputs["Height"])
    bev = nt.nodes.new("ShaderNodeBevel"); bev.inputs["Radius"].default_value = 0.55
    nt.links.new(bev.outputs["Normal"], bump.inputs["Normal"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    return m


M_SHELL = plastic("shell", (0.86, 0.84, 0.80))
M_SKIN = plastic("skin", (0.70, 0.71, 0.72))
M_JIG = plastic("jig", (0.93, 0.47, 0.16), 0.5)
M_JIG2 = plastic("jig2", (0.20, 0.22, 0.25), 0.5)
M_CELL = metal("pouch", (0.62, 0.64, 0.66), 0.35)
M_MAG = metal("magnet", (0.75, 0.75, 0.78), 0.2)
M_TABLE = plastic("table", (0.80, 0.78, 0.74), 0.9)
FELTS = {
    "charcoal": felt_mat("felt_charcoal", (0.10, 0.11, 0.13)),
    "mustard": felt_mat("felt_mustard", (0.72, 0.47, 0.07)),
    "moss": felt_mat("felt_moss", (0.20, 0.30, 0.14)),
    "oat": felt_mat("felt_oat", (0.74, 0.69, 0.60)),
}


# ---------- outlines (lists of (x, y), counter-clockwise) ----------
def arc(cx, cy, r, a0, a1, n=14):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def open_path(x0, hw, xc=XC):
    """From (x0, -hw) along the lower side, round the far end, back to (x0, +hw)."""
    return [(x0, -hw)] + arc(xc, 0, hw, -90, 90, 28) + [(x0, hw)]


def u_poly(x0, hw_out, hw_in):
    """The U-shaped band between two open paths (a wall seen from above)."""
    return ("band", open_path(x0, hw_out), open_path(x0, hw_in))


def rounded_rect(x0, x1, hw, r):
    return (arc(x1 - r, -hw + r, r, -90, 0, 6) + arc(x1 - r, hw - r, r, 0, 90, 6)
            + arc(x0 + r, hw - r, r, 90, 180, 6) + arc(x0 + r, -hw + r, r, 180, 270, 6))


def prism(pts, z0, z1, bm=None, centre=None):
    """Extrude an outline from z0 to z1. The outline is either a list of points
    that can all be seen from `centre` (default: their average), or a band
    from u_poly. Built from triangles and quads only: Blender's n-gon fill
    got the long thin U shapes wrong."""
    bm = bm or bmesh.new()
    if pts and pts[0] == "band":
        _, outer, inner = pts
        v = [[bm.verts.new((x, y, z)) for x, y in path] for path in (outer, inner) for z in (z0, z1)]
        o0, o1, i0, i1 = v
        for k in range(len(outer) - 1):
            bm.faces.new((o0[k], o0[k + 1], o1[k + 1], o1[k]))      # outside
            bm.faces.new((i0[k + 1], i0[k], i1[k], i1[k + 1]))      # inside
            bm.faces.new((o1[k], o1[k + 1], i1[k + 1], i1[k]))      # top
            bm.faces.new((o0[k + 1], o0[k], i0[k], i0[k + 1]))      # bottom
        for k in (0, len(outer) - 1):                               # the two open ends
            bm.faces.new((o0[k], o1[k], i1[k], i0[k]))
        return bm
    cx, cy = centre or (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
    lo = [bm.verts.new((x, y, z0)) for x, y in pts]
    hi = [bm.verts.new((x, y, z1)) for x, y in pts]
    clo, chi = bm.verts.new((cx, cy, z0)), bm.verts.new((cx, cy, z1))
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
        bm.faces.new((hi[i], hi[j], chi))
        bm.faces.new((lo[j], lo[i], clo))
    return bm


def obj(name, bm, material, parent=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); coll.objects.link(o)
    o.data.materials.append(material)
    if parent: o.parent = parent
    return o


def box_bm(x0, x1, y0, y1, z0, z1, bm=None):
    return prism([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], z0, z1, bm)


def cut(target, cutter_bm):
    # the cutter shares the target's parent, so both are in the same frame
    c = obj("cutter", cutter_bm, M_SHELL, target.parent)
    bpy.context.view_layer.update()
    mod = target.modifiers.new("cut", "BOOLEAN"); mod.operation = "DIFFERENCE"; mod.object = c; mod.solver = "EXACT"
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(c)


def empty(name, parent=None):
    e = bpy.data.objects.new(name, None); coll.objects.link(e)
    if parent: e.parent = parent
    return e


# ---------- the parts of one stick ----------
def make_chassis(parent):
    """Inner frame that carries the board and cell, with the bare foot on its dock end."""
    foot = obj("foot", prism(rounded_rect(P["foot_tip"], FE, FELT_OUT, 2.5), -P["felt"], Z_OUT + P["felt"]), M_SHELL, parent)
    # tunnel the board tip slides into (1.5 mm above the board for the charger parts)
    cut(foot, box_bm(-0.3, FE + 1, -P["cav_hw"], P["cav_hw"], Z_FLOOR, Z_FLOOR + 0.3 + P["board_t"] + 1.5))
    # channel on the back, open to the tip: the dock's spring pins slide along it onto the pads
    cut(foot, box_bm(P["foot_tip"] - 1, 6.5, -5.0, 5.0, -P["felt"] - 1, Z_FLOOR + 0.31))
    # two magnet pockets in the tip face, in the thick front wall
    for y in (-5.6, 5.6):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=2.1, radius2=2.1, depth=4.4,
                              matrix=Matrix.Translation((P["foot_tip"], y, 5.5)) @ Matrix.Rotation(math.radians(90), 4, "Y"))
        cut(foot, bm)
        mb = bmesh.new()
        bmesh.ops.create_cone(mb, cap_ends=True, segments=32, radius1=2.0, radius2=2.0, depth=2.0,
                              matrix=Matrix.Translation((P["foot_tip"] + 1.15, y, 5.5)) @ Matrix.Rotation(math.radians(90), 4, "Y"))
        obj("magnet", mb, M_MAG, parent)
    # frame walls from the foot to the round end, and a low rib between board and cell
    bm = prism(u_poly(FE - 0.01, CH_HW, P["cav_hw"]), Z_FLOOR + 0.05, Z_TOP - 0.05)
    box_bm(P["board_l"] + 0.4, P["board_l"] + 1.4, -P["cav_hw"], P["cav_hw"], Z_FLOOR + 0.05, Z_FLOOR + 1.0, bm)
    obj("frame", bm, M_SHELL, parent)


def make_skin(parent, front):
    """A shallow tray. Front and back are the same part, turned over."""
    wall_h = Z_SEAM - P["seam_felt"] - Z_FLOOR
    bm = prism(open_path(FE + 0.1, SKIN_OUT), 0, P["skin"])
    prism(u_poly(FE + 0.1, SKIN_OUT, SKIN_IN), P["skin"], P["skin"] + wall_h, bm)
    o = obj("skin", bm, M_SKIN, parent)
    if front:
        o.matrix_local = Matrix.Translation((0, 0, Z_OUT)) @ Matrix.Scale(-1, 4, (0, 0, 1))
    return o


def make_felt(parent, front, material):
    """Felt over one skin: face, wall, over the rim, and tucked down the inside."""
    x0 = FE + 0.1
    rim = Z_SEAM - P["seam_felt"]
    bm = prism(open_path(x0, FELT_OUT), -P["felt"], 0)                 # face
    prism(u_poly(x0, FELT_OUT, SKIN_OUT), 0, Z_SEAM - 0.02, bm)        # down the wall
    prism(u_poly(x0, SKIN_OUT, CH_HW + 0.02), rim, Z_SEAM - 0.02, bm)  # over the rim
    prism(u_poly(x0, SKIN_IN - 0.02, CH_HW + 0.02), Z_FLOOR + 0.1, rim, bm)  # the tuck
    o = obj("felt", bm, material, parent)
    if front:
        o.matrix_local = Matrix.Translation((0, 0, Z_OUT)) @ Matrix.Scale(-1, 4, (0, 0, 1))
    return o


def make_cell(parent):
    x, l, w, t = P["cell"]
    z = Z_FLOOR + 0.4
    obj("cell", box_bm(x, x + l, -w / 2, w / 2, z, z + t), M_CELL, parent)
    obj("cell_tape", box_bm(x - 0.05, x + 3.2, -w / 2 - 0.05, w / 2 + 0.05, z - 0.05, z + t + 0.05), plastic("kapton", (0.80, 0.52, 0.10), 0.4), parent)


def make_board(parent):
    """The tscircuit board. Its GLB has x reversed, so it is turned half a turn."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=GLB)
    holder = empty("board", parent)
    holder.matrix_local = Matrix.Translation((P["board_l"] / 2, 0, BOARD_Z)) @ Matrix.Rotation(math.radians(180), 4, "Z")
    for o in set(bpy.data.objects) - before:
        if o.parent is None:
            o.parent = holder
    return holder


def make_stick(name, felt, explode=0.0, board=False, parts=("chassis", "skins", "felt", "cell")):
    """explode: mm of separation between layers (0 = assembled)."""
    root = empty(name)
    if "chassis" in parts:
        make_chassis(root)
    if board:
        make_board(root)
    if "cell" in parts and (explode or board):
        make_cell(root)
    for front in (False, True):
        lift = explode * (1 if front else -1)
        if "skins" in parts:
            g = empty("skin_g", root); g.location.z = lift
            make_skin(g, front)
        if "felt" in parts:
            g = empty("felt_g", root); g.location.z = lift * 2
            make_felt(g, front, FELTS[felt])
    return root


# ---------- the jig ----------
FLANGE = 6.0   # felt beyond the face on three sides: wall + over the rim + tuck


def blank_outline():
    """Felt blank: the face plus the flange, with V notches round the curved end."""
    hw = FELT_OUT + FLANGE
    pts = [(FE + 0.1, -hw)]
    n = 22
    for i in range(n + 1):
        a = math.radians(-90 + 180 * i / n)
        r = hw if i % 2 == 0 else hw - 3.6
        pts.append((XC + r * math.cos(a), r * math.sin(a)))
    pts.append((FE + 0.1, hw))
    return pts


def make_blank(parent, material, z=0.0):
    return obj("blank", prism(blank_outline(), z, z + P["felt"], centre=(XC, 0)), material, parent)


def make_template(parent):
    """Cutting template: lay it on the felt and run a knife round it."""
    bm = prism(blank_outline(), 0, 2.4, centre=(XC, 0))
    o = obj("template", bm, M_JIG, parent)
    # finger hole
    hole = bmesh.new(); bmesh.ops.create_cone(hole, cap_ends=True, segments=40, radius1=7, radius2=7, depth=10, matrix=Matrix.Translation((60, 0, 1)))
    cut(o, hole)
    return o


def make_nest(parent):
    """Forming nest: a cavity the shape of one felt-covered half, up to the seam."""
    depth = Z_SEAM + P["felt"]          # felt face to seam
    x0, x1, hw = FE - 14, XC + FELT_OUT + 9, FELT_OUT + 10
    o = obj("nest", box_bm(x0, x1, -hw, hw, -P["felt"] - 3.0, depth - P["felt"] + 0.8), M_JIG, parent)
    # shallow pocket that centres the blank
    cut(o, prism([(x - (0.3 if x < 20 else -0.3), y * 1.01) for x, y in blank_outline()], depth - P["felt"], depth + 5, centre=(XC, 0)))
    # the cavity itself, open towards the foot so the foot hangs out
    cut(o, prism(open_path(x0 - 1, FELT_OUT + 0.1, XC), -P["felt"], depth + 5))
    return o


def make_plug(parent):
    """Tucking plug: the chassis outline on a handle. Folds the felt edge down inside the skin."""
    bm = prism(open_path(FE + 0.5, CH_HW - 0.05), Z_FLOOR + 0.1, Z_SEAM + 3.0)
    prism(open_path(FE + 0.5, CH_HW + 4.0), Z_SEAM + 3.0, Z_SEAM + 5.5, bm)
    box_bm(40, 80, -4, 4, Z_SEAM + 5.5, Z_SEAM + 16, bm)
    return obj("plug", bm, M_JIG2, parent)


# ---------- scene, lights, camera ----------
def setup_render():
    scene.render.engine = "CYCLES"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"; prefs.get_devices()
        for d in prefs.devices: d.use = True
        scene.cycles.device = "GPU"
    except Exception as e:
        print("GPU not used:", e)
    scene.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.92, 0.93, 0.95, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.6


def area(loc, target, size, power, color=(1, 1, 1)):
    l = bpy.data.lights.new("l", "AREA"); l.size = size; l.energy = power; l.color = color
    o = bpy.data.objects.new("light", l); coll.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def table(z, centre=(55, 0)):
    bpy.ops.mesh.primitive_plane_add(size=6000, location=(centre[0], centre[1], z))
    bpy.context.object.data.materials.append(M_TABLE)


def shoot(name, loc, target, res, lens=60, ortho=None):
    cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("cam", cam); coll.objects.link(o)
    o.location = loc
    if ortho:
        cam.type = "ORTHO"; cam.ortho_scale = ortho
    else:
        cam.lens = lens
    cam.clip_start = 1; cam.clip_end = 100000
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.camera = o
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.filepath = f"{OUT}-{name}.png"
    bpy.ops.render.render(write_still=True)


def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)


def lights(target, span=120, key=2.6e5):
    tx, ty, tz = target
    area((tx - span * 0.5, ty - span * 0.8, span * 1.0), target, span * 0.9, key, (1.0, 0.97, 0.92))
    area((tx + span * 0.9, ty + span * 0.6, span * 0.7), target, span * 0.7, key * 0.35, (0.9, 0.95, 1.0))


setup_render()
which = args[3].split(",") if len(args) > 3 else ["hero", "exploded", "jig", "foot"]

# 1. Three finished sticks
if "hero" in which:
    clear()
    table(-P["felt"] - 0.02)
    for i, (felt, y, rot) in enumerate((("charcoal", 34, 3), ("mustard", 0, 0), ("moss", -34, -3))):
        s = make_stick(f"stick_{felt}", felt)
        s.matrix_world = Matrix.Translation((0, y, 0)) @ Matrix.Rotation(math.radians(rot), 4, "Z")
    lights((55, 0, 3), 170, 1.5e5)
    shoot("hero", (-95, -230, 150), (54, -2, 2), (2400, 1250), lens=70)

# 2. Exploded
if "exploded" in which:
    clear()
    table(-45)
    make_stick("exploded", "mustard", explode=13.0, board=True)
    lights((55, 0, 5), 170, 1.6e5)
    shoot("exploded", (-80, -230, 135), (52, 0, 2), (2400, 1500), lens=70)

# 3. The foot, seen from the back: pad channel and magnets
if "foot" in which:
    clear()
    table(-60)
    s = make_stick("back", "charcoal", board=True)
    s.matrix_world = Matrix.Rotation(math.radians(180), 4, "X") @ Matrix.Translation((0, 0, -Z_OUT / 2))
    lights((10, 0, 0), 90, 1.6e5)
    shoot("foot", (-48, -58, 50), (14, 0, -2), (2000, 1250), lens=75)

# 4. The jig, left to right in the order it is used
if "jig" in which:
    clear()
    table(-4.05)
    # a: felt sheet with the template on it
    a = empty("a"); a.location = (0, 62, 0)
    obj("sheet", box_bm(-2, 132, -24, 24, -4.0, -3.0), FELTS["oat"], a)
    t = make_template(a); t.location.z = -3.0
    # b: nest with blank laid in, skin about to be pressed down
    b = empty("b"); b.location = (0, 0, 0)
    make_nest(b)
    make_blank(b, FELTS["oat"], Z_SEAM - 0.2)
    g = empty("skin_up", b); g.location.z = 16
    make_skin(g, False)
    # c: nest with the felt formed round the skin, plug pushing the edge in
    c = empty("c"); c.location = (0, -66, 0)
    make_nest(c)
    make_skin(c, False)
    make_felt(c, False, FELTS["oat"])
    # the plug lies beside it, working face up
    g = empty("plug_aside", c)
    g.matrix_local = Matrix.Translation((0, -46, Z_SEAM + 12)) @ Matrix.Rotation(math.radians(180), 4, "X")
    make_plug(g)
    lights((60, -20, 4), 250, 2.8e5)
    shoot("jig", (-150, -360, 390), (56, -26, 4), (2400, 1700), lens=70)
